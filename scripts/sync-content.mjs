// scripts/sync-content.mjs
// Pulls content from Google Sheets, Calendar, and Drive at build time.
// Writes JSON to src/data/ and optimized photos to public/.
// The Amplify stage branch falls back to sample content when sync is unavailable.
//
// Required env vars (set in Amplify console):
//   GOOGLE_SERVICE_ACCOUNT_B64  base64 of the service account JSON key
//   SHEET_ID                    Google Sheet ID (resources)
//   CALENDAR_ID                 Google Calendar ID (events)
//   DRIVE_FOLDER_ID             Drive folder ID (photos)
//
// Install: npm i -D googleapis sharp

import { google } from "googleapis";
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const googleConfig = {
  GOOGLE_SERVICE_ACCOUNT_B64: process.env.GOOGLE_SERVICE_ACCOUNT_B64,
  SHEET_ID: process.env.SHEET_ID,
  CALENDAR_ID: process.env.CALENDAR_ID,
  DRIVE_FOLDER_ID: process.env.DRIVE_FOLDER_ID,
};
const isStageBranch = process.env.AWS_BRANCH === "stage";
const previewEnvPath = ".env.production.local";
const missingConfig = Object.entries(googleConfig).find(([, value]) => !value)?.[0];

const { GOOGLE_SERVICE_ACCOUNT_B64, SHEET_ID, CALENDAR_ID, DRIVE_FOLDER_ID } =
  googleConfig;
const authScopes = [
  "https://www.googleapis.com/auth/spreadsheets.readonly",
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/drive.readonly",
];

const DATA_DIR = "src/data";
const PHOTO_DIR = "public/photos";
const DIRECTOR_DIR = "public/directors";
const SPONSOR_DIR = "public/sponsors";
const PAGE_PHOTO_DIR = "public/page-photos";
const MAX_PHOTOS = 24; // most recent N photos
const PHOTO_WIDTH = 1600; // px, max width of full image
const THUMB_WIDTH = 480;
const DIRECTOR_PHOTO_WIDTH = 800;
const SPONSOR_LOGO_WIDTH = 600;
const PAGE_PHOTO_WIDTH = 1600;
const PAGE_PHOTO_FILES = {
  resources: {
    name: "resources",
    alt: "Resources for the Idaho Spina Bifida community",
  },
  events: {
    name: "events",
    alt: "An Idaho Spina Bifida community event",
  },
  getInvolved: {
    name: "get-involved",
    alt: "Volunteers supporting Idaho Spina Bifida",
  },
};
let auth;

if (missingConfig && !isStageBranch) {
  throw new Error(`Missing env var: ${missingConfig}`);
}

if (isStageBranch) {
  await fs.writeFile(previewEnvPath, "VITE_USE_PREVIEW_CONTENT=true\n");
}

async function syncResources() {
  const sheets = google.sheets({ version: "v4", auth });
  // Expects a tab named "Resources" with header row:
  // section | description | link | sort_order | visible
  // "category" is also accepted as a legacy alias for "section".
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: "Resources!A1:Z",
  });
  const [header = [], ...rows] = res.data.values ?? [];
  const keys = header.map((h) => String(h).trim().toLowerCase().replace(/\s+/g, "_"));

  const items = rows
    .map((row) => Object.fromEntries(keys.map((k, i) => [k, (row[i] ?? "").trim()])))
    .map((r, rowOrder) => ({
      section: r.section || r.category,
      description: r.description,
      link: r.link,
      sortOrder: r.sort_order ? Number(r.sort_order) : Number.NaN,
      rowOrder,
      visible: r.visible,
    }))
    .filter((r) => r.section && r.description && r.link)
    .filter((r) => !["false", "no", "0"].includes((r.visible ?? "").toLowerCase()))
    .sort((a, b) => {
      const aOrder = Number.isFinite(a.sortOrder) ? a.sortOrder : Infinity;
      const bOrder = Number.isFinite(b.sortOrder) ? b.sortOrder : Infinity;
      return aOrder - bOrder || a.rowOrder - b.rowOrder;
    })
    .map(({ section, description, link }) => ({ section, description, link }));

  await fs.writeFile(path.join(DATA_DIR, "resources.json"), JSON.stringify(items, null, 2));
  console.log(`resources: ${items.length}`);
}

async function syncEvents() {
  const calendar = google.calendar({ version: "v3", auth });
  const res = await calendar.events.list({
    calendarId: CALENDAR_ID,
    timeMin: new Date().toISOString(),
    maxResults: 50,
    singleEvents: true, // expands recurring events
    orderBy: "startTime",
  });

  const events = (res.data.items ?? [])
    .filter((e) => e.status !== "cancelled")
    .map((e) => ({
      id: e.id,
      title: e.summary ?? "Untitled event",
      description: e.description ?? "",
      location: e.location ?? "",
      allDay: Boolean(e.start?.date),
      start: e.start?.dateTime ?? e.start?.date,
      end: e.end?.dateTime ?? e.end?.date,
    }));

  await fs.writeFile(path.join(DATA_DIR, "events.json"), JSON.stringify(events, null, 2));
  console.log(`events: ${events.length}`);
}

async function syncDirectors() {
  const sheets = google.sheets({ version: "v4", auth });
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: "Directors!A1:Z",
  });
  const [header = [], ...rows] = res.data.values ?? [];
  const keys = header.map((h) => String(h).trim().toLowerCase().replace(/\s+/g, "_"));
  const sheetRows = rows
    .map((row) => Object.fromEntries(keys.map((k, i) => [k, (row[i] ?? "").trim()])))
    .filter((row) => Object.values(row).some(Boolean))
    .filter((row) => !["false", "no", "0"].includes((row.visible ?? "").toLowerCase()));
  const items = sheetRows.map((row, rowOrder) => ({
    name: row.name,
    description: row.description,
    photo: row.photo,
    sortOrder: row.sort_order ? Number(row.sort_order) : Number.NaN,
    rowOrder,
  }));
  const incomplete = items.find((item) => !item.name || !item.description || !item.photo);
  if (incomplete) {
    throw new Error("Every visible Directors row must include name, description, and photo.");
  }

  items.sort((a, b) => {
    const aOrder = Number.isFinite(a.sortOrder) ? a.sortOrder : Infinity;
    const bOrder = Number.isFinite(b.sortOrder) ? b.sortOrder : Infinity;
    return aOrder - bOrder || a.rowOrder - b.rowOrder;
  });

  const drive = google.drive({ version: "v3", auth });
  const files = [];
  let pageToken;
  do {
    const page = await drive.files.list({
      q: `'${DRIVE_FOLDER_ID}' in parents and mimeType contains 'image/' and trashed=false`,
      fields: "nextPageToken,files(id,name,mimeType)",
      pageSize: 1000,
      pageToken,
    });
    files.push(...(page.data.files ?? []));
    pageToken = page.data.nextPageToken;
  } while (pageToken);

  const filesByName = new Map();
  const duplicateNames = new Set();
  for (const file of files) {
    if (filesByName.has(file.name)) duplicateNames.add(file.name);
    else filesByName.set(file.name, file);
  }

  await fs.rm(DIRECTOR_DIR, { recursive: true, force: true });
  await fs.mkdir(DIRECTOR_DIR, { recursive: true });

  const directorImageIds = new Set();
  const directors = [];
  for (const item of items) {
    if (duplicateNames.has(item.photo)) {
      throw new Error(`Director photo filename is not unique in Drive: ${item.photo}`);
    }
    const file = filesByName.get(item.photo);
    if (!file) {
      throw new Error(`Director photo "${item.photo}" was not found in the Drive photos folder.`);
    }

    const res = await drive.files.get(
      { fileId: file.id, alt: "media" },
      { responseType: "arraybuffer" }
    );
    await sharp(Buffer.from(res.data))
      .rotate()
      .resize({ width: DIRECTOR_PHOTO_WIDTH, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(DIRECTOR_DIR, `${file.id}.webp`));

    directorImageIds.add(file.id);
    directors.push({
      id: file.id,
      name: item.name,
      description: item.description,
      photo: `/directors/${file.id}.webp`,
    });
  }

  await fs.writeFile(path.join(DATA_DIR, "directors.json"), JSON.stringify(directors, null, 2));
  console.log(`directors: ${directors.length}`);
  return directorImageIds;
}

async function syncSponsors() {
  const drive = google.drive({ version: "v3", auth });
  const folders = await drive.files.list({
    q: `'${DRIVE_FOLDER_ID}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: "files(id,name)",
    pageSize: 100,
  });
  const sponsorFolder = (folders.data.files ?? []).find(
    (folder) => folder.name.trim().toLowerCase() === "sponsors"
  );

  await fs.rm(SPONSOR_DIR, { recursive: true, force: true });
  await fs.mkdir(SPONSOR_DIR, { recursive: true });

  const sponsorImageIds = new Set();
  const sponsors = [];
  if (sponsorFolder) {
    const files = [];
    let pageToken;
    do {
      const page = await drive.files.list({
        q: `'${sponsorFolder.id}' in parents and mimeType contains 'image/' and trashed=false`,
        fields: "nextPageToken,files(id,name,description)",
        pageSize: 1000,
        pageToken,
      });
      files.push(...(page.data.files ?? []));
      pageToken = page.data.nextPageToken;
    } while (pageToken);

    files.sort((a, b) => a.name.localeCompare(b.name));
    for (const file of files) {
      const res = await drive.files.get(
        { fileId: file.id, alt: "media" },
        { responseType: "arraybuffer" }
      );
      await sharp(Buffer.from(res.data))
        .resize({
          width: SPONSOR_LOGO_WIDTH,
          height: 300,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toFile(path.join(SPONSOR_DIR, `${file.id}.webp`));

      const name = path.basename(file.name, path.extname(file.name)).replace(/[-_]+/g, " ");
      sponsors.push({
        id: file.id,
        image: `/sponsors/${file.id}.webp`,
        alt: file.description?.trim() || `${name} logo`,
      });
      sponsorImageIds.add(file.id);
    }
  }

  await fs.writeFile(path.join(DATA_DIR, "sponsors.json"), JSON.stringify(sponsors, null, 2));
  console.log(`sponsors: ${sponsors.length}`);
  return sponsorImageIds;
}

async function syncPagePhotos() {
  const drive = google.drive({ version: "v3", auth });
  const folders = await drive.files.list({
    q: `'${DRIVE_FOLDER_ID}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: "files(id,name)",
    pageSize: 100,
  });
  const pagePhotosFolder = (folders.data.files ?? []).find(
    (folder) => folder.name.trim().toLowerCase() === "page photos"
  );

  const pagePhotos = {};
  const pagePhotoIds = new Set();
  if (!pagePhotosFolder) {
    await fs.rm(PAGE_PHOTO_DIR, { recursive: true, force: true });
    await fs.writeFile(
      path.join(DATA_DIR, "page-photos.json"),
      JSON.stringify(pagePhotos, null, 2)
    );
    console.log("page photos: 0 (Page Photos folder not found)");
    return pagePhotoIds;
  }

  const files = [];
  let pageToken;
  do {
    const page = await drive.files.list({
      q: `'${pagePhotosFolder.id}' in parents and mimeType contains 'image/' and trashed=false`,
      fields: "nextPageToken,files(id,name,description)",
      pageSize: 1000,
      pageToken,
    });
    files.push(...(page.data.files ?? []));
    pageToken = page.data.nextPageToken;
  } while (pageToken);

  const matchedFiles = Object.entries(PAGE_PHOTO_FILES).map(([key, config]) => {
    const matches = files.filter(
      (file) => path.parse(file.name).name.toLowerCase() === config.name
    );
    if (matches.length !== 1) {
      throw new Error(
        `Expected exactly one image named "${config.name}" in the Page Photos folder; found ${matches.length}.`
      );
    }
    return { key, config, file: matches[0] };
  });

  await fs.rm(PAGE_PHOTO_DIR, { recursive: true, force: true });
  await fs.mkdir(PAGE_PHOTO_DIR, { recursive: true });

  for (const { key, config, file } of matchedFiles) {
    const res = await drive.files.get(
      { fileId: file.id, alt: "media" },
      { responseType: "arraybuffer" }
    );
    await sharp(Buffer.from(res.data))
      .rotate()
      .resize({ width: PAGE_PHOTO_WIDTH, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(PAGE_PHOTO_DIR, `${file.id}.webp`));

    pagePhotos[key] = {
      src: `/page-photos/${file.id}.webp`,
      alt: file.description?.trim() || config.alt,
    };
    pagePhotoIds.add(file.id);
  }

  await fs.writeFile(
    path.join(DATA_DIR, "page-photos.json"),
    JSON.stringify(pagePhotos, null, 2)
  );
  console.log(`page photos: ${matchedFiles.length}`);
  return pagePhotoIds;
}

async function syncPhotos(excludedImageIds) {
  const drive = google.drive({ version: "v3", auth });

  // Photos directly in the folder or in subfolders (one per event is fine).
  // Collect subfolder IDs first.
  const folderIds = [DRIVE_FOLDER_ID];
  const subs = await drive.files.list({
    q: `'${DRIVE_FOLDER_ID}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: "files(id,name)",
    pageSize: 100,
  });
  const folderNames = { [DRIVE_FOLDER_ID]: "" };
  for (const f of subs.data.files ?? []) {
    folderIds.push(f.id);
    folderNames[f.id] = f.name;
  }

  const parentClause = folderIds.map((id) => `'${id}' in parents`).join(" or ");
  const list = await drive.files.list({
    q: `(${parentClause}) and mimeType contains 'image/' and trashed=false`,
    fields: "files(id,name,mimeType,createdTime,imageMediaMetadata(time),description,parents)",
    orderBy: "createdTime desc",
    pageSize: Math.min(MAX_PHOTOS + excludedImageIds.size, 1000),
  });
  const files = (list.data.files ?? [])
    .filter((file) => !excludedImageIds.has(file.id))
    .slice(0, MAX_PHOTOS);

  // Rebuild the photo dir from scratch so deleted photos disappear.
  await fs.rm(PHOTO_DIR, { recursive: true, force: true });
  await fs.mkdir(PHOTO_DIR, { recursive: true });

  const photos = [];
  for (const f of files) {
    const res = await drive.files.get(
      { fileId: f.id, alt: "media" },
      { responseType: "arraybuffer" }
    );
    const input = Buffer.from(res.data);

    // .rotate() applies EXIF orientation so phone photos aren't sideways
    const base = sharp(input).rotate();
    const full = `${f.id}.webp`;
    const thumb = `${f.id}-thumb.webp`;
    const meta = await base
      .clone()
      .resize({ width: PHOTO_WIDTH, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(PHOTO_DIR, full));
    await base
      .clone()
      .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
      .webp({ quality: 70 })
      .toFile(path.join(PHOTO_DIR, thumb));

    photos.push({
      id: f.id,
      src: `/photos/${full}`,
      thumb: `/photos/${thumb}`,
      width: meta.width,
      height: meta.height,
      // Use the file's Description field in Drive as alt text / caption
      alt: f.description ?? "",
      album: folderNames[f.parents?.[0]] ?? "",
      date: f.imageMediaMetadata?.time ?? f.createdTime,
    });
  }

  await fs.writeFile(path.join(DATA_DIR, "photos.json"), JSON.stringify(photos, null, 2));
  console.log(`photos: ${photos.length}`);
}

await fs.mkdir(DATA_DIR, { recursive: true });

if (missingConfig) {
  console.warn(
    `Google content sync skipped: missing ${missingConfig}. Using sample content on the stage branch.`
  );
} else {
  try {
    const credentials = JSON.parse(
      Buffer.from(GOOGLE_SERVICE_ACCOUNT_B64, "base64").toString("utf8")
    );
    auth = new google.auth.GoogleAuth({ credentials, scopes: authScopes });

    await syncResources();
    await syncEvents();
    const directorImageIds = await syncDirectors();
    const sponsorImageIds = await syncSponsors();
    const pagePhotoIds = await syncPagePhotos();
    const excludedImageIds = new Set([
      ...directorImageIds,
      ...sponsorImageIds,
      ...pagePhotoIds,
    ]);
    await syncPhotos(excludedImageIds);

    if (isStageBranch) {
      await fs.writeFile(previewEnvPath, "VITE_USE_PREVIEW_CONTENT=false\n");
    }
    console.log("Content sync complete.");
  } catch (error) {
    if (!isStageBranch) throw error;
    console.warn(
      `Google content sync failed on the stage branch: ${error.message}. Using sample content.`
    );
  }
}

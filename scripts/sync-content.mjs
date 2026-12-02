// scripts/sync-content.mjs
// Pulls content from Google Sheets, Calendar, and Drive at build time.
// Writes JSON to src/data/ and optimized photos to public/photos/.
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

const { GOOGLE_SERVICE_ACCOUNT_B64, SHEET_ID, CALENDAR_ID, DRIVE_FOLDER_ID } =
  process.env;

for (const [k, v] of Object.entries({
  GOOGLE_SERVICE_ACCOUNT_B64,
  SHEET_ID,
  CALENDAR_ID,
  DRIVE_FOLDER_ID,
})) {
  if (!v) throw new Error(`Missing env var: ${k}`);
}

const credentials = JSON.parse(
  Buffer.from(GOOGLE_SERVICE_ACCOUNT_B64, "base64").toString("utf8")
);

const auth = new google.auth.GoogleAuth({
  credentials,
  scopes: [
    "https://www.googleapis.com/auth/spreadsheets.readonly",
    "https://www.googleapis.com/auth/calendar.readonly",
    "https://www.googleapis.com/auth/drive.readonly",
  ],
});

const DATA_DIR = "src/data";
const PHOTO_DIR = "public/photos";
const MAX_PHOTOS = 24; // most recent N photos
const PHOTO_WIDTH = 1600; // px, max width of full image
const THUMB_WIDTH = 480;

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

async function syncPhotos() {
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
    pageSize: MAX_PHOTOS,
  });
  const files = list.data.files ?? [];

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

// Any failure throws -> non-zero exit -> Amplify fails the build
// and keeps serving the last good deployment.
await syncResources();
await syncEvents();
await syncPhotos();
console.log("Content sync complete.");

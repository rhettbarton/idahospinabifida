# Idaho Spina Bifida Website

This repository contains the public website for Idaho Spina Bifida. It is a
React 19 single-page application built with Vite and hosted with AWS Amplify.

The normal maintenance workflow is designed for non-developer volunteers:
resources and director profiles are maintained in Google Sheets, events in
Google Calendar, and photos/sponsor logos in Google Drive. A build-time script
copies that content into the site and optimizes images.

## Repository overview

| Area | Purpose |
|---|---|
| `src/pages/` | Page-level React components for Home, Resources, Events, Get Involved, and About |
| `src/components/` | Shared navigation, footer, contact details, event list, and photo carousel |
| `src/styles/` and `src/App.css` | Global and page-specific styling |
| `src/config.js` | Organization name, tagline, email, mailing address, donation URL, social links, and time zone |
| `src/data/` | Synced JSON/JavaScript content plus local preview content used during development |
| `src/dev-preview/` | SVG placeholders used when synced content is unavailable |
| `public/logos/` | Logos, favicons, app icons, and web manifest |
| `public/photos/` | Generated homepage photo reel (created by the sync script) |
| `public/directors/`, `public/sponsors/`, `public/page-photos/` | Generated images (created by the sync script) |
| `scripts/sync-content.mjs` | Downloads and converts Google content at build time |
| `apps-script/Code.gs` | Adds **Website > Update website now** to the Google Sheet |
| `amplify.yml` | AWS Amplify install, content sync, build, and artifact settings |
| `.github/workflows/weekly-rebuild.yml` | Triggers a rebuild every Monday |

Generated image folders are intentionally ignored by Git. The JSON seed files in
`src/data/` are committed and should remain valid JSON/JavaScript even before
the first successful Google sync.

## Local development

Prerequisites:

- Node.js 22.12.0 (see `.nvmrc`)
- npm
- Google credentials only if testing a real content sync

```bash
nvm use
npm ci
npm run dev
```

Vite normally starts on `http://localhost:5173`. Open the URL printed in the
terminal.

`npm run dev` uses the committed preview content when a synced data file is
empty. Preview mode is useful for reviewing layouts without a Google account.
Do not use the preview resources, events, directors, sponsors, or photos as
production content.

Other local commands:

```bash
npm run lint
npm run build
npm run preview
node scripts/sync-content.mjs
npm run sync
```

Run `npm run lint` and `npm run build` before committing source changes.
`npm run build` also verifies that the existing synced data and assets can be
bundled.

## Updating organization details

Edit `src/config.js` for changes that belong directly on the site:

- Organization name and tagline
- Contact email
- Mailing address
- Donation URL
- Facebook URL
- Event display time zone

The site also contains copy in `src/pages/` and HTML metadata in `index.html`.
Search the repository for an organization name or page heading if a value
appears in multiple places.

After changing static copy or configuration:

1. Update the relevant React or HTML file.
2. Run `npm run lint`.
3. Run `npm run build`.
4. Commit and push the change.
5. Deploy through Amplify or trigger the rebuild workflow/webhook.

## Google content setup

The sync script reads four environment variables:

| Variable | Value |
|---|---|
| `GOOGLE_SERVICE_ACCOUNT_B64` | A Google service account JSON key, base64 encoded |
| `SHEET_ID` | Spreadsheet ID from the sheet URL |
| `CALENDAR_ID` | Google Calendar ID |
| `DRIVE_FOLDER_ID` | Google Drive folder ID containing photos |

Create the base64 value with:

```bash
base64 -w0 service-account-key.json
```

Never commit the service-account key or the base64 value. Configure the same
four variables in **AWS Amplify > App settings > Environment variables**.

The service account must have read access to the spreadsheet, calendar, and
Drive folder. Editors of the website content do not need access to the Google
service-account key.

### Local sync

Export the variables in the current shell, then run:

```bash
export GOOGLE_SERVICE_ACCOUNT_B64="$(base64 -w0 service-account-key.json)"
export SHEET_ID="..."
export CALENDAR_ID="..."
export DRIVE_FOLDER_ID="..."
npm run sync
```

Do not add real credentials to `.env` files or commit them.

## Updating sheet content

The spreadsheet must contain these tabs and header names.

### Resources tab

One row per resource:

| Column | Required | Description |
|---|---:|---|
| `section` | Yes | Heading used to group resources |
| `description` | Yes | Text shown for the resource |
| `link` | Yes | URL opened in a new tab |
| `sort_order` | No | Number for ordering; omitted rows appear after numbered rows |
| `visible` | No | Set to `false`, `no`, or `0` to hide the row |

The legacy `category` column is accepted as an alias for `section`.

### Directors tab

One row per board/director profile:

| Column | Required | Description |
|---|---:|---|
| `name` | Yes | Director name |
| `description` | Yes | Approved biography text |
| `photo` | Yes | Exact image filename directly inside the configured Drive photos folder |
| `sort_order` | No | Number for ordering |
| `visible` | No | Set to `false`, `no`, or `0` to hide the row |

Director photo filenames must be unique in the Drive photos folder. Every visible
row must have a matching image.

## Updating events

Events come from the configured Google Calendar. The sync includes future
events and recurring event instances, in start-time order, and excludes canceled
events. Event title, description, location, and start/end values are read
directly from the calendar.

To update events:

1. Edit or add events in the configured Google Calendar.
2. Trigger a website rebuild.
3. Verify the Event page in the production deployment.

## Updating photos and sponsor logos

The configured Drive photos folder is the source for the homepage photo reel.
Photos can be placed directly in that folder or in one-level subfolders.
The newest 24 images are used, excluding director, sponsor, and page-photo
images. The sync script creates full-size WebP and thumbnail WebP versions.

For sponsor logos, add images to a subfolder named `Sponsors` inside the
configured Drive photos folder. The filename becomes the fallback logo label;
the file's Drive description becomes the image alt text.

For page photos, add a folder named `Page Photos` inside the configured Drive
photos folder. It must contain exactly these three images:

| Filename stem | Page |
|---|---|
| `resources` | Resources |
| `events` | Events |
| `get-involved` | Get Involved |

The `Page Photos` folder is optional. If it exists, all three images are
required. File descriptions become alt text; otherwise a page-specific default
is used.

## Rebuilding the site

After Google content changes, use one of these rebuild methods:

1. Open the spreadsheet and choose **Website > Update website now**.
2. Run the Monday GitHub Actions rebuild.
3. Start a build manually in Amplify.
4. Run `npm run sync && npm run build` locally when testing a sync.

The Apps Script menu calls the Amplify incoming webhook. It requires a Script
property named `AMPLIFY_WEBHOOK_URL` and applies a two-minute cooldown.
GitHub Actions requires the same URL as the `AMPLIFY_WEBHOOK_URL` repository
secret.

Build behavior:

- On the `stage` branch, missing Google configuration or a sync failure falls
  back to bundled preview content.
- On every other branch, missing configuration or a sync error fails the build.
- A successful sync writes preview mode off for the `stage` build.

This is designed to preserve the last good Amplify deployment when production
content is invalid or temporarily unavailable.

## AWS Amplify setup

The Amplify build configuration:

1. Uses Node.js 22.12.0.
2. Runs `npm ci --cache .npm --prefer-offline`.
3. Runs `node scripts/sync-content.mjs`.
4. Runs `npm run build`.
5. Publishes `dist/`.

The Amplify app must also have:

- All four Google environment variables.
- An incoming build webhook.
- A rewrite for the React Router SPA.
- Failure notifications enabled.

The SPA rewrite should map unknown application routes to `index.html` with a
rewrite status of `200`. Include static file extensions in the negative
lookahead; the commonly needed rule is:

```text
Source: </^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp|webmanifest)$)([^.]+$)/>
Target: /index.html
```

## Maintenance checklist

Use this as a recurring release checklist:

- [ ] Verify organization copy and contact details in `src/config.js`.
- [ ] Replace the placeholder HTML meta description in `index.html`.
- [ ] Fix the grammar from "an qualified" to "a qualified" on About and Get Involved.
- [ ] Replace example.org links in `src/data/resources.preview.json` only if those links are intended for preview use.
- [ ] Add/remove the Resources, Events, and Get Involved page photos as needed.
- [ ] Confirm Directors sheet entries and exact Drive filenames.
- [ ] Confirm visible resources and calendar events.
- [ ] Confirm sponsor logos and alt-text descriptions.
- [ ] Confirm Google service-account access has not expired or been revoked.
- [ ] Verify the Amplify environment variables and incoming webhook.
- [ ] Verify the GitHub Actions `AMPLIFY_WEBHOOK_URL` secret.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Trigger a rebuild and test the production site.
- [ ] Test Home, Resources, Events, Get Involved, and About on desktop and mobile.
- [ ] Verify navigation and external links open correctly.
- [ ] Verify the photo carousel, lightbox, and sponsor/director images.
- [ ] Enable or verify build-failure email notifications.
- [ ] Review a successful and a failed build before changing production Google data.

## Current known issues

These items are identified in the repository and remain for a maintainer:

- `index.html` contains a literal placeholder meta description.
- About and Get Involved contain “an qualified” grammar.
- Preview resources use `example.org` URLs.
- The repository has no automated test suite.
- The PWA manifest is not linked from `index.html`, and its icon paths currently
  omit the `/logos/` public-directory prefix.
- The carousel does not trap focus or restore focus in the lightbox, and it leaves
  the previous browser scroll/overflow behavior unchanged.
- The wildcard React route renders the Home page rather than a dedicated 404 page.
- The sync script writes partial Google content before a later sync step fails;
  production builds fail outside `stage`, while `stage` retains the fallback flag.
- Apps Script cooldown state is shared through script properties rather than a
  per-user lock; it prevents accidental global rebuilds but is not an audit log.

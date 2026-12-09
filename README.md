# Nonprofit Site

React + Vite site on AWS Amplify. Resources, events, and photos are edited by
volunteers in Google Sheets / Calendar / Drive and synced at build time.

## Structure

```
├── .github/workflows/weekly-rebuild.yml   # Monday cron -> Amplify webhook
├── apps-script/Code.gs                    # "Website > Update website now" Sheet menu
├── scripts/sync-content.mjs               # Google -> src/data/*.json + public/*/
├── public/logos/                          # favicon.svg, logos
├── src/
│   ├── config.js                          # Org name, contact, time zone
│   ├── components/                        # Navigation, Footer, EventList, PhotoGrid
│   ├── utils/events.js                    # Date formatting, upcoming-event filter
│   ├── pages/                             # Home, Resources, Events, About, Get Involved
│   ├── styles/                            # Page-specific CSS
│   └── data/                              # Generated JSON (committed as [] seeds)
└── amplify.yml
```

## Local development

```bash
nvm use
npm install
npm i -D googleapis sharp   # also generates package-lock.json for Amplify's npm ci
npm run dev
```

To pull real content locally, export the four env vars below and run `npm run sync`.

Local development uses sample content when the synced JSON data is empty. On
Amplify's `stage` branch, the same examples are used if Google configuration is
missing or content sync fails; other branches still fail the build.

The `Resources` tab uses one row per resource, with the columns `section`,
`description`, `link`, `sort_order`, and `visible`. The section name groups
resources on the page; `sort_order` is optional, and `visible` can be set to
`false`, `no`, or `0` to hide a row. The older `category` column is also
accepted in place of `section`. When the synced resources file is empty,
`npm run dev` displays sample data from `src/data/resources.preview.json`.

When the synced events file is empty, `npm run dev` displays sample events
with dates relative to the current day.

When synced director or photo data is empty, `npm run dev` shows sample
director profiles and SVG photo placeholders across the home gallery and page
photo slots.

Place sponsor logo images directly inside a `Sponsors` subfolder of the
configured Drive photos folder. File descriptions are used for alt text;
otherwise, the filename becomes the logo label. When no sponsors are synced,
`npm run dev` uses sample sponsor logos.

Place the Resources, Events, and Get Involved page photos in a `Page Photos`
subfolder of the configured Drive photos folder. Add exactly one image for each
page, named `resources`, `events`, or `get-involved` (the filename extension
can be any supported image format). Drive descriptions are used for alt text;
otherwise, the site uses a page-specific default. The folder is optional, but
if it exists all three images are required. These images are synced separately
and are not included in the homepage photo reel.

The `Directors` tab uses one row per director, with the columns `name`,
`description`, `photo`, `sort_order`, and `visible`. The `photo` value must be
the exact filename of an image stored directly in the configured Drive photos
folder. Director portraits are synced separately from the homepage photo reel.

| Variable | Value |
|---|---|
| `GOOGLE_SERVICE_ACCOUNT_B64` | `base64 -w0 key.json` |
| `SHEET_ID` | Resources Sheet ID |
| `CALENDAR_ID` | Calendar ID |
| `DRIVE_FOLDER_ID` | Photos folder ID |

Set the same four in Amplify (Hosting > Environment variables).

On `stage`, a successful sync uses Google content; missing configuration or
sync failure uses the bundled sample content and assets instead.

## Amplify checklist

1. Environment variables above.
2. Incoming webhook (Build settings): save the URL as the `AMPLIFY_WEBHOOK_URL` GitHub secret (weekly Monday rebuild) and in the Sheet's Apps Script properties under the same name (the **Website > Update website now** button).
3. Rewrites and redirects: add the SPA rule below. The console default omits `webp`, so photos would return index.html.
4. Notifications: enable email on build failure.

SPA rewrite (type 200):

```
Source: </^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp|webmanifest)$)([^.]+$)/>
Target: /index.html
```

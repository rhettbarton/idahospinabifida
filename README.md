# idahospinabifida

I will be creating a website for a non profit and would like to keep it very straightforward. I plan to build it in React and host in AWS Amplify. Ideally, I would like to have a mechanism for the non profit to update certain portions of the website content themselves (such as a list of resources, calendar events, or recent pictures from events). I was wondering if there is a way to do this by pulling data from their google drive, or something similar that would be accessible to non technical volunteers. Please give me guidance on how to proceed.

let's do the google drive route, with build time sync

I've written the sync script (sync-content.mjs) and the Amplify build spec (amplify.yml). Here's how to wire them up.

1. Google side (one-time)
Create a Google account owned by the organization, not a volunteer, and create everything under it.
Make three things:
A Sheet with a tab named Resources and the header row title | description | link | category | sort_order | visible. Add a dropdown for category and a checkbox for visible.
A Calendar for events.
A Drive folder for photos. Subfolders (one per event) are fine, and the script treats the subfolder name as the album.
In Google Cloud, create a project, enable the Sheets, Calendar, and Drive APIs, create a service account, and download its JSON key.
Share the Sheet, Calendar, and Drive folder with the service account's email address as Viewer. Nothing needs to be public. Volunteers get Editor access to the same three items.
In Calendar, use Settings → Integrate calendar to find the Calendar ID.
2. Project side
bash
npm i -D googleapis sharp

Put scripts/sync-content.mjs in your repo and replace the amplify.yml at the root. Add src/data/ and public/photos/ to .gitignore, since they're regenerated every build. Locally, you'll need to run the script once so your components have JSON to import.

3. Amplify side

Set these under Hosting → Environment variables:

Variable	Value
GOOGLE_SERVICE_ACCOUNT_B64	base64 -w0 key.json (macOS: base64 -i key.json)
SHEET_ID	From the Sheet's URL
CALENDAR_ID	From Calendar settings
DRIVE_FOLDER_ID	From the folder's URL

Base64 avoids newline problems in the private key. The encoded key is about 3 KB, which fits Amplify's variable size limit.

4. Scheduled rebuilds
In Amplify, go to Build settings → Incoming webhooks, create one, and copy the URL.
Trigger it nightly with a GitHub Actions cron (easiest if the repo is on GitHub):
yaml
# .github/workflows/nightly-rebuild.yml
name: Nightly rebuild
on:
  schedule:
    - cron: "0 11 * * *"   # 11:00 UTC daily
  workflow_dispatch:
jobs:
  trigger:
    runs-on: ubuntu-latest
    steps:
      - run: curl -X POST -d {} "${{ secrets.AMPLIFY_WEBHOOK_URL }}"

Store the webhook URL as the AMPLIFY_WEBHOOK_URL repo secret. workflow_dispatch also gives you a manual "Run workflow" button.

Behaviors to know about
Failures are safe. Any API error throws, the build fails, and Amplify keeps serving the last good deployment.
Photos are capped at the 24 most recent, converted to WebP, auto-rotated, and given a thumbnail. Volunteers can type alt text into the file's Description field in Drive (right-click → File information → Details), which becomes the alt value.
Events only include upcoming ones, with recurring events expanded.
Hiding resources: setting visible to false, no, or 0 drops the row.
Photo volume: large folders make builds slower, since every photo is downloaded and processed each time. If builds get long, the next step would be caching processed images by file ID.
Frontend

Your components just import the JSON:

jsx
import resources from "./data/resources.json";
import events from "./data/events.json";
import photos from "./data/photos.json";

I've written Code.gs, which adds a Website → Update website now menu to the Sheet.

Setup
Open the content Sheet and go to Extensions → Apps Script. Paste in Code.gs and save.
Click the gear icon for Project Settings, scroll to Script properties, and add AMPLIFY_WEBHOOK_URL with your Amplify incoming webhook URL as the value.
Reload the Sheet. A Website menu appears next to Help.
Click the menu item once yourself and approve the permission prompt. Google shows an "unverified app" warning for personal scripts. Choose Advanced → Go to (project) (unsafe), which is expected for a script you wrote. After that, other editors can use it without extra prompts.
How it behaves
It asks for confirmation first, then tells the volunteer the update will take about 3-5 minutes.
A 2-minute cooldown is shared across all users, so double-clicks or several volunteers hitting it at once trigger only one build. Adjust COOLDOWN_SECONDS if you like.
The webhook URL lives in Script properties, so editors of the Sheet never see it. Anyone with the URL could trigger builds, so keep it out of the repo and the Sheet.
If the call fails, the volunteer sees a plain-language error rather than a stack trace, and the details go to the script's execution log.
Caveats
The script belongs to whichever account installs it. If that person leaves the organization, the button can stop working. Install it from the organization-owned Google account, as with the rest of the setup.
The button works from the Sheet only, so volunteers who just add photos or calendar events need to know to open the Sheet. Put a "Click Website → Update website now when you're done" note in the first row or in a README tab. The nightly rebuild still catches everything regardless.
Amplify builds take a few minutes, and the button doesn't report build status. If you want that feedback, it would need a status badge or an Amplify notification email, which is worth setting up for build failures anyway: Amplify supports email notifications per branch under Hosting → Notifications.

I can also draft the one-page volunteer guide next, covering how to add a resource, an event, and photos, and how to publish.
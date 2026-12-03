HOTEL IYENGAR'S BILLING — INSTALLABLE APP + PRIVATE-TOKEN CLOUD SYNC

PACKAGE CONTENTS
- index.html: main billing application for the shop tablet
- viewer.html: read-only dashboard page for the owner's phone
- logo.png: official Hotel Iyengar's logo shown in the app and on printed bills
- Code.gs: Google Apps Script backend for a private Google Sheet
- cloud-config.js: contains only the Apps Script web-app URL; no access token
- manifest*.webmanifest, icons, register-sw.js, sw.js: Android PWA installation/offline shell

IMPORTANT STATUS
This package is prepared, but it is NOT live until you complete the Google Sheet, Apps Script deployment, add the web-app URL to cloud-config.js, and install both device versions. Do not enter real transactions until the cloud test is successful.

SECURITY DESIGN
- Keep the Google Sheet private in your Google account.
- The Apps Script endpoint is deployed as a web app accessible to anyone, but every data request must include a long random token.
- setup() generates two different tokens: READ-ONLY and OWNER WRITE.
- The READ-ONLY token can only retrieve data. It cannot upload or change records.
- The OWNER WRITE token can upload and read back data. Enter it only on the billing tablet.
- Tokens are entered into the app on each device and stored in that device's browser storage. They are NOT put in this GitHub repository or cloud-config.js.
- Never share the OWNER WRITE token. Anyone with it can change the cloud data. The viewer token should only be given to trusted people who may view business reports.
- GitHub repository contains app source code. Do not put sales data, customer data, or tokens in the repository.

PART A — CREATE THE PRIVATE GOOGLE SHEET
1. Sign in to the Google account that should own the cafe data.
2. Create a new blank Google Sheet. Keep its sharing setting Restricted (only you / invited Google accounts).
3. In the sheet, open Extensions > Apps Script.
4. Replace the editor contents with the complete supplied Code.gs file. Save.
5. In the function dropdown, choose setup and click Run once. Approve the requested Google permissions.
6. Open the execution log (or the run's log output). Copy BOTH values exactly:
   - READ-ONLY TOKEN
   - OWNER WRITE TOKEN
7. Do NOT run setup() again after this. It clears the _SYNC tab and regenerates the tokens.

PART B — DEPLOY THE APPS SCRIPT WEB APP
1. In Apps Script, click Deploy > New deployment.
2. Select type: Web app.
3. Execute as: Me.
4. Who has access: Anyone.
5. Deploy and complete Google's authorization prompts.
6. Copy the web-app URL ending in /exec. Keep it private as an operational detail; it is not an access token.

PART C — ADD THE WEB-APP URL TO THE APP
1. In GitHub, open cloud-config.js and tap the pencil (Edit) button.
2. Replace the empty URL with the /exec URL, keeping the single quotes. Example format only:
   window.IYENGAR_CLOUD_URL = 'https://script.google.com/macros/s/DEPLOYMENT_ID/exec';
3. Leave the rest of the file unchanged. There should be no API key or token in this file.
4. Commit the change. Wait for GitHub Pages to publish it.

PART D — PUBLISH WITH GITHUB PAGES
1. In the repository, open Settings > Pages.
2. Under Build and deployment, choose Deploy from a branch.
3. Select branch main and folder /(root), then Save.
4. Wait until GitHub shows the published HTTPS website URL.

PART E — INSTALL AND CONNECT THE TABLET
1. On the Android billing tablet, open the published HTTPS URL ending in /index.html in Chrome.
2. When prompted, paste the OWNER WRITE TOKEN from Apps Script.
3. Install the app from Chrome menu (three dots) > Install app / Add to Home screen.
4. Open the app and check the cloud status in the header. Add a temporary test product/expense only after the cloud status indicates successful connection.

PART F — INSTALL AND CONNECT THE PHONE VIEWER
1. On the phone, open the same site URL followed by /viewer.html?mode=viewer.
2. When prompted, paste the READ-ONLY TOKEN.
3. Install this page from Chrome menu > Install app / Add to Home screen.
4. The viewer refreshes cloud data approximately every 30 seconds while open. It displays the Reports screen and does not show billing-entry screens.

SYNC BEHAVIOUR
- The tablet remains the single writer. Its local changes are queued and sent to the Google Sheet after a short debounce.
- The phone viewer only reads. It cannot write to the cloud with the read-only token.
- The tablet loads existing cloud data on startup. If the cloud is genuinely empty and the tablet already has local data, the app uploads that data as the initial cloud copy.
- Do not use multiple billing tablets as simultaneous writers. This is a simple single-writer sync design, not a multi-user conflict-resolution system.
- Keep using the app's JSON backup and periodically download a spreadsheet export as extra backups.
- Keep the tablet online for sync. Offline bills stay on the tablet until the connection returns and the next local write triggers sync; reopen the app and verify the cloud status before relying on them from the phone.

TEST BEFORE LIVE USE
1. Add a clearly named temporary product on the tablet, then add a small test bill or expense.
2. Wait until the tablet shows “Synced”.
3. Open/refresh the phone viewer and verify the test data appears.
4. Confirm the phone has no billing-entry tabs.
5. If anything fails, stop and troubleshoot before entering real sales. Remove test records only after verifying the app's delete/void workflow and a backup.

PRINTER
The app retains Browser print, RawBT and BLE Bluetooth options. Android printer support depends on the printer and print service. Test the actual 80 mm printer before live billing.

FREE SERVICE LIMITS
GitHub Pages and Google Apps Script have quotas and terms. This is a no-subscription setup, not a guaranteed commercial hosting/SLA service. Google Apps Script web app access is set to Anyone because the app uses its own separate read/write tokens; keep the Google Sheet itself Restricted.

DOWNLOAD / BACKUP NOTE
The app uses the browser's native download feature for JSON backups and Excel exports, so these functions work in normal Chrome/PWA rather than depending on a Claude-only download bridge.

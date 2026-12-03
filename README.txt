HOTEL IYENGAR'S BILLING — INSTALLABLE AND CLOUD-SYNC PACKAGE

WHAT THIS PACKAGE DOES
- Keeps your existing billing screens, receipt builder, products, expenses, salary and reports.
- Makes the app installable from Chrome on Android (PWA; no APK or Play Store needed).
- Keeps local IndexedDB storage so billing continues when offline.
- Adds optional Google Sheets cloud sync. Tablet is the writer; phone should use viewer mode.

IMPORTANT
The app is not yet connected to your Google account. You must deploy the free Apps Script backend and paste its URL/key into cloud-config.js. Until that is done, data remains local to each device and will NOT appear on your phone.

PART A — CREATE FREE CLOUD STORAGE (Google Sheets + Apps Script)
1. Create a blank Google Sheet in your Google account.
2. Open Extensions > Apps Script.
3. Replace the editor contents with the supplied Code.gs and Save.
4. In the function dropdown, select setup and click Run. Approve Google permissions.
5. In Apps Script, open Executions or View > Logs and copy the API KEY printed by setup.
6. Click Deploy > New deployment > Select type: Web app.
7. Execute as: Me. Who has access: Anyone. Deploy and authorize.
8. Copy the Web app URL ending in /exec.
9. Open cloud-config.js and paste the URL and API key between the quotes. Save.
10. Re-upload/re-publish the app files after editing cloud-config.js.

PART B — HOST THE APP FREE
The app must be hosted on HTTPS for Android installation. A free static host such as GitHub Pages can host these files.
1. Create a GitHub repository (public is simplest for free Pages hosting).
2. Upload all files in this folder to the repository root.
3. In repository Settings > Pages, choose Deploy from a branch, select main and /(root), Save.
4. Wait for the published HTTPS URL.

PART C — INSTALL ON ANDROID
1. On the tablet, open the published URL in Google Chrome.
2. Open Chrome menu (⋮) > Install app / Add to Home screen.
3. Install and open the app. Connect to the internet on first launch so it can pull the cloud data.
4. Use this normal URL on the tablet for billing.
5. On your phone, open https://your-site/.../viewer.html and install that page. It has a separate manifest that launches directly in read-only Reports mode
6. Install that version on your phone. It opens directly to Reports and only refreshes cloud data; it does not show billing-entry screens.

HOW SYNC WORKS
- Tablet changes are sent to the Google Sheet after a short delay.
- Phone viewer refreshes cloud data every 30 seconds while the app is open.
- First launch on a tablet with an empty cloud will upload its local data. If the cloud already has data, cloud data replaces the local copy on that device.
- Use only one billing tablet as the writer. Do not use the phone's normal (non-viewer) URL to enter data.
- Keep using the app's backup function as an additional backup.

PRINTER
The app retains the existing Browser print, RawBT and BLE Bluetooth options. Android print behavior depends on your printer and print service. Test print before live billing.

LIMITATIONS / SECURITY
- This is a free, user-managed setup; GitHub Pages and Apps Script are external services with their own quotas/terms.
- Anyone who obtains both the published app and its API key could access the sync endpoint. Do not publish the key separately or share the app source with untrusted people. The app's existing owner PIN is a screen lock, not strong server-side authentication.
- The phone viewer is read-only through the app interface, not a separately authenticated user account.
- Do not erase app browser data or uninstall before confirming cloud sync and backup.

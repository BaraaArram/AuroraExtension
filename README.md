# Arabic to English Extension

Small browser extension that translates Arabic name fields to English and provides a manual translation popup.

Quickstart
1. Load unpacked extension in Chrome/Edge (`chrome://extensions/` → Developer mode → Load unpacked) and select this folder.
2. Confirm `manifest.json` host permissions include your target domain.

Run & Build
- No build step required for the unpacked extension. Edit files directly and reload in the browser.

Local Integration
- Optional local lookup: the extension can query a local `access-api` bridge for user lookups; start the bridge from the workspace root if used.

Notes
- This cleaned repo is a fresh import and excludes large local DB files (`*.accdb`, `*.laccdb`, `*.csv`).

License
- Check repository license or project owner for usage terms.

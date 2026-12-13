# OpenCivic Android app

A Trusted Web Activity (TWA): a thin Android wrapper that opens the OpenCivic web app full screen in Chrome, with no address bar. The APK is small because the app itself is the website.

- **Web address (one place):** the repository variable `APP_URL` (default `https://opencivic-d3w5.onrender.com`), or the `app_url` input of the "Android app" workflow. `scripts/gen-config.mjs` turns it into the app's host, start address (`/app`) and Digital Asset Links statement. When hosting moves, change `APP_URL` and run the workflow; the new host must serve `/.well-known/assetlinks.json` (the backend does).
- **Package:** `io.github.benedict258.opencivic`. The signing-key SHA-256 fingerprint is in `web/public/.well-known/assetlinks.json`. If the signing key is ever replaced, update the fingerprint there.
- **Signing:** repository secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. The keystore is never committed. Losing it means users must uninstall and reinstall to update.
- **Build:** `.github/workflows/android.yml` (push to `android/`, a tag `android-v*`, or run by hand). Outputs `OpenCivic.apk` and `OpenCivic.aab` as artifacts and in a GitHub Release. The landing page links to `releases/latest/download/OpenCivic.apk`.
- **Icons:** `python3 android/tools/make-icons.py` redraws the PNG icons (web manifest and Android) from the same shapes as `web/public/icon.svg`.
- iOS is not built.

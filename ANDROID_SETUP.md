# Android build preparation

This branch is a **non-destructive starting point** for a Capacitor Android wrapper. The existing GitHub Pages app on `main` is untouched.

## Important: inventory safety

The browser app saves inventory and photos in **origin-specific IndexedDB** on the device. A native Capacitor WebView uses different storage, so existing cards **will not automatically appear** in the APK. Export a JSON backup from the working browser app and import it into the installed Android app. Keep the original browser app and backup until you have verified the migration.

## Before building

1. Create `www/` and copy the production `index.html`, `storage.js`, `sw.js`, and `manifest.webmanifest` into it. Keep relative paths unchanged. Do not replace production source files.
2. Install Node.js and run `npm install`.
3. Run `npm run android:add`, then `npm run android:sync`.
4. Build with Android Studio or Gradle in an Android SDK environment. Android SDK and Java setup are required.
5. Verify offline launch, IndexedDB persistence after force-close/restart, photo gallery and camera, JSON export/import, and duplicate copy costs on a physical Android phone.

**Not yet a buildable APK:** the native Android platform, bundled `www` assets, and device testing still need to be completed. Do not merge until those are in place.

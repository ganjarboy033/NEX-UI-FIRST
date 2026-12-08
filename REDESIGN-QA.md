# Nexora Cloud — CSS-first redesign QA report

## Scope

This package contains the React/TypeScript/Vite + Capacitor project with the CSS-first lavender tonal UI refinement. It does not migrate the app to Jetpack Compose or a native-only architecture.

## Changes included

- Clean single-row mobile header with the `N` control trigger and a pull-down / tap control hub.
- Backup status and backup actions moved into the control hub instead of occupying a permanent top-of-page banner.
- Gallery source, media type, cloud provider, Telegram channel, and upload-status controls grouped in the control hub.
- Quick actions for batch selection, grid density, justified layout, sync, upload, album creation, transfer, duplicate detection, Telegram API, and cloud API.
- Four-item floating navigation pill, safe-area padding, viewer/nav separation, and drawer z-index elevation.
- Dark lavender default settings for fresh installs, while preserving the existing customization model and saved settings.
- Solid tonal surfaces and reduced blur/ambient animation on Android.
- Album directory moved to the top of the Album page with a two-column grid.
- Validated-video viewer controls for playback, seek, mute, playback rate, and fullscreen.
- Responsive viewer details and bottom action pill styling.

## Preservation checks

The following native Java source files were byte-for-byte identical to the originals in the uploaded project ZIP:

- `NexoraCloudHttpPlugin.java`
- `NexoraTdlibPlugin.java`
- `NexoraDevicePlugin.java`
- `NexoraTransferForegroundService.java`

The Capacitor architecture, package manifest, lockfile, and Android project structure were retained. The redesign modifies UI/state defaults only; it does not replace native plugin implementations.

## Checks performed in this environment

| Check | Result |
|---|---|
| TypeScript/TSX parser pass across source files | Passed — 35 files, zero syntax diagnostics |
| Relative TS/TSX import/export resolution | Passed — zero unresolved relative paths |
| CSS parser pass | Passed — `src/index.css` parsed successfully |
| Native bridge/service file comparison | Passed — all four listed Java files unchanged |
| ZIP archive integrity | Passed — `unzip -t` reported no archive errors |
| Full `npm run build` | Not run successfully — dependency installation could not complete because the npm registry was unreachable (`EAI_AGAIN`) in this environment |
| Android APK build / device runtime test | Not run — requires installed dependencies and Android SDK/build environment |

## Important verification note

Static source checks are not a substitute for a full dependency-backed TypeScript/Vite build or an Android runtime test. Before release, run:

```bash
npm ci
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

Then verify the control hub, file selection, media viewer, Android Back handling, transfers, TDLib login, and foreground-service behavior on a physical Android device. Video playback of `.mkv` and other containers remains dependent on codec/container support in the installed Android System WebView.

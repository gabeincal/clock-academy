# Clock Academy

A dependency-free clock learning PWA for iPhone, iPad and desktop. Four modes and five levels. Voice recordings are Kokoro af_heart MP3s, loaded only as needed.

## Run locally
Serve the repository with `python3 -m http.server 8000` and open http://localhost:8000. Offline service worker requires HTTPS or localhost (registration currently HTTPS only). GitHub Pages serves production.

## Release checklist
1. Update the visible version in index.html, version.json, the CSS/JS query strings, and the service-worker shell cache/version references together.
2. Run `node tests/smoke.cjs` and test all four modes on Safari, including standalone iOS playback, level selection, update prompts and offline reload.
3. Commit all changed files together. Verify GitHub Pages deployment; older v1.10 clients discover the release from the HTML version label.

Offline: the app shell is cached after a successful online installation. Audio recordings are cached on demand; previously unplayed recordings require connectivity. No audio assets are modified.

## Native iOS build (Capacitor 8)
On a Mac with Node 22+ and Xcode installed, run `npm install` then `npm run ios`. The script verifies all 1,440 English and Spanish MP3s, builds a local web bundle, generates the iOS project if needed, syncs it and opens Xcode. No server URL is configured. Native builds remove the website update mechanism and service worker; updates are distributed via the App Store. Select your signing team in Xcode, verify the bundle ID `com.kailuna.clockacademy`, set an incrementing build number, and configure the AppIcon asset before archiving. Generated ios/ and www/ are local, so retain the ios/ folder for signing and native customizations. Run the build again after pulling changes. Test in airplane mode, on iPhone and iPad, in both languages. The website remains unchanged.

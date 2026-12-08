# Clock Academy

A dependency-free clock learning PWA for iPhone, iPad and desktop. Four modes and five levels. Voice recordings are Kokoro af_heart MP3s, loaded only as needed.

## Run locally
Serve the repository with `python3 -m http.server 8000` and open http://localhost:8000. Offline service worker requires HTTPS or localhost (registration currently HTTPS only). GitHub Pages serves production.

## Release checklist
1. Update the visible version in index.html, version.json, the CSS/JS query strings, and the service-worker shell cache/version references together.
2. Run `node tests/smoke.cjs` and test all four modes on Safari, including standalone iOS playback, level selection, update prompts and offline reload.
3. Commit all changed files together. Verify GitHub Pages deployment; older v1.10 clients discover the release from the HTML version label.

Offline: the app shell is cached after a successful online installation. Audio recordings are cached on demand; previously unplayed recordings require connectivity. No audio assets are modified.

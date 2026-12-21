# Kailuna Academy (formerly Clock Academy)

A dependency-free clock learning PWA for iPhone, iPad and desktop. Four modes and five levels. Voice recordings are Kokoro af_heart MP3s, loaded only as needed.

## Run locally
Serve the repository with `python3 -m http.server 8000` (or `node tests/serve.cjs 8000`) and open http://localhost:8000. Offline service worker requires HTTPS (registration is HTTPS only). GitHub Pages serves production.

## Development
Requires Node 22+. Run `npm install` once.

- `npm test` — fast unit and project checks (game logic, versions, media, offline cache, Spanish coverage). No browser needed.
- `npm run test:e2e` — plays full missions in Chrome on iPhone, iPad and dark-mode sizes. First time: `npx playwright install chromium`.
- `npm run format` / `npm run format:check` — the source is kept readable with Prettier. Never commit minified source.
- `npm run version:bump -- 1.169` — updates the version everywhere it appears (index.html, sw.js, version.json, package files).

Code that only makes sense on the website (update checker, service worker, update banner) sits between `web-only:start` and `web-only:end` comments in `app.js` and `index.html`. `scripts/build-native.cjs` strips those blocks from the iOS build.

Commits to `main` deploy the website (Cloudflare Workers, Cloudflare Pages and GitHub Pages); pushes to any other branch get a Cloudflare Pages preview at `https://<branch>.kailuna-academy.pages.dev`. Run the tests before pushing to `main`.

## Release checklist
1. `npm run version:bump -- <next>` for app releases (documentation-only changes need no bump).
2. `npm test` and `npm run test:e2e`, then test all modes on Safari, including standalone iOS playback, level selection, update prompts and offline reload.
3. Push to `main` and verify the website deployment. Older v1.10 clients discover the release from the HTML version label, which must stay on one line (`>vX.Y</button>`).

Offline: the app shell is cached after a successful online installation. Audio recordings are cached on demand; previously unplayed recordings require connectivity.

## Native iOS build (Capacitor 8)
On a Mac with Node 22+ and Xcode installed, run `npm install` then `npm run ios`. The script verifies all 1,440 English and Spanish MP3s, builds a local web bundle, generates the iOS project if needed, syncs it and opens Xcode. No server URL is configured. Native builds remove the website update mechanism and service worker; updates are distributed via the App Store. Select your signing team in Xcode, verify the bundle ID `com.kailuna.clockacademy`, set an incrementing build number, and configure the AppIcon asset before archiving. Generated ios/ and www/ are local, so retain the ios/ folder for signing and native customizations. Run the build again after pulling changes. Test in airplane mode, on iPhone and iPad, in both languages. The website remains unchanged.


## App Store release backlog

- [ ] Family device sync for the native iOS app: use private CloudKit storage to synchronize learner profiles, unique character choices, unlocked/current levels, daily missions, achievements, practice history and certificate eligibility across iPhone and iPad signed in to the same Apple Account.
- [ ] Investigate optional parent-controlled CloudKit sharing for family members using different Apple Accounts. Apple Family Sharing alone does not sync app data.
- [ ] Preserve offline practice and merge concurrent progress safely; prevent older data from overwriting achievements or resurrecting deleted profiles, and resolve duplicate character assignments.
- [ ] Review children's privacy, parental controls, data deletion, iCloud entitlements and App Store privacy disclosures before enabling sync.
- [ ] Test migration from existing local profiles, offline recovery and cross-device sync on physical devices. Keep the web version local for now.

These are planned native-release features, not implemented yet.

## Immersive quest artwork (v1.80)
The four story modes use one full-scene stage and the existing live SVG clock or digital display. `QUEST_NOTICE_LAYOUTS` in `quests.js` defines the asset, bilingual label, theme and normalized board position. Ten new/reworked painted scenes have dedicated noticeboards; twenty existing paintings use themed composited noticeboards pending replacement with purpose-painted artwork. The magnifier enlarges the live time display without changing the question. `scene-bus.webp` is the new station painting; the older `bus.webp` remains in use for routine tiles. All assets are cached offline and included in native builds. Review every scene in portrait and landscape on real iPhone/iPad before claiming full visual signoff.

### v1.83
Pirate Treasure now has a full portrait painting with a real wooden noticeboard and a blank parchment area for the live clock and bilingual title. Eleven scenes have purpose-painted boards; nineteen still use the temporary composited treatment.

### v1.84
All 30 story quests now use scene artwork with painted noticeboards, measured per-scene coordinates, live clocks and bilingual labels. The legacy composited boards and blurred image backdrops have been removed. Portrait and compact paintings are fitted at their native aspect ratio rather than stretched or cropped. Six of the 19 replacements are full portrait illustrations; thirteen are compact crops from a generated overview sheet (183–196 px wide), pending higher-resolution individual replacements. Separate original art remains available for routine and elapsed-time mini-games. Physical device review remains outstanding.

### v1.87
Illustrated academy entrance with a live localized sign, responsive profile cards, and up to six new learner profiles. Existing profiles above six are retained and can still be managed; creation is blocked until fewer than six remain. Ten animal characters remain available for selection. The two welcome WebPs are included in the offline cache and native bundle.

### v1.88
Restore the original illustrated side borders and flower-lined garden path from the approved welcome mockup. The live profile panel uses the full frame asset, the former separate footer is removed, and single profiles are centered. The six-profile cap is unchanged.

### v1.89
Automatically switch the welcome illustration and profile frame using prefers-color-scheme, including live changes to the device setting. The dark palette applies to profile cards, all dialogs, round feedback and gameplay controls. Both nighttime WebP assets are included in the offline/native manifest. The compact profile name row is explicitly reserved. Physical device visual confirmation remains outstanding.

## Cloudflare migration (prepared, not yet deployed)
See [CLOUDFLARE.md](CLOUDFLARE.md) for the free-tier Workers setup and dedicated web build. The current GitHub Pages deployment remains available pending verification; local web profiles are origin-specific.

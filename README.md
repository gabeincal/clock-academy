# Kailuna Academy (formerly Clock Academy)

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

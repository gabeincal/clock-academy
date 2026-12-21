# Kailuna Academy — agent deployment and artwork handoff

> **Since December 2026:** the source is formatted with Prettier, `npm test` and `npm run test:e2e` replace the old string-matching `tests/smoke.cjs`, and version bumps use `npm run version:bump -- <next>`. Owner-approved changes still go directly to `main`; run `npm test` (and `npm run test:e2e` for UI changes) first. Keep web-only code inside the `web-only:start` / `web-only:end` markers. The artwork transfer process below is unchanged.

Read this file before performing artwork uploads, commits, or releases. The owner has explicitly asked that future sessions reuse the working Base64 transfer process instead of repeatedly asking them to upload or run commands.

## Repository and deployment

- Repository: `gabeincal/clock-academy`; target branch: `main` for owner-approved direct releases.
- Production web/PWA: GitHub Pages until Cloudflare cutover is verified. Target: academy.kailuna.co, Worker kailuna-academy on Workers Free. See CLOUDFLARE.md. Cloudflare uses `node scripts/build-web.cjs`, never the native `npm run build`. Keep the old origin available for local profile migration. A successful GitHub commit is not proof that Pages has deployed; verify deployment separately when possible.
- Native iOS: Capacitor 8, bundle ID `com.kailuna.clockacademy`; on Mac, `npm install`, then `npm run ios`. Native distribution is through the App Store, not the web service worker.
- GitHub connector has demonstrated binary blob creation and write access to main. Use it rather than asking the owner to manually push, unless an actual attempt fails and no alternative works.

## Proven binary transfer (verified in v1.133)

Reference commit: 74c9f8fadbaf8d1cb1eb0dd7c61ec0398bf9d44d (hot air balloon, Batch 4).

1. Generate the requested artwork. In the file-processing runtime, use Pillow to encode the actual image to WebP, preserving the original aspect ratio and adequate resolution. Inspect the result and determine the painted board's safe interior coordinates. Avoid putting a static clock or text on the artwork.
2. Bridge the file-processing runtime to the GitHub connector with a generated **text attachment** (e.g. a .py or .txt file) containing the complete Base64-encoded WebP on one line. A generated Python handoff file with a base64.b64decode('...') literal worked. Make the text attachment available to the current conversation; do not assume the connector can directly read /mnt/data.
3. In the tool orchestration environment, use files.list on the conversation to locate the text attachment's file ID, then files.read with the exact file ID and sufficient max_lines. Extract the Base64 string programmatically in the same call; do not print the string or copy it through model output. Verify that it is complete (length divisible by 4; compare length/hash or decoded bytes with the original where possible).
4. Pass that string directly to GitHub create_blob with repository_full_name='gabeincal/clock-academy', encoding='base64', content=<complete Base64>. Save the returned blob SHA. In the verified balloon transfer the Base64 payload was 547,300 characters. No manual terminal command was necessary.
5. Fetch the current main commit and the exact existing source files at that commit. Prepare all text edits against this snapshot. Use GitHub create_tree with base_tree_sha set to the current parent SHA (accepted in the verified workflow), tree_elements containing the binary path with mode='100644', type='blob', sha=<binary blob SHA>, and text paths with mode='100644', type='blob', content=<complete updated text>. Preserve all other tree entries.
6. Create the Git commit with the returned tree SHA and current main parent SHA. Compare parent to the new commit before moving the branch; confirm that only the intended paths were changed, no unexpected deletions, one commit ahead and zero behind. Update main with force=false and expected_sha=<parent SHA>. If main advanced, re-fetch and reconcile; never force-push or overwrite concurrent work.
7. Verify main points at the resulting commit and report the commit link, version and actual test/deployment status.

If the text attachment is not visible, inspect available conversation attachments and retry the bridge; do not immediately conclude that binary transfer is unsupported. If an actual tool failure prevents transfer, disclose it and do not claim a commit or deployment. This method also applies to other binary assets, subject to size/tool limits.

## Artwork and release checks

- Story art: `quest-art/*.webp`; use the correct existing asset path and preserve any separate art used in other modes.
- `QUEST_NOTICE_LAYOUTS` in `quests.js`: measure source image dimensions and the safe board interior; normalize x/y/w/h and use width/height for the scene ratio. Keep bilingual labels and dynamic SVG clock/digital display. Verify title, clock and zoom controls fit without overlap or clipping.
- For new asset IDs, check `quest-art/manifest.js`, offline caching in `sw.js`, and native bundle inclusion.
- For an app release, run `npm run version:bump -- <next>`, which updates `index.html` (visible version and all cache-busting query strings), `version.json`, `package.json`, `package-lock.json`, and `sw.js` (shell cache and version references), keeps the package SemVer patch suffix, and leaves the audio cache alone. Documentation-only changes do not require a version bump.
- Run `npm test` and `npm run test:e2e` when a runnable checkout is available. Test portrait iPhone and iPad, Safari/PWA, all four modes, both languages, and offline/update behavior as relevant. Do not claim local, visual, device or deployment checks that were not performed.
- Keep artwork, placement and release changes in one atomic commit whenever possible. Report exact remaining blockers rather than repeatedly asking the owner to perform the already-proven transfer.

## Duration narration generation

Run `python3 scripts/record-duration.py --enable` in the owner's existing Kokoro virtual environment (English af_heart, Spanish ef_dora, speed 0.9, 24 kHz mono MP3 at 48 kbps). The generator reads the bilingual catalog from instruction-assets.js, validates every MP3 with ffprobe, skips existing valid files, and only enables the offline manifest and increments the version after all files exist. Until enabled, the duration activity retains device TTS. Commit the complete audio set and version/manifest changes together; never turn on the readiness flag with missing files.

## Extra story quests (v1.176)

`MORE_QUESTS` (a second story on each existing painting, ids like `train-2`) and `NEW_SCENE_QUESTS` (12 new scenes that need paintings) live in `quests.js`. They stay hidden until their id is in `MORE_QUESTS_READY` (instruction-assets.js). On the Mac, `bash scripts/record-missing-voiceovers.sh` records the narration (`scripts/record-quests.py`), runs `scripts/enable-quests.cjs` (enables every quest whose files all exist, registers new paintings in `quest-art/manifest.js`, bumps the version), tests and pushes. New paintings: save as `quest-art/<id>.webp` (1086 x 1448), then **measure the real noticeboard** and replace `NEW_SCENE_BOARD` (or give the scene its own layout row) before enabling. Art briefs: project files `quests/QUEST-PROPOSAL.md`.

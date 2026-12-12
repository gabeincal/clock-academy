# Artwork resolution audit — v1.139 baseline

All 47 WebP files in STORYBOOK_ASSET_IDS were checked at commit 44f6b2d5defa89e8b7ef4f6f31eaeec39e552eb7 using the actual WebP headers. These are intrinsic source dimensions, not displayed CSS sizes. No visual quality rating is implied by resolution alone.

## Batch A — urgent legacy UI artwork (new individual paintings)

| Asset | Current dimensions | Usage | Proposed replacement |
|---|---|---|---|
| bedtime.webp | 99 × 57 | Day in order: Bedtime tile | Completed v1.141 — 1024 × 1024 square watercolor |
| trophy.webp | 182 × 83 | Round completion modal | Completed v1.144 — 1200 × 600 watercolor |
| dashboard.webp | 321 × 143 | Daily mission artwork | Completed v1.145 — 1400 × 620 watercolor |
| celebrate.webp | 314 × 156 | Round completion modal | Completed v1.147 — 1200 × 600 watercolor |

Bedtime is particularly small because its landscape image is fitted with object-fit:contain inside an equal-height activity tile. Repaint with a square composition and tight subject framing instead of stretching or upscaling the original. Keep the shared routine layout, labels, and selection-number badge intact. Inspect real iPhone portrait and iPad layouts after replacement.

## Batch B — activity/routine tiles

| Asset | Current dimensions |
|---|---|
| flowers.webp | 308 × 400 → 1024 × 1024 (completed v1.148) |
| picnic.webp | 380 × 414 → 1024 × 1024 (completed v1.149) |
| pancakes.webp | 386 × 414 → 1024 × 1024 (completed v1.151) |
| pizza.webp | 400 × 414 → 1024 × 1024 (completed v1.152) |
| soccer.webp | 474 × 460 → 1024 × 1024 (completed v1.153) |
| bus.webp | 512 × 512 → 1024 × 1024 (completed v1.155) |

These are separate from the high-resolution scene-* versions used for the story noticeboards. Repaint square activity-focused art, not copies of clock noticeboard paintings. Preserve filenames to avoid breaking the existing routines, elapsed-time scene and other mini-games.

## Batch C — medium-resolution artwork

| Asset | Current dimensions |
|---|---|
| quick-meadow.webp | 600 × 408 → 1200 × 816 (completed v1.156) |
| speed-meadow.webp | 720 × 372 → 1440 × 744 (completed v1.157) |
| food-stand.webp | 880 × 470 → 1408 × 752 (completed v1.158) |
| pirate.webp | 680 × 897 → 1086 × 1448 (completed v1.159) |
| dino.webp | 680 × 918 → 1086 × 1448 (completed v1.160) |

Upgrade after the legacy UI/tiles. Pirate and dinosaur are full story scenes: remeasure the baked-in noticeboard coordinates in quests.js if repainted. The other three are mini-game paintings; preserve layout/aspect ratio.

## Already high resolution / adequate for current use

| Asset | Dimensions |
|---|---|
| plane.webp | 1086 × 1448 |
| cookies.webp | 1101 × 1428 |
| train.webp | 1086 × 1448 |
| balloon.webp | 1086 × 1448 |
| rocket.webp | 1086 × 1448 |
| sail.webp | 1086 × 1448 |
| movie.webp | 1101 × 1428 |
| robot.webp | 1184 × 1328 |
| icecream.webp | 1086 × 1448 |
| cake.webp | 1086 × 1448 |
| penguins.webp | 1101 × 1428 |
| dog.webp | 1086 × 1448 |
| bunny.webp | 1101 × 1428 |
| giraffe.webp | 1312 × 1199 |
| chickens.webp | 1184 × 1328 |
| potion.webp | 1101 × 1428 |
| dragon.webp | 1199 × 1312 |
| fairy.webp | 1200 × 1311 |
| carnival.webp | 1199 × 1312 |
| bubbles.webp | 1101 × 1428 |
| scene-bus.webp | 1086 × 1448 |
| scene-pizza.webp | 1086 × 1448 |
| scene-pancakes.webp | 1086 × 1448 |
| scene-picnic.webp | 1086 × 1448 |
| scene-soccer.webp | 1101 × 1428 |
| scene-flowers.webp | 1101 × 1428 |
| scene-books.webp | 1198 × 1313 |
| scene-stars.webp | 1190 × 1322 |
| welcome-hero.webp | 1024 × 580 |
| welcome-frame.webp | 1024 × 956 |
| welcome-hero-dark.webp | 941 × 508 |
| welcome-frame-dark.webp | 941 × 1164 |

Workflow: read AGENTS.md for the proven binary transfer, optimize new images as WebP, preserve painted board geometry where required, and verify crop/size on physical devices. Audit is a replacement backlog, not a claim that the images have been repainted.

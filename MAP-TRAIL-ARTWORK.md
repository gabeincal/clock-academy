# Map Trail — artwork brief for the graphic artist

Map Trail is the map-reading mode (v1.177). It works today with flat colours and emoji stand-ins; every picture below replaces a stand-in. Nothing in the app needs changing when art arrives except switching `MAP_ART_READY` in `maptrail.js` and dropping the files in `quest-art/` (a developer session does this).

## How the app uses the art
- The app draws roads, routes, grid lines, labels, letters and numbers **on top of** the paintings, in code. That is why the paintings carry no text: one set of art serves English and Spanish, and questions change every time.
- Maps are shown inside a rounded frame at a **5 : 4 landscape** ratio (300 × 240 in the code), on phones about 330 px wide, so every map is painted at 1500 × 1200. Keep the main subject away from the outer 6% edge.
- Icons sit on the map at about 36 px on a phone, so each must read clearly when tiny: one bold object, simple silhouette, soft outline, no fine detail.
- Style: the same warm watercolor storybook look as the existing scenes in `quest-art/`. Cream, soft greens, no harsh black outlines.
- North is always up on every map.

## Level guide (what each map must make possible)
1. Full hours: a gentle village. Four clearly separate spots for icons, a dirt path winding between them.
2. Half hours: open meadow with room for five icons: one in the middle and one each to the north, east, south and west, about equal distance apart.
3. Quarter hours: a 4 × 3 grid will be drawn over the map, so each of the 12 squares should look a little different (trees, water, rocks) without strong lines that fight the grid.
4. Five minutes: a calm town/field map; a 10 × 8 grid and coloured routes go on top, so keep the ground quiet and light.
5. Every minute: region with a river or sea along one side and hills; places are a station (bottom left), a market (middle left) and a museum (top right), with a "bridge" crossing between them.

Watercolor storybook style like quest-art/. No text, numbers, roads, routes or grids painted in (the app draws them, so English and Spanish share one set). North is always up. WebP; icons and furniture transparent.

## A. Painted base maps (ground only)
No roads, no routes, no labels, no letters and no grid on the painting. The app draws roads, routes, grid and text on top, so questions can change every time and work in English and Spanish. Keep clear flat areas where icons will sit. North is always up. Same watercolor look as the story scenes.

- map-village.webp | 1500 × 1200 | L1 | Small village: meadow, a pond, a few trees. Four open spots for icons.
- map-valley.webp | 1500 × 1200 | L2 | Valley: a pond in the north, a hill, a river with a bridge, fields in the south.
- map-island.webp | 1500 × 1200 | L3 | Treasure island: beach, forest, rocks, a lagoon, a palm grove. Varied terrain so each grid square looks different.
- map-town.webp | 1500 × 1200 | L4 | Town ground: park, lake, rooftops, fields. Mostly calm so routes drawn on top stay readable.
- map-region.webp | 1500 × 1200 | L5 | Region: sea on one side, hills, a river, forest, farmland. Space for 6–8 stops.
- map-village-dark.webp, map-valley-dark.webp, map-island-dark.webp, map-town-dark.webp, map-region-dark.webp | 1500 × 1200 each | L1–L5 dark mode | The same five maps repainted for dark mode: same layout and landmarks in the same places, but evening colours (deep greens and blues, soft moonlit light, not pitch black). They show when the phone is in dark mode, so the app never mixes dark screens with bright maps. Paint all five or none.

## B. Place icons
Transparent background, 512 × 512, one object each, centered with a little margin. Watercolor, soft outline. No text on or beside the icons. **One version only: no dark-mode icons are needed.** In dark mode the app draws a soft light disc behind each icon so it reads clearly on the dark map, so please keep the icon colours light and clear enough to work on both a bright and a dark map.

- icon-home | L1+ | House
- icon-park | L1+ | Tree / park bench
- icon-library | L1+ | Library or book shop
- icon-bakery | L1+ | Bakery
- icon-school | L2+ | School
- icon-pond | L2+ | Pond with a boat
- icon-mill | L2+ | Windmill / mill
- icon-hill | L2+ | Hill with a flag
- icon-museum | L3+ | Museum
- icon-market | L3+ | Market stall
- icon-station | L3+ | Train / bus station
- icon-bridge | L3+ | Stone bridge
- icon-lighthouse | L3+ | Lighthouse
- icon-farm | L4+ | Farm / barn
- icon-castle | L4+ | Castle
- icon-beach | L4+ | Beach hut
- icon-camp | L5 | Campsite tent
- icon-cinema | L5 | Cinema

## C. Map furniture
Transparent PNG/WebP. The app writes all letters and numbers (N, S, E, O/W, A–D, 1–4) so one set of art serves both languages.

- compass-rose.webp | 512 × 512 | Compass with four points and a centre. No letters.
- map-frame.webp | 1400 × 1400, 9-slice | Parchment border that wraps any base map, torn edges allowed.
- legend-card.webp | 1000 × 300 | Blank parchment card for the key (icons are placed on it by the app).
- scale-ribbon.webp | 800 × 140 | Blank ribbon/plank where the scale ("1 square = 5 min") is written.
- x-marks-the-spot.webp | 256 × 256 | Red X for treasure grid.
- footprints.webp | 256 × 128 | Tiling footprint stamp for walking routes (L1–L4).
- route-dots.webp | 128 × 128 | Dashed-trail dot, 3 colours: red, blue, orange (route comparison).
- pin-ring.webp | 256 × 256 | Hand-drawn ring that highlights a tapped place (gold).
- road-closed.webp | 256 × 256 | Barrier / red cross for a closed road or bridge.
- bus-topdown.webp | 256 × 256 | Little bus seen from above, for the L5 timetable.
- bus-stop-sign.webp | 256 × 256 | Blank sign post for stops.
- timetable-board.webp | 900 × 500 | Wooden board for the timetable, blank writing area.

## D. Learner markers
Reuse the 10 animal characters as map pins.

- pin-<animal>.webp | 256 × 256 × 10 | Each animal head in a round pin with a point at the bottom, so the learner's own animal walks the map.


# World Clocks — artwork brief for the graphic artist

World Clocks is a Level 5 challenge: "It is 3:00 PM in New York. Madrid is 6 hours ahead. What time is it in Madrid?", plus day changes and flights. It works today with a flat blue strip and emoji stand-ins; every picture below replaces a stand-in. When the art arrives a developer session switches `WORLD_ART_READY` in `worldclock.js` and drops the files in `quest-art/`. Nothing else in the app changes.

## How the app uses the art
- The app draws **all text, numbers, pins, arcs and clocks on top** of the paintings, in code. Paint **no text, letters, numbers, clocks, arrows, flags or borders** anywhere. One set of art then serves English and Spanish, and every question can use any pair of cities.
- Style: the same warm watercolor storybook look as the story scenes and Map Trail (cream, soft blues and greens, no harsh black outlines).
- WebP. Painted images are opaque; icons are transparent.
- **Light and dark:** the map and the plane exist in two versions (day and evening). The phone's dark mode shows the evening version, so the app never mixes a dark screen with a bright map. Paint both or neither.

## 1. World map strip (the main picture)
- `world-map.webp` and `world-map-dark.webp`, **1500 × 600 px**, 5 : 2 landscape, opaque, no rounded corners (the app rounds them).
- Shown at about 330 px wide on a phone, so it is a small picture: bold, simple shapes, soft edges, not much detail.
- A friendly, flattened, **plain-rectangle world map: the left edge is the Pacific, Americas in the left third, Europe and Africa in the middle, Asia and Australia to the right, New Zealand near the right edge.** Equal scale across the width (no curved globe). Keep a 110 px calm margin of ocean at both the left and right edges.
- **24 vertical time-zone bands**, equal width, running full height, alternating two very close tints (so children see "one band = one hour"). The 24 bands start at x = 110 px and end at x = 1390 px, so each band is **53.3 px wide** (1280 ÷ 24). Keep band contrast gentle so the land stays readable and the pins stay clear. The strips at the very left and right (0–110 px and 1390–1500 px) are plain ocean.
- The app places city pins on a **horizontal line at y = 350 px** and city names under it at **y ≈ 490 px**, and draws a dashed arc and "+6 h" above the pins between about y = 130 and 350. So, **keep three calm areas with soft, low-contrast painting and no strong shapes or dark colours:**
  - the arc zone: y 100–340,
  - the pin row: y 300–400 (the pins are about 55 px across),
  - the name row: y 440–540 (names are about 40 px tall and are drawn in dark green on the day map and in cream on the evening map, so the day map must be light there and the evening map dark there).
  Land and sea can still be visible in those zones; just keep them quiet and evenly toned. Land shapes with strong detail belong at the very top (y < 100) and bottom (y > 560) edges.
- The pins are placed by time zone, not by real latitude, so a city's pin will not sit exactly on its real spot. That is fine; do not mark any cities on the painting.
- Pin x positions, in case it helps the composition (each pin is centred on its band): Los Angeles 323, Mexico City 430, New York and Bogotá 483, Buenos Aires 590, London 750, Madrid 803, Cairo 857, Moscow 910, Dubai 963, Bangkok 1123, Beijing 1177, Tokyo 1230, Sydney 1283, Auckland 1390.
- Evening version: same layout, same bands in the same places, same land shapes, painted in evening colours (deep blues and teals, soft moonlight, a few tiny stars; not pitch black).

## 2. City pin icons (15)
- `world-la.webp`, `world-mexico.webp`, `world-ny.webp`, `world-bogota.webp`, `world-buenos.webp`, `world-london.webp`, `world-madrid.webp`, `world-cairo.webp`, `world-moscow.webp`, `world-dubai.webp`, `world-bangkok.webp`, `world-beijing.webp`, `world-tokyo.webp`, `world-sydney.webp`, `world-auckland.webp`.
- **512 × 512 px, transparent background**, one object centred with a small margin, soft outline, no text.
- The app shows each on a small round white badge (about 22 px on a phone) and again beside the city card (about 28 px), so the object must read as one bold silhouette at that size. **One version only**: the app draws a light disc behind it in dark mode, so keep colours clear enough for both.
- What to paint: Los Angeles — palm tree; Mexico City — taco; New York — Statue of Liberty; Bogotá — coffee cup; Buenos Aires — tango dancer; London — big wheel; Madrid — paella pan; Cairo — camel; Moscow — onion-dome tower; Dubai — skyscraper; Bangkok — temple; Beijing — panda; Tokyo — tower; Sydney — kangaroo; Auckland — kiwi bird.

## 3. Plane for the flight questions
- `world-plane.webp` and `world-plane-dark.webp`, **256 × 256 px, transparent**, a little painted airliner seen from the side, flying to the right (east). The app flips it for westward flights, so the paint must look the same flipped (no text, no flag on the tail). The dark version has the same shape with lights on and slightly deeper colours; if one version works on both backgrounds, supply the same file under both names.

## Checklist
- `world-map.webp`, `world-map-dark.webp` (1500 × 600)
- 15 × `world-<id>.webp` (512 × 512, transparent)
- `world-plane.webp`, `world-plane-dark.webp` (256 × 256, transparent)
- No text or clocks in any image. Same band positions in day and evening maps.

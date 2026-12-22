# World Clocks — artwork brief (for the graphic artist)

World Clocks is a Level 5 challenge: "It is 3:00 PM in New York. Madrid is 6 hours ahead. What time is it in Madrid?", plus day changes and flights. Until the art arrives, the app draws a flat blue strip with emoji pins (see `worldSceneSvg` in `worldclock.js`; switch `WORLD_ART_READY` when art is in). Style: same warm painted look as Map Trail and the story scenes. No text, numbers or clocks painted into any image (the app draws labels, in English and Spanish).

## 1. World map strip (one image, WebP, 1500 x 600)
- A friendly painted world map, flattened, west on the left (Pacific/Americas) to east on the right (Asia/Pacific). Ocean in soft blue, continents in the app's greens and sand colours.
- Calm, uncluttered, leaves room for the app to draw pins, a dashed arc and labels on top.
- Faint vertical bands, 24 of them with equal width, alternating two blues, so children can see "one band = one hour". The app lines its pins up on these bands, so the bands must run edge to edge at equal widths.

## 2. City pin icons (15, transparent WebP/PNG, 256 x 256 each)
One small painted landmark per city, readable at 40 px: Los Angeles (palm tree), Mexico City (taco), New York (Statue of Liberty), Bogotá (coffee cup), Buenos Aires (tango dancer), London (big wheel), Madrid (paella pan), Cairo (camel), Moscow (snowflake / onion dome), Dubai (skyscraper), Bangkok (temple), Beijing (panda), Tokyo (tower), Sydney (kangaroo), Auckland (kiwi fruit/bird). Ids: la, mexico, ny, bogota, buenos, london, madrid, cairo, moscow, dubai, bangkok, beijing, tokyo, sydney, auckland.

## 3. Optional: small plane (transparent, 256 x 256)
A little painted plane for the flight questions, flying left to right.

File names: `quest-art/world-map.webp`, `quest-art/world-<id>.webp`, `quest-art/world-plane.webp`. Register them in `quest-art/manifest.js` when they arrive.

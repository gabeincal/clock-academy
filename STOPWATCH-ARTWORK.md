# Stopwatch & Timer — artwork brief for the graphic artist

Stopwatch & Timer (v1.184) works today with flat colours, drawn shapes and emoji stand-ins. Everything below replaces a stand-in. Nothing in the app needs changing when art arrives except switching `SW_ART_READY` in `stopwatch.js` and dropping the files in `quest-art/` (a developer session does this).

## How the app uses the art
- The app draws the **hands, numbers, digits, rings and lap rows in code, on top of** the pictures. That is why the art carries no numbers or text: one set serves English and Spanish, and every question is different.
- The board is a rounded frame at **5 : 4 landscape** (300 × 240 in the code), about 330 px wide on a phone. Keep the subject away from the outer 6%.
- Style: the warm watercolor storybook look of `quest-art/`. Cream, soft greens, warm wood. No harsh black outlines. WebP, transparent where noted.

## A. Stopwatch (levels 1–3 "read the hand")
1. `sw-face.webp` | 1200 × 960 | Cream stopwatch case with brass crown and side button, **blank white dial** (no numbers, no tick marks, no hands). The dial circle must be centred, about 62% of the picture height, so the app can draw 60 ticks, the numbers 5–60 and the red second hand on it.
2. `sw-face-minutes.webp` | 1200 × 960 | Same stopwatch with a small **empty sub-dial** painted as a recessed circle below the centre (centre at 50% across, 80% down the dial, diameter about 26% of the dial). The app draws the 0–9 minute numbers and the blue minute hand in it.
3. `sw-face-night.webp` | optional dark-mode version of 1.

## B. Timer (countdowns, "time left")
4. `sw-timer.webp` | 1200 × 960 | Round kitchen/sand-timer style dial with an **empty ring** (a groove, no colour fill, no numbers). The app fills the ring green for time left and orange for time used, and writes the digits in the middle. Centre of the ring at 50% across, 47% down; ring outer diameter about 66% of the picture height.
5. `sw-lcd.webp` | 1200 × 960 | Little digital stopwatch with a **blank dark-green screen** (the app writes digits like 1:05). Used for "start / stop / lap" rows and unit conversions. Screen fills the middle 80% × 60%.

## C. Everyday activity icons (the "about how long?" and "which takes longest?" questions)
Ten round icons, 512 × 512, transparent, one bold object each, readable at 48 px, soft outline, no text:
`act-blink` (a big friendly eye), `act-shoes` (laced sneaker), `act-wash` (hands with soap bubbles), `act-birthday` (candle cake with music notes), `act-teeth` (toothbrush and tooth), `act-shower` (shower head and drops), `act-lunch` (sandwich), `act-movie` (clapperboard), `act-school` (little schoolhouse), `act-sleep` (moon and a sleeping face).

## D. Level 5 extra
6. `act-oven.webp` | 512 × 512 | transparent | Cake in an oven with the door open (the "bake" timer question; today a 🍰 emoji).

## E. Level 1 "feel the time" button
7. `sw-start.webp` and `sw-stop.webp` | 512 × 512 | transparent | A big round green START button and a big round red STOP button, no text (the app writes the word in English or Spanish).

Total: 16 pieces (2 optional).

# Artwork brief: Spanish version of the Story time scene

**File to replace/add:** `quest-art/scene-books-es.webp` (same size as `scene-books.webp`, 1198 x 1313 px, WebP).

**Why:** the painted stone arch over the library door reads "LIBRARY". Spanish-language players see English on the Spanish "Hora del cuento" scene. Until a new image exists, the app covers the sign with a stone-coloured patch reading "BIBLIOTECA" (see `#questStage[data-sign-es]` in `style.css`).

**What to deliver:** the identical illustration (girl with straw hat holding three books, wooden notice board, ivy and flowers) with only the arch lettering changed to **BIBLIOTECA**.

- Same serif, dark-brown carved/painted capitals, same slight upward arc following the arch, same lighting and shadows.
- The word is 10 letters (vs. 7), so letters may be slightly narrower; keep it centred on the arch and inside the stonework.
- Do not move or alter the girl, books, door, or the blank wooden board. The board's inside must stay empty, because the app draws the clock and title there. Board interior must stay at the same coordinates.
- No other text anywhere in the picture.

**Alternative (even better):** a text-free arch (carved stone with no lettering, or a simple book emblem) as `scene-books-es.webp`. Then both languages could use it and the code patch could be removed.

**After delivery:** add `scene-books-es` to `quest-art/manifest.js` and `sw.js`, and the code will swap it in for Spanish.

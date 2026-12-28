# 02 · Design (plan + analysis)

## Architecture

```text
index.html ─► src/main.js (UI controller: DOM, input, animation, audio, storage)
                  │ calls                         ▲ events
                  ▼                               │
             src/core/game.js  ── state machine: level, score, timer, selection, combo
                  │
     ┌────────────┼──────────────┬───────────────┐
     ▼            ▼              ▼               ▼
 board.js      path.js       gravity.js      moves.js        rng.js
 grid + tile   ≤2-turn path  slide tiles     hint / shuffle  seeded PRNG
 identities    finder        per mode        deadlock check
```

`src/core/*` never touches the DOM, so the whole rule set runs under `node --test`.

## Data model

- The grid is **padded**: `(rows + 2) × (cols + 2)` cells, the outer ring always empty. Paths
  around the edge need no special case.
- `cells[i]` holds a **tile id** (or `-1`), `kinds[id]` holds the animal. Gravity and shuffle
  move ids, so the UI can keep one DOM element per id and animate it with a CSS transform.

## Path finding (≤ 2 turns)

Every path with at most two turns has the shape `A → P1 → P2 → B` where either

- `P1 = (r, A.col)`, `P2 = (r, B.col)` for some row `r` (vertical–horizontal–vertical), or
- `P1 = (A.row, c)`, `P2 = (B.row, c)` for some column `c` (horizontal–vertical–horizontal).

Zero- and one-turn paths are the degenerate cases (`r = A.row`, etc.). So we test every row
and every column of the padded grid — `O((R + C) · (R + C))`, ~ 1 000 cell checks on 11 × 18.
Among valid paths the **shortest** wins (ties → fewer turns), which also makes the drawn line
look natural. Points are then simplified (drop duplicates and collinear points).

## Gravity modes (cycle per level)

| Level | Mode        | Effect after each match                        |
|-------|-------------|------------------------------------------------|
| 1     | `none`      | Tiles stay                                      |
| 2     | `down`      | Columns compact downward                        |
| 3     | `up`        | Columns compact upward                          |
| 4     | `left`      | Rows compact left                               |
| 5     | `right`     | Rows compact right                              |
| 6     | `center-x`  | Left half slides right, right half slides left  |
| 7     | `outward-x` | Halves slide away from the centre               |
| 8     | `center-y`  | Top half slides down, bottom half slides up     |
| 9     | `outward-y` | Halves slide toward top and bottom edges        |

Then the cycle repeats with harder parameters.

## Difficulty curve

| Parameter     | Formula                                   | L1  | L5  | L10 |
|---------------|-------------------------------------------|-----|-----|-----|
| Animal kinds  | `min(36, 24 + 3·(L−1))`                   | 24  | 36  | 36  |
| Time (s)      | `max(180, 420 − 25·(L−1))`                | 420 | 320 | 195 |
| Hints / level | `3` for L1–3, then `min(8, 5 + ⌊(L−4)/3⌋)` | 3   | 5   | 7   |
| Shuffles / level | 3                                      |     |     |     |

Kinds are assigned pair by pair (`pair i → kind i mod K`), so every kind appears an even
number of times.

## Scoring

- Match: `10 + 5 · (combo − 1)`; combo grows when the next match comes within 4 s.
- Level clear: `+ 2 × seconds left`.

## Deadlocks & shuffle

Random boards can dead-lock (no pair connectable), especially with gravity. After every
match the game checks `findAnyPair`; if none exists it shuffles for free. A shuffle permutes
tile ids over occupied cells and retries (up to 200 times) until a pair exists. Tests play
full games with an automatic solver across many seeds and every gravity mode to prove a
level can always be finished.

## UI decisions

- Board drawn as absolutely positioned tiles; size computed from the viewport each resize.
- Path drawn in an SVG overlay through cell centres (including the outer ring), fades in 0.35 s.
- Removal: scale + fade; gravity: transform transition 160 ms.
- Sounds synthesised with WebAudio (no asset files); pitch rises with combo.
- **Background picture:** each level gets one of 6 original landscapes (`src/ui/scenes.js`),
  drawn as an SVG string with seeded scatter, so a level always shows the same picture. It sits
  under the tile area (inside the empty ring) at 55 % opacity while playing and shows through as
  pairs are removed. On clear it goes to full opacity with a short zoom and a caption, and the
  clear dialog waits 2.4 s, then shows a thumbnail of it.
- **Background music:** 4 original 16-step loops (triangle lead + sine bass) on their own gain
  bus, one per level (cycling). A look-ahead scheduler queues notes on the audio clock. Music
  plays only in the `playing` state, so pause, level clear, game over and a hidden tab silence it.
  Sound off (`M`) mutes everything, and music off (`N`) mutes only the loop.
- Best score, mute and music flags in `localStorage` (wrapped in try/catch).

## Risks

| Risk                                                 | Mitigation                                     |
|------------------------------------------------------|------------------------------------------------|
| Emoji render differently per OS                      | Use long-standing emoji (Unicode ≤ 11); uniform tile frame |
| Similar animals (🐯 / 🦁) confuse players            | Intended genre difficulty; hint available       |
| ES modules blocked on `file://`                      | `npm start` serves over http; Pages serves over https |
| IP: genre classics use licensed characters           | Original name and generic emoji only            |

## Depth in the world

- The six hidden pictures are lit: a glow around each sun or moon, slopes shaded from above, haze between distances, and one small story in each (a path, a sailing boat, a lit cabin, a gate).
- Around the board, the page is New Year's Eve (see below); it replaced the daytime meadow that stood there in v0.2.0.

## The match lands

`src/ui/burst.js` draws on a canvas above the board: a spark runs the connecting line, stars and a ring burst from both animals (more as the combo grows), the points float up from the line, and six fireworks go off over an uncovered picture. The combo banner names the run. Reduced motion draws none of it; the line and the tile fade still show the match.

## Result cards

`src/ui/result.js` supplies both cards. A cleared level shows the picture, five hopping animals, then the time bonus, total and next gravity one row at a time while the numbers count up, under one fall of confetti. Time up shows the same animals dozing and stamps a new record. Reduced motion shows each card finished and still.

## The year-end page (v0.3.0)

The request was a new look for the page **around** the game — a year-end countdown and
fireworks when the year turns — with the puzzle itself left alone. So nothing here touches the
board, the tiles or the rules; it is all page furniture.

- **`src/core/countdown.js`** (pure): when the next New Year falls in the player's own time
  zone, how far away it is in days/hours/minutes/seconds, whether the page was opened just
  after midnight, and the `?nye=` demo offset. Being pure, the whole clock is unit-tested —
  including the awkward cases (a second past midnight still counts down, to the year after).
- **`src/ui/nightsky.js`** (pure): the backdrop as SVG strings, seeded so the town is always
  the same town — stars thinning towards the rooftops, houses with three roof kinds and lit
  windows, strings of festival bulbs between roofs, a clock tower whose hands hold at 23:58,
  and a near ridge of trees. No image files.
- **`src/ui/fireworks.js`**: a canvas behind everything. A shell climbs from the rooftops
  leaving a tail, then opens into peony, willow, chrysanthemum, palm or ring. Sparks are
  spread evenly over a sphere so a burst looks round rather than like a flat disc; drawing is
  additive and the previous frame is faded with `destination-out`, which leaves trails
  without tinting the sky. Particles are capped at 900 and the loop stops itself when the sky
  is empty. Rates and densities are deliberately low — one shell every ten to twenty seconds,
  54 sparks in a peony, sparks drawn at 0.82 alpha at most: the first pass was livelier and
  pulled the eye off the board, which is the one thing this skin must not do.
- **`src/ui/nye.js`**: mounts the two SVG layers, drives the clock on a 200 ms interval,
  writes only the fields that changed, and escalates — the band warms at one minute, the
  numerals move into the sky over the last ten seconds with a shell a second, and midnight
  fires a thirty-second finale behind a *Chúc mừng năm mới* banner. After the finale it
  starts counting to the following year.

Two decisions worth keeping:

- **The band takes its own space.** `--nye-band` is added to the stage's bottom padding, and
  `availableArea()` already measures that padding, so the board shrinks to fit the countdown
  instead of hiding behind it. On a short screen the band drops its labels; under 430 px tall
  it goes away and the variable goes to zero.
- **Nothing starts on its own.** Fireworks are skipped entirely under `prefers-reduced-motion`,
  the ambient loop pauses when the tab is hidden, and the boom is silent until the player has
  touched the page, so no audio context is opened behind their back.

# Nối Thú — Animal Connect

An original browser puzzle in the classic **tile-connect** genre (Onet / Shisen-Sho, known in
Vietnam as "xếp hình nối thú"). Find two identical animals and join them with a line of at
most **two turns** before the clock runs out. Every level adds a new **gravity** twist.

- 9 × 16 board (16 × 9 on phones), 36 animals, paths may wrap around the outer edge
- 9 gravity modes: still, fall, rise, slide left/right, collapse to / split from the centre
- Combos, time bonus, best score, hints, shuffles, automatic deadlock shuffle
- More hints on harder levels: 3 on levels 1–3, 5 from level 4 (← slide left), +1 every 3 levels (max 8)
- A **hidden picture** behind every level shows through as tiles go and is fully revealed on clear (6 original scenes)
- Background **music** while playing (4 original loops) plus sound effects, all synthesised in code
- Mouse, touch and full keyboard play · light & dark theme
- Zero dependencies, no build step — pure ES modules

## Play

```bash
npm start      # http://127.0.0.1:5173
```

| Key            | Action           |
|----------------|------------------|
| `← ↑ ↓ →`      | Move cursor      |
| `Enter`/`Space`| Select tile      |
| `H`            | Hint             |
| `S`            | Shuffle          |
| `P` / `Esc`    | Pause            |
| `M`            | Sound on/off     |
| `N`            | Music on/off     |

## Test

```bash
npm test       # 66 tests, includes an automatic solver clearing full levels in every gravity mode
```

## Project layout

```text
index.html, styles.css      UI shell
src/main.js                 UI controller: rendering, animation, input, overlays
src/ui/audio.js, storage.js WebAudio effects + music, safe localStorage
src/ui/scenes.js            background pictures drawn as SVG (one per level)
src/core/                   pure game rules (no DOM) — fully unit-tested
  board.js                  padded grid with stable tile ids
  path.js                   ≤ 2-turn path finder
  gravity.js                nine gravity modes
  moves.js                  hint search, deadlock detection, shuffle
  game.js                   state machine: levels, score, combo, timer
tests/                      node:test suites
scripts/serve.mjs           zero-dependency static dev server
```

## Engineering process

1. [Spec](docs/01-SPEC.md) — rules, requirements
2. [Design](docs/02-DESIGN.md) — architecture, path algorithm, gravity, difficulty, scoring
3. [Tasks](docs/03-TASKS.md) — traceable task list and backlog
4. Implementation — `src/`
5. [Testing](docs/04-TESTING.md) — unit suites, solver proof, browser e2e, bugs found
6. [Deploy](docs/05-DEPLOY.md) — GitHub Pages, CI

## Credits & license

Game design and code are original. Tile faces are standard Unicode emoji rendered by your
system font. Licensed under Apache-2.0.

## Analytics

Optional, anonymous play counts via [GoatCounter](https://www.goatcounter.com): no cookies and no
personal data. It is off until you set `GOATCOUNTER_CODE` in `src/ui/analytics.js`. Events are
sent when a game starts and when it ends; see the `track(...)` calls in `src/main.js`.


## Visual finish

The game has a modern casual look, in CSS only:

- **Background:** a sky with still clouds and rolling hills.
- **Board:** a frosted tray.
- **Tiles:** glossy 3D candy tiles with a top gloss, thickness and drop shadow. They lift on hover, bob and glow when selected, and pop with a sparkle ring when matched.
- **HUD:** pill counters, a striped timer that throbs red when time is short, and round buttons with line icons (`src/ui/icons.js`).
- **Combo:** big outlined combo text.
- **Cards:** title and result cards that rise in once, with a solid green button on a hard ledge.

Light and dark themes are both covered, and `prefers-reduced-motion` turns the animation off.

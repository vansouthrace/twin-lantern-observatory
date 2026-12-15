# Twin Lantern Observatory

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/vansouthrace/twin-lantern-observatory/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/vansouthrace/twin-lantern-observatory/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a lamplit observatory. Six hand-drawn
vector scenes hang as twin framed pictures, side by side; eight differences
hide in each pair. Find them all.

![Observatory Hill at Dusk, three differences found, five left](screenshots/1-cover.jpg)

## The scenes

1. **Observatory Hill at Dusk** — a crescent moon, a telescope, fireflies
2. **Harbor at Dawn** — boats, gulls, a striped lighthouse
3. **Lantern Market at Noon** — awnings, fruit stalls, a market cat
4. **The Glass Greenhouse** — hanging plants, a butterfly, seedlings
5. **Library of Small Hours** — bookshelves, a fireplace, a sleeping cat
6. **Snow Village Evening** — a snowman, string lights, a church clock

Differences are missing or added objects, colour changes, moved or resized
things, and count changes. Every animation — lantern sway, snowfall, fire
flicker, drifting clouds — runs on one shared clock for both pictures, so
motion never fakes a difference.

## How to play

- Click either picture where it differs from its twin. A gold pulsing ring
  and a green check mark the find on **both** pictures, the found list names
  what changed, and the big counter shows how many are left.
- Scoring rewards streaks (+100, +25 per streak step) and completion
  (+200); mistakes cost 25 and break the streak, hints cost 50.
- Three hints per scene light a pulsing ring around a hidden difference.
- A 1.8× magnifier lens follows the mouse for close inspection.
- Earn 1–3 stars per scene; stars and best scores are saved between visits.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Mark a difference in either picture |
| Arrow keys / WASD | Move the keyboard crosshair |
| Tab | Switch the crosshair between pictures |
| Enter / Space | Mark at the crosshair |
| H | Use a hint |
| Z | Toggle the magnifier lens |
| P | Pause |
| R | Restart the scene |
| 1–6 | Jump to a scene |
| M | Mute / unmute |
| Esc | Back to the scene menu |

Sound is a tiny WebAudio music-box synth — no audio files, no network, no
libraries. The whole game is static files under `game/`.

## Run it

Serve the `game/` folder with any static HTTP server and open it in a
desktop browser, for example:

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

Deterministic screenshot modes (`?shot=cover`, `?shot=harbor`,
`?shot=market`, `?shot=win`) render fixed mid-game moments of the same code.

## Handing in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell
- `game/src/scenes.js` — the six scenes and their 48 differences
- `game/src/main.js` — game state, input, rendering, menus
- `game/src/audio.js` — WebAudio synth sounds
- `screenshots/` — real renders of the game
- `main.ts`, `vendor/makefun-game.ts` — the hand-in program

## License

MIT — see [LICENSE](LICENSE).

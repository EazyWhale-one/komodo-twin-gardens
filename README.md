# komodo-twin-gardens

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/EazyWhale-one/komodo-twin-gardens/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/EazyWhale-one/komodo-twin-gardens/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Komodo Twin Gardens** is an original spot-the-difference game across three
hand-drawn Flores postcards — Dawn Harbor, Jungle Temple and Night Market.
Each garden is painted twice, side by side, but the twins are never quite
identical: find all 7 differences in every garden before the clock runs out.
Tap either picture to circle a difference on both, chain finds for combo
points, spend one of three hints when a secret hides too well, and beware —
a wrong tap costs 25 points and 5 seconds. Fully procedural canvas art
(komodo mascot included), synthesized WebAudio, mouse, touch and keyboard
(arrows + Enter) play, pause and mute. Static files only, no network.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or serve `game/` with any static server.
Everything is local: no build step, no external assets, no network requests.

## Play

- **Spot:** click / tap either picture where the twins differ
- **Hint:** 💡 button or `H` (3 per trip, −50 pts)
- **Keyboard:** arrow keys move the reticle, `Enter` marks the spot
- **Pause:** `P` · **Sound:** `M` · **Restart:** `R`
- **Scoring:** 150 pts per find, +40 per combo step, time bonus per garden;
  wrong tap −25 pts and −5 seconds

## Layout

- `game/` — the playable game (`index.html` + `src/`: scenes, audio, main)
- `main.ts` — make.fun hand-in program (Node 22, standard library only)
- `screenshots/` — 4 real browser renders of the game
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>

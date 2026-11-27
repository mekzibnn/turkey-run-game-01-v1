# Turkey Run — Escape Thanksgiving Dinner!

[![Competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/mekzibnn/turkey-run-game-01-v1/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/mekzibnn/turkey-run-game-01-v1/reward.svg)](https://make.fun/c/turkey-run-game-01)

An original turkey escape game that plays offline in a desktop browser,
keyboard + mouse. You are the turkey. The farmer is coming, the oven is
hot, the carving knife is sharp — run 1000 m from the farmyard, through
the barn and the kitchen, and escape into the woods before you become
Thanksgiving dinner.

## How to play

1. **Run** — the turkey runs on its own. You jump, slide and time it.
2. **Jump** — SPACE / ↑ / W (press again mid-air for a double jump).
   Jump fences, hay bales and hot ovens.
3. **Slide** — ↓ / S. Slide under the hanging pans in the kitchen.
4. **Dodge the knife** — the carving knife swings from a rope; run
   through when it swings away.
5. **Collect** — corn +50, pumpkin +100, golden feather +150. Pickups
   push the farmer back a little.
6. **Survive** — 3 lives. Every hit costs a life and the farmer lunges
   closer. At 0 lives you are CAUGHT. At 1000 m you ESCAPE.

## Stages

| Stage | Distance | What changes |
| --- | --- | --- |
| Farmyard | 0–300 m | Fences and hay, autumn field, red barn |
| Barn | 300–600 m | Faster, darker, lanterns, denser obstacles |
| Kitchen | 600–1000 m | Ovens, swinging knives, hanging pans, tiles |

## Controls

- SPACE / ↑ / W — jump (double jump in the air)
- ↓ / S — slide
- P — pause, M — mute, R — restart, Enter — start
- Mouse / tap — click the buttons, or tap anywhere to jump

## Tech

Vanilla Canvas 2D, no engine and no external files: all art is drawn
procedurally in `game/src/render.js` and all sound is synthesized with
WebAudio in `game/src/audio.js`. The display font is Luckiest Guy
(SIL Open Font License 1.1), vendored offline in `game/fonts/` and loaded
via a local `@font-face` — no Google Fonts link. The game runs from static
files under `game/` with zero network requests.

Play locally: `node serve.ts`, then open http://localhost:8080.

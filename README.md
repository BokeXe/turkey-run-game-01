# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/BokeXe/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/BokeXe/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Run: The Great Thanksgiving Escape** — a stealth-chase escape game
built for make.fun's "Make the best turkey escape game" bounty. You are the
turkey. Thanksgiving is tomorrow, the farmer has the oven on, and the woods
are four stages away.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network.

- **Move:** WASD or arrow keys
- **Sprint:** Shift (drains stamina; corn restores it)
- **Jump:** Space (clears knife traps and can break a grab)
- **Gobble lure:** E or mouse click (draws the farmer to investigate the
  noise, at a stamina cost)
- **Hide:** stand still inside hay bales or bushes to break the farmer's
  line of sight
- **Pause:** P · **Mute:** M · **Start/restart:** Enter or click

## The game

Four stages — the farmyard, inside the barn, the farmhouse kitchen, and the
run for the woods. The farmer patrols each stage, grows suspicious inside
his vision cone, chases when the alert fills, searches your last seen
position and nearby hiding spots when you break away, and cuts toward the
exit when you near it. A gobble lure can pull him off a route, but it costs
stamina and tells him where to look. Solid fences, stalls and counters
block his sight. Hazards: a glowing oven with a heat zone and sweeping
carving-knife traps; each catch or hazard hit costs a feather, and three
feathers is dinner. Corn pickups score and restore stamina; clean, fast
stage clears and near misses add bonus score. Fixed-timestep simulation,
procedural WebAudio gobbles and jingles, hand-built WebGL autumn art, and
falling leaves.

## Layout

- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `game/js/turkey.js` — player movement, stamina, hiding, gobble lure, pickups
- `game/js/farmer-ai.js` — patrol/suspicion/chase/search/corner AI and vision cone
- `game/js/stages.js` — the four stage layouts and patrol routes
- `game/js/render.js` — hand-written WebGL scene, characters, hazards, camera
- `game/js/hud.js` — HUD bar and title/end/pause screens
- `game/js/audio.js` — procedural sound
- `game/js/main.js` — game loop, input, stage flow, hazards

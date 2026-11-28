[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Wanxt27/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-entry/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Wanxt27/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-entry/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — a slow puzzle for quiet nights

One slow rotating puzzle per session. Turn the crescent-moon dial —
drag it, or use the arrow keys — and guide drifting star shards home,
one constellation at a time. Each finished constellation dims the room
one step darker and quiets the soft hum one step lower. After the third,
a short breathing cue closes the session: three slow breaths, then
"good night".

No score, no timer, no fail state, no fast action. Just a wind-down.

## Play

```sh
node serve.ts
```

Then open http://127.0.0.1:8901/ in desktop Chrome. Press `M` to mute
the hum, `R` to begin again on the good-night screen.

## Layout

- `game/index.html` — the page shell
- `game/src/main.js` — session bootstrap, input, frame loop
- `game/src/puzzle.js` — dial, shards, constellation settling
- `game/src/dim.js` — the slow darkening, one rest per constellation
- `game/src/audio.js` — generated WebAudio hum, no audio files
- `game/src/breath.js` — the closing breathing cue
- `game/src/render.js` — canvas drawing: sky, moon, ring, breath
- `game/src/shots.js` — `?shot=` presets for deterministic screenshots
- `main.ts` — hands the entry in: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json`
- `serve.ts` — dev server, Node standard library only

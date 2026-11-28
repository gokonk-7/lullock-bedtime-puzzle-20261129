# lullock-bedtime-puzzle-20261129

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/gokonk-7/lullock-bedtime-puzzle-20261129/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/gokonk-7/lullock-bedtime-puzzle-20261129/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle that dims you to sleep. One slow wheel turns under a night sky, carrying eight sleepy stars. Drag the wheel — or hold the arrow keys — and tuck each star into its glowing notch on the rim. Every star that settles darkens the room a little and quiets the soft pad a little, and the moon in the middle of the wheel waxes from a sliver to full. When the last star is tucked in, the session closes on a short breathing cue: four slow breaths, in for four seconds and out for six, then goodnight.

There is no score, no timer, no fail state and no fast action — the whole point is a calm wind down for an adult who plays to switch off.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No install, no network: every file the game loads sits under `game/`, and its sound is synthesised live with WebAudio.

- Drag the wheel with the mouse, or hold ← / → to turn it. A star settles only while your hand is on the wheel.
- `M` turns the sound on or off. `Space` begins, and begins again after goodnight.
- `?seed=N` fixes the night sky; `?shot=start|play|end&seed=N` stages a screenshot scene.

---

<sub>Entered on [make.fun](https://make.fun/?ref=sqj6a0rx&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>

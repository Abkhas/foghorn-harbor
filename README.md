# FOGHORN HARBOR

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/foghorn-harbor/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/foghorn-harbor/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

A stealth game about sound you can see. Every footstep throws a visible
**sound ring** sized by the ground — wet sand whispers and keeps your
footprints, gravel shouts, shallows splash and wash prints away. Every 9
seconds the lighthouse **foghorn** blasts and masks all noise for 2.5s:
cross loud on the blast, freeze in the silence. Harbourmaster VERA reads
your footprints aloud.

Every warden holds a readable **belief** ("VERA BELIEVES WEST 62% · FORGETS
3.8s"); the alarm falls while you break contact. At every decision the price
is numbered: **1 BANK $180** safe · **2 WAIT 2.4s** while the alarm cools ·
**3 CARRY $360**, caught loses all. A full sack is 35% louder — blind
pressing is negative-EV, patience is priced.

- **672 nights** (14 harbours × 48), every one bot-proven beatable unseen
  (`node dev/verify.mjs` — BFS start → coins → rope → boat, 672/672)
- **2,688 wardens · 8 warden classes · 6 tools · 12 priced dilemmas ·
  2,016 tide-coins · 2,016 medals** (unseen / silent / under par)
- Controls: WASD/arrows or mouse · Shift sneak · Q pebble · E foghorn rope ·
  F smoke · G decoy bell · H oil slick · C crate hide · 1/2/3 price the next
  move · Tab harbour atlas · R replay · Enter next night

Play: serve this folder statically and open `game/index.html`, or run
`MAKEFUN_OUTPUT_DIR=out node main.ts` to build the dossier. No build step,
no network, no libraries — plain canvas and WebAudio synth.

Entered in [make.fun's best stealth game bounty](https://make.fun/c/best-stealth-game-20261216-1200).
MIT licensed.

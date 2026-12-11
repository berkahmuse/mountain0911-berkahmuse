# Frostbound Pass

[![make.fun](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/berkahmuse/mountain0911-berkahmuse/rank.svg)](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/berkahmuse/mountain0911-berkahmuse/reward.svg)](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

An original ASCII roguelike for [When the Mountain Calls: The ASCII Roguelike](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890) on make.fun.

One `@` adventurer crosses a seeded frost/glacier pass of **nine connected regions**, one keyboard turn at a time. Each seed sets one quest - break the glacier curse, recover the sun relic, or drive out the rime beast - with a true carved clue pointing the way.

## Why ordinary encounters are a real choice

Every foe telegraphs its attack in red one turn ahead, and each species moves differently:

- **Snow wolf `w`** hunts 2 tiles, telegraphs a 3-tile **POUNCE** line.
- **Glacier golem `G`** lumbers 1 tile, telegraphs a 3x3 **SLAM** block.
- **Rime wraith `W`** drifts through pines (only a `?` without the lantern), telegraphs a **FROST BREATH** cone.
- **Oil raven `r`** darts in to **SNATCH** your lantern oil.

Against any tell you can sidestep, **brace** (`B`, halved damage, no sliding), **flare the storm lantern** (`F`, blinds foes and cancels tells, costs oil), **axe the teller** (bump or `X` arc), or lure it onto glare ice `~` (slides) and deep snow `*` (slows foes). Position and gear change how the same encounter ends.

## Gear gates the pass

- The **ice axe** (Frozen Tarn) chops the `%` ice wall sealing Curse Shrine Peak and swings in an arc.
- The **storm lantern** (Lantern Hollow) reveals wraiths, lights the dark regions, and its flare cancels telegraphs.

Finish the objective and **the pass changes behind you**: avalanches seal old pass gaps, the Frozen Tarn melts to open water, fresh cracks sheet the low trail with ice, and surviving foes are enraged. Escape west to the trailhead - death ends the run, and the outcome screen reports seed, quest, turns, regions and gear.

## Play

```sh
node serve.ts          # http://localhost:8913
```

Open the page, optionally with `?seed=your-seed`. Controls: WASD/arrows move and bump-attack, `.` wait, `B` brace, `F` lantern flare, `X` axe arc, `Q` eat ration, `R` new seed after the run ends.

Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes `game/`, `screenshots/` and `dossier.json`.

Art: original ASCII drawn in code; no external art packs used. MIT license.

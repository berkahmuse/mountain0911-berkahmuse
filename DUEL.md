# Duel — Frostbound Pass vs kit starter baseline

Competition: `u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890`
(When the Mountain Calls: The ASCII Roguelike), judged in blind rounds.
No live top-5 field is available to duel against, so this is an honest
self-duel against the only baseline on hand: the kit's `starter/` — a plain
canvas game that demonstrates the hand-in layout (main.ts, serve.ts,
vendor/makefun-game.ts, game/, screenshots, shots.json, LICENSE). Per the
kit RULES it is explicitly "not a roguelike". Judged by the kit's five
criteria, in order; the first criterion on which the two differ decides,
unless a later one differs by much more.

## Criterion by criterion

### 1. Complete ASCII roguelike

Frostbound Pass is the complete game the brief describes: a seeded
frost/glacier pass of nine connected regions, one `@` adventurer on keyboard
turns (WASD/arrows, `.` wait), exactly one quest per seed (break the glacier
curse, recover the sun relic, or drive out the rime beast) with a true carved
clue pointing the way, gear that gates danger, a pass changed on the way
back, and death ending the run with an outcome screen reporting seed, quest,
turns, regions and gear. The starter is a plain canvas demo with no pass, no
`@`, no quest, no clue, no gear and no outcome — by the brief's own terms an
entry that is not a playable roguelike loses to one that is. Decisive here
already.

### 2. Tactical choice in an ordinary encounter

Every ordinary foe telegraphs its attack in red one turn ahead, and each
species tells differently: snow wolf `w` shows a 3-tile **POUNCE** line,
glacier golem `G` a 3x3 **SLAM** block, rime wraith `W` a **FROST BREATH**
cone, oil raven `r` dives to **SNATCH** lantern oil. Against any tell the
player can sidestep, **brace** (`B`, halved damage, no sliding), **flare the
storm lantern** (`F`, blinds foes and cancels tells, costs oil), **axe the
teller** (bump or `X` arc), or lure it onto glare ice `~` (slides) and deep
snow `*` (slows foes) — so position and gear change how the same encounter
ends. The starter has no encounters at all, telegraphed or otherwise.

### 3. Legibility: map, quest → gear, changed return

The map reads as a glacier pass at a glance and the quest/clue panel says
what to do and where; gear shapes decisions rather than decorating them — the
ice axe (Frozen Tarn) chops the `%` ice wall sealing Curse Shrine Peak and
swings in an arc, the storm lantern (Lantern Hollow) reveals wraiths (only a
`?` without it), lights dark regions, and its flare cancels telegraphs.
Finishing the objective changes the pass behind you: avalanches seal old pass
gaps, the Frozen Tarn melts to open water, fresh cracks sheet the low trail
with ice, and surviving foes are enraged, so the escape west is a different
route, not a walk back. The starter shows none of this: no map to read, no
quest, no gear, no return.

### 4. ASCII look, originality, credited art

Drawn in original ASCII in code — `@`, `w`/`G`/`W`/`r`, `~` glare ice, `*`
deep snow, `%` ice wall — an original roguelike, not a fork or port of an
existing one, and no commercial game's names, characters or levels. Art is
credited in-game as original ASCII drawn in code, with no external art packs
used. The starter is a generic canvas placeholder with no ASCII look and no
art to credit.

### 5. Source split by job

Frostbound's own source is split into files named for their job under
`game/src/`: `rng.js` (seeded randomness), `world.js` (pass/region
generation), `foes.js` (species and telegraphs), `rules.js` (turn rules,
gear, changed return, outcome), `render.js` (ASCII drawing and HUD),
`main.js` (input/boot), `shots.js` (screenshot scenes). The starter's source
is a minimal hand-in skeleton; it demonstrates layout, not a game structure.

## Verdict, both orders

- **Order 1 — Frostbound Pass = A, starter = B: A wins, margin 5**
  (overwhelmingly better). It is a complete roguelike against a non-roguelike
  canvas demo; criteria 1–5 all point the same way.
- **Order 2 — starter = A, Frostbound Pass = B: B wins, margin 5.** Same
  evidence, labels swapped; position does not change the verdict.

## Honest weaknesses

- The HUD's bottom controls/credit line is tight and can clip in the cover
  and return screenshots, which hurts exactly the legibility criterion 3
  rewards when shrunk.
- The art is original ASCII with no itch.io pack behind it, so it cannot win
  criterion 4 against a credited, richer tileset/ASCII pack that supports
  play; it only wins here because the starter has no art at all.
- Map and foe rendering is simple — single glyphs on a plain field — so a
  real top-5 roguelike with denser terrain detail, more foe variety, or a
  clearer quest panel could beat it on criteria 2–4. This duel proves
  completeness against the baseline, not a rank in the blind field.

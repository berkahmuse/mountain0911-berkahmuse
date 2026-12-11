// Turn rules: keyboard moves, ice sliding, gear actions (axe chop/swing,
// lantern flare), telegraph resolution, quest completion and the changed return.
import { buildWorld, changePass, solidAt, tileAt, regionOf, REGION_NAMES } from './world.js';
import { seedFoes, tellTiles, FOE_TYPES } from './foes.js';
import { dist, directionName } from './rng.js';

export function newGame(seedText) {
  const world = buildWorld(seedText);
  const state = {
    world, foes: seedFoes(world), turn: 0, over: null, kills: 0,
    player: { x: world.start.x, y: world.start.y, hp: 14, maxHp: 14, oil: 3, rations: 0, shards: 0, axe: false, lantern: false, braced: false, facing: { dx: 1, dy: 0 } },
    objectiveDone: false, visited: new Set([0]), log: [],
  };
  say(state, `Seed ${seedText}. ${world.quest.title}.`);
  say(state, world.clue);
  say(state, 'Move WASD/arrows. Every red tile is a telegraphed hit next turn.');
  return state;
}
export function say(state, text) { state.log.unshift(text); state.log = state.log.slice(0, 5); }
const foeAt = (s, x, y) => s.foes.find((f) => f.hp > 0 && f.x === x && f.y === y);

export function act(state, action) {
  if (state.over) return;
  const p = state.player, w = state.world;
  p.braced = false;
  if (action.type === 'move') {
    p.facing = { dx: action.dx, dy: action.dy };
    const nx = p.x + action.dx, ny = p.y + action.dy;
    const foe = foeAt(state, nx, ny);
    if (foe) { hitFoe(state, foe, p.axe ? 3 : 1, p.axe ? 'Your ice axe bites' : 'You club'); }
    else if (tileAt(w, nx, ny) === '%') {
      if (p.axe) { w.grid[ny][nx] = '.'; say(state, 'CHOP! The ice axe splits the ice wall. The shrine way opens.'); }
      else { say(state, 'An ice wall seals the shrine. You need the ICE AXE (Frozen Tarn).'); return; }
    } else if (solidAt(w, nx, ny)) { say(state, `Blocked by ${tileAt(w, nx, ny)}.`); return; }
    else {
      p.x = nx; p.y = ny;
      slide(state);
      pickup(state);
    }
  } else if (action.type === 'wait') say(state, 'You hold your breath and watch the tells.');
  else if (action.type === 'brace') { p.braced = true; say(state, 'BRACED: next hit halved, and ice cannot slide you.'); }
  else if (action.type === 'flare') {
    if (!p.lantern) { say(state, 'No lantern yet - it waits in Lantern Hollow.'); return; }
    if (p.oil <= 0) { say(state, 'Lantern oil is empty. Find oil (f).'); return; }
    p.oil--;
    let n = 0;
    for (const f of state.foes) if (f.hp > 0 && dist(f, p) <= 4) { f.blind = 2; f.tell = null; n++; }
    say(state, `LANTERN FLARE! ${n} foe(s) blinded, their telegraphs cancelled. Oil left ${p.oil}.`);
  } else if (action.type === 'swing') {
    if (!p.axe) { say(state, 'No ice axe yet - it waits by the Frozen Tarn.'); return; }
    const targets = state.foes.filter((f) => f.hp > 0 && dist(f, p) <= 1);
    if (!targets.length) say(state, 'Axe swing cuts only cold air.');
    for (const f of targets) hitFoe(state, f, 3, 'Axe arc');
  } else if (action.type === 'eat') {
    if (p.rations <= 0) { say(state, 'No rations.'); return; }
    p.rations--; p.hp = Math.min(p.maxHp, p.hp + 5); say(state, `You eat a ration. HP ${p.hp}/${p.maxHp}.`);
  } else return;
  state.turn++;
  state.visited.add(regionOf(p.x, p.y));
  checkObjective(state);
  if (!state.over) foeTurn(state);
  if (p.hp <= 0 && !state.over) endRun(state, false, 'The pass keeps you. Death ends the run.');
}
function slide(state) {
  const p = state.player, w = state.world;
  if (p.braced) return;
  let guard = 0;
  while (tileAt(w, p.x, p.y) === '~' && guard++ < 8) {
    const nx = p.x + p.facing.dx, ny = p.y + p.facing.dy;
    if (solidAt(w, nx, ny) || foeAt(state, nx, ny)) break;
    p.x = nx; p.y = ny;
    if (guard === 1) say(state, 'Glare ice! You slide - brace (B) or aim the slide at a foe.');
  }
}
function pickup(state) {
  const p = state.player;
  for (const it of state.world.items) {
    if (it.taken || it.x !== p.x || it.y !== p.y) continue;
    it.taken = true;
    if (it.kind === 'axe') { p.axe = true; say(state, 'Got the ICE AXE: chop % walls, swing (X) hits all adjacent foes.'); }
    if (it.kind === 'lantern') { p.lantern = true; p.oil += 3; say(state, 'Got the STORM LANTERN: wraiths show true, flare (F) blinds and cancels tells.'); }
    if (it.kind === 'shard') { p.shards++; say(state, `Ward shard ${p.shards}/2. The curse hums thinner.`); }
    if (it.kind === 'ration') { p.rations++; say(state, 'Got a ration (Q heals 5).'); }
    if (it.kind === 'oil') { p.oil += 3; say(state, `Lantern oil +3 (now ${p.oil}).`); }
    if (it.kind === 'relic') { say(state, 'You lift the SUN RELIC. Now escape west - the pass is changing!'); finishObjective(state); }
  }
}
function hitFoe(state, foe, dmg, verb) {
  foe.hp -= dmg; foe.tell = null;
  if (foe.hp <= 0) {
    state.kills++;
    say(state, `${verb} - the ${FOE_TYPES[foe.kind].name} falls!`);
    if (foe.kind === 'beast') { say(state, 'The RIME BEAST breaks and flees the peak! Escape west!'); finishObjective(state); }
  } else say(state, `${verb} the ${FOE_TYPES[foe.kind].name} for ${dmg} (HP ${foe.hp}). Its tell is broken.`);
}
function checkObjective(state) {
  const p = state.player, w = state.world;
  if (!state.objectiveDone && w.quest.kind === 'curse' && p.x === w.shrine.x && p.y === w.shrine.y) {
    if (p.shards >= 2 && p.axe && p.lantern) {
      say(state, 'Lantern lit, axe falls: THE GLACIER CURSE BREAKS! Escape west!');
      finishObjective(state);
    } else say(state, `The shrine resists: need 2 shards (${p.shards}/2), ice axe (${p.axe ? 'yes' : 'no'}), lit lantern (${p.lantern ? 'yes' : 'no'}).`);
  }
  if (state.objectiveDone && regionOf(p.x, p.y) === 0 && p.x <= 2) endRun(state, true, 'You cross the trailhead alive. The mountain lets you go.');
}
function finishObjective(state) {
  if (state.objectiveDone) return;
  state.objectiveDone = true;
  const notes = changePass(state.world);
  for (const f of state.foes) if (f.hp > 0) f.enraged = true;
  say(state, 'THE PASS CHANGES BEHIND YOU: ' + notes.join('; ') + '. Foes are enraged.');
}
function foeTurn(state) {
  const p = state.player, w = state.world;
  for (const foe of state.foes) {
    if (foe.hp <= 0) continue;
    // Resolve last turn's telegraph first: standing in red hurts.
    if (foe.tell) {
      const hit = tellTiles(foe, p).some((t) => t.x === p.x && t.y === p.y);
      if (hit) {
        let dmg = foe.kind === 'golem' || foe.kind === 'beast' ? 4 : foe.kind === 'wraith' ? 3 : 2;
        if (p.braced) dmg = Math.ceil(dmg / 2);
        p.hp -= dmg;
        say(state, `${FOE_TYPES[foe.kind].tell} lands for ${dmg}! HP ${Math.max(0, p.hp)}/${p.maxHp}.`);
        if (foe.kind === 'raven') { p.oil = Math.max(0, p.oil - 1); say(state, 'The raven snatches lantern oil!'); }
      } else if (dist(foe, p) <= 7) say(state, `The ${FOE_TYPES[foe.kind].name}'s ${FOE_TYPES[foe.kind].tell} misses - good footwork.`);
      foe.tell = null;
      continue;
    }
    if (foe.blind > 0) { foe.blind--; continue; }
    if (tileAt(w, foe.x, foe.y) === '*' && state.turn % 2 === 0) continue; // deep snow slows foes
    const d = dist(foe, p);
    if (d > 9) continue;
    const dx = Math.sign(p.x - foe.x), dy = Math.sign(p.y - foe.y);
    const aligned = foe.x === p.x || foe.y === p.y;
    // Set a telegraph when in range; otherwise move by species pattern.
    if ((foe.kind === 'wolf' && aligned && d <= 4) || (foe.kind === 'beast' && aligned && d <= 6) ||
        (foe.kind === 'wraith' && aligned && d <= 4) || (foe.kind === 'golem' && d <= 2) || (foe.kind === 'raven' && d <= 2)) {
      foe.tell = { dx: foe.x === p.x ? 0 : dx, dy: foe.y === p.y ? 0 : dy };
      if (foe.kind === 'golem') foe.tell = { dx, dy };
      say(state, `! ${FOE_TYPES[foe.kind].name} telegraphs ${FOE_TYPES[foe.kind].tell} ${directionName(foe.tell.dx, foe.tell.dy)} - red tiles hit next turn.`);
      continue;
    }
    const steps = foe.kind === 'wolf' || foe.kind === 'raven' ? 2 : 1;
    for (let i = 0; i < steps; i++) {
      const opts = foe.kind === 'wraith' ? [[dx, dy], [dx, 0], [0, dy]] : [[dx, 0], [0, dy], [dx, dy]];
      let moved = false;
      for (const [mx, my] of opts) {
        if (!mx && !my) continue;
        const nx = foe.x + mx, ny = foe.y + my;
        const passable = foe.kind === 'wraith' ? tileAt(w, nx, ny) !== '#' && tileAt(w, nx, ny) !== '^' : !solidAt(w, nx, ny);
        if (passable && !foeAt(state, nx, ny) && !(nx === p.x && ny === p.y)) { foe.x = nx; foe.y = ny; moved = true; break; }
      }
      if (!moved) break;
    }
  }
}
function endRun(state, won, text) {
  state.over = { won, text, turns: state.turn, kills: state.kills, regions: state.visited.size };
  say(state, text);
}
export { REGION_NAMES, regionOf };

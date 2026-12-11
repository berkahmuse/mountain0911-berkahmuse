// Screenshot scenes (?shot=cover|gate|return|end): each stages a real game
// state through the same rules data, so frames show actual play, gear gates,
// telegraphs, the changed return pass and the run outcome.
import { spawnFoe } from './foes.js';
import { changePass } from './world.js';
import { say } from './rules.js';

function equip(state) {
  state.player.axe = true; state.player.lantern = true; state.player.oil = 5;
  for (const it of state.world.items) if (it.kind === 'axe' || it.kind === 'lantern') it.taken = true;
}
export function stageShot(state, shot) {
  const p = state.player;
  if (shot === 'cover') {
    equip(state); p.shards = 1; p.x = 27; p.y = 13; state.turn = 41;
    state.visited = new Set([0, 1, 2, 3, 4]);
    state.foes = [spawnFoe('wolf', 24, 13), spawnFoe('golem', 30, 12), spawnFoe('wraith', 27, 9), spawnFoe('raven', 33, 15)];
    state.foes[0].tell = { dx: 1, dy: 0 };
    state.foes[1].tell = { dx: -1, dy: 1 };
    state.foes[2].tell = { dx: 0, dy: 1 };
    state.log = [];
    say(state, 'Three tells at once: pounce line, slam block, frost cone.');
    say(state, 'Sidestep south onto deep snow, brace, or flare the lantern?');
    say(state, 'Ward shard 1/2. The shrine waits south-east.');
  } else if (shot === 'gate') {
    p.axe = true; p.x = state.world.wallX - 1; p.y = 22; state.turn = 63; p.shards = 2;
    for (const it of state.world.items) if (it.kind === 'axe' || it.kind.startsWith('shard')) it.taken = true;
    state.visited = new Set([0, 1, 3, 4, 6, 7]);
    state.foes = [spawnFoe('wraith', 34, 20), spawnFoe('wolf', 33, 24)];
    state.foes[0].tell = { dx: 1, dy: 0 };
    state.log = [];
    say(state, 'The % ice wall seals Curse Shrine Peak. No lantern yet: the wraith shows as ?');
    say(state, 'Bump east to CHOP with the ice axe - or detour north for the lantern first?');
    say(state, 'Ward shards 2/2. Gear decides the route.');
  } else if (shot === 'return') {
    equip(state); p.shards = 2; p.x = 27; p.y = 6; state.turn = 118; p.hp = 9;
    state.objectiveDone = true;
    changePass(state.world);
    state.visited = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    state.foes = [spawnFoe('wolf', 22, 6), spawnFoe('golem', 31, 7), spawnFoe('raven', 27, 3)];
    state.foes.forEach((f) => { f.enraged = true; });
    state.foes[0].tell = { dx: 1, dy: 0 };
    state.log = [];
    say(state, 'THE PASS CHANGED: avalanche X seals gaps, the tarn is meltwater o.');
    say(state, 'Objective DONE - escape west to Trailhead Pines. Foes enraged.');
    say(state, 'Old road gone: bridge, ice slide, or fight through?');
  } else if (shot === 'end') {
    equip(state); p.shards = 2; p.x = 2; p.y = 4; state.turn = 141; p.hp = 8;
    state.objectiveDone = true; state.kills = 5;
    changePass(state.world);
    state.visited = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    state.foes = [spawnFoe('wolf', 9, 6)];
    state.over = { won: true, text: 'You cross the trailhead alive. The mountain lets you go.', turns: 141, kills: 5, regions: 9 };
    state.log = [];
    say(state, 'Curse broken, changed pass crossed, run complete.');
  }
  return state;
}

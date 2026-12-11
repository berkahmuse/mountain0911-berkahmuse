// World generation: a 3x3 seeded glacier pass (nine named regions), one quest,
// gear gates (ice wall, dark cave), and a pass that changes on the way back.
import { makeRng, key, directionName } from './rng.js';

export const W = 54, H = 27, RW = 18, RH = 9;
export const REGION_NAMES = [
  'Trailhead Pines', 'Frozen Tarn', 'Lantern Hollow',
  'Crevasse Shelf', 'Glacier Heart', 'Howling Saddle',
  'Wardstone Rise', 'Avalanche Bowl', 'Curse Shrine Peak',
];
export const TILE = {
  '#': { name: 'rock ridge', solid: true, color: '#6f87a0' },
  '^': { name: 'peak', solid: true, color: '#cfe9ff' },
  'T': { name: 'pine', solid: true, color: '#3fae7a' },
  '.': { name: 'snow', color: '#dcefff' },
  '~': { name: 'glare ice (you slide)', color: '#7fe3ff' },
  '*': { name: 'deep snow (foes slow)', color: '#a9cdea' },
  '%': { name: 'ice wall (axe it)', solid: true, color: '#b8f4ff' },
  '=': { name: 'old bridge', color: '#e0b878' },
  'o': { name: 'meltwater', color: '#4db8ff' },
  'X': { name: 'avalanche rubble', solid: true, color: '#9a8f7d' },
  '+': { name: 'pass gate', color: '#ffd166' },
};
export const regionOf = (x, y) => Math.min(2, Math.floor(y / RH)) * 3 + Math.min(2, Math.floor(x / RW));
export const inBounds = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

const QUESTS = [
  { kind: 'curse', title: 'BREAK THE GLACIER CURSE', goal: 'Take 2 ward shards, strike the shrine (S) with the ice axe, then escape west.' },
  { kind: 'relic', title: 'RECOVER THE SUN RELIC', goal: 'Take the sun relic (R) from the shrine peak, then escape west.' },
  { kind: 'beast', title: 'DRIVE OUT THE RIME BEAST', goal: 'Face the rime beast (B) at the shrine peak, drive it off, then escape west.' },
];

export function buildWorld(seedText) {
  const rng = makeRng('frostbound:' + seedText);
  const grid = Array.from({ length: H }, () => Array(W).fill('.'));
  // Outer rim of peaks.
  for (let x = 0; x < W; x++) { grid[0][x] = '^'; grid[H - 1][x] = '^'; }
  for (let y = 0; y < H; y++) { grid[y][0] = '^'; grid[y][W - 1] = '^'; }
  // Ridges between regions, each pierced by two pass gaps.
  const gaps = [];
  for (const bx of [RW, RW * 2]) for (let y = 1; y < H - 1; y++) grid[y][bx] = '#';
  for (const by of [RH, RH * 2]) for (let x = 1; x < W - 1; x++) grid[by][x] = '#';
  for (const bx of [RW, RW * 2]) for (const band of [0, 1, 2]) {
    const y = band * RH + rng.range(2, RH - 3); grid[y][bx] = '+'; gaps.push({ x: bx, y });
  }
  for (const by of [RH, RH * 2]) for (const band of [0, 1, 2]) {
    const x = band * RW + rng.range(3, RW - 4); grid[by][x] = '+'; gaps.push({ x, y: by });
  }
  // Terrain flavour per region: ice sheets, deep snow, pines, a crevasse bridge.
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (grid[y][x] !== '.') continue;
    const r = regionOf(x, y), roll = rng.next();
    if ((r === 1 || r === 4 || r === 5) && roll < 0.30) grid[y][x] = '~';
    else if (roll < 0.16) grid[y][x] = '*';
    else if (roll < 0.21 && r !== 4) grid[y][x] = 'T';
    else if (roll < 0.235) grid[y][x] = '#';
  }
  // Crevasse line in region 4 with one bridge.
  for (let y = RH + 1; y < RH * 2; y++) if (grid[y][RW + 8] !== '+') grid[y][RW + 8] = 'o';
  grid[RH + 4][RW + 8] = '=';
  // Ice wall sealing the shrine approach: only the ice axe opens it. The north
  // gap into the shrine region lands west of the wall, so it cannot be bypassed.
  const wallX = RW * 2 + 3;
  for (const g of gaps) if (g.y === RH * 2 && g.x >= wallX) { grid[g.y][g.x] = '#'; g.x = wallX - 1; grid[g.y][g.x] = '+'; }
  for (let y = RH * 2; y < H - 1; y++) grid[y][wallX] = '%';
  // Keep every pass gap approachable: no pine or rock may seal a gap mouth.
  for (const g of gaps) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = g.x + dx, y = g.y + dy;
      if (inBounds(x, y) && grid[y][x] !== '^' && grid[y][x] !== '%') grid[y][x] = '.';
    }
    grid[g.y][g.x] = '+';
  }
  const start = { x: 2, y: 4 };
  const shrine = { x: W - 4, y: H - 5 };
  clear(grid, start, 2); clear(grid, shrine, 2);
  const quest = QUESTS[rng.int(3)];
  const items = [
    { kind: 'axe', glyph: '/', x: RW + 4, y: 3, name: 'ICE AXE', taken: false },
    { kind: 'lantern', glyph: '!', x: RW * 2 + 5, y: 3, name: 'STORM LANTERN', taken: false },
    { kind: 'shard', glyph: '◆', x: 6, y: RH * 2 + 4, name: 'ward shard', taken: false },
    { kind: 'shard', glyph: '◆', x: RW + 12, y: RH + 6, name: 'ward shard', taken: false },
    { kind: 'ration', glyph: 'r', x: 12, y: 6, name: 'ration (+5 HP, Q)', taken: false },
    { kind: 'oil', glyph: 'f', x: RW * 2 + 10, y: RH + 3, name: 'lantern oil', taken: false },
    { kind: 'ration', glyph: 'r', x: RW + 6, y: H - 4, name: 'ration (+5 HP, Q)', taken: false },
  ];
  if (quest.kind === 'relic') items.push({ kind: 'relic', glyph: 'R', x: shrine.x, y: shrine.y - 1, name: 'SUN RELIC', taken: false });
  for (const it of items) clear(grid, it, 0);
  // Dark cave mouth in region 3: without the lantern its floor stays unseen.
  const cave = { x: RW * 2 + 12, y: 6 };
  const clueTo = quest.kind === 'curse' ? 'the shrine on Curse Shrine Peak' : quest.kind === 'relic' ? 'the relic on Curse Shrine Peak' : 'the beast on Curse Shrine Peak';
  const clue = `True clue (carved sign): ${clueTo} lies ${directionName(Math.sign(shrine.x - start.x), 0)}-${directionName(0, Math.sign(shrine.y - start.y))}; the axe sleeps by the Frozen Tarn, the lantern in Lantern Hollow.`;
  return { seed: seedText, rng, grid, gaps, start, shrine, cave, quest, items, wallX, clue, changed: false };
}
function clear(grid, p, r) {
  for (let y = p.y - r; y <= p.y + r; y++) for (let x = p.x - r; x <= p.x + r; x++)
    if (inBounds(x, y) && x > 0 && y > 0 && x < W - 1 && y < H - 1) grid[y][x] = '.';
}
// The return journey: avalanche seals old gaps, meltwater floods the tarn,
// fresh cracks open new ice. Called once the quest objective is done.
export function changePass(world) {
  if (world.changed) return [];
  world.changed = true;
  const notes = [];
  // Seal three gaps (trailhead east, glacier east, saddle north): the old road
  // dies, but a longer return route through other regions always survives.
  for (const i of [0, 4, 8]) {
    const g = world.gaps[i];
    if (g) { world.grid[g.y][g.x] = 'X'; notes.push('avalanche seals a pass gap'); }
  }
  for (let y = 2; y < RH - 1; y++) for (let x = RW + 2; x < RW + 9; x++)
    if (world.grid[y][x] === '~') world.grid[y][x] = 'o';
  for (let x = 3; x < RW - 2; x++) if (world.grid[RH * 2 + 6][x] === '.') world.grid[RH * 2 + 6][x] = '~';
  notes.push('the Frozen Tarn melts to open water', 'fresh cracks sheet the low trail with ice');
  return notes;
}
export const tileAt = (world, x, y) => (inBounds(x, y) ? world.grid[y][x] : '^');
export const solidAt = (world, x, y) => Boolean(TILE[tileAt(world, x, y)]?.solid);
export { key };

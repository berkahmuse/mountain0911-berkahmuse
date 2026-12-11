// Foes with distinct movement and telegraphed attacks. Every ordinary encounter
// is a readable choice: sidestep the telegraph, brace, flare the lantern,
// chop with the axe, or use ice/deep snow to change who slides and who slows.
export const FOE_TYPES = {
  wolf:   { glyph: 'w', name: 'snow wolf', hp: 4, color: '#ffd9a0', move: 'hunts 2 tiles', tell: 'POUNCE' },
  golem:  { glyph: 'G', name: 'glacier golem', hp: 9, color: '#a8e6ff', move: 'lumbers 1 tile', tell: 'SLAM' },
  wraith: { glyph: 'W', name: 'rime wraith', hp: 5, color: '#e6ccff', move: 'drifts through pines', tell: 'FROST BREATH' },
  raven:  { glyph: 'r', name: 'oil raven', hp: 2, color: '#9fb7cc', move: 'darts and steals oil', tell: 'SNATCH' },
  beast:  { glyph: 'B', name: 'RIME BEAST', hp: 14, color: '#ff8fa0', move: 'charges the pass', tell: 'CHARGE' },
};
let nextId = 1;
export function spawnFoe(kind, x, y) {
  const t = FOE_TYPES[kind];
  return { id: nextId++, kind, x, y, hp: t.hp, maxHp: t.hp, tell: null, blind: 0, slow: 0, enraged: false };
}
export function seedFoes(world) {
  const spots = [
    ['wolf', 13, 5], ['wolf', 30, 6], ['raven', 44, 5],
    ['golem', 27, 13], ['wraith', 46, 13], ['wolf', 10, 22],
    ['golem', 30, 22], ['wraith', 44, 21],
  ];
  const foes = spots.map(([k, x, y]) => spawnFoe(k, x, y));
  if (world.quest.kind === 'beast') foes.push(spawnFoe('beast', world.shrine.x - 2, world.shrine.y));
  return foes;
}
// Tiles a foe's telegraphed attack will hit next turn (drawn red, named in HUD).
export function tellTiles(foe, player) {
  if (!foe.tell) return [];
  const { dx, dy } = foe.tell;
  if (foe.kind === 'wolf' || foe.kind === 'beast') {
    const len = foe.kind === 'beast' ? 5 : 3, out = [];
    for (let i = 1; i <= len; i++) out.push({ x: foe.x + dx * i, y: foe.y + dy * i });
    return out;
  }
  if (foe.kind === 'golem') {
    const out = [];
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) out.push({ x: foe.x + dx + x, y: foe.y + dy + y });
    return out;
  }
  if (foe.kind === 'wraith') {
    const out = [];
    for (let i = 1; i <= 3; i++) { out.push({ x: foe.x + dx * i, y: foe.y + dy * i }); out.push({ x: foe.x + dx * i + dy, y: foe.y + dy * i + dx }); out.push({ x: foe.x + dx * i - dy, y: foe.y + dy * i - dx }); }
    return out;
  }
  return [{ x: player.x, y: player.y }];
}

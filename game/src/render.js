// Rendering: coloured ASCII map plus a legible side panel naming seed, region,
// quest, true clue, gear, telegraphed intent and the tactical options.
import { W, H, TILE, tileAt, regionOf, REGION_NAMES } from './world.js';
import { FOE_TYPES, tellTiles } from './foes.js';
import { dist } from './rng.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function render(state, els) {
  const p = state.player, w = state.world;
  const danger = new Set();
  for (const f of state.foes) if (f.hp > 0) for (const t of tellTiles(f, p)) danger.add(t.x + ',' + t.y);
  let html = '';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let glyph = tileAt(w, x, y), color = TILE[glyph]?.color || '#fff', bg = '';
      const item = w.items.find((i) => !i.taken && i.x === x && i.y === y);
      if (x === w.shrine.x && y === w.shrine.y) { glyph = 'S'; color = '#ffd166'; }
      else if (item) { glyph = item.glyph; color = '#ffe9a8'; }
      const foe = state.foes.find((f) => f.hp > 0 && f.x === x && f.y === y);
      if (foe) {
        const hidden = foe.kind === 'wraith' && !p.lantern;
        glyph = hidden ? '?' : FOE_TYPES[foe.kind].glyph;
        color = foe.blind > 0 ? '#8aa4ba' : FOE_TYPES[foe.kind].color;
        if (foe.tell) bg = 'background:#7a1f2e;';
      }
      if (danger.has(x + ',' + y) && !(x === p.x && y === p.y)) { bg = 'background:#5c1622;'; if (!foe && !item) { glyph = '!'; color = '#ff8fa0'; } }
      if (x === p.x && y === p.y) { glyph = '@'; color = '#ffffff'; bg = 'background:#1d6fb8;'; }
      if (!p.lantern && dist({ x, y }, p) > 9 && (regionOf(x, y) === 2 || regionOf(x, y) === 8)) color = '#33506e';
      html += `<span style="color:${color};${bg}">${esc(glyph)}</span>`;
    }
    html += '\n';
  }
  els.map.innerHTML = html;
  const region = regionOf(p.x, p.y);
  const telling = state.foes.filter((f) => f.hp > 0 && f.tell);
  const near = state.foes.filter((f) => f.hp > 0 && dist(f, p) <= 6).slice(0, 3)
    .map((f) => `${FOE_TYPES[f.kind].glyph} ${FOE_TYPES[f.kind].name} HP${f.hp} (${FOE_TYPES[f.kind].move})`).join('<br>') || 'none in sight';
  const mini = [0, 1, 2].map((r) => [0, 1, 2].map((c) => {
    const i = r * 3 + c;
    return i === region ? '[@]' : i === 8 ? '[S]' : state.visited.has(i) ? '[.]' : '[?]';
  }).join('')).join('<br>');
  els.side.innerHTML = `
    <h1>FROSTBOUND PASS</h1>
    <div class="sub">When the Mountain Calls - ASCII roguelike<br>
    Seed <b>${esc(w.seed)}</b> - Turn ${state.turn} - Region <b>${region + 1}/9 ${REGION_NAMES[region]}</b></div>
    <div style="float:right;text-align:center">${mini}<div class="dim">9 regions</div></div>
    <div>HP <span class="bar">${'█'.repeat(Math.max(0, p.hp))}${'░'.repeat(Math.max(0, p.maxHp - p.hp))}</span> ${p.hp}/${p.maxHp}<br>
    Lantern oil <span class="oil">${'●'.repeat(p.oil)}</span> ${p.oil} - Rations ${p.rations} - Kills ${state.kills}</div>
    <div class="quest"><b>QUEST: ${w.quest.title}</b><br>${w.quest.goal}<br>
    <span class="dim">${esc(w.clue)}</span><br>
    Objective: ${state.objectiveDone ? '<span class="good">DONE - escape west to Trailhead Pines!</span>' : 'not yet - the pass will change on your return.'}</div>
    <div class="gear">GEAR: ${p.axe ? '[/] ICE AXE (chop %, X swing)' : '[ ] ice axe - Frozen Tarn'}<br>
    ${p.lantern ? '[!] STORM LANTERN (F flare blinds)' : '[ ] storm lantern - Lantern Hollow'}<br>
    Ward shards ◆ ${p.shards}/2</div>
    <div class="intent"><b>${telling.length ? '⚠ TELEGRAPHED - red tiles hit NEXT turn:' : 'No telegraph right now.'}</b><br>
    ${telling.map((f) => `${FOE_TYPES[f.kind].glyph} ${FOE_TYPES[f.kind].name}: ${FOE_TYPES[f.kind].tell}`).join('<br>')}
    ${telling.length ? '<br>CHOICE: sidestep / <kbd>B</kbd> brace / <kbd>F</kbd> flare / axe the teller / lure it onto ~ ice or * deep snow.' : '<br>Watch foes: each species moves and tells differently.'}</div>
    <div><b>Nearby foes</b><br>${near}</div>
    <div id="log">${state.log.slice(0,3).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="dim"><kbd>WASD</kbd>/<kbd>←↑↓→</kbd> move+bump <kbd>.</kbd> wait <kbd>B</kbd> brace <kbd>F</kbd> flare <kbd>X</kbd> axe arc <kbd>Q</kbd> ration <kbd>R</kbd> new seed<br>
    @ you - S shrine - % ice wall - ~ slide - * deep snow - X avalanche</div>
    <div class="credit">Art: original ASCII drawn in code by the maker; no external art packs used. Death ends the run.</div>`;
  if (state.over) {
    els.overlay.style.display = 'grid';
    els.card.innerHTML = `<h2>${state.over.won ? '🏔 CURSE BROKEN - YOU ESCAPE' : '☠ THE PASS KEEPS YOU'}</h2>
      <p>${esc(state.over.text)}</p>
      <p>Outcome: <b>${state.over.won ? 'VICTORY' : 'DEATH'}</b> - Seed ${esc(w.seed)} - Quest ${w.quest.title}<br>
      Turns ${state.over.turns} - Regions seen ${state.over.regions}/9 - Foes felled ${state.over.kills}<br>
      Gear: ice axe ${p.axe ? 'yes' : 'no'}, storm lantern ${p.lantern ? 'yes' : 'no'}, shards ${p.shards}/2</p>
      <p>Press <kbd>R</kbd> for a new seeded pass.</p>
      <div class="credit">Art: original ASCII drawn in code; no external art packs used.</div>`;
  } else els.overlay.style.display = 'none';
}

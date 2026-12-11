// Entry point: seed from the URL, keyboard turns, screenshot staging.
import { newGame, act } from './rules.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || 'glacier-2'; // default seed sets the curse quest
let state = newGame(seed);
const shot = params.get('shot');
if (shot) state = stageShot(state, shot);
const els = {
  map: document.getElementById('map'),
  side: document.getElementById('side'),
  overlay: document.getElementById('overlay'),
  card: document.getElementById('card'),
};
const draw = () => render(state, els);
draw();

const MOVES = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  k: [0, -1], j: [0, 1], h: [-1, 0], l: [1, 0],
};
addEventListener('keydown', (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === 'r' && state.over) { location.search = '?seed=' + Math.floor(Math.random() * 99999); return; }
  if (MOVES[k]) { act(state, { type: 'move', dx: MOVES[k][0], dy: MOVES[k][1] }); e.preventDefault(); }
  else if (k === '.' || k === ' ') act(state, { type: 'wait' });
  else if (k === 'b') act(state, { type: 'brace' });
  else if (k === 'f') act(state, { type: 'flare' });
  else if (k === 'x') act(state, { type: 'swing' });
  else if (k === 'q') act(state, { type: 'eat' });
  else return;
  draw();
});

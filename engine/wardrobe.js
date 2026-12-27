// Dressing Biscuit. The puppet (characters/biscuit.js) has an empty group per wardrobe layer
// (.w-back, .w-body, .w-feet, .w-neck, .w-face, .w-head); applyOutfit() fills them with the
// worn items from data/wardrobe.js, painted with their dye.
// state.wardrobe = { owned:[ids], worn:{slot:id}, dyes:{id:dye}, outfits:[3 x worn|null], snaps:[] }
// A dye is { kind:'solid', c:'red' } | { kind:'stripes'|'dots', c:['red','white'] } | { kind:'rainbow' }.
import { game } from './game.js';
import { WEAR, INKS, RAINBOW, SLOTS } from '../data/wardrobe.js';

const LAYERS = ['back', 'body', 'feet', 'neck', 'face', 'head'];
let uid = 0;

/** Darken (amt < 0) or lighten a #rrggbb colour. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('')}`;
}
const solid = (c) => ({ f: c, m: shade(c, -0.14), d: c === '#3a3240' ? '#7a7084' : shade(c, -0.42), defs: '' });

/** The paint for an item: its base colours, or its dye (patterns add <defs>). */
export function paintFor(id, dye) {
  const it = WEAR[id];
  if (!it || !it.dye || !dye) {
    const base = it && it.base ? it.base : '#cccccc';
    const p = solid(base);
    if (id === 'explorerHat' && !dye) return { f: '#62b865', m: '#4f9d52', d: '#2f6b3a', defs: '' };
    if (base === '#fffaf0') p.d = '#9aa1ad';
    return p;
  }
  if (dye.kind === 'solid') { const p = solid(INKS[dye.c]); if (dye.c === 'white') p.d = '#9aa1ad'; return p; }
  const pid = `wd${++uid}`;
  if (dye.kind === 'rainbow') {
    const n = RAINBOW.length;
    const stops = RAINBOW.map((c, i) => `<stop offset="${(i / n).toFixed(3)}" stop-color="${c}"/><stop offset="${((i + 1) / n).toFixed(3)}" stop-color="${c}"/>`).join('');
    return { f: `url(#${pid})`, m: `url(#${pid})`, d: '#7a3fb0', defs: `<defs><linearGradient id="${pid}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs>` };
  }
  const [a, b] = (dye.c || ['red', 'white']).map((c) => INKS[c]);
  const body = dye.kind === 'stripes'
    ? `<pattern id="${pid}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="12" height="12" fill="${a}"/><rect width="6" height="12" fill="${b}"/></pattern>`
    : `<pattern id="${pid}" width="13" height="13" patternUnits="userSpaceOnUse"><rect width="13" height="13" fill="${a}"/><circle cx="6.500" cy="6.500" r="3.200" fill="${b}"/></pattern>`;
  return { f: `url(#${pid})`, m: `url(#${pid})`, d: shade(a, -0.42), defs: `<defs>${body}</defs>` };
}

/** The markup of one item on one layer ('' if the item has nothing there). */
export function itemLayer(id, layer, dye) {
  const it = WEAR[id];
  if (!it || !it.art[layer]) return '';
  const p = paintFor(id, dye);
  return p.defs + it.art[layer](p);
}

/** Every layer of one item, as it sits on Biscuit (head items tilted like the hat). */
export function itemAll(id, dye) {
  const it = WEAR[id];
  if (!it) return '';
  const p = paintFor(id, dye);
  return p.defs + LAYERS.map((l) => {
    if (!it.art[l]) return '';
    const m = it.art[l](p);
    return l === 'head' ? `<g transform="rotate(-9 0 -150)">${m}</g>` : m;
  }).join('');
}

/** A picture of an item for shop shelves and the mirror: framed in a 100 x 100 box. */
export function itemIcon(id, dye) {
  const it = WEAR[id];
  const [cx, cy, size] = it.box || [0, -80, 160];
  return `<g transform="translate(50,50) scale(${(92 / size).toFixed(3)}) translate(${-cx},${-cy})">${itemAll(id, dye)}</g>`;
}

export function wardrobe() {
  const w = game.state.wardrobe;
  if (!w.dyes) w.dyes = {};
  if (!w.outfits) w.outfits = [null, null, null];
  if (!w.snaps) w.snaps = [];
  if (!w.worn) w.worn = {};
  return w;
}
export const ownsWear = (id) => wardrobe().owned.includes(id);

/** The outfit actually shown: what she wears, plus the scuba mask and air tank underwater. */
export function shownOutfit(worn = wardrobe().worn, underwater = false) {
  const out = { ...worn };
  if (underwater) {
    if (out.face !== 'snorkelGoggles') out.face = 'scubaMask';
    out.back = 'airTank';
  }
  const hidden = new Set();
  Object.values(out).forEach((id) => (WEAR[id] && WEAR[id].hides || []).forEach((s) => hidden.add(s)));
  hidden.forEach((s) => delete out[s]);
  return out;
}

/** Fill a Biscuit puppet's wardrobe layers. `node` is the puppet's root (or any ancestor of one). */
export function applyOutfit(node, worn, dyes = wardrobe().dyes, underwater = false) {
  if (!node) return;
  const out = shownOutfit(worn, underwater);
  for (const layer of LAYERS) {
    const g = node.querySelector(`.w-${layer}`);
    if (!g) continue;
    g.innerHTML = SLOTS.map((s) => out[s]).filter(Boolean).map((id) => itemLayer(id, layer, dyes[id])).join('');
    // a bare head has no hat for the squirrel, seagull or goat to steal
    if (layer === 'head') g.classList.toggle('p-hat', g.childElementCount > 0);
  }
}

/** Re-dress Biscuit on the current screen (after buying, wearing or dyeing something). */
export function dressBiscuit() {
  if (game.biscuit) applyOutfit(game.biscuit.node, wardrobe().worn, wardrobe().dyes, !!game.underwater);
}

/** Put an item on (it replaces whatever was in its slot). */
export function wear(id) {
  const it = WEAR[id];
  if (!it) return;
  const w = wardrobe();
  w.worn[it.slot] = id;
  if (it.hides) it.hides.forEach((s) => delete w.worn[s]);
  // wearing feet takes off a costume that hides them
  Object.entries(w.worn).forEach(([s, other]) => { if (WEAR[other] && (WEAR[other].hides || []).includes(it.slot)) delete w.worn[s]; });
  dressBiscuit();
}
export function takeOff(slot) { delete wardrobe().worn[slot]; dressBiscuit(); }

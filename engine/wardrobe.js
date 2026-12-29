// Dressing Biscuit. The puppet (characters/biscuit.js) has an empty group per wardrobe layer
// (.w-back, .w-body, .w-feet, .w-neck, .w-face, .w-head); applyOutfit() fills them with the
// worn items from data/wardrobe.js, painted with their dye.
// state.wardrobe = { owned:[ids], worn:{slot:id}, dyes:{id:dye}, finish:{id:'glow'|'twinkle'},
//                    outfits:[3 x worn|null], snaps:[] }
// Underwater she wears the scuba mask and air tank; on the Moon the bubble space helmet goes over
// whatever is on her head (the 'helmet' pseudo-slot below).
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

/** Rolly's paint from Inky (null = Rolly's own red): body fill f, top strip m, <defs> for patterns. */
export function rollyPaint(dye) {
  if (!dye) return { f: '#e2473b', m: '#f4786a', defs: '' };
  if (dye.kind === 'solid') { const c = INKS[dye.c]; return { f: c, m: shade(c, 0.3), defs: '' }; }
  const p = paintFor('pawTee', dye);   // any dyeable item: the same patterns as on clothes
  return { f: p.f, m: dye.kind === 'rainbow' ? '#fff3d6' : shade(INKS[(dye.c || ['red'])[1]] || '#ffffff', 0.2), defs: p.defs };
}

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

/** Zorp's finishes: a soft glow, or little twinkling sparkles around the item. */
function finished(id, markup, finish, layer) {
  if (!finish || !markup) return markup;
  if (finish === 'glow') return `<g class="w-glow">${markup}</g>`;
  const it = WEAR[id];
  const [cx, cy, size] = it.box || [0, -80, 120];
  // the sparkles go with the item's main layer only (not its straps or clasp)
  const main = Object.keys(it.art)[0];
  if (layer !== main) return markup;
  const r = size * 0.42;
  const sp = [[-0.9, -0.5, 0], [0.8, -0.8, 0.5], [0.95, 0.5, 1], [-0.6, 0.85, 1.5]].map(([dx, dy, d]) => {
    const x = cx + dx * r, y = cy + dy * r * 0.7, k = size / 110;
    return `<path d="M${x} ${y - 9 * k}l${2.5 * k} ${6.5 * k} ${6.5 * k} ${2.5 * k}-${6.5 * k} ${2.5 * k}-${2.5 * k} ${6.5 * k}-${2.5 * k}-${6.5 * k}-${6.5 * k}-${2.5 * k} ${6.5 * k}-${2.5 * k}z" fill="#fff8c4" stroke="#e0b830" stroke-width="1.200" class="twinkle" style="animation-duration:1.1s;animation-delay:-${d}s"/>`;
  }).join('');
  return markup + sp;
}

/** The markup of one item on one layer ('' if the item has nothing there). */
export function itemLayer(id, layer, dye, finish) {
  const it = WEAR[id];
  if (!it || !it.art[layer]) return '';
  const p = paintFor(id, dye);
  const m = finished(id, p.defs + it.art[layer](p), finish, layer);
  // the head layer is tilted like a hat; an `upright` item (the helmet) stays level
  return it.upright && layer === 'head' ? `<g transform="rotate(9 0 -150)">${m}</g>` : m;
}

/** Every layer of one item, as it sits on Biscuit (head items tilted like the hat). */
export function itemAll(id, dye, finish) {
  const it = WEAR[id];
  if (!it) return '';
  const p = paintFor(id, dye);
  return p.defs + LAYERS.map((l) => {
    if (!it.art[l]) return '';
    const m = finished(id, it.art[l](p), finish, l);
    return l === 'head' && !it.upright ? `<g transform="rotate(-9 0 -150)">${m}</g>` : m;
  }).join('');
}

/** A picture of an item for shop shelves and the mirror: framed in a 100 x 100 box. */
export function itemIcon(id, dye, finish) {
  const it = WEAR[id];
  const [cx, cy, size] = it.box || [0, -80, 160];
  return `<g transform="translate(50,50) scale(${(92 / size).toFixed(3)}) translate(${-cx},${-cy})">${itemAll(id, dye, finish)}</g>`;
}

export function wardrobe() {
  const w = game.state.wardrobe;
  if (!w.dyes) w.dyes = {};
  if (!w.finish) w.finish = {};
  if (!w.outfits) w.outfits = [null, null, null];
  if (!w.snaps) w.snaps = [];
  if (!w.worn) w.worn = {};
  return w;
}
export const ownsWear = (id) => wardrobe().owned.includes(id);

/** The outfit actually shown: what she wears, plus the scuba gear underwater or the bubble
 *  helmet in space. `where` is true / 'sea' (underwater) or 'space'. */
export function shownOutfit(worn = wardrobe().worn, where = false) {
  const out = { ...worn };
  if (where === true || where === 'sea') {
    if (out.face !== 'snorkelGoggles') out.face = 'scubaMask';
    out.back = 'airTank';
  }
  if (where === 'space' && out.head !== 'bubbleHelmet') out.helmet = 'bubbleHelmet';
  const hidden = new Set();
  Object.values(out).forEach((id) => (WEAR[id] && WEAR[id].hides || []).forEach((s) => hidden.add(s)));
  hidden.forEach((s) => delete out[s]);
  return out;
}

/** Fill a Biscuit puppet's wardrobe layers. `node` is the puppet's root (or any ancestor of one). */
export function applyOutfit(node, worn, dyes = wardrobe().dyes, where = false, finish = wardrobe().finish) {
  if (!node) return;
  const out = shownOutfit(worn, where);
  for (const layer of LAYERS) {
    const g = node.querySelector(`.w-${layer}`);
    if (!g) continue;
    const inner = SLOTS.map((s) => out[s]).filter(Boolean).map((id) => itemLayer(id, layer, dyes[id], finish && finish[id])).join('');
    // under the space helmet, hats and antennae shrink a little so they fit inside the glass
    const squeeze = out.helmet && layer === 'head' && inner ? `<g transform="translate(0 -122) scale(.74) translate(0 122)">${inner}</g>` : inner;
    g.innerHTML = squeeze + (out.helmet ? itemLayer(out.helmet, layer, dyes[out.helmet], finish && finish[out.helmet]) : '');
    // a bare head has no hat for the squirrel, seagull or goat to steal
    if (layer === 'head') g.classList.toggle('p-hat', g.childElementCount > 0 && !out.helmet);
  }
  // the jetpack lifts her off the ground a little
  const lift = node.querySelector('.w-lift');
  if (lift) lift.classList.toggle('hovering', out.back === 'jetpack');
}
/** Where the current screen is: 'sea', 'space' or false. */
export const whereNow = () => (game.underwater ? 'sea' : game.space ? 'space' : false);

/** Re-dress Biscuit on the current screen (after buying, wearing or dyeing something). */
export function dressBiscuit() {
  if (game.biscuit) applyOutfit(game.biscuit.node, wardrobe().worn, wardrobe().dyes, whereNow());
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

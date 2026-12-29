// The shop window shared by every shop (Zoo Gift Shop, Coral Cove Aquarium, Dockside Sea Supply).
// Tapping an item makes the shopkeeper say its name and price and shows a green Buy button
// with the price in coin pictures. If Biscuit can't afford it yet, the shop shows how many
// more coins she needs as a row of coins instead (design doc: Shop behavior).
// The X always closes the shop, even mid-sentence.
import { S, el, O, flash, anim, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { spend } from '../engine/wallet.js';
import { stopSpeech, setVoice } from '../engine/speech.js';
import { createPuppet } from '../engine/puppet.js';
import { MONEY_ART } from '../engine/wallet.js';
import { sign } from './parts.js';

const coin = (x, y, s = 1, cur = 'coins') => `<g transform="translate(${x},${y}) scale(${s})">${MONEY_ART[cur]}</g>`;

/**
 * opts: {
 *   title, color,                       sign text and colour
 *   keeper: puppet def (drawn at the left) | null,
 *   hello: line id(s) said on opening,
 *   items: [{ id, art, price, line }],
 *   status(id) -> null | line id        why it can't be bought now (already have it, tank full)
 *   buy(id, at) -> Promise              called after the coins are spent
 *   lines: { sold, need }               the keeper's lines
 * }
 */
export async function openShop(opts) {
  const { lines } = opts;
  // tabs: [{ cur, items }] gives the shop more than one shelf, one per kind of money
  // (Walter's coin fish and shell fish). Without tabs: one shelf in the area's money.
  const tabs = opts.tabs || [{ cur: game.currency || 'coins', items: opts.items }];
  let tab = tabs[0], items = tab.items, cur = tab.cur;
  const v = S(`<rect width="1024" height="768" fill="rgba(29,21,48,.55)"/>
    <rect x="70" y="96" width="884" height="610" rx="36" fill="#fff3d6" stroke="${O}" stroke-width="7"/>
    ${sign(512, 128, 300, opts.title, opts.color || '#ffd54a', 28)}`, {}, stage.fx);
  const saved = { ...game.talkers };
  let keeper = null;
  if (opts.keeper) {
    if (opts.keeper.voice) setVoice(opts.keeper.id, opts.keeper.voice);
    S(`<rect x="96" y="520" width="190" height="160" rx="14" fill="#c98f5a" stroke="${O}" stroke-width="5"/><path d="M96 560h190" stroke="#a8713f" stroke-width="4"/>`, {}, v);
    keeper = createPuppet(opts.keeper, v).setPos(190, 560, 1);
    const h = keeper.node.getBBox().height || 230;              // every keeper stands about the same height
    keeper.setPos(190, 560, Math.min(1.1, 196 / h));
    S(`<rect x="88" y="548" width="206" height="40" rx="10" fill="#e0a86a" stroke="${O}" stroke-width="5"/>`, {}, v);
    game.talkers[opts.keeper.id] = keeper;
  }
  // ---- the shelves ----
  const grid = el('g', {}, v);
  let sel = -1, busy = false, nodes = [], marks = [], cx, cy, cell;
  const ring = el('rect', { width: 0, height: 0, rx: 24, fill: '#fffaf0', stroke: '#ffd54a', 'stroke-width': 8, 'pointer-events': 'none' }, v);
  const layout = () => {
  grid.textContent = '';
  v.insertBefore(ring, grid);
  const n = items.length;
  const cols = n <= 3 ? n : n <= 8 ? 4 : 4, rows = Math.ceil(n / cols);
  cell = n <= 3 ? 190 : 122;
  const gx0 = opts.keeper ? 330 : 140, gw = 920 - gx0;
  const gy0 = n <= 3 ? 250 : 180;
  cx = (i) => gx0 + (gw - cols * cell - (cols - 1) * 16) / 2 + (i % cols) * (cell + 16) + cell / 2;
  cy = (i) => gy0 + Math.floor(i / cols) * (cell + 16) + cell / 2 - 10;
  const shelfY = (r) => gy0 + r * (cell + 16) + cell - 6;
  for (let r = 0; r < rows; r++) S(`<rect x="${gx0 + 10}" y="${shelfY(r)}" width="${gw - 20}" height="14" rx="6" fill="#c98f5a" stroke="${O}" stroke-width="3"/>`, {}, grid);
  sel = -1;
  ring.setAttribute('width', cell); ring.setAttribute('height', cell);
  ring.style.display = 'none';
  marks = [];
  nodes = items.map((it, i) => {
    const x = cx(i), y = cy(i), s = (cell - 50) / 100;
    const g = S(`<g transform="translate(${x - 50 * s},${y - 60 * s}) scale(${s})">${it.art}</g>
      <g transform="translate(${x},${y + cell / 2 - 26})"><rect x="-44" y="-17" width="88" height="34" rx="12" fill="#ffd54a" stroke="${O}" stroke-width="3"/>${coin(-22, 0, 0.7, cur)}
        <text x="16" y="10" text-anchor="middle" font-size="26" fill="#3a2412">${it.price}</text></g>
      <rect x="${x - cell / 2}" y="${y - cell / 2}" width="${cell}" height="${cell}" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, grid);
    marks.push(S(`<g transform="translate(${x + cell / 2 - 22},${y - cell / 2 + 22})"><circle r="18" fill="#62b865" stroke="${O}" stroke-width="3"/><path d="M-8 0l5 6 10-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`, { 'pointer-events': 'none' }, grid));
    g.addEventListener('pointerdown', (e) => { e.preventDefault(); select(i); });
    return g;
  });
  refreshMarks();
  };
  const refreshMarks = () => items.forEach((it, i) => { marks[i].style.display = opts.status(it.id) === lines.have ? '' : 'none'; });
  layout();
  // ---- tabs: a money picture per shelf, top right ----
  if (tabs.length > 1) {
    const tabBtns = tabs.map((tb, k) => {
      const x = 740 + k * 92;
      const b = S(`<rect x="${x - 40}" y="104" width="80" height="58" rx="18" stroke="${O}" stroke-width="4"/>${coin(x, 133, 1.15, tb.cur)}
        <rect x="${x - 44}" y="98" width="88" height="70" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, v);
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (busy || items === tb.items) return;
        sfx('pop'); stopSpeech();
        tab = tb; items = tb.items; cur = tb.cur;
        paint(); layout(); showBar();
        if (tb.hello) game.say(tb.hello);
      });
      return b;
    });
    const paint = () => tabBtns.forEach((b, k) => b.firstElementChild.setAttribute('fill', tabs[k].items === items ? '#ffd54a' : '#e8d8b8'));
    paint();
  }
  // ---- the bottom bar: Buy button or "need more" coins ----
  const bar = el('g', {}, v);
  const showBar = () => {
    bar.textContent = '';
    if (sel < 0) return;
    const it = items[sel], have = game.state.wallet[cur] || 0;
    if (opts.status(it.id)) return;
    if (have >= it.price) {
      const b = S(`<g class="pulse" style="transform-origin:640px 640px"><rect x="540" y="604" width="200" height="72" rx="36" fill="#62b865" stroke="${O}" stroke-width="5"/>
        ${coin(592, 640, 1.1, cur)}<text x="670" y="654" text-anchor="middle" font-size="40" fill="#fffaf0" stroke="${O}" stroke-width="1.500">${it.price}</text></g>
        <rect x="530" y="596" width="220" height="88" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, bar);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); buy(); });
    } else {
      const need = it.price - have, shown = Math.min(need, 20), per = 10;
      const w = Math.min(shown, per) * 30;
      S(Array.from({ length: shown }, (_, k) => coin(640 - w / 2 + 15 + (k % per) * 30, 618 + Math.floor(k / per) * 34, 0.8, cur)).join('')
        + (need > 20 ? `<text x="${640 + w / 2 + 14}" y="664" font-size="30" fill="${O}">…</text>` : ''), { 'pointer-events': 'none' }, bar);
    }
  };
  async function select(i) {
    if (busy) return;
    sfx('pop');
    sel = i;
    ring.setAttribute('x', cx(i) - cell / 2); ring.setAttribute('y', cy(i) - cell / 2);
    ring.style.display = '';
    anim(nodes[i], [{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 300 });
    showBar();
    const it = items[i], why = opts.status(it.id);
    if (why) { await game.say(why); return; }
    await game.say(it.line);
    if ((game.state.wallet[cur] || 0) < it.price && sel === i) await game.say(tab.need || lines.need);
  }
  async function buy() {
    if (busy || sel < 0) return;
    const it = items[sel];
    if (opts.status(it.id)) return;
    busy = true;
    stopSpeech();
    if (spend(it.price, cur)) {
      sfx('ding');
      sparkles(stage.fx, cx(sel), cy(sel), 12, 90);
      if (keeper) keeper.react('bounce');
      const at = { x: cx(sel), y: cy(sel) };
      await game.say(lines.sold);
      await opts.buy(it.id, at);
      refreshMarks();
    } else flash(nodes[sel], 'shake', 400);
    busy = false;
    showBar();
  }
  const close = S(`<circle cx="926" cy="120" r="36" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M912 106l28 28M940 106l-28 28" stroke="${O}" stroke-width="7" stroke-linecap="round"/>`, { class: 'hot' }, v);
  const left = new Promise((res) => close.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); stopSpeech(); res(); }));
  if (keeper) keeper.react('wave');
  if (opts.hello) game.say(opts.hello);
  await left;
  if (keeper) keeper.destroy();
  game.talkers = saved;
  v.remove();
}

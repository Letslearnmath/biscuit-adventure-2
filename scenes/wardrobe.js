// The wardrobe screens: the mirror at home, Shelby's Seaside Boutique and Inky's Dye Shop
// (Mermaid Palace), plus the wearable things in Hattie's Zoo Gift Shop (scenes/zoo.js).
//
// Wardrobe mirror (design doc: Customization): six slot buttons (Head, Face, Neck, Body, Back,
// Feet); tapping a slot shows everything Biscuit owns for it, tapping a thing puts it on, the X
// tile takes it off. Three outfit frames save favourite outfits (tap an empty frame to save,
// tap a full one to wear it, tap its little heart to save over it). The camera takes a
// snapshot (kept in state.wardrobe.snaps for the Explorer Journal).
//
// Inky's Dye Shop: pick a dyeable thing Biscuit owns, pick an ink pot, see it on Biscuit, then
// pay. Every pot has its colour word written on it, and Biscuit reads it out (word_<colour>).
// Stripes and polka dots use two colours: tap the pattern pot, then two colour pots.
// "Wash it out" puts the item back to its own colour for free.
//
// Zorp's Cosmic Closet (the Moon, crystals): space clothes in the shared shop window, and the
// Glow-o-Matic, where any dyeable thing gets a soft Glow or a Twinkle sparkle on top of its colour
// (stored in state.wardrobe.finish; "plain" takes it off for free).
import { S, el, O, anim, sparkles, flash, wait } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { spend, MONEY_ART } from '../engine/wallet.js';
import { stopSpeech, setVoice } from '../engine/speech.js';
import { createPuppet } from '../engine/puppet.js';
import { saveState } from '../engine/save.js';
import { flag, setFlag } from '../engine/quests.js';
import { Wd, L } from '../engine/dialogue.js';
import { BISCUIT } from '../characters/biscuit.js';
import { rollyArt } from '../characters/biscuit.js';
import { repaintRolly } from '../engine/inventory.js';
import { WEAR, SLOTS, INKS, DYE_PRICE, RAINBOW, FINISH_PRICE } from '../data/wardrobe.js';
import { wardrobe, applyOutfit, itemIcon, wear, takeOff, dressBiscuit, ownsWear, rollyPaint } from '../engine/wardrobe.js';
import { openShop } from './shop.js';
import { sign } from './parts.js';
import { READ_FONT } from '../puzzles/kit.js';

/** Talk inside a shop or the mirror. These open from a tap that already holds game.busy, where
 *  game.run would silently drop the line, so speak straight away in that case. */
const chat = (fn) => (game.busy ? Promise.resolve().then(fn).catch((e) => console.error(e)) : game.run(fn));

const st = (w = 4) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const panel = (title, color) => S(`<rect width="1024" height="768" fill="rgba(29,21,48,.55)"/>
  <rect x="70" y="96" width="884" height="610" rx="36" fill="#fff3d6" stroke="${O}" stroke-width="7"/>
  ${sign(512, 128, 300, title, color, 28)}`, {}, stage.fx);
const closeButton = (v) => {
  const close = S(`<circle cx="926" cy="120" r="36" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M912 106l28 28M940 106l-28 28" stroke="${O}" stroke-width="7" stroke-linecap="round"/>`, { class: 'hot' }, v);
  return new Promise((res) => close.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); stopSpeech(); res(); }));
};
const tap = (node, fn) => node.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
const money = (x, y, s, cur) => `<g transform="translate(${x},${y}) scale(${s})">${MONEY_ART[cur]}</g>`;
/** A slot's little picture for the slot buttons. */
const SLOT_ICON = {
  head: `<path d="M-26 8q-2-30 26-30t26 30z" fill="#62b865" ${st(3)}/><ellipse cx="0" cy="8" rx="34" ry="8" fill="#4f9d52" ${st(3)}/>`,
  face: `<circle cx="-13" cy="0" r="11" fill="#bfe6ff" ${st(3)}/><circle cx="13" cy="0" r="11" fill="#bfe6ff" ${st(3)}/><path d="M-2 0h4" ${st(3)}/>`,
  neck: `<path d="M-26-8q26 12 52 0v10q-26 12-52 0z" fill="#e2473b" ${st(3)}/><path d="M10 2q4 14 0 22h9q4-10 0-22z" fill="#c9302c" ${st(3)}/>`,
  body: `<path d="M-14-20l-16 8 6 12 8-4v26h32V-4l8 4 6-12-16-8q-6 6-14 6t-14-6z" fill="#4a90d9" ${st(3)}/>`,
  back: `<rect x="-18" y="-20" width="36" height="40" rx="10" fill="#f6b58a" ${st(3)}/><rect x="-10" y="-4" width="20" height="14" rx="4" fill="#f28c50" ${st(2.5)}/>`,
  feet: `<path d="M-26-14h14v16q8 2 8 8v4h-22z" fill="#ffd54a" ${st(3)}/><path d="M6-14h14v16q8 2 8 8v4h-22z" fill="#ffd54a" ${st(3)}/>`,
};

/** Borrow game.talkers.biscuit so lines said in an overlay move the overlay's Biscuit. */
function talker(p) {
  const saved = game.talkers.biscuit;
  game.talkers.biscuit = p;
  return () => { game.talkers.biscuit = saved; };
}

// =====================================================================
//  The wardrobe mirror
// =====================================================================
export async function openMirror() {
  const w = wardrobe();
  const v = panel('WARDROBE', '#f49ac1');
  // the mirror
  S(`<ellipse cx="236" cy="372" rx="138" ry="214" fill="#c98f5a" ${st(6)}/><ellipse cx="236" cy="372" rx="118" ry="194" fill="#dff3ff" ${st(4)}/>
    <path d="M150 250q20-60 70-80" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7" fill="none"/>
    <ellipse cx="236" cy="540" rx="80" ry="14" fill="#000" opacity=".1"/>`, { 'pointer-events': 'none' }, v);
  const me = createPuppet(BISCUIT, v).setPos(236, 540, 1.45);
  const restore = talker(me);
  const redress = () => { applyOutfit(me.node, w.worn, w.dyes); dressBiscuit(); };
  redress();
  tap(me.node, () => { sfx('boing'); me.react('bounce'); });
  // the camera
  const cam = S(`<g transform="translate(330,640)"><rect x="-40" y="-26" width="80" height="54" rx="10" fill="#3a3f4b" ${st()}/><rect x="-16" y="-36" width="30" height="12" rx="4" fill="#3a3f4b" ${st(3)}/>
    <circle cx="0" cy="2" r="17" fill="#bfe6ff" ${st()}/><circle cx="-4" cy="-2" r="5" fill="#fff"/><circle cx="26" cy="-14" r="5" fill="#ffd54a"/></g>
    <rect x="280" y="596" width="100" height="84" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, v);
  // slot buttons
  let slot = 'head';
  const tabs = {};
  SLOTS.forEach((s, i) => {
    const x = 456 + i * 82, y = 196;
    const g = S(`<circle cx="${x}" cy="${y}" r="34" fill="#fffaf0" stroke="${O}" stroke-width="4"/><g transform="translate(${x},${y})">${SLOT_ICON[s]}</g>
      <circle cx="${x}" cy="${y}" r="38" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, v);
    tabs[s] = g;
    tap(g, () => pickSlot(s, true));
  });
  const grid = el('g', {}, v);
  // outfit frames
  const frames = el('g', {}, v);
  const outfitEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function drawFrames() {
    frames.textContent = '';
    w.outfits.forEach((o, i) => {
      const x = 500 + i * 150, y = 600;
      const g = S(`<rect x="${x - 62}" y="${y - 84}" width="124" height="158" rx="16" fill="${o ? '#fffaf0' : '#fff3d6'}" stroke="${O}" stroke-width="4" ${o ? '' : 'stroke-dasharray="10 8"'}/>
        ${o ? '' : `<path d="M${x - 16} ${y - 6}h32M${x} ${y - 22}v32" stroke="#b58f63" stroke-width="8" stroke-linecap="round"/>`}
        <rect x="${x - 62}" y="${y - 84}" width="124" height="158" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, frames);
      if (o) {
        const mini = createPuppet(BISCUIT, g).setPos(x, y + 64, 0.6);
        mini.node.setAttribute('pointer-events', 'none');
        applyOutfit(mini.node, o, w.dyes);
        if (outfitEqual(o, w.worn)) S(`<rect x="${x - 62}" y="${y - 84}" width="124" height="158" rx="16" fill="none" stroke="#ffd54a" stroke-width="6" pointer-events="none"/>`, {}, g);
        const save = S(`<circle cx="${x + 52}" cy="${y - 76}" r="20" fill="#f49ac1" ${st(3)}/><path d="${'M' + (x + 52) + ' ' + (y - 68)}c-10-6-11-13-6-15c3-1 5 0 6 2c1-2 3-3 6-2c5 2 4 9-6 15z" fill="#fffaf0"/>
          <circle cx="${x + 52}" cy="${y - 76}" r="24" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, frames);
        tap(save, () => saveOutfit(i));
      }
      tap(g, () => (o ? wearOutfit(i) : saveOutfit(i)));
    });
  }
  async function saveOutfit(i) {
    sfx('ding');
    w.outfits[i] = { ...w.worn };
    saveState(game.state);
    drawFrames();
    sparkles(stage.fx, 500 + i * 150, 590, 10, 70);
    await game.say('wd_saved');
  }
  async function wearOutfit(i) {
    const o = w.outfits[i];
    sfx('pop');
    w.worn = Object.fromEntries(Object.entries(o).filter(([, id]) => ownsWear(id)));
    redress();
    pickSlot(slot);
    drawFrames();
    saveState(game.state);
    me.react('dance');
    await game.say('wd_wear_outfit');
  }
  function pickSlot(s, speak = false) {
    slot = s;
    Object.entries(tabs).forEach(([k, g]) => { g.querySelector('circle').setAttribute('fill', k === s ? '#ffd54a' : '#fffaf0'); });
    grid.textContent = '';
    const items = w.owned.filter((id) => WEAR[id] && WEAR[id].slot === s);
    const tiles = [...items, null];
    tiles.forEach((id, i) => {
      const x = 470 + (i % 4) * 112, y = 296 + Math.floor(i / 4) * 112, on = id ? w.worn[s] === id : !w.worn[s];
      const g = S(`<rect x="${x - 50}" y="${y - 50}" width="100" height="100" rx="18" fill="${on ? '#fffaf0' : '#fff8e8'}" stroke="${on ? '#ffd54a' : O}" stroke-width="${on ? 8 : 3}"/>
        ${id ? `<g transform="translate(${x - 46},${y - 46}) scale(.92)">${itemIcon(id, w.dyes[id])}</g>` : `<path d="M${x - 18} ${y - 18}l36 36M${x + 18} ${y - 18}l-36 36" stroke="#c7a27a" stroke-width="9" stroke-linecap="round"/>`}
        <rect x="${x - 50}" y="${y - 50}" width="100" height="100" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, grid);
      tap(g, () => choose(id));
    });
    if (speak) { sfx('pop'); chat(() => game.say(items.length ? `wd_${s}` : 'wd_none_yet')); }
  }
  async function choose(id) {
    sfx('pop');
    if (id) wear(id); else takeOff(slot);
    redress();
    pickSlot(slot);
    drawFrames();
    saveState(game.state);
    me.react('bounce');
    stopSpeech();
    if (id) await game.say(`wear_${id}`);
  }
  tap(cam, async () => {
    sfx('click');
    const flashR = S('<rect width="1024" height="768" fill="#fff"/>', { 'pointer-events': 'none' }, stage.fx);
    await anim(flashR, [{ opacity: 0.95 }, { opacity: 0 }], { duration: 500, fill: 'forwards' });
    flashR.remove();
    w.snaps.push({ worn: { ...w.worn }, dyes: { ...w.dyes } });
    if (w.snaps.length > 12) w.snaps.shift();
    saveState(game.state);
    me.react('dance');
    await game.say('wd_snap');
  });
  pickSlot('head');
  drawFrames();
  const left = closeButton(v);
  if (!flag('mirrorHi')) { setFlag('mirrorHi'); chat(() => game.say('wd_hi')); }
  await left;
  me.destroy();
  restore();
  v.remove();
  saveState(game.state);
}

// =====================================================================
//  Shops that sell wearable things
// =====================================================================
/** The shop item for a wearable thing, for openShop(). */
export const wearShopItem = (id, keeper) => ({ id, art: itemIcon(id), price: WEAR[id].price, line: `${keeper}_${id}` });
/** Buying a wearable thing: it goes to the wardrobe and Biscuit puts it on right away. */
export async function boughtWear(id) {
  const w = wardrobe();
  if (!w.owned.includes(id)) w.owned.push(id);
  wear(id);
  saveState(game.state);
  if (game.biscuit) game.biscuit.react('dance');
  if (!flag('woreNew')) { setFlag('woreNew'); await game.say('biscuit_wear_new'); }
}

/** Shelby's Seaside Boutique (shells). */
export async function boutique(keeper) {
  const items = Object.keys(WEAR).filter((id) => WEAR[id].shop === 'shelby');
  await openShop({
    title: 'BOUTIQUE', color: '#f49ac1', keeper,
    hello: flag('seenBoutique') ? 'shelby_shop_how' : ['shelby_shop_hi', 'shelby_shop_how'],
    items: items.map((id) => wearShopItem(id, 'shelby')),
    status: (id) => (ownsWear(id) ? 'shelby_have_it' : null),
    buy: (id) => boughtWear(id),
    lines: { sold: 'shelby_sold', need: 'shelby_need_more', have: 'shelby_have_it' },
  });
  setFlag('seenBoutique');
}

// =====================================================================
//  Inky's Dye Shop
// =====================================================================
const POTS = [...Object.keys(INKS), 'stripes', 'dots', 'rainbow', 'wash'];
const potArt = (k, x, y, sel) => {
  let ink;
  if (INKS[k]) ink = `<path d="M${x - 24} ${y - 14}q24 10 48 0v8q-24 10-48 0z" fill="${INKS[k]}"/>`;
  else if (k === 'stripes') ink = [0, 1, 2, 3].map((i) => `<rect x="${x - 24 + i * 12}" y="${y - 16}" width="6" height="10" fill="${['#e2473b', '#4a90d9'][i % 2]}"/>`).join('');
  else if (k === 'dots') ink = `<rect x="${x - 24}" y="${y - 16}" width="48" height="10" fill="#f49ac1"/>${[-14, 0, 14].map((d) => `<circle cx="${x + d}" cy="${y - 11}" r="3" fill="#fffaf0"/>`).join('')}`;
  else if (k === 'rainbow') ink = RAINBOW.map((c, i) => `<rect x="${x - 24 + i * 8}" y="${y - 16}" width="8" height="10" fill="${c}"/>`).join('');
  else ink = `<circle cx="${x - 8}" cy="${y - 18}" r="7" fill="#dff3ff" ${st(2)}/><circle cx="${x + 8}" cy="${y - 24}" r="5" fill="#dff3ff" ${st(2)}/>`;
  const label = k === 'wash' ? 'wash' : k;
  return `<rect x="${x - 40}" y="${y - 44}" width="80" height="84" rx="14" fill="${sel ? '#fffaf0' : '#fff8e8'}" stroke="${sel ? '#ffd54a' : O}" stroke-width="${sel ? 7 : 3}"/>
    <path d="M${x - 26} ${y - 22}q-4 26 6 30h40q10-4 6-30z" fill="${k === 'wash' ? '#dff3ff' : '#e8eef5'}" ${st(3)}/><rect x="${x - 28}" y="${y - 28}" width="56" height="10" rx="4" fill="#9aa1ad" ${st(2.5)}/>
    ${k === 'wash' ? '' : ink}${k === 'wash' ? ink : ''}
    <text x="${x}" y="${y + 32}" text-anchor="middle" font-size="${label.length > 6 ? 17 : 19}" fill="#3a2412" style="font-family:${READ_FONT}">${label}</text>`;
};

export async function dyeShop(keeper) {
  const w = wardrobe();
  const v = panel("INKY'S INKS", '#9b6bd1');
  const saved = { ...game.talkers };
  if (keeper && keeper.voice) setVoice(keeper.id, keeper.voice);
  // Biscuit on a little stand on the left, wearing the preview
  S(`<ellipse cx="200" cy="560" rx="100" ry="22" fill="#c98f5a" ${st(4)}/><ellipse cx="200" cy="552" rx="100" ry="22" fill="#e0a86a" ${st(4)}/>`, { 'pointer-events': 'none' }, v);
  const me = createPuppet(BISCUIT, v).setPos(200, 552, 1.3);
  game.talkers.biscuit = me;
  // Inky peeks in at the bottom left
  let inky = null;
  if (keeper) { inky = createPuppet(keeper, v).setPos(150, 700, 0.5); game.talkers[keeper.id] = inky; }
  let item = null, pot = null, cols = [], preview = null;
  // Inky also paints Rolly (the first thing on the shelf), at the same prices
  const dyeable = () => ['rolly', ...w.owned.filter((id) => WEAR[id] && WEAR[id].dye)];
  const rollyPrev = el('g', { transform: 'translate(282,652) scale(1.15)', 'pointer-events': 'none' }, v);
  const show = () => {
    const worn = { ...w.worn };
    const isRolly = item === 'rolly';
    if (item && !isRolly) worn[WEAR[item].slot] = item;
    const dyes = { ...w.dyes };
    if (item && !isRolly && preview !== undefined) { if (preview) dyes[item] = preview; else delete dyes[item]; }
    applyOutfit(me.node, worn, dyes);
    rollyPrev.style.display = isRolly ? '' : 'none';
    if (isRolly) rollyPrev.innerHTML = rollyArt(rollyPaint(preview !== undefined ? preview : game.state.rolly));
  };
  const icon = (id) => (id === 'rolly' ? `<g transform="translate(44,76) scale(.86)">${rollyArt(rollyPaint(game.state.rolly))}</g>` : itemIcon(id, w.dyes[id]));
  // the things that can be dyed
  const shelf = el('g', {}, v);
  function drawShelf() {
    shelf.textContent = '';
    dyeable().forEach((id, i) => {
      const x = 384 + (i % 7) * 84, y = 210 + Math.floor(i / 7) * 84, on = id === item;
      const g = S(`<rect x="${x - 38}" y="${y - 38}" width="76" height="76" rx="14" fill="${on ? '#fffaf0' : '#fff8e8'}" stroke="${on ? '#ffd54a' : O}" stroke-width="${on ? 7 : 3}"/>
        <g transform="translate(${x - 35},${y - 35}) scale(.7)">${icon(id)}</g>
        <rect x="${x - 38}" y="${y - 38}" width="76" height="76" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, shelf);
      tap(g, () => pickItem(id));
    });
  }
  // the ink pots
  const pots = el('g', {}, v);
  function drawPots() {
    pots.textContent = '';
    POTS.forEach((k, i) => {
      const x = 384 + (i % 7) * 84, y = 470 + Math.floor(i / 7) * 96;
      const sel = k === pot || (INKS[k] && cols.includes(k));
      const g = S(potArt(k, x, y, sel) + `<rect x="${x - 40}" y="${y - 44}" width="80" height="84" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, pots);
      tap(g, () => pickPot(k));
    });
  }
  const bar = el('g', {}, v);
  const price = () => (!pot || pot === 'wash' ? 0 : INKS[pot] ? DYE_PRICE.solid : DYE_PRICE[pot]);
  const ready = () => item && pot && (pot === 'wash' || INKS[pot] || pot === 'rainbow' || cols.length === 2);
  function drawBar() {
    bar.textContent = '';
    if (!ready()) return;
    const cost = price(), have = game.state.wallet.shells || 0;
    if (have >= cost) {
      const g = S(`<g class="pulse" style="transform-origin:770px 656px"><rect x="680" y="622" width="180" height="68" rx="34" fill="#62b865" stroke="${O}" stroke-width="5"/>
        ${cost ? `${money(730, 656, 1, 'shells')}<text x="800" y="670" text-anchor="middle" font-size="38" fill="#fffaf0" stroke="${O}" stroke-width="1.500">${cost}</text>` : `<path d="M744 656l18 18 34-36" fill="none" stroke="#fffaf0" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`}</g>
        <rect x="672" y="612" width="196" height="88" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, bar);
      tap(g, buy);
    } else {
      const need = cost - have, n = Math.min(need, 12);
      S(Array.from({ length: n }, (_, k) => money(560 + k * 28, 656, 0.75, 'shells')).join(''), { 'pointer-events': 'none' }, bar);
    }
  }
  function pickItem(id) {
    sfx('pop');
    item = id; pot = null; cols = []; preview = undefined;
    drawShelf(); drawPots(); drawBar(); show();
    me.react('bounce');
    stopSpeech();
    chat(() => game.say([`wear_${id}`, 'inky_pick_color']));
  }
  function pickPot(k) {
    if (!item) { sfx('boing'); stopSpeech(); chat(() => game.say('inky_pick_item')); return; }
    sfx('pop');
    stopSpeech();
    const lines = [];
    if (INKS[k]) {
      if (pot === 'stripes' || pot === 'dots') {
        cols = cols.length >= 2 ? [k] : [...cols, k];
        preview = { kind: pot, c: cols.length === 1 ? [k, k === 'white' ? 'black' : 'white'] : [...cols] };
        lines.push(Wd(k, '.'));
        if (cols.length === 1) lines.push(L('inky_one_more'));
      } else {
        pot = k; cols = [];
        preview = { kind: 'solid', c: k };
        lines.push(Wd(k, '.'));
        if (!flag('inkySolid')) { setFlag('inkySolid'); lines.push(L('inky_solid_price')); }
      }
    } else if (k === 'wash') {
      pot = k; cols = []; preview = null; lines.push(L('inky_wash'));
    } else if (k === 'rainbow') {
      pot = k; cols = []; preview = { kind: 'rainbow' }; lines.push(L('inky_rainbow'));
    } else {
      pot = k; cols = []; preview = { kind: k, c: ['red', 'white'] }; lines.push(L(`inky_${k}`));
    }
    drawPots(); drawBar(); show();
    me.react('bounce');
    chat(async () => {
      // colour words are read by Biscuit; Inky's own sentences are whole lines in her voice
      for (const seg of lines) if (!(await game.say(seg.id.startsWith('word_') ? { segs: [seg], who: 'biscuit' } : seg.id))) return;
      if (ready() && (game.state.wallet.shells || 0) < price()) await game.say('inky_need_more');
    });
  }
  let busy = false;
  async function buy() {
    if (busy || !ready()) return;
    busy = true;
    stopSpeech();
    const cost = price();
    if (cost === 0 || spend(cost, 'shells')) {
      if (item === 'rolly') { game.state.rolly = preview || null; repaintRolly(); }
      else if (preview) w.dyes[item] = preview; else delete w.dyes[item];
      saveState(game.state);
      sfx('ding');
      sparkles(stage.fx, 200, 420, 14, 110);
      if (inky) inky.react('bounce');
      me.react('dance');
      dressBiscuit();
      pot = null; cols = [];
      drawShelf(); drawPots(); drawBar();
      await game.say(preview ? 'inky_sold' : 'inky_washed');
    } else flash(bar, 'shake', 400);
    busy = false;
  }
  drawShelf(); drawPots(); show();
  const left = closeButton(v);
  if (inky) inky.react('wave');
  chat(() => game.say(flag('seenInky') ? 'inky_how' : ['inky_hi', 'inky_how']));
  setFlag('seenInky');
  await left;
  me.destroy();
  if (inky) inky.destroy();
  game.talkers = saved;
  v.remove();
}

/** For tests. */
export const _dyePots = POTS;

// =====================================================================
//  Zorp's Cosmic Closet (crystals)
// =====================================================================
export async function cosmicCloset(keeper) {
  const items = Object.keys(WEAR).filter((id) => WEAR[id].shop === 'zorp');
  await openShop({
    title: 'COSMIC CLOSET', color: '#4fd0c4', keeper,
    hello: flag('seenCloset') ? 'zorp_shop_how' : ['zorp_shop_hi', 'zorp_shop_how'],
    items: items.map((id) => wearShopItem(id, 'zorp')),
    status: (id) => (ownsWear(id) ? 'zorp_have_it' : null),
    buy: (id) => boughtWear(id),
    lines: { sold: 'zorp_sold', need: 'zorp_need_more', have: 'zorp_have_it' },
  });
  setFlag('seenCloset');
}

const FINISHES = ['glow', 'twinkle', 'plain'];
const finishArt = (k, x, y, sel) => {
  const inner = k === 'glow'
    ? `<circle cx="${x}" cy="${y - 8}" r="22" fill="#fff6a8" opacity=".55"/><circle cx="${x}" cy="${y - 8}" r="13" fill="#ffe27a" ${st(3)}/>`
    : k === 'twinkle'
      ? [[0, -10, 12], [-16, 4, 7], [16, 2, 8]].map(([dx, dy, r]) => `<path d="M${x + dx} ${y + dy - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z" fill="#fff3a0" ${st(2)}/>`).join('')
      : `<circle cx="${x}" cy="${y - 8}" r="15" fill="#e8eef5" ${st(3)}/>`;
  return `<rect x="${x - 60}" y="${y - 52}" width="120" height="116" rx="18" fill="${sel ? '#fffaf0' : '#eef7ff'}" stroke="${sel ? '#ffd54a' : O}" stroke-width="${sel ? 7 : 3}"/>
    ${inner}<text x="${x}" y="${y + 46}" text-anchor="middle" font-size="24" fill="#3a2412" style="font-family:${READ_FONT}">${k}</text>`;
};
/** Zorp's Glow-o-Matic: a Glow or a Twinkle on any dyeable thing Biscuit owns. */
export async function glowShop(keeper) {
  const w = wardrobe();
  const v = panel('GLOW-O-MATIC', '#4fd0c4');
  const saved = { ...game.talkers };
  if (keeper && keeper.voice) setVoice(keeper.id, keeper.voice);
  S(`<ellipse cx="200" cy="560" rx="100" ry="22" fill="#7f8ab8" ${st(4)}/><ellipse cx="200" cy="552" rx="100" ry="22" fill="#a9b3e0" ${st(4)}/>`, { 'pointer-events': 'none' }, v);
  const me = createPuppet(BISCUIT, v).setPos(200, 552, 1.3);
  game.talkers.biscuit = me;
  let zorp = null;
  if (keeper) { zorp = createPuppet(keeper, v).setPos(150, 700, 0.5); game.talkers[keeper.id] = zorp; }
  let item = null, pick = null;
  const dyeable = () => w.owned.filter((id) => WEAR[id] && WEAR[id].dye);
  const show = () => {
    const worn = { ...w.worn };
    if (item) worn[WEAR[item].slot] = item;
    const fin = { ...w.finish };
    if (item && pick) { if (pick === 'plain') delete fin[item]; else fin[item] = pick; }
    applyOutfit(me.node, worn, w.dyes, false, fin);
  };
  const shelf = el('g', {}, v);
  function drawShelf() {
    shelf.textContent = '';
    dyeable().forEach((id, i) => {
      const x = 384 + (i % 7) * 84, y = 210 + Math.floor(i / 7) * 84, on = id === item;
      const g = S(`<rect x="${x - 38}" y="${y - 38}" width="76" height="76" rx="14" fill="${on ? '#fffaf0' : '#fff8e8'}" stroke="${on ? '#ffd54a' : O}" stroke-width="${on ? 7 : 3}"/>
        <g transform="translate(${x - 35},${y - 35}) scale(.7)">${itemIcon(id, w.dyes[id], w.finish[id])}</g>
        <rect x="${x - 38}" y="${y - 38}" width="76" height="76" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, shelf);
      tap(g, () => pickItem(id));
    });
    if (!dyeable().length) S(`<text x="640" y="260" text-anchor="middle" font-size="26" fill="#3a2412">Buy something first!</text>`, {}, shelf);
  }
  const pots = el('g', {}, v);
  function drawPots() {
    pots.textContent = '';
    FINISHES.forEach((k, i) => {
      const x = 470 + i * 150, y = 480;
      const g = S(finishArt(k, x, y, k === pick) + `<rect x="${x - 60}" y="${y - 52}" width="120" height="116" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, pots);
      tap(g, () => pickFinish(k));
    });
  }
  const bar = el('g', {}, v);
  const price = () => (!pick || pick === 'plain' ? 0 : FINISH_PRICE[pick]);
  function drawBar() {
    bar.textContent = '';
    if (!item || !pick) return;
    const cost = price(), have = game.state.wallet.crystals || 0;
    if (have >= cost) {
      const g = S(`<g class="pulse" style="transform-origin:770px 656px"><rect x="680" y="622" width="180" height="68" rx="34" fill="#62b865" stroke="${O}" stroke-width="5"/>
        ${cost ? `${money(730, 656, 1, 'crystals')}<text x="800" y="670" text-anchor="middle" font-size="38" fill="#fffaf0" stroke="${O}" stroke-width="1.500">${cost}</text>` : `<path d="M744 656l18 18 34-36" fill="none" stroke="#fffaf0" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`}</g>
        <rect x="672" y="612" width="196" height="88" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, bar);
      tap(g, buy);
    } else {
      const n = Math.min(cost - have, 12);
      S(Array.from({ length: n }, (_, k) => money(560 + k * 28, 656, 0.75, 'crystals')).join(''), { 'pointer-events': 'none' }, bar);
    }
  }
  function pickItem(id) {
    sfx('pop'); item = id; pick = null;
    drawShelf(); drawPots(); drawBar(); show(); me.react('bounce');
    stopSpeech();
    chat(() => game.say([`wear_${id}`, 'zorp_pick_finish']));
  }
  function pickFinish(k) {
    stopSpeech();
    if (!item) { sfx('boing'); chat(() => game.say('zorp_pick_item')); return; }
    sfx('pop'); pick = k;
    drawPots(); drawBar(); show(); me.react('bounce');
    chat(async () => {
      await game.say(`zorp_${k}`);
      if ((game.state.wallet.crystals || 0) < price()) await game.say('zorp_need_more');
    });
  }
  let busy = false;
  async function buy() {
    if (busy || !item || !pick) return;
    busy = true; stopSpeech();
    const cost = price();
    if (cost === 0 || spend(cost, 'crystals')) {
      if (pick === 'plain') delete w.finish[item]; else w.finish[item] = pick;
      saveState(game.state);
      sfx('ding'); sparkles(stage.fx, 200, 420, 14, 110);
      if (zorp) zorp.react('bounce');
      me.react('dance'); dressBiscuit();
      const was = pick; pick = null;
      drawShelf(); drawPots(); drawBar();
      await game.say(was === 'plain' ? 'zorp_plain_done' : 'zorp_finish_done');
    } else flash(bar, 'shake', 400);
    busy = false;
  }
  drawShelf(); drawPots(); show();
  const left = closeButton(v);
  if (zorp) zorp.react('wave');
  chat(() => game.say(flag('seenGlow') ? 'zorp_glow_how' : ['zorp_glow_hi', 'zorp_glow_how']));
  setFlag('seenGlow');
  await left;
  me.destroy();
  if (zorp) zorp.destroy();
  game.talkers = saved;
  v.remove();
}

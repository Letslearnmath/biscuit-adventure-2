// Rolly the wagon: the inventory at the bottom of the screen. 8 slots in game 2.
// Items are dragged from the wagon onto hotspots that accept them.
// A full wagon never blocks anything: Pip takes the new item home to the Toy Chest.
import { game } from './game.js';
import { stage } from './stage.js';
import { el, S, O, tween, pick, flash, sparkles } from './svg.js';
import { draggable } from './drag.js';
import { dropTarget } from './hotspots.js';
import { saveState } from './save.js';
import { sfx } from './sfx.js';
import { ITEMS } from '../data/items.js';
import { stopSpeech } from './speech.js';
import { rollyPaint } from './wardrobe.js';
import { rollyArt } from '../characters/biscuit.js';

// Items that ride in Rolly's side pocket (never take a slot) are marked pocket: true in items.js.
// The pocket is a little pouch shown under the wallet, top left, and holds up to 2 things (the Magic Wand and the
// Wishing Snow Globe). An item can have a `use` (set with setItemUse) that runs when it is
// tapped instead of Biscuit naming it, and a `drop(pt)` for being dragged out over the scene.
const uses = {}, drops = {};
export function setItemUse(id, fn) { uses[id] = fn; }
export function setItemDrop(id, fn) { drops[id] = fn; }
const POCKET = [[-454, -590], [-398, -590]];   // the pocket's two wells (stage 58,112 and 114,112)

const WX = 512, WY = 702;              // centre of the wagon bar on the stage
export const ROLLY_SIZE = 8;
const SLOTS = Array.from({ length: ROLLY_SIZE }, (_, i) => (i - (ROLLY_SIZE - 1) / 2) * 72);   // item slot centres
const ITEM_S = 0.52, ITEM_Y = -26;    // item art is a 100 x 100 box, shown 52 units square

// Rolly drawn as an item bar: a wagon bed seen from the side with three
// cream-coloured wells, so items sit against the wagon and not over the scene.
const WAGON = (p) => `${p.defs}
  <path d="M300-12q40-8 46-46" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
  <circle cx="347" cy="-62" r="10" fill="#f6c94a" stroke="${O}" stroke-width="4"/>
  ${[-220, 220].map((x) => `<circle cx="${x}" cy="40" r="21" fill="#fff3d6" stroke="${O}" stroke-width="5"/><circle cx="${x}" cy="40" r="7" fill="#f6c94a" stroke="${O}" stroke-width="3"/>`).join('')}
  <rect x="-304" y="-38" width="608" height="76" rx="20" fill="${p.f}" stroke="${O}" stroke-width="5"/>
  <path d="M-286-31h572" stroke="${p.m}" stroke-width="7" stroke-linecap="round"/>
  ${SLOTS.map((x) => `<rect x="${x - 33}" y="-27" width="66" height="58" rx="13" fill="#fff3d6" stroke="${O}" stroke-width="3.500"/>`).join('')}`;

const POUCH = `<path d="M-486-626h120v62q0 14-14 14h-92q-14 0-14-14z" fill="#3f7fc4" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M-486-626q60 16 120 0" fill="#5c9ad8" stroke="${O}" stroke-width="4"/>
  ${POCKET.map(([x, y]) => `<rect x="${x - 24}" y="${y - 22}" width="48" height="48" rx="11" fill="#fff3d6" stroke="${O}" stroke-width="3"/>`).join('')}`;

let wagon = null, wagonArt = null, itemLayer = null, pouch = null;

export function initInventory() {
  wagon = el('g', { id: 'wagon', transform: `translate(${WX},${WY})` }, stage.ui);
  pouch = S(POUCH, {}, wagon);
  wagonArt = S(WAGON(rollyPaint(game.state.rolly)), {}, wagon);
  itemLayer = el('g', {}, wagon);      // items sit in the wells, on top of the wagon
  renderInventory();
}

const pocketOf = () => game.state.pocket || (game.state.pocket = []);
export const hasItem = (id) => game.state.inv.includes(id) || pocketOf().includes(id);
/** The pocket item's node, e.g. to make the wand glow while it is switched on. */
export const pocketNode = (id) => itemLayer && itemLayer.querySelector(`[data-item="${id}"]`);

export function renderInventory() {
  itemLayer.textContent = '';
  const pocket = pocketOf();
  pouch.style.display = pocket.length ? '' : 'none';
  const all = [...game.state.inv.map((id, i) => [id, SLOTS[i % SLOTS.length], ITEM_S, ITEM_Y]),
    ...pocket.map((id, i) => [id, POCKET[i % 2][0], 0.42, POCKET[i % 2][1] - 21])];
  all.forEach(([id, cx, sc, iy]) => {
    const item = ITEMS[id];
    if (!item) return;
    const x0 = cx - 50 * sc, y0 = iy;
    const g = S(`${item.art}<rect width="100" height="100" fill="transparent" pointer-events="all"/>`, { class: 'hot', 'data-item': id }, itemLayer);
    const put = (dx, dy, s = sc) => g.setAttribute('transform', `translate(${x0 + dx},${y0 + dy}) scale(${s})`);
    put(0, 0);
    let dx = 0, dy = 0;
    draggable(g, {
      onTap() {
        sfx('pop');
        if (uses[id]) { if (!game.busy || id === 'magicWand') uses[id](game); return; }
        if (chest) { stopSpeech(); game.say(item.line); return; }
        if (!game.busy) game.run(() => game.say(item.line));
      },
      onStart() { sfx('pop'); },
      onMove(mx, my) { dx = mx; dy = my - 20; put(dx - 19, dy - 19, 1); },   // grows to full size while dragged
      onDrop(pt) {
        if (chest && !pocket.includes(id) && chest.take(id, pt)) return;
        if (drops[id] && !dropTarget(id, pt)) { put(0, 0); drops[id](pt); return; }
        const h = dropTarget(id, pt);
        if (h && !game.busy) {
          put(0, 0);
          game.run(() => h.accepts[id](game));
        } else {
          sfx('boing');
          tween(260, (t) => put(dx * (1 - t), dy * (1 - t)));
          if (!game.busy) game.run(() => game.say(pick(['biscuit_nothere_01', 'biscuit_nothere_02'])));
        }
      },
    });
  });
}

/** Give Biscuit an item: it flies from (x,y) into the wagon. */
export async function addItem(id, from = { x: 512, y: 300 }) {
  if (hasItem(id) || game.state.chest.includes(id)) return;
  (game.state.found || (game.state.found = {}))[id] = true;   // for the Journal
  if (ITEMS[id] && ITEMS[id].pocket) {                     // the side pocket never fills up
    const p = pocketOf(), x = WX + POCKET[p.length % 2][0] - 21, y = WY + POCKET[p.length % 2][1] - 21;
    const fly = S(ITEMS[id].art, {}, stage.fx);
    sfx('chime');
    sparkles(stage.fx, from.x, from.y, 8);
    await tween(700, (t) => fly.setAttribute('transform', `translate(${from.x - 50 + (x - from.x + 50) * t},${from.y - 50 + (y - from.y + 50) * t - Math.sin(t * Math.PI) * 120}) scale(${1.3 - 0.88 * t})`));
    fly.remove();
    p.push(id);
    saveState(game.state);
    renderInventory();
    sfx('rattle');
    return;
  }
  if (game.state.inv.length >= ROLLY_SIZE) {             // full wagon: Pip takes it home
    sfx('chime');
    sparkles(stage.fx, from.x, from.y, 8);
    game.state.chest.push(id);
    saveState(game.state);
    await game.say('pip_rolly_full');
    return;
  }
  const slot = game.state.inv.length;
  const tx = WX + SLOTS[slot % SLOTS.length] - 50 * ITEM_S, ty = WY + ITEM_Y;
  const fly = S(ITEMS[id].art, {}, stage.fx);
  sfx('chime');
  sparkles(stage.fx, from.x, from.y, 8);
  await tween(700, (t) => {
    const x = from.x - 50 + (tx - from.x + 50) * t, y = from.y - 50 + (ty - from.y + 50) * t - Math.sin(t * Math.PI) * 120;
    fly.setAttribute('transform', `translate(${x},${y}) scale(${1.3 - (1.3 - ITEM_S) * t})`);
  });
  fly.remove();
  game.state.inv.push(id);
  saveState(game.state);
  renderInventory();
  sfx('rattle');
  flash(wagonArt, 'shake', 400);
}

/** Redraw Rolly (the wagon bar and the little wagon behind Biscuit) after Inky paints it. */
export function repaintRolly() {
  const p = rollyPaint(game.state.rolly);
  if (wagonArt) wagonArt.innerHTML = WAGON(p);
  if (game.biscuit && game.biscuit.rolly) game.biscuit.rolly.innerHTML = rollyArt(p);
}

export function removeItem(id) {
  game.state.inv = game.state.inv.filter((k) => k !== id);
  game.state.pocket = pocketOf().filter((k) => k !== id);
  saveState(game.state);
  renderInventory();
}

/** The wagon bar rolls a little to the right and back, with a tiny bump. */
export function wiggleWagon(ms = 800) {
  if (!wagon) return Promise.resolve();
  return tween(ms, (t) => wagon.setAttribute('transform', `translate(${WX + Math.sin(t * Math.PI * 2) * 14},${WY - Math.abs(Math.sin(t * Math.PI * 4)) * 4})`), (t) => t);
}
export function showWagon(on) { if (wagon) wagon.style.display = on ? '' : 'none'; }

// =====================================================================
//  The Toy Chest at home: 24 slots. Drag things between the chest and Rolly.
// =====================================================================
export const CHEST_SIZE = 24;
let chest = null;   // while the chest is open: { take(id, pt) } for items dropped from Rolly
const CX = (i) => 222 + (i % 8) * 82, CY = (i) => 242 + Math.floor(i / 8) * 110;
/** Open the Toy Chest; resolves when it is closed. */
export function openToyChest() {
  return new Promise((done) => {
    const v = S(`<rect width="1024" height="768" fill="rgba(29,21,48,.55)" pointer-events="all"/>
      <rect x="150" y="132" width="724" height="424" rx="34" fill="#c8553d" stroke="${O}" stroke-width="7"/>
      <rect x="170" y="180" width="684" height="356" rx="20" fill="#fff3d6" stroke="${O}" stroke-width="4"/>
      <rect x="392" y="136" width="240" height="44" rx="12" fill="#ffd54a" stroke="${O}" stroke-width="4"/>
      <text x="512" y="168" text-anchor="middle" font-size="26" fill="${O}">TOY CHEST</text>
      <path d="M512 566v34" stroke="#fff3d6" stroke-width="10" stroke-linecap="round" opacity=".8"/><path d="M492 590l20 20 20-20" fill="none" stroke="#fff3d6" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>`, {}, stage.fx);
    const grid = el('g', {}, v);
    const draw = () => {
      grid.textContent = '';
      for (let i = 0; i < CHEST_SIZE; i++) S(`<rect x="${CX(i) - 36}" y="${CY(i) - 40}" width="72" height="80" rx="14" fill="#f7e4bf" stroke="${O}" stroke-width="2.500"/>`, { 'pointer-events': 'none' }, grid);
      game.state.chest.slice(0, CHEST_SIZE).forEach((id, i) => {
        const item = ITEMS[id];
        if (!item) return;
        const g = S(`${item.art}<rect width="100" height="100" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, grid);
        const x0 = CX(i) - 30, y0 = CY(i) - 30;
        const put = (dx, dy, sc = 0.6) => g.setAttribute('transform', `translate(${x0 + dx},${y0 + dy}) scale(${sc})`);
        put(0, 0);
        let dx = 0, dy = 0;
        draggable(g, {
          onTap() { sfx('pop'); stopSpeech(); game.say(item.line); },
          onStart() { sfx('pop'); },   // (no re-parenting: moving the node would drop the pointer capture)
          onMove(mx, my) { dx = mx; dy = my; put(dx - 20, dy - 20, 1); },
          onDrop(pt) {
            if (pt.y > 590 && game.state.inv.length < ROLLY_SIZE) {      // into Rolly
              game.state.chest = game.state.chest.filter((k) => k !== id);
              game.state.inv.push(id);
              saveState(game.state); sfx('rattle'); flash(wagonArt, 'shake', 400);
              renderInventory(); draw(); return;
            }
            sfx('boing');
            if (pt.y > 590) { stopSpeech(); game.say('biscuit_rolly_full'); }
            tween(260, (t) => put(dx * (1 - t), dy * (1 - t)));
          },
        });
      });
    };
    chest = {
      take(id, pt) {
        if (pt.y > 590 || pt.x < 150 || pt.x > 874 || pt.y < 132) return false;
        if (game.state.chest.length >= CHEST_SIZE) { sfx('boing'); stopSpeech(); game.say('biscuit_chest_no_room'); renderInventory(); return true; }
        game.state.inv = game.state.inv.filter((k) => k !== id);
        game.state.chest.push(id);
        saveState(game.state); sfx('click');
        renderInventory(); draw();
        return true;
      },
    };
    draw();
    // Rolly comes to the front so things can be dragged up into the chest
    stage.fx.appendChild(wagon);
    const close = S(`<circle cx="858" cy="148" r="34" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M845 135l26 26M871 135l-26 26" stroke="${O}" stroke-width="7" stroke-linecap="round"/>`, { class: 'hot' }, v);
    close.addEventListener('pointerdown', (e) => {
      e.preventDefault(); sfx('pop'); stopSpeech();
      chest = null; stage.ui.appendChild(wagon); v.remove(); renderInventory(); done();
    });
  });
}

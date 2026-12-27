// Lemonade Stand (math, money) — Mo and Jo's stand on Meadow Lane.
//   Tier 1: pay an exact price in pennies (to 10¢).
//   Tier 2: pay with the fewest coins: nickels and pennies, then dimes, then quarters (to 99¢).
//   Tier 3: add up an order of 2–3 items under $1, then pick the total.
// Tiers 1–2: tap coins in the tray to put them on the counter, tap a coin on the counter to
// take it back, then tap the tip jar to pay.
import { el, S, O, pick, randInt, shuffle, tween, flash, anim, sparkles } from '../engine/svg.js';
import { L, Wd, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { pic } from '../data/pictures.js';
import { MO, JO } from '../characters/fair.js';
import { COINS, coinArt, greedy, coinCount, priceTag, glow, choices, word } from './kit.js';

const MAT = (i) => [330 + (i % 7) * 66, 420 + Math.floor(i / 7) * 70];
const MENU = { lemonade: [20, 25, 30, 35], cookie: [10, 15, 20], apple: [5, 10, 15], popcorn: [15, 20, 25] };
let round = null, last = -1;

export default {
  id: 'lemonadeStand',
  rounds: 5,
  skill: 'math',
  intro: 'ls_intro',
  actors: [{ def: MO, x: 680, y: 330, scale: 0.6 }, { def: JO, x: 790, y: 330, scale: 0.6 }],

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 330h1024v438H0z" fill="#8fd16f"/>
      <g transform="translate(-140,0)"><path d="M740 330V120h260v210" fill="#fff6b0" stroke="${O}" stroke-width="5"/>
      <path d="M724 130l26-50h240l26 50z" fill="#ffd54a" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M776 80l-12 50h36l6-50zM856 80v50h36l-4-50zM932 80l14 50h36l-22-50z" fill="#fffaf0"/></g>
      <rect x="250" y="340" width="560" height="200" rx="18" fill="#f6e2c0" stroke="${O}" stroke-width="5"/>
      <path d="M250 372h560" stroke="#d9c08a" stroke-width="4"/>
      <rect x="160" y="560" width="680" height="170" rx="26" fill="#a8713f" stroke="${O}" stroke-width="5"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 10; k++) {
      if (tier === 1) r = { tier, kinds: [1], price: randInt([1, 3, 5][step - 1], [5, 8, 10][step - 1]) };
      else if (tier === 2) {
        // fewest coins: nickels and pennies, then dimes too (to 54¢), then quarters too (to 99¢)
        const kinds = [[1, 5], [1, 5, 10], [1, 5, 10, 25]][step - 1];
        const price = step === 1 ? 5 * randInt(2, 7) + randInt(0, 4) : step === 2 ? 5 * randInt(3, 10) + randInt(0, 4) : 5 * randInt(6, 19) + randInt(0, 4);
        r = { tier, kinds, price };
      }
      else {
        const n = step === 1 ? 2 : pick([2, 3]);
        const items = shuffle(Object.keys(MENU)).slice(0, n).map((name) => ({ name, price: pick(MENU[name]) }));
        const total = items.reduce((a, b) => a + b.price, 0);
        if (total >= 100) continue;
        const d = step === 3 ? 5 : 10;
        const opts = new Set([total]);
        for (const v of shuffle([total + d, total - d, total + 1, total - 1, total + 2 * d])) if (opts.size < 3 && v > 0 && v < 100) opts.add(v);
        r = { tier, items, price: total, opts: [...opts].sort((a, b) => a - b) };
      }
      if (r.price !== last) break;
    }
    last = r.price; r.tooMany = false;
    round = r;
    return r;
  },

  check(a) {
    if (round.tier === 3) return a === round.price;
    round.tooMany = a.total === round.price && a.count > coinCount(round.price, round.kinds);
    return a.total === round.price && !round.tooMany;
  },

  prompt(r) {
    const { tier, price } = round;
    if (tier === 3) return [L(r === 0 ? 'ls_q_order' : 'ls_q_order_short')];
    return [L('ls_costs'), Nm(price), L('ls_cents'), L(tier === 1 ? 'ls_q_pennies' : 'ls_q_fewest')];
  },

  hint(level) {
    const { tier, price, kinds, items } = round;
    if (level >= 3) return { segs: [L(tier === 3 ? 'ls_tap_glow' : 'ls_last')] };
    if (tier === 3) {
      if (level === 1) return { segs: [L('ls_order_hint')] };
      const segs = []; let sum = 0;
      items.forEach((it, i) => { sum += it.price; if (i) segs.push(L('ls_plus')); segs.push(Nm(it.price)); });
      return { segs: [...segs, L('ls_is'), Nm(sum), L('ls_cents')] };
    }
    if (round.tooMany) return { segs: [L('ls_fewer'), L('ls_swap')] };
    if (tier === 1) return { segs: level === 1 ? [L('ls_count_pennies')] : [L('mc_count_out'), Nm(price), L('mc_one_at')] };
    if (level === 1) return { segs: [L('mc_values')] };
    const segs = [L('ls_try_coins')];
    greedy(price, kinds).forEach(([v, n], i, all) => { if (i) segs.push(L('mc_and')); segs.push(Nm(n), Wd(n === 1 ? COINS[v].name : COINS[v].plural, i === all.length - 1 ? '.' : '')); });
    return { segs };
  },

  mount(layer, api) {
    const { tier, price, kinds } = round;
    if (tier === 3) return mountOrder(layer, api);
    S(`${pic('lemonade', 286, 160, 120)}${priceTag(500, 220, price, 1.2)}`, { 'pointer-events': 'none' }, layer);
    let mat = [], locked = false;
    const total = () => mat.reduce((a, c) => a + c.v, 0);
    const label = el('text', { x: 720, y: 400, 'text-anchor': 'middle', 'font-size': 44, fill: '#3a2412', 'pointer-events': 'none' }, layer);
    const matLayer = el('g', {}, layer);
    const refresh = () => {
      mat.forEach((c, i) => { const [x, y] = MAT(i); c.g.setAttribute('transform', `translate(${x},${y})`); });
      label.textContent = tier === 1 ? '' : `${total()}¢`;
    };
    const addCoin = (v, quiet) => {
      if (mat.length >= 14) { sfx('oops'); return; }
      const g = S(`${coinArt(v)}<circle r="32" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, matLayer);
      const c = { v, g };
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (locked) return; sfx('click'); mat = mat.filter((k) => k !== c); g.remove(); refresh(); });
      mat.push(c);
      if (!quiet) sfx('note', (mat.length - 1) % 8);
      refresh();
    };
    const xs = kinds.map((_, i) => 440 + (i - (kinds.length - 1) / 2) * 140);
    kinds.forEach((v, i) => {
      const g = S(`<g transform="translate(${xs[i] + 5},${635}) scale(1.25)">${coinArt(v)}</g><g transform="translate(${xs[i]},630) scale(1.25)">${coinArt(v)}</g>
        <text x="${xs[i]}" y="700" text-anchor="middle" font-size="20" fill="#fffaf0">${COINS[v].name}</text>
        <circle cx="${xs[i]}" cy="636" r="56" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault(); if (locked) return;
        anim(g, [{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }], { duration: 200 });
        addCoin(v);
      });
    });
    // the tip jar = pay
    const jar = S(`<path d="M690 560q-10-60 6-90h88q16 30 6 90q-50 14-100 0z" fill="#d6f1ff" fill-opacity=".85" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="690" y="460" width="100" height="16" rx="6" fill="#c98f5a" stroke="${O}" stroke-width="4"/>
      <text x="740" y="534" text-anchor="middle" font-size="30" fill="${O}">Pay</text>
      <circle cx="740" cy="520" r="66" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    jar.setAttribute('transform', 'translate(130,0)');
    jar.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sfx('ding');
      anim(jar, [0, -8, 8, -4, 0].map((a) => ({ transform: `translate(130px,0) rotate(${a}deg)` })), { duration: 400, origin: '50% 100%' });
      if (!mat.length || locked) return;
      api.answer({ total: total(), count: mat.length });
    });
    refresh();
    return {
      wrong() { flash(matLayer, 'shake', 400); },
      scaffold(level) {
        if (level >= 2 && tier === 1) label.textContent = `${mat.length}`;
        if (level >= 3) {
          locked = false; mat.forEach((c) => c.g.remove()); mat = []; refresh();
          greedy(price, kinds).forEach(([v, n]) => { for (let k = 0; k < n; k++) addCoin(v, true); });
          locked = true;
          if (!layer.querySelector('.hintglow')) glow(layer, 870, 520, 76);
        }
      },
      async celebrate() {
        locked = true;
        sparkles(stage.fx, 870, 500, 12, 120);
        sfx('rattle');
        await Promise.all(mat.map((c, i) => { const [x, y] = MAT(i); return tween(500, (t) => c.g.setAttribute('transform', `translate(${x + (870 - x) * t},${y + (500 - y) * t}) scale(${1 - 0.7 * t})`)); }));
      },
      nudge() { anim(jar, [{ transform: 'translate(130px,0) scale(1)' }, { transform: 'translate(130px,0) scale(1.1)' }, { transform: 'translate(130px,0) scale(1)' }], { duration: 500, origin: '50% 100%' }); },
    };
  },
};

function mountOrder(layer, api) {
  const { items, opts, price } = round;
  const w = 180, x0 = 530 - (items.length * w) / 2;
  items.forEach((it, i) => {
    const x = x0 + i * w + w / 2;
    S(`${pic(it.name, x - 50, 220, 100)}${priceTag(x + 6, 362, it.price, 0.72)}${i ? `<text x="${x - w / 2}" y="300" text-anchor="middle" font-size="54" fill="${O}">+</text>` : ''}`, { 'pointer-events': 'none' }, layer);
  });
  S(`<text x="232" y="300" text-anchor="middle" font-size="30" fill="${O}">Order:</text>`, { 'pointer-events': 'none' }, layer);
  return choices(layer, api, opts.map((v) => ({ value: v, art: (cx, cy) => word(cx, cy, `${v}¢`, 52) })), opts.indexOf(price), { y: 645, w: 170, h: 110 });
}

/** For tests: the current round. */
export const peek = () => round;

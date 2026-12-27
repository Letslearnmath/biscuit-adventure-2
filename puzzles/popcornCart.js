// Popcorn Cart (math, money) — Pepper the Porcupine's cart on Meadow Lane.
//   Tier 1: which pile of pennies is worth more?
//   Tier 2: count a handful of mixed coins (to 50¢, 75¢, then 99¢ with a quarter).
//   Tier 3: equal groups: 3 bags at 5¢ each; then 3¢ and 4¢ bags; then dimes and quarters to $1.
import { S, O, pick, randInt, shuffle } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { pic } from '../data/pictures.js';
import { PEPPER } from '../characters/fair.js';
import { coinArt, priceTag, choices, word } from './kit.js';

let round = null, last = '';

/** Three numbers around the answer, sorted. */
function near(total, d) {
  const opts = new Set([total]);
  for (const v of shuffle([total + d, total - d, total + 1, total - 1, total + 2 * d])) if (opts.size < 3 && v > 0) opts.add(v);
  return [...opts].sort((a, b) => a - b);
}
const pile = (n, cx, cy) => Array.from({ length: n }, (_, i) => `<g transform="translate(${cx + ((i % 4) - 1.5) * 40},${cy + 40 - Math.floor(i / 4) * 34})">${coinArt(1)}</g>`).join('');

export default {
  id: 'popcornCart',
  rounds: 5,
  skill: 'math',
  intro: 'pc_intro',
  actors: [{ def: PEPPER, x: 904, y: 486, scale: 0.7 }],

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 420h1024v348H0z" fill="#8fd16f"/>
      <rect x="170" y="140" width="660" height="400" rx="28" fill="#fff3d6" stroke="${O}" stroke-width="5"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${200 + i * 76} 140v-28" stroke="#e2473b" stroke-width="22"/>`).join('')}
      <path d="M160 118h680" stroke="${O}" stroke-width="5"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 10; k++) {
      if (tier === 1) {
        const a = randInt(2, 10), gap = [4, 2, 1][step - 1];
        const b = Math.max(1, Math.min(12, a + (Math.random() < 0.5 ? -1 : 1) * randInt(gap, gap + 2)));
        if (a === b) continue;
        r = { tier, piles: [a, b], right: a > b ? 0 : 1, key: `${a}-${b}` };
      } else if (tier === 2) {
        const kinds = [[10, 5, 1], [10, 5, 1], [25, 10, 5, 1]][step - 1];
        const coins = [];
        const n = randInt(4, step + 5);
        for (let i = 0; i < n; i++) coins.push(pick(kinds));
        if (step === 3 && !coins.includes(25)) coins[0] = 25;
        coins.sort((x, y) => y - x);
        const total = coins.reduce((x, y) => x + y, 0);
        if (total > [50, 75, 99][step - 1] || total < 15) continue;
        r = { tier, coins, total, opts: near(total, 5), key: coins.join() };
      } else {
        // equal bags: skip counting by 5s and 10s, then 3s and 4s, then quarters (4 bags at 25¢ is $1)
        const each = [[5, 10], [3, 4, 5], [10, 25]][step - 1], m = pick(each), n = randInt(m === 25 ? 2 : 3, m === 25 ? 4 : 5);
        r = { tier, m, n, total: m * n, opts: near(m * n, m), key: `${m}x${n}` };
      }
      if (r.key !== last) break;
    }
    last = r.key;
    round = r;
    return r;
  },

  check(a) { return round.tier === 1 ? a === round.right : a === round.total; },

  prompt(r) {
    const { tier, n, m } = round;
    if (tier === 1) return [L('pc_q_more')];
    if (tier === 2) return [L('pc_q_count')];
    return [Nm(n), L('pc_bags_at'), Nm(m), L('pc_each')];
  },

  hint(level) {
    const { tier } = round;
    if (level >= 3) return { segs: [L(tier === 1 ? 'pc_count_each' : 'ls_tap_glow')] };
    if (tier === 1) {
      const [a, b] = round.piles;
      if (level === 1) return { segs: [L('pc_count_each')] };
      return { segs: [Nm(Math.max(a, b)), L('pc_more_than'), Nm(Math.min(a, b), '.')] };
    }
    if (tier === 2) {
      if (level === 1) return { segs: [L('pc_big_first')] };
      let sum = 0;
      return { segs: [...round.coins.map((c) => Nm((sum += c))), L('pc_altogether')] };
    }
    if (level === 1) return { segs: [L('pc_count_by'), Nm(round.m, '.')] };
    return { segs: [...Array.from({ length: round.n }, (_, i) => Nm(round.m * (i + 1))), L('pc_altogether')] };
  },

  mount(layer, api) {
    const { tier } = round;
    if (tier === 1) {
      return choices(layer, api, round.piles.map((n, i) => ({ value: i, art: (cx, cy) => pile(n, cx, cy - 20) })), round.right, { y: 360, w: 280, h: 300, gap: 40 });
    }
    if (tier === 2) {
      const { coins } = round;
      const w = Math.min(90, 600 / coins.length);
      S(coins.map((c, i) => `<g transform="translate(${500 - ((coins.length - 1) * w) / 2 + i * w},330) scale(1.3)">${coinArt(c)}</g>`).join(''), { 'pointer-events': 'none' }, layer);
    } else {
      const { n, m } = round;
      const w = 130, x0 = 500 - ((n - 1) * w) / 2;
      S(Array.from({ length: n }, (_, i) => `${pic('popcorn', x0 + i * w - 50, 220, 100)}${priceTag(x0 + i * w + 6, 380, m, 0.6)}`).join(''), { 'pointer-events': 'none' }, layer);
    }
    return choices(layer, api, round.opts.map((v) => ({ value: v, art: (cx, cy) => word(cx, cy, `${v}¢`, 52) })), round.opts.indexOf(round.total), { y: 645, w: 170, h: 110 });
  },
};

/** For tests: the current round. */
export const peek = () => round;

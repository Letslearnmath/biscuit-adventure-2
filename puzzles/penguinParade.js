// Penguin Parade (math, number order) — Wendell's friends at Penguin Cove line up.
//   Tier 1: tap the penguins in order, 1 to 5 / 7 / 10; each one waddles into the parade.
//   Tier 2 (1st grade): a line of five numbers with one missing (also "what comes after /
//           before"): within 20, then to 100, then counting by tens to 120.
//   Tier 3 (2nd grade): order four numbers or choose <, > or = between two penguins: to 100,
//           then three-digit numbers to 1000; then skip counting by 5s, 10s and 100s.
import { el, S, O, pick, randInt, shuffle, flash, anim, sparkles, tween } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { WENDELL } from '../characters/zoo.js';
import { glow, choices, READ_FONT } from './kit.js';

const LINE_Y = 300;
let round = null, lastKey = '';

/** A little penguin holding a number sign; (0,0) = feet. */
const penguin = (n, c = '#fffaf0') => `<path d="M-14 0h-10l6-6zM14 0h10l-6-6z" fill="#f6a52c" stroke="${O}" stroke-width="2.500"/>
  <path d="M0-92q34 4 34 52q0 36-34 40q-34-4-34-40q0-48 34-52z" fill="#3a3f4b" stroke="${O}" stroke-width="3.500"/>
  <path d="M0-66q20 4 20 30q0 30-20 32q-20-2-20-32q0-26 20-30z" fill="#fff"/>
  <circle cx="-9" cy="-72" r="3.500" fill="#fff"/><circle cx="9" cy="-72" r="3.500" fill="#fff"/><circle cx="-9" cy="-72" r="1.800" fill="#222"/><circle cx="9" cy="-72" r="1.800" fill="#222"/>
  <path d="M-6-64h12l-6 7z" fill="#f6a52c"/>
  <rect x="-30" y="-46" width="60" height="40" rx="9" fill="${c}" stroke="${O}" stroke-width="3"/>
  <text y="-16" text-anchor="middle" font-size="${String(n).length > 2 ? 22 : 28}" fill="#3a2412" style="font-family:${READ_FONT}">${n}</text>`;

export default {
  id: 'penguinParade',
  rounds: 5,
  skill: 'math',
  intro: 'pp_intro',
  actors: [{ def: WENDELL, x: 900, y: 640, scale: 0.8 }],

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 240h1024v80H0z" fill="#7cc8f2"/><path d="M40 270q20-6 40 0M300 262q20-6 40 0M700 274q20-6 40 0" stroke="#d6f1ff" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M-10 330q120-30 260-10t300-10 300 10 184-10v468H-10z" fill="#eef7ff" stroke="${O}" stroke-width="4"/>
      <path d="M60 520q60-10 120 0M640 600q60-10 120 0M340 690q60-10 120 0" stroke="#cfe3f5" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M120 ${LINE_Y + 10}h784" stroke="#e2473b" stroke-width="6" stroke-dasharray="18 12"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      if (tier === 1) {
        const n = [5, 7, 10][step - 1];
        r = { tier, kind: 'line', nums: Array.from({ length: n }, (_, i) => i + 1) };
        r.order = r.nums.slice();
      } else if (tier === 2 || (tier === 3 && step === 3 && Math.random() < 0.6)) {
        // a line of five with one missing: by ones to 20 / to 100, by tens to 120, or (tier 3) by 5s, 10s, 100s
        let d = 1, start;
        if (tier === 2) {
          if (step === 1) start = randInt(1, 15);
          else if (step === 2) start = randInt(20, 95);
          else { d = 10; start = randInt(1, 79); }
        } else {
          d = pick([5, 10, 100]);
          start = d === 5 ? 5 * randInt(1, 30) : d === 10 ? randInt(12, 590) : randInt(1, 5) * 100 + randInt(0, 9) * 10;
        }
        const gap = randInt(0, 4);
        const nums = Array.from({ length: 5 }, (_, i) => start + i * d), ans = nums[gap];
        const opts = new Set([ans]);
        const lures = d === 1 ? [ans + 1, ans - 1, ans + 2, ans + 10, ans - 2] : [ans + 1, ans - 1, ans + d, ans - d, ans + (d === 100 ? 10 : d === 10 ? 1 : 10)];
        for (const v of shuffle(lures)) if (opts.size < 3 && v >= 0 && !nums.includes(v)) opts.add(v);
        for (const v of [ans + 3, ans - 3, ans + 4]) if (opts.size < 3 && v >= 0) opts.add(v);
        r = { tier, kind: 'missing', d, nums, gap, ans, opts: [...opts].sort((a, b) => a - b) };
      } else if (step > 1 && Math.random() < 0.5) {
        const lo = step === 1 ? 10 : 100, hi = step === 1 ? 99 : 999;
        const set = new Set();
        const h = randInt(1, 8) * 100;
        while (set.size < 4) set.add(step === 1 || Math.random() < 0.5 ? randInt(lo, hi) : h + randInt(0, 99));   // some share their hundreds
        r = { tier, kind: 'order', nums: shuffle([...set]) };
        r.order = [...set].sort((a, b) => a - b);
      } else if (step > 1) {
        const a = randInt(100, 999), k = Math.random();
        const b = k < 0.12 ? a : k < 0.4 ? (a % 100) + 100 * randInt(1, 9) : k < 0.7 ? a - (a % 100) + randInt(0, 99) : a - (a % 10) + randInt(0, 9);
        r = { tier, kind: 'compare', a, b, ans: a > b ? '>' : a < b ? '<' : '=' };
      } else {
        const a = randInt(10, 99);
        const b = Math.random() < 0.15 ? a : Math.random() < 0.5 ? 10 * randInt(1, 9) + (a % 10) : (Math.floor(a / 10) * 10 + randInt(0, 9)) || 11;
        r = { tier, kind: 'compare', a, b, ans: a > b ? '>' : a < b ? '<' : '=' };
      }
      r.key = JSON.stringify(r.nums || [r.a, r.b]);
      if (r.key !== lastKey) break;
    }
    lastKey = r.key; r.next = 0;
    if (r.kind === 'line') r.nums = shuffle(r.nums);
    round = r;
    return r;
  },

  check(a) {
    const r = round;
    if (r.kind === 'line' || r.kind === 'order') {
      if (a !== r.order[r.next]) return false;
      r.next++;
      return r.next >= r.order.length ? true : 'more';
    }
    return a === r.ans;
  },

  prompt(i) {
    const r = round;
    if (r.kind === 'line') return [L(i === 0 ? 'pp_q_line' : 'pp_q_line_short'), Nm(r.order.length, '.')];
    if (r.kind === 'order') return [L('pp_q_order')];
    if (r.kind === 'compare') return [L('pp_q_compare')];
    if (r.d > 1) return [L(`pp_q_by${r.d}`)];
    if (r.gap === 4) return [L('pp_q_after'), Nm(r.nums[3], '?')];
    if (r.gap === 0) return [L('pp_q_before'), Nm(r.nums[1], '?')];
    return [L('pp_q_missing')];
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('pp_last')] };
    if (r.kind === 'line') return { segs: level === 1 ? [L('pp_next')] : [L('pp_next'), Nm(r.order[r.next], '!')] };
    const big = Math.max(...(r.nums || [r.a, r.b])) > 99;
    if (r.kind === 'order') return { segs: level === 1 ? [L(big ? 'pp_hundreds_first' : 'pp_tens_first')] : [L('pp_smallest')] };
    if (r.kind === 'compare') {
      if (level === 1) return { segs: [L(big ? 'pp_hundreds_first' : 'pp_tens_first'), L('pp_mouth')] };
      if (big) return { segs: [L(r.a === r.b ? 'pp_same' : r.a > r.b ? 'pp_left_bigger' : 'pp_right_bigger')] };
      if (r.a === r.b) return { segs: [L('pp_same')] };
      return { segs: [Nm(r.a), L(r.a > r.b ? 'pp_bigger' : 'pp_smaller'), Nm(r.b, '.')] };
    }
    if (r.d > 1) return { segs: [L(`pp_by${r.d}`)] };
    if (level === 1) return { segs: [L('pp_count_up')] };
    if (r.gap === 0) return { segs: [L('pp_before_is'), Nm(r.nums[1]), L('pp_is'), Nm(r.ans, '.')] };
    return { segs: [L('pp_after_is'), Nm(r.nums[r.gap - 1]), L('pp_is'), Nm(r.ans, '.')] };
  },

  mount(layer, api) {
    const r = round;
    if (r.kind === 'missing') return mountMissing(layer, api);
    if (r.kind === 'compare') return mountCompare(layer, api);
    // line / order: scattered penguins that waddle into the parade line
    const n = r.nums.length;
    // ordering a few big numbers: bigger penguins in one row, so the numbers are easy to read
    const big = r.kind === 'order' && n <= 5, k = big ? 1.4 : 1;
    const slotX = (i) => 512 + (i - (r.order.length - 1) / 2) * (big ? 150 : Math.min(88, 760 / r.order.length));
    const spots = big ? shuffle(Array.from({ length: n }, (_, i) => [512 + (i - (n - 1) / 2) * 180, 560]))
      : shuffle(Array.from({ length: 10 }, (_, i) => [150 + (i % 5) * 150 + (Math.floor(i / 5) % 2) * 50, 480 + Math.floor(i / 5) * 140]));
    let off = {}, allowOnly = null, lastTap = null, busy = false;
    const pens = r.nums.map((v, i) => {
      const g = S(`<g transform="scale(${k})">${penguin(v)}<rect x="-40" y="-100" width="80" height="110" fill="transparent" pointer-events="all"/></g>`, { class: 'hot' }, layer);
      g.at = spots[i]; g.v = v;
      g.setAttribute('transform', `translate(${g.at[0]},${g.at[1]})`);
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (off[v] || busy || (allowOnly !== null && allowOnly !== v)) return;
        lastTap = g;
        api.answer(v);
      });
      return g;
    });
    const waddle = (g, i) => {
      off[g.v] = true; g.classList.remove('dim');
      const [x0, y0] = g.at, x1 = slotX(i), y1 = LINE_Y;
      g.at = [x1, y1];
      return tween(520, (t) => g.setAttribute('transform', `translate(${x0 + (x1 - x0) * t},${y0 + (y1 - y0) * t - Math.abs(Math.sin(t * Math.PI * 3)) * 18}) rotate(${Math.sin(t * Math.PI * 6) * 8})`));
    };
    const nextPen = () => pens.find((p) => p.v === r.order[r.next]);
    return {
      async step() { busy = true; allowOnly = null; layer.querySelectorAll('.hintglow').forEach((x) => x.remove()); pens.forEach((p) => p.classList.remove('dim')); await waddle(lastTap, r.next - 1); busy = false; },
      wrong() { if (lastTap) flash(lastTap, 'shake', 400); },
      scaffold(level) {
        layer.querySelectorAll('.hintglow').forEach((x) => x.remove());
        const p = nextPen();
        if (!p) return;
        if (level >= 2) glow(layer, p.at[0], p.at[1] - 46, 56, pens[0]);
        if (level >= 3) { allowOnly = p.v; pens.forEach((q) => { if (!off[q.v]) q.classList.toggle('dim', q !== p); }); }
      },
      async celebrate() {
        layer.querySelectorAll('.hintglow').forEach((x) => x.remove());
        pens.forEach((p) => p.classList.remove('dim'));
        await waddle(lastTap, r.order.length - 1);
        sparkles(stage.fx, 512, LINE_Y - 50, 14, 300);
        await Promise.all(pens.map((p, i) => anim(p, [{ transform: `translate(${p.at[0]}px,${p.at[1]}px)` }, { transform: `translate(${p.at[0]}px,${p.at[1] - 26}px)` }, { transform: `translate(${p.at[0]}px,${p.at[1]}px)` }], { duration: 400, delay: i * 70, origin: '0 0' })));
      },
      nudge() { const p = nextPen() || pens[0]; anim(p, [{ transform: `translate(${p.at[0]}px,${p.at[1]}px) scale(1)` }, { transform: `translate(${p.at[0]}px,${p.at[1]}px) scale(1.12)` }, { transform: `translate(${p.at[0]}px,${p.at[1]}px) scale(1)` }], { duration: 500, origin: '0 0' }); },
    };
  },
};

function mountMissing(layer, api) {
  const r = round;
  const xs = r.nums.map((_, i) => 512 + (i - 2) * 140);
  const hole = el('g', {}, layer);
  r.nums.forEach((v, i) => S(`<g transform="translate(${xs[i]},${LINE_Y + 80}) scale(1.3)">${penguin(i === r.gap ? '?' : v, i === r.gap ? '#ffe066' : '#fffaf0')}</g>`, { 'pointer-events': 'none' }, i === r.gap ? hole : layer));
  const view = choices(layer, api, r.opts.map((v) => ({ value: v, art: (cx, cy) => `<text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="58" fill="#3a2412" style="font-family:${READ_FONT}">${v}</text>` })), r.opts.indexOf(r.ans), { y: 580, w: 150, h: 110 });
  const done = view.celebrate;
  view.celebrate = async () => {
    hole.innerHTML = `<g transform="translate(${xs[r.gap]},${LINE_Y + 80}) scale(1.3)">${penguin(r.ans)}</g>`;
    await done();
  };
  return view;
}

function mountCompare(layer, api) {
  const r = round;
  S(`<g transform="translate(300,${LINE_Y + 120}) scale(1.6)">${penguin(r.a)}</g><g transform="translate(724,${LINE_Y + 120}) scale(1.6)">${penguin(r.b)}</g>
    <rect x="452" y="${LINE_Y - 20}" width="120" height="110" rx="20" fill="#fffaf0" stroke="${O}" stroke-width="4" stroke-dasharray="10 8"/>`, { 'pointer-events': 'none' }, layer);
  const mark = el('text', { x: 512, y: LINE_Y + 62, 'text-anchor': 'middle', 'font-size': 80, fill: '#3a2412', 'pointer-events': 'none', style: `font-family:${READ_FONT}` }, layer);
  const signs = ['<', '=', '>'];
  const view = choices(layer, api, signs.map((s) => ({ value: s, art: (cx, cy) => `<text x="${cx}" y="${cy + 26}" text-anchor="middle" font-size="76" fill="#3a2412" style="font-family:${READ_FONT}">${s === '<' ? '&lt;' : s === '>' ? '&gt;' : '='}</text>` })), signs.indexOf(r.ans), { y: 610, w: 140, h: 110 });
  const done = view.celebrate;
  view.celebrate = async () => { mark.textContent = r.ans; sfx('ding'); await done(); };
  return view;
}

/** For tests: the current round. */
export const peek = () => round;

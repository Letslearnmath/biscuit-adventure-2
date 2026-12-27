// Roller Coaster Hops (math, number line) — the roller coaster on Ride Hill.
// The coaster car sits on a stop of a number-line track. Biscuit says how far it goes,
// and the child taps the stop where it will land. Then the car hops there, stop by stop.
//   Tier 1: 0–10, count on 1–3 hops.
//   Tier 2 (1st grade): 0–20 forward or back 2–5, then 4–9 (crossing ten); then ten more /
//           ten less on a line that counts by tens from any number (7, 17, 27 ... 107).
//   Tier 3 (2nd grade): jumps of 1–6 tens from 0, then from any number (23 + 40); then jumps
//           of hundreds (200 + 500).
import { el, S, O, pick, randInt, flash, anim, sparkles, tween, wait } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { glow, READ_FONT } from './kit.js';

const LINE_Y = 520, X0 = 92, X1 = 932;
let round = null, lastKey = '';

function make(tier, step) {
  if (tier === 1) {
    const n = randInt(1, step === 1 ? 2 : 3), start = randInt(0, 10 - n);
    return { tier, start, n, dir: 1, end: start + n, lo: 0, max: 10, by: 1 };
  }
  const dir = tier === 2 && step === 1 && Math.random() < 0.4 ? 1 : pick([1, -1]);
  if (tier === 2 && step < 3) {
    const n = step === 1 ? randInt(2, 5) : randInt(4, 9);
    const start = dir > 0 ? randInt(step === 1 ? 0 : 3, 20 - n) : randInt(n, 20);
    return { tier, start, n, dir, end: start + dir * n, lo: 0, max: 20, by: 1 };
  }
  // jumps of ten or a hundred along a line that need not start at 0 (7, 17, 27 ... 107)
  const by = tier === 3 && step === 3 ? 100 : 10;
  const lo = by === 10 ? (tier === 3 && step === 1 ? 0 : randInt(1, 9)) : pick([0, 0, 20, 50]);
  const gaps = by === 10 ? 10 : 9;
  const n = randInt(tier === 2 || step === 1 ? 1 : 2, tier === 2 ? 4 : 6);
  const k0 = dir > 0 ? randInt(0, gaps - n) : randInt(n, gaps);
  const start = lo + k0 * by;
  return { tier, start, n, dir, end: start + dir * n * by, lo, max: gaps * by, by };
}

// The scenery track behind the number line (the same curve as the path in background()):
// its height at x, so the support posts reach up to it.
const TRACK = [[[0, 360], [120, 210], [250, 300]], [[250, 300], [380, 390], [500, 210]], [[500, 210], [620, 30], [750, 310]], [[750, 310], [880, 590], [1024, 260]]];
function trackY(x) {
  for (const [a, c, b] of TRACK) {
    if (x < a[0] || x > b[0]) continue;
    let lo = 0, hi = 1;
    for (let k = 0; k < 30; k++) { const t = (lo + hi) / 2, px = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0]; if (px < x) lo = t; else hi = t; }
    const t = lo; return (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1];
  }
  return 400;
}

export default {
  id: 'rollerCoasterHops',
  rounds: 5,
  skill: 'math',
  intro: 'rh_intro',

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M-10 420q140-200 260-120t240-160 260 140 290-60v548H-10z" fill="#bfe8a8"/>
      ${[60, 190, 330, 470, 610, 760, 900].map((x) => `<path d="M${x} ${(trackY(x) + 6).toFixed(0)}V580" stroke="#a8713f" stroke-width="8"/>`).join('')}
      <path d="M0 360q120-150 250-60t250-90 250 100 274-50" fill="none" stroke="#e2473b" stroke-width="12" stroke-linecap="round"/>
      <path d="M0 360q120-150 250-60t250-90 250 100 274-50" fill="none" stroke="${O}" stroke-width="3" stroke-dasharray="4 18"/>
      <path d="M0 580h1024v188H0z" fill="#8fd16f"/>
      <rect x="40" y="${LINE_Y - 14}" width="944" height="28" rx="12" fill="#c98f5a" stroke="${O}" stroke-width="5"/>
      <path d="M48 ${LINE_Y}h928" stroke="#7a4a2a" stroke-width="3" stroke-dasharray="10 10"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) { r = make(tier, step); if (`${r.start}${r.dir}${r.n}` !== lastKey) break; }
    lastKey = `${r.start}${r.dir}${r.n}`;
    round = r;
    return r;
  },

  check(a) { return a === round.end; },

  prompt() {
    const { tier, start, n, dir, by } = round;
    if (tier === 1) return [L('rh_on'), Nm(start, '.'), L('rh_hops'), Nm(n), L('rh_more')];
    if (by === 1) return [L('rh_on'), Nm(start, '.'), L(dir > 0 ? 'rh_forward' : 'rh_back'), Nm(n, '.'), L('rh_where')];
    return [L('rh_on'), Nm(start, '.'), L(dir > 0 ? 'rh_tens_fwd' : 'rh_tens_back'), Nm(n), L(by === 100 ? (n === 1 ? 'rh_one_hundred' : 'rh_hundreds') : (n === 1 ? 'rh_one_ten' : 'rh_tens'))];
  },

  hint(level) {
    const { tier, start, n, dir, by } = round;
    if (level >= 3) return { segs: [L('rh_last')] };
    const first = L(by === 10 ? 'rh_count_tens' : by === 100 ? 'rh_count_hundreds' : dir < 0 ? 'rh_count_back' : 'rh_count_hops');
    if (level === 1) return { segs: [first] };
    // count the hops aloud, ending on the answer
    return { segs: [Nm(start, '.'), ...Array.from({ length: n }, (_, i) => Nm(start + dir * by * (i + 1), i === n - 1 ? '!' : ','))] };
  },

  mount(layer, api) {
    const { start, end, lo, max, by, n, dir } = round;
    const count = max / by;                       // number of gaps
    const gap = (X1 - X0) / count;
    const xOf = (v) => X0 + ((v - lo) / by) * gap;
    const tapW = Math.min(80, gap);
    const off = {};
    let lastTap = null;
    const stops = {};
    for (let v = lo; v <= lo + max; v += by) {
      const x = xOf(v), big = by > 1 || v % 5 === 0;
      const fs = max === 20 ? 26 : v > 99 ? 27 : 34;
      const g = S(`<circle cx="${x}" cy="${LINE_Y}" r="${big ? 13 : 10}" fill="#fffaf0" stroke="${O}" stroke-width="4"/>
        <rect x="${x - tapW / 2 + 3}" y="${LINE_Y + 26}" width="${tapW - 6}" height="${fs + 20}" rx="10" fill="#fffaf0" stroke="${O}" stroke-width="3"/>
        <text x="${x}" y="${LINE_Y + 36 + fs * 0.8}" text-anchor="middle" font-size="${fs}" fill="#3a2412" style="font-family:${READ_FONT}">${v}</text>
        <rect x="${x - tapW / 2}" y="${LINE_Y - 40}" width="${tapW}" height="${fs + 110}" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (off[v] || busy) return; lastTap = v; sfx('pop'); api.answer(v); });
      stops[v] = g;
    }
    // little flag over the start stop
    S(`<path d="M${xOf(start)} ${LINE_Y - 20}v-150" stroke="${O}" stroke-width="4"/><path d="M${xOf(start)} ${LINE_Y - 170}l46 16-46 16z" fill="#ffd54a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`, { 'pointer-events': 'none' }, layer);
    // the coaster car (Biscuit's helper rides along in spirit: a bright red car with Rolly-style wheels)
    const car = el('g', { 'pointer-events': 'none' }, layer);
    car.innerHTML = `<path d="M-46-12q0-38 26-38h56q14 0 14 14v24z" fill="#e2473b" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M-30-40h48" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/>
      <rect x="-52" y="-16" width="104" height="16" rx="6" fill="#ffd54a" stroke="${O}" stroke-width="4"/>
      <circle cx="-28" cy="4" r="11" fill="#5a6478" stroke="${O}" stroke-width="3.500"/><circle cx="28" cy="4" r="11" fill="#5a6478" stroke="${O}" stroke-width="3.500"/>`;
    const place = (x, lift = 0) => car.setAttribute('transform', `translate(${x},${LINE_Y - 18 - lift})${dir < 0 ? ' scale(-1,1)' : ''}`);
    place(xOf(start));
    let busy = false;
    const arcs = el('g', { 'pointer-events': 'none' }, layer);
    return {
      wrong() {
        if (lastTap !== null) flash(stops[lastTap], 'shake', 400);
        sfx('boing');
      },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) {
          glow(layer, xOf(end), LINE_Y + 30, 46, stops[0]);
          // dotted hop arcs show the way
          for (let i = 0; i < n; i++) {
            const a = xOf(start + dir * by * i), b = xOf(start + dir * by * (i + 1));
            el('path', { d: `M${a} ${LINE_Y - 24}Q${(a + b) / 2} ${LINE_Y - 24 - Math.max(40, Math.abs(b - a) * 0.6)} ${b} ${LINE_Y - 24}`, fill: 'none', stroke: '#e2473b', 'stroke-width': 4, 'stroke-dasharray': '8 8' }, arcs);
          }
        }
        if (level >= 3) Object.entries(stops).forEach(([v, g]) => { if (+v !== end) { g.classList.add('dim'); off[v] = true; } });
      },
      async celebrate() {
        busy = true;
        for (let i = 0; i < n; i++) {
          const a = xOf(start + dir * by * i), b = xOf(start + dir * by * (i + 1));
          sfx('note', i % 8);
          await tween(300, (t) => place(a + (b - a) * t, Math.sin(Math.PI * t) * Math.max(36, Math.abs(b - a) * 0.5)));
        }
        sfx('ding');
        sparkles(stage.fx, xOf(end), LINE_Y - 40, 12, 90);
        await anim(stops[end], [{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 450, origin: '50% 50%' });
        await wait(200);
      },
      nudge() { anim(car, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 500 }); },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

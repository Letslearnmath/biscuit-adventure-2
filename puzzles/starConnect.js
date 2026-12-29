// Star Connect (math: skip counting) — Mama Zib's star chart on the Crystal Caves wall.
// Numbered stars are scattered over the chart. Tap them in counting order and a line joins
// them; the last star finishes a picture (a rocket, a cat, a fish...). A couple of extra stars
// with numbers that don't belong are mixed in from Tier 2.
//   Tier 1 (K): by ones to 20 (8 stars). Step 1 from 1 to 8; step 2 starting at 2 to 5; step 3
//           teen numbers (11 to 20).
//   Tier 2 (1st grade): step 1 by 2s; step 2 by 5s; step 3 by 10s (from 10, or from any number).
//   Tier 3 (2nd grade): step 1 by 10s from any number (27, 37, 47...); step 2 by 100s from a
//           round hundred or from any number (140, 240...); step 3 by 10s or 100s from any
//           three-digit number (352, 452...).
// Biscuit says the numbers (stitched clips); Mama Zib says only whole lines.
import { S, el, O, randInt, shuffle, pick, sparkles, anim, flash, tween } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { MAMA_ZIB, STAR } from '../characters/moon.js';
import { READ_FONT, moonBackdrop, Nbig, glow } from './kit.js';

let round = null, lastKey = '';
/** Lines with number or word clips are said by Biscuit (decided 12/18). */
const B = (segs) => ({ segs: [], after: (say) => say(segs, 'biscuit') });

// Pictures, as points in a 0..1 box (joined in order; the last joins back to the first if closed).
const SHAPES = {
  rocket: { pts: [[0.5, 0], [0.68, 0.3], [0.68, 0.7], [0.88, 0.95], [0.5, 0.82], [0.12, 0.95], [0.32, 0.7], [0.32, 0.3]], closed: true },
  cat: { pts: [[0.12, 0.05], [0.35, 0.3], [0.65, 0.3], [0.88, 0.05], [0.95, 0.55], [0.75, 0.95], [0.25, 0.95], [0.05, 0.55]], closed: true },
  fish: { pts: [[0, 0.5], [0.25, 0.15], [0.6, 0.1], [0.82, 0.4], [1, 0.1], [1, 0.9], [0.82, 0.6], [0.6, 0.9], [0.25, 0.85]], closed: true },
  house: { pts: [[0.15, 1], [0.15, 0.45], [0.5, 0.05], [0.85, 0.45], [0.85, 1], [0.6, 1], [0.6, 0.7], [0.4, 0.7]], closed: false },
  kite: { pts: [[0.5, 0], [0.85, 0.35], [0.5, 0.75], [0.15, 0.35], [0.5, 0], [0.5, 0.75], [0.62, 0.88], [0.5, 1]], closed: false },
  moon: { pts: [[0.55, 0], [0.2, 0.12], [0.02, 0.5], [0.2, 0.88], [0.55, 1], [0.38, 0.75], [0.32, 0.5], [0.38, 0.25]], closed: true },
  star: { pts: Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.22 : 0.5; return [0.5 + r * Math.cos(a), 0.52 + r * Math.sin(a)]; }), closed: true },
  heart: { pts: [[0.5, 0.25], [0.7, 0.02], [0.95, 0.12], [0.98, 0.42], [0.5, 1], [0.02, 0.42], [0.05, 0.12], [0.3, 0.02]], closed: true },
};
const BOX = { x: 180, y: 150, w: 640, h: 370 };

function make(tier, step) {
  let by = 1, start, n = 8, extras = 0, back = false;
  if (tier === 1) {
    start = step === 1 ? 1 : step === 2 ? randInt(2, 5) : randInt(11, 13);
  } else if (tier === 2) {
    extras = 2;
    by = [2, 5, 10][step - 1];
    start = by === 2 ? pick([2, 4, 6, 1, 3]) : by === 5 ? pick([5, 10, 15]) : (Math.random() < 0.5 ? 10 : randInt(1, 9));
  } else {
    extras = 2;
    if (step === 1) { by = 10; start = randInt(11, 39); }
    else if (step === 2) { by = 100; start = Math.random() < 0.3 ? 100 : randInt(1, 2) * 100 + randInt(1, 9) * 10; }
    else { by = pick([10, 100]); start = by === 10 ? randInt(101, 829) : randInt(101, 199); }
  }
  // Kindergarten pictures have 8 stars (so the teens stop at 20), and so do counts by hundreds
  // (so they stay under 1000, the biggest number clip); the rest have 8 to 10
  const shapes = Object.keys(SHAPES).filter((k) => (tier === 1 || by === 100 ? SHAPES[k].pts.length === 8 : SHAPES[k].pts.length >= n));
  const shape = pick(shapes);
  const pts = SHAPES[shape].pts;
  n = pts.length;
  const order = Array.from({ length: n }, (_, i) => start + i * by);
  // numbers that don't belong: one off by one, one off by a different step
  const lures = new Set();
  for (const v of shuffle([order[2] + 1, order[4] - 1, order[3] + (by === 1 ? 10 : by === 10 ? 1 : 10), order[1] + 1])) if (lures.size < extras && !order.includes(v) && v > 0) lures.add(v);
  return { by, back, order, shape, pts, closed: SHAPES[shape].closed, lures: [...lures], next: 0, key: `${shape}${start}${by}` };
}

export default {
  id: 'starConnect',
  rounds: 5,
  skill: 'math',
  speaker: 'mamaZib',
  intro: 'stc_intro',
  actors: [{ def: MAMA_ZIB, x: 944, y: 628, scale: 0.46 }],

  background() {
    return `${moonBackdrop(640, false)}
      <!-- the cave wall and its star chart -->
      <path d="M0 0h1024v640H0z" fill="#2a2150" opacity=".6"/>
      <rect x="140" y="110" width="720" height="490" rx="30" fill="#1b1640" stroke="${O}" stroke-width="7"/>
      <rect x="152" y="122" width="696" height="466" rx="24" fill="none" stroke="#6e5fc8" stroke-width="3"/>
      ${[[40, 120, '#b5a6ff'], [70, 380, '#7fe0d8'], [960, 160, '#ffb3e0'], [900, 470, '#b5a6ff']].map(([x, y, c]) => `<path d="M${x} ${y}l16-36 16 36-16 44z" fill="${c}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`).join('')}`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) { r = make(tier, step); if (r.key !== lastKey) break; }
    lastKey = r.key; r.tier = tier; r.step = step;
    round = r;
    return r;
  },

  check(a) {
    const r = round;
    if (a !== r.order[r.next]) return false;
    r.next++;
    return r.next >= r.order.length ? true : 'more';
  },

  prompt(ri) {
    const r = round;
    const id = r.by === 1 ? 'stc_q_by1' : `stc_q_by${r.by}`;
    return B([L(ri === 0 ? id : `${id}_short`), L('stc_q_start'), ...Nbig(r.order[0], '.')]);
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('stc_last')] };
    const prev = r.order[Math.max(0, r.next - 1)], want = r.order[r.next];
    if (r.next === 0) return B([L('stc_q_start'), ...Nbig(want, '.')]);
    if (level === 1) return B([L(r.by === 1 ? 'stc_hint_after' : `stc_hint_by${r.by}`), ...Nbig(prev, '?')]);
    return B([L('stc_hint_after_is'), ...Nbig(prev), L('stc_hint_comes'), ...Nbig(want, '!')]);
  },

  mount(layer, api) {
    const r = round;
    const pos = r.pts.map(([u, v]) => [BOX.x + u * BOX.w, BOX.y + v * BOX.h]);
    // lure stars go in empty-ish spots away from the picture's points
    const free = shuffle([[200, 510], [810, 170], [210, 170], [800, 510], [512, 330], [650, 470], [370, 470]]).filter(([x, y]) => pos.every(([px, py]) => Math.hypot(px - x, py - y) > 110));
    const lines = el('g', {}, layer);
    const stars = [];
    const all = [...r.order.map((v, i) => ({ v, at: pos[i] })), ...r.lures.map((v, i) => ({ v, at: free[i] || [200 + i * 600, 510] }))];
    const big = Math.max(...r.order) > 99;
    let last = null, busy = false, allow = null;
    for (const s of all) {
      const [x, y] = s.at;
      const g = S(`<circle cx="${x}" cy="${y}" r="30" fill="#2d2466" opacity=".001"/>
        <path d="${STAR(x, y, 17)}" fill="#fff3a0" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="${x - (big ? 34 : 26)}" y="${y + 18}" width="${big ? 68 : 52}" height="34" rx="10" fill="#fffaf0" stroke="${O}" stroke-width="3"/>
        <text x="${x}" y="${y + 44}" text-anchor="middle" font-size="26" fill="#3a2412" style="font-family:${READ_FONT}">${s.v}</text>
        <rect x="${x - 40}" y="${y - 34}" width="80" height="90" fill="transparent" pointer-events="all"/>`, { class: 'hot', 'data-v': s.v }, layer);
      g.at = s.at; g.v = s.v;
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (busy || g.done || (allow !== null && allow !== s.v)) return; sfx('pop'); last = g; api.answer(s.v); });
      stars.push(g);
    }
    // the first star twinkles to say "start here"
    const first = stars[0];
    const startRing = S(`<circle cx="${first.at[0]}" cy="${first.at[1] - 2}" r="22" fill="none" stroke="#7fe0d8" stroke-width="4" class="pulse" style="transform-origin:${first.at[0]}px ${first.at[1]}px"/>`, { 'pointer-events': 'none' }, layer);
    const join = (a, b) => {
      const ln = S(`<line x1="${a[0]}" y1="${a[1]}" x2="${a[0]}" y2="${a[1]}" stroke="#ffe27a" stroke-width="7" stroke-linecap="round"/>`, { 'pointer-events': 'none' }, lines);
      return tween(260, (t) => { ln.setAttribute('x2', a[0] + (b[0] - a[0]) * t); ln.setAttribute('y2', a[1] + (b[1] - a[1]) * t); });
    };
    const light = (g) => { g.done = true; const p = g.querySelector('path'); if (p) p.setAttribute('fill', '#ffd54a'); };
    const step = async () => {
      busy = true; allow = null;
      layer.querySelectorAll('.hintglow').forEach((x) => x.remove());
      stars.forEach((g) => g.classList.remove('dim'));
      startRing.remove();
      const i = r.next - 1;
      light(last);
      sfx('ding');
      if (i > 0) await join(pos[i - 1], pos[i]);
      busy = false;
    };
    return {
      step,
      wrong() { if (last) flash(last, 'shake', 400); },
      scaffold(level) {
        layer.querySelectorAll('.hintglow').forEach((x) => x.remove());
        const g = stars[r.next];
        if (!g) return;
        if (level >= 2) glow(layer, g.at[0], g.at[1] + 8, 46, stars[0]);
        if (level >= 3) { allow = g.v; stars.forEach((s) => { if (!s.done) s.classList.toggle('dim', s !== g); }); }
      },
      async celebrate() {
        await step();
        if (r.closed) await join(pos[pos.length - 1], pos[0]);
        stars.forEach((g) => g.classList.remove('dim'));
        stars.slice(r.order.length).forEach((g) => { g.style.opacity = 0.25; });
        // fill the picture softly
        S(`<path d="M${pos.map((p) => p.join(' ')).join('L')}${r.closed ? 'z' : ''}" fill="#ffe27a" fill-opacity=".18" stroke="none"/>`, { 'pointer-events': 'none' }, lines);
        sparkles(stage.fx, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2, 18, 300);
        sfx('tada');
        await anim(lines, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 700 });
      },
      nudge() { const g = stars[r.next] || stars[0]; anim(g, [{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 500, origin: `${g.at[0]}px ${g.at[1]}px` }); },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

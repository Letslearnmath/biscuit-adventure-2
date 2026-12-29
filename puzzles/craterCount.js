// Crater Count (math: place value) — Papa Zib's landing field in the Landing Crater.
// Moon rocks lie in a big crater: single rocks are ones, a rock stick holds ten, and a rock
// plate holds a hundred (ten sticks side by side).
//   Tier 1 (K): tens and ones to 20. Step 1 one stick and a few rocks (11–15): how many?
//           Step 2 up to 20. Step 3 the number is written: which crater has that many?
//   Tier 2 (1st grade): tens and ones to 100. Step 1 sticks and rocks: how many? Step 2 a
//           written number: how many tens are in it? Step 3 which crater shows the number?
//   Tier 3 (2nd grade): hundreds, tens and ones. Step 1 plates, sticks and rocks: how many?
//           Step 2 what is one digit worth (the 5 in 352 is 50)? Step 3 expanded form
//           (300 + 50 + 2 = ?), with a zero in the middle sometimes.
// Biscuit says the numbers (stitched clips); Papa Zib says only whole lines.
import { S, O, randInt, shuffle, pick, sparkles, anim } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { stage } from '../engine/stage.js';
import { PAPA_ZIB } from '../characters/moon.js';
import { choices, READ_FONT, moonBackdrop, Nbig, glow } from './kit.js';

const st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
let round = null, lastKey = '';
/** Lines with number or word clips are said by Biscuit (decided 12/18). */
const B = (segs) => ({ segs: [], after: (say) => say(segs, 'biscuit') });

const ROCK = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-11 6q-5-12 4-16q10-5 17 2q5 8-2 14z" fill="#d9d4e8" ${st(2.5)}/><circle cx="-2" cy="-3" r="2.200" fill="#a9a3c0"/></g>`;
const STICK = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-12" y="-116" width="24" height="120" rx="6" fill="#c9c3e0" ${st(3)}/>
  ${Array.from({ length: 9 }, (_, k) => `<path d="M-12 ${-104 + k * 12}h24" stroke="#8e88a8" stroke-width="2"/>`).join('')}</g>`;
const PLATE = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-60" y="-116" width="120" height="120" rx="8" fill="#b9b2d8" ${st(3)}/>
  ${Array.from({ length: 9 }, (_, k) => `<path d="M${-60 + (k + 1) * 12}-116v120M-60 ${-104 + k * 12}h120" stroke="#8e88a8" stroke-width="1.800"/>`).join('')}</g>`;

/** Plates, sticks and rocks for a number, laid out left to right around cx (bottom at y). */
function pile(n, cx, y, s = 1, maxW = 700) {
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10;
  const parts = [];
  for (let i = 0; i < h; i++) parts.push(['p', 132]);
  for (let i = 0; i < t; i++) parts.push(['t', 30]);
  if (o) parts.push(['o', o > 5 ? 56 : 30]);
  const total = parts.reduce((a, [, w]) => a + w, 0) + (parts.length - 1) * 8 * (h ? 1 : 0.5);
  s = Math.min(s, maxW / total);   // shrink a long row (lots of plates) to fit
  let x = cx - (total * s) / 2, out = '';
  for (const [k, w] of parts) {
    const mid = x + (w * s) / 2;
    if (k === 'p') out += PLATE(mid, y, s);
    else if (k === 't') out += STICK(mid, y, s);
    else for (let i = 0; i < o; i++) out += ROCK(mid + ((i % 2) - 0.5) * (o > 5 ? 24 : 0) * s, y - Math.floor(o > 5 ? i / 2 : i) * 22 * s - 4, s);
    x += (w + 8 * (h ? 1 : 0.5)) * s;
  }
  return out;
}
const crater = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#8f89a8" ${st(5)}/><ellipse cx="${cx}" cy="${cy + 6}" rx="${rx - 14}" ry="${ry - 10}" fill="#a39ebb"/>`;
const sign = (x, y, text, size = 64, w = 260) => `<rect x="${x - w / 2}" y="${y - 50}" width="${w}" height="100" rx="20" fill="#fffaf0" ${st(5)}/>
  <text x="${x}" y="${y + size * 0.35}" text-anchor="middle" font-size="${size}" fill="#3a2412" style="font-family:${READ_FONT}">${text}</text>`;

function near(ans, lures, lo = 0) {
  const set = new Set([ans]);
  for (const v of shuffle(lures)) if (set.size < 3 && v >= lo && v !== ans) set.add(v);
  for (const d of [1, -1, 2, -2, 10]) if (set.size < 3 && ans + d >= lo) set.add(ans + d);
  return shuffle([...set]);
}

function make(tier, step) {
  if (tier === 1) {
    if (step === 3) { const n = randInt(11, 19); return { kind: 'which', n, opts: near(n, [n + 1, n - 1, 10 + (n % 10 === 9 ? 8 : n % 10 + 1), n - 10 + 1].filter((v) => v > 10 && v <= 20), 11) }; }
    const n = step === 1 ? randInt(11, 15) : randInt(13, 20);
    return { kind: 'count', n, opts: near(n, [n + 1, n - 1, n - 10 > 0 ? n - 10 : n + 2]) };
  }
  if (tier === 2) {
    const n = randInt(2, 9) * 10 + randInt(1, 9), t = Math.floor(n / 10), o = n % 10;
    if (step === 1) return { kind: 'count', n, opts: near(n, [o * 10 + t, n + 10, n - 10, n + 1]) };
    if (step === 2) return { kind: 'tens', n, ans: t, opts: near(t, [o, t + 1, t - 1], 1) };
    return { kind: 'which', n, opts: near(n, [o * 10 + t, n + 10, n - 10].filter((v) => v > 10 && v < 100 && v % 10 !== 0), 11) };
  }
  const h = randInt(1, 9), t = step === 3 && Math.random() < 0.3 ? 0 : randInt(1, 9), o = randInt(1, 9), n = h * 100 + t * 10 + o;
  if (step === 1) return { kind: 'count', n: h <= 3 ? n : randInt(1, 3) * 100 + t * 10 + o, opts: null };
  if (step === 2) {
    const place = pick(t ? [0, 1, 2] : [0, 2]), digit = [h, t, o][place], worth = digit * [100, 10, 1][place];
    return { kind: 'worth', n, place, digit, ans: worth, opts: shuffle([worth, digit * [10, 1, 100][place], digit * [1, 100, 10][place]].filter((v, i, a) => a.indexOf(v) === i).concat([worth + 1]).slice(0, 3)) };
  }
  return { kind: 'expand', n, parts: [h * 100, t * 10, o].filter(Boolean), opts: near(n, [h * 100 + o * 10 + t, o * 100 + t * 10 + h, h * 100 + t + o * 10, n + 100]) };
}

export default {
  id: 'craterCount',
  rounds: 5,
  skill: 'math',
  speaker: 'papaZib',
  intro: 'cc_intro',
  actors: [{ def: PAPA_ZIB, x: 944, y: 628, scale: 0.46 }],

  background() { return moonBackdrop(612); },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      r = make(tier, step);
      if (r.kind === 'count' && !r.opts) { const n = r.n; r.opts = near(n, [n + 100, n - 100, n + 10, n - 10, Math.floor(n / 100) * 100 + (n % 10) * 10 + Math.floor((n % 100) / 10)], 100); }
      if (r.ans === undefined) r.ans = r.n;
      r.key = `${r.kind}${r.n}${r.place || ''}`;
      if (r.key !== lastKey) break;
    }
    lastKey = r.key; r.tier = tier; r.step = step;
    round = r;
    return r;
  },

  check(a) { return a === round.ans; },

  prompt(ri) {
    const r = round;
    if (r.kind === 'count') return [L(ri === 0 ? 'cc_q_count' : 'cc_q_count_short')];
    if (r.kind === 'which') return B([L('cc_q_which'), ...Nbig(r.n), L('cc_q_rocks')]);
    if (r.kind === 'tens') return B([L('cc_q_tens'), Nm(r.n, '?')]);
    if (r.kind === 'worth') return B([L('cc_q_worth'), Nm(r.digit), L('cc_q_worth_in'), ...Nbig(r.n, '?')]);
    return [L('cc_q_expand')];
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('cc_last')] };
    const h = Math.floor(r.n / 100), t = Math.floor((r.n % 100) / 10), o = r.n % 10;
    if (r.kind === 'tens') return level === 1 ? { segs: [L('cc_hint_tens_digit')] } : B([L('cc_hint_the'), Nm(t), L('cc_hint_tens_place')]);
    if (r.kind === 'worth') return { segs: [L(['cc_hint_hundreds_place', 'cc_hint_tens_place2', 'cc_hint_ones_place'][r.place])] };
    if (r.kind === 'expand') return level === 1 ? { segs: [L('cc_hint_expand')] } : B([L('cc_hint_put_together'), ...r.parts.flatMap((v, i) => Nbig(v, i < r.parts.length - 1 ? ',' : '.'))]);
    if (level === 1) return { segs: [L(h ? 'cc_hint_plate' : 'cc_hint_stick')] };
    // count the big pieces, then count on the ones
    const segs = [];
    for (let i = 1; i <= h; i++) segs.push(...Nbig(i * 100, ','));
    for (let i = 1; i <= t; i++) segs.push(...Nbig(h * 100 + i * 10, ','));
    for (let i = 1; i <= o; i++) segs.push(...Nbig(h * 100 + t * 10 + i, i === o ? '!' : ','));
    return { segs: [], after: (say) => say(segs, 'biscuit') };
  },

  mount(layer, api) {
    const r = round;
    let view;
    const numArt = (v) => (cx, cy) => `<text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="${v > 99 ? 50 : 58}" fill="#3a2412" style="font-family:${READ_FONT}">${v}</text>`;
    if (r.kind === 'which') {
      S(sign(512, 200, r.n, 72, 200), { 'pointer-events': 'none' }, layer);
      const big = r.n >= 20;
      view = choices(layer, api, r.opts.map((v) => ({ value: v, art: (cx, cy) => `${crater(cx, cy + 40, 118, 34)}${pile(v, cx, cy + 46, big ? 0.6 : 0.72, 220)}` })), r.opts.indexOf(r.ans), { y: 470, w: 260, h: 250, gap: 24 });
    } else {
      // the big crater with the rocks in it
      S(`${crater(512, 400, 380, 92)}${pile(r.n, 512, 410, r.n > 99 ? 0.95 : 1)}`, { 'pointer-events': 'none', class: 'rocks' }, layer);
      if (r.kind === 'tens' || r.kind === 'worth') {
        const s = String(r.n);
        S(`<rect x="${512 - 150}" y="${150}" width="300" height="100" rx="20" fill="#fffaf0" ${st(5)}/>
          ${s.split('').map((d, i) => `<text x="${512 + (i - (s.length - 1) / 2) * 62}" y="${226}" text-anchor="middle" font-size="72" fill="${r.kind === 'worth' && i === r.place ? '#e2473b' : '#3a2412'}" style="font-family:${READ_FONT}">${d}</text>`).join('')}`, { 'pointer-events': 'none' }, layer);
        layer.querySelector('.rocks').setAttribute('transform', 'translate(0,60)');
      } else if (r.kind === 'expand') {
        S(sign(512, 200, `${r.parts.join(' + ')} = ?`, 54, 470), { 'pointer-events': 'none' }, layer);
        layer.querySelector('.rocks').setAttribute('transform', 'translate(0,60)');
      }
      view = choices(layer, api, r.opts.map((v) => ({ value: v, art: numArt(v) })), r.opts.indexOf(r.ans), { y: 640, w: 170, h: 110, gap: 36 });
    }
    const done = view.celebrate;
    view.celebrate = async () => { sparkles(stage.fx, 512, 380, 10, 260); await done(); };
    return view;
  },
};

/** For tests and the answer helper. */
export function peek() { return round; }

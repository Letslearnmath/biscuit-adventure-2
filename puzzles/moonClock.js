// Moon Clock (math: time) — the big crystal clock in the Crystal Caves, kept by Mama Zib.
//   Tier 1 (K): to the hour. Step 1 what time is it? (3:00, 8:00, 5:00); step 2 the same with
//           the hour hand's look-alikes (2:00 vs 10:00); step 3 the time is written: which clock
//           shows it?
//   Tier 2 (1st grade): to the half hour. Step 1 half past (4:30 vs 5:30 vs 4:00); step 2
//           hours and half hours mixed; step 3 which clock shows the written time?
//   Tier 3 (2nd grade): to 5 minutes. Step 1 quarter past and quarter to (:15, :45) with :00
//           and :30; step 2 any 5 minutes; step 3 which clock shows the written time?
// Biscuit says the times (stitched clips: 3:45 = "three" + "forty-five", 4:05 = "four oh five",
// 7:00 = "seven o'clock"); Mama Zib says only whole lines.
import { S, O, randInt, shuffle, pick, sparkles, anim } from '../engine/svg.js';
import { L, Nm, Wd } from '../engine/dialogue.js';
import { stage } from '../engine/stage.js';
import { MAMA_ZIB } from '../characters/moon.js';
import { choices, READ_FONT, moonBackdrop, glow } from './kit.js';

let round = null, lastKey = '';
/** Lines with number or word clips are said by Biscuit (decided 12/18). */
const B = (segs) => ({ segs: [], after: (say) => say(segs, 'biscuit') });

const fmt = ([h, m]) => `${h}:${String(m).padStart(2, '0')}`;
const OCLOCK = (suf) => ({ id: 'word_oclock', text: `o'clock${suf}`, show: `o'clock${suf}` });
const timeSegs = ([h, m], suf = '') => (m === 0 ? [Nm(h), OCLOCK(suf)] : m < 10 ? [Nm(h), Wd('oh'), Nm(m, suf)] : [Nm(h), Nm(m, suf)]);
const wrap = (h) => ((h - 1 + 12) % 12) + 1;

/** A clock face centred on (cx,cy), radius R, showing [h, m]. */
export function clock([h, m], cx, cy, R, crystal = true) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  const hand = (a, len, w, c) => { const r = (a - 90) * Math.PI / 180; return `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(r) * len).toFixed(1)}" y2="${(cy + Math.sin(r) * len).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const nums = Array.from({ length: 12 }, (_, i) => { const n = i + 1, r = (n * 30 - 90) * Math.PI / 180; return `<text x="${(cx + Math.cos(r) * R * 0.76).toFixed(1)}" y="${(cy + Math.sin(r) * R * 0.76 + R * 0.09).toFixed(1)}" text-anchor="middle" font-size="${(R * 0.24).toFixed(1)}" fill="#3a2412" style="font-family:${READ_FONT}">${n}</text>`; }).join('');
  const ticks = Array.from({ length: 60 }, (_, i) => { const r = (i * 6 - 90) * Math.PI / 180, k = i % 5 ? 0.93 : 0.88; return `<line x1="${(cx + Math.cos(r) * R * k).toFixed(1)}" y1="${(cy + Math.sin(r) * R * k).toFixed(1)}" x2="${(cx + Math.cos(r) * R * 0.98).toFixed(1)}" y2="${(cy + Math.sin(r) * R * 0.98).toFixed(1)}" stroke="#8e88a8" stroke-width="${i % 5 ? 1.5 : 3}"/>`; }).join('');
  const rim = crystal ? Array.from({ length: 12 }, (_, i) => { const r = (i * 30 - 90) * Math.PI / 180, x = cx + Math.cos(r) * (R + 12), y = cy + Math.sin(r) * (R + 12); return `<path d="M${x.toFixed(1)} ${(y - 12).toFixed(1)}l9 12-9 12-9-12z" fill="${['#b5a6ff', '#7fe0d8', '#ffb3e0'][i % 3]}" stroke="${O}" stroke-width="2.500" stroke-linejoin="round"/>`; }).join('') : '';
  return `${rim}<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fffaf0" stroke="${O}" stroke-width="${Math.max(4, R * 0.05).toFixed(1)}"/>${ticks}${nums}
    ${hand(ha, R * 0.5, Math.max(6, R * 0.075), '#3a2412')}${hand(ma, R * 0.78, Math.max(4, R * 0.045), '#e2473b')}
    <circle cx="${cx}" cy="${cy}" r="${Math.max(5, R * 0.06)}" fill="#3a2412"/>`;
}

function make(tier, step) {
  const h = randInt(1, 12);
  let t, lures;
  if (tier === 1) {
    t = [h, 0];
    lures = step === 2 ? [[wrap(12 - h + (h === 6 ? 1 : 0)), 0], [wrap(h + 1), 0], [wrap(h - 1), 0]] : [[wrap(h + 1), 0], [wrap(h - 1), 0], [wrap(h + 3), 0]];
  } else if (tier === 2) {
    const half = step === 1 || Math.random() < 0.6;
    t = [h, half ? 30 : 0];
    lures = half ? [[wrap(h + 1), 30], [h, 0], [wrap(h + 1), 0]] : [[h, 30], [wrap(h - 1), 30], [wrap(h + 1), 0]];
  } else {
    const m = step === 1 ? pick([15, 45, 15, 45, 0, 30]) : randInt(1, 11) * 5;
    t = [h, m];
    // reading the minute hand's number as the minutes (3:20 read as 3:04), the hour next door
    const asNum = m / 5;
    lures = [[h, asNum === 0 ? 12 : asNum], [m >= 30 ? wrap(h + 1) : wrap(h - 1), m], [h, (m + 5) % 60], [h, (m + 55) % 60]];
    lures = lures.filter(([, mm]) => mm % 5 === 0 || step === 2);
  }
  const opts = [t];
  for (const l of shuffle(lures)) if (opts.length < 3 && !opts.some((o) => fmt(o) === fmt(l))) opts.push(l);
  return { t, opts: shuffle(opts), reverse: step === 3, key: fmt(t) };
}

export default {
  id: 'moonClock',
  rounds: 5,
  skill: 'math',
  speaker: 'mamaZib',
  intro: 'mcl_intro',
  actors: [{ def: MAMA_ZIB, x: 944, y: 628, scale: 0.46 }],

  background() {
    return `${moonBackdrop(640, false)}
      <path d="M0 0h1024v640H0z" fill="#2a2150" opacity=".6"/>
      ${[[60, 140, '#b5a6ff'], [90, 420, '#7fe0d8'], [930, 120, '#ffb3e0'], [970, 400, '#b5a6ff'], [40, 600, '#ffb3e0']].map(([x, y, c]) => `<path d="M${x} ${y}l18-40 18 40-18 48z" fill="${c}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`).join('')}`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) { r = make(tier, step); if (r.key !== lastKey) break; }
    lastKey = r.key; r.tier = tier; r.step = step;
    r.ans = fmt(r.t);
    round = r;
    return r;
  },

  check(a) { return a === round.ans; },

  prompt(ri) {
    const r = round;
    if (r.reverse) return B([L('mcl_q_find'), ...timeSegs(r.t, '.')]);
    return [L(ri === 0 ? 'mcl_q_what' : 'mcl_q_what_short')];
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('mcl_last')] };
    const [h, m] = r.t;
    if (level === 1) return { segs: [L(m === 0 ? 'mcl_hint_oclock' : m === 30 ? 'mcl_hint_half' : 'mcl_hint_fives')] };
    if (m === 0) return B([L('mcl_hint_short_on'), Nm(h, '.')]);
    if (m === 30) return B([L('mcl_hint_short_past'), Nm(h, '.'), L('mcl_hint_half_past')]);
    // count the minutes by fives up to the long hand
    const segs = Array.from({ length: m / 5 }, (_, i) => Nm((i + 1) * 5, i === m / 5 - 1 ? '!' : ','));
    return { segs: [], after: (say) => say([L('mcl_hint_count_fives'), ...segs], 'biscuit') };
  },

  mount(layer, api) {
    const r = round;
    let view;
    if (r.reverse) {
      S(`<rect x="372" y="120" width="280" height="120" rx="22" fill="#1b1640" stroke="${O}" stroke-width="6"/>
        <text x="512" y="206" text-anchor="middle" font-size="78" fill="#7fe0d8" style="font-family:${READ_FONT}">${r.ans}</text>`, { 'pointer-events': 'none' }, layer);
      view = choices(layer, api, r.opts.map((t) => ({ value: fmt(t), art: (cx, cy) => clock(t, cx, cy, 102, false) })), r.opts.findIndex((t) => fmt(t) === r.ans), { y: 450, w: 250, h: 250, gap: 30 });
    } else {
      S(clock(r.t, 512, 320, 190), { 'pointer-events': 'none' }, layer);
      view = choices(layer, api, r.opts.map((t) => ({ value: fmt(t), art: (cx, cy) => `<text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="56" fill="#3a2412" style="font-family:${READ_FONT}">${fmt(t)}</text>` })), r.opts.findIndex((t) => fmt(t) === r.ans), { y: 640, w: 180, h: 104, gap: 36 });
    }
    const done = view.celebrate;
    view.celebrate = async () => { sparkles(stage.fx, 512, 320, 12, 200); await done(); };
    return view;
  },
};

/** For tests: the current round. */
export const peek = () => round;

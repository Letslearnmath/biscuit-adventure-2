// Sandbag Balance (math: add and subtract) — Ollie's balloon scale at the Balloon Landing.
// A big balance scale: the left pan holds sandbags with numbers, the right pan holds some bags
// and one empty spot. Pick the sandbag that makes both sides the same; the beam tilts to show
// whether a pick is too light or too heavy, and levels out when it is right.
//   Tier 1 (K): within 10. Steps 1-2: one bag on each side (6 = 2 + ?). Step 3: two bags on the left.
//   Tier 2 (1st grade): within 20. Two bags on the left (8 + 5 = 9 + ?); step 3 has two bags on
//           the right as well (16 = 7 + 4 + ?).
//   Tier 3 (2nd grade): tens and ones to 100. Step 1 tens only (40 + 30 = 20 + ?); step 2 a
//           two-digit bag (57 = 20 + ?); step 3 two two-digit bags (34 + 25 = 26 + ?).
// Every number in a prompt or hint is spoken by Biscuit; Ollie says only whole lines.
import { el, S, O, randInt, shuffle, anim, tween, sparkles, wait } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { OLLIE } from '../characters/ollie.js';
import { choices, READ_FONT } from './kit.js';

const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const PIVOT = { x: 512, y: 236 }, ARM = 250, HANG = 150;
let round = null, lastKey = '';

/** A sandbag with its number, sitting on (0,0). Wide bags for two-digit numbers. */
export const bagArt = (n, color = '#d9b77a') => {
  const w = String(n).length > 1 ? 46 : 38;
  return `<path d="M${-w} 0q-6-50 ${w - 12}-62l-6-12h${36}l-6 12q${w - 6} 12 ${w - 12} 62z" fill="${color}" ${st} stroke-width="3.500"/>
    <path d="M-14-62h28" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    <text y="-16" text-anchor="middle" font-size="${String(n).length > 1 ? 34 : 38}" fill="#3a2412" style="font-family:${READ_FONT}">${n}</text>`;
};

export default {
  id: 'sandbagBalance',
  rounds: 5,
  skill: 'math',
  speaker: 'ollie',
  intro: 'sb_ollie_intro',
  actors: [{ def: OLLIE, x: 918, y: 640, scale: 0.55 }],

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      ${[[120, 120, 1], [820, 90, 0.8], [400, 70, 0.6]].map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})" opacity=".9"><circle cx="-40" cy="0" r="30" fill="#fff"/><circle cx="0" cy="-16" r="38" fill="#fff"/><circle cx="44" cy="0" r="28" fill="#fff"/><rect x="-70" y="0" width="142" height="28" rx="14" fill="#fff"/></g>`).join('')}
      <path d="M0 600q120-40 260-30t300 10 270-20 194 10v198H0z" fill="#fff" stroke="#d6e4f5" stroke-width="5"/>
      <path d="M0 640q200-20 400 0t400-6 224 6v128H0z" fill="#eef5ff"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      let left, right;
      if (tier === 1) {
        if (step < 3) { const n = randInt(3, step === 1 ? 6 : 9), a = randInt(1, n - 1); left = [n]; right = [a]; }
        else { const a = randInt(2, 5), b = randInt(1, 10 - a), c = randInt(1, a + b - 1); left = [a, b]; right = [c]; }
      } else if (tier === 2) {
        if (step < 3) {
          const max = step === 1 ? 15 : 20, a = randInt(5, 9), b = randInt(3, Math.min(9, max - a)), c = randInt(2, a + b - 2);
          left = [a, b]; right = [c];
        } else { const n = randInt(12, 20), c = randInt(3, 9), d = randInt(2, Math.min(8, n - c - 1)); left = [n]; right = [c, d]; }
      } else if (step === 1) {
        const a = randInt(2, 6) * 10, b = randInt(1, 9 - a / 10) * 10, c = randInt(1, (a + b) / 10 - 1) * 10;
        left = [a, b]; right = [c];
      } else if (step === 2) {
        const n = randInt(31, 98), c = randInt(1, Math.floor(n / 10) - 1) * 10;
        left = [n]; right = [c];
      } else {
        const a = randInt(21, 49), b = randInt(12, Math.min(48, 99 - a)), c = randInt(11, a + b - 11);
        left = [a, b]; right = [c];
      }
      const L0 = left.reduce((s, x) => s + x, 0), R0 = right.reduce((s, x) => s + x, 0);
      r = { tier, step, left, right, total: L0, have: R0, ans: L0 - R0, key: `${left}|${right}` };
      if (r.key !== lastKey && r.ans > 0) break;
    }
    lastKey = r.key;
    // tempting wrong answers: one off, ten off (2nd grade), and the left side's total
    const opts = new Set([r.ans]);
    const ds = tier === 3 ? shuffle([10, -10, 1, -1]) : shuffle([1, -1, 2, -2]);
    if (r.total !== r.ans && r.total <= (tier === 3 ? 100 : 20)) ds.unshift(r.total - r.ans);
    for (const d of ds) if (opts.size < 3 && r.ans + d > 0) opts.add(r.ans + d);
    r.opts = [...opts].sort((a, b) => a - b);
    round = r;
    return r;
  },

  check(a) { return a === round.ans; },

  prompt(ri) {
    return { segs: [], after: (say) => say([L(ri === 0 ? 'sb_q' : 'sb_q_short')], 'biscuit') };
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('sb_last_bag')] };
    if (level === 1) return { segs: [], after: (say) => say([L('sb_left_has'), Nm(r.total, '.'), L('sb_right_has'), Nm(r.have, '.'), L('sb_how_many_more')], 'biscuit') };
    return { segs: [], after: (say) => say([Nm(r.have), L('ls_plus'), Nm(r.ans), L('dp_makes'), Nm(r.total, '.')], 'biscuit') };
  },

  mount(layer, api) {
    const r = round;
    // the stand
    S(`<path d="M${PIVOT.x - 70} 590l70-${590 - PIVOT.y - 20} 70 ${590 - PIVOT.y - 20}z" fill="#c98f5a" ${st} stroke-width="5"/>
      <rect x="${PIVOT.x - 110}" y="580" width="220" height="26" rx="10" fill="#a8713f" ${st}/>`, { 'pointer-events': 'none' }, layer);
    const beam = el('g', { 'pointer-events': 'none' }, layer);
    S(`<rect x="${PIVOT.x - ARM - 20}" y="${PIVOT.y - 10}" width="${ARM * 2 + 40}" height="20" rx="10" fill="#e8b25a" ${st}/>
      <circle cx="${PIVOT.x}" cy="${PIVOT.y}" r="16" fill="#ffd54a" ${st}/>`, {}, beam);
    // the pans hang from the beam ends and stay level while the beam tilts
    const pan = (side) => {
      const g = el('g', { 'pointer-events': 'none' }, layer);
      S(`<path d="M0 0L-96 ${HANG}M0 0L96 ${HANG}" stroke="${O}" stroke-width="3"/>
        <path d="M-110 ${HANG}h220q-10 34-110 34t-110-34z" fill="#c98f5a" ${st}/>`, {}, g);
      return g;
    };
    const pans = [pan(-1), pan(1)];
    const bags = [el('g', {}, pans[0]), el('g', {}, pans[1])];
    const place = (g, list, extra = null) => {
      g.textContent = '';
      const all = extra === null ? list : [...list, extra];
      const gap = all.length > 2 ? 84 : 100;
      all.forEach((n, i) => {
        const x = (i - (all.length - 1) / 2) * gap;
        if (n === '?') S(`<g transform="translate(${x},${HANG})"><path d="M-38 0q-6-50 26-62h24q32 12 26 62z" fill="#fffaf0" stroke="${O}" stroke-width="3.500" stroke-dasharray="8 6"/><text y="-16" text-anchor="middle" font-size="40" fill="#b58f63" style="font-family:${READ_FONT}">?</text></g>`, {}, g);
        else S(`<g transform="translate(${x},${HANG})">${bagArt(n, i >= list.length ? '#ffd54a' : '#d9b77a')}</g>`, {}, g);
      });
    };
    place(bags[0], r.left);
    place(bags[1], r.right, '?');
    // tilt: positive means the left side is heavier (left end goes down)
    let angle = 0;
    const setAngle = (a) => {
      angle = a;
      beam.setAttribute('transform', `rotate(${-a} ${PIVOT.x} ${PIVOT.y})`);
      const rad = (a * Math.PI) / 180;
      pans[0].setAttribute('transform', `translate(${PIVOT.x - ARM * Math.cos(rad)},${PIVOT.y + ARM * Math.sin(rad)})`);
      pans[1].setAttribute('transform', `translate(${PIVOT.x + ARM * Math.cos(rad)},${PIVOT.y - ARM * Math.sin(rad)})`);
    };
    const tiltFor = (l, rr) => Math.max(-12, Math.min(12, ((l - rr) / Math.max(l, rr)) * 30));
    const tiltTo = (a, ms = 600) => { const a0 = angle; return tween(ms, (t) => setAngle(a0 + (a - a0) * t)); };
    setAngle(tiltFor(r.total, r.have));
    // a number sentence under the scale
    S(`<rect x="322" y="494" width="380" height="62" rx="16" fill="#fffaf0" ${st}/>`, { 'pointer-events': 'none' }, layer);
    const eq = el('text', { x: 512, y: 540, 'text-anchor': 'middle', 'font-size': 40, fill: '#3a2412', style: `font-family:${READ_FONT}`, 'pointer-events': 'none' }, layer);
    eq.textContent = `${r.left.join(' + ')} = ${r.right.join(' + ')} + ?`;

    let picked = null;
    const art = (v) => (cx, cy) => `<g transform="translate(${cx},${cy + 36}) scale(.95)">${bagArt(v, '#ffd54a')}</g>`;
    const view = choices(layer, api, r.opts.map((v) => ({ value: v, art: art(v) })), r.opts.indexOf(r.ans),
      { y: 660, w: 150, h: 120, gap: 36, onTap: (i) => { picked = r.opts[i]; } });
    const wrong = view.wrong;
    view.wrong = async () => {
      wrong();
      if (picked === null) return;
      // show what the pick would do: the bag hops on, the beam tips, then it hops off again
      place(bags[1], r.right, picked);
      sfx(picked + r.have > r.total ? 'thud' : 'boing');
      await tiltTo(tiltFor(r.total, r.have + picked), 450);
      await wait(500);
      place(bags[1], r.right, '?');
      await tiltTo(tiltFor(r.total, r.have), 400);
    };
    const done = view.celebrate;
    view.celebrate = async () => {
      place(bags[1], r.right, r.ans);
      sfx('click');
      await tiltTo(0, 700);
      eq.textContent = `${r.left.join(' + ')} = ${r.right.join(' + ')} + ${r.ans}`;
      sfx('ding');
      sparkles(stage.fx, PIVOT.x, PIVOT.y, 10, 260);
      await done();
    };
    return view;
  },
};

/** For tests: the current round. */
export const peek = () => round;

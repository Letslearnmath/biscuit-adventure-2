// Pearl Patterns (math: patterns) — Shelby's oyster table in the Royal Arcade.
// A necklace of beads hangs across the table with one empty spot. Pick the bead that fits.
//   Tier 1 (K): AB patterns. Step 1 two colours of pearl; step 2 two shapes (shell, star);
//           step 3 the empty spot is in the middle of the necklace.
//   Tier 2 (1st grade): step 1 AAB and ABB; step 2 ABC; step 3 growing patterns (stacks of
//           1, 2, 3 pearls: how many come next?).
//   Tier 3 (2nd grade): step 1 skip counting by 2s, 5s and 10s (numbers on the pearls);
//           step 2 even or odd, with the pearls shown in pairs; step 3 harder number patterns
//           (count by 3s, count back by 2s, 5s or 10s, the gap anywhere) mixed with even or odd
//           for bigger numbers, no pairs shown.
// Biscuit reads the beads and numbers out loud in hints; Shelby says only whole lines.
import { el, S, O, randInt, shuffle, pick, anim, sparkles } from '../engine/svg.js';
import { L, Nm, Wd } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { SHELBY } from '../characters/mermaid.js';
import { choices, READ_FONT, glow } from './kit.js';

const st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
let round = null, lastKey = '';

/** The beads: coloured pearls are named by their colour, the shapes by what they are. */
const BEADS = {
  white: (s) => `<circle r="${26 * s}" fill="#fffaf0" ${st()}/><circle cx="${-8 * s}" cy="${-9 * s}" r="${6 * s}" fill="#fff"/>`,
  pink: (s) => `<circle r="${26 * s}" fill="#f49ac1" ${st()}/><circle cx="${-8 * s}" cy="${-9 * s}" r="${6 * s}" fill="#ffd0e4"/>`,
  blue: (s) => `<circle r="${26 * s}" fill="#5bb6f0" ${st()}/><circle cx="${-8 * s}" cy="${-9 * s}" r="${6 * s}" fill="#cbeaff"/>`,
  green: (s) => `<circle r="${26 * s}" fill="#62b865" ${st()}/><circle cx="${-8 * s}" cy="${-9 * s}" r="${6 * s}" fill="#c4ecc0"/>`,
  shell: (s) => `<g transform="scale(${s * 1.6})"><path d="M-16 8q-6-22 16-24q22 2 16 24q-16 6-32 0z" fill="#f6b58a" ${st(2)}/><path d="M0-14v20M-8-12l3 18M8-12l-3 18" stroke="${O}" stroke-width="1.500" opacity=".5"/></g>`,
  star: (s) => `<g transform="scale(${s * 1.5})"><path d="M0-20l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#ffd54a" ${st(2)}/></g>`,
};
const COLOR_SETS = [['white', 'pink'], ['blue', 'white'], ['pink', 'green'], ['blue', 'pink'], ['green', 'white']];
const SHAPE_SETS = [['shell', 'star'], ['star', 'pink'], ['shell', 'blue'], ['white', 'star']];
const ABC_SETS = [['pink', 'white', 'blue'], ['shell', 'star', 'white'], ['green', 'pink', 'star'], ['blue', 'shell', 'pink']];
const numBead = (n, s = 1, fill = '#fffaf0') => `<circle r="${30 * s}" fill="${fill}" ${st()}/>
  <text y="${11 * s}" text-anchor="middle" font-size="${(String(n).length > 2 ? 24 : 30) * s}" fill="#3a2412" style="font-family:${READ_FONT}">${n}</text>`;
const stack = (n, s = 1) => Array.from({ length: n }, (_, k) => `<g transform="translate(0,${-k * 30 * s})">${BEADS.white(s * 0.6)}</g>`).join('');

function patternRound(tier, step) {
  let unit, len = 8, gapAt = 7;
  if (tier === 1) {
    unit = step === 2 ? pick(SHAPE_SETS) : pick(COLOR_SETS);
    if (step === 3) { unit = pick([...COLOR_SETS, ...SHAPE_SETS]); gapAt = randInt(3, 5); }
  } else if (step === 1) {
    const [a, b] = pick([...COLOR_SETS, ...SHAPE_SETS]);
    unit = Math.random() < 0.5 ? [a, a, b] : [a, b, b];
    len = 9; gapAt = randInt(6, 8);
  } else {
    unit = pick(ABC_SETS);
    len = 9; gapAt = randInt(6, 8);
  }
  const beads = Array.from({ length: len }, (_, i) => unit[i % unit.length]);
  const ans = beads[gapAt];
  const kinds = [...new Set(unit)];
  const lure = Object.keys(BEADS).filter((k) => !kinds.includes(k));
  const opts = shuffle([...new Set([...kinds, pick(lure)])]).slice(0, 3);
  if (!opts.includes(ans)) opts[0] = ans;
  return { kind: 'beads', beads, gapAt, ans, opts: shuffle(opts), key: beads.join() + gapAt };
}
function growRound() {
  const by = Math.random() < 0.7 ? 1 : 2, start = by === 1 ? randInt(1, 3) : 1;
  const stacks = [0, 1, 2].map((i) => start + i * by);
  const ans = start + 3 * by;
  return { kind: 'grow', stacks, by, ans, opts: shuffle([ans, ans - 1, ans + 1]), key: `g${start}${by}` };
}
function numberRound(tier, step) {
  let by, from, len = 5, gapAt = 4;
  if (step === 1) {
    by = pick([2, 5, 10]);
    from = by === 2 ? randInt(1, 10) * 2 : by === 5 ? randInt(1, 8) * 5 : randInt(1, 5) * 10;
  } else {
    by = pick([3, -2, -5, -10, 4]);
    from = by > 0 ? randInt(1, 12) : by === -2 ? randInt(10, 25) * 2 : by === -5 ? randInt(8, 18) * 5 : randInt(6, 10) * 10;
    gapAt = randInt(1, 4);
  }
  const nums = Array.from({ length: len }, (_, i) => from + i * by);
  const ans = nums[gapAt];
  const step0 = Math.abs(by);
  const set = new Set([ans]);
  for (const d of shuffle([1, -1, step0, -step0, 2])) if (set.size < 3 && ans + d >= 0) set.add(ans + d);
  const opts = [...set];
  return { kind: 'numbers', nums, by, gapAt, ans, opts: shuffle(opts), key: nums.join() + gapAt };
}
function evenRound(big) {
  const n = big ? randInt(21, 99) : randInt(4, 20);
  return { kind: 'evenodd', n, pairs: !big, ans: n % 2 ? 'odd' : 'even', opts: ['even', 'odd'], key: `e${n}` };
}

export default {
  id: 'pearlPatterns',
  rounds: 5,
  skill: 'math',
  speaker: 'shelby',
  intro: 'prl_intro',
  actors: [{ def: SHELBY, x: 944, y: 628, scale: 0.5 }],

  background() {
    return `<defs><linearGradient id="ppSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#56bde8"/><stop offset="1" stop-color="#2a5aa0"/></linearGradient></defs>
      <rect width="1024" height="768" fill="url(#ppSea)"/>
      ${[[150, 70], [480, 90], [760, 70]].map(([x, w], i) => `<path d="M${x} 0h${w}l${80 + i * 10} 600h-${w + 60}z" fill="#fff" opacity=".07"/>`).join('')}
      <!-- the open oyster table -->
      <path d="M70 470q-10-300 442-320q452 20 442 320q-442 70-884 0z" fill="#c9b6e8" stroke="${O}" stroke-width="6"/>
      <path d="M100 450q0-260 412-276q412 16 412 276q-412 56-824 0z" fill="#efe4ff"/>
      ${[-300, -150, 0, 150, 300].map((d) => `<path d="M${512 + d * 0.3} 170L${512 + d * 1.2} 470" stroke="#d8c8f0" stroke-width="5"/>`).join('')}
      <path d="M0 600q120-18 260-6t260 4 260-8 244 6v172H0z" fill="#f2d9a0" stroke="${O}" stroke-width="5"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      if (tier < 3) r = tier === 2 && step === 3 ? growRound() : patternRound(tier, step);
      else if (step === 1) r = numberRound(tier, 1);
      else if (step === 2) r = evenRound(false);
      else r = Math.random() < 0.5 ? numberRound(tier, 3) : evenRound(true);
      if (r.key !== lastKey) break;
    }
    lastKey = r.key;
    r.tier = tier; r.step = step;
    round = r;
    return r;
  },

  check(a) { return a === round.ans; },

  prompt(ri) {
    const r = round;
    if (r.kind === 'evenodd') return { segs: [], after: (say) => say([L('prl_is'), Nm(r.n), L('prl_even_or_odd')], 'biscuit') };
    if (r.kind === 'grow') return { segs: [L('prl_q_grow')] };
    const last = r.kind === 'numbers' ? r.gapAt === r.nums.length - 1 : r.gapAt === r.beads.length - 1;
    return { segs: [L(last ? (ri === 0 ? 'prl_q_next' : 'prl_q_next_short') : 'prl_q_missing')] };
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('prl_last')] };
    if (r.kind === 'evenodd') {
      if (r.pairs) return { segs: [], after: (say) => say([L('prl_hint_pairs')], 'biscuit') };
      return { segs: [], after: (say) => say([L('prl_hint_even'), L('prl_ones'), Nm(r.n % 10, '.')], 'biscuit') };
    }
    if (r.kind === 'grow') return { segs: [], after: (say) => say([Nm(r.stacks[0], ','), Nm(r.stacks[1], ','), Nm(r.stacks[2], '.'), L(r.by === 2 ? 'prl_hint_grow2' : 'prl_hint_grow')], 'biscuit') };
    if (r.kind === 'numbers') {
      const by = Math.abs(r.by);
      const segs = r.nums.map((n, i) => (i === r.gapAt ? L('prl_hmm') : Nm(n, ',')));
      return { segs: [], after: (say) => say([L(r.by > 0 ? 'prl_count_by' : 'prl_count_back_by'), Nm(by, '.'), ...segs], 'biscuit') };
    }
    // read the necklace out loud up to the gap
    const segs = r.beads.slice(0, r.gapAt + (r.gapAt < r.beads.length - 1 ? 2 : 0)).map((b, i) => (i === r.gapAt ? L('prl_hmm') : Wd(b, ',')));
    return { segs: [], after: (say) => say(segs, 'biscuit') };
  },

  mount(layer, api) {
    const r = round;
    const n = r.kind === 'beads' ? r.beads.length : r.kind === 'numbers' ? r.nums.length : 0;
    let gapX = 512, gapY = 320;
    if (n) {
      // the string, sagging gently across the shell
      const x0 = 512 - ((n - 1) * 92) / 2, y = (i) => 300 + Math.sin((i / (n - 1)) * Math.PI) * 40;
      S(`<path d="M${x0 - 60} 290Q512 ${370 + 40} ${1024 - x0 + 60} 290" fill="none" stroke="${O}" stroke-width="3"/>`, { 'pointer-events': 'none' }, layer);
      for (let i = 0; i < n; i++) {
        const x = x0 + i * 92, yy = y(i);
        if (i === (r.gapAt)) {
          gapX = x; gapY = yy;
          S(`<circle cx="${x}" cy="${yy}" r="32" fill="#fffaf0" fill-opacity=".6" stroke="${O}" stroke-width="3" stroke-dasharray="8 6"/>
            <text x="${x}" y="${yy + 13}" text-anchor="middle" font-size="38" fill="#9b6bd1" style="font-family:${READ_FONT}">?</text>`, { 'pointer-events': 'none', class: 'gap' }, layer);
        } else S(`<g transform="translate(${x},${yy})">${r.kind === 'beads' ? BEADS[r.beads[i]](1) : numBead(r.nums[i])}</g>`, { 'pointer-events': 'none' }, layer);
      }
    } else if (r.kind === 'grow') {
      [0, 1, 2, 3].forEach((i) => {
        const x = 272 + i * 160;
        if (i === 3) { gapX = x; gapY = 330; S(`<rect x="${x - 44}" y="210" width="88" height="200" rx="16" fill="#fffaf0" fill-opacity=".6" stroke="${O}" stroke-width="3" stroke-dasharray="8 6"/><text x="${x}" y="326" text-anchor="middle" font-size="44" fill="#9b6bd1" style="font-family:${READ_FONT}">?</text>`, { 'pointer-events': 'none' }, layer); return; }
        S(`<g transform="translate(${x},390)">${stack(r.stacks[i], 1.2)}</g><text x="${x}" y="452" text-anchor="middle" font-size="30" fill="#3a2412" style="font-family:${READ_FONT}">${r.stacks[i]}</text><rect x="${x - 40}" y="412" width="80" height="12" rx="5" fill="#c98f5a" ${st()}/>`, { 'pointer-events': 'none' }, layer);
      });
    } else {
      // even or odd: the number, and (for small numbers) the pearls in pairs
      S(`<g transform="translate(512,${r.pairs ? 236 : 310})">${numBead(r.n, r.pairs ? 1.4 : 2.2, '#fff3a0')}</g>`, { 'pointer-events': 'none' }, layer);
      if (r.pairs) {
        const cols = Math.ceil(r.n / 2), x0 = 512 - ((cols - 1) * 52) / 2;
        S(Array.from({ length: r.n }, (_, k) => `<g transform="translate(${x0 + Math.floor(k / 2) * 52},${348 + (k % 2) * 54})">${BEADS.white(0.8)}</g>`).join(''), { 'pointer-events': 'none' }, layer);
      }
    }
    let view;
    if (r.kind === 'evenodd') {
      const art = (w) => (cx, cy) => `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="54" fill="#3a2412" style="font-family:${READ_FONT}">${w}</text>`;
      view = choices(layer, api, r.opts.map((w) => ({ value: w, art: art(w) })), r.opts.indexOf(r.ans), { y: 600, w: 200, h: 110, gap: 60 });
    } else {
      const art = (v) => (cx, cy) => (r.kind === 'beads' ? `<g transform="translate(${cx},${cy})">${BEADS[v](1.3)}</g>`
        : r.kind === 'grow' ? `<g transform="translate(${cx - 34},${cy + 60})">${stack(v, Math.min(0.9, 4.6 / v))}</g><text x="${cx + 34}" y="${cy + 18}" text-anchor="middle" font-size="50" fill="#3a2412" style="font-family:${READ_FONT}">${v}</text>` : `<g transform="translate(${cx},${cy})">${numBead(v, 1.3)}</g>`);
      view = choices(layer, api, r.opts.map((v) => ({ value: v, art: art(v) })), r.opts.indexOf(r.ans), { y: r.kind === 'grow' ? 610 : 600, w: r.kind === 'grow' ? 170 : 150, h: r.kind === 'grow' ? 150 : 120, gap: 40 });
    }
    const done = view.celebrate;
    view.celebrate = async () => {
      const g = layer.querySelector('.gap');
      if (g) {
        g.innerHTML = r.kind === 'beads' ? `<g transform="translate(${gapX},${gapY})">${BEADS[r.ans](1)}</g>` : `<g transform="translate(${gapX},${gapY})">${numBead(r.ans)}</g>`;
        sfx('click');
        sparkles(stage.fx, gapX, gapY, 8, 60);
      }
      await done();
    };
    return view;
  },
};

/** For tests: the current round. */
export const peek = () => round;

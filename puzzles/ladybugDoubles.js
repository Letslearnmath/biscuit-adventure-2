// Ladybug Doubles (math: facts) — Queen Thistle's ladybugs in Mushroom Village.
//   Tier 1: count the spots on both wings (up to 5, 8, then 10 in all).
//   Tier 2 (1st grade): doubles to 20. One wing shows its spots and the other is closed; the
//           wings always match, so 7 spots on one wing means 7 + 7. Then near doubles (6 + 7).
//   Tier 3 (2nd grade): near doubles both ways (8 + 7, 9 + 10), even or odd (pair up the
//           spots), and halves: 16 spots shared the same on both wings, how many on one?
// Every number in a prompt or hint is spoken by Biscuit, so the number clips are only needed
// in her voice; Queen Thistle says only whole lines.
import { el, S, O, randInt, shuffle, pick, anim, tween, sparkles, wait } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { THISTLE } from '../characters/fairy.js';
import { choices, READ_FONT } from './kit.js';

const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const BUG = { x: 512, y: 330, rx: 180, ry: 150 };
const ROWS = [-92, -46, 0, 46, 92];
// fill order (row, column 0 = inner, 1 = outer): spreads the first few spots out nicely
const ORDER = [[1, 0], [3, 0], [2, 1], [0, 1], [4, 1], [2, 0], [1, 1], [3, 1], [0, 0], [4, 0]];
/** Centre of spot k (0..9) on a wing: side -1 = left, 1 = right. */
function spotAt(side, k) {
  const [r, c] = ORDER[k], dy = ROWS[r];
  const w = BUG.rx * Math.sqrt(1 - (dy / BUG.ry) ** 2);
  return [BUG.x + side * w * (c ? 0.68 : 0.3), BUG.y + dy];
}

let round = null, lastKey = '', turn = 0;

export default {
  id: 'ladybugDoubles',
  rounds: 5,
  skill: 'math',
  speaker: 'thistle',
  intro: 'ld_intro',
  actors: [{ def: THISTLE, x: 880, y: 612, scale: 0.66 }],

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      ${[[60, -30], [200, 40], [800, -50], [960, 30]].map(([x, l]) => `<path d="M${x - 16} 768Q${x - 16 + l * 0.2} 400 ${x + l} 128Q${x + 16 + l * 0.3} 450 ${x + 16} 768z" fill="#62b865" stroke="${O}" stroke-width="3"/>`).join('')}
      <path d="M0 560q260-40 512-20t512-10v238H0z" fill="#8fd16f"/>
      <path d="M200 494q40-80 312-86q272 6 312 86q-312 44-624 0z" fill="#62b865" ${st}/><path d="M220 488q292-52 584 0" stroke="#4f9d52" stroke-width="4" fill="none"/>`;
  },

  generate(tier, step) {
    let r;
    if (tier === 3) turn++;
    for (let k = 0; k < 12; k++) {
      if (tier === 1) {
        const max = [5, 8, 10][step - 1];
        const a = randInt(1, Math.min(5, max - 1)), b = randInt(1, Math.min(5, max - a));
        r = { kind: 'count', a, b, ans: a + b };
      } else if (tier === 2 && step < 3) {
        const n = step === 1 ? randInt(2, 6) : randInt(5, 10);
        r = { kind: 'double', a: n, b: n, ans: 2 * n };
      } else if (tier === 2) {
        const a = randInt(3, 7);
        r = { kind: 'near', a, b: a + 1, ans: 2 * a + 1 };
      } else if (step >= 2 && turn % 3 === 0) {
        const n = randInt(9, 20), a = Math.min(10, Math.ceil(n / 2) + randInt(-1, 1));
        r = { kind: 'evenodd', a, b: n - a, ans: n % 2 ? 'odd' : 'even' };
      } else if (step >= 2 && turn % 3 === 1) {
        const a = randInt(4, 10);
        r = { kind: 'half', a, b: a, total: 2 * a, ans: a };
      } else {
        const a = randInt(5, 9), near = Math.random() < 0.7, flip = near && Math.random() < 0.5;
        r = near ? { kind: 'near', a: flip ? a + 1 : a, b: flip ? a : a + 1, ans: 2 * a + 1 } : { kind: 'near', a, b: a, ans: 2 * a };
      }
      r.key = `${r.kind}${r.a},${r.b}`;
      if (r.key !== lastKey) break;
    }
    lastKey = r.key;
    if (typeof r.ans === 'number') {
      const opts = new Set([r.ans]);
      const ds = r.kind === 'half' ? [1, -1, r.a] : [1, -1, 2, -2];   // a half's tempting wrong answer is the double
      for (const d of shuffle(ds)) if (opts.size < 3 && r.ans + d >= 1 && r.ans + d <= 20) opts.add(r.ans + d);
      r.opts = [...opts].sort((m, n) => m - n);
    } else r.opts = ['even', 'odd'];
    round = r;
    return r;
  },

  check(a) { return a === round.ans; },

  prompt() {
    const r = round;
    const segs = r.kind === 'count' ? [L('ld_q_count')]
      : r.kind === 'double' ? [L('ld_q_one_wing'), Nm(r.a), L('ld_q_each_wing')]
        : r.kind === 'near' ? [Nm(r.a), L('ls_plus'), Nm(r.b, '.'), L('ld_q_in_all')]
          : r.kind === 'half' ? [L('ld_q_one_wing'), Nm(r.total), L('ld_q_half')]
            : [L('ld_q_even')];
    return { segs: [], after: (say) => say(segs, 'biscuit') };
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('ld_last')] };
    if (r.kind === 'count') {
      if (level === 1) return { segs: [], after: async (say) => { if (!(await say([L('ld_hint_count')], 'biscuit'))) return; await r.view.countAloud(say); } };
      return { segs: [], after: (say) => say([Nm(r.a), L('ls_plus'), Nm(r.b), L('dp_makes'), Nm(r.ans, '.')], 'biscuit') };
    }
    if (r.kind === 'half') {
      if (level === 1) return { segs: [], after: (say) => say([L('ld_hint_half')], 'biscuit') };
      return { segs: [], after: (say) => say([Nm(r.a), L('ls_plus'), Nm(r.a), L('dp_makes'), Nm(r.total, '.')], 'biscuit') };
    }
    if (r.kind === 'evenodd') {
      if (level === 2) r.view.pairUp();
      return { segs: [], after: (say) => say([L('ld_hint_pairs')], 'biscuit') };
    }
    if (r.kind === 'double' || r.a === r.b) {
      if (level === 1) return { segs: [], after: (say) => say([L('ld_hint_double')], 'biscuit') };
      return { segs: [], after: (say) => say([Nm(r.a), L('ls_plus'), Nm(r.a), L('dp_makes'), Nm(r.ans, '.')], 'biscuit') };
    }
    if (level === 1) return { segs: [], after: (say) => say([L('ld_hint_near'), Nm(r.a), L('ls_plus'), Nm(r.a), L('dp_makes'), Nm(2 * r.a, '.')], 'biscuit') };
    return { segs: [], after: (say) => say([Nm(2 * r.a), L('ld_one_more'), Nm(r.ans, '.')], 'biscuit') };
  },

  mount(layer, api) {
    const r = round;
    // ---- the ladybug ----
    const bug = el('g', { 'pointer-events': 'none' }, layer);
    S(`${[-1, 1].map((s) => [-60, 0, 60].map((dy) => `<path d="M${BUG.x + s * 150} ${BUG.y + dy}l${s * 70} ${dy * 0.5 + 20}" stroke="${O}" stroke-width="9" stroke-linecap="round"/>`).join('')).join('')}
      <path d="M${BUG.x - 18} 150q-20-50-50-56M${BUG.x + 18} 150q20-50 50-56" fill="none" ${st}/><circle cx="${BUG.x - 68}" cy="94" r="8" fill="#2a1a1a" ${st} stroke-width="3"/><circle cx="${BUG.x + 68}" cy="94" r="8" fill="#2a1a1a" ${st} stroke-width="3"/>
      <circle cx="${BUG.x}" cy="${BUG.y - BUG.ry + 2}" r="56" fill="#2a1a1a" ${st}/>
      <ellipse cx="${BUG.x - 22}" cy="${BUG.y - BUG.ry - 14}" rx="11" ry="13" fill="#fff"/><ellipse cx="${BUG.x + 22}" cy="${BUG.y - BUG.ry - 14}" rx="11" ry="13" fill="#fff"/>
      <circle cx="${BUG.x - 20}" cy="${BUG.y - BUG.ry - 12}" r="5" fill="#2a1a1a"/><circle cx="${BUG.x + 24}" cy="${BUG.y - BUG.ry - 12}" r="5" fill="#2a1a1a"/>
      <path d="M${BUG.x - 12} ${BUG.y - BUG.ry + 10}q12 10 24 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="${BUG.x}" cy="${BUG.y}" rx="${BUG.rx}" ry="${BUG.ry}" fill="#e2473b" stroke="${O}" stroke-width="6"/>
      <path d="M${BUG.x} ${BUG.y - BUG.ry}V${BUG.y + BUG.ry}" stroke="${O}" stroke-width="6"/>
      <path d="M${BUG.x - 120} ${BUG.y - 96}q30-26 70-30" stroke="#ff8a7a" stroke-width="10" fill="none" stroke-linecap="round"/>`, {}, bug);
    const closed = el('g', {}, bug);   // Tier 2: the other wing is closed with a question mark
    const spotsL = el('g', {}, bug);
    const spot = (side, k, cls = '') => { const [x, y] = spotAt(side, k); const c = el('circle', { cx: x, cy: y, r: 17, fill: '#2a1a1a', stroke: O, 'stroke-width': 3, class: cls }, spotsL); c.style.transformBox = 'fill-box'; c.style.transformOrigin = '50% 50%'; return c; };
    const closeWing = (side) => S(`<path d="M${BUG.x} ${BUG.y - BUG.ry}a${BUG.rx} ${BUG.ry} 0 0 ${side > 0 ? 1 : 0} 0 ${BUG.ry * 2}z" fill="#c23a30"/>
        <text x="${BUG.x + side * 90}" y="${BUG.y + 30}" text-anchor="middle" font-size="96" fill="#fff3d6" style="font-family:${READ_FONT}">?</text>`, {}, closed);
    let left = [], right = [];
    if (r.kind === 'half') { closeWing(-1); closeWing(1); }
    else left = Array.from({ length: r.a }, (_, k) => spot(-1, k));
    if (r.kind === 'double') closeWing(1);
    else if (r.kind !== 'half') right = Array.from({ length: r.b }, (_, k) => spot(1, k));
    // ---- the number sentence under the ladybug ----
    let eq = null;
    if (r.kind === 'double' || r.kind === 'near' || r.kind === 'half') {
      eq = el('text', { x: 512, y: 568, 'text-anchor': 'middle', 'font-size': 54, fill: '#3a2412', style: `font-family:${READ_FONT}` }, layer);
      eq.textContent = r.kind === 'half' ? `? + ? = ${r.total}` : `${r.a} + ${r.b} = ?`;
    }
    const pairs = el('g', { 'pointer-events': 'none' }, layer);
    const art = (v) => (cx, cy) => `<text x="${cx}" y="${cy + (typeof v === 'number' ? 20 : 16)}" text-anchor="middle" font-size="${typeof v === 'number' ? 58 : 46}" fill="#3a2412" style="font-family:${READ_FONT}">${v}</text>`;
    const view = choices(layer, api, r.opts.map((v) => ({ value: v, art: art(v) })), r.opts.indexOf(r.ans), { y: 650, w: r.kind === 'evenodd' ? 180 : 150, h: 106 });
    const pop = (c) => anim(c, [{ transform: 'scale(1)' }, { transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 380 });
    view.countAloud = async (say) => {
      const all = [...left, ...right];
      for (let k = 0; k < all.length; k++) {
        pop(all[k]);
        if (!(await say([Nm(k + 1)], 'biscuit'))) return;
      }
    };
    view.pairUp = () => {
      pairs.textContent = '';
      const all = [...left, ...right].map((c) => [+c.getAttribute('cx'), +c.getAttribute('cy')]);
      for (let k = 0; k + 1 < all.length; k += 2) {
        const [[x1, y1], [x2, y2]] = [all[k], all[k + 1]];
        S(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#ffd54a" stroke-width="7" stroke-linecap="round"/>`, {}, pairs);
      }
      if (all.length % 2) { const [x, y] = all[all.length - 1]; S(`<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="#ffd54a" stroke-width="6" stroke-dasharray="6 6"/>`, {}, pairs); }
    };
    const done = view.celebrate;
    view.celebrate = async () => {
      if (r.kind === 'double' || r.kind === 'half') {
        closed.textContent = '';
        for (let k = 0; k < r.b; k++) {
          if (r.kind === 'half') pop(spot(-1, k));
          pop(spot(1, k)); sfx('note', k); await wait(r.kind === 'half' ? 90 : 120);
        }
      }
      if (eq) eq.textContent = `${r.a} + ${r.b} = ${r.a + r.b}`;
      if (r.kind === 'evenodd') view.pairUp();
      sfx('whoosh');
      await Promise.all([done(), anim(bug, [{ transform: 'translateY(0)' }, { transform: 'translateY(-30px)' }, { transform: 'translateY(0)' }], { duration: 600 })]);
      sparkles(stage.fx, BUG.x, BUG.y - 60, 10, 160);
    };
    r.view = view;
    return view;
  },
};

/** For tests: the current round. */
export const peek = () => round;

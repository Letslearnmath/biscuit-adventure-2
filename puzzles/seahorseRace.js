// Seahorse Race (math: fact fluency) — Sir Bubbles at the Reef Gate.
// Three seahorses race along the reef. Every right answer sends Biscuit's seahorse (the one
// with the star flag) further along, and after the last one it always crosses the finish line
// first. It is never a race to lose: answering quickly only adds a trail of bubbles and a
// bigger splash (design doc).
//   Tier 1 (K): add within 5. Step 1 with dots under the numbers; steps 2-3 numbers only
//           (step 3 includes adding 0).
//   Tier 2 (1st grade): step 1 facts within 10; step 2 pairs that make 10 (7 + ? = 10);
//           step 3 adding and taking away within 10.
//   Tier 3 (2nd grade): step 1 facts within 20 that cross ten (8 + 5); step 2 missing addends
//           (8 + ? = 13); step 3 taking away within 20 (14 - 6) and missing addends mixed.
// Every number in a prompt or hint is spoken by Biscuit; Sir Bubbles says only whole lines.
import { el, S, O, randInt, shuffle, anim, tween, sparkles, wait, pick } from '../engine/svg.js';
import { L, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { SIR_BUBBLES, seahorse } from '../characters/mermaid.js';
import { choices, READ_FONT } from './kit.js';

const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const START = 170, FINISH = 860, LANES = [168, 288, 408], ROUNDS = 5;
let round = null, lastKey = '', pos = [0, 0, 0], quick = 0;

export default {
  id: 'seahorseRace',
  rounds: ROUNDS,
  skill: 'math',
  speaker: 'sirBubbles',
  intro: 'sr_intro',
  actors: [{ def: SIR_BUBBLES, x: 946, y: 620, scale: 0.46 }],

  background() {
    return `<defs><linearGradient id="srSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc3ec"/><stop offset="1" stop-color="#2a6fae"/></linearGradient></defs>
      <rect width="1024" height="768" fill="url(#srSea)"/>
      ${[[120, 60], [420, 80], [700, 70]].map(([x, w], i) => `<path d="M${x} 0h${w}l${90 + i * 10} 600h-${w + 70}z" fill="#fff" opacity=".07"/>`).join('')}
      ${LANES.map((y) => `<path d="M${START - 40} ${y + 40}H${FINISH + 40}" stroke="#fff" stroke-width="4" stroke-dasharray="14 12" opacity=".45"/>`).join('')}
      <!-- the finish line: a checked seaweed banner -->
      <rect x="${FINISH + 30}" y="110" width="22" height="350" fill="#fffaf0" ${st}/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="${FINISH + 30 + (i % 2) * 11}" y="${110 + i * 30}" width="11" height="30" fill="#3a3240"/>`).join('')}
      <path d="M${START - 60} 110v350" stroke="#fffaf0" stroke-width="6" stroke-dasharray="10 10" opacity=".6"/>
      <path d="M0 610q120-18 260-6t260 4 260-8 244 6v162H0z" fill="#f2d9a0" ${st} stroke-width="5"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 20; k++) {
      let a, b, op = '+', missing = false;
      if (tier === 1) {
        const lo = step === 3 ? 0 : 1;
        a = randInt(lo, 4); b = randInt(lo, 5 - a);
        if (a + b === 0) continue;
      } else if (tier === 2) {
        if (step === 1) { a = randInt(2, 8); b = randInt(1, 10 - a); }
        else if (step === 2) { a = randInt(1, 9); b = 10 - a; missing = true; }
        else if (Math.random() < 0.5) { a = randInt(3, 8); b = randInt(1, 10 - a); }
        else { a = randInt(4, 10); b = randInt(1, a - 1); op = '-'; }
      } else if (step === 1) { a = randInt(5, 9); b = randInt(11 - a, 9); }
      else if (step === 2 || Math.random() < 0.4) { a = randInt(4, 12); b = randInt(Math.max(2, 11 - a), Math.min(9, 20 - a)); missing = true; }
      else { a = randInt(11, 19); b = randInt(a - 9, 9); op = '-'; }
      const c = op === '+' ? a + b : a - b;
      r = { tier, step, a, b, c, op, missing, ans: missing ? b : c, key: `${a}${op}${b}${missing}` };
      if (r.key !== lastKey) break;
    }
    lastKey = r.key;
    const max = tier === 1 ? 5 : tier === 2 ? 10 : 20;
    const opts = new Set([r.ans]);
    for (const d of shuffle([1, -1, 2, -2])) if (opts.size < 3 && r.ans + d >= 0 && r.ans + d <= max + 2) opts.add(r.ans + d);
    r.opts = [...opts].sort((x, y) => x - y);
    r.dots = tier === 1 && step === 1;
    r.t0 = Date.now();
    round = r;
    return r;
  },

  check(a) { return a === round.ans; },

  prompt() {
    const r = round;
    const segs = r.missing
      ? [Nm(r.a), L('ls_plus'), L('sr_what_number'), L('dp_makes'), Nm(r.c, '?')]
      : [L('sr_what_is'), Nm(r.a), L(r.op === '+' ? 'ls_plus' : 'tp_minus'), Nm(r.b, '?')];
    return { segs: [], after: (say) => say(segs, 'biscuit') };
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('sr_last')] };
    let segs;
    if (r.missing) segs = [L('sr_start_at'), Nm(r.a, '.'), L('sr_count_up'), Nm(r.c, '.')];
    else if (r.op === '-') segs = [L('sr_start_at'), Nm(r.a), L('sr_count_back'), Nm(r.b, '.')];
    else { const big = Math.max(r.a, r.b), small = Math.min(r.a, r.b); segs = [L('sr_start_at'), Nm(big), L('sr_count_on'), Nm(small, '.')]; }
    if (level === 2 && r.tier === 3 && !r.missing && r.op === '+') segs = [L('sr_make_ten')];
    return { segs: [], after: (say) => say(segs, 'biscuit') };
  },

  mount(layer, api) {
    const r = round;
    r.t0 = Date.now();
    if (api.round === 0) { pos = [0, 0, 0]; quick = 0; }
    // the racers: friends in the top and bottom lanes, Biscuit's seahorse in the middle
    const colors = [['#5fd0c4', '#f49ac1'], ['#ffb347', '#ffd54a'], ['#c9a0f0', '#7fe0a0']];
    const racers = LANES.map((y, i) => {
      const g = el('g', { 'pointer-events': 'none' }, layer);
      S(`<g class="bob" style="animation-duration:${2 + i * 0.3}s"><g transform="scale(.8)">${seahorse(...colors[i])}
        ${i === 1 ? `<path d="M-4-120v-34" stroke="${O}" stroke-width="3"/><path d="M-4-154l26 8-26 8z" fill="#e2473b" ${st} stroke-width="2.500"/><path d="M5-146l2 3 3 0-2 2 1 3-3-2-3 2 1-3-2-2 3 0z" fill="#ffd54a"/>` : ''}</g></g>`, {}, g);
      return g;
    });
    const xAt = (p) => START + (FINISH - START) * (p / ROUNDS);
    const place = () => racers.forEach((g, i) => g.setAttribute('transform', `translate(${xAt(pos[i])},${LANES[i] + 40})`));
    place();
    const trail = el('g', { 'pointer-events': 'none' }, layer);
    // the fact card
    const text = r.missing ? `${r.a} + ? = ${r.c}` : `${r.a} ${r.op === '+' ? '+' : '−'} ${r.b} = ?`;
    S(`<rect x="342" y="512" width="340" height="72" rx="20" fill="#fffaf0" ${st}/>
      <text x="512" y="563" text-anchor="middle" font-size="50" fill="#3a2412" style="font-family:${READ_FONT}">${text}</text>`, { 'pointer-events': 'none' }, layer);
    if (r.dots) {
      const dots = (n, cx) => Array.from({ length: n }, (_, k) => `<circle cx="${cx + (k - (n - 1) / 2) * 22}" cy="486" r="8" fill="#fffaf0" ${st} stroke-width="2"/>`).join('');
      S(`<rect x="342" y="464" width="340" height="44" rx="14" fill="#fffaf0" opacity=".85"/>${dots(r.a, 432)}${dots(r.b, 592)}`, { 'pointer-events': 'none' }, layer);
    }
    const bubble = (v) => (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="46" fill="#dff3ff" stroke="${O}" stroke-width="3"/><path d="M${cx - 26} ${cy - 18}q8-12 22-14" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>
      <text x="${cx}" y="${cy + 17}" text-anchor="middle" font-size="48" fill="#3a2412" style="font-family:${READ_FONT}">${v}</text>`;
    const view = choices(layer, api, r.opts.map((v) => ({ value: v, art: bubble(v) })), r.opts.indexOf(r.ans), { y: 654, w: 130, h: 104, gap: 40 });
    const done = view.celebrate;
    view.celebrate = async () => {
      const fast = Date.now() - r.t0 < 9000;
      if (fast) quick++;
      const from = pos.slice();
      pos[1] = Math.min(ROUNDS, pos[1] + 1);
      pos[0] = Math.min(ROUNDS - 0.3, pos[0] + 0.8 + Math.random() * 0.15);
      pos[2] = Math.min(ROUNDS - 0.3, pos[2] + 0.75 + Math.random() * 0.15);
      sfx(fast ? 'whoosh' : 'pop');
      const b0 = xAt(from[1]);
      await tween(fast ? 650 : 900, (t) => {
        racers.forEach((g, i) => g.setAttribute('transform', `translate(${xAt(from[i] + (pos[i] - from[i]) * t)},${LANES[i] + 40})`));
        if (fast && Math.random() < 0.6) {
          const x = b0 + (xAt(pos[1]) - b0) * t;
          S(`<circle cx="${x - 30}" cy="${LANES[1] - 10 + Math.random() * 40}" r="${4 + Math.random() * 6}" fill="#dff3ff" fill-opacity=".6" stroke="#fff" stroke-width="2"/>`, {}, trail);
        }
      });
      if (pos[1] >= ROUNDS) {
        sfx('tada');
        sparkles(stage.fx, FINISH + 40, LANES[1], quick >= 3 ? 24 : 14, quick >= 3 ? 200 : 120);
      }
      await done();
    };
    return view;
  },
};

/** For tests: the current round. */
export const peek = () => round;

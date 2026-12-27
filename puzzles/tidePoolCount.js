// Numbers and words inside prompts are spoken by Biscuit (her clips); Sandy says whole lines.
// Tide Pool Count (math) — Sandy the Hermit Crab's tide pool on the Beach.
// Little creatures sit in the pool in two ten-frames (rows of five), so children can see
// fives and tens. A wave brings some more or takes some away; the child taps the answer.
//   Tier 1: one more / one less, to 10.
//   Tier 2 (1st grade): add and subtract with the number sentence on a sign: within 10, then
//           to 20 crossing ten (8 + 6), then a missing part (8 + ? = 15).
//   Tier 3 (2nd grade): spoken word problems, no sign: to 20 crossing ten, then "how many came /
//           went?" (a missing part), then two steps (more come, then some leave).
import { el, S, O, pick, randInt, shuffle, anim, tween, sparkles, wait } from '../engine/svg.js';
import { L, Wd, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { CRITTERS } from '../data/words.js';
import { SANDY } from '../characters/coast.js';
import { choices, READ_FONT } from './kit.js';

// ---- the creatures (centred on 0,0, about 44 across) ----
const ART = {
  starfish: `<path d="M0-22l6 13 14 2-10 10 3 15-13-7-13 7 3-15-10-10 14-2z" fill="#ff9a5a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="-3" cy="-2" r="1.800" fill="${O}"/><circle cx="4" cy="-2" r="1.800" fill="${O}"/>`,
  crab: `<path d="M-16 4l-8 8M16 4l8 8M-12 8l-4 10M12 8l4 10" stroke="${O}" stroke-width="3" stroke-linecap="round"/><ellipse cy="0" rx="18" ry="12" fill="#e2563b" stroke="${O}" stroke-width="3"/>
    <path d="M-16-6q-10-12-4-18q6 2 6 8M16-6q10-12 4-18q-6 2-6 8" fill="#e2563b" stroke="${O}" stroke-width="2.500"/><circle cx="-5" cy="-4" r="2.500" fill="${O}"/><circle cx="5" cy="-4" r="2.500" fill="${O}"/>`,
  shell: `<path d="M0 16l-18-16q-2-16 18-20q20 4 18 20z" fill="#ffc2d4" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M0 14v-30M-9 10l-5-22M9 10l5-22" stroke="#e57b98" stroke-width="2.500" stroke-linecap="round"/>`,
  snail: `<path d="M-20 12h34q8 0 8-8l-4-4" fill="#c9e88a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="-4" cy="-2" r="14" fill="#c98f5a" stroke="${O}" stroke-width="3"/>
    <path d="M-4-2m-6 0a6 6 0 1 0 12 0a3 3 0 1 0-6 0" fill="none" stroke="${O}" stroke-width="2.500"/><path d="M16 4l2-14M20 4l6-12" stroke="${O}" stroke-width="2.500" stroke-linecap="round"/>`,
  fish: `<path d="M-14 0l-10-9v18z" fill="#7cc8f2" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><ellipse rx="16" ry="10" fill="#7cc8f2" stroke="${O}" stroke-width="3"/><circle cx="7" cy="-2" r="2.500" fill="${O}"/>`,
};
const POOL = { x: 512, y: 380, rx: 330, ry: 132 };
/** Spot i in the pool: two ten-frames side by side, each 5 across and 2 down. */
const spot = (i) => {
  const f = Math.floor(i / 10), k = i % 10;
  return [POOL.x - 305 + f * 320 + (k % 5) * 58 + 29, POOL.y - 36 + Math.floor(k / 5) * 72];
};
let round = null, lastKey = '';

export default {
  id: 'tidePoolCount',
  rounds: 5,
  skill: 'math',
  intro: 'tp_intro',
  speaker: 'sandy',
  actors: [{ def: SANDY, x: 900, y: 610, scale: 0.95 }],

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 150q256-20 512 0t512 0v90H0z" fill="#5fb2e8"/><path d="M0 200q128-14 256 0t256 0 256 0 256 0" fill="none" stroke="#d6f1ff" stroke-width="5"/>
      <path d="M0 230q512-40 1024 0v538H0z" fill="#f1dfb8"/>
      ${[[90, 300, 70], [912, 296, 48], [120, 520, 50], [930, 470, 40]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#a9a39a" stroke="${O}" stroke-width="4"/>`).join('')}
      <ellipse cx="${POOL.x}" cy="${POOL.y + 8}" rx="${POOL.rx + 20}" ry="${POOL.ry + 18}" fill="#a9a39a" stroke="${O}" stroke-width="5"/>
      <ellipse cx="${POOL.x}" cy="${POOL.y}" rx="${POOL.rx}" ry="${POOL.ry}" fill="#7cc8f2" stroke="#4a9fd0" stroke-width="5"/>
      ${[0, 1].map((f) => `<rect x="${POOL.x - 305 + f * 320}" y="${POOL.y - 72}" width="290" height="144" rx="10" fill="#9fd8f6" fill-opacity=".35" stroke="#d6f1ff" stroke-width="3"/>
        <path d="M${POOL.x - 305 + f * 320} ${POOL.y}h290${[1, 2, 3, 4].map((c) => `M${POOL.x - 305 + f * 320 + c * 58} ${POOL.y - 72}v144`).join('')}" stroke="#d6f1ff" stroke-width="2"/>`).join('')}`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      const [one, many] = pick(CRITTERS);
      const op = pick(['+', '-']);
      let a, b, kind = 'one', c = 0;
      if (tier === 1) {
        b = 1;
        const top = step === 1 ? 5 : 10;
        a = op === '+' ? randInt(2, top - 1) : randInt(2, top);
      } else if (tier === 2 && step === 1) {
        if (op === '+') { a = randInt(2, 8); b = randInt(2, 10 - a); } else { a = randInt(5, 10); b = randInt(2, a - 2); }
      } else if ((tier === 2 && step === 2) || (tier === 3 && step === 1)) {   // to 20, crossing ten
        if (op === '+') { a = randInt(5, 9); b = randInt(11 - a, Math.min(9, 20 - a)); } else { a = randInt(11, 18); b = randInt(a - 9, 9); }
      } else if (tier === 2 || step === 2) {                                   // how many came (or went)?
        kind = 'missing';
        if (op === '+') { a = randInt(4, 11); b = randInt(3, Math.min(9, 20 - a)); } else { a = randInt(11, 20); b = randInt(3, 9); }
      } else {                                                                  // two steps: more come, then some leave
        kind = 'two';
        a = randInt(4, 10); b = randInt(3, Math.min(8, 20 - a)); c = randInt(2, Math.min(8, a + b - 2));
      }
      const answer = kind === 'two' ? a + b - c : kind === 'missing' ? b : op === '+' ? a + b : a - b;
      r = { tier, op: kind === 'two' ? '+' : op, a, b, c, kind, answer, one, many, key: `${kind}${op}${a}${b}${c}` };
      r.end = kind === 'two' ? a + b - c : r.op === '+' ? a + b : a - b;   // how many are in the pool at the end
      if (r.key !== lastKey) break;
    }
    lastKey = r.key;
    const n = step === 1 ? 3 : 4, max = tier === 1 ? 10 : 20;
    const ds = shuffle([1, -1, 2, -2, 3, r.b === 1 ? 0 : -3].map((d) => r.answer + d).filter((v) => v >= 0 && v <= max && v !== r.answer));
    // the tempting wrong answers: forgot to change it / added instead of finding the part / did only one step
    const lure = r.kind === 'missing' ? r.end : r.kind === 'two' ? r.a + r.b : r.a;
    if (tier > 1 && !ds.includes(lure) && lure !== r.answer && lure <= max) ds.unshift(lure);
    r.choices = shuffle([r.answer, ...[...new Set(ds)].slice(0, n - 1)]).sort((x, y) => x - y);
    round = r;
    return r;
  },

  check(a) { return a === round.answer; },

  prompt(ri) {
    const { tier, op, a, b, c, kind, end, many, one, view } = round;
    const name = (n) => Wd(n === 1 ? one : many, '.');
    const first = [L(ri === 0 && tier === 3 ? 'tp_wp_have' : a === 1 ? 'tp_there_is' : 'tp_there_are'), Nm(a), name(a)];
    return {
      segs: [],
      async after(say) {
        view.reset();
        if (!(await say(first, 'biscuit'))) return;
        if (tier === 1) { view.wave(0); await say([L(op === '+' ? 'tp_one_more' : 'tp_one_less')]); return; }
        if (kind === 'missing') {
          const wave = view.wave(0);
          if (!(await say([L(op === '+' ? 'tp_some_more' : 'tp_some_away'), Nm(end, '.'), L(op === '+' ? 'tp_how_many_came' : 'tp_how_many_went')], 'biscuit'))) return;
          await wave;
          return;
        }
        if (kind === 'two') {
          let wave = view.wave(0);
          if (!(await say([L('tp_wave_brings'), Nm(b), L('tp_more')], 'biscuit'))) return;
          await wave;
          wave = view.wave(1);
          if (!(await say([L('tp_then_takes'), Nm(c), L('tp_away'), L('tp_how_many_now')], 'biscuit'))) return;
          await wave;
          return;
        }
        const wave = view.wave(0);
        if (!(await say(op === '+' ? [L('tp_wave_brings'), Nm(b), L('tp_more_now')] : [L('tp_wave_takes'), Nm(b), L('tp_away_left')], 'biscuit'))) return;
        await wave;
      },
    };
  },

  hint(level) {
    const { tier, op, a, b, c, kind, end, answer, view } = round;
    if (level >= 3) return { segs: [L('tp_last')] };
    view.settle();
    if (kind === 'missing') {
      // count the ones that came (or went), from a up (or down) to the end
      if (level === 2) {
        return { segs: [], after: (say) => say(op === '+' ? [Nm(a), L('ls_plus'), Nm(b), L('dp_makes'), Nm(end, '.')] : [Nm(a), L('tp_minus'), Nm(b), L('dp_makes'), Nm(end, '.')], 'biscuit') };
      }
      return {
        segs: [],
        async after(say) {
          if (!(await say([L('tp_start_at'), Nm(a, '.')], 'biscuit'))) return;
          for (let i = 1; i <= b; i++) {
            const n = op === '+' ? a + i : a - i;
            view.pulse(op === '+' ? n - 1 : n, op === '-');
            if (!(await say([Nm(n, i === b ? '.' : ',')], 'biscuit'))) return;
          }
        },
      };
    }
    if (level === 2 || tier === 1) {
      // count everything in the pool now, one by one
      return {
        segs: [L('tp_count_with_me')],
        async after(say) { for (let i = 0; i < end; i++) { view.pulse(i); if (!(await say([Nm(i + 1, i === end - 1 ? '!' : ',')], 'biscuit'))) return; } },
      };
    }
    if (kind === 'two') return { segs: [], after: (say) => say([Nm(a), L('ls_plus'), Nm(b), L('dp_makes'), Nm(a + b, '.'), L('tp_then_minus'), Nm(c, '.')], 'biscuit') };
    // level 1 at tiers 2-3: count on (or back) from the first number
    return {
      segs: [],
      async after(say) {
        if (!(await say([L('tp_start_at'), Nm(a, '.')], 'biscuit'))) return;
        for (let i = 1; i <= b; i++) {
          const n = op === '+' ? a + i : a - i;
          view.pulse(op === '+' ? n - 1 : n, op === '-');
          if (!(await say([Nm(n, i === b ? '.' : ',')], 'biscuit'))) return;
        }
      },
    };
  },

  mount(layer, api) {
    const { tier, op, a, b, kind, answer } = round;
    const crit = round.one;
    // the waves in order: [op, how many]; the pool holds `cur` after each one
    const ops = kind === 'two' ? [['+', b], ['-', round.c]] : [[op, b]];
    const counts = [a]; ops.forEach(([o, n]) => counts.push(counts[counts.length - 1] + (o === '+' ? n : -n)));
    const total = Math.max(...counts);
    const crowd = el('g', {}, layer);
    const nodes = Array.from({ length: total }, (_, i) => {
      const g = el('g', {}, crowd);
      S(ART[crit], { transform: 'scale(1.3)' }, g);
      g.home = spot(i);
      return g;
    });
    const moversOf = (k) => { const [o, n] = ops[k], cur = counts[k]; return o === '+' ? nodes.slice(cur, cur + n) : nodes.slice(cur - n, cur); };
    const put = (g, x, y, o = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`); g.style.opacity = o; };
    const OUT = [1100, 220];      // off to the sea, top right
    let token = 0;
    const showCount = (n) => nodes.forEach((g, i) => (i < n ? put(g, ...g.home) : put(g, OUT[0] + (i - n) * 40, OUT[1], 0)));
    const reset = () => { token++; showCount(a); };
    const settle = () => { token++; showCount(counts[counts.length - 1]); if (ops.some(([o]) => o === '-')) nodes.forEach((g, i) => { if (i >= counts[counts.length - 1]) put(g, ...g.home, 0); }); };
    /** Wave k: its movers ride in from (or out to) the sea. */
    const wave = async (k = 0) => {
      const my = ++token;
      const [o] = ops[k], movers = moversOf(k);
      showCount(counts[k]);
      sfx('splash');
      const foam = S(`<path d="M-40 0q60-40 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0v-40h-1080z" fill="#d6f1ff" opacity=".85"/>`, { 'pointer-events': 'none' }, layer);
      tween(1400, (t) => foam.setAttribute('transform', `translate(0,${150 + Math.sin(Math.PI * t) * 80})`)).then(() => foam.remove());
      await Promise.all(movers.map((g, i) => wait(i * 120).then(() => my === token && tween(800, (t) => {
        if (my !== token) return;
        const [hx, hy] = g.home;
        if (o === '+') put(g, OUT[0] + (hx - OUT[0]) * t, OUT[1] + (hy - OUT[1]) * t - Math.sin(Math.PI * t) * 60, Math.min(1, t * 3));
        else put(g, hx + (OUT[0] - hx) * t, hy + (OUT[1] - hy) * t - Math.sin(Math.PI * t) * 60, 1 - t);
      }))));
      if (my === token) { token++; showCount(counts[k + 1]); }
    };
    // the number sentence (tier 2)
    if (tier === 2) {
      const sum = kind === 'missing' ? `${a} ${op === '+' ? '+' : '−'} ? = ${round.end}` : `${a} ${op === '+' ? '+' : '−'} ${b} = ?`;
      S(`<rect x="342" y="112" width="340" height="86" rx="18" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
        <text x="512" y="174" text-anchor="middle" font-size="58" fill="#3a2412" style="font-family:${READ_FONT}">${sum}</text>`, { 'pointer-events': 'none' }, layer);
    }
    reset();
    const pulse = (i, gone) => {
      const g = nodes[i];
      if (!g) return;
      if (gone) g.style.opacity = 0.35;
      sfx('note', i % 8);
      anim(g, [{ transform: `translate(${g.home[0]}px,${g.home[1]}px) scale(1)` }, { transform: `translate(${g.home[0]}px,${g.home[1] - 14}px) scale(1.35)` }, { transform: `translate(${g.home[0]}px,${g.home[1]}px) scale(1)` }], { duration: 380 });
    };
    round.view = { reset, wave, settle, pulse };
    const right = round.choices.indexOf(answer);
    const c = choices(layer, api, round.choices.map((v) => ({ value: v, art: (x, y) => `<text x="${x}" y="${y + 22}" text-anchor="middle" font-size="64" fill="#3a2412" style="font-family:${READ_FONT}">${v}</text>` })),
      right, { y: 650, w: 124, h: 108, gap: 28 });
    return {
      ...c,
      async celebrate() {
        settle();
        sparkles(stage.fx, POOL.x, POOL.y, 12, 200);
        await Promise.all([c.celebrate(), ...nodes.filter((g) => g.style.opacity !== '0').map((g, i) => anim(g, [{ transform: `translate(${g.home[0]}px,${g.home[1]}px)` }, { transform: `translate(${g.home[0]}px,${g.home[1] - 20}px)` }, { transform: `translate(${g.home[0]}px,${g.home[1]}px)` }], { duration: 400, delay: i * 30 }))]);
      },
      nudge() { c.nudge(); },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

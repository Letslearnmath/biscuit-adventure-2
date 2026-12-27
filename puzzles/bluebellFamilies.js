// Bluebell Word Families (phonics) — Fennimore's bluebells at Dewdrop Pond.
//   Tier 1: ring every bell that rhymes with a word (pictures; the word is spoken).
//   Tier 2: word families -at, -ig, -op. The sign shows one family word with its ending
//           coloured; ring the bells whose words are in the same family.
//           Steps 2-3: blend families -ack, -ill, -ump (black, spill, stump) with look-alike lures.
//   Tier 3: longer families -ake, -ight, -ing, the same way. Steps 2-3: vowel-team families
//           -ain, -eet, -oat (train, street, float) with look-alike lures (ran, fat, bat).
// Each right bell is one step ('more'); the round ends when every family bell has rung.
// Every word in a prompt or hint is spoken by Biscuit, so the word clips are only needed in
// her voice; Fennimore says only whole lines.
import { el, S, O, pick, shuffle, anim, sparkles, flash } from '../engine/svg.js';
import { L, Wd } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { SPELL_RHYMES, BELL_FAMILIES, BELL_EXTRAS } from '../data/words.js';
import { pic } from '../data/pictures.js';
import { FENNIMORE } from '../characters/fennimore.js';
import { glow, READ_FONT } from './kit.js';

const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const BELL_Y = 272;
let round = null, lastKey = '', saidMore = false;

/** The ending of a family word, e.g. cat -> at, bright -> ight. */
const ending = (w, fam) => (fam && w.endsWith(fam) ? fam : w.slice(-2));

export default {
  id: 'bluebellFamilies',
  rounds: 5,
  skill: 'reading',
  speaker: 'fennimore',
  intro: 'bb_intro',
  actors: [{ def: FENNIMORE, x: 912, y: 614, scale: 0.55 }],

  background() {
    return `<defs><linearGradient id="bbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6ab8"/><stop offset=".7" stop-color="#e8a0c0"/><stop offset="1" stop-color="#ffd9a8"/></linearGradient></defs>
      <rect width="1024" height="768" fill="url(#bbSky)"/>
      ${[[90, 60], [300, 40], [700, 50], [880, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" class="twinkle"/>`).join('')}
      <path d="M0 600q260-30 512-14t512-6v188H0z" fill="#8fd16f"/>
      <ellipse cx="520" cy="660" rx="320" ry="40" fill="#5fb2e8" ${st}/><ellipse cx="520" cy="656" rx="280" ry="26" fill="#7cc8f2"/>
      <path d="M40 640Q60 250 512 232T984 640" fill="none" stroke="${O}" stroke-width="18" stroke-linecap="round"/>
      <path d="M40 640Q60 250 512 232T984 640" fill="none" stroke="#4f9d52" stroke-width="11" stroke-linecap="round"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      if (tier === 1) {
        const groups = SPELL_RHYMES.filter((g) => g.length >= (step === 1 ? 2 : 3));
        const g = shuffle(pick(groups).slice()), target = g[0];
        const rights = g.slice(1, 1 + Math.min(2, g.length - 1));
        const others = shuffle(SPELL_RHYMES.filter((h) => !h.includes(target)).flat()).filter((w) => !rights.includes(w));
        const n = step === 1 ? 4 : 5;
        r = { tier, target, fam: null, rights, words: shuffle([...rights, ...others.slice(0, n - rights.length)]) };
      } else {
        const set = step > 1 ? `${tier}b` : tier;
        const fams = BELL_FAMILIES[set], fam = pick(Object.keys(fams));
        const g = shuffle(fams[fam].slice()), target = g[0];
        const nr = step === 1 ? 2 : 3;
        const rights = g.slice(1, 1 + nr);
        const pool = shuffle([...Object.entries(fams).filter(([f]) => f !== fam).flatMap(([, ws]) => ws), ...BELL_EXTRAS[set]]);
        const n = step === 1 ? 4 : 5;
        r = { tier, target, fam, rights, words: shuffle([...rights, ...pool.slice(0, n - rights.length)]) };
      }
      r.key = r.target;
      if (r.key !== lastKey) break;
    }
    lastKey = r.key;
    r.rung = [];
    round = r;
    return r;
  },

  check(i) {
    const r = round, w = r.words[i];
    if (!r.rights.includes(w) || r.rung.includes(w)) return false;
    r.rung.push(w);
    return r.rung.length >= r.rights.length ? true : 'more';
  },

  prompt() {
    const r = round;
    return { segs: [], after: (say) => say([L(r.tier === 1 ? 'bb_q_rhyme' : 'bb_q_family'), Wd(r.target, '.')], 'biscuit') };
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('bb_last')] };
    const next = r.rights.find((w) => !r.rung.includes(w));
    if (level === 2) return { segs: [], after: (say) => say([Wd(r.target), L('bb_rhymes'), Wd(next, '.')], 'biscuit') };
    if (r.tier === 1) return { segs: [], after: (say) => say([L('bb_listen'), Wd(r.target, '.')], 'biscuit') };
    r.view.showEnd();
    return { segs: [], after: (say) => say([L('bb_look_end')], 'biscuit') };
  },

  mount(layer, api) {
    const r = round;
    // ---- the sign: a picture (Tier 1) or the family word with its ending coloured ----
    const sign = el('g', { 'pointer-events': 'none' }, layer);
    const signFor = (showEnd) => {
      sign.textContent = '';
      if (r.tier === 1) {
        S(`<rect x="447" y="80" width="130" height="122" rx="22" fill="#fffaf0" stroke="${O}" stroke-width="5"/>${pic(r.target, 462, 91, 100)}`, {}, sign);
        return;
      }
      const e = ending(r.target, r.fam), base = r.target.slice(0, r.target.length - e.length);
      S(`<rect x="382" y="84" width="260" height="112" rx="22" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
        <text x="512" y="158" text-anchor="middle" font-size="62" fill="#3a2412" style="font-family:${READ_FONT}">${base}<tspan fill="${showEnd ? '#7a4fb0' : '#3a2412'}">${e}</tspan></text>
        ${showEnd ? `<text x="512" y="188" text-anchor="middle" font-size="24" fill="#7a4fb0" style="font-family:${READ_FONT}">-${e}</text>` : ''}`, {}, sign);
    };
    signFor(false);
    // ---- the bells ----
    const n = r.words.length, gap = n === 4 ? 180 : 150;
    const xs = r.words.map((_, i) => 512 + (i - (n - 1) / 2) * gap);
    // y of the arching stem above x (the two quadratic curves drawn in background())
    const arcY = (x) => {
      const seg = x <= 512 ? [[40, 640], [60, 250], [512, 232]] : [[512, 232], [964, 214], [984, 640]];
      let best = 0, bd = 1e9;
      for (let t = 0; t <= 1; t += 0.005) {
        const q = (k) => (1 - t) ** 2 * seg[0][k] + 2 * t * (1 - t) * seg[1][k] + t * t * seg[2][k];
        if (Math.abs(q(0) - x) < bd) { bd = Math.abs(q(0) - x); best = q(1); }
      }
      return best;
    };
    const bells = r.words.map((w, i) => {
      const x = xs[i], top = arcY(x);
      const g = S(`<path d="M${x} ${top}V${BELL_Y + 30}" stroke="${O}" stroke-width="5"/>
        <g class="bellbody" style="transform-origin:${x}px ${BELL_Y + 30}px">
          <path d="M${x - 50} ${BELL_Y + 136}q0-104 50-104t50 104l-12-9-13 11-12-11-13 11-13-11-12 11-13-11z" fill="#7fa6ff" ${st} stroke-width="5"/>
          <path d="M${x - 26} ${BELL_Y + 70}q8-20 24-24" stroke="#cfe0ff" stroke-width="7" fill="none" stroke-linecap="round"/>
          <circle cx="${x}" cy="${BELL_Y + 142}" r="11" fill="#ffd54a" ${st} stroke-width="3"/>
        </g>
        ${r.tier === 1
          ? `<circle cx="${x}" cy="${BELL_Y + 222}" r="58" fill="#fffaf0" stroke="${O}" stroke-width="4"/>${pic(w, x - 44, BELL_Y + 178, 88)}`
          : `<rect x="${x - 66}" y="${BELL_Y + 172}" width="132" height="66" rx="16" fill="#fffaf0" stroke="${O}" stroke-width="4"/>
             <text class="bw" x="${x}" y="${BELL_Y + 218}" text-anchor="middle" font-size="${w.length > 5 ? 34 : 40}" fill="#3a2412" style="font-family:${READ_FONT}">${w}</text>`}
        <rect x="${x - gap / 2 + 6}" y="${BELL_Y + 20}" width="${gap - 12}" height="270" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.cx = x;
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (r.rung.includes(w) || g.classList.contains('dim')) return;
        last = i;
        api.answer(i);
      });
      return g;
    });
    let last = -1;
    const ring = (i) => {
      const b = bells[i].querySelector('.bellbody');
      anim(b, [0, 18, -14, 9, -5, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 900 });
    };
    const markRung = (i) => {
      ring(i);
      const b = bells[i].querySelector('.bellbody path');
      b.setAttribute('fill', '#ffd54a');
      sparkles(stage.fx, xs[i], BELL_Y + 90, 8, 60);
      layer.querySelectorAll('.hintglow').forEach((x) => x.remove());
      bells.forEach((g) => g.classList.remove('dim'));
    };
    const view = {
      step() {
        markRung(last);
        if (!saidMore) { saidMore = true; api.say([L('bb_more')], 'biscuit'); }
      },
      wrong() { if (last >= 0) { flash(bells[last], 'shake', 400); sfx('boing'); } },
      scaffold(level) {
        const next = r.rights.find((w) => !r.rung.includes(w)), i = r.words.indexOf(next);
        if (level >= 2 && !layer.querySelector('.hintglow')) glow(layer, xs[i], BELL_Y + 120, 84, bells[0]);
        if (level >= 3) bells.forEach((g, k) => { if (k !== i && !r.rung.includes(r.words[k])) g.classList.add('dim'); });
      },
      showEnd() { signFor(true); },
      async celebrate() {
        markRung(last);
        signFor(r.tier > 1);
        await Promise.all(r.rights.map((w, k) => new Promise((res) => setTimeout(() => { ring(r.words.indexOf(w)); sfx('note', k + 2); res(); }, k * 220))));
        await anim(sign, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 500, origin: '512px 140px' });
      },
      nudge() { bells.forEach((b, i) => setTimeout(() => ring(i), i * 140)); },
    };
    r.view = view;
    return view;
  },
};

/** For tests: the current round. */
export const peek = () => round;

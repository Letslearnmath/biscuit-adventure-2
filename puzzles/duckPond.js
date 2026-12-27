// Duck Pond (reading, words) — a carnival game on the Midway. Ducks bob along a stream, each
// with a word on its side; tap the right duck to catch it.
//   Tier 1: match a CVC word to its picture.
//   Tier 2: find the sight word you hear (1st grade words; step 3 adds look-alike lures).
//   Tier 3: step 1 compound words (sun + flower = sunflower); steps 2-3 contractions
//           (do + not = don't), with look-alike lures (didn't, do).
import { el, S, O, pick, shuffle, flash, anim, sparkles, tween } from '../engine/svg.js';
import { L, Wd } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { pic } from '../data/pictures.js';
import { CVC, SIGHT, COMPOUNDS, CONTRACTIONS, LOOKALIKE } from '../data/words.js';
import { glow, READ_FONT } from './kit.js';

const DUCK_Y = 520;
let round = null, lastKey = '';
// Contractions are spoken from clips without the apostrophe in the name (word_dont.mp3).
export const Cw = (c, suffix = '') => ({ id: `word_${c.replace("'", '')}`, text: c + suffix, show: c + suffix });
const oneLetterApart = (a, b) => a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1;

const duckArt = (text, color) => `<g class="bob" style="animation-duration:2.4s">
  <path d="M-80 0q-10-52 44-54q10-44 54-32q30 14 14 46q40 0 46 40q-12 34-64 34h-60q-36 0-38-34z" fill="${color}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M40-80l26 8-24 12z" fill="#f6a52c" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="28" cy="-80" r="4.500" fill="${O}"/>
  <rect x="-80" y="-16" width="160" height="52" rx="16" fill="#fffaf0" stroke="${O}" stroke-width="3.500"/>
  <text x="0" y="${text.length > 6 ? 20 : 24}" text-anchor="middle" font-size="${text.length > 6 ? Math.min(28, Math.floor(210 / text.length)) : 34}" fill="#3a2412" style="font-family:${READ_FONT}">${text}</text></g>`;

export default {
  id: 'duckPond',
  rounds: 5,
  skill: 'reading',
  intro: 'dp_intro',

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 330h1024v438H0z" fill="#8fd16f"/>
      <rect x="40" y="430" width="944" height="190" rx="70" fill="#7cc8f2" stroke="${O}" stroke-width="6"/>
      <path class="flow" d="M100 470h820M140 590h760" stroke="#d6f1ff" stroke-width="5" stroke-dasharray="30 40" stroke-linecap="round"/>
      <rect x="30" y="420" width="964" height="26" rx="12" fill="#ffd54a" stroke="${O}" stroke-width="4"/>
      <rect x="30" y="606" width="964" height="26" rx="12" fill="#ffd54a" stroke="${O}" stroke-width="4"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      if (tier === 1) {
        const target = pick(CVC).w;
        const near = CVC.map((x) => x.w).filter((x) => x !== target && (step === 1 ? x[0] !== target[0] : oneLetterApart(x, target) || x[1] === target[1]));
        const pool = shuffle(near.length >= 2 ? near : CVC.map((x) => x.w).filter((x) => x !== target));
        r = { tier, target, words: shuffle([target, ...pool.slice(0, 2)]) };
      } else if (tier === 2) {
        const list = SIGHT[step === 3 ? 2 : 1], target = pick(list);
        // look-alikes first (they / then / them ...), then other words from the list
        const alike = step > 1 ? shuffle((LOOKALIKE.find((g) => g.includes(target)) || []).filter((x) => x !== target)) : [];
        const others = [...alike, ...shuffle(list.filter((x) => x !== target))];
        r = { tier, target, words: shuffle([target, ...[...new Set(others)].slice(0, 2)]) };
      } else if (step > 1) {
        const [a, b, target] = pick(CONTRACTIONS);
        const near = shuffle(CONTRACTIONS.filter(([x, y, c]) => c !== target && (x === a || y === b)).map(([, , c]) => c));
        const lures = [...near, step === 2 ? a : b, ...shuffle(CONTRACTIONS.map(([, , c]) => c).filter((c) => c !== target))];
        r = { tier, kind: 'contract', a, b, target, words: shuffle([target, ...[...new Set(lures)].slice(0, 2)]) };
      } else {
        const [a, b] = pick(COMPOUNDS), target = a + b;
        const others = shuffle(COMPOUNDS.filter(([x, y]) => x + y !== target && (x === a || y === b)).map(([x, y]) => x + y));
        const more = shuffle(COMPOUNDS.map(([x, y]) => x + y).filter((x) => x !== target && !others.includes(x)));
        r = { tier, a, b, target, words: shuffle([target, ...[...others, ...more].slice(0, 2)]) };
      }
      if (r.target !== lastKey) break;
    }
    lastKey = r.target;
    round = r;
    return r;
  },

  check(a) { return a === round.target; },

  prompt(r) {
    const { tier, target } = round;
    if (tier === 1) return [L(r === 0 ? 'dp_q_pic' : 'dp_q_pic_short')];
    if (tier === 2) return [L('dp_q_find'), Wd(target, '.')];
    if (round.kind === 'contract') return r === 0 ? [L('dp_q_contract'), Wd(round.a), Wd(round.b, '.'), L('dp_q_contract2')] : [L('dp_q_contract_short'), Wd(round.a), Wd(round.b, '?')];
    return [L('dp_q_compound')];
  },

  hint(level) {
    const { tier, target, a, b } = round;
    if (level >= 3) return { segs: [L('dp_last')] };
    if (tier === 1) return { segs: level === 1 ? [L('dp_sound_out')] : [L('dp_this_is'), Wd(target, '.')] };
    if (tier === 2) return { segs: level === 1 ? [L('dp_q_find'), Wd(target, '.')] : [L('dp_look_first'), Wd(target, '.')] };
    if (round.kind === 'contract') return { segs: level === 1 ? [L('dp_contract_hint')] : [Wd(a), Wd(b), L('dp_makes'), Cw(target, '.')] };
    return { segs: level === 1 ? [L('dp_read_both')] : [Wd(a), Wd(b), L('dp_makes'), Wd(target, '.')] };
  },

  mount(layer, api) {
    const { tier, words, target } = round;
    if (tier === 1) {
      S(`<rect x="412" y="120" width="200" height="200" rx="24" fill="#fffaf0" stroke="${O}" stroke-width="5"/>${pic(target, 437, 145, 150)}`, { 'pointer-events': 'none' }, layer);
    } else if (tier === 2) {
      S(`<g transform="translate(512,230)"><circle r="80" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
        <path d="M-26-18h16l22-20v76l-22-20h-16z" fill="${O}"/><path d="M24-20q14 20 0 40M38-32q24 32 0 64" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
        <circle r="84" fill="transparent" pointer-events="all"/></g>`, { class: 'hot' }, layer)
        .addEventListener('pointerdown', (e) => { e.preventDefault(); api.say([Wd(target)]); });
    } else {
      const card = (x, t) => `<rect x="${x - 100}" y="170" width="200" height="100" rx="20" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
        <text x="${x}" y="238" text-anchor="middle" font-size="52" fill="#3a2412" style="font-family:${READ_FONT}">${t}</text>`;
      S(`${card(370, round.a)}<text x="512" y="240" text-anchor="middle" font-size="64" fill="${O}">+</text>${card(654, round.b)}`, { 'pointer-events': 'none' }, layer);
    }
    const xs = words.map((_, i) => 512 + (i - (words.length - 1) / 2) * 300);
    const colors = shuffle(['#ffd54a', '#ff9ec4', '#9be7ff']);
    const off = words.map(() => false);
    let lastTap = -1;
    const ducks = words.map((w, i) => {
      const wrap = el('g', { transform: `translate(${xs[i]},${DUCK_Y + 30})` }, layer);
      const g = S(`${duckArt(w, colors[i])}<rect x="-100" y="-110" width="200" height="160" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, wrap);
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (off[i]) return; sfx('squeak'); lastTap = i; api.answer(w); });
      // drift gently along the stream
      tween(900, (t) => wrap.setAttribute('transform', `translate(${xs[i] - 60 + 60 * t},${DUCK_Y + 30})`));
      return wrap;
    });
    const right = words.indexOf(target);
    return {
      wrong() { if (lastTap >= 0) { flash(ducks[lastTap], 'shake', 400); sfx('honk'); } },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) glow(layer, xs[right], DUCK_Y - 10, 110, ducks[0]);
        if (level >= 3) ducks.forEach((g, i) => { if (i !== right) { g.classList.add('dim'); off[i] = true; } });
      },
      async celebrate() {
        sfx('splash');
        sparkles(stage.fx, xs[right], DUCK_Y, 12, 110);
        await anim(ducks[right].firstElementChild, [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-90px) rotate(-12deg)' }, { transform: 'translateY(0) rotate(0)' }], { duration: 700 });
      },
      nudge() { ducks.forEach((d, i) => setTimeout(() => anim(d.firstElementChild, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 400 }), i * 150)); },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

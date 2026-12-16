// Ring Toss (phonics) — Dot's carnival game on the Midway.
//   Tier 1: letter sounds: toss the ring onto the letter that makes the sound.
//   Tier 2: ending sounds: what sound does "cat" end with?
//   Tier 3: bossy r: which sound is in "car", "bird", "fork"? (ar / or / ir)
// Tap a peg and the ring flies onto it.
import { el, S, O, pick, shuffle, tween, flash, anim, sparkles } from '../engine/svg.js';
import { L, Wd, Ph } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { pic } from '../data/pictures.js';
import { CVC, CONFUSABLE, BOSSY_R } from '../data/words.js';
import { glow, READ_FONT } from './kit.js';

const LETTERS = ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'z', 'a', 'e', 'i', 'o', 'u'];
const EXAMPLE = { b: 'bug', c: 'cat', d: 'dog', f: 'fox', g: 'gate', h: 'hen', j: 'jug', l: 'log', m: 'mop', n: 'net', p: 'pig', r: 'rat', s: 'sun', t: 'star', v: 'van', w: 'web', z: 'zip', a: 'cat', e: 'hen', i: 'pig', o: 'dog', u: 'sun' };
const PEG_Y = 500, HOME_Y = 690;
let round = null, lastKey = '';
const confusable = (a, b) => CONFUSABLE.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export default {
  id: 'ringToss',
  rounds: 5,
  skill: 'reading',
  intro: 'rt_intro',

  background() {
    return `<rect width="1024" height="768" fill="#ffe9c4"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 128} 0h64v300h-64z" fill="#ffd0d0"/>`).join('')}
      <path d="M0 0h1024v40H0z" fill="#e2473b"/><path d="M0 40q32 30 64 0t64 0 64 0 64 0 64 0 64 0 64 0 64 0 64 0 64 0 64 0 64 0 64 0 64 0 64 0 64 0" fill="#e2473b" stroke="${O}" stroke-width="3"/>
      <path d="M0 600h1024v168H0z" fill="#8fd16f"/>
      <rect x="80" y="550" width="864" height="56" rx="14" fill="#c98f5a" stroke="${O}" stroke-width="5"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      if (tier === 1) {
        const target = pick(step === 1 ? LETTERS.slice(0, 17) : LETTERS);
        const pool = shuffle(LETTERS.filter((x) => x !== target && (step > 1 || !confusable(x, target))));
        r = { tier, target, pegs: shuffle([target, ...pool.slice(0, step === 3 ? 3 : 2)]), key: target };
      } else if (tier === 2) {
        const wd = pick(CVC), target = wd.ph[wd.ph.length - 1];
        const pool = shuffle(['t', 'p', 'n', 'g', 'b', 'd', 'x', 'm', 's'].filter((x) => x !== target && (step > 1 || !confusable(x, target))));
        r = { tier, word: wd.w, target, pegs: shuffle([target, ...pool.slice(0, step === 3 ? 3 : 2)]), key: wd.w };
      } else {
        const target = pick(Object.keys(BOSSY_R));
        r = { tier, word: pick(BOSSY_R[target]), target, pegs: shuffle(Object.keys(BOSSY_R)), key: '' };
        r.key = r.word;
      }
      if (r.key !== lastKey) break;
    }
    lastKey = r.key;
    round = r;
    return r;
  },

  check(a) { return a === round.target; },

  prompt(r) {
    const { tier, target, word } = round;
    if (tier === 1) return [L('rt_q_sound'), Ph(target)];
    if (tier === 2) return r === 0 ? [L('rt_q_end'), Wd(word), L('rt_q_end2')] : [L('rt_q_end'), Wd(word), L('rt_q_end_short')];
    return [L('rt_q_bossy'), Wd(word, '?')];
  },

  hint(level) {
    const { tier, target, word } = round;
    if (level >= 3) return { segs: [L('rt_last')] };
    if (tier === 1) return { segs: level === 1 ? [L('rt_listen'), Ph(target)] : [Ph(target), L('rt_as_in'), Wd(EXAMPLE[target], '.')] };
    if (tier === 2) return { segs: level === 1 ? [L('rt_slowly')] : [Wd(word), L('rt_ends_with'), Ph(target)] };
    return { segs: level === 1 ? [L('rt_bossy')] : [Wd(word), L('rt_has'), Ph(target)] };
  },

  mount(layer, api) {
    const { tier, pegs, target, word } = round;
    if (tier > 1) S(`<rect x="412" y="128" width="200" height="184" rx="24" fill="#fffaf0" stroke="${O}" stroke-width="5"/>${pic(word, 442, 140, 140)}`, { class: 'hot' }, layer)
      .addEventListener('pointerdown', (e) => { e.preventDefault(); api.say([Wd(word)]); });
    const xs = pegs.map((_, i) => 512 + (i - (pegs.length - 1) / 2) * 210);
    const off = pegs.map(() => false);
    let lastTap = -1;
    const nodes = pegs.map((p, i) => {
      const g = S(`<rect x="${xs[i] - 10}" y="${PEG_Y - 80}" width="20" height="140" rx="8" fill="#e2473b" stroke="${O}" stroke-width="4"/>
        <ellipse cx="${xs[i]}" cy="${PEG_Y + 58}" rx="56" ry="14" fill="#a8713f" stroke="${O}" stroke-width="4"/>
        <circle cx="${xs[i]}" cy="${PEG_Y - 110}" r="58" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
        <text x="${xs[i]}" y="${PEG_Y - 90}" text-anchor="middle" font-size="${p.length > 1 ? 56 : 70}" fill="#3a2412" style="font-family:${READ_FONT}">${p}</text>
        <rect x="${xs[i] - 80}" y="${PEG_Y - 175}" width="160" height="260" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault(); if (off[i] || flying) return;
        lastTap = i; sfx('whoosh'); toss(i).then(() => api.answer(p));
      });
      return g;
    });
    const ring = el('g', { 'pointer-events': 'none' }, layer);
    ring.innerHTML = `<ellipse rx="40" ry="14" fill="none" stroke="${O}" stroke-width="16"/><ellipse rx="40" ry="14" fill="none" stroke="#ffd54a" stroke-width="10"/>`;
    const home = () => ring.setAttribute('transform', `translate(512,${HOME_Y})`);
    home();
    let flying = false;
    async function toss(i) {
      if (flying) return;
      flying = true;
      await tween(480, (t) => ring.setAttribute('transform', `translate(${512 + (xs[i] - 512) * t},${HOME_Y + (PEG_Y + 30 - HOME_Y) * t - Math.sin(Math.PI * t) * 200}) rotate(${t * 360})`));
      sfx('click');
      flying = false;
    }
    const right = pegs.indexOf(target);
    return {
      wrong() {
        sfx('boing');
        if (lastTap < 0) return;
        flash(nodes[lastTap], 'shake', 400);
        tween(400, (t) => ring.setAttribute('transform', `translate(${xs[lastTap] + (512 - xs[lastTap]) * t},${PEG_Y + 30 + (HOME_Y - PEG_Y - 30) * t - Math.sin(Math.PI * t) * 80})`)).then(home);
      },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) glow(layer, xs[right], PEG_Y - 110, 70, nodes[0]);
        if (level >= 3) nodes.forEach((g, i) => { if (i !== right) { g.classList.add('dim'); off[i] = true; } });
      },
      async celebrate() {
        sfx('ding');
        sparkles(stage.fx, xs[right], PEG_Y - 60, 12, 110);
        await anim(nodes[right], [{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 500, origin: '50% 100%' });
        home();
      },
      nudge() { anim(ring, [{ transform: `translate(512px,${HOME_Y}px) scale(1)` }, { transform: `translate(512px,${HOME_Y}px) scale(1.25)` }, { transform: `translate(512px,${HOME_Y}px) scale(1)` }], { duration: 500 }); },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

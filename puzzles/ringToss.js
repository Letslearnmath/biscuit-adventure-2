// Ring Toss (phonics) — Dot's carnival game on the Midway.
//   Tier 1: letter sounds: toss the ring onto the letter that makes the sound.
//   Tier 2 (1st grade): two-letter sounds sh / ch / th / ck. Step 1: what does "ship" start with?
//           Step 2: start or end ("fish" ends with sh). Step 3: four pegs, with look-alike single letters.
//   Tier 3 (2nd grade): step 1 bossy r (ar / or / ir); steps 2-3 vowel teams: the word is written on
//           the sign and the child finds the team (ai / ee / oa, + igh at step 3).
// Tap a peg and the ring flies onto it.
import { el, S, O, pick, shuffle, tween, flash, anim, sparkles } from '../engine/svg.js';
import { L, Wd, Ph } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { pic } from '../data/pictures.js';
import { CONFUSABLE, BOSSY_R, VOWEL_TEAMS } from '../data/words.js';
import { glow, READ_FONT } from './kit.js';

const LETTERS = ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'z', 'a', 'e', 'i', 'o', 'u'];
const EXAMPLE = { b: 'bug', c: 'cat', d: 'dog', f: 'fox', g: 'gate', h: 'hen', j: 'jug', l: 'log', m: 'mop', n: 'net', p: 'pig', r: 'rat', s: 'sun', t: 'star', v: 'van', w: 'web', z: 'zip', a: 'cat', e: 'hen', i: 'pig', o: 'dog', u: 'sun' };
// Two-letter-sound words that have pictures: [word, sound, 'start' | 'end'].
const DIGRAPH_WORDS = [['ship', 'sh', 'start'], ['shell', 'sh', 'start'], ['shed', 'sh', 'start'], ['chip', 'ch', 'start'],
  ['chick', 'ch', 'start'], ['fish', 'sh', 'end'], ['moth', 'th', 'end'], ['bath', 'th', 'end'], ['chick', 'ck', 'end']];
const TEAM_SOUND = { ai: 'A', ee: 'E', oa: 'O', igh: 'I' };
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
        const pool = DIGRAPH_WORDS.filter(([, , pos]) => step > 1 || pos === 'start');
        const [word, target, pos] = pick(pool);
        const others = shuffle(['sh', 'ch', 'th', 'ck'].filter((x) => x !== target && (pos === 'end' || x !== 'ck')));
        const pegs = [target, ...others.slice(0, 2)];
        if (step === 3) pegs.push(target === 'ck' ? 'k' : target[0]);   // a single-letter look-alike (s for sh ...)
        r = { tier, kind: 'digraph', word, target, pos, pegs: shuffle(pegs), key: word + target };
      } else if (step === 1) {
        const target = pick(Object.keys(BOSSY_R));
        r = { tier, kind: 'bossy', word: pick(BOSSY_R[target]), target, pegs: shuffle(Object.keys(BOSSY_R)), key: '' };
        r.key = r.word;
      } else {
        const teams = step === 3 ? ['ai', 'ee', 'oa', 'igh'] : ['ai', 'ee', 'oa'];
        const target = pick(teams);
        const word = pick(VOWEL_TEAMS[target]);
        r = { tier, kind: 'team', word, target, sound: TEAM_SOUND[target], pegs: shuffle(teams), key: word };
      }
      if (r.key !== lastKey) break;
    }
    lastKey = r.key;
    round = r;
    return r;
  },

  check(a) { return a === round.target; },

  prompt(r) {
    const { tier, kind, target, word, pos } = round;
    if (tier === 1) return [L('rt_q_sound'), Ph(target)];
    if (kind === 'digraph') {
      if (pos === 'start') return r === 0 ? [L('rt_q_end'), Wd(word), L('rt_q_start2')] : [L('rt_q_end'), Wd(word), L('rt_q_start_short')];
      return r === 0 ? [L('rt_q_end'), Wd(word), L('rt_q_end2')] : [L('rt_q_end'), Wd(word), L('rt_q_end_short')];
    }
    if (kind === 'team') return r === 0 ? [L('rt_q_team'), Wd(word, '?')] : [L('rt_q_team_short'), Wd(word, '?')];
    return [L('rt_q_bossy'), Wd(word, '?')];
  },

  hint(level) {
    const { tier, kind, target, word, pos, sound } = round;
    if (level >= 3) return { segs: [L('rt_last')] };
    if (tier === 1) return { segs: level === 1 ? [L('rt_listen'), Ph(target)] : [Ph(target), L('rt_as_in'), Wd(EXAMPLE[target], '.')] };
    if (kind === 'digraph') {
      if (level === 1) return { segs: [pos === 'start' ? L('rt_slowly_start') : L('rt_slowly'), L('rt_two_letters')] };
      return { segs: [Wd(word), L(pos === 'start' ? 'rt_starts_with' : 'rt_ends_with'), Ph(target)] };
    }
    if (kind === 'team') return { segs: level === 1 ? [L('rt_team_hint')] : [Wd(word), L('rt_has'), Ph(sound)] };
    return { segs: level === 1 ? [L('rt_bossy')] : [Wd(word), L('rt_has'), Ph(target)] };
  },

  mount(layer, api) {
    const { tier, kind, pegs, target, word } = round;
    // Vowel teams: the word is written on the sign (the child reads it and finds the team).
    const face = kind === 'team'
      ? `<text x="512" y="244" text-anchor="middle" font-size="${word.length > 5 ? 58 : 70}" fill="#3a2412" style="font-family:${READ_FONT}">${word}</text>`
      : pic(word, 442, 140, 140);
    if (tier > 1) S(`<rect x="${kind === 'team' ? 382 : 412}" y="128" width="${kind === 'team' ? 260 : 200}" height="184" rx="24" fill="#fffaf0" stroke="${O}" stroke-width="5"/>${face}`, { class: 'hot' }, layer)
      .addEventListener('pointerdown', (e) => { e.preventDefault(); api.say([Wd(word)]); });
    const xs = pegs.map((_, i) => 512 + (i - (pegs.length - 1) / 2) * 210);
    const off = pegs.map(() => false);
    let lastTap = -1;
    const nodes = pegs.map((p, i) => {
      const g = S(`<rect x="${xs[i] - 10}" y="${PEG_Y - 80}" width="20" height="140" rx="8" fill="#e2473b" stroke="${O}" stroke-width="4"/>
        <ellipse cx="${xs[i]}" cy="${PEG_Y + 58}" rx="56" ry="14" fill="#a8713f" stroke="${O}" stroke-width="4"/>
        <circle cx="${xs[i]}" cy="${PEG_Y - 110}" r="58" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
        <text x="${xs[i]}" y="${PEG_Y - 90}" text-anchor="middle" font-size="${p.length > 2 ? 46 : p.length > 1 ? 56 : 70}" fill="#3a2412" style="font-family:${READ_FONT}">${p}</text>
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

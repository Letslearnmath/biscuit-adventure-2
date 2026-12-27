// Animal Sound Match (phonics) — Momo's game in the Jungle House.
//   Tier 1: rhyming: Momo says a word; tap the picture that rhymes with it.
//   Tier 2: syllables: clap out a picture word (el-e-phant) and tap 1, 2 or 3 claps.
//           Step 3: longer written words with no picture, up to 4 claps (wa-ter-mel-on).
//   Tier 3: short or long vowel: is the vowel in "kite" short or long? Steps 2-3: the word is
//           written with no picture, and long vowels include vowel teams (boat, rain, night).
import { S, O, pick, shuffle, sparkles } from '../engine/svg.js';
import { L, Wd, Ph } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { pic } from '../data/pictures.js';
import { RHYMES, SYLLABLES, VOWEL_WORDS, SYLLABLES_HARD, VOWEL_WORDS_HARD } from '../data/words.js';
import { MOMO } from '../characters/zoo.js';
import { choices, READ_FONT } from './kit.js';

let round = null, lastKey = '';
const hands = (cx, cy, n) => Array.from({ length: n }, (_, i) => {
  const x = cx + (i - (n - 1) / 2) * (n > 3 ? 38 : 44);
  return `<g transform="translate(${x},${cy - 12})"><path d="M-14 10q-6-24 6-30q4 6 2 14q8-22 16-18q2 12-6 22q10-10 14-4q-4 12-14 20q-8 8-18-4z" fill="#ffd9b0" stroke="${O}" stroke-width="2.500" stroke-linejoin="round"/></g>`;
}).join('') + `<text x="${cx}" y="${cy + 44}" text-anchor="middle" font-size="24" fill="#3a2412" style="font-family:${READ_FONT}">${n} clap${n > 1 ? 's' : ''}</text>`;

export default {
  id: 'animalSoundMatch',
  rounds: 5,
  skill: 'reading',
  intro: 'as_intro',
  actors: [{ def: MOMO, x: 930, y: 470, scale: 0.6 }],

  background() {
    return `<rect width="1024" height="768" fill="#cfeec0"/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 92} 0q${20 + (i % 3) * 10} 120 0 ${180 + (i % 4) * 40}" fill="none" stroke="#4f9d52" stroke-width="8" stroke-linecap="round"/><ellipse cx="${i * 92 + 14}" cy="${120 + (i % 4) * 40}" rx="18" ry="9" fill="#62b865" stroke="${O}" stroke-width="2.500" transform="rotate(30 ${i * 92 + 14} ${120 + (i % 4) * 40})"/>`).join('')}
      <path d="M0 500q512-40 1024 0v268H0z" fill="#8fd16f"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      if (tier === 1) {
        const fams = shuffle(RHYMES.filter((f) => f.pics.length >= 1));
        const fam = fams.find((f) => f.pics.length >= (step === 1 ? 1 : 1));
        const word = pick(fam.say), right = pick(fam.pics);
        const others = shuffle(fams.filter((f) => f !== fam)).slice(0, step === 3 ? 3 : 2).map((f) => pick(f.pics));
        r = { tier, word, right, opts: shuffle([right, ...others]), key: word };
      } else if (tier === 2) {
        if (step === 3) {
          const n = pick([2, 3, 4]), word = pick(SYLLABLES_HARD[n]);
          r = { tier, word, right: n, opts: [1, 2, 3, 4], written: true, key: word };
        } else {
          const n = pick(step === 1 ? [1, 2] : [1, 2, 3]), word = pick(SYLLABLES[n]);
          r = { tier, word, right: n, opts: [1, 2, 3], key: word };
        }
      } else {
        const long = Math.random() < 0.5, [word, v] = pick((step === 1 ? VOWEL_WORDS : VOWEL_WORDS_HARD)[long ? 'long' : 'short']);
        r = { tier, word, v, long, right: long ? 'long' : 'short', opts: ['short', 'long'], written: step > 1, key: word };
      }
      if (r.key !== lastKey) break;
    }
    lastKey = r.key;
    round = r;
    return r;
  },

  check(a) { return a === round.right; },

  prompt() {
    const { tier, word } = round;
    if (tier === 1) return [L('as_q_rhyme'), Wd(word, '?')];
    if (tier === 2) return [L('as_q_claps'), Wd(word, '?')];
    return [L('as_q_vowel'), Wd(word, '.'), L('as_q_vowel2')];
  },

  hint(level) {
    const { tier, word, right, v, long } = round;
    if (level >= 3) return { segs: [L('as_last')] };
    if (tier === 1) return { segs: level === 1 ? [L('as_rhyme_hint')] : [Wd(word), Wd(right, '.')] };
    if (tier === 2) return { segs: [L('as_clap_hint'), Wd(word, '.')] };
    return { segs: level === 1 ? [L('as_long_hint')] : [Wd(word), L(long ? 'as_has_long' : 'as_has_short'), Ph(long ? v.toUpperCase() : v)] };
  },

  mount(layer, api) {
    const { tier, word, opts, right } = round;
    // what Momo says (tap the bubble to hear it again), or the picture to clap / listen to
    const top = tier === 1
      ? `<path d="M380 120h264q30 0 30 30v90q0 30-30 30H560l-20 34-14-34H380q-30 0-30-30v-90q0-30 30-30z" fill="#fffaf0" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
         <g transform="translate(512,196)"><circle r="44" fill="#ffd54a" stroke="${O}" stroke-width="4"/><path d="M-20-12h12l16-14v52l-16-14h-12z" fill="${O}"/><path d="M16-14q12 14 0 28M24-24q22 24 0 48" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>`
      : round.written
        ? `<rect x="352" y="140" width="320" height="150" rx="26" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
           <text x="512" y="240" text-anchor="middle" font-size="${word.length > 8 ? 50 : 64}" fill="#3a2412" style="font-family:${READ_FONT}">${word}</text>`
        : `<rect x="402" y="110" width="220" height="210" rx="26" fill="#fffaf0" stroke="${O}" stroke-width="5"/>${pic(word, 432, 126, 160)}`;
    S(top, { class: 'hot' }, layer).addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); api.say([Wd(word)]); });
    const art = tier === 1 ? (w) => (cx, cy) => pic(w, cx - 70, cy - 70, 140)
      : tier === 2 ? (n) => (cx, cy) => hands(cx, cy, n)
        : (k) => (cx, cy) => `<text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="68" fill="#3a2412" style="font-family:${READ_FONT}">${k === 'long' ? round.v + '̄' : round.v + '̆'}</text>
            <text x="${cx}" y="${cy + 48}" text-anchor="middle" font-size="26" fill="#3a2412" style="font-family:${READ_FONT}">${k}</text>`;
    const view = choices(layer, api, opts.map((o) => ({ value: o, art: art(o) })), opts.indexOf(right),
      { y: 540, w: tier === 1 ? 170 : opts.length > 3 ? 180 : 190, h: tier === 1 ? 170 : 150, gap: 34 });
    const done = view.celebrate;
    view.celebrate = async () => { sfx('ding'); sparkles(stage.fx, 512, 220, 10, 120); await done(); };
    return view;
  },
};

/** For tests: the current round. */
export const peek = () => round;

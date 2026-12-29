// Alien Word Decoder (phonics: decoding) — Mayor Glorp's welcome board in Blip Village.
// Three Blips hold up name badges. Moon names are made-up words, so the child has to sound
// them out (no guessing from pictures). "Find the Blip called zib!"
//   Tier 1 (K): CVC names (zib, vop). Step 1 the names start differently (zib, mib, tib);
//           step 2 the middle sound changes (zib, zab, zub); step 3 the last sound (zib, zip, zin).
//   Tier 2 (1st grade): blends and digraphs. Step 1 sh, ch, th at the start (shib, sib, chib);
//           step 2 two-letter blends (plok, pok, flok); step 3 endings (bomp, bom, bosh).
//   Tier 3 (2nd grade): step 1 silent e (vope, vop, vape); step 2 two-syllable names (zibbot,
//           zabbot, zibbet); step 3 vowel teams (zeep, zap, zoap) and silent e mixed.
// Biscuit reads the name in the instruction and sounds it out in hints (word_ and ph_ clips);
// Mayor Glorp says only whole lines.
import { S, O, shuffle, pick, sparkles, anim, flash } from '../engine/svg.js';
import { L, Wd, Ph } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { ALIEN_SETS } from '../data/words.js';
import { MAYOR_GLORP, blip, BLIP_COLORS } from '../characters/moon.js';
import { READ_FONT, moonBackdrop, glow } from './kit.js';

let round = null, lastKey = '';
/** Lines with number or word clips are said by Biscuit (decided 12/18). */
const B = (segs) => ({ segs: [], after: (say) => say(segs, 'biscuit') });

// Each set: the target first, then two names that differ in the sound being practised.
// g = the sounds, for sounding out (long vowels are capitals, as in words.js).
const SETS = ALIEN_SETS;
/** The sounds of a made-up name, for Biscuit to sound out. */
function sounds(w) {
  const out = [];
  const m = w.match(/^(.*)([aeiou])([^aeiou])e$/);
  if (m) return [...sounds(m[1]), m[2].toUpperCase(), m[3]];
  for (let i = 0; i < w.length;) {
    const two = w.slice(i, i + 2);
    if (['sh', 'ch', 'th', 'ck'].includes(two)) { out.push(two); i += 2; continue; }
    if (two === 'ee') { out.push('E'); i += 2; continue; }
    if (two === 'oa') { out.push('O'); i += 2; continue; }
    if (two === 'ai') { out.push('A'); i += 2; continue; }
    if (w[i] === w[i - 1]) { i++; continue; }   // a double letter is one sound
    out.push(w[i]); i++;
  }
  return out;
}
const syllables = (w) => (w.length >= 6 ? [w.slice(0, w.length / 2), w.slice(w.length / 2)] : [w]);

export default {
  id: 'alienWordDecoder',
  rounds: 5,
  skill: 'reading',
  speaker: 'mayorGlorp',
  intro: 'awd_intro',
  actors: [{ def: MAYOR_GLORP, x: 944, y: 628, scale: 0.42 }],

  background() {
    return `${moonBackdrop(560)}
      <!-- the welcome board -->
      <rect x="300" y="160" width="424" height="80" rx="20" fill="#4a4f86" stroke="${O}" stroke-width="6"/>
      <text x="512" y="214" text-anchor="middle" font-size="40" fill="#ffe27a" style="font-family:${READ_FONT}">Who is who?</text>`;
  },

  generate(tier, step) {
    let set;
    for (let k = 0; k < 12; k++) { set = pick(SETS[`${tier}-${step}`] || SETS['1-1']); if (set[0] !== lastKey) break; }
    lastKey = set[0];
    round = { tier, step, ans: set[0], names: shuffle([...set]), colors: shuffle([...BLIP_COLORS]).slice(0, 3) };
    return round;
  },

  check(a) { return a === round.ans; },

  prompt(ri) { return B([L(ri === 0 ? 'awd_q_find' : 'awd_q_find_short'), Wd(round.ans, '!')]); },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('awd_last')] };
    if (level === 1) return { segs: [L(r.tier === 3 && r.step === 1 ? 'awd_hint_e' : r.tier === 3 && r.step === 3 ? 'awd_hint_team' : 'awd_hint_sound')] };
    // sound it out, one syllable at a time, then say it
    const parts = syllables(r.ans);
    const segs = parts.flatMap((p, i) => sounds(p).map((s, k, a) => ({ ...Ph(s), text: (Ph(s).text) + (k === a.length - 1 && i < parts.length - 1 ? '...' : ',') })));
    return { segs: [], after: (say) => say([...segs, Wd(r.ans, '!')], 'biscuit') };
  },

  mount(layer, api) {
    const r = round;
    const xs = [262, 512, 762];
    const off = [false, false, false];
    let last = -1;
    const nodes = r.names.map((name, i) => {
      const x = xs[i];
      const fs = name.length > 5 ? 40 : 48;
      const g = S(`<g class="awd-blip"><g transform="translate(${x},540) scale(2.3)">${blip(r.colors[i], i)}</g>
        <path d="M${x - 50} 380l-14 38M${x + 50} 380l14 38" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
        <rect x="${x - 98}" y="300" width="196" height="88" rx="16" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
        <text x="${x}" y="${344 + fs * 0.35}" text-anchor="middle" font-size="${fs}" fill="#3a2412" style="font-family:${READ_FONT}">${name}</text>
        <rect x="${x - 100}" y="290" width="200" height="260" fill="transparent" pointer-events="all"/></g>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (off[i]) return; sfx('pop'); last = i; api.answer(name); });
      return g;
    });
    const right = r.names.indexOf(r.ans);
    return {
      wrong() { if (last >= 0) flash(nodes[last], 'shake', 400); },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) glow(layer, xs[right], 344, 112, nodes[0]);
        if (level >= 3) nodes.forEach((n, i) => { if (i !== right) { n.classList.add('dim'); off[i] = true; } });
      },
      async celebrate() {
        sparkles(stage.fx, xs[right], 400, 12, 120);
        sfx('tada');
        await anim(nodes[right], [{ transform: 'translateY(0)' }, { transform: 'translateY(-30px)' }, { transform: 'translateY(0)' }], { duration: 600 });
      },
      nudge() { nodes.forEach((b, i) => setTimeout(() => anim(b, [{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 400 }), i * 140)); },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

// Spell Casting (phonics: word change) — Hazel's spellbook in the Witch Hut.
// A picture stands on the spellbook with its word under it. The child picks the change, then
// taps Hazel's wand, and the thing really changes (a cat turns into a hat).
//   Tier 1: rhyme swap. "Which one rhymes with cat?" Pick a picture (hat).
//   Tier 2: change one letter. "This says pig. Make it say pin!" Pick the new letter.
//           Step 3: magic e with pictures (cap + e = cape).
//   Tier 3: magic e with written words. Step 1 the picture words; steps 2-3 new words with
//           blends and no pictures (plan + e = plane, slid + e = slide), with look-alike choices.
// Words inside prompts are spoken by Biscuit (her word clips); Hazel says only whole lines.
import { el, S, O, pick, shuffle, anim, tween, sparkles, wait } from '../engine/svg.js';
import { L, Wd, Ph } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { SPELL_RHYMES, SPELL_CHANGES, MAGIC_E, MAGIC_E_WORDS } from '../data/words.js';
import { pic, PICS } from '../data/pictures.js';
import { HAZEL } from '../characters/woods.js';
import { choices, glow, READ_FONT } from './kit.js';

const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const CONS = 'bcdfghjlmnprstvw'.split(''), VOW = 'aeiou'.split('');
const BOOK = { x: 440, y: 250 };      // centre of the picture on the spellbook
const WAND = { x: 770, y: 330 };
let round = null, recent = [];

export default {
  id: 'spellCasting',
  rounds: 5,
  skill: 'reading',
  intro: 'sc_intro',
  speaker: 'hazel',
  actors: [{ def: HAZEL, x: 910, y: 650, scale: 0.7 }],

  background() {
    return `<rect width="1024" height="768" fill="#4b3a8c"/>
      ${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 137) % 1024}" cy="${(i * 71) % 560}" r="${1.5 + (i % 3)}" fill="#fff3a0" opacity=".7"/>`).join('')}
      <path d="M0 600h1024v168H0z" fill="#6b4423"/><path d="M0 600h1024" stroke="${O}" stroke-width="5"/>
      <!-- the open spellbook -->
      <path d="M120 520l320 40 320-40-20-440-300 40-300-40z" fill="#7a3a8c" ${st} stroke-width="5"/>
      <path d="M140 500l300 34 300-34-16-400-284 36-284-36z" fill="#fffaf0" ${st}/>
      <path d="M440 136v398" stroke="${O}" stroke-width="3"/>
      <circle cx="${BOOK.x}" cy="${BOOK.y + 40}" r="230" fill="url(#glowGold)" opacity=".35"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      if (tier === 1) {
        const fam = pick(SPELL_RHYMES), from = pick(fam), to = pick(fam.filter((w) => w !== from));
        const others = shuffle(SPELL_RHYMES.filter((f) => f !== fam).flat()).slice(0, step === 1 ? 1 : 2);
        r = { kind: 'rhyme', from, to, options: shuffle([to, ...others]), key: from + to };
      } else if (tier === 2 && step === 3) {
        const [short, long, other] = pick(MAGIC_E);
        r = { kind: 'magic', from: short, to: long, options: shuffle([long, short, other]), words: false, key: short };
      } else if (tier === 2) {
        const [from, to] = pick(SPELL_CHANGES);
        const pos = [...from].findIndex((c, i) => c !== to[i]);
        const pool = (VOW.includes(to[pos]) ? VOW : CONS).filter((c) => c !== to[pos] && c !== from[pos]);
        r = { kind: 'letter', from, to, pos, options: shuffle([to[pos], ...shuffle(pool).slice(0, 2)]), key: from + to };
      } else {
        const [short, long, other] = pick(step === 1 ? MAGIC_E : MAGIC_E_WORDS);
        r = { kind: 'magic', from: short, to: long, options: shuffle([long, short, other]), words: true, key: short };
      }
      if (!recent.includes(r.key)) break;
    }
    recent = [r.key, ...recent].slice(0, 3);
    r.tier = tier; r.step = step; r.chosen = false;
    r.answer = r.kind === 'letter' ? r.to[r.pos] : r.to;
    round = r;
    return r;
  },

  check(a) {
    if (a === 'wand') return round.chosen;
    if (round.chosen) return false;
    if (a === round.answer) { round.chosen = true; return 'more'; }
    return false;
  },

  prompt(ri) {
    const r = round;
    const ask = r.kind === 'rhyme' ? [L('sc_rhyme_q'), Wd(r.from, '?')]
      : r.kind === 'letter' ? [L('sc_this_says'), Wd(r.from, '.'), L('sc_make_it_say'), Wd(r.to, '!')]
        : [L('sc_magic_e'), Wd(r.from, '.'), L('sc_what_now')];
    return {
      segs: [],
      async after(say) {
        if (r.chosen) { await say([L('sc_tap_wand')]); return; }
        if (!(await say(ask, 'biscuit'))) return;
        if (ri === 0) await say([L('sc_then_wand')]);
      },
    };
  },

  hint(level) {
    const r = round, v = r.view;
    if (level >= 3) return { segs: [L('hazel_last')] };
    if (r.kind === 'rhyme') {
      return {
        segs: [L('sc_listen_end')],
        async after(say) {
          if (!(await say([Wd(r.from, '.')], 'biscuit'))) return;
          for (let i = 0; i < r.options.length; i++) { v.pulse(i); if (!(await say([Wd(r.options[i], i === r.options.length - 1 ? '.' : ',')], 'biscuit'))) return; }
        },
      };
    }
    if (r.kind === 'letter') {
      if (level === 1) return { segs: [L('sc_sound_hint')], after: (say) => say([L('sc_make_it_say'), Wd(r.to, '.')], 'biscuit') };
      return { segs: [], async after(say) { for (let i = 0; i < r.to.length; i++) { v.lit(i); if (!(await say([Ph(r.to[i])], 'biscuit'))) return; } await say([Wd(r.to, '.')], 'biscuit'); } };
    }
    if (level === 1) return { segs: [L('sc_e_hint')] };
    return {
      segs: [],
      async after(say) { for (let i = 0; i < r.options.length; i++) { v.pulse(i); if (!(await say([Wd(r.options[i], i === r.options.length - 1 ? '.' : ',')], 'biscuit'))) return; } },
    };
  },

  mount(layer, api) {
    const r = round;
    // the picture on the book, and its word in letter tiles underneath
    const picture = S(pic(r.from, BOOK.x - 100, BOOK.y - 120, 200), {}, layer);
    const lift = PICS[r.from] ? 0 : 110;   // no picture: the word tiles move up into its place
    const tiles = el('g', {}, layer);
    const TW = 74;
    const drawWord = (w, mark = -1) => {
      tiles.textContent = '';
      const x0 = BOOK.x - (w.length * TW) / 2;
      [...w].forEach((c, i) => S(`<rect x="${x0 + i * TW + 4}" y="${BOOK.y + 104 - lift}" width="${TW - 8}" height="86" rx="14" fill="${i === mark ? '#fff3a0' : '#fffaf0'}" stroke="${i === mark ? '#e2a52c' : O}" stroke-width="${i === mark ? 6 : 4}"/>
        <text x="${x0 + i * TW + TW / 2}" y="${BOOK.y + 168 - lift}" text-anchor="middle" font-size="60" fill="#3a2412" style="font-family:${READ_FONT}">${c}</text>`, {}, tiles));
    };
    drawWord(r.from, r.kind === 'letter' ? r.pos : -1);
    if (r.kind === 'magic') S(`<g class="pulse" style="transform-origin:${BOOK.x + (r.from.length * TW) / 2 + 40}px ${BOOK.y + 147 - lift}px"><text x="${BOOK.x + (r.from.length * TW) / 2 + 40}" y="${BOOK.y + 168 - lift}" text-anchor="middle" font-size="60" fill="#c79bff" style="font-family:${READ_FONT}">+e</text></g>`, {}, layer);

    // Hazel's wand: it glows once the child has picked the change
    const wand = S(`<g transform="rotate(-30)"><path d="M-70 0H50" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M-70 0H50" stroke="#3a2412" stroke-width="11" stroke-linecap="round"/>
        <path d="M-62 0h12" stroke="#ffd54a" stroke-width="11"/><path d="M70-28l8 18 20 3-14 14 4 20-18-10-18 10 4-20-14-14 20-3z" fill="#ffd54a" ${st}/></g>
      <circle r="100" fill="transparent" pointer-events="all"/>`, { transform: `translate(${WAND.x},${WAND.y})`, class: 'hot dim' }, layer);
    wand.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!r.chosen) return; sfx('pop'); api.answer('wand'); });

    // the choices
    const art = r.kind === 'letter'
      ? (c) => (x, y) => `<text x="${x}" y="${y + 24}" text-anchor="middle" font-size="72" fill="#3a2412" style="font-family:${READ_FONT}">${c}</text>`
      : r.kind === 'magic' && r.words
        ? (w) => (x, y) => `<text x="${x}" y="${y + 20}" text-anchor="middle" font-size="58" fill="#3a2412" style="font-family:${READ_FONT}">${w}</text>`
        : (w) => (x, y) => pic(w, x - 56, y - 56, 112);
    const right = r.options.indexOf(r.answer);
    const c = choices(layer, api, r.options.map((o) => ({ value: o, art: art(o) })), right,
      r.kind === 'letter' ? { y: 664, w: 120, h: 120, gap: 40 } : { y: 664, w: 160, h: 140, gap: 34 });
    let wandGlow = null;
    r.view = {
      pulse(i) { const b = c.btns[i]; if (b) anim(b, [{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 400 }); },
      lit(i) { const t = tiles.children[i]; if (t) anim(t, [{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: 360 }); },
    };
    return {
      ...c,
      step() {
        c.btns.forEach((b, i) => { if (i !== right) b.classList.add('dim'); else b.style.pointerEvents = 'none'; });
        wand.classList.remove('dim');
        wandGlow = glow(layer, WAND.x, WAND.y, 110, wand);
        sfx('sparkle');
        api.say([L('sc_tap_wand')], 'hazel');
      },
      async celebrate() {
        if (wandGlow) wandGlow.remove();
        sfx('zap');
        await anim(wand, [{ transform: `translate(${WAND.x}px,${WAND.y}px) rotate(0)` }, { transform: `translate(${WAND.x - 40}px,${WAND.y - 30}px) rotate(-30deg)` }, { transform: `translate(${WAND.x}px,${WAND.y}px) rotate(10deg)` }, { transform: `translate(${WAND.x}px,${WAND.y}px) rotate(0)` }], { duration: 500 });
        sparkles(stage.fx, BOOK.x, BOOK.y, 14, 160);
        // the old thing shrinks away in a puff and the new one pops up
        await tween(300, (t) => picture.setAttribute('transform', `translate(${BOOK.x * t},${BOOK.y * t}) scale(${1 - t})`));
        picture.innerHTML = pic(r.to, BOOK.x - 100, BOOK.y - 120, 200);
        drawWord(r.to);
        await tween(380, (t) => { const s = t < 0.7 ? t / 0.7 * 1.15 : 1.15 - (t - 0.7) / 0.3 * 0.15; picture.setAttribute('transform', `translate(${BOOK.x * (1 - s)},${BOOK.y * (1 - s)}) scale(${s})`); });
        picture.removeAttribute('transform');
        await wait(250);
      },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

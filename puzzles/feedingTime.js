// Feeding Time (reading) — Hattie's feeding sign on the Savanna.
// A sign says what an animal eats. The child reads it, taps the food crates to fill the
// bowl, then taps the bucket. Nothing on the sign is read aloud until the second hint.
//   Tier 1: picture + number ("3 fish"), one crate.
//   Tier 2: a sentence ("The seal eats 5 fish."), two or three crates.
//   Tier 3: a two-part sign ("The bear eats 4 fish and 3 berries."), three crates.
// Tap food in the bowl to take it out again.
import { el, S, O, pick, randInt, shuffle, flash, anim, sparkles } from '../engine/svg.js';
import { L, Wd, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { pic } from '../data/pictures.js';
import { ZOO_ANIMALS, ZOO_FOOD } from '../data/words.js';
import { LEO, MOMO, WENDELL, ELLIE, SUNNY } from '../characters/zoo.js';
import { glow, READ_FONT, bounce } from './kit.js';

const ART = { lion: [LEO, 0.9], monkey: [MOMO, 1], penguin: [WENDELL, 1.15], elephant: [ELLIE, 0.75], seal: [SUNNY, 0.95] };
const ONE = { fish: 'fish', apples: 'apple', bananas: 'banana', carrots: 'carrot', berries: 'berry', leaves: 'leaf' };
const say1 = (f, n) => (n === 1 ? ONE[f] : f);     // "1 apple", "2 apples"
const FOODS = Object.keys(ZOO_FOOD);                   // plural words, as written on the sign
const BOWL = [470, 600], FEED = [860, 520];
let round = null, lastKey = '';

export default {
  id: 'feedingTime',
  rounds: 5,
  skill: 'reading',
  intro: 'ft_intro',

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M-10 420q200-60 420-20t620-10v400H-10z" fill="#e9d48a"/>
      <path d="M0 470q512-40 1024 0v298H0z" fill="#d9c070"/>
      ${[[90, 430, 0.8], [930, 420, 1]].map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-4 0q2-40-16-70M4 0q0-40 20-66" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/>
        <path d="M-70-72q30-30 70-26q50-6 74 22q-34 14-74 10q-40 6-70-6z" fill="#7aa84a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/></g>`).join('')}`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 12; k++) {
      const animal = pick(ZOO_ANIMALS);
      if (tier === 1) {
        const food = pick(FOODS), n = randInt([1, 2, 3][step - 1], [3, 5, 8][step - 1]);
        r = { tier, animal, need: { [food]: n }, crates: [food] };
      } else if (tier === 2) {
        const [food, ...others] = shuffle(FOODS), n = randInt(2, step === 1 ? 5 : 8);
        r = { tier, animal, need: { [food]: n }, crates: shuffle([food, ...others.slice(0, step === 1 ? 1 : 2)]) };
      } else {
        const [a, b, c] = shuffle(FOODS);
        r = { tier, animal, need: { [a]: randInt(1, 5), [b]: randInt(1, step === 1 ? 3 : 5) }, crates: shuffle([a, b, c]) };
      }
      r.key = r.animal + JSON.stringify(r.need);
      if (r.key !== lastKey) break;
    }
    lastKey = r.key; r.tooMany = false;
    round = r;
    return r;
  },

  check(bowl) {
    const { need } = round;
    round.tooMany = Object.keys(bowl).some((f) => bowl[f] > (need[f] || 0));
    return Object.keys(need).every((f) => bowl[f] === need[f]) && Object.keys(bowl).every((f) => !bowl[f] || need[f]);
  },

  prompt(r) { return [L(r === 0 ? 'ft_q' : 'ft_q_short')]; },

  hint(level) {
    const { tier, need, animal } = round;
    if (level >= 3) return { segs: [L('ft_last')] };
    if (round.tooMany) return { segs: [L('ft_too_many')] };
    if (level === 1) return { segs: [L(tier === 1 ? 'ft_look_number' : 'ft_read_slowly')] };
    const parts = Object.entries(need);
    if (tier === 1) return { segs: [L('ft_sign_says'), Nm(parts[0][1]), Wd(say1(parts[0][0], parts[0][1]), '.')] };
    const segs = [L('ft_sign_says'), Wd('the', '', true), Wd(animal), Wd('eats'), Nm(parts[0][1]), Wd(say1(parts[0][0], parts[0][1]), parts.length > 1 ? '' : '.')];
    if (parts.length > 1) segs.push(Wd('and'), Nm(parts[1][1]), Wd(say1(parts[1][0], parts[1][1]), '.'));
    return { segs };
  },

  mount(layer, api) {
    const { tier, need, crates, animal } = round;
    const parts = Object.entries(need);
    // ---- the sign ----
    const signText = tier === 1 ? '' : `The ${animal} eats ${parts.map(([f, n]) => `${n} ${say1(f, n)}`).join(' and ')}.`;
    const lines = signText.length > 30 && parts.length > 1 ? [`The ${animal} eats ${parts[0][1]} ${say1(...parts[0])}`, `and ${parts[1][1]} ${say1(...parts[1])}.`] : [signText];
    S(`<rect x="140" y="96" width="16" height="190" fill="#8a5a34" stroke="${O}" stroke-width="3"/><rect x="868" y="96" width="16" height="190" fill="#8a5a34" stroke="${O}" stroke-width="3"/>
      <rect x="150" y="104" width="724" height="${tier === 1 ? 150 : lines.length > 1 ? 150 : 110}" rx="18" fill="#c98f5a" stroke="${O}" stroke-width="5"/>
      <rect x="164" y="118" width="696" height="${tier === 1 ? 122 : lines.length > 1 ? 122 : 82}" rx="12" fill="#fff3d6" stroke="${O}" stroke-width="3"/>
      ${tier === 1 ? `<text x="430" y="206" text-anchor="end" font-size="84" fill="#3a2412" style="font-family:${READ_FONT}">${parts[0][1]}</text>
        ${pic(ZOO_FOOD[parts[0][0]], 446, 128, 100)}<text x="562" y="200" font-size="56" fill="#3a2412" style="font-family:${READ_FONT}">${say1(...parts[0])}</text>`
        : lines.map((t, i) => `<text x="512" y="${172 + i * 56 - (lines.length > 1 ? 4 : 0)}" text-anchor="middle" font-size="${lines.length > 1 ? 42 : 44}" fill="#3a2412" style="font-family:${READ_FONT}">${t}</text>`).join('')}`,
    { 'pointer-events': 'none' }, layer);
    // ---- the animal (a still copy of its puppet) ----
    const [def, sc] = ART[animal];
    const beast = S(`<g transform="translate(${animal === 'elephant' ? 640 : 700},${animal === 'seal' ? 600 : 610}) scale(${sc})">${def.markup}</g>`, { 'pointer-events': 'none' }, layer);
    // ---- the bowl ----
    S(`<ellipse cx="${BOWL[0]}" cy="${BOWL[1] + 40}" rx="150" ry="20" fill="rgba(90,58,34,.2)"/>
      <path d="M${BOWL[0] - 150} ${BOWL[1] - 10}h300q-10 60-60 60h-180q-50 0-60-60z" fill="#3f8fd6" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M${BOWL[0] - 150} ${BOWL[1] - 10}h300" stroke="#7cc8f2" stroke-width="6"/>`, { 'pointer-events': 'none' }, layer);
    const bowlLayer = el('g', {}, layer);
    let bowl = [];                 // [{ food, g }]
    let locked = false, allowOnly = null;
    const counts = () => bowl.reduce((m, b) => { m[b.food] = (m[b.food] || 0) + 1; return m; }, {});
    const relayout = () => bowl.forEach((b, i) => {
      const row = Math.floor(i / 6), col = i % 6;
      b.g.setAttribute('transform', `translate(${BOWL[0] - 140 + col * 48 + (row % 2) * 20},${BOWL[1] - 60 - row * 34}) scale(.5)`);
    });
    // ---- the crates ----
    const cx = (i) => 140 + i * 130;
    const crateNodes = crates.map((food, i) => {
      const g = S(`<rect x="${cx(i) - 56}" y="420" width="112" height="96" rx="10" fill="#c98f5a" stroke="${O}" stroke-width="4"/>
        <path d="M${cx(i) - 56} 452h112M${cx(i) - 56} 484h112" stroke="#a8713f" stroke-width="3"/>
        ${pic(ZOO_FOOD[food], cx(i) - 40, 360, 80)}
        <rect x="${cx(i) - 60}" y="350" width="120" height="170" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (locked || (allowOnly && allowOnly !== food)) return;
        if (bowl.length >= 12) { sfx('boing'); return; }
        sfx('note', bowl.length % 8);
        const item = { food, g: S(`${pic(ZOO_FOOD[food], 0, 0, 100)}<rect width="100" height="100" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, bowlLayer) };
        item.g.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (locked) return; sfx('click'); bowl = bowl.filter((b) => b !== item); item.g.remove(); relayout(); });
        bowl.push(item); relayout();
        anim(g, [{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 200 });
      });
      return g;
    });
    // ---- the bucket: "done" ----
    const feed = S(`<path d="M${FEED[0] - 46} ${FEED[1] - 50}h92l-10 86h-72z" fill="#cfd4dc" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M${FEED[0] - 46} ${FEED[1] - 50}q46-60 92 0" fill="none" stroke="${O}" stroke-width="5"/>
      <path d="M${FEED[0] - 18} ${FEED[1] - 6}l14 16 26-30" fill="none" stroke="#4f9d52" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="${FEED[0] - 60}" y="${FEED[1] - 100}" width="120" height="150" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    feed.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (locked) return;
      sfx('click');
      anim(feed, [0, -8, 8, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 300, origin: '50% 100%' });
      api.answer(counts());
    });
    const nextNeed = () => {
      const c = counts();
      const extra = Object.keys(c).find((f) => c[f] > (need[f] || 0));
      if (extra) return { remove: extra };
      const f = Object.keys(need).find((k) => (c[k] || 0) < need[k]);
      return f ? { add: f } : { feed: true };
    };
    return {
      wrong() { sfx('boing'); flash(bowlLayer, 'shake', 400); },
      scaffold(level) {
        layer.querySelectorAll('.hintglow').forEach((g) => g.remove());
        const nx = nextNeed();
        if (level >= 2) {
          if (nx.add) glow(layer, cx(crates.indexOf(nx.add)), 440, 78, crateNodes[0]);
          else if (nx.feed) glow(layer, FEED[0], FEED[1] - 20, 80, feed);
          else glow(layer, BOWL[0], BOWL[1] - 40, 150, bowlLayer);
        }
        if (level >= 3) {
          allowOnly = nx.add || '-';
          crateNodes.forEach((g, i) => g.classList.toggle('dim', crates[i] !== nx.add));
        }
      },
      async celebrate() {
        locked = true;
        crateNodes.forEach((g) => g.classList.remove('dim'));
        sfx('munch');
        sparkles(stage.fx, BOWL[0], BOWL[1] - 40, 12, 120);
        await Promise.all([bounce(beast, 600), ...bowl.map((b, i) => anim(b.g, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: i * 40, fill: 'forwards' }))]);
      },
      nudge() { anim(feed, [{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 500, origin: '50% 50%' }); },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

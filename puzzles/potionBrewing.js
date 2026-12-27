// Potion Brewing (math: measurement) — Hazel's potion bench in the Witch Hut.
//   Tier 1: count scoops. The recipe card shows a number and that many scoops; the child taps
//           the jar once per scoop (Biscuit counts aloud), then taps Hazel's spoon to stir.
//   Tier 2: add two ingredients (how many scoops in all? to 10, 15, then 20; counting on from
//           the first number), and heavier / lighter on a scale.
//   Tier 3: measure with units (how many spoons long?), and fill a jar to a half, a quarter,
//           three quarters or the top, then stir.
// Every number and word in a prompt is spoken by Biscuit, so the word clips are only needed
// in her voice; Hazel says only whole lines.
import { el, S, O, pick, randInt, shuffle, anim, tween, sparkles, wait } from '../engine/svg.js';
import { L, Wd, Nm } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { POTION_STUFF, WEIGH_PAIRS, MEASURE_THINGS } from '../data/words.js';
import { pic } from '../data/pictures.js';
import { HAZEL } from '../characters/woods.js';
import { choices, glow, READ_FONT, word } from './kit.js';

const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
// ---- ingredients: centred on (0,0), about 36 across ----
const STUFF = {
  stardust: `<path d="M0-18l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd54a" ${st} stroke-width="3"/>`,
  berries: `<circle cx="-7" cy="4" r="9" fill="#7a4fc4" ${st} stroke-width="2.500"/><circle cx="8" cy="2" r="9" fill="#7a4fc4" ${st} stroke-width="2.500"/><circle cx="1" cy="-10" r="8" fill="#8f66d6" ${st} stroke-width="2.500"/>`,
  acorns: `<path d="M-12-2h24q0 20-12 20T-12-2z" fill="#c98f5a" ${st} stroke-width="3"/><path d="M-14-2q0-12 14-12t14 12z" fill="#8a5a34" ${st} stroke-width="3"/><path d="M0-14v-6" stroke="${O}" stroke-width="3"/>`,
  petals: `<path d="M0 16q-18-14-8-30q8-2 8 8q0-10 8-8q10 16-8 30z" fill="#ff9ec4" ${st} stroke-width="3"/>`,
  bubbles: `<circle cx="-6" cy="4" r="10" fill="#bfe6ff" ${st} stroke-width="2.500"/><circle cx="9" cy="-6" r="7" fill="#bfe6ff" ${st} stroke-width="2.500"/><circle cx="-8" cy="1" r="2.500" fill="#fff"/>`,
};
const BREW = { stardust: '#ffe680', berries: '#b48ce8', acorns: '#d9b07a', petals: '#ffb6d4', bubbles: '#9fdcff' };
// ---- things to weigh: centred, about 120 across ----
const THING = {
  pumpkin: `<path d="M0-58q4-12 14-14" stroke="#4f7f45" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="-24" cy="-6" rx="34" ry="44" fill="#f08a2c" ${st}/><ellipse cx="24" cy="-6" rx="34" ry="44" fill="#f08a2c" ${st}/><ellipse cx="0" cy="-6" rx="26" ry="48" fill="#f6a03c" ${st}/>`,
  feather: `<path d="M-50 40Q-20-50 50-50Q30 20-50 40z" fill="#fffaf0" ${st}/><path d="M-50 40Q0-10 44-44" fill="none" ${st} stroke-width="3"/><path d="M-20 0l-10-14M0-16l-10-16M-10 16l14-4M10 0l16 0" stroke="#c9b98a" stroke-width="3"/>`,
  rock: `<path d="M-54 40q-12-60 30-70q20-16 46 0q44 10 32 70z" fill="#a9a9a0" ${st}/><path d="M-20-10q14-8 28 0" stroke="#8a8a80" stroke-width="4" fill="none"/>`,
  leaf: `<path d="M-40 30q0-60 70-70q4 70-70 70z" fill="#62b865" ${st}/><path d="M-40 30Q0 0 24-34" fill="none" ${st} stroke-width="3"/>`,
  teapot: `<path d="M44-6q30-10 34-36l10 4q-2 40-40 50z" fill="#3a3f4b" ${st}/><path d="M-44-20q-26 0-22 22q4 14 22 14" fill="none" stroke="${O}" stroke-width="10"/><path d="M-48 2q0-44 48-44t48 44q0 34-48 34t-48-34z" fill="#3a3f4b" ${st}/><path d="M-26-40q26-12 52 0" fill="#4b3a8c" ${st}/><circle cx="0" cy="-50" r="7" fill="#ffd54a" ${st} stroke-width="3"/>`,
  acorn: `<path d="M-30 -6h60q0 50-30 50T-30-6z" fill="#c98f5a" ${st}/><path d="M-36-6q0-30 36-30t36 30z" fill="#8a5a34" ${st}/><path d="M0-36v-14" stroke="${O}" stroke-width="5"/>`,
  apple: pic('apple', -55, -55, 110),
};
// ---- long things to measure, drawn from x=0 to x=len along y=0 ----
const LONG = {
  wand: (len) => `<path d="M0 0H${len - 30}" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M0 0H${len - 30}" stroke="#3a2412" stroke-width="10" stroke-linecap="round"/>
    <path d="M${len - 26}-20l6 13 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z" transform="translate(12,0)" fill="#ffd54a" ${st} stroke-width="3"/>`,
  broom: (len) => `<path d="M0 0H${len - 70}" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M0 0H${len - 70}" stroke="#a8713f" stroke-width="8" stroke-linecap="round"/>
    <path d="M${len - 74}-12h10l64-14v52l-64-14h-10z" fill="#e8c35a" ${st}/><path d="M${len - 60}-10v20" stroke="${O}" stroke-width="3"/>`,
  snake: (len) => { const n = Math.max(2, Math.round(len / 60)), w = (len - 34) / n;
    return `<path d="M0 0${Array.from({ length: n }, (_, i) => `q${w / 2} ${i % 2 ? 22 : -22} ${w} 0`).join('')}" fill="none" stroke="${O}" stroke-width="24" stroke-linecap="round"/>
      <path d="M0 0${Array.from({ length: n }, (_, i) => `q${w / 2} ${i % 2 ? 22 : -22} ${w} 0`).join('')}" fill="none" stroke="#62b865" stroke-width="16" stroke-linecap="round"/>
      <ellipse cx="${len - 20}" cy="0" rx="22" ry="16" fill="#62b865" ${st} stroke-width="3"/><circle cx="${len - 14}" cy="-5" r="3" fill="${O}"/><path d="M${len + 2} 2l10 0-4 4M${len + 12} 2l-4-4" stroke="#e2473b" stroke-width="2.500" fill="none"/>`; },
};
const SPOON_U = 84;   // one spoon long
const spoon = (x, y) => `<g transform="translate(${x},${y}) scale(1.3)"><path d="M4 0H40" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M4 0H40" stroke="#c98f5a" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="50" cy="0" rx="12" ry="9" fill="#c98f5a" ${st} stroke-width="3"/></g>`;

const FILLS = { 1: ['quarter', 'half'], 2: ['half', 'quarter', 'three'], 3: ['three', 'quarter', 'half', 'full'] };
const FILL_PARTS = { quarter: 1, half: 2, three: 3, full: 4 };
const FILL_TEXT = { quarter: ['¼', 'one quarter'], half: ['½', 'half'], three: ['¾', 'three quarters'], full: ['1', 'full'] };

let round = null, recent = [], turn = 0;
const POT = { x: 470, y: 500 }, JAR = { x: 220, y: 520 }, SPOON = { x: 730, y: 520 };

export default {
  id: 'potionBrewing',
  rounds: 5,
  skill: 'math',
  intro: 'pb_intro',
  speaker: 'hazel',
  actors: [{ def: HAZEL, x: 900, y: 650, scale: 0.7 }],

  background() {
    return `<rect width="1024" height="768" fill="#8a5a34"/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 90} 0v600" stroke="#6b4423" stroke-width="4"/>`).join('')}
      <path d="M0 0h1024v30q-512 26-1024 0z" fill="#4b3a8c"/>
      <path d="M0 600h1024v168H0z" fill="#6b4423"/><path d="M0 600h1024" stroke="${O}" stroke-width="5"/>
      <rect x="40" y="580" width="800" height="26" rx="8" fill="#a8713f" ${st}/>`;
  },

  generate(tier, step) {
    turn++;
    let r;
    for (let k = 0; k < 12; k++) {
      if (tier === 1) {
        const [lo, hi] = [[1, 5], [3, 8], [5, 10]][step - 1];
        r = { kind: 'scoop', target: randInt(lo, hi), stuff: pick(POTION_STUFF) };
        r.key = `s${r.target}`;
      } else if (tier === 2) {
        if (turn % 2) {
          // to 10, then to 15, then to 20 (both numbers 5 or more, so counting all is slow and
          // counting on from the bigger number pays off)
          let a, b;
          if (step === 1) { a = randInt(2, 8); b = randInt(2, 10 - a); }
          else if (step === 2) { a = randInt(6, 9); b = randInt(11 - a, 15 - a); }
          else { a = randInt(5, 10); b = randInt(Math.max(5, 11 - a), Math.min(10, 20 - a)); }
          r = { kind: 'add', a, b, answer: a + b, stuff: pick(POTION_STUFF), stuff2: pick(POTION_STUFF) };
          r.key = `a${a}${b}`;
        } else {
          const [heavy, light] = pick(WEIGH_PAIRS), ask = pick(['heavier', 'lighter']), left = Math.random() < 0.5;
          r = { kind: 'weigh', items: left ? [heavy, light] : [light, heavy], ask };
          r.answer = r.items.indexOf(ask === 'heavier' ? heavy : light);
          r.key = `w${r.items}${ask}`;
        }
      } else if (turn % 2) {
        const [lo, hi] = [[2, 5], [3, 7], [4, 9]][step - 1];
        r = { kind: 'measure', thing: pick(MEASURE_THINGS), answer: randInt(lo, hi) };
        r.key = `m${r.thing}${r.answer}`;
      } else {
        const f = pick(FILLS[step]);
        r = { kind: 'fill', fill: f, target: FILL_PARTS[f], stuff: pick(POTION_STUFF) };
        r.key = `f${f}`;
      }
      if (!recent.includes(r.key)) break;
    }
    recent = [r.key, ...recent].slice(0, 3);
    r.tier = tier; r.step = step; r.count = 0; r.miss = null;
    if (r.kind === 'add' || r.kind === 'measure') {
      const max = r.kind === 'add' ? 20 : 10, n = step === 1 ? 3 : 4;
      const ds = shuffle([1, -1, 2, -2, 3].map((d) => r.answer + d).filter((v) => v >= 1 && v <= max));
      r.choices = shuffle([r.answer, ...ds.slice(0, n - 1)]).sort((x, y) => x - y);
    }
    round = r;
    return r;
  },

  check(a) {
    const r = round;
    if (r.kind === 'scoop' || r.kind === 'fill') {
      if (a === 'scoop') {
        if (r.count >= r.target) { r.miss = 'over'; r.count = 0; return false; }
        r.count++;
        return 'more';
      }
      if (a === 'stir') { if (r.count === r.target) return true; r.miss = 'under'; return false; }
      return false;
    }
    return a === r.answer;
  },

  prompt(ri) {
    const r = round;
    if (r.kind === 'scoop') {
      return {
        segs: [],
        async after(say) {
          if (!(await say([Nm(r.target), L(r.target === 1 ? 'pb_scoop_of' : 'pb_scoops_of'), Wd(r.stuff, '.')], 'biscuit'))) return;
          if (ri === 0) await say([L('pb_tap_jar')]);
        },
      };
    }
    if (r.kind === 'fill') {
      return { segs: [L({ quarter: 'pb_fill_quarter', half: 'pb_fill_half', three: 'pb_fill_three', full: 'pb_fill_full' }[r.fill])],
        async after(say) { if (ri < 2) await say([L('pb_pour')]); } };
    }
    if (r.kind === 'add') {
      return { segs: [], async after(say) { if (!(await say([Nm(r.a), L('pb_and'), Nm(r.b, '.')], 'biscuit'))) return; await say([L('pb_how_many_all')]); } };
    }
    if (r.kind === 'weigh') return { segs: [L(r.ask === 'heavier' ? 'pb_heavier' : 'pb_lighter')] };
    return { segs: [], after: (say) => say([L('pb_how_long'), Wd(r.thing, '?')], 'biscuit') };
  },

  hint(level) {
    const r = round, v = r.view;
    if (r.kind === 'scoop' || r.kind === 'fill') {
      const miss = r.miss;
      if (level >= 3 && r.count === r.target) return { segs: [L('pb_last_stir')] };
      if (r.kind === 'fill') {
        const id = { quarter: 'pb_hint_quarter', half: 'pb_hint_half', three: 'pb_hint_three', full: 'pb_hint_full' }[r.fill];
        return { segs: miss === 'over' ? [L('pb_too_many')] : [L('pb_need_more')], after: (say) => say([L(id)]) };
      }
      const first = miss === 'over' ? [L('pb_too_many')] : [L('pb_need_more')];
      if (level === 1) return { segs: first, after: (say) => say([L('pb_count_scoops')]) };
      return { segs: first, after: (say) => say([L('pb_we_need'), Nm(r.target), L(r.target === 1 ? 'pb_scoop_of' : 'pb_scoops_of'), Wd(r.stuff, '.')], 'biscuit') };
    }
    if (level >= 3) return { segs: [L('hazel_last')] };
    if (r.kind === 'weigh') return { segs: [L('pb_heavy_hint')] };
    if (r.kind === 'add' && level === 1 && r.answer > 10) {
      // count on from the first number
      return {
        segs: [],
        async after(say) {
          if (!(await say([L('tp_start_at'), Nm(r.a, '.')], 'biscuit'))) return;
          for (let i = 0; i < r.b; i++) { v.pulse(r.a + i); if (!(await say([Nm(r.a + i + 1, i === r.b - 1 ? '!' : ',')], 'biscuit'))) return; }
        },
      };
    }
    if (r.kind === 'add') {
      return {
        segs: [L('pb_count_all')],
        async after(say) { for (let i = 0; i < r.answer; i++) { v.pulse(i); if (!(await say([Nm(i + 1, i === r.answer - 1 ? '!' : ',')], 'biscuit'))) return; } },
      };
    }
    return {
      segs: [L('pb_count_spoons')],
      async after(say) { for (let i = 0; i < r.answer; i++) { v.pulse(i); if (!(await say([Nm(i + 1, i === r.answer - 1 ? '!' : ',')], 'biscuit'))) return; } },
    };
  },

  mount(layer, api) {
    const r = round;
    if (r.kind === 'scoop' || r.kind === 'fill') return mountBrew(layer, api, r);
    if (r.kind === 'weigh') return mountWeigh(layer, api, r);
    return mountCount(layer, api, r);
  },
};

// ---------------------------------------------------------------------
//  Tap-to-add rounds: scoops into the pot (Tier 1) or pours into the jar (Tier 3)
// ---------------------------------------------------------------------
function mountBrew(layer, api, r) {
  const isFill = r.kind === 'fill';
  // the recipe card
  if (isFill) {
    const [sym, name] = FILL_TEXT[r.fill];
    S(`<rect x="60" y="70" width="290" height="200" rx="20" fill="#fffaf0" ${st} stroke-width="5"/>
      ${word(205, 130, sym, 86)}${word(205, 222, name, 40)}`, {}, layer);
  } else {
    const n = r.target;
    S(`<rect x="60" y="60" width="380" height="230" rx="20" fill="#fffaf0" ${st} stroke-width="5"/>${word(130, 150, String(n), 110)}
      ${Array.from({ length: n }, (_, i) => `<g transform="translate(${222 + (i % 5) * 46},${130 + Math.floor(i / 5) * 76}) scale(1.25)">${STUFF[r.stuff]}</g>`).join('')}`, {}, layer);
  }
  // the vessel: a cauldron for scoops, a tall jar with four parts for pouring
  const contents = el('g', {}, layer);
  let vessel;
  if (isFill) {
    vessel = S(`<rect x="${POT.x - 80}" y="250" width="160" height="320" rx="20" fill="#e8f7ff" fill-opacity=".5" ${st} stroke-width="5"/>
      <rect x="${POT.x - 64}" y="230" width="128" height="26" rx="8" fill="#a8713f" ${st}/>
      ${[1, 2, 3].map((k) => `<path d="M${POT.x - 80} ${570 - k * 78}h40" stroke="${O}" stroke-width="4"/>`).join('')}`, {}, layer);
    layer.appendChild(contents);
  } else {
    vessel = S(`<path d="M${POT.x - 110} 600l-14 20M${POT.x + 110} 600l14 20" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
      <path d="M${POT.x - 130} 470q0 140 130 140t130-140z" fill="#3a3f4b" ${st} stroke-width="5"/>
      <ellipse cx="${POT.x}" cy="470" rx="130" ry="28" fill="#2a2e38" ${st} stroke-width="5"/>`, {}, layer);
    layer.appendChild(contents);
  }
  // the jar (or bottle) to tap, and Hazel's spoon
  const jar = S(isFill
    ? `<path d="M-30-90h60v30q40 20 40 80v60q0 20-20 20h-100q-20 0-20-20V20q0-60 40-80z" fill="${BREW[r.stuff]}" fill-opacity=".9" ${st} stroke-width="5"/><rect x="-20" y="-114" width="40" height="26" rx="6" fill="#a8713f" ${st}/>
       <g transform="translate(0,40) scale(1.2)">${STUFF[r.stuff]}</g><rect x="-80" y="-120" width="160" height="240" fill="transparent" pointer-events="all"/>`
    : `<rect x="-70" y="-80" width="140" height="160" rx="24" fill="#e8f7ff" fill-opacity=".7" ${st} stroke-width="5"/><rect x="-56" y="-100" width="112" height="26" rx="8" fill="#a8713f" ${st}/>
       ${Array.from({ length: 6 }, (_, i) => `<g transform="translate(${-36 + (i % 3) * 36},${-20 + Math.floor(i / 3) * 44})">${STUFF[r.stuff]}</g>`).join('')}
       <rect x="-80" y="-110" width="160" height="200" fill="transparent" pointer-events="all"/>`,
  { transform: `translate(${JAR.x},${JAR.y})`, class: 'hot' }, layer);
  jar.addEventListener('pointerdown', (e) => { e.preventDefault(); if (busy) return; api.answer('scoop'); });
  const spoonBtn = S(`<circle r="70" fill="#fffaf0" ${st} stroke-width="5"/><g transform="rotate(-40)"><path d="M-50 0H24" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M-50 0H24" stroke="#c98f5a" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="40" cy="0" rx="20" ry="15" fill="#c98f5a" ${st} stroke-width="4"/></g><circle r="74" fill="transparent" pointer-events="all"/>`,
  { transform: `translate(${SPOON.x},${SPOON.y})`, class: 'hot' }, layer);
  spoonBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); if (busy) return; sfx('pop'); api.answer('stir'); });
  let busy = false;

  const blobAt = (i) => [POT.x - 90 + (i % 5) * 45, 462 + (Math.floor(i / 5) ? 12 : -4)];
  const draw = () => {
    contents.textContent = '';
    if (isFill) {
      if (r.count) S(`<rect x="${POT.x - 74}" y="${570 - r.count * 78}" width="148" height="${r.count * 78 - 6}" rx="${r.count === 4 ? 14 : 4}" fill="${BREW[r.stuff]}" opacity=".9"/>`, {}, contents);
    } else {
      if (r.count) S(`<ellipse cx="${POT.x}" cy="470" rx="122" ry="22" fill="${BREW[r.stuff]}" opacity=".85"/>`, {}, contents);
      for (let i = 0; i < r.count; i++) { const [x, y] = blobAt(i); S(`<g transform="translate(${x},${y}) scale(1.05)">${STUFF[r.stuff]}</g>`, {}, contents); }
    }
  };
  draw();
  const flyScoop = async () => {
    const f = S(isFill ? `<circle r="12" fill="${BREW[r.stuff]}" ${st} stroke-width="3"/>` : STUFF[r.stuff], {}, layer);
    const [tx, ty] = isFill ? [POT.x, 260] : blobAt(r.count - 1);
    await tween(320, (t) => f.setAttribute('transform', `translate(${JAR.x + (tx - JAR.x) * t},${JAR.y - 90 + (ty - JAR.y + 90) * t - Math.sin(Math.PI * t) * 90})`));
    f.remove();
  };
  const tip = async () => {
    busy = true;
    sfx('burp');
    await anim(vessel, [{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0)' }], { duration: 600, origin: '50% 100%' });
    draw();
    busy = false;
  };
  let spoonGlow = null;
  r.view = {};
  return {
    async step() {
      sfx(isFill ? 'splash' : 'bubble');
      anim(jar, [{ transform: `translate(${JAR.x}px,${JAR.y}px) rotate(0)` }, { transform: `translate(${JAR.x + 30}px,${JAR.y - 20}px) rotate(24deg)` }, { transform: `translate(${JAR.x}px,${JAR.y}px) rotate(0)` }], { duration: 300 });
      const n = r.count;
      if (!isFill) api.say([Nm(n)]);
      await flyScoop();
      draw();
    },
    wrong() { if (r.miss === 'over') tip(); else anim(spoonBtn, [0, -10, 10, -6, 0].map((a) => ({ transform: `translate(${SPOON.x}px,${SPOON.y}px) rotate(${a}deg)` })), { duration: 400 }); },
    scaffold(level) {
      if (level >= 2 && r.count === r.target && !spoonGlow) spoonGlow = glow(layer, SPOON.x, SPOON.y, 84, spoonBtn);
      if (level >= 2 && isFill) S([1, 2, 3, 4].filter((k) => k === r.target).map((k) => `<path d="M${POT.x - 96} ${570 - k * 78}h192" stroke="#ffd54a" stroke-width="6" stroke-dasharray="12 8" class="pulse" style="transform-origin:${POT.x}px ${570 - k * 78}px"/>`).join(''), { 'pointer-events': 'none' }, layer);
    },
    async celebrate() {
      sfx('zap');
      const puff = S(`<circle r="60" fill="${BREW[r.stuff]}" opacity=".85"/><circle cx="-40" cy="20" r="40" fill="${BREW[r.stuff]}" opacity=".8"/><circle cx="44" cy="16" r="44" fill="${BREW[r.stuff]}" opacity=".8"/>`, { 'pointer-events': 'none' }, layer);
      sparkles(stage.fx, POT.x, 360, 12, 140);
      await tween(900, (t) => puff.setAttribute('transform', `translate(${POT.x},${(isFill ? 230 : 430) - t * 160}) scale(${0.3 + t})`));
      puff.remove();
    },
    nudge() { anim(jar, [{ transform: `translate(${JAR.x}px,${JAR.y}px) scale(1)` }, { transform: `translate(${JAR.x}px,${JAR.y}px) scale(1.08)` }, { transform: `translate(${JAR.x}px,${JAR.y}px) scale(1)` }], { duration: 500 }); },
  };
}

// ---------------------------------------------------------------------
//  Heavier or lighter: a balance scale held level by Hazel's magic
// ---------------------------------------------------------------------
function mountWeigh(layer, api, r) {
  const C = { x: 470, y: 250 };
  S(`<path d="M${C.x - 60} 560h120l-20-30h-80z" fill="#a8713f" ${st}/><path d="M${C.x} 530V${C.y}" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M${C.x} 530V${C.y}" stroke="#c98f5a" stroke-width="8" stroke-linecap="round"/>`, {}, layer);
  const beam = S(`<path d="M${C.x - 230} ${C.y}H${C.x + 230}" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M${C.x - 230} ${C.y}H${C.x + 230}" stroke="#ffd54a" stroke-width="8" stroke-linecap="round"/><circle cx="${C.x}" cy="${C.y}" r="14" fill="#ffd54a" ${st}/>`, {}, layer);
  const pans = [-1, 1].map((s, i) => {
    const g = S(`<path d="M${C.x + s * 230} ${C.y}l-70 120M${C.x + s * 230} ${C.y}l70 120" stroke="${O}" stroke-width="3"/>
      <path d="M${C.x + s * 230 - 90} ${C.y + 120}h180q-10 40-90 40t-90-40z" fill="#cfd4dc" ${st}/>
      <g transform="translate(${C.x + s * 230},${C.y + 70}) scale(.9)">${THING[r.items[i]]}</g>`, {}, layer);
    return g;
  });
  const sparkle = S(`<g class="pulse" style="transform-origin:${C.x}px ${C.y - 40}px">${[[-30, -40], [0, -60], [30, -40]].map(([x, y]) => `<path d="M${C.x + x} ${C.y + y - 8}l3 6 6 2-6 2-3 6-3-6-6-2 6-2z" fill="#fff3a0"/>`).join('')}</g>`, {}, layer);
  const c = choices(layer, api, r.items.map((t, i) => ({ value: i, art: (x, y) => `<g transform="translate(${x},${y}) scale(.75)">${THING[t]}</g>` })), r.answer, { y: 660, w: 200, h: 130, gap: 120 });
  r.view = {};
  const tilt = async (deg, ms = 900) => {
    const heavy = r.items.indexOf(r.ask === 'heavier' ? r.items[r.answer] : r.items[1 - r.answer]);
    const a = (heavy === 0 ? -1 : 1) * deg;
    await tween(ms, (t) => {
      const k = Math.sin((t * Math.PI) / 2) * a, rad = (k * Math.PI) / 180;
      beam.setAttribute('transform', `rotate(${k} ${C.x} ${C.y})`);
      pans.forEach((p, i) => p.setAttribute('transform', `translate(0,${((i ? 1 : -1) * Math.sin(rad) * 230).toFixed(1)})`));
    });
  };
  return {
    ...c,
    scaffold(level) { c.scaffold(level); if (level >= 2) { tilt(4, 400).then(() => tilt(0, 300)); } },
    async celebrate() { sparkle.remove(); sfx('thud'); await Promise.all([c.celebrate(), tilt(14)]); await wait(300); },
  };
}

// ---------------------------------------------------------------------
//  Counting rounds: add two ingredients (Tier 2) or measure in spoons (Tier 3)
// ---------------------------------------------------------------------
function mountCount(layer, api, r) {
  const marks = [];
  if (r.kind === 'add') {
    S(`<rect x="70" y="80" width="800" height="300" rx="24" fill="#fffaf0" ${st} stroke-width="5"/>${word(470, 230, '+', 90)}`, {}, layer);
    const group = (n, stuff, x0, offset) => {
      S(word(x0 + 150, 130, String(n), 64), {}, layer);
      for (let i = 0; i < n; i++) {
        const g = S(`<g transform="scale(1.15)">${STUFF[stuff]}</g>`, {}, layer);
        g.home = [x0 + 50 + (i % 5) * 50, 230 + Math.floor(i / 5) * 60];
        g.setAttribute('transform', `translate(${g.home})`);
        marks[offset + i] = g;
      }
    };
    group(r.a, r.stuff, 110, 0);
    group(r.b, r.stuff2, 530, r.a);
  } else {
    const len = r.answer * SPOON_U, x0 = 470 - len / 2;
    S(`<rect x="50" y="120" width="830" height="300" rx="24" fill="#fffaf0" ${st} stroke-width="5"/><g transform="translate(${x0},230) scale(1,1.4)">${LONG[r.thing](len)}</g>
      <path d="M${x0} 180v200M${x0 + len} 180v200" stroke="#c9b98a" stroke-width="3" stroke-dasharray="8 6"/>`, {}, layer);
    for (let i = 0; i < r.answer; i++) {
      const g = S(spoon(0, 0), {}, layer);
      g.home = [x0 + i * SPOON_U, 330];
      g.setAttribute('transform', `translate(${g.home})`);
      marks.push(g);
    }
  }
  r.view = {
    pulse(i) {
      const g = marks[i]; if (!g) return;
      sfx('note', i % 8);
      anim(g, [{ transform: `translate(${g.home[0]}px,${g.home[1]}px) scale(1)` }, { transform: `translate(${g.home[0]}px,${g.home[1] - 12}px) scale(1.3)` }, { transform: `translate(${g.home[0]}px,${g.home[1]}px) scale(1)` }], { duration: 380 });
    },
  };
  const right = r.choices.indexOf(r.answer);
  return choices(layer, api, r.choices.map((v) => ({ value: v, art: (x, y) => `<text x="${x}" y="${y + 22}" text-anchor="middle" font-size="64" fill="#3a2412" style="font-family:${READ_FONT}">${v}</text>` })),
    right, { y: 660, w: 124, h: 108, gap: 28 });
}

/** For tests: the current round. */
export const peek = () => round;

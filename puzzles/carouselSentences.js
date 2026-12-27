// Carousel Sentences (reading, sentences) — the carousel on Ride Hill.
// Tap word cards in order; each one hops onto the next carousel horse.
//   Tier 1: put 3 picture-words in order ("The cat naps.").
//   Tier 2: build a 4–6 word sentence that starts with a capital letter and ends with a period.
//   Tier 3: fix a mixed-up sentence, and choose its end mark: asking (?) or telling (.).
//           Steps 2-3: longer sentences with bigger words; step 3 adds one extra word card
//           that does not belong (a look-alike such as "they" for "the").
// Tap a card on a horse to send it back. Every sentence is also a line id (cs_s_..), so it can be voiced.
import { el, S, O, pick, shuffle, flash, anim, sparkles, tween } from '../engine/svg.js';
import { L } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { pic, PICS } from '../data/pictures.js';
import { glow, READ_FONT } from './kit.js';

// [line id, the words (the last word carries the end mark)]
const BANK = {
  1: [['cs_s_01', 'The cat naps.'], ['cs_s_02', 'A dog runs.'], ['cs_s_03', 'The hen sits.'], ['cs_s_04', 'A pig digs.'],
    ['cs_s_05', 'The bug hops.'], ['cs_s_06', 'A fish swims.'], ['cs_s_07', 'The frog jumps.'], ['cs_s_08', 'A fox naps.']],
  2: [['cs_s_11', 'The dog can run.'], ['cs_s_12', 'I see a red bus.'], ['cs_s_13', 'We like to hop.'], ['cs_s_14', 'My cat is big.'],
    ['cs_s_15', 'The sun is hot.'], ['cs_s_16', 'Pip has a big bag.'], ['cs_s_17', 'Zibby can see the moon.'], ['cs_s_18', 'The fish is in the pond.']],
  3: [['cs_s_21', 'Where is my hat?'], ['cs_s_22', 'Can you see the moon?'], ['cs_s_23', 'Is the pie hot?'], ['cs_s_24', 'Do you like the fair?'],
    ['cs_s_25', 'The moon is very big.'], ['cs_s_26', 'Zibby likes to hop.'], ['cs_s_27', 'We rode the big wheel.'], ['cs_s_28', 'Who ate my popcorn?']],
  // [id, sentence, the extra word that does not belong (step 3)]
  '3b': [['cs_s_31', 'The penguin dove into the cold water.', 'they'], ['cs_s_32', 'Can we ride the big wheel again?', 'when'],
    ['cs_s_33', 'Hazel stirred the green potion slowly.', 'stir'], ['cs_s_34', 'Why did the seal splash Biscuit?', 'who'],
    ['cs_s_35', 'The fairies danced around the flowers.', 'dance'], ['cs_s_36', 'Walter climbed up the tall tower.', 'climb'],
    ['cs_s_37', 'Where did the little ladybug go?', 'went'], ['cs_s_38', 'We planted seeds in the sunny garden.', 'plant']],
};
const SLOT_Y = 270, TRAY_Y = 560;
let round = null, lastId = '';

/** Split a sentence into cards. Tier 1 keeps the period on the last word; tiers 2–3 make it its own card. */
function cards(text, tier) {
  const words = text.slice(0, -1).split(' '), mark = text.slice(-1);
  if (tier === 1) { words[words.length - 1] += mark; return words; }
  return [...words, mark];
}

export default {
  id: 'carouselSentences',
  rounds: 5,
  skill: 'reading',
  intro: 'cs_intro',

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 470h1024v298H0z" fill="#8fd16f"/>
      <path d="M90 140L512 40l422 100z" fill="#e2473b" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M180 120L512 40 300 140zM512 40l120 100h120z" fill="#fffaf0"/>
      <rect x="90" y="136" width="844" height="34" fill="#ffd54a" stroke="${O}" stroke-width="5"/>
      ${Array.from({ length: 13 }, (_, i) => `<circle cx="${120 + i * 66}" cy="153" r="7" fill="#fff3b0" class="twinkle" style="animation-delay:-${i * 0.3}s"/>`).join('')}
      <rect x="110" y="396" width="804" height="40" rx="16" fill="#c98f5a" stroke="${O}" stroke-width="5"/>
      <rect x="130" y="436" width="764" height="20" rx="8" fill="#a8713f" stroke="${O}" stroke-width="4"/>`;
  },

  generate(tier, step = 1) {
    let pickd;
    const bank = tier === 3 && step > 1 ? BANK['3b'] : BANK[tier];
    for (let k = 0; k < 8; k++) { pickd = pick(bank); if (pickd[0] !== lastId) break; }
    lastId = pickd[0];
    const answer = cards(pickd[1], tier);
    let tray = shuffle(answer.map((t, i) => ({ t, i })));
    if (tier === 3) tray.push({ t: answer[answer.length - 1] === '?' ? '.' : '?', i: -1 });   // the other end mark
    if (tier === 3 && step === 3 && pickd[2]) tray.push({ t: pickd[2], i: -2 });             // a word that does not belong
    if (tier === 3) tray = shuffle(tray);
    else if (tray.every((c, i) => c.i === i)) tray.reverse();
    round = { tier, id: pickd[0], text: pickd[1], answer, tray, placed: [] };
    return round;
  },

  check(order) {
    return order.length === round.answer.length && order.every((t, i) => t === round.answer[i]);
  },

  prompt(r) {
    const { tier, id } = round;
    if (tier === 3) return [L(r === 0 ? 'cs_q_fix' : 'cs_q_fix_short')];
    return [L(r === 0 ? 'cs_q_build' : 'cs_q_build_short'), L(id)];
  },

  hint(level) {
    const { tier, id } = round;
    if (level >= 3) return { segs: [L('cs_last')] };
    if (level === 1) return { segs: tier === 3 ? [L('cs_hint_ask')] : tier === 2 ? [L('cs_hint_first')] : [L(id)] };
    return { segs: [L('cs_it_says'), L(id)] };
  },

  mount(layer, api) {
    const { tier, answer, tray } = round;
    const n = answer.length;
    const slotW = Math.min(150, (n > 7 ? 860 : 760) / n), x0 = 512 - ((n - 1) * slotW) / 2;
    const slotX = (i) => x0 + i * slotW;
    // horses (one per word) bobbing on poles
    for (let i = 0; i < n; i++) {
      S(`<path d="M${slotX(i)} 170v230" stroke="#ffd54a" stroke-width="8"/><path d="M${slotX(i)} 170v230" stroke="${O}" stroke-width="2" stroke-dasharray="6 10"/>
        <g class="bob" style="animation-delay:-${i * 0.5}s;animation-duration:1.8s"><path d="M${slotX(i) - 40} 350q0-26 30-26h30q16-20 30-8l-6 10q-8 30-30 34h-50z" fill="${['#fffaf0', '#ff9ec4', '#9be7ff', '#ffd54a'][i % 4]}" stroke="${O}" stroke-width="3.500" stroke-linejoin="round"/></g>`, { 'pointer-events': 'none' }, layer);
      el('rect', { x: slotX(i) - slotW / 2 + 6, y: SLOT_Y - 40, width: slotW - 12, height: 80, rx: 14, fill: 'rgba(255,250,240,.6)', stroke: O, 'stroke-width': 3, 'stroke-dasharray': '8 6', 'pointer-events': 'none' }, layer);
    }
    // a long tray goes in two rows so the cards stay big enough to read
    const rows = tray.length > 7 ? 2 : 1, perRow = Math.ceil(tray.length / rows);
    const trayW = Math.min(150, 900 / perRow);
    const placed = [];         // card objects in slot order
    let locked = false, allowOnly = null;
    const draw = (c) => {
      const isPic = tier === 1 && PICS[c.t.replace(/[.?]$/, '').toLowerCase()];
      const w = (c.slot !== undefined ? slotW : trayW) - 16;
      c.g.innerHTML = `<rect x="${-w / 2}" y="-38" width="${w}" height="76" rx="14" fill="#fffaf0" stroke="${O}" stroke-width="4"/>
        ${isPic ? pic(c.t.replace(/[.?]$/, '').toLowerCase(), -24, -76, 48) : ''}
        <text y="${c.t.length > 6 ? 10 : 13}" text-anchor="middle" font-size="${Math.min(c.t.length > 6 ? 26 : c.t.length > 4 ? 30 : 36, Math.floor((w - 10) / (c.t.length * 0.56)))}" fill="#3a2412" style="font-family:${READ_FONT}">${c.t}</text>
        <rect x="${-w / 2}" y="-40" width="${w}" height="80" fill="transparent" pointer-events="all"/>`;
    };
    const home = (c) => {
      const row = Math.floor(c.k / perRow), inRow = rows === 2 && row === 1 ? tray.length - perRow : perRow;
      const x0 = 512 - ((inRow - 1) * trayW) / 2;
      return [x0 + (c.k % perRow) * trayW, rows === 2 ? TRAY_Y - 44 + row * 92 : TRAY_Y];
    };
    const move = (c, [x, y], ms = 260) => { const [fx, fy] = c.at || [x, y]; c.at = [x, y]; return tween(ms, (t) => c.g.setAttribute('transform', `translate(${fx + (x - fx) * t},${fy + (y - fy) * t - Math.sin(Math.PI * t) * 40})`)); };
    const relayout = () => placed.forEach((c, i) => { c.slot = i; draw(c); move(c, [slotX(i), SLOT_Y]); });
    const cardsAll = tray.map((c, k) => {
      const card = { t: c.t, k, g: el('g', { class: 'hot' }, layer) };
      draw(card);
      card.at = home(card);
      card.g.setAttribute('transform', `translate(${card.at[0]},${card.at[1]})`);
      card.g.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (locked) return;
        if (card.slot !== undefined) {           // back to the tray
          sfx('click');
          placed.splice(placed.indexOf(card), 1); card.slot = undefined; draw(card); move(card, home(card)); relayout();
          return;
        }
        if (allowOnly && card !== allowOnly) return;
        if (placed.length >= n) return;
        sfx('note', placed.length % 8);
        placed.push(card); relayout();
        if (placed.length === n) setTimeout(() => api.answer(placed.map((c) => c.t)), 320);
      });
      return card;
    });
    const nextRight = () => cardsAll.find((c) => c.slot === undefined && c.t === answer[placed.length]);
    return {
      wrong() {
        sfx('boing');
        // keep the correct start, send the rest back to the tray
        let keep = 0; while (keep < placed.length && placed[keep].t === answer[keep]) keep++;
        placed.splice(keep).forEach((c) => { flash(c.g, 'shake', 400); c.slot = undefined; setTimeout(() => { draw(c); move(c, home(c)); }, 420); });
      },
      scaffold(level) {
        layer.querySelectorAll('.hintglow').forEach((g) => g.remove());
        const nx = nextRight();
        if (!nx) return;
        if (level >= 2) glow(layer, nx.at[0], nx.at[1], trayW / 2 + 6, cardsAll[0].g);
        if (level >= 3) { allowOnly = nx; cardsAll.forEach((c) => c.g.classList.toggle('dim', c.slot === undefined && c !== nx)); }
      },
      async celebrate() {
        locked = true;
        cardsAll.forEach((c) => c.g.classList.remove('dim'));
        sparkles(stage.fx, 512, SLOT_Y, 14, 300);
        sfx('scale');
        await Promise.all(placed.map((c, i) => anim(c.g, [{ transform: `translate(${slotX(i)}px,${SLOT_Y}px)` }, { transform: `translate(${slotX(i)}px,${SLOT_Y - 30}px)` }, { transform: `translate(${slotX(i)}px,${SLOT_Y}px)` }], { duration: 500, delay: i * 90 })));
      },
      nudge() { const nx = nextRight() || cardsAll[0]; anim(nx.g, [{ transform: `translate(${nx.at[0]}px,${nx.at[1]}px) scale(1)` }, { transform: `translate(${nx.at[0]}px,${nx.at[1]}px) scale(1.12)` }, { transform: `translate(${nx.at[0]}px,${nx.at[1]}px) scale(1)` }], { duration: 500 }); },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

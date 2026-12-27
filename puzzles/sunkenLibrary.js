// Sunken Library (reading: comprehension) — Queen Pearla's coral bookshelf in the Throne Room.
//   Tier 1 (K): listen to a picture story. Pearla reads two sentences while a picture shows
//           part of it, then asks who or what. Answer with a picture. Steps 2-3 add a picture
//           from the story as a tempting wrong answer.
//   Tier 2 (1st grade): read 2-3 sentences on the scroll and answer a question with a word.
//           Step 1 Pearla reads the story aloud first; steps 2-3 the child reads it (a hint, or
//           tapping the scroll, reads it aloud).
//   Tier 3 (2nd grade): read a short paragraph, then tap three event cards in the order they
//           happened. Step 1 Pearla reads the paragraph aloud first; steps 2-3 the child reads.
// Pearla says whole lines only (the stories, questions and event cards are all whole lines).
import { el, S, O, shuffle, pick, anim, sparkles, flash } from '../engine/svg.js';
import { L } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { pic } from '../data/pictures.js';
import { PEARLA } from '../characters/mermaid.js';
import { choices, READ_FONT, glow } from './kit.js';
import { STORIES_K, STORIES_1, STORIES_2 } from '../data/stories.js';

const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
let round = null, recent = [];

/** Split text into lines of at most `max` characters. */
export function wrap(text, max) {
  const out = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line && (line + ' ' + w).length > max) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  return out;
}
const textBlock = (x, y, text, size, max, lh = 1.32, anchor = 'start') => wrap(text, max).map((ln, i) =>
  `<text x="${x}" y="${y + i * size * lh}" text-anchor="${anchor}" font-size="${size}" fill="#3a2412" style="font-family:${READ_FONT}">${ln}</text>`).join('');

export default {
  id: 'sunkenLibrary',
  rounds: 4,
  skill: 'reading',
  speaker: 'pearla',
  intro: 'lib_intro',
  actors: [{ def: PEARLA, x: 944, y: 628, scale: 0.46 }],

  background() {
    return `<defs><linearGradient id="slSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa6dc"/><stop offset="1" stop-color="#2b4f99"/></linearGradient></defs>
      <rect width="1024" height="768" fill="url(#slSea)"/>
      <!-- a coral bookshelf on the left -->
      <rect x="-10" y="80" width="110" height="540" fill="#b97a8f" stroke="${O}" stroke-width="5"/>
      ${[160, 260, 360, 460, 560].map((y, k) => `<rect x="0" y="${y}" width="92" height="10" rx="4" fill="#8f5468"/>${[0, 1, 2, 3].map((i) => `<rect x="${6 + i * 21}" y="${y - 56}" width="17" height="56" rx="3" fill="${['#e2473b', '#4a90d9', '#ffd54a', '#62b865', '#9b6bd1'][(i + k) % 5]}" stroke="${O}" stroke-width="2"/>`).join('')}`).join('')}
      ${[[930, 600, 0], [975, 610, 1.2]].map(([x, y, d]) => `<g class="sway" style="transform-origin:${x}px ${y}px;animation-delay:-${d}s"><path d="M${x} ${y}q-16-60 0-120t0-120" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M${x} ${y}q-16-60 0-120t0-120" fill="none" stroke="#4f9d52" stroke-width="9" stroke-linecap="round"/></g>`).join('')}
      <path d="M0 600q120-18 260-6t260 4 260-8 244 6v172H0z" fill="#f2d9a0" stroke="${O}" stroke-width="5"/>`;
  },

  generate(tier, step) {
    const bank = tier === 1 ? STORIES_K : tier === 2 ? STORIES_1 : STORIES_2;
    let s;
    for (let k = 0; k < 20; k++) { s = pick(bank); if (!recent.includes(s.id)) break; }
    recent = [s.id, ...recent].slice(0, Math.min(4, bank.length - 2));
    const r = { tier, step, story: s, readAloud: step === 1 || tier === 1, key: s.id };
    if (tier === 3) { r.order = s.events.map((e) => e.id); r.cards = shuffle(r.order.slice()); r.next = 0; }
    else {
      let opts = shuffle(s.opts.slice());
      if (tier === 1 && step >= 2 && s.lure) opts = shuffle([s.ans, s.lure, opts.find((o) => o !== s.ans && o !== s.lure)]);
      r.opts = opts; r.ans = s.ans;
    }
    round = r;
    return r;
  },

  check(a) {
    const r = round;
    if (r.tier < 3) return a === r.ans;
    if (a !== r.order[r.next]) return false;
    r.next++;
    return r.next === r.order.length ? true : 'more';
  },

  prompt(ri) {
    const r = round, s = r.story;
    const read = r.readAloud && (r.tier === 1 || !r.told) ? s.lines.map(L) : [];
    r.told = true;
    if (r.tier === 3) return { segs: [...read, L(ri === 0 ? 'lib_q_order' : 'lib_q_order_short')] };
    return { segs: [...read, L(r.tier === 2 && !read.length ? 'lib_read_then' : s.q), ...(r.tier === 2 && !read.length ? [L(s.q)] : [])] };
  },

  hint(level) {
    const r = round, s = r.story;
    if (level >= 3) return { segs: [L(r.tier === 3 ? 'lib_last_card' : 'lib_last')] };
    if (r.tier === 3) {
      if (level === 1) return { segs: [L('lib_hint_order'), ...s.lines.map(L)] };
      return { segs: [L(r.next === 0 ? 'lib_what_first' : 'lib_what_next')] };
    }
    if (level === 1) return { segs: [L('lib_hint_listen'), ...s.lines.map(L), L(s.q)] };
    return { segs: [L(s.q)] };
  },

  mount(layer, api) {
    const r = round, s = r.story;
    const speakStory = () => { sfx('pop'); api.say(s.lines.map(L), 'pearla'); };
    if (r.tier === 1) {
      // a picture of part of the story in a shell frame
      S(`<rect x="292" y="110" width="440" height="330" rx="40" fill="#fffaf0" ${st} stroke-width="6"/>
        <path d="M322 400q190-40 380 0" fill="none" stroke="#bfe6ff" stroke-width="18" stroke-linecap="round"/>
        ${s.pics.map((p, i) => `<g transform="translate(${512 + (i - (s.pics.length - 1) / 2) * 170 - 75},${160}) scale(1.5)">${pic(p)}</g>`).join('')}`, { class: 'hot' }, layer)
        .addEventListener('pointerdown', (e) => { e.preventDefault(); speakStory(); });
      const art = (p) => (cx, cy) => `<g transform="translate(${cx - 55},${cy - 58}) scale(1.1)">${pic(p)}</g>`;
      return choices(layer, api, r.opts.map((p) => ({ value: p, art: art(p) })), r.opts.indexOf(r.ans), { y: 580, w: 160, h: 140, gap: 40 });
    }
    if (r.tier === 2) {
      // the story scroll and the question
        S(`<rect x="150" y="96" width="724" height="300" rx="22" fill="#fff8e8" ${st} stroke-width="5"/>
        <rect x="134" y="86" width="756" height="26" rx="12" fill="#e0c79a" ${st}/><rect x="134" y="382" width="756" height="26" rx="12" fill="#e0c79a" ${st}/>
        ${textBlock(186, 170, s.text, 36, 38)}`, { class: 'hot' }, layer).addEventListener('pointerdown', (e) => { e.preventDefault(); speakStory(); });
      S(`<rect x="200" y="426" width="624" height="66" rx="18" fill="#efe4ff" ${st}/>${textBlock(512, 470, s.qText, 32, 40, 1.2, 'middle')}`, { class: 'hot' }, layer)
        .addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); api.say([L(s.q)], 'pearla'); });
      const art = (w) => (cx, cy) => `<text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="${w.length > 8 ? 34 : 42}" fill="#3a2412" style="font-family:${READ_FONT}">${w}</text>`;
      return choices(layer, api, r.opts.map((w) => ({ value: w, art: art(w) })), r.opts.indexOf(r.ans), { y: 600, w: 210, h: 100, gap: 30 });
    }
    // tier 3: the paragraph and the event cards
    S(`<rect x="130" y="90" width="764" height="300" rx="22" fill="#fff8e8" ${st} stroke-width="5"/>
      ${textBlock(160, 142, s.text, 30, 49, 1.36)}`, { class: 'hot' }, layer).addEventListener('pointerdown', (e) => { e.preventDefault(); speakStory(); });
    const byId = Object.fromEntries(s.events.map((e) => [e.id, e]));
    const W = 250, H = 150, GAP = 22, x0 = 512 - (3 * W + 2 * GAP) / 2, Y = 430;
    const cards = r.cards.map((id, i) => {
      const x = x0 + i * (W + GAP);
      const g = S(`<rect x="${x}" y="${Y}" width="${W}" height="${H}" rx="18" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
        ${textBlock(x + W / 2, Y + 50, byId[id].text, 25, 18, 1.25, 'middle')}
        <g class="badge"></g><rect x="${x}" y="${Y}" width="${W}" height="${H}" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.done) return; sfx('pop'); last = i; api.answer(id); });
      g.cx = x + W / 2;
      return g;
    });
    let last = -1;
    const mark = (i, n) => {
      const g = cards[i];
      g.done = true;
      g.querySelector('rect').setAttribute('fill', '#e4f6dc');
      g.querySelector('.badge').innerHTML = `<circle cx="${g.cx - W / 2 + 26}" cy="${Y + 24}" r="22" fill="#62b865" ${st} stroke-width="3"/><text x="${g.cx - W / 2 + 26}" y="${Y + 35}" text-anchor="middle" font-size="30" fill="#fffaf0" style="font-family:${READ_FONT}">${n}</text>`;
    };
    const idx = (id) => r.cards.indexOf(id);
    return {
      wrong() { if (last >= 0) flash(cards[last], 'shake', 400); },
      step(id) { mark(idx(id), r.next); api.say([L(id)], 'pearla'); },
      scaffold(level) {
        layer.querySelectorAll('.choice-glow').forEach((g) => g.remove());
        if (level >= 2) glow(layer, cards[idx(r.order[r.next])].cx, Y + H / 2, 140, cards[0]).classList.add('choice-glow');
      },
      async celebrate() {
        mark(idx(r.order[r.order.length - 1]), r.order.length);
        sparkles(stage.fx, 512, Y + H / 2, 14, 260);
        await anim(layer, [{ opacity: 1 }, { opacity: 1 }], { duration: 300 });
      },
      nudge() { cards.forEach((c, i) => setTimeout(() => anim(c, [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 400 }), i * 140)); },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

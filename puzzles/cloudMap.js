// Cloud Map (reading: directions) — Nimbus the cloud lamb on the Cloud Bridges.
//   Tier 1 (K): position words. The same thing sits above, under and beside a big cloud;
//           "Tap the kite that is under the cloud." Step 1 above / under; step 2 adds next to;
//           step 3 left and right as well.
//   Tier 2 (1st grade): a map of little cloud islands and a written note: "Go up 2." Tap the
//           island where Nimbus will land. Step 1 up and down only (the note is read aloud);
//           steps 2-3 any direction, and the child reads the note (tap it to hear it).
//   Tier 3 (2nd grade): two-step notes: "Go right 3, then up 1." Step 3 has three steps.
// Every word and number in a prompt or hint is spoken by Biscuit; Nimbus says only whole lines.
import { el, S, O, pick, shuffle, randInt, anim, tween, sparkles, wait, flash } from '../engine/svg.js';
import { L, Nm, Wd } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { pic } from '../data/pictures.js';
import { NIMBUS } from '../characters/sky.js';
import { glow, READ_FONT } from './kit.js';

const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const COLS = 5, ROWS = 3, CX = (c) => 232 + c * 140, CY = (r) => 176 + r * 132;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const THINGS = ['kite', 'star', 'bird', 'sun'];
const LANDMARKS = ['sun', 'star', 'kite', 'bird', 'cake', 'hat', 'fish', 'ship', 'bike', 'cup', 'apple', 'pie', 'cone', 'car', 'bus', 'frog', 'drum', 'flag'];
const POS = { above: [512, 186], under: [512, 536], left: [262, 366], right: [762, 366] };
let round = null, lastKey = '';

/** A little cloud island, centred on (x, y). */
const island = (x, y, w = 118) => `<g transform="translate(${x},${y})">
  <path d="M-60 24q-14-28 12-38q4-28 36-26q20-20 40 0q30-2 32 24q22 12 0 40z" fill="#ffffff" ${st} stroke-width="3.500"/>
  <path d="M-52 22h104" stroke="#d6e4f5" stroke-width="6" stroke-linecap="round"/></g>`;
/** Nimbus's map marker: a little cloud-lamb face. */
const marker = `<g><circle r="44" fill="#fff3a0" opacity=".85"/><circle r="44" fill="none" stroke="#e2a52c" stroke-width="4" stroke-dasharray="8 6"/>
  <circle cx="-18" cy="6" r="16" fill="#fff" ${st} stroke-width="3"/><circle cx="18" cy="6" r="16" fill="#fff" ${st} stroke-width="3"/><circle cy="-6" r="20" fill="#fff" ${st} stroke-width="3"/>
  <circle cx="-18" cy="6" r="13" fill="#fff"/><circle cx="18" cy="6" r="13" fill="#fff"/>
  <ellipse cy="6" rx="15" ry="17" fill="#a3a8b4" ${st} stroke-width="3"/>
  <ellipse cx="-19" cy="-2" rx="9" ry="5" transform="rotate(20 -19 -2)" fill="#8a8f9c" stroke="${O}" stroke-width="2.500"/><ellipse cx="19" cy="-2" rx="9" ry="5" transform="rotate(-20 19 -2)" fill="#8a8f9c" stroke="${O}" stroke-width="2.500"/>
  <circle cx="-6" cy="3" r="3.500" fill="#3a2412"/><circle cx="6" cy="3" r="3.500" fill="#3a2412"/><path d="M-4 14q4 4 8 0" fill="none" stroke="${O}" stroke-width="2.500"/></g>`;

/** Words for a list of moves: [[dir, n], ...] -> "Go right 3, then up 1." */
const noteText = (moves) => moves.map(([d, n], i) => `${i === 0 ? 'Go' : 'then'} ${d} ${n}`).join(', ') + '.';
const noteSegs = (moves) => moves.flatMap(([d, n], i) => [L(i === 0 ? `cm_go_${d}` : `cm_then_${d}`), Nm(n, i === moves.length - 1 ? '.' : ',')]);

export default {
  id: 'cloudMap',
  rounds: 5,
  skill: 'reading',
  speaker: 'nimbus',
  intro: 'cm_sky_intro',
  actors: [{ def: NIMBUS, x: 930, y: 650, scale: 0.6 }],

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 640q160-30 340-10t360 0 324-10v148H0z" fill="#fff" stroke="#d6e4f5" stroke-width="5"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 20; k++) {
      if (tier === 1) {
        const places = step === 1 ? ['above', 'under'] : step === 2 ? shuffle(['above', 'under', pick(['left', 'right'])]) : ['above', 'under', 'left', 'right'];
        const target = pick(places);
        r = { tier, kind: 'pos', thing: pick(THINGS), places, target, word: step < 3 && (target === 'left' || target === 'right') ? 'next' : target, key: target };
      } else {
        const nMoves = tier === 2 ? 1 : step === 3 ? 3 : 2;
        const dirs = tier === 2 && step === 1 ? ['up', 'down'] : Object.keys(DIRS);
        let c = randInt(0, COLS - 1), rr = randInt(0, ROWS - 1);
        const start = [c, rr], moves = [];
        let ok = true;
        let last = '';
        for (let m = 0; m < nMoves; m++) {
          // each step turns a corner (no "up 1, then up 2")
          const opts = dirs.filter((d) => d !== last && !(DIRS[d][0] === -(DIRS[last] || [0, 0])[0] && DIRS[d][1] === -(DIRS[last] || [0, 0])[1]))
            .map((d) => { const [dx, dy] = DIRS[d]; const max = dx ? (dx > 0 ? COLS - 1 - c : c) : (dy > 0 ? ROWS - 1 - rr : rr); return [d, max]; })
            .filter(([, max]) => max > 0);
          if (!opts.length) { ok = false; break; }
          const [d, max] = pick(opts), n = randInt(1, Math.min(max, 4));
          moves.push([d, n]); c += DIRS[d][0] * n; rr += DIRS[d][1] * n; last = d;
        }
        if (!ok) continue;
        const pics = shuffle(LANDMARKS).slice(0, COLS * ROWS);
        r = { tier, kind: 'map', start, moves, end: [c, rr], target: `${c},${rr}`, text: noteText(moves), readAloud: tier === 2 && step === 1, pics, key: noteText(moves) + start };
      }
      if (r.key !== lastKey) break;
    }
    lastKey = r.key;
    round = r;
    return r;
  },

  check(a) { return a === round.target; },

  prompt(ri) {
    const r = round;
    if (r.kind === 'pos') return { segs: [], after: (say) => say([L('cm_q_tap'), Wd(r.thing), L(`cm_pos_${r.word}`)], 'biscuit') };
    return {
      segs: [],
      async after(say) {
        if (!(await say([L(ri === 0 ? 'cm_q_map' : 'cm_q_map_short')], 'biscuit'))) return;
        if (r.readAloud) { r.view.note(true); await say(noteSegs(r.moves), 'biscuit'); r.view.note(false); }
      },
    };
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('cm_last_cloud')] };
    if (r.kind === 'pos') return { segs: [], after: (say) => say([L(`cm_hint_${r.word}`)], 'biscuit') };
    if (level === 1) return { segs: [], async after(say) { r.view.note(true); await say(noteSegs(r.moves), 'biscuit'); r.view.note(false); } };
    return { segs: [], async after(say) { await say([L('cm_hint_path')], 'biscuit'); await r.view.trace(); } };
  },

  mount(layer, api) {
    const r = round;
    let lastTap = null;
    const view = {};
    if (r.kind === 'pos') {
      // one big cloud with the same thing above, under and beside it
      S(`<g transform="translate(512,366)"><path d="M-150 60q-40-10-30-50q-6-50 50-54q16-50 76-40q40-36 96 0q60-6 64 50q44 6 36 56q-4 40-50 38z" fill="#fff" ${st} stroke-width="5"/>
        <path d="M-130 56h250" stroke="#d6e4f5" stroke-width="8" stroke-linecap="round"/></g>`, { 'pointer-events': 'none' }, layer);
      const nodes = {};
      for (const p of r.places) {
        const [x, y] = POS[p];
        const g = S(`${pic(r.thing, x - 55, y - 55, 110)}<rect x="${x - 70}" y="${y - 70}" width="140" height="140" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
        g.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); lastTap = p; api.answer(p); });
        nodes[p] = g;
      }
      return {
        wrong() { if (lastTap) flash(nodes[lastTap], 'shake', 400); sfx('boing'); },
        scaffold(level) {
          if (level >= 2 && !layer.querySelector('.hintglow')) glow(layer, POS[r.target][0], POS[r.target][1], 74, nodes[r.places[0]]);
          if (level >= 3) r.places.forEach((p) => { if (p !== r.target) nodes[p].classList.add('dim'); });
        },
        async celebrate() {
          sfx('ding');
          sparkles(stage.fx, POS[r.target][0], POS[r.target][1], 10, 80);
          await anim(nodes[r.target], [{ transform: 'translateY(0)' }, { transform: 'translateY(-20px)' }, { transform: 'translateY(0)' }], { duration: 500 });
        },
      };
    }
    // ---- the map ----
    const cells = {};
    for (let rr = 0; rr < ROWS; rr++) {
      for (let c = 0; c < COLS; c++) {
        const x = CX(c), y = CY(rr), id = `${c},${rr}`;
        const g = S(`${island(x, y + 26)}${pic(r.pics[rr * COLS + c], x - 34, y - 36, 68)}
          <rect x="${x - 66}" y="${y - 60}" width="132" height="120" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
        g.addEventListener('pointerdown', (e) => {
          e.preventDefault(); if (id === `${r.start[0]},${r.start[1]}`) { sfx('boing'); flash(g, 'shake', 300); return; }
          sfx('pop'); lastTap = id; api.answer(id);
        });
        cells[id] = g;
      }
    }
    const trail = el('g', { 'pointer-events': 'none' }, layer);
    const lamb = S(marker, { 'pointer-events': 'none' }, layer);
    const at = ([c, rr]) => [CX(c), CY(rr) - 4];
    const put = ([x, y]) => lamb.setAttribute('transform', `translate(${x},${y})`);
    put(at(r.start));
    // the note, written on a paper card; tap it to hear it read
    const card = S(`<rect x="${512 - 290}" y="572" width="580" height="84" rx="16" fill="#fffaf0" ${st} stroke-width="5"/>
      <text x="512" y="628" text-anchor="middle" font-size="${r.text.length > 30 ? 31 : r.text.length > 22 ? 34 : 40}" fill="#3a2412" style="font-family:${READ_FONT}">${r.text}</text>
      <rect x="222" y="572" width="580" height="84" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    card.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); api.say(noteSegs(r.moves)); });
    const hop = async (from, to) => {
      const [x0, y0] = at(from), [x1, y1] = at(to);
      sfx('boing');
      await tween(320, (t) => put([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 30]));
    };
    /** Walk the path one island at a time (dotted trail behind). */
    const walk = async (keep) => {
      let p = [...r.start];
      for (const [d, n] of r.moves) {
        for (let i = 0; i < n; i++) {
          const q = [p[0] + DIRS[d][0], p[1] + DIRS[d][1]];
          const [x0, y0] = at(p), [x1, y1] = at(q);
          S(`<path d="M${x0} ${y0 + 34}L${x1} ${y1 + 34}" stroke="#ffd54a" stroke-width="8" stroke-dasharray="4 12" stroke-linecap="round"/>`, {}, trail);
          await hop(p, q);
          p = q;
        }
        await wait(160);
      }
      if (!keep) { await wait(400); trail.textContent = ''; put(at(r.start)); }
    };
    view.note = (on) => { card.style.filter = on ? 'drop-shadow(0 0 10px #ffe066)' : ''; };
    view.trace = () => walk(false);
    r.view = view;
    return {
      wrong() { if (lastTap && cells[lastTap]) flash(cells[lastTap], 'shake', 400); sfx('boing'); },
      scaffold(level) {
        const [x, y] = at(r.end);
        if (level >= 2 && !layer.querySelector('.hintglow')) glow(layer, x, y + 6, 70, cells['0,0']);
        if (level >= 3) Object.entries(cells).forEach(([id, g]) => { if (id !== r.target) g.classList.add('dim'); });
      },
      async celebrate() {
        await walk(true);
        sfx('ding');
        const [x, y] = at(r.end);
        sparkles(stage.fx, x, y, 10, 70);
        await anim(lamb, [{ transform: `translate(${x}px,${y}px) scale(1)` }, { transform: `translate(${x}px,${y}px) scale(1.3)` }, { transform: `translate(${x}px,${y}px) scale(1)` }], { duration: 500 });
      },
    };
  },
};

/** For tests: the current round. */
export const peek = () => round;

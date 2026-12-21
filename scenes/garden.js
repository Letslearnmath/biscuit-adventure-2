// Biscuit's flower garden: Clover's seed shop, the plants and fairies drawn in the garden scene,
// and the garden watch mode (tap the flower beds).
//
// Watch mode (design doc: Fairy garden):
//   - Drag a seed packet from the seed tray onto an empty bed (or tap a packet, then a bed).
//   - Tap the watering can once: every new seed sprouts. After that each plant grows one stage
//     per finished puzzle round: sprout, bud, bloom. Plants never wilt.
//   - Drag a plant to another bed to move it (onto a planted bed, the two swap). Free.
//   - One fairy comes out for every 2 blooming flowers, up to 6. Fairies drift between the
//     flowers, dance in circles, play tag, follow the child's finger, and gather at any flower
//     that is tapped. A tapped flower also shows off: bellflowers chime, bubble blooms blow
//     bubbles, star lilies sparkle, lantern flowers light up (also when fairies dance near them).
import { S, el, O, rand, pick, tween, wait, anim, sparkles, clamp } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { stopSpeech } from '../engine/speech.js';
import { say } from '../engine/dialogue.js';
import { draggable, hitRect } from '../engine/drag.js';
import { saveState } from '../engine/save.js';
import { flag, setFlag } from '../engine/quests.js';
import { openShop } from './shop.js';
import { CLOVER } from '../characters/clover.js';
import { fairyArt, FAIRY_COLORS } from '../characters/fairy.js';
import { SEEDS, SEED_IDS, plantArt, packetArt, gardenState, plantStage, bloomCount, seedCount, plantCount } from '../data/seeds.js';

export const fairyCount = (state) => Math.min(6, Math.floor(bloomCount(state) / 2));

// =====================================================================
//  Sprout's Seed Shop (Clover, Market Lane)
// =====================================================================
export async function seedShop(game) {
  gardenState(game.state);
  const full = () => seedCount(game.state) + plantCount(game.state) >= 12;   // one seed per bed
  await openShop({
    title: "SPROUT'S SEEDS", color: '#8fd16f', keeper: CLOVER,
    hello: flag('seedShopHi') ? 'clover_again' : 'clover_shop',
    items: SEED_IDS.map((id) => ({ id, art: packetArt(id), price: SEEDS[id].price, line: SEEDS[id].line })),
    status: () => (full() ? 'clover_bag_full' : null),
    async buy(id) { game.state.seeds[id] = (game.state.seeds[id] || 0) + 1; saveState(game.state); },
    lines: { sold: 'clover_sold', need: 'clover_need_more', have: '-' },
  });
  setFlag('seedShopHi');
}

// =====================================================================
//  In the garden scene: small plants on the 12 beds, and the fairies
// =====================================================================
let lifeGen = 0;
/** Draw the plants into root's #plants and start the fairies in #gfairies. plots = [[x, y]]. */
export function gardenLife(root, plots, s = 0.5) {
  const state = game.state, my = ++lifeGen;
  const pl = root.querySelector('#plants'), fl = root.querySelector('#gfairies');
  if (!pl || !fl) return;
  pl.textContent = ''; fl.textContent = '';
  const tops = [];
  gardenState(state).plots.forEach((p, i) => {
    if (!p) return;
    const k = plantStage(state, p), [x, y] = plots[i];
    const g = S(`<g transform="translate(${x},${y + 2}) scale(${s})">${plantArt(p.seed, k)}</g>`, { 'pointer-events': 'none' }, pl);
    g.dataset.x = x;
    if (k === 3) tops.push([x, y - 70 * s]);
  });
  const suns = [...pl.querySelectorAll('.sunface')];
  const n = fairyCount(state);
  if (!n && !suns.length) return;
  const fs = Array.from({ length: n }, (_, i) => {
    const [x, y] = pick(tops);
    return { g: S(fairyArt(FAIRY_COLORS[i]), { 'pointer-events': 'none' }, fl), x, y: y - 20, tx: x, ty: y - 20, t: rand(0, 6), pause: rand(0, 2) };
  });
  let last = performance.now();
  const loop = (now) => {
    if (my !== lifeGen || !fl.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const f of fs) {
      f.t += dt;
      const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
      if (d < 4) { f.pause -= dt; if (f.pause <= 0) { const [x, y] = pick(tops); f.tx = x + rand(-24, 24); f.ty = y - rand(10, 50); f.pause = rand(0.5, 2); } }
      else { const sp = Math.min(60, d * 2) * dt; f.x += (dx / d) * sp; f.y += (dy / d) * sp; }
      f.g.setAttribute('transform', `translate(${f.x.toFixed(1)},${(f.y + Math.sin(f.t * 4) * 4).toFixed(1)}) scale(${dx < 0 ? -0.5 : 0.5},0.5)`);
    }
    const bx = game.biscuit ? game.biscuit.x : 512;
    for (const sf of suns) faceSun(sf, (bx - +sf.closest('[data-x]').dataset.x) / 160);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
/** Turn a sunflower's face toward something: k from -1 (left) to 1 (right). */
function faceSun(sf, k) {
  k = clamp(k, -1, 1);
  sf.setAttribute('transform', `translate(${(k * 6).toFixed(1)},0) rotate(${(k * 18).toFixed(1)} 0 -76)`);
}

/** Has anything grown since Biscuit last looked? Called when she comes into the garden. */
export function gardenGrew(state) {
  const g = gardenState(state);
  const sig = g.plots.map((p) => plantStage(state, p)).join('');
  const before = g.seen;
  g.seen = sig;
  if (!before) return false;
  return [...sig].some((c, i) => before[i] !== undefined && +c > +before[i] && +before[i] >= 0 && before[i] !== '-');
}

// =====================================================================
//  Watch mode
// =====================================================================
const BEDS = Array.from({ length: 12 }, (_, i) => [192 + (i % 6) * 128, 440 + Math.floor(i / 6) * 186]);
const PS = 1.2;   // plant scale
const BED_RECTS = BEDS.map(([x, y]) => [x - 58, y - 126, 116, 146]);

export async function watchGarden() {
  const state = game.state, garden = gardenState(state);
  const v = S(`<rect width="1024" height="768" fill="url(#skyDay)"/>
    <path d="M0 250q260-40 512-10t512-10v540H0z" fill="#b5e09a"/>
    ${Array.from({ length: 15 }, (_, i) => `<path d="M${i * 72 + 10} 300v-70l14-14 14 14v70z" fill="#fffaf0" stroke="${O}" stroke-width="3"/>`).join('')}
    <path d="M0 262h1024M0 290h1024" stroke="#fffaf0" stroke-width="10"/><path d="M0 262h1024M0 290h1024" stroke="${O}" stroke-width="2" stroke-dasharray="1 0" opacity=".25"/>
    <path d="M0 300q512-30 1024 0v468H0z" fill="#8fd16f"/>
    <rect x="96" y="318" width="832" height="372" rx="30" fill="#a8713f" stroke="${O}" stroke-width="5"/>
    <rect x="114" y="336" width="796" height="336" rx="22" fill="#8a5a34"/>
    ${BEDS.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="52" ry="16" fill="#6b4423" stroke="#5a3a22" stroke-width="2"/>`).join('')}`, {}, stage.fx);
  const bg = v.firstElementChild;
  const plantsL = el('g', {}, v);
  const fx = el('g', { 'pointer-events': 'none' }, v);
  const fairyL = el('g', { 'pointer-events': 'none' }, v);
  const trayL = el('g', {}, v);
  const ghostL = el('g', { 'pointer-events': 'none' }, v);
  let selSeed = null, busy = false, saidGrow = false;
  const nodes = [];

  // ---- plants ----
  function drawPlant(i) {
    if (nodes[i]) nodes[i].remove();
    const p = garden.plots[i], [x, y] = BEDS[i];
    const g = S(`${p ? `<g class="pl" transform="scale(${PS})">${plantArt(p.seed, plantStage(state, p))}</g>` : ''}
      <rect x="-58" y="-126" width="116" height="146" fill="transparent" pointer-events="all"/>`, { class: 'hot', transform: `translate(${x},${y})` }, plantsL);
    nodes[i] = g;
    if (!p) { g.addEventListener('pointerdown', (e) => { e.preventDefault(); tapEmpty(i); }); return; }
    draggable(g, {
      enabled: () => !busy,
      onTap: () => tapPlant(i),
      onStart: () => { plantsL.appendChild(g); sfx('pop'); },
      onMove: (dx, dy) => g.setAttribute('transform', `translate(${x + dx},${y + dy}) scale(1.08)`),
      onDrop: (pt) => {
        const j = hitRect(pt, BED_RECTS, 10);
        if (j >= 0 && j !== i) {
          [garden.plots[i], garden.plots[j]] = [garden.plots[j], garden.plots[i]];
          saveState(state); sfx('thud');
          drawPlant(i); drawPlant(j);
          sparkles(stage.fx, BEDS[j][0], BEDS[j][1] - 20, 6, 40);
        } else drawPlant(i);
        refreshTops();
      },
    });
  }
  BEDS.forEach((_, i) => drawPlant(i));
  let tops = [];
  const refreshTops = () => { tops = BEDS.map(([x, y], i) => (plantStage(state, garden.plots[i]) === 3 ? [x, y - 76 * PS, i] : null)).filter(Boolean); };
  refreshTops();

  // ---- the seed tray ----
  function drawTray() {
    trayL.textContent = '';
    const owned = SEED_IDS.filter((id) => state.seeds[id] > 0);
    if (!owned.length) return;
    const cell = 88, w = owned.length * cell + 24, x0 = 512 - w / 2;
    S(`<rect x="${x0}" y="104" width="${w}" height="112" rx="22" fill="#fff3d6" stroke="${O}" stroke-width="5"/>`, {}, trayL);
    owned.forEach((id, k) => {
      const cx = x0 + 12 + k * cell + cell / 2, cy = 160;
      const g = S(`<rect x="-40" y="-48" width="80" height="96" rx="12" fill="${selSeed === id ? '#ffe680' : 'transparent'}" pointer-events="all"/>
        <g transform="translate(-38,-46) scale(.76)">${packetArt(id)}</g>
        ${state.seeds[id] > 1 ? `<circle cx="30" cy="-38" r="15" fill="#62b865" stroke="${O}" stroke-width="3"/><text x="30" y="-31" text-anchor="middle" font-size="20" fill="#fffaf0">${state.seeds[id]}</text>` : ''}`,
      { class: 'hot', transform: `translate(${cx},${cy})` }, trayL);
      let ghost = null;
      draggable(g, {
        enabled: () => !busy,
        onTap: () => { sfx('pop'); selSeed = selSeed === id ? null : id; drawTray(); if (selSeed) nudgeEmpty(); },
        onStart: () => { ghost = S(`<g transform="scale(.76)"><g transform="translate(-50,-50)">${packetArt(id)}</g></g>`, {}, ghostL); },
        onMove: (dx, dy) => ghost.setAttribute('transform', `translate(${cx + dx},${cy + dy})`),
        onDrop: (pt) => {
          if (ghost) ghost.remove();
          const j = hitRect(pt, BED_RECTS, 10);
          if (j >= 0 && !garden.plots[j]) plant(j, id);
          else if (j >= 0) { sfx('boing'); anim(nodes[j], [{ transform: `translate(${BEDS[j][0]}px,${BEDS[j][1]}px) rotate(0)` }, { transform: `translate(${BEDS[j][0]}px,${BEDS[j][1]}px) rotate(6deg)` }, { transform: `translate(${BEDS[j][0]}px,${BEDS[j][1]}px) rotate(0)` }], { duration: 300, origin: '0 0' }); }
        },
      });
    });
  }
  drawTray();
  const nudgeEmpty = () => garden.plots.forEach((p, i) => { if (!p) sparkles(stage.fx, BEDS[i][0], BEDS[i][1], 3, 26); });

  function plant(i, id) {
    state.seeds[id]--;
    if (!state.seeds[id]) delete state.seeds[id];
    garden.plots[i] = { seed: id, w: null };
    if (!state.seeds[selSeed]) selSeed = null;
    saveState(state);
    sfx('thud');
    sparkles(stage.fx, BEDS[i][0], BEDS[i][1] - 10, 6, 40);
    drawPlant(i); drawTray(); updateCan();
    say('biscuit_garden_water');
  }
  function tapEmpty(i) {
    if (busy) return;
    if (selSeed) { plant(i, selSeed); return; }
    sfx('pop');
    say(seedCount(state) ? 'biscuit_garden_plant' : 'biscuit_garden_noseeds');
    if (seedCount(state)) anim(trayL, [{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }], { duration: 400 });
  }

  // ---- tapping a plant: it shows off, and the fairies gather ----
  let chimeN = 0;
  const lit = {};
  async function tapPlant(i) {
    const p = garden.plots[i], k = plantStage(state, p), [x, y] = BEDS[i], g = nodes[i].querySelector('.pl');
    anim(g, [{ transform: `scale(${PS}) rotate(0)` }, { transform: `scale(${PS}) rotate(-7deg)` }, { transform: `scale(${PS}) rotate(6deg)` }, { transform: `scale(${PS}) rotate(0)` }], { duration: 500, origin: '0 0' });
    if (k < 3) {
      if (k === 0) { sfx('boing'); say('biscuit_garden_water'); return; }
      sfx('pop');
      if (!saidGrow) { saidGrow = true; say('biscuit_garden_grow'); }
      return;
    }
    const top = y - 76 * PS, eff = SEEDS[p.seed].effect;
    gather = { x, y: top, t: 3 };
    if (eff === 'chime') { sfx('note', chimeN++); floatNote(x + 24, top - 30); }
    else if (eff === 'bubbles') { sfx('bubble'); for (let n = 0; n < 7; n++) setTimeout(() => bubble(x + 20, top - 40), n * 120); }
    else if (eff === 'sparkle') { sfx('sparkle'); sparkles(stage.fx, x, top - 20, 14, 90); }
    else if (eff === 'lantern') { sfx('chime'); lit[i] = 2.5; }
    else if (eff === 'glow') { sfx('chime'); anim(g, [{ transform: `scale(${PS})` }, { transform: `scale(${PS * 1.15})` }, { transform: `scale(${PS})` }], { duration: 700, origin: '0 0' }); }
    else if (eff === 'rainbow') { sfx('scale'); sparkles(stage.fx, x, top, 8, 50); }
    else { sfx('pop'); sparkles(stage.fx, x, top, 6, 50); }
  }
  function floatNote(x, y) {
    const n = S(`<path d="M0 0v-26l14-4v22" fill="none" stroke="${O}" stroke-width="3"/><ellipse cx="-4" cy="0" rx="6" ry="5" fill="#b48ce8" stroke="${O}" stroke-width="2"/><ellipse cx="10" cy="-8" rx="6" ry="5" fill="#b48ce8" stroke="${O}" stroke-width="2"/>`, {}, fx);
    tween(1200, (t) => { n.setAttribute('transform', `translate(${x + Math.sin(t * 6) * 10},${y - 70 * t})`); n.style.opacity = 1 - t; }, (t) => t).then(() => n.remove());
  }
  function bubble(x, y) {
    const b = el('circle', { r: rand(5, 10), fill: '#d6f1ff', 'fill-opacity': 0.5, stroke: '#7fb8dd', 'stroke-width': 2 }, fx);
    const dx = rand(-40, 60);
    tween(rand(1400, 2000), (t) => { b.setAttribute('transform', `translate(${x + dx * t + Math.sin(t * 9) * 8},${y - 140 * t})`); b.style.opacity = 1 - t * 0.8; }, (t) => t).then(() => b.remove());
  }

  // ---- the watering can ----
  const can = S(`<g class="cang"><circle cx="0" cy="0" r="46" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
    <g transform="translate(-4,6)"><path d="M-22-18h34v30h-34z" fill="#5fb2e8" stroke="${O}" stroke-width="3.500" stroke-linejoin="round"/><path d="M12-10l22-16 4 6-24 14z" fill="#5fb2e8" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-22-10q-14 0-14 12t14 8" fill="none" stroke="${O}" stroke-width="4"/><path d="M-14-26h18" stroke="${O}" stroke-width="5" stroke-linecap="round"/></g></g>`, { class: 'hot', transform: 'translate(930,712)' }, v);
  const unwatered = () => garden.plots.map((p, i) => (p && (p.w === null || p.w === undefined) ? i : -1)).filter((i) => i >= 0);
  const updateCan = () => can.firstElementChild.classList.toggle('pulse', unwatered().length > 0);
  updateCan();
  can.addEventListener('pointerdown', async (e) => {
    e.preventDefault();
    if (busy) return;
    const list = unwatered();
    if (!list.length) { sfx('boing'); anim(can, [{ transform: 'translate(930px,712px) rotate(0)' }, { transform: 'translate(930px,712px) rotate(-20deg)' }, { transform: 'translate(930px,712px) rotate(0)' }], { duration: 400, origin: '0 0' }); return; }
    busy = true;
    stopSpeech();
    const pour = S(`<path d="M-22-18h34v30h-34z" fill="#5fb2e8" stroke="${O}" stroke-width="3.500"/><path d="M12-10l22-16 4 6-24 14z" fill="#5fb2e8" stroke="${O}" stroke-width="3"/>
      <path d="M-22-10q-14 0-14 12t14 8" fill="none" stroke="${O}" stroke-width="4"/>`, { 'pointer-events': 'none' }, fx);
    let px = 930, py = 640;
    for (const i of list) {
      const [x, y] = BEDS[i], ax = px, ay = py, bx = x - 50, by = y - 120;
      await tween(380, (t) => pour.setAttribute('transform', `translate(${ax + (bx - ax) * t},${ay + (by - ay) * t}) scale(1.6)`));
      px = bx; py = by;
      pour.setAttribute('transform', `translate(${bx},${by}) scale(1.6) rotate(30)`);
      sfx('splash');
      for (let n = 0; n < 8; n++) {
        const d = el('ellipse', { rx: 3, ry: 5, fill: '#5fb2e8' }, fx);
        const ox = rand(40, 70), dl = n * 40;
        tween(520 + dl, (t) => { const k = Math.max(0, (t * (520 + dl) - dl) / 520); d.setAttribute('transform', `translate(${bx + ox + k * 8},${by + 10 + k * 100})`); d.style.opacity = k > 0 ? 1 - k * 0.5 : 0; }, (t) => t).then(() => d.remove());
      }
      await wait(560);
      garden.plots[i].w = garden.ticks;
      drawPlant(i);
      sparkles(stage.fx, x, y - 20, 6, 40);
    }
    pour.remove();
    saveState(state);
    updateCan();
    busy = false;
    await say('biscuit_garden_watered');
  });

  // ---- fairies ----
  const nF = fairyCount(state);
  let ptr = null, followT = 0, gather = null, plan = 3;
  const fairies = Array.from({ length: nF }, (_, i) => {
    const g = S(fairyArt(FAIRY_COLORS[i]), {}, fairyL);
    const [x, y] = tops.length ? pick(tops) : [512, 300];
    return { g, x: x + rand(-60, 60), y: y - rand(20, 80), tx: x, ty: y, t: rand(0, 6), mode: 'wander', pause: 0, phase: 0, c: null, buddy: null };
  });
  const wanderTo = (f) => { const [x, y] = tops.length ? pick(tops) : [rand(160, 860), rand(320, 560)]; f.tx = x + rand(-30, 30); f.ty = y - rand(10, 60); f.pause = rand(0.4, 1.6); };
  function newPlan() {
    plan = rand(4, 7);
    fairies.forEach((f) => { f.mode = 'wander'; f.buddy = null; wanderTo(f); });
    if (fairies.length < 2) return;
    const r = Math.random();
    const pairs = [];
    for (let k = 0; k + 1 < fairies.length; k += 2) pairs.push([fairies[k], fairies[k + 1]]);
    if (r < 0.4) {          // dance in circles, two by two
      pairs.forEach(([a, b]) => { const [x, y] = tops.length ? pick(tops) : [512, 400]; const c = [x, y - 50]; a.mode = b.mode = 'circle'; a.c = b.c = c; a.phase = 0; b.phase = Math.PI; });
    } else if (r < 0.75) {  // tag
      const [a, b] = pairs[0]; a.mode = 'chase'; a.buddy = b; b.mode = 'run'; b.buddy = a; wanderTo(b);
    }
  }
  newPlan();
  v.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType !== 'mouse') { ptr = stage.pt(e); followT = 2.2; } });
  bg.addEventListener('pointerdown', (e) => { ptr = stage.pt(e); followT = 2.2; });

  // ---- the loop ----
  let last = performance.now();
  const lanterns = () => BEDS.map((b, i) => (garden.plots[i] && SEEDS[garden.plots[i].seed].effect === 'lantern' && plantStage(state, garden.plots[i]) === 3 ? i : -1)).filter((i) => i >= 0);
  const loop = (now) => {
    if (!v.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (followT > 0) followT -= dt;
    if (gather) { gather.t -= dt; if (gather.t <= 0) gather = null; }
    plan -= dt; if (plan <= 0 && !gather && followT <= 0) newPlan();
    fairies.forEach((f, i) => {
      f.t += dt;
      let tx = f.tx, ty = f.ty, speed = 120;
      if (followT > 0 && ptr) { const a = f.t * 2 + i * 1.05; tx = ptr.x + Math.cos(a) * (36 + i * 6); ty = ptr.y - 30 + Math.sin(a) * 22; speed = 260; }
      else if (gather) { const a = f.t * 1.5 + (i / fairies.length) * Math.PI * 2; tx = gather.x + Math.cos(a) * 54; ty = gather.y - 10 + Math.sin(a) * 26; speed = 240; }
      else if (f.mode === 'circle') { f.phase += dt * 2.4; tx = f.c[0] + Math.cos(f.phase) * 60; ty = f.c[1] + Math.sin(f.phase) * 30; speed = 220; }
      else if (f.mode === 'chase') { tx = f.buddy.x; ty = f.buddy.y; speed = 170; if (Math.hypot(tx - f.x, ty - f.y) < 22) { sfx('giggle'); const b = f.buddy; b.mode = 'chase'; f.mode = 'run'; wanderTo(f); f.pause = 0; b.stun = 0.8; } }
      if (f.stun > 0) { f.stun -= dt; speed = 0; }
      const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy);
      if (d > 3) { const sp = Math.min(speed, d * 3) * dt; f.x += (dx / d) * sp; f.y += (dy / d) * sp; }
      else if ((f.mode === 'wander' || f.mode === 'run') && followT <= 0 && !gather) { f.pause -= dt; if (f.pause <= 0 || f.mode === 'run') wanderTo(f); }
      if (Math.abs(dx) > 2) f.dir = dx < 0 ? -1 : 1;
      f.g.setAttribute('transform', `translate(${f.x.toFixed(1)},${(f.y + Math.sin(f.t * 5) * 5).toFixed(1)}) scale(${(f.dir || 1) * 1.1},1.1)`);
    });
    // lantern flowers light up when a fairy is near (or when tapped)
    for (const i of lanterns()) {
      if (lit[i] > 0) lit[i] -= dt;
      const [x, y] = BEDS[i], near = fairies.some((f) => Math.hypot(f.x - (x + 12), f.y - (y - 70)) < 110);
      const gl = nodes[i] && nodes[i].querySelector('.lantern-glow');
      if (gl) gl.setAttribute('opacity', near || lit[i] > 0 ? 1 : 0);
    }
    // sunflowers turn toward the finger, or toward the nearest fairy
    plantsL.querySelectorAll('.sunface').forEach((sf) => {
      const node = sf.closest('.hot'), x = +node.getAttribute('transform').match(/translate\(([-\d.]+)/)[1];
      let to = ptr && followT > 0 ? ptr.x : fairies.length ? fairies[0].x : 512;
      faceSun(sf, (to - x) / 200);
    });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  const close = S(`<circle cx="962" cy="54" r="36" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M948 40l28 28M976 40l-28 28" stroke="${O}" stroke-width="7" stroke-linecap="round"/>`, { class: 'hot' }, v);
  const left = new Promise((res) => close.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); stopSpeech(); res(); }));

  // ---- what Biscuit says first ----
  (async () => {
    const empty = garden.plots.some((p) => !p);
    if (nF && !flag('sawFairy')) { setFlag('sawFairy'); sparkles(stage.fx, fairies[0].x, fairies[0].y, 8, 50); await say('biscuit_garden_fairy'); }
    else if (seedCount(state) && empty) await say('biscuit_garden_plant');
    else if (unwatered().length) await say('biscuit_garden_water');
    else if (tops.length) await say('biscuit_garden_look');
    else if (plantCount(state)) await say('biscuit_garden_grow');
    else await say('biscuit_garden_noseeds');
    if (plantCount(state) >= 3 && !flag('moveTip') && v.isConnected) { setFlag('moveTip'); await say('biscuit_garden_move'); }
  })();
  await left;
  v.remove();
}

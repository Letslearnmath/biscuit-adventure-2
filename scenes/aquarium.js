// Biscuit's fish tank. tankPreview() draws the little tank in Biscuit's home; watchTank()
// is watch mode: the tank fills the screen and the fish live their lives.
//   Fish wander, guppies school together, the clownfish hides in the seaweed, fish swim
//   through the coral arch. Tapping the glass brings fish over to look; tapping a fish makes it
//   wiggle (the pufferfish puffs up). The feed button sprinkles flakes they race to; the light
//   switch dims the room so anything that glows shines (the diver's lamp and the glow jellyfish).
import { S, el, O, rand, pick, tween, wait, anim, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { stopSpeech } from '../engine/speech.js';
import { AQUA, tankState } from '../data/aquarium.js';

const DECOR_X = [150, 300, 460, 610, 760, 900];
const WATER = { x0: 80, x1: 944, y0: 150, y1: 600 };

/** The small tank in Biscuit's home: its rect is (660,330)-(840,456). */
export function tankPreview(state) {
  const t = tankState(state);
  const decor = t.decor.map((id, i) => `<g transform="translate(${676 + i * 30},452) scale(.26)">${AQUA[id].art}</g>`).join('');
  const fish = t.fish.map((id, i) => {
    const x = 690 + ((i * 53) % 130), y = 366 + ((i * 29) % 64), d = i % 2 ? -1 : 1, s = 0.32 * (AQUA[id].size || 1);
    return `<g transform="translate(${x},${y})"><g class="bob" style="animation-delay:-${i * 0.6}s;animation-duration:${2 + (i % 3) * 0.5}s"><g transform="scale(${s * d},${s})">${AQUA[id].art}</g></g></g>`;
  }).join('');
  return decor + fish;
}

export async function watchTank() {
  const t = tankState(game.state);
  const v = S(`<defs><linearGradient id="tankWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8f6"/><stop offset="1" stop-color="#2f86c4"/></linearGradient></defs>
    <rect width="1024" height="768" fill="#3a2412"/>
    <rect x="40" y="60" width="944" height="640" rx="26" fill="url(#tankWater)" stroke="${O}" stroke-width="10"/>
    ${[160, 380, 620, 840].map((x, i) => `<path d="M${x} 70l${60 + i * 10} 520h-${40 + i * 6}z" fill="#fff" opacity=".07"/>`).join('')}
    <path d="M50 640q120-30 240 0t240 0 240 0 240 0v52H50z" fill="#f1dfb8" stroke="${O}" stroke-width="4"/>
    ${[[120, 672], [330, 664], [560, 676], [800, 668]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="#c9c3ba" stroke="${O}" stroke-width="2"/>`).join('')}
    <rect x="40" y="60" width="944" height="34" rx="12" fill="#5a6478" stroke="${O}" stroke-width="6"/>`, {}, stage.fx);
  const back = el('g', {}, v);         // decorations behind the fish
  const glass = S('<rect x="50" y="94" width="924" height="600" fill="transparent" pointer-events="all"/>', {}, v);
  const flakes = el('g', { 'pointer-events': 'none' }, v);
  const swim = el('g', {}, v);
  const front = el('g', { 'pointer-events': 'none' }, v);   // seaweed in front: fish hide behind it
  const bubbles = el('g', { 'pointer-events': 'none' }, v);
  const dark = el('rect', { x: 40, y: 60, width: 944, height: 640, rx: 26, fill: '#0b1630', opacity: 0, 'pointer-events': 'none' }, v);
  const glows = el('g', { 'pointer-events': 'none' }, v);

  // ---- decorations ----
  const spots = {};
  t.decor.forEach((id, i) => {
    const x = DECOR_X[i], y = 668, d = AQUA[id];
    const layer = id === 'seaweed' ? front : back;
    const g = S(`<g transform="translate(${x},${y}) scale(1.3)">${d.art}</g>`, {}, layer);
    spots[id] = { x, y: y - 60, g };
    if (id === 'treasureChest') {
      const lid = g.querySelector('.lid');
      const hit = S(`<rect x="${x - 70}" y="${y - 110}" width="140" height="110" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, back);
      const open = async () => {
        if (!v.isConnected || lid.dataset.open) return;
        lid.dataset.open = '1'; spots.treasureChest.isOpen = true;
        sfx('creak');
        await anim(lid, [{ transform: 'rotate(0)' }, { transform: 'rotate(-35deg)' }], { duration: 400, origin: '0% 100%', fill: 'forwards' });
        for (let k = 0; k < 8; k++) { bubble(x + rand(-20, 20), y - 70, rand(6, 12)); await wait(90); }
        await wait(500);
        await anim(lid, [{ transform: 'rotate(-35deg)' }, { transform: 'rotate(0)' }], { duration: 400, origin: '0% 100%', fill: 'forwards' });
        delete lid.dataset.open; spots.treasureChest.isOpen = false;
      };
      hit.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); open(); });
      spots[id].open = open;
    }
    if (id === 'bubblingDiver') {
      spots[id].glow = S(`<circle cx="${x}" cy="${y - 62}" r="60" fill="url(#glowGold)"/><circle cx="${x}" cy="${y - 62}" r="12" fill="#fff6c0"/>`, {}, glows);
    }
  });
  function bubble(x, y, r = 7) {
    const b = el('circle', { cx: x, cy: y, r, fill: 'none', stroke: '#e8f8ff', 'stroke-width': 2.5 }, bubbles);
    const dx = rand(-14, 14);
    tween(rand(1800, 2600), (k) => { b.setAttribute('transform', `translate(${Math.sin(k * 8) * dx},${-(y - 110) * k})`); b.style.opacity = 1 - k * 0.6; }, (k) => k).then(() => b.remove());
  }

  // ---- fish ----
  let lightsOff = false;
  const fish = t.fish.map((id, i) => {
    const d = AQUA[id];
    const g = el('g', { class: 'hot' }, swim);
    const body = S(`${d.art}<circle r="40" fill="transparent" pointer-events="all"/>`, {}, g);
    const f = { id, d, g, body, x: rand(WATER.x0 + 60, WATER.x1 - 60), y: rand(WATER.y0 + 40, WATER.y1 - 60), vx: 0, vy: 0, dir: 1, tx: 0, ty: 0, wait: 0, look: 0, puff: 1, speed: rand(55, 90), phase: rand(0, 6) };
    if (d.traits.includes('glows')) f.glow = S(`<circle r="56" fill="#c9a7ff" opacity=".35"/><circle r="30" fill="#efe2ff" opacity=".3"/>`, {}, glows);
    if (d.traits.includes('drifts') || d.traits.includes('curls')) f.speed *= 0.55;
    pickTarget(f);
    g.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (d.traits.includes('puffs')) { sfx('boing'); f.puffT = 1.6; } else { sfx('blip'); f.spin = 1; }
    });
    return f;
  });
  const leaderOf = (f) => (f.id === 'guppy' ? fish.find((o) => o.id === 'guppy') : null);
  function pickTarget(f) {
    const r = Math.random(), tr = f.d.traits;
    f.hideAt = null;
    // the seahorse curls its tail round the seaweed and rests there
    if (tr.includes('curls') && spots.seaweed && r < 0.6) { f.tx = spots.seaweed.x + rand(-10, 10); f.ty = spots.seaweed.y - rand(0, 50); f.wait = rand(4, 7); return; }
    // the baby octopus squeezes into the treasure chest and peeks out when it opens
    if (tr.includes('octo') && spots.treasureChest && r < 0.5) { f.tx = spots.treasureChest.x; f.ty = WATER.y1; f.wait = rand(4, 8); f.hideAt = true; return; }
    // the narwhal swims big loops round the tank
    if (tr.includes('loops') && r < 0.55) { f.loop = { cx: rand(WATER.x0 + 150, WATER.x1 - 150), cy: rand(WATER.y0 + 90, WATER.y1 - 120), a: 0, sp: rand(2, 2.8) }; f.wait = 0; return; }
    if (f.d.traits.includes('hides') && spots.seaweed && r < 0.45) { f.tx = spots.seaweed.x + rand(-20, 20); f.ty = spots.seaweed.y - rand(10, 70); f.wait = rand(2, 4); return; }
    if (spots.coralArch && r < 0.2) { const a = spots.coralArch; f.via = [a.x + (f.x < a.x ? 200 : -200), a.y + 20]; f.tx = a.x; f.ty = a.y + 20; f.wait = 0; return; }
    f.tx = rand(WATER.x0 + 40, WATER.x1 - 40); f.ty = rand(WATER.y0 + 20, WATER.y1 - 40); f.wait = rand(0, 1.5);
  }

  // tap the glass: fish come over to look
  glass.addEventListener('pointerdown', (e) => {
    const p = stage.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(v.getScreenCTM().inverse());
    sfx('click');
    const ring = el('circle', { cx: q.x, cy: q.y, r: 10, fill: 'none', stroke: '#fff', 'stroke-width': 4, 'pointer-events': 'none' }, bubbles);
    tween(500, (k) => { ring.setAttribute('r', 10 + 40 * k); ring.style.opacity = 1 - k; }).then(() => ring.remove());
    fish.forEach((f, i) => { f.look = 2.6; f.tx = q.x + Math.cos(i * 1.7) * (40 + i * 8); f.ty = q.y + Math.sin(i * 1.7) * 30; });
  });

  // ---- controls: feed, light switch, close ----
  const feedBtn = S(`<circle cx="110" cy="726" r="34" fill="#ffd54a" stroke="${O}" stroke-width="5"/><path d="M96 708h28l-4 34h-20z" fill="#e2473b" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M100 716h20" stroke="#fffaf0" stroke-width="4"/>${[[94, 700], [104, 694], [116, 698]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#e8a07a"/>`).join('')}`, { class: 'hot' }, v);
  feedBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx('rattle');
    const cx = rand(300, 720);
    for (let k = 0; k < 12; k++) {
      const fl = el('rect', { x: -4, y: -3, width: 8, height: 6, rx: 1.5, fill: pick(['#e8a07a', '#ffd54a', '#e2473b']), transform: `translate(${cx + rand(-120, 120)},100) rotate(${rand(0, 90)})` }, flakes);
      fl.fx = cx + rand(-120, 120); fl.fy = 100 + rand(0, 30); fl.vy = rand(18, 30);
      fl.setAttribute('transform', `translate(${fl.fx},${fl.fy})`);
    }
  });
  const lamp = S(`<circle cx="914" cy="726" r="34" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
    <path d="M914 700q-16 0-16 16q0 10 8 16v8h16v-8q8-6 8-16q0-16-16-16z" fill="#ffe066" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M907 746h14" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    <path id="lever" d="M896 704l-8-6M932 704l8-6M914 694v-8" stroke="#f6a52c" stroke-width="3" stroke-linecap="round"/>`, { class: 'hot' }, v);
  lamp.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    lightsOff = !lightsOff;
    sfx('click');
    lamp.querySelector('#lever').style.display = lightsOff ? 'none' : '';
    lamp.querySelector('path').setAttribute('fill', lightsOff ? '#9aa1ad' : '#ffe066');
    tween(500, (k) => { dark.setAttribute('opacity', (lightsOff ? k : 1 - k) * 0.62); glows.style.opacity = lightsOff ? k : 1 - k; });
    if (lightsOff) game.say('biscuit_tank_lights');
  });
  glows.style.opacity = 0;
  const close = S(`<circle cx="962" cy="54" r="36" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M948 40l28 28M976 40l-28 28" stroke="${O}" stroke-width="7" stroke-linecap="round"/>`, { class: 'hot' }, v);
  const left = new Promise((res) => close.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); stopSpeech(); res(); }));

  // ---- the loop ----
  let last = performance.now(), bubbleT = 0, chestT = 6;
  const loop = (now) => {
    if (!v.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    // flakes sink
    const fls = [...flakes.children];
    for (const fl of fls) {
      fl.fy = Math.min(630, fl.fy + fl.vy * dt);
      fl.fx += Math.sin(now / 400 + fl.fy / 30) * 0.3;
      fl.setAttribute('transform', `translate(${fl.fx.toFixed(1)},${fl.fy.toFixed(1)})`);
    }
    for (const f of fish) {
      let tx = f.tx, ty = f.ty;
      // food first: race to the nearest flake
      if (fls.length) {
        let best = null, bd = 1e9;
        for (const fl of fls) { const dd = (fl.fx - f.x) ** 2 + (fl.fy - f.y) ** 2; if (dd < bd) { bd = dd; best = fl; } }
        if (best) {
          tx = best.fx; ty = best.fy;
          if (bd < 26 * 26 && best.isConnected) { best.remove(); sfx('pop'); f.spin = 0.5; }
        }
      } else if (f.look > 0) {
        f.look -= dt;
      } else if (f.loop) {
        const L = f.loop; L.a += dt * L.sp;
        tx = L.cx + Math.cos(L.a) * 140; ty = L.cy + Math.sin(L.a) * 80;
        if (L.a > Math.PI * 4) { f.loop = null; pickTarget(f); }
      } else {
        const lead = leaderOf(f);
        if (lead && lead !== f) { const k = fish.filter((o) => o.id === 'guppy').indexOf(f); tx = lead.x - lead.dir * (30 + k * 22); ty = lead.y + (k % 2 ? 24 : -24); }
      }
      const dx = tx - f.x, dy = ty - f.y, dist = Math.hypot(dx, dy);
      const fast = fls.length || f.look > 0 ? 1.8 : 1;
      if (dist > 6) {
        const sp = Math.min(f.speed * fast, dist * 2);
        f.vx += ((dx / dist) * sp - f.vx) * Math.min(1, dt * 3);
        f.vy += ((dy / dist) * sp - f.vy) * Math.min(1, dt * 3);
      } else {
        f.vx *= 0.9; f.vy *= 0.9;
        if (!fls.length && f.look <= 0 && (!leaderOf(f) || leaderOf(f) === f)) {
          f.wait -= dt;
          if (f.via) { f.tx = f.via[0]; f.ty = f.via[1]; f.via = null; }
          else if (f.wait <= 0) pickTarget(f);
        }
      }
      f.x = Math.max(WATER.x0, Math.min(WATER.x1, f.x + f.vx * dt));
      f.y = Math.max(WATER.y0, Math.min(WATER.y1, f.y + f.vy * dt));
      if (Math.abs(f.vx) > 4) f.dir = f.vx > 0 ? 1 : -1;
      if (f.puffT > 0) f.puffT -= dt;
      f.puff += ((f.puffT > 0 ? 1.6 : 1) - f.puff) * Math.min(1, dt * 8);
      let rot = Math.max(-20, Math.min(20, (f.vy / (Math.abs(f.vx) + 20)) * 20)) * f.dir;
      if (f.spin > 0) { f.spin -= dt; rot += 360 * (1 - Math.max(0, f.spin)); }
      const wob = Math.sin(now / 300 + f.phase) * 3;
      if (f.glow) f.glow.setAttribute('transform', `translate(${f.x.toFixed(1)},${(f.y + wob).toFixed(1)})`);
      // tucked in the chest: hidden until the lid opens
      const inChest = f.hideAt && dist < 12 && !(spots.treasureChest && spots.treasureChest.isOpen);
      f.g.style.opacity = inChest ? 0 : 1;
      if (f.d.traits.includes('shimmer') && Math.hypot(f.vx, f.vy) > 15) {
        f.trail = (f.trail || 0) - dt;
        if (f.trail <= 0) {
          f.trail = 0.09;
          const c = el('circle', { cx: f.x - f.dir * 40, cy: f.y + wob + rand(-8, 8), r: rand(3, 6), fill: pick(['#ff8fb0', '#ffd54a', '#8fe39a', '#8fd6ff', '#c9a7ff']), 'pointer-events': 'none' }, bubbles);
          tween(900, (k) => { c.style.opacity = 1 - k; c.setAttribute('r', 5 * (1 - k) + 1); }).then(() => c.remove());
        }
      }
      f.g.setAttribute('transform', `translate(${f.x.toFixed(1)},${(f.y + wob).toFixed(1)})`);
      f.body.setAttribute('transform', `rotate(${rot.toFixed(1)}) scale(${(f.dir * f.puff * 1.25 * (f.d.size || 1)).toFixed(3)},${(f.puff * 1.25 * (f.d.size || 1)).toFixed(3)})`);
    }
    // bubbles: the diver, the filter, and the chest now and then
    bubbleT -= dt;
    if (bubbleT <= 0) {
      bubbleT = 0.35;
      bubble(rand(900, 930), 620, rand(4, 8));
      if (spots.bubblingDiver) bubble(spots.bubblingDiver.x + rand(-4, 4), spots.bubblingDiver.y - 46, rand(4, 9));
    }
    if (spots.treasureChest) { chestT -= dt; if (chestT <= 0) { chestT = rand(7, 12); spots.treasureChest.open(); } }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  sparkles(stage.fx, 512, 380, 10, 200);
  game.say('biscuit_tank_hello');
  await left;
  v.remove();
}

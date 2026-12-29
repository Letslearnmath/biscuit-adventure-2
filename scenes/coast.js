// The Lighthouse and Ocean: five screens east of Market Lane.
//
//                       Lamp Room (Signal Light, the telescope)
//                          │ up
//                       Lighthouse (Captain Clementine, the foghorn)
//                          │ up
//   Market Lane ── Coast Path ── Beach ── Dock ──(down: Mermaid Palace, needs scuba gear; later)
//   (Maple Hollow) (Walter,      (Sandy,   (Dockside Sea Supply,
//                  Coral Cove)   Tide Pool  Word Fishing)
//                                Count, the bottle)
//
// Coral Cove Aquarium sells fish and decorations for Biscuit's home tank (scenes/aquarium.js).
// Dockside Sea Supply sells the scuba set, which is worn, so it goes to the wardrobe.
import { S, el, anim, tween, wait, rand, sparkles, flash } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { flag, setFlag } from '../engine/quests.js';
import { addItem } from '../engine/inventory.js';
import { pay } from '../engine/wallet.js';
import { saveState } from '../engine/save.js';
import { stopSpeech } from '../engine/speech.js';
import { ITEMS, GEAR } from '../data/items.js';
import { AQUA, AQUA_IDS, TANK_SIZE, tankState } from '../data/aquarium.js';
import { WALTER, SANDY } from '../characters/coast.js';
import { CLEMENTINE } from '../characters/clementine.js';
import { O, st, cloud, tuft, coinPile, sign } from './parts.js';
import { openShop } from './shop.js';
import { refreshScene } from '../engine/scenes.js';

const quip = (game, id, chance = 0.4) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const GROUND = 650, SCALE = 0.78;
const sun = (x, y) => `<g class="pulse" style="transform-origin:${x}px ${y}px;animation-duration:3s"><circle cx="${x}" cy="${y}" r="70" fill="url(#glowGold)"/><circle cx="${x}" cy="${y}" r="38" fill="#ffd54a" stroke="#f6a52c" stroke-width="4"/></g>`;
/** A band of sea from y0 to y1 with little wave marks. */
const sea = (y0, y1, x0 = -10, x1 = 1034) => `<path d="M${x0} ${y0}H${x1}V${y1}H${x0}z" fill="#5fb2e8"/><path d="M${x0} ${y0}H${x1}v14H${x0}z" fill="#7cc8f2"/>
  ${Array.from({ length: 7 }, (_, i) => { const x = x0 + 60 + ((i * 157) % Math.max(100, x1 - x0 - 120)), y = y0 + 30 + ((i * 37) % Math.max(20, y1 - y0 - 40)); return `<path d="M${x} ${y}q12-8 24 0t24 0" fill="none" stroke="#d6f1ff" stroke-width="4" stroke-linecap="round"/>`; }).join('')}`;
const gull = (x, y, s = 1) => `<path d="M${x - 16 * s} ${y}q${8 * s}-${10 * s} ${16 * s} 0q${8 * s}-${10 * s} ${16 * s} 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;
/** A red-and-white lighthouse; (x,y) = bottom centre, h = height of the tower. */
const lighthouse = (x, y, h, lit = false) => {
  const w0 = h * 0.26, w1 = h * 0.17, top = y - h;
  const at = (t) => [w0 + (w1 - w0) * t];
  const bands = [0.2, 0.45, 0.7].map((t) => { const a = at(t)[0], b = at(t + 0.13)[0]; return `<path d="M${x - a / 2} ${y - h * t}L${x - b / 2} ${y - h * (t + 0.13)}H${x + b / 2}L${x + a / 2} ${y - h * t}z" fill="#e2473b"/>`; }).join('');
  return `<path d="M${x - w0 / 2} ${y}L${x - w1 / 2} ${top}H${x + w1 / 2}L${x + w0 / 2} ${y}z" fill="#fffaf0" ${st}/>${bands}
    <path d="M${x - w0 / 2} ${y}L${x - w1 / 2} ${top}H${x + w1 / 2}L${x + w0 / 2} ${y}z" fill="none" ${st}/>
    <rect x="${x - w1 / 2 - 8}" y="${top - 8}" width="${w1 + 16}" height="10" rx="3" fill="#3a3f4b" ${st} stroke-width="3"/>
    ${lit ? `<circle cx="${x}" cy="${top - 26}" r="${h * 0.3}" fill="url(#glowGold)"/>` : ''}
    <rect x="${x - w1 / 2 + 4}" y="${top - 40}" width="${w1 - 8}" height="32" fill="${lit ? '#fff3a0' : '#bfe6ff'}" ${st} stroke-width="3"/>
    <path d="M${x - w1 / 2 - 4} ${top - 40}q${w1 / 2 + 4}-${h * 0.12} ${w1 + 8} 0z" fill="#e2473b" ${st} stroke-width="3"/>`;
};

// =====================================================================
//  Shared: puzzles and hidden coins (same rules as the other areas)
// =====================================================================
async function play(game, puzzle, doneFlag, who) {
  const done = await game.puzzle(puzzle);
  if (!done) return;
  if (!flag(doneFlag)) setFlag(doneFlag);
  const p = who && game.actors[who];
  if (p) p.react('bounce');
}
function coinSpot(id, rect, x, y) {
  return {
    id, rect, when: () => !flag(`coins_${id}`),
    async do(game) {
      setFlag(`coins_${id}`);
      const pile = game.root.querySelector(`#${id}`);
      if (pile) pile.style.display = 'none';
      game.biscuit.react('dance');
      await pay(4, { x, y });
      await game.say('biscuit_coins_found');
    },
  };
}
const showPile = (root, id) => { const p = root.querySelector(`#${id}`); if (p) p.style.display = flag(`coins_${id}`) ? 'none' : ''; };

// =====================================================================
//  Coast Path: Walter, Coral Cove Aquarium, the hat-stealing seagull
// =====================================================================
const seagullArt = `<g id="seagull"><g class="gull-body">
  <path d="M-20 0q-8-24 12-30q26-4 34 16q4 14-14 18z" fill="#fffaf0" ${st} stroke-width="3"/>
  <path d="M-16-6q14-14 30-6" fill="#cfd4dc" stroke="${O}" stroke-width="2.500"/>
  <circle cx="18" cy="-30" r="11" fill="#fffaf0" ${st} stroke-width="3"/><circle cx="21" cy="-32" r="2.500" fill="${O}"/>
  <path d="M28-30l14 3-14 4z" fill="#f6a52c" ${st} stroke-width="2"/>
  <path d="M-4 4v10M6 4v10" stroke="#f6a52c" stroke-width="3" stroke-linecap="round"/></g></g>`;
const coastArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(150, 90)}${cloud(80, 0.8, 120, 20)}${cloud(150, 0.55, 150, 90)}
  ${gull(620, 150)}${gull(680, 120, 0.8)}
  ${sea(360, 500)}
  <path d="M900 360q20-60 70-70q40 0 64 30v40z" fill="#a9a39a" ${st}/>${lighthouse(960, 304, 70)}
  <path d="M-10 470q300-30 560-10t484 10v300H-10z" fill="#b5e09a"/>
  <path d="M0 520q512-40 1024 0v248H0z" fill="#8fd16f"/>
  <path d="M-10 700q520-60 1044 0" fill="none" stroke="#f1dfb8" stroke-width="70" stroke-linecap="round"/>
  <!-- Coral Cove Aquarium -->
  <g id="coralcove">
    <rect x="180" y="330" width="320" height="270" rx="12" fill="#7fd0d8" ${st} stroke-width="5"/>
    <path d="M164 336q22-40 44 0q22-40 44 0q22-40 44 0q22-40 44 0q22-40 44 0q22-40 44 0q22-40 44 0q22-40 44 0z" fill="#3fa0b8" ${st} stroke-width="5"/>
    ${sign(340, 300, 220, 'CORAL COVE', '#ffd0b8', 26)}
    <circle cx="260" cy="440" r="58" fill="#5fb2e8" ${st} stroke-width="5"/><circle cx="260" cy="440" r="58" fill="none" stroke="#c98f2c" stroke-width="9"/>
    <g class="bob" style="animation-duration:2.2s"><g transform="translate(244,430) scale(.5)">${AQUA.goldfish.art}</g></g>
    <g class="bob" style="animation-duration:2.8s;animation-delay:-1s"><g transform="translate(280,456) scale(-.42,.42)">${AQUA.blueTang.art}</g></g>
    <path d="M226 476q4-20-4-30M290 480q-6-16 4-28" fill="none" stroke="#3f9d4a" stroke-width="6" stroke-linecap="round"/>
    <path d="M370 600V480q0-40 50-40t50 40v120z" fill="#2f6b8f" ${st} stroke-width="5"/><circle cx="452" cy="530" r="5" fill="#ffd54a"/>
    <path d="M400 452q20-14 40 0" fill="none" stroke="#7fd0d8" stroke-width="4"/>
  </g>
  <!-- cliff fence and the seagull's post -->
  <path d="M600 520h424M600 540h424" stroke="#c9a77a" stroke-width="5"/>
  ${[610, 700, 790, 880, 970].map((x) => `<rect x="${x - 6}" y="${x === 880 ? 470 : 506}" width="12" height="${x === 880 ? 90 : 54}" rx="4" fill="#a8713f" ${st} stroke-width="3"/>`).join('')}
  <g transform="translate(880,470)">${seagullArt}</g>
  <g id="slot-walter"></g>
  <g id="slot-biscuit"></g>
  ${tuft(560, 740, 0.4)}${tuft(80, 740, 1.2)}`;

/** The seagull swoops down, steals Biscuit's hat, loops around and brings it back. */
let gullBusy = false;
async function seagullSurprise(game, root) {
  if (gullBusy) return;
  const b = game.biscuit;
  const hat = b && b.node.querySelector('.p-hat');
  const g = root.querySelector('#seagull');
  if (!hat || !g) return;
  gullBusy = true;
  sfx('squawk');
  const home = [880, 470], s = b.scale;
  const head = () => [b.x + (b.dir || 1) * -4 * s, b.y - 160 * s];
  const hatCopy = S(hat.outerHTML, { 'pointer-events': 'none' }, g);
  hatCopy.style.display = 'none';
  const fly = (from, to, ms, arc) => tween(ms, (t) => {
    const x = from[0] + (to[0] - from[0]) * t, y = from[1] + (to[1] - from[1]) * t - Math.sin(Math.PI * t) * arc;
    g.parentNode.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`);
    g.firstElementChild.setAttribute('transform', `scale(${to[0] < from[0] ? -1 : 1},1) rotate(${Math.sin(t * 20) * 6})`);
  });
  const [hx, hy] = head();
  await fly(home, [hx - 10, hy - 30], 700, 60);
  hat.style.display = 'none';
  hatCopy.style.display = '';
  const bb = hatCopy.getBBox(), hs = s * 0.8;          // hang the hat from the gull's feet
  hatCopy.setAttribute('transform', `translate(${-(bb.x + bb.width / 2) * hs},${12 - bb.y * hs}) scale(${hs})`);
  sfx('squawk');
  const said = game.say('biscuit_my_hat');
  if (b) b.react('tilt');
  await fly([hx - 10, hy - 30], [180, 140], 1100, 80);
  await fly([180, 140], [720, 110], 1200, -60);
  const [hx2, hy2] = head();
  await fly([720, 110], [hx2 - 10, hy2 - 30], 900, 40);
  hatCopy.remove();
  hat.style.display = '';
  sfx('pop');
  await said;
  await fly([hx2 - 10, hy2 - 30], home, 800, 60);
  g.firstElementChild.removeAttribute('transform');
  g.parentNode.setAttribute('transform', `translate(${home[0]},${home[1]})`);
  quip(game, 'biscuit_gull_hat_back', 0.8);
  gullBusy = false;
}

/** Coral Cove Aquarium's shop window. */
async function coralCove(game) {
  const first = !flag('seenCoralCove');
  setFlag('seenCoralCove');
  const t = tankState(game.state);
  const shelf = (ids) => ids.map((id) => ({ id, art: `<g transform="translate(50,56) scale(${AQUA[id].kind === 'fish' ? 1.05 : 0.62}) translate(0,${AQUA[id].kind === 'fish' ? 0 : 60})">${AQUA[id].art}</g>`, price: AQUA[id].price, line: AQUA[id].line }));
  const tabs = [{ cur: 'coins', items: shelf(AQUA_IDS.filter((id) => !AQUA[id].cur)) }];
  // special fish cost shells, so they appear once Biscuit has been under the sea
  if (flag('gateOpen') || (game.state.wallet.shells || 0) > 0) tabs.push({ cur: 'shells', items: shelf(AQUA_IDS.filter((id) => AQUA[id].cur === 'shells')), hello: flag('seenShellFish') ? null : 'walter_shell_fish', need: 'walter_need_shells' });
  await openShop({
    title: 'CORAL COVE', color: '#ffd0b8', keeper: WALTER,
    hello: first ? 'walter_shop' : tabs.length > 1 && !flag('seenShellFish') ? 'walter_shell_tab' : 'walter_shop_short',
    tabs,
    status(id) {
      if (AQUA[id].kind === 'decor') {
        if (t.decor.includes(id)) return 'walter_have_it';
        if (t.decor.length >= TANK_SIZE.decor) return 'walter_decor_full';
        return null;
      }
      return t.fish.length >= TANK_SIZE.fish ? 'walter_tank_full' : null;
    },
    async buy(id) {
      if (AQUA[id].cur) setFlag('seenShellFish');
      (AQUA[id].kind === 'fish' ? t.fish : t.decor).push(id);
      setFlag('boughtFish');
      saveState(game.state);
    },
    lines: { sold: 'walter_sold', need: 'walter_need_more', have: 'walter_have_it' },
  });
}
async function visitWalter(game) {
  const w = game.actors.walter;
  if (w) w.react('wave');
  if (!flag('talkedWalter')) {
    await game.say(['walter_hi_01', 'walter_hi_02']);
    await game.say('biscuit_have_tank');
    await game.say('walter_hi_03');
    setFlag('talkedWalter');
    return;
  }
  await game.say('walter_again');
  await coralCove(game);
}

const coastPath = {
  area: 'coast', ground: GROUND, scale: SCALE,
  art: coastArt,
  actors: [{ def: WALTER, x: 590, y: 640, scale: 0.68, slot: '#slot-walter', dir: -1 }],
  exits: [
    { dir: 'left', to: 'market' },
    { dir: 'right', to: 'beach' },
  ],
  hotspots: [
    { id: 'seagull', rect: [846, 420, 76, 70], surprise: seagullSurprise },
    { id: 'coralcove', rect: [180, 260, 320, 340], walkX: 420, do: (game) => (flag('talkedWalter') ? coralCove(game) : visitWalter(game)) },
    { id: 'walter', rect: [530, 480, 130, 170], walkX: 700, do: visitWalter },
  ],
  next() {
    if (!flag('talkedWalter')) return 'walter';
    if (!flag('boughtFish') && (game.state.wallet.coins || 0) >= 10) return 'coralcove';
    return null;
  },
  async onEnter(game) {
    if (flag('coastArrived')) return;
    setFlag('coastArrived');
    await wait(300);
    await game.say('biscuit_coast_arrive');
  },
};

// =====================================================================
//  Beach: Sandy's tide pools, the bottle, the crabs and the sandcastle
// =====================================================================
const crab = (x, y, i) => `<g transform="translate(${x},${y})"><g class="crab" data-i="${i}">
  <path d="M-16 4l-8 8M16 4l8 8M-12 8l-4 10M12 8l4 10" stroke="${O}" stroke-width="3" stroke-linecap="round"/><ellipse rx="18" ry="12" fill="#e2563b" stroke="${O}" stroke-width="3"/>
  <path d="M-16-6q-10-12-4-18q6 2 6 8M16-6q10-12 4-18q-6 2-6 8" fill="#e2563b" stroke="${O}" stroke-width="2.500"/><circle cx="-5" cy="-4" r="2.500" fill="${O}"/><circle cx="5" cy="-4" r="2.500" fill="${O}"/></g></g>`;
const beachArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(860, 80)}${cloud(70, 0.8, 120, 50)}${cloud(140, 0.5, 150, 10)}
  ${gull(140, 160)}${gull(180, 130, 0.7)}
  ${sea(300, 490)}
  <!-- the headland, with the lighthouse on top and steps up its face -->
  <path d="M230 470q10-120 70-200q40-50 100-60q90 6 120 70q40 80 40 190z" fill="#a9a39a" ${st} stroke-width="5"/>
  <path d="M270 400q30-10 50 6M470 300q24 0 34 20M300 300q20-16 40-10" fill="none" stroke="#8a847a" stroke-width="5" stroke-linecap="round"/>
  <path d="M300 236q60-26 160-20q40 6 50 30q-100-20-210-10z" fill="#8fd16f" ${st} stroke-width="3"/>
  ${lighthouse(400, 226, 150)}
  <path d="M456 474l52-44-54-40 48-44-40-34-30-46" fill="none" stroke="${O}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M456 474l52-44-54-40 48-44-40-34-30-46" fill="none" stroke="#e9d9b8" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M456 474l52-44-54-40 48-44-40-34-30-46" fill="none" stroke="#c9b48a" stroke-width="22" stroke-dasharray="3 13"/>
  <!-- the start of the dock, off to the right -->
  <path d="M930 452h104v20H930z" fill="#c98f5a" ${st} stroke-width="3"/><path d="M944 472v40M1000 472v40" stroke="${O}" stroke-width="10"/><path d="M944 472v40M1000 472v40" stroke="#8a5a34" stroke-width="6"/>
  <!-- the bottle, bobbing in the waves -->
  <g id="bottle" transform="translate(740,420)"><g class="bob" style="animation-duration:1.6s"><g transform="rotate(-24) scale(.5) translate(-50,-50)">${ITEMS.bottleMap.art}</g></g></g>
  <!-- sand -->
  <path d="M-10 500q300-30 560-10t484 0v278H-10z" fill="#f1dfb8"/>
  <path d="M-10 500q300-30 560-10t484 0" fill="none" stroke="#fffaf0" stroke-width="10" stroke-linecap="round" opacity=".8"/>
  <!-- Sandy's tide pools -->
  <g id="pools" transform="translate(0,-22)"><ellipse cx="170" cy="600" rx="140" ry="46" fill="#a9a39a" ${st}/><ellipse cx="170" cy="596" rx="112" ry="31" fill="#7cc8f2" stroke="#4a9fd0" stroke-width="4"/>
    <path d="M110 590l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#ff9a5a" stroke="${O}" stroke-width="2"/><ellipse cx="220" cy="600" rx="12" ry="7" fill="#ffc2d4" stroke="${O}" stroke-width="2"/>
    <ellipse cx="70" cy="640" rx="40" ry="20" fill="#a9a39a" ${st} stroke-width="3"/></g>
  <g id="slot-sandy"></g>
  <!-- a sandcastle -->
  <g id="castle" transform="translate(640,616)"><g class="castle-body">${AQUA.sandcastle.art}</g></g>
  ${coinPile(950, 600, 'beachCoins')}<path d="M920 606q30-14 60 0" fill="none" stroke="#e9d4aa" stroke-width="6"/>
  <g id="crabs">${crab(790, 596, 0)}${crab(836, 606, 1)}${crab(880, 590, 2)}</g>
  <g id="slot-biscuit"></g>`;

async function crabDance(game, root) {
  const cs = [...root.querySelectorAll('.crab')];
  for (let k = 0; k < 6; k++) {
    sfx('click');
    cs.forEach((c, i) => c.setAttribute('transform', `translate(${(k % 2 ? 10 : -10) * (i % 2 ? -1 : 1)},${k % 2 ? -6 : 0}) rotate(${k % 2 ? 10 : -10})`));
    await wait(220);
  }
  cs.forEach((c) => c.removeAttribute('transform'));
  quip(game, 'biscuit_crabs', 0.5);
}
let waving = false;
async function sandcastleWave(game, root) {
  if (waving) return;
  waving = true;
  const body = root.querySelector('.castle-body');
  sfx('wave');
  const wv = S(`<path d="M-150 40q10-70 80-80q60-6 80 30q-30-14-50 6q40 0 70 20q60-30 120-10v74h-300z" fill="#7cc8f2" stroke="#4a9fd0" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-150 40q10-70 80-80q60-6 80 30q-30-14-50 6" fill="none" stroke="#fffaf0" stroke-width="10" stroke-linecap="round"/>
    <path d="M-120 70q40-10 80 0t80 0 80 0" fill="none" stroke="#d6f1ff" stroke-width="5" stroke-linecap="round"/>`, { 'pointer-events': 'none' }, root);
  await tween(900, (t) => wv.setAttribute('transform', `translate(${600 + t * 40},${470 + t * 110})`));
  await anim(body, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.3,.25)' }], { duration: 400, fill: 'forwards', origin: '50% 100%' });
  await tween(700, (t) => { wv.setAttribute('transform', `translate(${640 - t * 40},${580 - t * 110})`); wv.style.opacity = 1 - t; });
  wv.remove();
  quip(game, 'biscuit_sandcastle', 0.7);
  await wait(3000);
  sfx('sparkle');
  sparkles(stage.fx, 640, 560, 8, 60);
  await anim(body, [{ transform: 'scale(1.3,.25)' }, { transform: 'scale(1,1)' }], { duration: 600, fill: 'forwards', origin: '50% 100%' });
  waving = false;
}
async function bottleWashesIn(game) {
  const b = game.root.querySelector('#bottle');
  setFlag('got_bottleMap');
  sfx('wave');
  await game.say('biscuit_bottle_see');
  if (b) await tween(1200, (t) => b.setAttribute('transform', `translate(${740 - 40 * t},${420 + 180 * t - Math.sin(Math.PI * t) * 30})`));
  if (game.biscuit) await game.biscuit.walkTo(620);
  if (b) b.style.display = 'none';
  if (game.biscuit) game.biscuit.react('bounce');
  await game.say('biscuit_found_bottle');
  await addItem('bottleMap', { x: 700, y: 560 });
  await game.say('biscuit_bottle_map');
}
async function visitSandy(game) {
  const s = game.actors.sandy;
  if (s) s.react('wave');
  if (!flag('talkedSandy')) { await game.say(['sandy_hi_01', 'sandy_hi_02']); setFlag('talkedSandy'); } else await game.say('sandy_again');
  await play(game, 'tidePoolCount', 'tidePoolDone', 'sandy');
}

const beach = {
  area: 'coast', ground: GROUND + 4, scale: SCALE,
  art: beachArt,
  actors: [{ def: SANDY, x: 304, y: 600, scale: 0.74, slot: '#slot-sandy', dir: 1 }],
  update(root) { showPile(root, 'beachCoins'); const b = root.querySelector('#bottle'); if (b) b.style.display = flag('got_bottleMap') ? 'none' : ''; },
  exits: [
    { dir: 'left', to: 'coastPath' },
    { dir: 'right', to: 'dock' },
    { dir: 'up', to: 'lighthouse', rect: [420, 360, 110, 150], walkX: 470 },
  ],
  hotspots: [
    { id: 'crabs', rect: [760, 560, 150, 70], surprise: crabDance },
    { id: 'castle', rect: [570, 490, 140, 130], surprise: sandcastleWave },
    coinSpot('beachCoins', [916, 570, 70, 50], 950, 590),
    { id: 'bottle', rect: [690, 380, 110, 90], walkX: 620, when: () => !flag('got_bottleMap'), do: bottleWashesIn },
    { id: 'sandy', rect: [30, 520, 320, 150], walkX: 380, do: visitSandy },
  ],
  next() {
    if (!flag('tidePoolDone')) return 'sandy';
    if (!flag('got_bottleMap')) return 'bottle';
    if (!flag('seen_lighthouse')) return 'exit-lighthouse';
    return null;
  },
};

// =====================================================================
//  Dock: Dockside Sea Supply, Word Fishing, the dive point
// =====================================================================
const dockArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${cloud(90, 0.8, 120, 70)}${cloud(150, 0.5, 150, 30)}${gull(520, 140)}
  ${sea(300, 780)}
  <!-- the dock -->
  <path d="M-10 600h1044v80H-10z" fill="#c98f5a" ${st} stroke-width="5"/>
  ${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 86 - 10} 600v80" stroke="#a8713f" stroke-width="3"/>`).join('')}
  ${[60, 300, 520, 760, 980].map((x) => `<path d="M${x} 680v100" stroke="${O}" stroke-width="24"/><path d="M${x} 680v100" stroke="#8a5a34" stroke-width="16"/>`).join('')}
  <!-- Dockside Sea Supply -->
  <g id="seasupply">
    <rect x="110" y="380" width="290" height="222" fill="#fff3d6" ${st} stroke-width="5"/>
    <path d="M94 386l160-90 160 90z" fill="#3f7fc4" ${st} stroke-width="5"/>
    ${sign(255, 352, 200, 'SEA SUPPLY', '#ffd54a', 24)}
    <rect x="136" y="420" width="140" height="100" rx="8" fill="#bfe6ff" ${st}/>
    <g transform="translate(140,418) scale(.6)">${GEAR.scubaMask.art}</g><g transform="translate(200,438) scale(.5)">${GEAR.flippers.art}</g>
    <path d="M300 602V470q0-30 40-30t40 30v132z" fill="#3f7fc4" ${st}/><circle cx="366" cy="530" r="5" fill="#ffd54a"/>
    <path d="M150 560h100M170 580h60" stroke="#c9b48a" stroke-width="5" stroke-linecap="round"/>
    <path d="M420 382v26" stroke="${O}" stroke-width="3"/><g id="bell"><path d="M404 432q0-24 16-24t16 24z" fill="#ffd54a" ${st} stroke-width="3"/><circle cx="420" cy="436" r="4" fill="${O}"/></g>
  </g>
  <!-- a lobster trap (coins inside!) and a coil of rope -->
  <g transform="translate(520,600)"><rect x="-44" y="-52" width="88" height="52" rx="10" fill="#e9d2a8" fill-opacity=".4" ${st} stroke-width="3"/>
    <path d="M-30-52v52M-14-52v52M2-52v52M18-52v52M34-52v52M-44-26h88" stroke="${O}" stroke-width="2"/></g>
  ${coinPile(520, 594, 'dockCoins')}
  <ellipse cx="460" cy="604" rx="26" ry="10" fill="none" stroke="#c9a77a" stroke-width="7"/>
  <!-- Clementine's fishing spot -->
  <g id="fishing"><rect x="636" y="566" width="36" height="34" rx="4" fill="#a8713f" ${st} stroke-width="3"/>
    <path d="M700 600l-4-40h44l-4 40z" fill="#cfd4dc" ${st} stroke-width="3"/><path d="M696 560q22-22 44 0" fill="none" stroke="${O}" stroke-width="3"/>
    <path d="M770 600v-50" stroke="${O}" stroke-width="6"/><path d="M770 566l100-130" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M770 566l100-130" stroke="#c98f2c" stroke-width="3" stroke-linecap="round"/>
    <path d="M870 436q14 80 6 160" fill="none" stroke="#3a3f4b" stroke-width="2"/><circle cx="874" cy="560" r="6" fill="#e2473b" stroke="${O}" stroke-width="2"/></g>
  <!-- the dive point: ladder rails over the end of the dock, a ring buoy and the diver-down flag -->
  <g id="dive"><path d="M880 602h68v44h-68z" fill="#2f78b8" ${st} stroke-width="4"/><path d="M890 616h48M890 634h48" stroke="#cfd4dc" stroke-width="4"/><path d="M890 646v-102q0-24 24-24t24 24v102M922 600v-56q0-8 8-8" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
    <path d="M890 646v-102q0-24 24-24t24 24v102" fill="none" stroke="#cfd4dc" stroke-width="4" stroke-linecap="round"/>
    <path d="M1000 600V400" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M1000 404h-70v50h70z" fill="#e2473b" ${st} stroke-width="3"/><path d="M932 406l66 46" stroke="#fffaf0" stroke-width="10"/>
    <g transform="translate(974,548)"><circle r="24" fill="none" stroke="${O}" stroke-width="15"/><circle r="24" fill="none" stroke="#fffaf0" stroke-width="9"/><circle r="24" fill="none" stroke="#e2473b" stroke-width="9" stroke-dasharray="18.850 18.850"/></g></g>
  <g id="jumper" style="display:none"><g transform="scale(.9)">${AQUA.goldfish.art}</g></g>
  <g id="slot-biscuit"></g>`;

async function fishJump(game, root) {
  const j = root.querySelector('#jumper');
  if (j.style.display === '') return;
  j.style.display = '';
  sfx('splash');
  await tween(1100, (t) => j.setAttribute('transform', `translate(${560 + 160 * t},${480 - Math.sin(Math.PI * t) * 180}) rotate(${-50 + 100 * t})`), (t) => t);
  sfx('splash');
  j.style.display = 'none';
  quip(game, 'biscuit_jump_fish', 0.6);
}
const hasAllGear = () => Object.keys(GEAR).every((id) => game.state.wardrobe.owned.includes(id));
async function seaSupply(game) {
  const bell = game.root.querySelector('#bell');
  sfx('ding');
  if (bell) anim(bell, [0, 20, -16, 10, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 700, origin: '50% 0%' });
  if (!flag('rangBell')) { await game.say('biscuit_shop_bell'); setFlag('rangBell'); }
  const owned = game.state.wardrobe.owned;
  await openShop({
    title: 'SEA SUPPLY', color: '#ffd54a', keeper: CLEMENTINE,
    hello: flag('seenSeaSupply') ? 'clem_shop_how' : ['clem_shop_hi', 'clem_shop_how'],
    items: Object.entries(GEAR).map(([id, g]) => ({ id, art: g.art, price: g.price, line: g.line })),
    status: (id) => (owned.includes(id) ? 'clem_have_it' : null),
    async buy(id) {
      owned.push(id);
      setFlag(`got_${id}`);
      saveState(game.state);
      if (hasAllGear()) await game.say('clem_all_gear');
      else if (!flag('woreGear')) { setFlag('woreGear'); await game.say('biscuit_wear_gear'); }
    },
    lines: { sold: 'clem_sold', need: 'clem_need_more', have: 'clem_have_it' },
  });
  setFlag('seenSeaSupply');
}

const dock = {
  area: 'coast', ground: GROUND, scale: SCALE,
  art: dockArt,
  update(root) { showPile(root, 'dockCoins'); },
  exits: [
    { dir: 'left', to: 'beach' },
    { dir: 'down', to: 'reefGate', rect: [890, 390, 134, 220], walkX: 880, blocked: () => (hasAllGear() ? null : 'biscuit_need_gear') },
  ],
  hotspots: [
    { id: 'jump', rect: [470, 330, 300, 190], surprise: fishJump },
    coinSpot('dockCoins', [470, 540, 100, 66], 520, 580),
    { id: 'seasupply', rect: [94, 290, 360, 312], walkX: 340, do: seaSupply },
    { id: 'fishing', rect: [626, 420, 254, 190], walkX: 600, do: (game) => play(game, 'wordFishing', 'fishingDone') },
  ],
  next() {
    if (!flag('fishingDone')) return 'fishing';
    if (!flag('seenSeaSupply')) return 'seasupply';
    return null;
  },
};

// =====================================================================
//  Lighthouse: Captain Clementine and the foghorn
// =====================================================================
const lighthouseArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(150, 80)}${cloud(100, 0.8, 120, 30)}${gull(800, 120)}${gull(860, 160, 0.7)}
  ${sea(420, 560)}
  <path d="M-10 520q260-40 520-30t534 20v258H-10z" fill="#8fd16f" ${st} stroke-width="0"/>
  <path d="M-10 540q512-40 1044 0v228H-10z" fill="#b5e09a"/>
  <!-- the lighthouse -->
  ${lighthouse(500, 630, 480, flag('signalDone'))}
  <path d="M470 630v-86q30-30 60 0v86z" fill="#3f7fc4" ${st} stroke-width="5"/><circle cx="518" cy="590" r="5" fill="#ffd54a"/>
  <circle cx="500" cy="420" r="20" fill="#bfe6ff" ${st}/><circle cx="500" cy="270" r="16" fill="#bfe6ff" ${st}/>
  <!-- the path down to the Beach -->
  <path d="M60 800q-20-70 20-130" fill="none" stroke="#f1dfb8" stroke-width="90" stroke-linecap="round"/>
  <path d="M80 670q200-20 400-40" fill="none" stroke="#f1dfb8" stroke-width="40" stroke-linecap="round"/>
  <!-- the foghorn -->
  <g id="foghorn" transform="translate(860,630)">
    <rect x="-60" y="-26" width="120" height="26" rx="4" fill="#a9a39a" ${st}/>
    <rect x="-44" y="-74" width="70" height="50" rx="8" fill="#3f7fc4" ${st}/><circle cx="-24" cy="-50" r="9" fill="#fffaf0" ${st} stroke-width="3"/><path d="M-24-50l5-5" stroke="${O}" stroke-width="2.500" stroke-linecap="round"/>
    <rect x="-4" y="-102" width="16" height="30" rx="3" fill="#c98f2c" ${st} stroke-width="3"/>
    <g class="horn"><path d="M2-112h20q30-4 66-34v76q-36-30-66-34h-20z" fill="#e8b25a" ${st}/><path d="M22-112v18" stroke="${O}" stroke-width="3"/>
      <ellipse cx="88" cy="-108" rx="12" ry="38" fill="#c98f2c" ${st}/><ellipse cx="88" cy="-108" rx="5" ry="22" fill="#8a5a34"/></g></g>
  <g id="slot-clementine"></g>
  <g id="slot-biscuit"></g>
  ${tuft(300, 720, 0.4)}${tuft(980, 740, 1.2)}`;

async function foghorn(game, root) {
  const h = root.querySelector('#foghorn .horn');
  sfx('foghorn');
  anim(h, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 1500, origin: '0% 50%' });
  const rings = [0, 1, 2].map((i) => S(`<path d="M962 482q30 40 0 80" fill="none" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/>`, { 'pointer-events': 'none' }, root));
  rings.forEach((r, i) => tween(1200, (t) => { r.setAttribute('transform', `translate(${t * 60 + i * 20},0)`); r.style.opacity = 1 - t; }).then(() => r.remove()));
  const b = game.biscuit;
  if (b) { b.node.querySelectorAll('.p-ear').forEach((e) => flash(e, 'twitch', 350)); b.react('bounce'); }
  await wait(900);
  quip(game, 'biscuit_foghorn', 0.6);
}
async function visitClementine(game) {
  const c = game.actors.clementine;
  if (c) c.react('wave');
  if (!flag('talkedClementine')) {
    await game.say(['clem_hi_01', 'clem_hi_02', 'clem_hi_03']);
    setFlag('talkedClementine');
    return;
  }
  if (flag('signalDone') && !flag('clemThanked')) { setFlag('clemThanked'); await game.say('clem_thanks'); return; }
  await game.say('clem_again');
}

const lighthouseScene = {
  area: 'coast', ground: GROUND + 6, scale: SCALE,
  art: lighthouseArt,
  actors: [{ def: CLEMENTINE, x: 700, y: 650, scale: 0.72, slot: '#slot-clementine', dir: -1 }],
  exits: [
    { dir: 'down', to: 'beach', rect: [20, 640, 170, 110], walkX: 110 },
    { dir: 'up', to: 'lampRoom', rect: [456, 520, 90, 120], walkX: 500 },
  ],
  hotspots: [
    { id: 'foghorn', rect: [800, 480, 170, 160], surprise: foghorn },
    { id: 'clementine', rect: [620, 450, 160, 200], walkX: 590, do: visitClementine },
  ],
  next() {
    if (!flag('talkedClementine')) return 'clementine';
    if (!flag('signalDone')) return 'exit-lampRoom';
    if (!flag('clemThanked')) return 'clementine';
    return null;
  },
};

// =====================================================================
//  Lamp Room: the great lamp (Signal Light) and the telescope
// =====================================================================
const lampArt = () => `
  <rect width="1024" height="768" fill="#5fb4ee"/>
  <rect y="300" width="1024" height="150" fill="#3fa0d8"/><path d="M0 300h1024" stroke="#9fd8f6" stroke-width="6"/>
  ${cloud(110, 0.7, 120, 30)}${gull(300, 200)}
  ${[0, 205, 410, 615, 820, 1000].map((x) => `<rect x="${x}" y="0" width="24" height="470" fill="#5b6b7a" ${st}/>`).join('')}
  <rect y="450" width="1024" height="150" fill="#8497ab" ${st}/>
  <rect y="596" width="1024" height="172" fill="url(#planks)"/><path d="M0 596h1024" stroke="${O}" stroke-width="4"/>
  <!-- the great lamp: dim until the signals are sent, then it shines -->
  <g id="lamp">
    <rect x="440" y="470" width="144" height="130" rx="10" fill="#c98f2c" ${st}/><path d="M440 510h144" stroke="#a8713f" stroke-width="5"/>
    <circle class="lamp-on" cx="512" cy="360" r="200" fill="url(#glowGold)"/>
    <rect x="432" y="250" width="160" height="220" rx="30" fill="#d6ecf8" ${st} stroke-width="6"/>
    <rect class="lamp-on" x="432" y="250" width="160" height="220" rx="30" fill="#fff6c0" ${st} stroke-width="6"/>
    <path d="M432 310h160M432 410h160M512 250v220" stroke="${O}" stroke-width="3" opacity=".5"/>
    <circle cx="512" cy="360" r="42" fill="#f4f1e6" ${st}/><circle class="lamp-on" cx="512" cy="360" r="42" fill="#ffe9a0" ${st}/>
    <path d="M422 252q90-80 180 0z" fill="#e2473b" ${st} stroke-width="5"/>
  </g>
  <!-- the telescope at the window -->
  <g id="telescope"><path d="M840 600l30-90 30 90M870 510v90" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M840 600l30-90 30 90M870 510v90" fill="none" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/>
    <g transform="rotate(-24 870 500)"><rect x="800" y="482" width="150" height="34" rx="10" fill="#e8b25a" ${st}/><rect x="940" y="476" width="24" height="46" rx="6" fill="#c98f2c" ${st}/><rect x="784" y="488" width="20" height="22" rx="4" fill="#3a3f4b" ${st} stroke-width="3"/></g></g>
  <!-- the hatch and stairs back down -->
  <ellipse cx="110" cy="690" rx="96" ry="34" fill="#3a2412" ${st}/><path d="M40 690v-120M180 690v-120M40 600h140" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M40 690v-120M180 690v-120M40 600h140" stroke="#c98f5a" stroke-width="4" stroke-linecap="round"/>
  <path d="M70 690l10-16h60l10 16" fill="none" stroke="#8a5a34" stroke-width="6"/>
  <g id="slot-biscuit"></g>`;

async function telescope(game) {
  setFlag('sawTelescope');
  const v = S(`<rect width="1024" height="768" fill="#1d1530"/>
    <defs><clipPath id="scope"><circle cx="512" cy="384" r="300"/></clipPath></defs>
    <g clip-path="url(#scope)"><rect width="1024" height="768" fill="#9fd8f6"/>
      ${cloud(300, 1.4, 90, 20)}${cloud(520, 1.1, 120, 70)}
      ${[[380, 330, 1], [640, 260, 0.8], [600, 470, 0.6]].map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})"><g class="bob" style="animation-duration:${3 + s}s">
        <path d="M-110 0q110-30 220 0q-30 90-110 130q-80-40-110-130z" fill="#a9a39a" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-114 2q114-34 228 0q-10-26-40-30h-148q-30 4-40 30z" fill="#8fd16f" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M60 10q4 60-6 110" fill="none" stroke="#d6f1ff" stroke-width="8" stroke-linecap="round"/>
        <path d="M-60-24v-40M-60-60q-20-10-20-30q20 0 20 30q0-30 20-30q0 20-20 30" fill="#4f9d52" stroke="${O}" stroke-width="3"/></g></g>`).join('')}
      <g transform="translate(640,260) scale(.8)"><g class="bob" style="animation-duration:3.8s"><rect x="10" y="-80" width="60" height="56" fill="#fff3d6" stroke="${O}" stroke-width="4"/><path d="M0-80l40-30 40 30z" fill="#9b7be0" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-40-24v-90M-52-24l12-20 12 20" fill="none" stroke="${O}" stroke-width="4"/></g></g>
    </g>
    <circle cx="512" cy="384" r="300" fill="none" stroke="#3a3f4b" stroke-width="30"/><circle cx="512" cy="384" r="316" fill="none" stroke="${O}" stroke-width="5"/>`, { class: 'hot' }, stage.fx);
  sfx('whoosh');
  await anim(v, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
  const tapped = new Promise((res) => setTimeout(() => v.addEventListener('pointerdown', (e) => { e.preventDefault(); stopSpeech(); res(); }), 600));
  const said = game.say(['biscuit_telescope_01', 'biscuit_telescope_02']);
  await Promise.race([tapped, said.then(() => wait(1200))]);
  sfx('pop');
  await anim(v, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
  v.remove();
}

const lampRoom = {
  area: 'coast', ground: GROUND + 10, scale: SCALE,
  art: lampArt,
  update(root) { root.querySelectorAll('.lamp-on').forEach((n) => { n.style.display = flag('signalDone') ? '' : 'none'; }); },
  exits: [{ dir: 'down', to: 'lighthouse', rect: [20, 560, 190, 190], walkX: 230 }],
  hotspots: [
    { id: 'lamp', rect: [420, 240, 184, 360], walkX: 380, do: async (game) => { await play(game, 'signalLight', 'signalDone'); refreshScene(); } },
    { id: 'telescope', rect: [780, 440, 200, 170], walkX: 760, do: telescope },
  ],
  next() { return flag('signalDone') ? (flag('sawTelescope') ? null : 'telescope') : 'lamp'; },
  async onEnter(game) {
    if (flag('lampRoomArrived')) return;
    setFlag('lampRoomArrived');
    await wait(300);
    await game.say('biscuit_lamp_room');
  },
};

export default { coastPath, beach, dock, lighthouse: lighthouseScene, lampRoom };

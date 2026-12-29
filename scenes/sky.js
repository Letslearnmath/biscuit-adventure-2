// The Sky Islands: three floating islands above the clouds, reached in Ollie's balloon.
//
//   Hilltop (Maple Hollow) ──balloon── Balloon Landing ──right── Cloud Bridges ──right── Sky Workshop
//                                      (Ollie,                    (Nimbus: Cloud Map,      (Professor Quill: the Rocket
//                                       Sandbag Balance)           Shape Builder)           Engine, the launch pad)
//
// Ollie flies the balloon once Biscuit gives him back his compass (scenes/hollow.js, Hilltop).
// The launch pad has five slots. Each rocket part dropped on it snaps into place with a
// celebration: Nose Cone (fairies), Fuel Tank (Hattie), Rocket Fins (Witch Hut clearing),
// Rocket Engine (bought here, 150 coins) and the Porthole Window (Mermaid Palace, later).
// When all five are on, the way up to the Moon opens (the Moon is a later phase).
import { S, el, anim, tween, wait, rand, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { gotoScene } from '../engine/scenes.js';
import { flag, setFlag } from '../engine/quests.js';
import { addItem, hasItem, removeItem } from '../engine/inventory.js';
import { pay } from '../engine/wallet.js';
import { saveState } from '../engine/save.js';
import { ITEMS } from '../data/items.js';
import { OLLIE } from '../characters/ollie.js';
import { NIMBUS, QUILL } from '../characters/sky.js';
import { ZIBBY } from '../characters/zibby.js';
import { L, Nm } from '../engine/dialogue.js';
import { openShop } from './shop.js';
import { O, st, coinPile, balloonEnvelope, sign } from './parts.js';

const quip = (game, id, chance = 0.5) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const GROUND = 640, SCALE = 0.78;
const owned = (id) => hasItem(id) || game.state.chest.includes(id);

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

// ---- shared scenery ----
/** A fluffy cloud made of circles, centred on (x, y). */
const puff = (x, y, s = 1, fill = '#ffffff') => `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-110 30q-30-4-24-34q6-26 38-24q8-34 46-30q22-30 60-8q36-10 50 22q34 4 30 40q-2 30-34 34z" fill="${fill}" stroke="#d6e4f5" stroke-width="5"/></g>`;
/** The sea of clouds far below every island. */
const cloudSea = () => `<path d="M0 560q80-30 170-10t180-6 170 8 170-10 170 6 164-4v226H0z" fill="#fff" opacity=".85"/>
  <path d="M0 610q100-24 220-6t240-4 240 6 324-8v172H0z" fill="#eef5ff"/>`;
/** The grassy top of a floating island from x0 to x1 (Biscuit walks along y = GROUND). */
const islandTop = (x0, x1, rock = '#b49a7a') => {
  const w = x1 - x0;
  return `<path d="M${x0} ${GROUND - 4}q${w * 0.1} 14 ${w * 0.3} 120q${w * 0.2} 90 ${w * 0.4} 10q${w * 0.2}-40 ${w * 0.3}-130z" fill="${rock}" ${st} stroke-width="5"/>
    <path d="M${x0 + w * 0.2} ${GROUND + 50}l20 30M${x0 + w * 0.55} ${GROUND + 70}l-16 34M${x0 + w * 0.75} ${GROUND + 30}l14 24" stroke="#8f7656" stroke-width="5" stroke-linecap="round"/>
    <path d="M${x0 - 10} ${GROUND - 20}q${w / 2}-26 ${w + 20} 0v28q${-w / 2} 14 ${-w - 20} 0z" fill="#8fd16f" ${st} stroke-width="5"/>`;
};
const sun = (x, y) => `<g class="pulse" style="transform-origin:${x}px ${y}px;animation-duration:3s"><circle cx="${x}" cy="${y}" r="70" fill="url(#glowGold)"/><circle cx="${x}" cy="${y}" r="38" fill="#ffd54a" stroke="#f6a52c" stroke-width="4"/></g>`;
/** Ollie's balloon with its basket on the ground at (x, GROUND). */
const balloon = (x, id = 'balloon') => `<g id="${id}">
  <path d="M${x + 40} ${GROUND - 30}q30 10 40 26" fill="none" stroke="#c9a15a" stroke-width="5"/><path d="M${x + 74} ${GROUND + 4}l12-16 10 20z" fill="#8a5a34" ${st} stroke-width="3"/>
  <g class="bob" style="animation-duration:3.4s">
  <path d="M${x - 60} ${GROUND - 246}l40 170M${x + 60} ${GROUND - 246}l-40 170" stroke="${O}" stroke-width="4"/>
  <g transform="translate(${x},${GROUND - 346})">${balloonEnvelope(120)}</g>
  <rect x="${x - 40}" y="${GROUND - 78}" width="80" height="58" rx="8" fill="#a8713f" ${st} stroke-width="5"/>
  <path d="M${x - 40} ${GROUND - 58}h80M${x - 40} ${GROUND - 38}h80M${x - 20} ${GROUND - 78}v58M${x} ${GROUND - 78}v58M${x + 20} ${GROUND - 78}v58" stroke="${O}" stroke-width="2.500"/>
  </g></g>`;

/** Fly the balloon: Biscuit climbs in, the balloon rises off the top (or sinks off the bottom). */
export async function balloonRide(game, to, dir) {
  const b = game.biscuit, bal = game.root.querySelector('#balloon');
  if (b) { b.node.style.display = 'none'; if (b.rolly) b.rolly.style.display = 'none'; }
  sfx('whoosh');
  const dy = dir === 'up' ? -900 : 900;
  if (bal) await tween(1500, (t) => bal.setAttribute('transform', `translate(0,${dy * t * t})`), (t) => t);
  await gotoScene(to, game.state.scene, dir);
}

// =====================================================================
//  Balloon Landing
// =====================================================================
const landingArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(880, 110)}
  ${puff(180, 160, 0.7)}${puff(620, 110, 0.5)}
  ${cloudSea()}
  ${islandTop(-20, 1044)}
  <!-- a windsock on a pole -->
  <g id="windsock"><rect x="452" y="${GROUND - 210}" width="10" height="190" fill="#cfd4dc" ${st} stroke-width="3"/>
    <g id="sock" style="transform-origin:462px ${GROUND - 200}px"><path d="M462 ${GROUND - 214}l90 12v28l-90 10z" fill="#e2473b" ${st} stroke-width="3"/><path d="M492 ${GROUND - 210}v30M522 ${GROUND - 206}v24" stroke="#fffaf0" stroke-width="8"/></g></g>
  ${balloon(170)}
  <!-- Ollie's balance scale (Sandbag Balance) -->
  <g id="scale">
    <path d="M760 ${GROUND - 20}l40-150 40 150z" fill="#c98f5a" ${st}/>
    <path d="M690 ${GROUND - 170}h220" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M690 ${GROUND - 170}h220" stroke="#e8b25a" stroke-width="7" stroke-linecap="round"/>
    <circle cx="800" cy="${GROUND - 170}" r="9" fill="#ffd54a" ${st} stroke-width="3"/>
    ${[700, 900].map((x) => `<path d="M${x} ${GROUND - 170}l-34 60M${x} ${GROUND - 170}l34 60" stroke="${O}" stroke-width="2.500"/><path d="M${x - 44} ${GROUND - 110}h88q-6 18-44 18t-44-18z" fill="#c98f5a" ${st} stroke-width="3"/>`).join('')}
    <path d="M684 ${GROUND - 110}q4-22 16-24h4q12 2 16 24z" fill="#d9b77a" ${st} stroke-width="3"/>
    <path d="M886 ${GROUND - 110}q4-22 14-24h4q10 2 14 24z" fill="#d9b77a" ${st} stroke-width="3"/>
  </g>
  <!-- a stack of sandbags -->
  ${[[600, 0], [640, 0], [620, -30]].map(([x, dy]) => `<path d="M${x - 22} ${GROUND - 14 + dy}q-2-30 16-36h12q18 6 16 36z" fill="#d9b77a" ${st} stroke-width="3"/>`).join('')}
  ${coinPile(880, GROUND - 10, 'landingCoins')}
  <g id="coinPuff">${puff(884, GROUND - 26, 0.5)}</g>
  <g id="slot-ollie"></g>
  <g id="slot-biscuit"></g>`;

async function sockSpin(game, root) {
  sfx('whoosh');
  await anim(root.querySelector('#sock'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-30deg)' }, { transform: 'rotate(20deg)' }, { transform: 'rotate(0)' }], { duration: 1400 });
  quip(game, 'biscuit_windsock', 0.6);
}
async function puffAway(game, root) {
  const p = root.querySelector('#coinPuff');
  sfx('whoosh');
  await anim(p, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(-40px,-120px)', opacity: 0 }], { duration: 900, fill: 'forwards' });
}

async function talkOllieSky(game) {
  const o = game.actors.ollie;
  if (o) o.react('wave');
  if (!flag('skyOllieHi')) { setFlag('skyOllieHi'); await game.say(['ollie_sky_01', 'ollie_sky_02']); return; }
  await game.say(Math.random() < 0.5 ? 'ollie_sky_again' : 'ollie_sky_scale');
}

const balloonLanding = {
  area: 'sky', ground: GROUND, scale: SCALE,
  entries: { default: [300, 1], hilltop: [300, 1], cloudBridges: [880, -1] },
  art: landingArt,
  actors: [{ def: OLLIE, x: 560, y: GROUND, scale: 0.6, slot: '#slot-ollie', dir: 1 }],
  update(root) {
    showPile(root, 'landingCoins');
    if (flag('coins_landingCoins')) root.querySelector('#coinPuff').style.display = 'none';
  },
  exits: [
    { dir: 'down', to: 'hilltop', rect: [90, 260, 160, 380], walkX: 240, go: (g) => balloonRide(g, 'hilltop', 'down') },
    { dir: 'right', to: 'cloudBridges' },
  ],
  hotspots: [
    { id: 'windsock', rect: [440, 410, 130, 220], surprise: sockSpin },
    { id: 'ollie', rect: [510, 470, 100, 170], walkX: 640, do: talkOllieSky },
    { id: 'scale', rect: [670, 450, 260, 190], walkX: 660, async do(game) { if (game.actors.ollie) game.actors.ollie.react('wave'); await game.puzzle('sandbagBalance'); } },
    { ...coinSpot('landingCoins', [820, 560, 130, 90], 880, 620), async do(game) {
      await puffAway(game, game.root);
      await coinSpot('landingCoins', [], 880, 620).do(game);
    } },
  ],
  next() { return flag('skyOllieHi') ? null : 'ollie'; },
  async onEnter(game, from) {
    if (from !== 'hilltop') return;
    if (game.biscuit) game.biscuit.react('bounce');
    if (!flag('skyArrived')) { setFlag('skyArrived'); await game.say('biscuit_sky_arrive'); }
  },
};

// =====================================================================
//  Cloud Bridges
// =====================================================================
const bridgesArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  <!-- a rainbow over the bridge -->
  <g id="rainbow" opacity=".85">${['#e2473b', '#ffa04a', '#ffd54a', '#62b865', '#5bb6f0', '#9a6ad0'].map((c, i) => `<path d="M${180 + i * 14} ${GROUND - 40}A${332 - i * 14} ${300 - i * 14} 0 0 1 ${844 - i * 14} ${GROUND - 40}" fill="none" stroke="${c}" stroke-width="15"/>`).join('')}</g>
  ${puff(150, 150, 0.6)}${puff(860, 120, 0.55)}
  ${cloudSea()}
  ${islandTop(-20, 400)}
  ${islandTop(620, 1044)}
  <!-- the rope bridge between the islands, level with the grass -->
  <path d="M380 ${GROUND - 70}q130 40 260 0" fill="none" stroke="${O}" stroke-width="5"/>
  <path d="M380 ${GROUND - 8}q130 22 260 0" fill="none" stroke="${O}" stroke-width="5"/>
  ${Array.from({ length: 12 }, (_, i) => { const x = 388 + i * 21, y = GROUND - 6 + Math.sin((i / 11) * Math.PI) * 10; return `<rect x="${x - 8}" y="${y - 6}" width="17" height="14" rx="3" fill="#c98f5a" ${st} stroke-width="2.500"/><path d="M${x} ${y - 6}l0 ${-50 - Math.sin((i / 11) * Math.PI) * 6}" stroke="${O}" stroke-width="2"/>`; }).join('')}
  <rect x="368" y="${GROUND - 92}" width="16" height="92" rx="5" fill="#8a5a34" ${st} stroke-width="3"/><rect x="636" y="${GROUND - 92}" width="16" height="92" rx="5" fill="#8a5a34" ${st} stroke-width="3"/>
  <!-- Cloud Map: the map board on its post -->
  <g id="mapboard">
    <rect x="186" y="${GROUND - 150}" width="14" height="150" fill="#8a5a34" ${st} stroke-width="3"/>
    <rect x="110" y="${GROUND - 290}" width="166" height="140" rx="14" fill="#fffaf0" ${st} stroke-width="5"/>
    ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<path d="M${136 + c * 50} ${GROUND - 250 + r * 40}q8-12 18-6q10-8 18 4q6 6 0 10h-36q-6-4 0-8z" fill="#fff" stroke="#9fb6d4" stroke-width="2.500"/>`).join('')).join('')}
    <path d="M146 ${GROUND - 236}l50 0 0 80" fill="none" stroke="#e2473b" stroke-width="5" stroke-dasharray="8 8"/>
  </g>
  <!-- Shape Builder: the kite-making table -->
  <g id="kitetable">
    <rect x="688" y="${GROUND - 92}" width="190" height="18" rx="6" fill="#c98f5a" ${st} stroke-width="4"/>
    <path d="M704 ${GROUND - 74}v56M862 ${GROUND - 74}v56" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M704 ${GROUND - 74}v56M862 ${GROUND - 74}v56" stroke="#a8713f" stroke-width="4" stroke-linecap="round"/>
    <path d="M714 ${GROUND - 92}l22-34 22 34z" fill="#ff9ec4" ${st} stroke-width="3"/><rect x="770" y="${GROUND - 124}" width="32" height="32" fill="#7fc8ff" ${st} stroke-width="3"/><circle cx="836" cy="${GROUND - 110}" r="18" fill="#ffd54a" ${st} stroke-width="3"/>
    <g id="kite2" transform="translate(800,${GROUND - 260})"><path d="M0-50l36 50-36 56-36-56z" fill="#9be38a" ${st} stroke-width="3"/><path d="M0-50v106M-36 0h72" stroke="${O}" stroke-width="2"/><path d="M0 56q-10 40 20 70q-30 20-10 54" fill="none" stroke="${O}" stroke-width="2.500"/></g>
  </g>
  ${coinPile(318, GROUND - 8, 'bridgeCoins')}
  <g id="bird" transform="translate(318,${GROUND - 16})"><path d="M-26 0q-4-26 22-30q24-2 30 18q12-4 18 4q-8 4-14 4q-6 22-32 20q-18-2-24-16z" fill="#5bb6f0" ${st} stroke-width="3"/><circle cx="16" cy="-16" r="3" fill="${O}"/><path d="M-8-12q10-12 22-4" fill="none" stroke="${O}" stroke-width="2.500"/></g>
  <g id="slot-nimbus"></g>
  <g id="slot-biscuit"></g>`;

async function rainbowShine(game, root) {
  sfx('sparkle');
  await anim(root.querySelector('#rainbow'), [{ opacity: 0.85 }, { opacity: 0.3 }, { opacity: 1 }, { opacity: 0.85 }], { duration: 1400 });
  sparkles(stage.fx, 512, 340, 14, 260);
  quip(game, 'biscuit_rainbow', 0.6);
}
async function kiteFly(game, root) {
  sfx('whoosh');
  await anim(root.querySelector('#kite2'), [{ transform: `translate(800px,${GROUND - 260}px) rotate(0)` }, { transform: `translate(760px,${GROUND - 330}px) rotate(-14deg)` }, { transform: `translate(830px,${GROUND - 300}px) rotate(12deg)` }, { transform: `translate(800px,${GROUND - 260}px) rotate(0)` }], { duration: 2000 });
}
async function birdHop(game, root) {
  const b = root.querySelector('#bird');
  if (!b || b.style.display === 'none') return;
  sfx('tweet');
  await anim(b, [{ transform: `translate(318px,${GROUND - 16}px)` }, { transform: `translate(380px,${GROUND - 200}px)` }, { transform: `translate(520px,${GROUND - 420}px)` }], { duration: 900, fill: 'forwards' });
  b.style.display = 'none';
}

async function talkNimbus(game) {
  const n = game.actors.nimbus;
  sfx('baa');
  if (n) n.react('bounce');
  if (!flag('metNimbus')) { setFlag('metNimbus'); await game.say(['nimbus_hi_01', 'nimbus_hi_02']); return; }
  await game.say(Math.random() < 0.5 ? 'nimbus_again' : 'nimbus_fact');
}

const cloudBridges = {
  area: 'sky', ground: GROUND, scale: SCALE,
  entries: { default: [140, 1], balloonLanding: [140, 1], skyWorkshop: [880, -1] },
  art: bridgesArt,
  actors: [{ def: NIMBUS, x: 930, y: GROUND - 4, scale: 0.78, slot: '#slot-nimbus', dir: 1 }],
  update(root) {
    showPile(root, 'bridgeCoins');
    if (flag('coins_bridgeCoins')) root.querySelector('#bird').style.display = 'none';
  },
  exits: [
    { dir: 'left', to: 'balloonLanding' },
    { dir: 'right', to: 'skyWorkshop' },
  ],
  hotspots: [
    { id: 'rainbow', rect: [260, 300, 500, 90], surprise: rainbowShine },
    { id: 'kite', rect: [756, 340, 90, 130], surprise: kiteFly },
    { id: 'nimbus', rect: [850, 480, 150, 160], walkX: 820, do: talkNimbus },
    { id: 'mapboard', rect: [100, 340, 190, 300], walkX: 290, async do(game) { if (game.actors.nimbus) game.actors.nimbus.react('wave'); await game.puzzle('cloudMap'); } },
    { id: 'kitetable', rect: [680, 500, 210, 130], walkX: 640, async do(game) { if (game.actors.nimbus) game.actors.nimbus.react('wave'); await game.puzzle('shapeBuilder'); } },
    { ...coinSpot('bridgeCoins', [280, 570, 80, 70], 318, 610), async do(game) {
      await birdHop(game, game.root);
      await coinSpot('bridgeCoins', [], 318, 610).do(game);
    } },
  ],
  next() { return flag('metNimbus') ? null : 'nimbus'; },
};

// =====================================================================
//  Sky Workshop and the launch pad
// =====================================================================
// The rocket stands on the pad at PAD; each part has a slot (drawn faint until it is attached).
const PAD = { x: 760, y: GROUND - 30 };
export const ROCKET_PARTS = ['noseCone', 'porthole', 'fuelTank', 'rocketEngine', 'rocketFins'];
const rocketOn = (part) => flag(`rocket_${part}`);
const PART_ART = {
  noseCone: `<path d="M-46-300q46-90 92 0z" fill="#e2473b" ${st} stroke-width="5"/><path d="M-10-372q10 30 8 70" stroke="#fffaf0" stroke-width="8" fill="none" opacity=".7"/>`,
  porthole: `<circle cx="0" cy="-250" r="26" fill="#bfe6ff" ${st} stroke-width="5"/><circle cx="0" cy="-250" r="32" fill="none" stroke="#cfd4dc" stroke-width="6"/><path d="M-12-262q8-8 18-6" stroke="#fff" stroke-width="5" fill="none"/>`,
  fuelTank: `<rect x="-46" y="-206" width="92" height="96" rx="8" fill="#cfd4dc" ${st} stroke-width="5"/><path d="M-46-176h92M-46-142h92" stroke="#9aa1ad" stroke-width="5"/><path d="M-8-172h16l-10 14h12l-20 20 6-14h-10z" fill="#ffd54a" ${st} stroke-width="2.500"/>`,
  rocketEngine: `<path d="M-36-110h72l12 50h-96z" fill="#5a6478" ${st} stroke-width="5"/><path d="M-36-92h72M-40-76h80" stroke="#9aa1ad" stroke-width="4"/>`,
  rocketFins: `<path d="M-46-160l-40 70 40 10zM46-160l40 70-40 10z" fill="#e2473b" ${st} stroke-width="5"/>`,
};
/** The rocket's flame, drawn under the engine (shown during take-off and landing). */
export const FLAME = `<g class="flicker"><path d="M-30-62q30 120 60 0z" fill="#ff9d3a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M-16-62q16 70 32 0z" fill="#ffe27a"/></g>`;
/** The finished rocket, bottom of the engine at y -60 (as on the launch pad). */
export const rocketArt = () => `<g class="rocket-flame" style="display:none">${FLAME}</g>
  <path d="M-46-300q46-90 92 0v240h-92z" fill="#fffaf0" ${st} stroke-width="5"/>${ROCKET_PARTS.map((p) => PART_ART[p]).join('')}`;

/**
 * Fly a rocket group (`node`, translated to x,y) up off the top of the screen, then go to `to`.
 * The flame shows, the ground shakes, and Biscuit (and Rolly) ride inside.
 */
export async function rocketUp(game, node, x, y, to) {
  const b = game.biscuit;
  if (b) { b.node.style.display = 'none'; if (b.rolly) b.rolly.style.display = 'none'; }
  const f = node.querySelector('#rocketFlame, .rocket-flame');
  if (f) f.style.display = '';
  sfx('rattle');
  await tween(700, (t) => node.setAttribute('transform', `translate(${x + Math.sin(t * 60) * 3},${y})`), (t) => t);
  sfx('whoosh');
  await tween(1500, (t) => node.setAttribute('transform', `translate(${x},${y - 1100 * t * t})`), (t) => t);
  await gotoScene(to, game.state.scene, 'up');
}
/** Bring a rocket group down from the sky onto (x,y); Biscuit hops out when it lands. */
export async function rocketDown(game, node, x, y) {
  const b = game.biscuit;
  if (b) { b.node.style.display = 'none'; if (b.rolly) b.rolly.style.display = 'none'; }
  const f = node.querySelector('#rocketFlame, .rocket-flame');
  if (f) f.style.display = '';
  sfx('whoosh');
  await tween(1500, (t) => node.setAttribute('transform', `translate(${x},${y - 900 * (1 - t) * (1 - t)})`), (t) => 1 - (1 - t) * (1 - t));
  if (f) f.style.display = 'none';
  sfx('thud');
  sparkles(stage.fx, x, y - 70, 10, 120);
  await wait(250);
  if (b) { b.node.style.display = ''; if (b.rolly) b.rolly.style.display = ''; b.react('bounce'); }
}

const workshopArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${puff(520, 120, 0.55)}${puff(900, 170, 0.5)}
  ${cloudSea()}
  ${islandTop(-20, 1044)}
  <!-- Professor Quill's workshop: a round-roofed shed with a weather vane and a big window -->
  <g id="shed">
    <rect x="40" y="${GROUND - 300}" width="300" height="290" fill="#e8d3a8" ${st} stroke-width="5"/>
    <path d="M24 ${GROUND - 296}q166-150 332 0z" fill="#3f8fd6" ${st} stroke-width="5"/>
    <path d="M190 ${GROUND - 372}v-88" stroke="${O}" stroke-width="5"/><path d="M162 ${GROUND - 456}h56l-10 10 10 10h-56z" fill="#ffd54a" ${st} stroke-width="3"/>
    <rect x="70" y="${GROUND - 240}" width="120" height="100" rx="10" fill="#bfe6ff" ${st} stroke-width="5"/><path d="M130 ${GROUND - 240}v100M70 ${GROUND - 190}h120" stroke="${O}" stroke-width="4"/>
    <g id="gears"><g class="spin" style="transform-origin:110px ${GROUND - 208}px;animation-duration:6s"><circle cx="110" cy="${GROUND - 208}" r="18" fill="#cfd4dc" ${st} stroke-width="3"/><path d="M110 ${GROUND - 232}v48M86 ${GROUND - 208}h48" stroke="#9aa1ad" stroke-width="7"/></g></g>
    <rect x="220" y="${GROUND - 190}" width="90" height="180" rx="8" fill="#a8713f" ${st} stroke-width="5"/><circle cx="296" cy="${GROUND - 100}" r="6" fill="#ffd54a" ${st} stroke-width="2.500"/>
    ${sign(190, GROUND - 270, 210, 'SKY WORKSHOP', '#ffd54a', 22)}
  </g>
  <!-- the engine for sale, on a crate -->
  <g id="engineCrate">
    <rect x="384" y="${GROUND - 70}" width="110" height="60" rx="6" fill="#c98f5a" ${st} stroke-width="4"/><path d="M384 ${GROUND - 40}h110M410 ${GROUND - 70}v60M468 ${GROUND - 70}v60" stroke="#a8713f" stroke-width="4"/>
    <g id="engineForSale"><g transform="translate(406,${GROUND - 128}) scale(.66)">${ITEMS.rocketEngine.art}</g>
      <path d="M414 ${GROUND - 50}h50l12 14-12 14h-50z" fill="#ffd54a" ${st} stroke-width="3"/><text x="438" y="${GROUND - 28}" text-anchor="middle" font-size="18" fill="${O}">150</text></g>
  </g>
  <!-- the launch pad -->
  <g id="pad">
    <path d="M${PAD.x - 130} ${PAD.y + 20}h260l-20-30h-220z" fill="#9aa1ad" ${st} stroke-width="5"/>
    <path d="M${PAD.x - 120} ${PAD.y - 10}v-360M${PAD.x + 120} ${PAD.y - 10}v-360" stroke="${O}" stroke-width="10"/><path d="M${PAD.x - 120} ${PAD.y - 10}v-360M${PAD.x + 120} ${PAD.y - 10}v-360" stroke="#e8b25a" stroke-width="5"/>
    <path d="M${PAD.x - 120} ${PAD.y - 30}${[0, 1, 2, 3, 4, 5].map((k) => `l${k % 2 ? -240 : 240} -56`).join('')}" fill="none" stroke="#e8b25a" stroke-width="4" stroke-linejoin="round" opacity=".7"/>
    <g id="rocket" transform="translate(${PAD.x},${PAD.y + 50})">
      <g id="rocketFlame" style="display:none">${FLAME}</g>
      <!-- the empty slots: a dashed rocket outline -->
      <path d="M-46-300q46-90 92 0v240h-92z" fill="#fff" fill-opacity=".45" stroke="${O}" stroke-width="4" stroke-dasharray="12 10"/>
      ${ROCKET_PARTS.map((p) => `<g id="part-${p}" class="rpart">${PART_ART[p]}</g>`).join('')}
    </g>
  </g>
  <g id="slot-quill"></g>
  <g id="slot-biscuit"></g>`;

function showParts(root) {
  for (const p of ROCKET_PARTS) {
    const g = root.querySelector(`#part-${p}`);
    if (g) { g.style.opacity = rocketOn(p) ? 1 : 0; }
  }
  const crate = root.querySelector('#engineForSale');
  if (crate) crate.style.display = owned('rocketEngine') || rocketOn('rocketEngine') ? 'none' : '';
}
const partsOn = () => ROCKET_PARTS.filter(rocketOn).length;

async function attachPart(game, part) {
  removeItem(part);
  setFlag(`rocket_${part}`);
  saveState(game.state);
  const g = game.root.querySelector(`#part-${part}`);
  sfx('click');
  if (g) await anim(g, [{ opacity: 0, transform: 'translateY(-60px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 600, fill: 'forwards' });
  sfx('tada');
  sparkles(stage.fx, PAD.x, PAD.y - 200, 16, 160);
  if (game.actors.quill) game.actors.quill.react('dance');
  if (game.biscuit) game.biscuit.react('dance');
  const n = partsOn();
  await game.say(n === 5 ? 'quill_rocket_done' : `quill_parts_${n}`);
}
const padAccepts = Object.fromEntries(ROCKET_PARTS.map((p) => [p, (game) => attachPart(game, p)]));

async function talkQuill(game) {
  const q = game.actors.quill;
  if (q) q.react('wave');
  if (!flag('metQuill')) { setFlag('metQuill'); await game.say(['quill_hi_01', 'quill_hi_02', 'quill_hi_03']); return; }
  const carrying = ROCKET_PARTS.filter((p) => hasItem(p));
  if (carrying.length) { await game.say('quill_drop_part'); return; }
  if (partsOn() === 5) { await game.say('quill_rocket_done'); return; }
  await game.say(partsOn() ? `quill_parts_${partsOn()}` : 'quill_need_parts');
}
async function engineShop(game) {
  const q = game.actors.quill;
  if (q) q.react('wave');
  await openShop({
    title: 'SKY WORKSHOP', color: '#7fc8ff', keeper: QUILL, hello: 'quill_shop',
    items: [{ id: 'rocketEngine', art: ITEMS.rocketEngine.art, price: 150, line: 'quill_engine' }],
    status: (id) => (owned(id) || rocketOn(id) ? 'quill_have_it' : null),
    async buy(id, at) { await addItem(id, at); },
    lines: { sold: 'quill_sold', need: 'quill_need_more', have: 'quill_have_it' },
  });
  showParts(game.root);
}
async function launchUp(game) {
  const q = game.actors.quill;
  if (partsOn() < 5) { if (q) q.react('tilt'); await game.say('quill_not_ready'); return; }
  const b = game.biscuit;
  if (!flag('moonLaunched')) {
    // the first trip: Quill's space helmet, and Zibby pops out of Rolly to come along
    if (q) q.react('wave');
    await game.say(['quill_launch_01', 'quill_launch_02']);
    const w = game.state.wardrobe;
    if (!w.owned.includes('bubbleHelmet')) w.owned.push('bubbleHelmet');
    setFlag('moonLaunched');
    saveState(game.state);
    sfx('tada');
    sparkles(stage.fx, b ? b.x : 512, GROUND - 160, 14, 110);
    if (b) b.react('dance');
    await game.say(['biscuit_helmet', 'quill_helmet_how']);
    const z = game.makeActor(ZIBBY, game.root.querySelector('#slot-biscuit'), b ? b.x - 70 : 600, GROUND - 10, 0.55);
    sfx('blip'); setTimeout(() => sfx('blip'), 160);
    await tween(500, (t) => z.setPos((b ? b.x - 70 : 600) + 30 * t, GROUND - 10 - Math.sin(t * Math.PI) * 90, 0.55), (t) => t);
    z.react('dance');
    await game.say(['zibby_moon_come', 'biscuit_moon_go']);
    z.node.style.display = 'none';
  } else await game.say('quill_launch_again');
  if (q) q.react('wave');
  await game.say({ who: 'biscuit', segs: [L('biscuit_countdown'), Nm(5, '!'), Nm(4, '!'), Nm(3, '!'), Nm(2, '!'), Nm(1, '!'), L('biscuit_blastoff')] });
  await rocketUp(game, game.root.querySelector('#rocket'), PAD.x, PAD.y + 50, 'landingCrater');
}
async function gearsSpin(game) { sfx('rattle'); quip(game, 'biscuit_gears', 0.6); }

const skyWorkshop = {
  area: 'sky', ground: GROUND, scale: SCALE,
  entries: { default: [150, 1], cloudBridges: [80, 1], landingCrater: [PAD.x, 1] },
  art: workshopArt,
  actors: [{ def: QUILL, x: 618, y: GROUND, scale: 0.62, slot: '#slot-quill', dir: -1 }],
  update(root) { showParts(root); },
  exits: [
    { dir: 'left', to: 'cloudBridges' },
    { dir: 'up', to: 'landingCrater', rect: [PAD.x - 60, 120, 120, 120], walkX: PAD.x, go: launchUp },
  ],
  hotspots: [
    { id: 'gears', rect: [70, 400, 120, 100], surprise: gearsSpin },
    { id: 'quill', rect: [560, 450, 120, 190], walkX: 520, do: talkQuill },
    { id: 'engine', rect: [384, 480, 180, 150], walkX: 360, when: () => !owned('rocketEngine') && !rocketOn('rocketEngine'), do: engineShop },
    { id: 'pad', rect: [PAD.x - 130, 200, 260, 420], walkX: PAD.x - 170, accepts: padAccepts,
      async do(game) { await game.say(partsOn() === 5 ? 'quill_rocket_done' : 'biscuit_pad'); } },
  ],
  next() {
    if (!flag('metQuill')) return 'quill';
    if (ROCKET_PARTS.some((p) => hasItem(p))) return 'pad';
    return null;
  },
  async onEnter(game, from) {
    if (from === 'landingCrater') { await rocketDown(game, game.root.querySelector('#rocket'), PAD.x, PAD.y + 50); await game.say('biscuit_back_sky'); return; }
    if (!flag('seenWorkshop')) { setFlag('seenWorkshop'); await wait(200); await game.say('biscuit_workshop_arrive'); }
  },
};

export default { balloonLanding, cloudBridges, skyWorkshop };

// The Fairy Garden: three tiny-size screens under the old oak in Biscuit's garden.
//
//   Biscuit's Garden ── (Shrinking Potion at the knothole) ──┐
//                                                             │ down
//   Root Tunnel ──right── Mushroom Village ──right── Dewdrop Pond
//   (up: back to the garden,   (Queen Thistle, the Nose Cone    (Fennimore,
//    full size again)           slide, Ladybug Doubles)          Bluebell Word Families)
//
// Everything is drawn at fairy size: grass blades as tall as trees, clover leaves like umbrellas,
// mushroom houses, dewdrops as big as beach balls. Queen Thistle gives the Nose Cone once 5
// flowers bloom in Biscuit's garden (data/seeds.js bloomCount).
import { S, anim, tween, wait, rand, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { flag, setFlag } from '../engine/quests.js';
import { addItem, hasItem } from '../engine/inventory.js';
import { pay } from '../engine/wallet.js';
import { THISTLE, fairyArt, FAIRY_COLORS } from '../characters/fairy.js';
import { FENNIMORE } from '../characters/fennimore.js';
import { bloomCount } from '../data/seeds.js';
import { O, st, coinPile } from './parts.js';

const quip = (game, id, chance = 0.5) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const GROUND = 650, SCALE = 0.78;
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

// ---- giant-size scenery, shared ----
/** A grass blade as tall as a tree, from (x, y) up by h, leaning by `lean`. */
const blade = (x, y, h, lean = 30, c = '#62b865', w = 34) => {
  const x0 = x - w / 2, tx = x + lean, ty = y - h;
  return `<path d="M${x0} ${y}Q${x0 + lean * 0.2} ${y - h * 0.6} ${tx} ${ty}Q${x + w / 2 + lean * 0.3} ${y - h * 0.5} ${x0 + w} ${y}z" fill="${c}" ${st} stroke-width="3"/>`;
};
/** A clover leaf on its stem: three heart leaves like an umbrella. */
const clover = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M0 0q-6-90 4-170" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M0 0q-6-90 4-170" fill="none" stroke="#4f9d52" stroke-width="8" stroke-linecap="round"/>
  ${[-56, 0, 56].map((dx, i) => `<path d="M${4 + dx} ${-170 + (i === 1 ? -26 : 0)}c-40-30-60 20-30 40l30 24 30-24c30-20 10-70-30-40z" fill="${i === 1 ? '#6dbb5a' : '#62b865'}" ${st} stroke-width="3.500"/>
    <path d="M${4 + dx} ${-168 + (i === 1 ? -26 : 0)}v52" stroke="#4f9d52" stroke-width="3"/>`).join('')}</g>`;
/** A fairy lantern hanging on a thread. */
const lantern = (x, y, len = 40, c = '#ffd54a') => `<path d="M${x} ${y}v${len}" stroke="${O}" stroke-width="2.500"/>
  <circle cx="${x}" cy="${y + len + 18}" r="34" fill="url(#glowGold)" class="twinkle"/>
  <path d="M${x - 12} ${y + len + 4}h24l4 26h-32z" fill="${c}" ${st} stroke-width="3"/><path d="M${x - 14} ${y + len + 4}h28" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
/** Decorative garden fairies flying about (they bob in place). */
const flyers = (list) => list.map(([x, y, i]) => `<g transform="translate(${x},${y})"><g class="bob" style="animation-duration:${1.6 + (i % 3) * 0.4}s;animation-delay:-${i * 0.5}s">${fairyArt(FAIRY_COLORS[i % 6])}</g></g>`).join('');

// =====================================================================
//  Root Tunnel
// =====================================================================
const tunnelArt = () => `
  <rect width="1024" height="768" fill="#3a2a3f"/>
  <path d="M0 0h1024v260q-120 40-260 10t-260 20-280-20-224 20z" fill="#4a3426"/>
  <!-- the way back up: a slope of daylight -->
  <path d="M40 0h230l-40 330q-40 160-60 290H60q-20-200-20-360z" fill="#5e4030" ${st}/>
  <path d="M90 0h140l-30 300q-30 150-40 310h-60q-14-220-10-610z" fill="#fff6c0" opacity=".35"/>
  ${[120, 210, 300, 390, 480, 560].map((y, i) => `<path d="M${96 + i * 4} ${y}h${110 - i * 6}" stroke="#8a5a34" stroke-width="10" stroke-linecap="round"/>`).join('')}
  <!-- glowing roots hanging from the ceiling -->
  ${[[360, 300, 20], [520, 380, -26], [700, 260, 30], [880, 340, -20]].map(([x, len, w], i) => `<g id="root${i}">
    <path d="M${x} -10q${w} ${len * 0.4} 0 ${len * 0.7}t${-w / 2} ${len * 0.3}" fill="none" stroke="${O}" stroke-width="34" stroke-linecap="round"/>
    <path d="M${x} -10q${w} ${len * 0.4} 0 ${len * 0.7}t${-w / 2} ${len * 0.3}" fill="none" stroke="#8a5a34" stroke-width="26" stroke-linecap="round"/>
    <path class="twinkle" style="animation-delay:-${i * 0.6}s" d="M${x} -10q${w} ${len * 0.4} 0 ${len * 0.7}t${-w / 2} ${len * 0.3}" fill="none" stroke="#ffe680" stroke-width="6" stroke-linecap="round" stroke-dasharray="30 22"/></g>`).join('')}
  ${lantern(440, 0, 120)}${lantern(610, 0, 70, '#ff9ec4')}${lantern(790, 0, 150, '#7fe0ff')}${lantern(960, 0, 90)}
  <!-- the tunnel floor -->
  <path d="M0 600q260-30 512-10t512-10v188H0z" fill="#7a5a3a" ${st}/>
  ${[[300, 690, 40], [600, 720, 30], [840, 700, 46], [160, 740, 26]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="#a9a9a0" ${st} stroke-width="3"/>`).join('')}
  <!-- glowing mushrooms -->
  ${[[290, 610], [930, 606], [420, 612]].map(([x, y]) => `<g transform="translate(${x},${y})"><circle cy="-20" r="30" fill="url(#glowGold)" class="pulse" style="transform-origin:0px -20px"/><rect x="-5" y="-22" width="10" height="22" rx="4" fill="#fffaf0" ${st} stroke-width="2.500"/><path d="M-20-18q0-24 20-24t20 24z" fill="#7fe0ff" ${st} stroke-width="2.500"/></g>`).join('')}
  <!-- Mister Beetle, as big as a pony -->
  <g id="beetle" transform="translate(770,628)">
    <g class="legs">${[-34, 0, 34].map((x) => `<path d="M${x}-14l-10 22M${x}-14l10 22" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>
    <path d="M-60-14q0-70 60-70t60 70z" fill="#2f4f8f" ${st}/><path d="M0-84v70" stroke="${O}" stroke-width="3"/>
    <path d="M-40-60q10-10 20-12M24-70q10 4 16 12" stroke="#7fa6ff" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="70" cy="-30" r="22" fill="#1d2f5a" ${st}/><circle cx="78" cy="-36" r="5" fill="#fff"/><circle cx="79" cy="-36" r="2.500" fill="#1d1d1d"/>
    <path d="M82-48q12-22 24-20M76-50q4-24 14-30" fill="none" ${st} stroke-width="3"/>
  </g>
  ${coinPile(580, 630, 'rootCoins')}
  <ellipse cx="570" cy="640" rx="52" ry="26" fill="#a9a9a0" ${st} stroke-width="3" id="coinrock"/>
  <g id="slot-biscuit"></g>`;

async function rootGlow(game, root) {
  sfx('sparkle');
  for (let i = 0; i < 4; i++) {
    const r = root.querySelector(`#root${i} .twinkle`);
    if (r) anim(r, [{ strokeWidth: 6, opacity: 1 }, { strokeWidth: 14, opacity: 1 }, { strokeWidth: 6, opacity: 1 }], { duration: 700, delay: i * 120 });
  }
  quip(game, 'biscuit_roots', 0.6);
}
async function beetleWalk(game, root) {
  const b = root.querySelector('#beetle');
  sfx('rattle');
  await tween(1200, (t) => b.setAttribute('transform', `translate(${770 + Math.sin(t * Math.PI) * 40},${628 - Math.abs(Math.sin(t * Math.PI * 6)) * 4})`), (t) => t);
  quip(game, 'biscuit_beetle', 0.6);
}
async function rockPeek(game, root) {
  const r = root.querySelector('#coinrock');
  sfx('thud');
  await anim(r, [{ transform: 'translateX(0)' }, { transform: 'translateX(40px)' }], { duration: 300, fill: 'forwards' });
}

const rootTunnel = {
  area: 'fairy', ground: GROUND, scale: SCALE,
  entries: { default: [190, 1], mushroomVillage: [880, -1] },
  art: tunnelArt,
  update(root) {
    showPile(root, 'rootCoins');
    if (flag('coins_rootCoins')) root.querySelector('#coinrock').setAttribute('transform', 'translate(40,0)');
  },
  exits: [
    { dir: 'up', to: 'garden', rect: [50, 300, 200, 300], walkX: 160 },
    { dir: 'right', to: 'mushroomVillage' },
  ],
  hotspots: [
    { id: 'roots', rect: [330, 0, 600, 240], surprise: rootGlow },
    { id: 'beetle', rect: [700, 530, 200, 110], surprise: beetleWalk },
    { id: 'lanterns', rect: [400, 100, 80, 120], walkX: 440, say: 'biscuit_lanterns' },
    { ...coinSpot('rootCoins', [514, 610, 112, 58], 580, 630), async do(game) {
      await rockPeek(game, game.root);
      await coinSpot('rootCoins', [], 580, 630).do(game);
    } },
  ],
  next() { return flag('coins_rootCoins') ? null : 'rootCoins'; },
  async onEnter(game, from) {
    if (from !== 'garden') return;
    sparkles(stage.fx, game.biscuit.x, game.biscuit.y - 50, 10, 50);
    game.biscuit.react('bounce');
    await game.say('biscuit_tiny');
    if (!flag('tunnelHi')) { setFlag('tunnelHi'); await game.say('biscuit_tunnel_arrive'); }
  },
};

// =====================================================================
//  Mushroom Village
// =====================================================================
const mushroomHouse = (x, y, s, cap = '#e2473b', id = '') => `<g ${id ? `id="${id}"` : ''} transform="translate(${x},${y}) scale(${s})">
  <path d="M-60 0q-8-90 8-150h104q16 60 8 150z" fill="#fff3d6" ${st} stroke-width="5"/>
  <path d="M-16 0v-62q0-20 16-20t16 20v62z" fill="#a8713f" ${st}/><circle cx="8" cy="-36" r="3.500" fill="#ffd54a"/>
  <circle cx="-34" cy="-100" r="14" fill="#bfe6ff" ${st}/><circle cx="34" cy="-100" r="14" fill="#ffe680" ${st}/>
  <path d="M-140-136q10-110 140-120q130 10 140 120q-70 24-140 24t-140-24z" fill="${cap}" ${st} stroke-width="5"/>
  ${[[-80, -190, 18], [-10, -226, 22], [66, -188, 16], [110, -150, 10], [-118, -150, 10], [20, -160, 12]].map(([cx, cy, r]) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.8}" fill="#fffaf0"/>`).join('')}
</g>`;
const villageArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${blade(40, 660, 560, 60, '#4f9d52')}${blade(300, 660, 640, -40, '#62b865', 40)}${blade(520, 660, 520, 70, '#4f9d52')}${blade(700, 660, 600, -60, '#6dbb5a', 40)}${blade(960, 660, 580, -50, '#4f9d52')}
  ${clover(700, 600, 1.25)}
  <path d="M0 560q260-40 512-20t512-10v238H0z" fill="#8fd16f"/>
  ${mushroomHouse(150, 600, 0.95, '#e2473b', 'house1')}
  ${mushroomHouse(870, 590, 0.82, '#b48ce8', 'house2')}
  <!-- the Nose Cone slide: the fairies found it in the grass -->
  <g id="slide">
    <path d="M300 640q60-80 130-90l10 90z" fill="#7fc063" ${st} stroke-width="3"/>
    <g transform="translate(360,612) rotate(-62)"><path d="M0-50q60 0 110 50q-50 50-110 50z" fill="#e2473b" ${st} stroke-width="4"/><path d="M40-36q10 36 0 72" fill="none" stroke="#fffaf0" stroke-width="8"/><rect x="-14" y="-52" width="16" height="104" rx="5" fill="#cfd4dc" ${st} stroke-width="3"/></g>
    <g id="slider" transform="translate(410,500)"><g transform="scale(.9)">${fairyArt(FAIRY_COLORS[1])}</g></g>
  </g>
  <!-- the ladybugs' leaf -->
  <g id="ladyleaf" transform="translate(724,642)">
    <path d="M-90 0q20-50 90-52q70 2 90 52q-90 18-180 0z" fill="#62b865" ${st}/><path d="M-80-4q80-20 160 0" stroke="#4f9d52" stroke-width="3" fill="none"/>
    <g transform="translate(-24,-40)"><ellipse cx="0" cy="0" rx="30" ry="24" fill="#e2473b" ${st} stroke-width="3"/><path d="M0-24v48" stroke="${O}" stroke-width="3"/><circle cx="-12" cy="-6" r="5" fill="#2a1a1a"/><circle cx="12" cy="6" r="5" fill="#2a1a1a"/><circle cx="-12" cy="10" r="4" fill="#2a1a1a"/><circle cx="12" cy="-8" r="4" fill="#2a1a1a"/><circle cx="-30" cy="0" r="10" fill="#2a1a1a" ${st} stroke-width="2.500"/></g>
    <g transform="translate(40,-34) scale(.7) rotate(16)"><ellipse cx="0" cy="0" rx="30" ry="24" fill="#e2473b" ${st} stroke-width="3"/><path d="M0-24v48" stroke="${O}" stroke-width="3"/><circle cx="-12" cy="-6" r="5" fill="#2a1a1a"/><circle cx="12" cy="-6" r="5" fill="#2a1a1a"/><circle cx="30" cy="0" r="10" fill="#2a1a1a" ${st} stroke-width="2.500"/></g>
  </g>
  <g id="slot-thistle"></g>
  ${flyers([[250, 230, 0], [560, 170, 2], [790, 260, 4], [960, 160, 5]])}
  <!-- the snail with a teapot shell -->
  <g id="snail" transform="translate(250,654) scale(.85)">
    <path d="M-46 0q-4-20 20-20h60q16 0 20 20z" fill="#f1d3a6" ${st} stroke-width="3"/><path d="M34-20q6-24 14-28M40-20q12-18 22-18" fill="none" ${st} stroke-width="3"/>
    <path d="M-30-20q-2-40 28-40t28 40z" fill="#7fe0ff" ${st} stroke-width="3"/><path d="M26-38q14-2 14 14" fill="none" stroke="${O}" stroke-width="5"/><path d="M-30-36q-14-6-18 6" fill="none" stroke="${O}" stroke-width="5"/><circle cx="-2" cy="-64" r="5" fill="#ffd54a" ${st} stroke-width="2.500"/>
  </g>
  ${coinPile(470, 648, 'villageCoins')}
  <g id="villageLeaf"><g transform="translate(470,652) scale(.42)"><path d="M0 0c-60-50-100 30-50 64l50 30 50-30c50-34 10-114-50-64z" transform="rotate(180)" fill="#62b865" ${st} stroke-width="6"/></g></g>
  <g id="slot-biscuit"></g>`;

async function slideWhee(game, root) {
  const f = root.querySelector('#slider');
  if (!f) return;
  sfx('whoosh');
  await tween(900, (t) => f.setAttribute('transform', `translate(${410 - 110 * t},${500 + 110 * t * t})`), (t) => t);
  sfx('giggle');
  quip(game, 'biscuit_slide', 0.7);
  await tween(700, (t) => f.setAttribute('transform', `translate(${300 + 110 * t},${610 - 110 * t - Math.sin(t * Math.PI) * 60})`));
}
async function houseSnore(game, root) {
  sfx('snore');
  const h = root.querySelector('#house1');
  await anim(h, [{ transform: 'translate(150px,600px) scale(.95,.95)' }, { transform: 'translate(150px,600px) scale(.97,.92)' }, { transform: 'translate(150px,600px) scale(.95,.95)' }], { duration: 1200, origin: '0 0' });
  quip(game, 'biscuit_mushroom_house', 0.6);
}
async function snailSteam(game, root) {
  sfx('bubble');
  const s = root.querySelector('#snail');
  for (let i = 0; i < 3; i++) {
    const p = S('<circle r="8" fill="#fff" opacity=".8"/>', {}, game.root);
    tween(1000, (t) => { p.setAttribute('transform', `translate(${276 + t * 20},${610 - t * 70})`); p.style.opacity = 0.8 - t * 0.8; }, (t) => t).then(() => p.remove());
    await wait(200);
  }
  anim(s, [{ transform: 'translate(250px,654px) scale(.85)' }, { transform: 'translate(260px,654px) scale(.85)' }, { transform: 'translate(250px,654px) scale(.85)' }], { duration: 600, origin: '0 0' });
  quip(game, 'biscuit_snail', 0.6);
}

async function giveCone(game) {
  const t = game.actors.thistle;
  if (t) t.react('dance');
  sfx('sparkle');
  await game.say('thistle_give_cone_01');
  await game.say('thistle_give_cone_02');
  setFlag('got_noseCone');
  const s = game.root.querySelector('#slide');
  if (s) s.style.display = 'none';
  await addItem('noseCone', { x: 380, y: 580 });
  game.biscuit.react('dance');
  await game.say('biscuit_got_cone');
}
async function tapThistle(game) {
  const t = game.actors.thistle;
  if (t) t.react('bounce');
  if (owned('noseCone')) { await game.say('thistle_again'); return; }
  if (bloomCount(game.state) >= 5) { await giveCone(game); return; }
  await game.say('thistle_more_flowers');
}

const mushroomVillage = {
  area: 'fairy', ground: GROUND + 6, scale: SCALE,
  entries: { default: [120, 1], rootTunnel: [120, 1], dewdropPond: [900, -1] },
  art: villageArt,
  actors: [{ def: THISTLE, x: 560, y: GROUND - 10, scale: 0.8, slot: '#slot-thistle', dir: -1 }],
  update(root) {
    showPile(root, 'villageCoins');
    const s = root.querySelector('#slide'); if (s) s.style.display = owned('noseCone') ? 'none' : '';
    if (flag('coins_villageCoins')) root.querySelector('#villageLeaf').setAttribute('transform', 'translate(60,0)');
  },
  exits: [
    { dir: 'left', to: 'rootTunnel' },
    { dir: 'right', to: 'dewdropPond' },
  ],
  hotspots: [
    { id: 'slide', rect: [300, 460, 150, 180], when: () => !owned('noseCone'), surprise: slideWhee },
    { id: 'house', rect: [30, 330, 240, 270], surprise: houseSnore },
    { id: 'snail', rect: [204, 590, 100, 70], surprise: snailSteam },
    { id: 'thistle', rect: [490, 380, 140, 270], do: tapThistle },
    {
      id: 'ladybugs', rect: [630, 570, 190, 90], walkX: 640,
      async do(game) {
        if (game.actors.thistle) game.actors.thistle.react('wave');
        await game.puzzle('ladybugDoubles');
      },
    },
    { ...coinSpot('villageCoins', [430, 610, 80, 50], 470, 648), async do(game) {
      const l = game.root.querySelector('#villageLeaf');
      sfx('whoosh');
      await tween(300, (t) => l.setAttribute('transform', `translate(${60 * t},0)`));
      await coinSpot('villageCoins', [], 470, 648).do(game);
    } },
  ],
  next() {
    if (!owned('noseCone') && bloomCount(game.state) >= 5) return 'thistle';
    return flag('coins_villageCoins') ? 'ladybugs' : 'villageCoins';
  },
  async onEnter(game) {
    if (!flag('metThistle')) {
      setFlag('metThistle');
      const t = game.actors.thistle;
      if (t) t.react('wave');
      sfx('sparkle');
      await game.say('thistle_hi_01');
      await game.say('biscuit_hi_thistle');
      await game.say('thistle_hi_02');
      if (bloomCount(game.state) < 5) { await game.say('thistle_hi_03'); return; }
    }
    if (!owned('noseCone') && bloomCount(game.state) >= 5) await giveCone(game);
  },
};

// =====================================================================
//  Dewdrop Pond
// =====================================================================
const dewdrop = (x, y, r, id = '') => `<g ${id ? `id="${id}"` : ''}><circle cx="${x}" cy="${y}" r="${r}" fill="#d6f1ff" fill-opacity=".75" stroke="#7fb8dd" stroke-width="4"/>
  <path d="M${x - r * 0.55} ${y - r * 0.2}q${r * 0.1}-${r * 0.4} ${r * 0.45}-${r * 0.5}" stroke="#fff" stroke-width="${Math.max(4, r / 8)}" fill="none" stroke-linecap="round"/></g>`;
const bluebellPlant = (x, y) => `<g transform="translate(${x},${y})">
  <path d="M0 0q-10-260 -120-300" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M0 0q-10-260 -120-300" fill="none" stroke="#4f9d52" stroke-width="10" stroke-linecap="round"/>
  <path d="M-4-120q-40-10-56-50q40 0 56 36z" fill="#62b865" ${st} stroke-width="3"/>
  ${[[-120, -300], [-60, -276], [-20, -220]].map(([bx, by], i) => `<g class="bell" style="transform-origin:${bx}px ${by}px"><path d="M${bx} ${by}v14" stroke="${O}" stroke-width="4"/>
    <path d="M${bx - 30} ${by + 70}q0-56 30-56t30 56l-8-6-8 8-7-8-7 8-7-8-8 8z" fill="#7fa6ff" ${st} stroke-width="3.500"/><circle cx="${bx}" cy="${by + 72}" r="6" fill="#ffd54a" ${st} stroke-width="2.500"/></g>`).join('')}
</g>`;
const pondArt = () => `
  <defs><linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6ab8"/><stop offset=".6" stop-color="#e8a0c0"/><stop offset="1" stop-color="#ffd9a8"/></linearGradient></defs>
  <rect width="1024" height="768" fill="url(#duskSky)"/>
  ${[[120, 80], [340, 50], [620, 90], [900, 60], [760, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" class="twinkle"/>`).join('')}
  ${blade(80, 640, 520, 50, '#4f9d52')}${blade(250, 640, 600, -30, '#62b865', 40)}${blade(960, 640, 560, -60, '#4f9d52', 40)}${blade(420, 620, 420, 40, '#6dbb5a')}
  <path d="M0 520q260-30 512-14t512-6v268H0z" fill="#8fd16f"/>
  <!-- the pond: a puddle as big as a lake -->
  <ellipse cx="490" cy="560" rx="260" ry="46" fill="#5fb2e8" ${st}/>
  <ellipse cx="490" cy="555" rx="226" ry="32" fill="#7cc8f2"/>
  ${[[380, 556, 40], [560, 568, 46], [660, 548, 30]].map(([x, y, r], i) => `<path d="M${x} ${y}m-${r} 0a${r} ${r * 0.36} 0 1 0 ${r * 2} 0a${r} ${r * 0.36} 0 1 0 -${r * 2} 0zM${x} ${y}l${r} -${r * 0.2}" fill="#62b865" ${st} stroke-width="3"/>${i === 1 ? `<circle cx="${x - 10}" cy="${y - 8}" r="10" fill="#ff9ec4" ${st} stroke-width="2.500"/>` : ''}`).join('')}
  <g id="skater" transform="translate(470,552)"><ellipse rx="16" ry="6" fill="#3a3f4b" ${st} stroke-width="2.500"/><path d="M-10 0l-30 10M-6 2l-22-14M10 0l30 10M6 2l22-14" stroke="${O}" stroke-width="2.500" fill="none"/></g>
  ${bluebellPlant(960, 640)}
  <g id="bigdrop">${dewdrop(280, 572, 44)}</g>
  <g id="slot-fennimore"></g>
  ${coinPile(150, 700, 'pondCoins')}
  <g id="petal"><path d="M100 712q40-40 100-20q-20 36-100 20z" fill="#ff9ec4" ${st} stroke-width="3"/></g>
  <g id="slot-biscuit"></g>`;

async function dropWobble(game, root) {
  const d = root.querySelector('#bigdrop');
  sfx('bubble');
  await anim(d, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.12,.86)' }, { transform: 'scale(.92,1.1)' }, { transform: 'scale(1,1)' }], { duration: 700, origin: '280px 616px' });
  quip(game, 'biscuit_dewdrop', 0.6);
}
async function skate(game, root) {
  const s = root.querySelector('#skater');
  sfx('whoosh');
  await tween(1400, (t) => s.setAttribute('transform', `translate(${470 + Math.sin(t * Math.PI * 2) * 120},${552 + Math.sin(t * Math.PI * 4) * 6})`), (t) => t);
  quip(game, 'biscuit_skater', 0.6);
}
async function bellsRing(root) {
  sfx('chime');
  root.querySelectorAll('.bell').forEach((b, i) => anim(b, [0, 14, -10, 6, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 800, delay: i * 90 }));
}

const dewdropPond = {
  area: 'fairy', ground: GROUND + 6, scale: SCALE,
  entries: { default: [120, 1] },
  art: pondArt,
  actors: [{ def: FENNIMORE, x: 770, y: GROUND - 14, scale: 0.8, slot: '#slot-fennimore', dir: -1 }],
  update(root) {
    showPile(root, 'pondCoins');
    if (flag('coins_pondCoins')) root.querySelector('#petal').setAttribute('transform', 'translate(70,10) rotate(10 150 700)');
  },
  exits: [{ dir: 'left', to: 'mushroomVillage' }],
  hotspots: [
    { id: 'drop', rect: [232, 524, 96, 96], surprise: dropWobble },
    { id: 'skater', rect: [340, 520, 280, 60], surprise: skate },
    {
      id: 'fennimore', rect: [710, 430, 120, 220],
      async do(game) {
        game.actors.fennimore.react('bounce');
        await game.say('fennimore_pond_again');
        await bellsRing(game.root);
        await game.puzzle('bluebellFamilies');
      },
    },
    {
      id: 'bluebells', rect: [830, 330, 180, 210], walkX: 820,
      async do(game) {
        await bellsRing(game.root);
        await game.puzzle('bluebellFamilies');
      },
    },
    { ...coinSpot('pondCoins', [96, 672, 110, 50], 150, 700), async do(game) {
      const p = game.root.querySelector('#petal');
      sfx('whoosh');
      await tween(300, (t) => p.setAttribute('transform', `translate(${70 * t},${10 * t}) rotate(${10 * t} 150 700)`));
      await coinSpot('pondCoins', [], 150, 700).do(game);
    } },
  ],
  next() { return flag('coins_pondCoins') ? 'bluebells' : 'pondCoins'; },
  async onEnter(game) {
    if (flag('metFennimorePond')) return;
    setFlag('metFennimorePond');
    const f = game.actors.fennimore;
    if (f) f.react('wave');
    await game.say('fennimore_pond_hi_01');
    await game.say('biscuit_hi_fennimore');
    await game.say('fennimore_pond_hi_02');
  },
};

export default { rootTunnel, mushroomVillage, dewdropPond };

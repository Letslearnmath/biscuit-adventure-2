// The Mermaid Palace: four screens under the sea, reached by diving off the Dock with the
// scuba set (Mask, Flippers, Air Tank from Dockside Sea Supply). Puzzles here pay shells.
//
//   Dock ──down── Reef Gate ──right── Throne Room ──right── Royal Arcade
//                 (Sir Bubbles,       (Queen Pearla,        (Shelby's Boutique, Inky's Dye Shop,
//                  Seahorse Race)      Sunken Library)        Pearl Patterns)
//                                          │down
//                                     Sunken Ship (the lost crown)
//
// The coral gate: Sir Bubbles only lets the queen's friends in. Friends of the queen bring a
// conch shell to call her (Sunny's thank-you gift at the Zoo). He blows it, and the gate opens.
// The lost crown: in the Sunken Ship the captain's chest is locked. The key is in the galley's
// cooking pot. The crown goes back to Queen Pearla, who gives the Porthole Window (rocket part).
// Underwater Biscuit wears her scuba mask and air tank over whatever else she has on.
import { S, el, anim, tween, wait, rand, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { gotoScene } from '../engine/scenes.js';
import { flag, setFlag } from '../engine/quests.js';
import { addItem, hasItem, removeItem } from '../engine/inventory.js';
import { pay } from '../engine/wallet.js';
import { saveState } from '../engine/save.js';
import { SIR_BUBBLES, PEARLA, SHELBY, INKY, seahorse } from '../characters/mermaid.js';
import { boutique, dyeShop } from './wardrobe.js';
import { itemIcon } from '../engine/wardrobe.js';
import { O, st, sign } from './parts.js';

const quip = (game, id, chance = 0.5) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const GROUND = 640, SCALE = 0.78;
const owned = (id) => hasItem(id) || game.state.chest.includes(id);
const BASE = { area: 'mermaid', currency: 'shells', underwater: true, ground: GROUND, scale: SCALE };

// ---- shells hidden around the palace (4 shells each, once) ----
const SHELL = (x, y, r = 0, c = '#f6b58a') => `<g transform="translate(${x},${y}) rotate(${r})"><path d="M-12 4q-4-16 12-18q16 2 12 18q-12 4-24 0z" fill="${c}" stroke="${O}" stroke-width="2.500" stroke-linejoin="round"/><path d="M0-12v14M-6-10l2 12M6-10l-2 12" stroke="${O}" stroke-width="1.500" opacity=".5"/></g>`;
const shellPile = (x, y, id) => `<g id="${id}">${SHELL(x - 12, y - 4, -14)}${SHELL(x + 12, y - 4, 12, '#f49ac1')}${SHELL(x, y - 14, 0, '#fff3d6')}
  <path d="M${x - 16} ${y - 28}l3 3M${x + 16} ${y - 30}l-3 3" stroke="#fff" stroke-width="3" stroke-linecap="round" class="twinkle"/></g>`;
function shellSpot(id, rect, x, y, before) {
  return {
    id, rect, when: () => !flag(`shells_${id}`),
    async do(game) {
      if (before) await before(game);
      setFlag(`shells_${id}`);
      const pile = game.root.querySelector(`#${id}`);
      if (pile) pile.style.display = 'none';
      game.biscuit.react('dance');
      await pay(4, { x, y }, 'shells');
      await game.say('biscuit_shells_found');
    },
  };
}
const showPile = (root, id) => { const p = root.querySelector(`#${id}`); if (p) p.style.display = flag(`shells_${id}`) ? 'none' : ''; };

// ---- shared scenery ----
const sea = (top = '#5cc3ec', bottom = '#1d6aa6') => `<defs><linearGradient id="seaG${top.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
  <rect width="1024" height="768" fill="url(#seaG${top.slice(1)})"/>`;
const rays = () => [[120, 60], [380, 90], [640, 70], [880, 80]].map(([x, w], i) => `<path d="M${x} 0h${w}l${80 + i * 10} 560h-${w + 60}z" fill="#fff" opacity=".07"/>`).join('');
const sand = (y = 610) => `<path d="M0 ${y}q120-18 260-6t260 4 260-8 244 6v162H0z" fill="#f2d9a0" ${st} stroke-width="5"/>
  ${[[90, 680], [240, 700], [420, 690], [610, 710], [790, 686], [950, 700], [150, 730], [520, 740], [870, 740]].map(([x, yy]) => `<path d="M${x - 8} ${yy}q8-6 16 0" fill="none" stroke="#d9b77a" stroke-width="4" stroke-linecap="round"/>`).join('')}`;
const weed = (x, y, h, c = '#4f9d52', d = 0) => `<g class="sway" style="transform-origin:${x}px ${y}px;animation-duration:${3 + (d % 2)}s;animation-delay:-${d}s">
  <path d="M${x} ${y}q-16-${h * 0.25} 0-${h * 0.5}t0-${h * 0.5}" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/>
  <path d="M${x} ${y}q-16-${h * 0.25} 0-${h * 0.5}t0-${h * 0.5}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/></g>`;
const coral = (x, y, s = 1, c = '#f27a8a') => {
  const d = 'M0 0v-46M0-24l-22-22v-16M0-30l20-18v-18M-22-46l-12-8M20-48l12-12';
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="${d}" fill="none" stroke="${O}" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/></g>`;
};
const bubbles = (list) => list.map(([x, y, r, d]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dff3ff" fill-opacity=".45" stroke="#fff" stroke-width="2" class="puff" style="transform-origin:${x}px ${y}px;animation-duration:${3.5 + (d % 2)}s;animation-delay:-${d}s"/>`).join('');
const fishSchool = (y, d) => `<g class="drift" style="animation-duration:38s;animation-delay:-${d}s" opacity=".55">${[[0, 0], [30, -14], [34, 14], [64, 0]].map(([dx, dy]) => `<path d="M${dx} ${y + dy}q10-8 20 0q-10 8-20 0zM${dx} ${y + dy}l-8-6v12z" fill="#2c5d8f"/>`).join('')}</g>`;

// =====================================================================
//  Reef Gate
// =====================================================================
const gateArt = () => `
  ${sea()}${rays()}
  ${fishSchool(180, 4)}${fishSchool(320, 22)}
  <path d="M0 470q90-70 180-30q60-80 140-20v200H0z" fill="#2a7fb4" opacity=".5"/>
  <!-- the way back up: a rope ladder to the Dock -->
  <g id="ladder"><path d="M200-10v620M250-10v620" stroke="${O}" stroke-width="9"/><path d="M200-10v620M250-10v620" stroke="#c9a15a" stroke-width="5"/>
    ${[40, 110, 180, 250, 320, 390, 460, 530].map((y) => `<rect x="194" y="${y}" width="62" height="12" rx="5" fill="#a8713f" ${st} stroke-width="3"/>`).join('')}</g>
  ${sand()}
  ${weed(40, 640, 170, '#4f9d52', 1)}${weed(300, 630, 120, '#62b865', 2)}${weed(560, 640, 150, '#4f9d52', 0.5)}
  ${coral(120, 650, 0.9)}${coral(640, 640, 0.8, '#ffb347')}
  <!-- the Seahorse Race start: a shell arch with a flag and two seahorses -->
  <g id="race" transform="translate(40,0)">
    <path d="M300 640v-170q0-40 40-40h120q40 0 40 40v170" fill="none" stroke="${O}" stroke-width="20" stroke-linecap="round"/>
    <path d="M300 640v-170q0-40 40-40h120q40 0 40 40v170" fill="none" stroke="#fff3d6" stroke-width="12" stroke-linecap="round"/>
    ${[[300, 520], [300, 580], [500, 520], [500, 580], [360, 432], [440, 432]].map(([x, y], i) => SHELL(x, y + 6, 0, ['#f49ac1', '#f6b58a', '#ffd54a'][i % 3])).join('')}
    ${sign(400, 470, 140, 'RACE', '#ffd54a', 24)}
    <g class="bob" style="animation-duration:2.2s"><g transform="translate(352,628) scale(.82)">${seahorse('#ffb347', '#ffd54a')}</g></g>
    <g class="bob" style="animation-duration:2.6s;animation-delay:-1s"><g transform="translate(446,630) scale(.78)">${seahorse('#5fd0c4', '#f49ac1')}</g></g>
  </g>
  <!-- a giant clam hiding shells -->
  <g id="clam" transform="translate(612,628)"><path d="M-44 0q-4-14 44-16q48 2 44 16z" fill="#c9b6e8" ${st}/>
    <g id="clamTop" style="transform-origin:0px -6px"><path d="M-44-2q0-40 44-42q44 2 44 42q-44 10-88 0z" fill="#b49ad8" ${st}/>
    <path d="M0-42v38M-22-36l8 32M22-36l-8 32" stroke="${O}" stroke-width="2.500" opacity=".5"/></g></g>
  ${shellPile(612, 622, 'gateShells')}
  <!-- the coral gate to the palace -->
  <g id="gate">
    <path d="M700 640v-260q0-90 130-100q130 10 130 100v260" fill="none" stroke="${O}" stroke-width="44" stroke-linecap="round"/>
    <path d="M700 640v-260q0-90 130-100q130 10 130 100v260" fill="none" stroke="#f27a8a" stroke-width="34" stroke-linecap="round"/>
    ${[[700, 470], [960, 420], [740, 320], [900, 300], [830, 282]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fffaf0" ${st} stroke-width="2.500"/>`).join('')}
    <path d="M720 640v-250q0-80 110-88q110 8 110 88v250z" fill="#1d4f7a" opacity=".55"/>
    <path d="M784 300q-20 40 0 80t0 80M880 300q20 40 0 80t0 80" fill="none" stroke="#ffd54a" stroke-width="5" opacity=".5"/>
    <g id="gateWeed">${[740, 772, 804, 836, 868, 900, 924].map((x, i) => weed(x, 640, 300 - (i % 3) * 30, i % 2 ? '#3f8a44' : '#4f9d52', i * 0.4)).join('')}</g>
  </g>
  <g id="slot-bubbles"></g>
  ${bubbles([[150, 600, 8, 0], [580, 560, 6, 1.4], [700, 610, 7, 2.2], [960, 590, 6, 0.8]])}
  <g id="slot-biscuit"></g>`;

async function clamOpen(game, root) {
  const top = root.querySelector('#clamTop');
  sfx('pop');
  await anim(top, [{ transform: 'rotate(0)' }, { transform: 'rotate(-28deg)' }, { transform: 'rotate(-28deg)' }, { transform: 'rotate(0)' }], { duration: 1400 });
}
async function puffUp(game) {
  const b = game.actors.sirBubbles;
  if (!b) return;
  sfx('boing');
  await anim(b.node.firstElementChild, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 1200, origin: '0px -86px' });
  quip(game, 'bubbles_puff', 0.7);
}
async function talkBubbles(game) {
  const b = game.actors.sirBubbles;
  if (b) b.react('bounce');
  if (flag('gateOpen')) { await game.say(Math.random() < 0.5 ? 'bubbles_welcome_back' : 'bubbles_race'); return; }
  if (!flag('metBubbles')) { setFlag('metBubbles'); await game.say(['bubbles_halt', 'bubbles_friends']); }
  if (hasItem('conchShell')) { await giveConch(game); return; }
  await game.say(flag('askedConch') ? 'bubbles_need_conch' : 'bubbles_conch');
  setFlag('askedConch');
}
async function giveConch(game) {
  removeItem('conchShell');
  setFlag('gateOpen');
  saveState(game.state);
  const b = game.actors.sirBubbles;
  await game.say('bubbles_conch_yes');
  sfx('honk');
  if (b) b.react('dance');
  sparkles(stage.fx, 780, 420, 12, 120);
  await wait(500);
  await openGate(game.root, true);
  await game.say('bubbles_make_way');
}
async function openGate(root, animate) {
  const w = root.querySelector('#gateWeed');
  if (!w) return;
  if (!animate) { w.style.transform = 'scaleY(.25)'; return; }
  sfx('whoosh');
  await tween(900, (t) => { w.style.transform = `scaleY(${1 - 0.75 * t})`; });
}

const reefGate = {
  ...BASE,
  entries: { default: [225, 1], dock: [225, 1], throneRoom: [830, -1] },
  art: gateArt,
  actors: [{ def: SIR_BUBBLES, x: 640, y: 560, scale: 0.72, slot: '#slot-bubbles', dir: -1 }],
  update(root) {
    showPile(root, 'gateShells');
    const w = root.querySelector('#gateWeed');
    if (w) { w.style.transformOrigin = '830px 640px'; if (flag('gateOpen')) w.style.transform = 'scaleY(.25)'; }
  },
  exits: [
    { dir: 'up', to: 'dock', rect: [180, 40, 90, 560], walkX: 225 },
    // the coral gate itself is the way in: Biscuit swims up to it and through it
    { dir: 'right', to: 'throneRoom', rect: [700, 280, 260, 360], walkX: 830, blocked: () => (flag('gateOpen') ? null : 'bubbles_halt'),
      async go(game) {
        const b = game.biscuit;
        if (b) {
          b.face(1);
          sfx('whoosh');
          await tween(450, (t) => { b.node.style.opacity = 1 - t; if (b.rolly) b.rolly.style.opacity = 1 - t; });
        }
        await gotoScene('throneRoom', 'reefGate', 'right');
      } },
  ],
  hotspots: [
    { id: 'bubblesPuff', rect: [596, 430, 90, 60], surprise: puffUp },
    { id: 'sirBubbles', rect: [580, 480, 130, 130], walkX: 520, do: talkBubbles, accepts: { conchShell: giveConch } },
    { id: 'race', rect: [330, 420, 220, 220], walkX: 290, async do(game) { await game.puzzle('seahorseRace'); } },
    { id: 'clam', rect: [560, 580, 110, 60], surprise: clamOpen },
    shellSpot('gateShells', [560, 580, 110, 60], 612, 600, (g) => clamOpen(g, g.root)),
  ],
  next() { if (!flag('metBubbles')) return 'sirBubbles'; return null; },
  async onEnter(game, from) {
    if (from !== 'dock') return;
    sfx('splash');
    if (!flag('mermaidArrived')) { setFlag('mermaidArrived'); await game.say('biscuit_dive_first'); }
  },
};

// =====================================================================
//  Throne Room
// =====================================================================
const pillar = (x) => `<rect x="${x - 26}" y="150" width="52" height="470" fill="#fff3d6" ${st} stroke-width="5"/>
  <path d="M${x - 12} 170v430M${x + 12} 170v430" stroke="#e8d8b8" stroke-width="5"/>
  <rect x="${x - 40}" y="130" width="80" height="26" rx="8" fill="#f6e6c4" ${st}/><rect x="${x - 40}" y="606" width="80" height="22" rx="8" fill="#f6e6c4" ${st}/>`;
const throneArt = () => `
  ${sea('#4aa6dc', '#2b4f99')}${rays()}
  <!-- palace walls with arched windows -->
  <path d="M0 120h1024v500H0z" fill="#7fb3e0" opacity=".45"/>
  ${[270, 760].map((x) => `<path d="M${x - 70} 420v-150q0-70 70-70t70 70v150z" fill="#bfe6ff" opacity=".65" ${st} stroke-width="4"/>`).join('')}
  ${fishSchool(260, 12)}
  ${pillar(40)}${pillar(984)}
  <path d="M0 120q512-70 1024 0v-130H0z" fill="#f6e6c4" ${st} stroke-width="5"/>
  ${[120, 260, 400, 540, 680, 820, 940].map((x) => `<circle cx="${x}" cy="${86 + Math.abs(x - 512) * 0.04}" r="9" fill="#fffaf0" ${st} stroke-width="3"/>`).join('')}
  ${sand(616)}
  <!-- the Sunken Library: a coral bookshelf -->
  <g id="library">
    <path d="M90 620v-300q0-30 30-30h190q30 0 30 30v300z" fill="#b97a8f" ${st} stroke-width="5"/>
    ${[360, 440, 520].map((y) => `<rect x="108" y="${y}" width="214" height="12" rx="4" fill="#8f5468" ${st} stroke-width="3"/>`).join('')}
    ${[[300, 0], [380, 1], [460, 2], [540, 0]].map(([y, k]) => [0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${116 + i * 28 + k * 4}" y="${y + (i % 3) * 4}" width="22" height="${58 - (i % 3) * 4}" rx="3" fill="${['#e2473b', '#4a90d9', '#ffd54a', '#62b865', '#9b6bd1', '#f28c28', '#5fd0c4'][(i + k) % 7]}" ${st} stroke-width="2.500"/>`).join('')).join('')}
    ${sign(215, 268, 170, 'LIBRARY', '#fff3d6', 22)}
  </g>
  <!-- the giant shell throne -->
  <g id="throne">
    <path d="M440 620q-50-240 120-270q170 30 120 270z" fill="#f49ac1" ${st} stroke-width="5"/>
    ${[-90, -54, -18, 18, 54, 90].map((d) => `<path d="M560 600L${560 + d} ${392 + Math.abs(d) * 0.5}" stroke="#d9608f" stroke-width="4"/>`).join('')}
    <ellipse cx="560" cy="604" rx="104" ry="24" fill="#c9b6e8" ${st} stroke-width="5"/>
  </g>
  <g id="slot-pearla"></g>
  <!-- the hatch down to the Sunken Ship -->
  <g id="hatch"><ellipse cx="840" cy="632" rx="70" ry="20" fill="#8a5a34" ${st} stroke-width="5"/><ellipse cx="840" cy="630" rx="54" ry="13" fill="#1d2a4a"/>
    <path d="M806 628l10 6M836 624v10M866 628l-10 6" stroke="#4a3a2a" stroke-width="3"/></g>
  ${weed(380, 630, 110, '#62b865', 1)}${weed(700, 626, 90, '#4f9d52', 0.3)}
  ${shellPile(352, 634, 'throneShells')}
  ${bubbles([[480, 560, 6, 0.6], [640, 500, 7, 2.1], [920, 600, 6, 1.2]])}
  <g id="slot-biscuit"></g>`;

function showCrown() {
  const p = game.actors.pearla;
  const c = p && p.node.querySelector('.pearla-crown');
  if (c) c.style.display = flag('crownBack') ? '' : 'none';
}
async function talkPearla(game) {
  const p = game.actors.pearla;
  if (p) p.react('wave');
  if (hasItem('pearlCrown')) { await giveCrown(game); return; }
  if (flag('crownBack')) { await game.say(Math.random() < 0.5 ? 'pearla_thanks_again' : 'pearla_library'); return; }
  if (!flag('metPearla')) { setFlag('metPearla'); await game.say(['pearla_hi_01', 'pearla_hi_02', 'pearla_hi_03']); return; }
  await game.say('pearla_crown_again');
}
async function giveCrown(game) {
  removeItem('pearlCrown');
  setFlag('crownBack');
  saveState(game.state);
  showCrown();
  const p = game.actors.pearla;
  sfx('tada');
  sparkles(stage.fx, 560, 380, 16, 140);
  if (p) p.react('dance');
  if (game.biscuit) game.biscuit.react('dance');
  await game.say(['pearla_crown_back', 'pearla_porthole']);
  await addItem('porthole', { x: 560, y: 400 });
  setFlag('got_porthole');
  await game.say('biscuit_porthole');
}

const throneRoom = {
  ...BASE,
  entries: { default: [300, 1], reefGate: [120, 1], royalArcade: [900, -1], sunkenShip: [840, -1] },
  art: throneArt,
  actors: [{ def: PEARLA, x: 560, y: 604, scale: 0.95, slot: '#slot-pearla', dir: 1 }],
  update(root) { showPile(root, 'throneShells'); showCrown(); },
  exits: [
    { dir: 'left', to: 'reefGate' },
    { dir: 'right', to: 'royalArcade' },
    { dir: 'down', to: 'sunkenShip', rect: [766, 550, 148, 100], walkX: 840 },
  ],
  hotspots: [
    { id: 'pearla', rect: [470, 380, 180, 230], walkX: 420, do: talkPearla, accepts: { pearlCrown: giveCrown } },
    { id: 'library', rect: [90, 250, 250, 370], walkX: 330, async do(game) { await game.puzzle('sunkenLibrary'); } },
    shellSpot('throneShells', [320, 590, 70, 60], 352, 610),
  ],
  next() { if (!flag('metPearla')) return 'pearla'; if (hasItem('pearlCrown')) return 'pearla'; return null; },
  async onEnter(game, from) {
    if (from === 'reefGate' && !flag('seenThrone')) { setFlag('seenThrone'); await game.say('biscuit_palace_wow'); }
  },
};

// =====================================================================
//  Royal Arcade
// =====================================================================
const awning = (x0, w, a, b, n = Math.round(w / 40), sw = w / n) => `${Array.from({ length: n }, (_, i) => `<path d="M${x0 + i * sw} 300h${sw}v40q${-sw / 2} 16 ${-sw} 0z" fill="${i % 2 ? a : b}" ${st} stroke-width="3.500"/>`).join('')}`;
const arcadeArt = () => `
  ${sea('#56bde8', '#2a5aa0')}${rays()}
  <!-- arches along the arcade -->
  ${[150, 400, 650, 900].map((x) => `<path d="M${x - 110} 620v-300q0-110 110-110t110 110v300" fill="#7fb3e0" opacity=".35" stroke="#f6e6c4" stroke-width="14"/>`).join('')}
  ${fishSchool(200, 30)}
  ${sand(616)}
  <!-- Shelby's Seaside Boutique -->
  <g id="boutique">
    <rect x="70" y="330" width="300" height="290" fill="#fff3d6" ${st} stroke-width="5"/>
    <rect x="70" y="292" width="300" height="14" fill="#f49ac1" ${st} stroke-width="3.500"/>
    ${awning(70, 300, '#f49ac1', '#fffaf0')}
    ${sign(220, 262, 200, 'BOUTIQUE', '#f49ac1', 24)}
    <path d="M110 400h220" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    ${[['sailorHat', 150], ['sailorShirt', 220], ['seaweedScarf', 290]].map(([id, x]) => `<path d="M${x} 400v10" stroke="${O}" stroke-width="3"/><g transform="translate(${x - 34},${410}) scale(.68)">${itemIcon(id)}</g>`).join('')}
    <rect x="100" y="500" width="240" height="20" rx="6" fill="#c98f5a" ${st} stroke-width="3"/>
  </g>
  <g id="slot-shelby"></g>
  <!-- Pearl Patterns: an oyster table strung with pearls -->
  <g id="pearls">
    <path d="M420 620l20-80h140l20 80z" fill="#c98f5a" ${st} stroke-width="5"/>
    <path d="M410 540q100-26 200 0q-100 20-200 0z" fill="#c9b6e8" ${st} stroke-width="4"/>
    ${Array.from({ length: 9 }, (_, i) => `<circle cx="${440 + i * 18}" cy="${532 - Math.sin((i / 8) * Math.PI) * 10}" r="7" fill="${['#fffaf0', '#f49ac1', '#fffaf0', '#5fd0c4'][i % 4]}" ${st} stroke-width="2"/>`).join('')}
    ${sign(510, 482, 150, 'PATTERNS', '#c9b6e8', 20)}
  </g>
  <!-- Inky's Dye Shop -->
  <g id="dyeshop">
    <rect x="650" y="330" width="300" height="290" fill="#efe4ff" ${st} stroke-width="5"/>
    ${awning(650, 300, '#9b6bd1', '#fffaf0')}
    ${sign(800, 262, 160, 'INKS', '#9b6bd1', 24)}
    <rect x="680" y="420" width="240" height="14" rx="5" fill="#c98f5a" ${st} stroke-width="3"/>
    ${['#e2473b', '#ffd54a', '#62b865', '#4a90d9', '#9b6bd1', '#f49ac1'].map((c, i) => `<path d="M${696 + i * 38} 418q-4-26 4-30h20q8 4 4 30z" fill="#e8eef5" ${st} stroke-width="2.500"/><path d="M${699 + i * 38} 400h22v10q-11 4-22 0z" fill="${c}"/>`).join('')}
    <path d="M700 480q30-20 60 0t60 0 60 0" fill="none" stroke="#9b6bd1" stroke-width="10" stroke-linecap="round" opacity=".5"/>
  </g>
  <g id="slot-inky"></g>
  ${weed(395, 626, 100, '#62b865', 1.6)}${weed(630, 626, 120, '#4f9d52', 0.2)}
  ${bubbles([[380, 560, 6, 0.6], [620, 520, 7, 1.8], [960, 600, 6, 2.6]])}
  <g id="slot-biscuit"></g>`;

const royalArcade = {
  ...BASE,
  entries: { default: [120, 1], throneRoom: [120, 1] },
  art: arcadeArt,
  actors: [
    { def: SHELBY, x: 300, y: 638, scale: 0.75, slot: '#slot-shelby', dir: -1 },
    { def: INKY, x: 860, y: 628, scale: 0.6, slot: '#slot-inky', dir: -1 },
  ],
  exits: [{ dir: 'left', to: 'throneRoom' }],
  hotspots: [
    { id: 'boutique', rect: [70, 250, 300, 380], walkX: 400, async do(game) { if (game.actors.shelby) game.actors.shelby.react('wave'); await boutique(SHELBY); } },
    { id: 'dyeshop', rect: [650, 250, 300, 380], walkX: 620, async do(game) { if (game.actors.inky) game.actors.inky.react('wave'); await dyeShop(INKY); } },
    { id: 'pearls', rect: [410, 460, 200, 170], walkX: 380, async do(game) { await game.puzzle('pearlPatterns'); } },
  ],
  next() { return flag('seenBoutique') ? null : 'boutique'; },
  async onEnter(game, from) {
    if (!flag('seenArcade')) { setFlag('seenArcade'); await game.say('biscuit_arcade'); }
  },
};

// =====================================================================
//  Sunken Ship
// =====================================================================
const shipArt = () => `
  ${sea('#3f8fc4', '#1f3f70')}
  <!-- the hull: a cut-away wooden ship lying on the sea floor -->
  <defs><clipPath id="hullClip"><path d="M30 140q-10 360 120 520h724q130-160 120-520z"/></clipPath></defs>
  <path d="M30 140q-10 360 120 520h724q130-160 120-520z" fill="#a8713f"/>
  <g clip-path="url(#hullClip)">${[200, 260, 320, 420, 480, 540, 600].map((y) => `<path d="M0 ${y}h1024" stroke="#8a5a34" stroke-width="4"/>`).join('')}</g>
  <path d="M30 140q-10 360 120 520h724q130-160 120-520z" fill="none" ${st} stroke-width="7"/>
  <path d="M60 380h904" stroke="${O}" stroke-width="5"/>
  <rect x="44" y="370" width="936" height="22" fill="#c98f5a" ${st} stroke-width="5"/>
  <!-- the ladder back up, through a hole in the deck -->
  <path d="M60 140h160" stroke="#1d2a4a" stroke-width="12"/>
  <g id="shipLadder"><path d="M100 120v520M150 120v520" stroke="${O}" stroke-width="10"/><path d="M100 120v520M150 120v520" stroke="#c98f5a" stroke-width="6"/>
    ${[170, 230, 290, 350, 410, 470, 530, 590].map((y) => `<rect x="94" y="${y}" width="62" height="12" rx="4" fill="#8a5a34" ${st} stroke-width="3"/>`).join('')}</g>
  <!-- portholes with fish swimming past -->
  ${[[450, 250], [580, 250]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="38" fill="#ffd54a" ${st} stroke-width="5"/><circle cx="${x}" cy="${y}" r="28" fill="#5cc3ec" ${st} stroke-width="3"/>`).join('')}
  <g id="portFish" style="display:none"><path d="M0 0q16-12 32 0q-16 12-32 0zM0 0l-12-8v16z" fill="#ffb347" ${st} stroke-width="2.500"/></g>
  <!-- the hammock with a sleepy crab -->
  <g id="hammock">${[182, 358].map((x) => `<rect x="${x - 9}" y="142" width="18" height="228" fill="#8a5a34" ${st} stroke-width="3"/>`).join('')}<path d="M190 230q80 70 160 0" fill="none" stroke="${O}" stroke-width="3"/><path d="M200 236q70 54 140 0q-70 30-140 0z" fill="#f6e6c4" ${st} stroke-width="3.500"/>
    <g id="crab" transform="translate(270,262)"><ellipse cx="0" cy="-6" rx="20" ry="12" fill="#f0703c" ${st} stroke-width="3"/><path d="M-8-14v-8M8-14v-8" stroke="${O}" stroke-width="3"/><path d="M-12-22h6M6-22h6" stroke="${O}" stroke-width="3" stroke-linecap="round"/></g>
    <text x="300" y="222" font-size="22" fill="#fffaf0" class="zzz" style="transform-origin:300px 222px">z</text></g>
  <!-- the captain's cabin: a lantern and the locked chest -->
  <g id="cabin"><path d="M690 150v40" stroke="${O}" stroke-width="3"/><rect x="676" y="190" width="28" height="36" rx="6" fill="#ffd54a" ${st} stroke-width="3"/><circle cx="690" cy="208" r="26" fill="#ffd54a" opacity=".25"/>
    <rect x="800" y="250" width="130" height="120" rx="6" fill="#8a5a34" ${st} stroke-width="4"/><path d="M812 270h106M812 300h106" stroke="#a8713f" stroke-width="5"/>
    <g id="chest"><rect x="700" y="306" width="96" height="64" rx="8" fill="#c98f5a" ${st} stroke-width="4"/><path d="M700 330h96" stroke="${O}" stroke-width="4"/>
      <g id="chestLid" style="transform-origin:700px 314px"><path d="M700 330v-16q0-20 48-20t48 20v16z" fill="#a8713f" ${st} stroke-width="4"/></g>
      <rect x="738" y="322" width="20" height="22" rx="4" fill="#ffd54a" ${st} stroke-width="3"/><circle cx="748" cy="332" r="3" fill="${O}"/>
      <g id="chestGlow" style="display:none"><circle cx="748" cy="300" r="30" fill="#ffd54a" opacity=".5" class="pulse" style="transform-origin:748px 300px"/></g></g></g>
  <!-- the galley: a stove and a big cooking pot -->
  <g id="galley"><rect x="250" y="520" width="150" height="110" rx="8" fill="#5a6270" ${st} stroke-width="4"/><circle cx="290" cy="590" r="14" fill="#3a3f4b"/><circle cx="360" cy="590" r="14" fill="#3a3f4b"/>
    <g id="pot"><path d="M270 520q-6-46 6-52h96q12 6 6 52z" fill="#9aa1ad" ${st} stroke-width="4"/><rect x="262" y="462" width="124" height="14" rx="6" fill="#cfd4dc" ${st} stroke-width="3"/>
      <g id="potLid" style="transform-origin:324px 462px"><path d="M272 462q52-28 104 0z" fill="#cfd4dc" ${st} stroke-width="3"/><circle cx="324" cy="446" r="6" fill="#3a3f4b" ${st} stroke-width="2"/></g></g></g>
  <!-- barrels in the hold -->
  <g id="barrels">${[[560, 630], [640, 630], [600, 552]].map(([x, y]) => `<path d="M${x - 34} ${y}q-6-36 0-72h68q6 36 0 72z" fill="#c98f5a" ${st} stroke-width="4"/><path d="M${x - 36} ${y - 20}h72M${x - 36} ${y - 52}h72" stroke="${O}" stroke-width="5"/>`).join('')}
    <g id="barrelFish" style="display:none"><path d="M600 476q20-14 40 0q-20 14-40 0zM600 476l-12-9v18z" fill="#ffb347" ${st} stroke-width="3"/><circle cx="628" cy="473" r="3" fill="${O}"/></g></g>
  <!-- the ship's wheel -->
  <g id="wheel" style="transform-origin:860px 520px"><circle cx="860" cy="520" r="54" fill="none" stroke="${O}" stroke-width="14"/><circle cx="860" cy="520" r="54" fill="none" stroke="#c98f5a" stroke-width="8"/>
    ${[0, 45, 90, 135].map((a) => `<path d="M860 520l${(Math.cos((a * Math.PI) / 180) * 70).toFixed(1)} ${(Math.sin((a * Math.PI) / 180) * 70).toFixed(1)}M860 520l${(-Math.cos((a * Math.PI) / 180) * 70).toFixed(1)} ${(-Math.sin((a * Math.PI) / 180) * 70).toFixed(1)}" stroke="${O}" stroke-width="8" stroke-linecap="round"/>`).join('')}
    <circle cx="860" cy="520" r="14" fill="#ffd54a" ${st} stroke-width="3"/></g>
  ${shellPile(470, 634, 'shipShells')}
  ${bubbles([[440, 560, 6, 0.4], [760, 600, 6, 1.6]])}
  <g id="slot-biscuit"></g>`;

const shipLines = { pot: 'biscuit_ship_pot_empty', barrels: 'biscuit_ship_barrel', hammock: 'biscuit_ship_hammock' };
async function searchPot(game, root) {
  const lid = root.querySelector('#potLid');
  sfx('click');
  await anim(lid, [{ transform: 'rotate(0)' }, { transform: 'rotate(-35deg) translateY(-10px)' }], { duration: 400, fill: 'forwards' });
  if (!flag('got_shipKey') && !flag('chestOpen')) {
    setFlag('got_shipKey');
    await addItem('shipKey', { x: 324, y: 440 });
    await game.say('biscuit_found_key');
  } else await game.say(shipLines.pot);
  await anim(lid, [{ transform: 'rotate(-35deg) translateY(-10px)' }, { transform: 'rotate(0)' }], { duration: 300, fill: 'forwards' });
}
async function searchBarrels(game, root) {
  const f = root.querySelector('#barrelFish');
  f.style.display = '';
  sfx('boing');
  await anim(f, [{ transform: 'translate(0,30px)' }, { transform: 'translate(0,-30px)' }, { transform: 'translate(120px,-120px)', opacity: 0 }], { duration: 1300 });
  f.style.display = 'none';
  await game.say(shipLines.barrels);
}
async function searchHammock(game, root) {
  const c = root.querySelector('#crab');
  sfx('squeak');
  await anim(c, [{ transform: 'translate(270px,262px)' }, { transform: 'translate(270px,246px) rotate(-10deg)' }, { transform: 'translate(270px,262px)' }], { duration: 600 });
  await game.say(shipLines.hammock);
}
async function openChest(game) {
  removeItem('shipKey');
  setFlag('chestOpen');
  saveState(game.state);
  const root = game.root;
  sfx('click');
  await anim(root.querySelector('#chestLid'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-40deg)' }], { duration: 600, fill: 'forwards' });
  root.querySelector('#chestGlow').style.display = '';
  sfx('tada');
  sparkles(stage.fx, 748, 300, 16, 120);
  game.biscuit.react('dance');
  await addItem('pearlCrown', { x: 748, y: 300 });
  await game.say('biscuit_found_crown');
}
async function tapChest(game) {
  if (flag('chestOpen')) { await game.say('biscuit_chest_empty_ship'); return; }
  if (hasItem('shipKey')) { await openChest(game); return; }
  sfx('rattle');
  const lid = game.root.querySelector('#chestLid');
  await anim(lid, [{ transform: 'rotate(0)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(0)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0)' }], { duration: 500 });
  await game.say('biscuit_chest_locked');
}
async function spinWheel(game, root) {
  sfx('rattle');
  await anim(root.querySelector('#wheel'), [{ transform: 'rotate(0)' }, { transform: 'rotate(200deg)' }, { transform: 'rotate(180deg)' }], { duration: 1400 });
  quip(game, 'biscuit_ship_wheel', 0.5);
}
async function portholeFish(game, root) {
  const f = root.querySelector('#portFish');
  f.style.display = '';
  sfx('pop');
  await tween(1600, (t) => f.setAttribute('transform', `translate(${410 + 210 * t},${250 + Math.sin(t * 9) * 6})`), (t) => t);
  f.style.display = 'none';
}

const sunkenShip = {
  ...BASE,
  entries: { default: [200, 1], throneRoom: [200, 1] },
  art: shipArt,
  update(root) {
    showPile(root, 'shipShells');
    if (flag('chestOpen')) root.querySelector('#chestLid').style.transform = 'rotate(-40deg)';
  },
  exits: [{ dir: 'up', to: 'throneRoom', rect: [80, 100, 100, 540], walkX: 125 }],
  hotspots: [
    { id: 'portholes', rect: [404, 206, 222, 90], surprise: portholeFish },
    { id: 'wheel', rect: [800, 460, 120, 120], surprise: spinWheel },
    { id: 'hammock', rect: [190, 220, 160, 70], walkX: 270, do: (g) => searchHammock(g, g.root) },
    { id: 'chest', rect: [690, 280, 116, 96], walkX: 740, do: tapChest, accepts: { shipKey: openChest } },
    { id: 'pot', rect: [254, 430, 140, 96], walkX: 330, do: (g) => searchPot(g, g.root) },
    { id: 'barrels', rect: [520, 470, 160, 160], walkX: 470, do: (g) => searchBarrels(g, g.root) },
    shellSpot('shipShells', [436, 600, 70, 50], 470, 610),
  ],
  next() { if (flag('chestOpen')) return null; return hasItem('shipKey') ? 'chest' : 'pot'; },
  async onEnter(game, from) {
    if (!flag('seenShip')) { setFlag('seenShip'); await game.say(flag('metPearla') ? 'biscuit_ship_crown' : 'biscuit_ship_wow'); }
  },
};

export default { reefGate, throneRoom, royalArcade, sunkenShip };

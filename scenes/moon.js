// The Moon: three screens, reached by rocket from the Sky Workshop once all five parts are on.
// Puzzles here pay crystals. Biscuit wears her bubble helmet over whatever else she has on,
// and hops in big, slow, floaty arcs.
//
//   Sky Workshop ──rocket── Landing Crater ──right── Blip Village ──right── Crystal Caves
//                           (Papa Zib,               (Zibby's family, Mayor   (Mama Zib, Star
//                            Crater Count)            Glorp, Zorp's Cosmic     Connect, Moon Clock)
//                                                     Closet, Alien Word Decoder)
//
// The first time in Blip Village, Zibby's family throws a welcome party (flag moonParty).
// Click surprises: Vendo the vending machine tells jokes, the Earth waves back, a crater
// echoes, the Blips stack into a tower, the cave crystals chime.
import { S, el, anim, tween, wait, rand, pick, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { flag, setFlag } from '../engine/quests.js';
import { pay } from '../engine/wallet.js';
import { saveState } from '../engine/save.js';
import { setVoice } from '../engine/speech.js';
import { ZIBBY } from '../characters/zibby.js';
import { MAMA_ZIB, PAPA_ZIB, MAYOR_GLORP, ZORP, STAR, BLIP_COLORS, blip } from '../characters/moon.js';
import { rocketArt, rocketUp, rocketDown, FLAME } from './sky.js';
import { POD_ART } from './intro.js';
import { cosmicCloset, glowShop } from './wardrobe.js';
import { clock } from '../puzzles/moonClock.js';
import { O, st, sign } from './parts.js';

const GROUND = 640, SCALE = 0.78;
const BASE = { area: 'moon', currency: 'crystals', space: true, ground: GROUND, scale: SCALE };
const quip = (game, id, chance = 0.5) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
setVoice('vendo', { pitch: 0.7, rate: 1.05 });

// ---- crystals hidden around the Moon (4 each, once) ----
const GEM = (x, y, r = 0, c = '#b5a6ff') => `<g transform="translate(${x},${y}) rotate(${r})"><path d="M0-20l11 9-3 21h-16l-3-21z" fill="${c}" stroke="${O}" stroke-width="2.500" stroke-linejoin="round"/><path d="M0-20l-3 9 3 21 3-21z" fill="#fff" opacity=".35"/></g>`;
const gemPile = (x, y, id) => `<g id="${id}">${GEM(x - 12, y, -16)}${GEM(x + 12, y, 14, '#7fe0d8')}${GEM(x, y - 6, 0, '#ffb3e0')}
  <path d="M${x - 18} ${y - 30}l3 3M${x + 18} ${y - 32}l-3 3" stroke="#fff" stroke-width="3" stroke-linecap="round" class="twinkle"/></g>`;
function gemSpot(id, rect, x, y, before) {
  return {
    id, rect, when: () => !flag(`crystals_${id}`),
    async do(game) {
      if (before) await before(game);
      setFlag(`crystals_${id}`);
      const pile = game.root.querySelector(`#${id}`);
      if (pile) pile.style.display = 'none';
      game.biscuit.react('dance');
      await pay(4, { x, y }, 'crystals');
      await game.say('biscuit_crystals_found');
    },
  };
}
const showGems = (root, id) => { const p = root.querySelector(`#${id}`); if (p) p.style.display = flag(`crystals_${id}`) ? 'none' : ''; };

// ---- shared scenery ----
// a fixed scatter of stars (the same every visit)
const STARS = Array.from({ length: 60 }, (_, i) => [(i * 173 + 37) % 1024, (i * 97 + 11) % 470, 1.2 + ((i * 7) % 5) * 0.5]);
const space = (id) => `<defs><linearGradient id="sp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140f33"/><stop offset=".7" stop-color="#2d2466"/><stop offset="1" stop-color="#4a3d8f"/></linearGradient>
  <radialGradient id="eGlow${id}"><stop offset=".6" stop-color="#7fc8ff" stop-opacity=".45"/><stop offset="1" stop-color="#7fc8ff" stop-opacity="0"/></radialGradient></defs>
  <rect width="1024" height="768" fill="url(#sp${id})"/>
  ${STARS.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${i % 6 === 0 ? `class="twinkle" style="animation-delay:-${i % 5}s"` : 'opacity=".8"'}/>`).join('')}`;
/** The Earth, with Maple Hollow's lighthouse blinking on the coast. */
const earth = (x, y, r, id) => `<g id="earth">
  <circle cx="${x}" cy="${y}" r="${r * 1.35}" fill="url(#eGlow${id})"/>
  <circle cx="${x}" cy="${y}" r="${r}" fill="#4a90d9" ${st} stroke-width="5"/>
  <path d="M${x - r * 0.7} ${y - r * 0.45}q${r * 0.3}-${r * 0.35} ${r * 0.65}-${r * 0.2}t${r * 0.35} ${r * 0.45}-${r * 0.5} ${r * 0.4}-${r * 0.5}-${r * 0.65}zM${x + r * 0.1} ${y + r * 0.25}q${r * 0.45}-${r * 0.15} ${r * 0.62} ${r * 0.2}t-${r * 0.3} ${r * 0.48}-${r * 0.4}-${r * 0.68}z" fill="#62b865" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M${x - r * 0.5} ${y - r * 0.8}q${r * 0.4}-${r * 0.12} ${r * 0.8} 0" fill="none" stroke="#fff" stroke-width="${r * 0.12}" stroke-linecap="round" opacity=".8"/>
  <circle id="earthBlink" cx="${x + r * 0.12}" cy="${y + r * 0.22}" r="${r * 0.07}" fill="#ffe27a" opacity="0"/>
  <g id="earthFace" style="display:none"><circle cx="${x - r * 0.3}" cy="${y - r * 0.05}" r="${r * 0.08}" fill="${O}"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.05}" r="${r * 0.08}" fill="${O}"/>
    <path d="M${x - r * 0.25} ${y + r * 0.2}q${r * 0.25} ${r * 0.25} ${r * 0.5} 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
    <g id="earthHand"><path d="M${x + r * 0.95} ${y + r * 0.1}q${r * 0.3}-${r * 0.1} ${r * 0.4}-${r * 0.5}" fill="none" stroke="#fffaf0" stroke-width="${r * 0.16}" stroke-linecap="round"/></g></g></g>`;
/** The grey Moon ground from `top` down, with a few small craters on it. */
const ground = (top, craters = []) => `<path d="M0 ${top}q140-22 300-8t320 6 404-10V768H0z" fill="#c9c6d6" ${st} stroke-width="5"/>
  <path d="M0 ${top + 70}q200-14 420 0t604-6V768H0z" fill="#b6b2c8"/>
  ${craters.map(([x, y, rx]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.28}" fill="#9d98b3" stroke="${O}" stroke-width="3"/><path d="M${x - rx * 0.8} ${y - rx * 0.06}q${rx * 0.8}-${rx * 0.22} ${rx * 1.6} 0" fill="none" stroke="#e4e1ee" stroke-width="3"/>`).join('')}`;
const ridge = (top) => `<path d="M0 ${top}l90-60 70 34 110-80 120 70 90-40 140 76 100-50 120 52 90-30 94 28v80H0z" fill="#8c86a8" ${st} stroke-width="4" opacity=".9"/>`;

// =====================================================================
//  Landing Crater
// =====================================================================
const ROCKET = { x: 170, y: GROUND + 60 };
/** Zibby's little rocket, mended by Papa Zib after the welcome party: it flies between Biscuit's
 *  garden and the Landing Crater. Bottom centre at (0,0); `#podFlame` shows while it flies. */
export const POD_FIXED = `<g transform="scale(.56)"><g class="rocket-flame" style="display:none" transform="translate(0,52)">${FLAME}</g>
  <path d="M-40-8l-22 22M40-8l22 22" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M-40-8l-22 22M40-8l22 22" stroke="#cfd4dc" stroke-width="4" stroke-linecap="round"/>
  ${POD_ART.replace('<path d="M-58-6l-18 10M58-6l18 10" stroke="#5a3a22" stroke-width="6" stroke-linecap="round"/>', '')}
  <path d="M-34-70l-4 10M30-40l8 4" stroke="#ffd54a" stroke-width="5" stroke-linecap="round"/></g>`;
export const POD_MOON = { x: 934, y: GROUND };
const landingArt = () => `
  ${space('L')}
  ${earth(150, 150, 66, 'L')}
  ${ridge(540)}
  ${ground(560, [[60, 612, 42], [700, 704, 40]])}
  <!-- Papa Zib's survey: a big crater with marker flags and a counting board -->
  <g id="bigCrater">
    <ellipse cx="610" cy="604" rx="150" ry="34" fill="#9d98b3" ${st} stroke-width="5"/>
    <ellipse cx="610" cy="610" rx="118" ry="22" fill="#7f7a9a"/>
    ${[[480, '#e2473b'], [560, '#ffd54a'], [660, '#62b865'], [740, '#4a90d9']].map(([x, c]) => `<path d="M${x} 600v-58" stroke="${O}" stroke-width="4"/><path d="M${x} 542l26 9-26 9z" fill="${c}" ${st} stroke-width="3"/>`).join('')}
    <rect x="520" y="420" width="180" height="104" rx="12" fill="#1b1640" ${st} stroke-width="5"/>
    <path d="M560 524l-14 74M660 524l14 74" stroke="${O}" stroke-width="6"/>
    <text x="610" y="462" text-anchor="middle" font-size="24" fill="#7fe0d8">CRATER</text><text x="610" y="500" text-anchor="middle" font-size="24" fill="#7fe0d8">COUNT</text>
  </g>
  <!-- the echo crater: small and deep -->
  <g id="echoCrater"><ellipse cx="400" cy="596" rx="56" ry="15" fill="#5b557a" ${st} stroke-width="4"/><ellipse cx="400" cy="599" rx="38" ry="8" fill="#2a2550"/></g>
  ${gemPile(60, 610, 'craterGems')}
  <!-- Zibby's rocket, landed -->
  <g id="moonRocket" transform="translate(${ROCKET.x},${ROCKET.y})">
    <path d="M-44-120l-36 62M44-120l36 62" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M-44-120l-36 62M44-120l36 62" stroke="#cfd4dc" stroke-width="5" stroke-linecap="round"/><path d="M-92-58h24M68-58h24" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
    ${rocketArt()}
  </g>
  <g id="moonPod" transform="translate(${POD_MOON.x},${POD_MOON.y})" style="display:none">${POD_FIXED}</g>
  <g id="slot-papa"></g>
  <g id="slot-biscuit"></g>`;

async function earthWave(game, root) {
  const face = root.querySelector('#earthFace'), blink = root.querySelector('#earthBlink'), hand = root.querySelector('#earthHand');
  if (!face || face.style.display === '') return;
  sfx('sparkle');
  face.style.display = '';
  if (hand) anim(hand, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-18deg)' }, { transform: 'rotate(0deg)' }, { transform: 'rotate(-18deg)' }, { transform: 'rotate(0deg)' }], { duration: 1600, origin: '213px 157px' });
  if (blink) anim(blink, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 1600 });
  if (game.biscuit) game.biscuit.react('wave');
  quip(game, pick(['biscuit_earth_hi', 'biscuit_earth_lighthouse']), 0.8);
  await wait(2200);
  face.style.display = 'none';
}
async function echo(game) {
  if (game.busy) return;
  await game.run(async () => {
    sfx('boing');
    if (game.biscuit) game.biscuit.react('bounce');
    await game.say(['biscuit_echo', 'biscuit_echo_back']);
  });
}
async function talkPapa(game) {
  const p = game.actors.papaZib;
  if (p) p.react('wave');
  if (!flag('metPapaZib')) { setFlag('metPapaZib'); await game.say(['papa_hi_01', 'papa_hi_02']); return; }
  await game.say(pick(['papa_again', 'papa_craters']));
}

const landingCrater = {
  ...BASE,
  entries: { default: [300, 1], skyWorkshop: [300, 1], blipVillage: [900, -1], garden: [690, 1] },
  art: landingArt,
  actors: [{ def: PAPA_ZIB, x: 800, y: GROUND, scale: 0.62, slot: '#slot-papa', dir: -1, when: () => flag('moonParty') }],
  update(root) { showGems(root, 'craterGems'); root.querySelector('#moonPod').style.display = flag('podFixed') ? '' : 'none'; },
  exits: [
    { dir: 'up', to: 'skyWorkshop', rect: [ROCKET.x - 70, 300, 140, 320], walkX: 290,
      async go(game) {
        await game.say('biscuit_rocket_home');
        await rocketUp(game, game.root.querySelector('#moonRocket'), ROCKET.x, ROCKET.y, 'skyWorkshop');
      } },
    { dir: 'right', to: 'blipVillage' },
  ],
  hotspots: [
    { id: 'earth', rect: [70, 70, 160, 160], surprise: earthWave },
    { id: 'echo', rect: [340, 570, 120, 52], walkX: 470, surprise: echo },
    { id: 'craterCount', rect: [460, 410, 300, 220], walkX: 470, async do(game) { if (!flag('moonParty')) { await game.say('biscuit_crater_wait'); return; } await game.puzzle('craterCount'); } },
    { id: 'papaZib', rect: [740, 450, 120, 190], walkX: 700, when: () => flag('moonParty'), do: talkPapa },
    gemSpot('craterGems', [14, 576, 92, 60], 60, 606),
    { id: 'pod', rect: [884, 556, 104, 92], walkX: 860, when: () => flag('podFixed'),
      async do(game) {
        await game.say('biscuit_pod_home');
        await rocketUp(game, game.root.querySelector('#moonPod'), POD_MOON.x, POD_MOON.y, 'garden');
      } },
  ],
  next() {
    if (!flag('moonParty')) return 'exit-blipVillage';
    if (!flag('metPapaZib')) return 'papaZib';
    return null;
  },
  async onEnter(game, from) {
    if (from === 'garden') {
      await rocketDown(game, game.root.querySelector('#moonPod'), POD_MOON.x, POD_MOON.y);
      await game.say('biscuit_moon_back');
      return;
    }
    if (from !== 'skyWorkshop') return;
    await rocketDown(game, game.root.querySelector('#moonRocket'), ROCKET.x, ROCKET.y);
    if (flag('moonArrived')) { await game.say('biscuit_moon_back'); return; }
    setFlag('moonArrived');
    saveState(game.state);
    await game.say(['biscuit_moon_arrive', 'biscuit_moon_hop']);
    // Zibby pops out of Rolly and zips off to find the family
    const b = game.biscuit;
    const z = game.makeActor(ZIBBY, game.root.querySelector('#slot-biscuit'), b.x - 60, GROUND - 10, 0.55);
    sfx('blip'); setTimeout(() => sfx('blip'), 160);
    z.react('dance');
    await game.say(['zibby_moon_home', 'biscuit_follow_zibby']);
    z.face(1);
    sfx('whoosh');
    const x0 = z.x;
    await tween(1300, (t) => z.setPos(x0 + (1100 - x0) * t, GROUND - 10 - Math.abs(Math.sin(t * Math.PI * 3)) * 110, 0.55), (t) => t);
    z.node.style.display = 'none';
  },
};

// =====================================================================
//  Blip Village
// =====================================================================
const dome = (cx, w, h, c, top = 600) => `<path d="M${cx - w / 2} ${top}v-${h * 0.35}q0-${h * 0.65} ${w / 2}-${h * 0.65}t${w / 2} ${h * 0.65}v${h * 0.35}z" fill="${c}" ${st} stroke-width="5"/>
  <path d="M${cx - w * 0.3} ${top - h * 0.62}q${w * 0.12}-${h * 0.18} ${w * 0.3}-${h * 0.22}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>`;
const BLIPS = [[262, 0], [300, 1], [338, 2], [376, 3], [282, 4]];
const villageArt = () => `
  ${space('V')}
  ${earth(900, 104, 38, 'V')}
  ${ridge(520)}
  ${ground(560, [[530, 704, 34]])}
  <!-- the Zibs' house: a round lavender dome with an antenna -->
  <g id="zibHouse">
    ${dome(110, 190, 250, '#c9b3f5')}
    <path d="M110 350v-50" stroke="${O}" stroke-width="5"/><circle cx="110" cy="294" r="11" fill="#ffe27a" ${st} stroke-width="3" class="twinkle"/>
    <path d="M78 600v-74q32-34 64 0v74z" fill="#7a5ab8" ${st} stroke-width="5"/><circle cx="132" cy="566" r="5" fill="#ffe27a" ${st} stroke-width="2"/>
    <circle cx="56" cy="460" r="22" fill="#bfe6ff" ${st} stroke-width="4"/><circle cx="164" cy="460" r="22" fill="#bfe6ff" ${st} stroke-width="4"/>
    ${sign(110, 380, 120, 'THE ZIBS', '#ffe27a', 18)}
  </g>
  <!-- the Blips, who love to stack -->
  <g id="blips">${BLIPS.map(([x, c], i) => `<g class="blipOne" data-i="${i}" transform="translate(${x},${i === 4 ? 590 : 600})">${blip(BLIP_COLORS[c], i)}</g>`).join('')}</g>
  <!-- Zorp's Cosmic Closet -->
  <g id="closet">
    ${dome(486, 170, 260, '#4fd0c4')}
    <rect x="440" y="500" width="92" height="100" rx="10" fill="#1b1640" ${st} stroke-width="5"/>
    ${[[456, 520, '#ffb3e0'], [486, 512, '#ffe27a'], [516, 520, '#9be7ff']].map(([x, y, c]) => `<path d="M${x - 12} ${y}h24l6 50h-36z" fill="${c}" ${st} stroke-width="3"/>`).join('')}
    <path d="${STAR(486, 370, 18)}" fill="#ffe27a" ${st} stroke-width="3"/>
    ${sign(486, 432, 160, 'COSMIC CLOSET', '#ffe27a', 17)}
  </g>
  <!-- the Glow-o-Matic: a glass capsule on pipes -->
  <g id="glowMatic">
    <rect x="584" y="560" width="72" height="40" rx="8" fill="#9aa1ad" ${st} stroke-width="4"/>
    <rect x="590" y="430" width="60" height="130" rx="30" fill="#e9f8ff" fill-opacity=".7" ${st} stroke-width="5"/>
    <g class="pulse" style="transform-origin:620px 495px"><circle cx="620" cy="495" r="18" fill="#fff6a8"/><circle cx="620" cy="495" r="9" fill="#ffe27a"/></g>
    <path d="M590 470h-14v100h8M650 470h14v100h-8" fill="none" stroke="${O}" stroke-width="6"/><path d="M590 470h-14v100h8M650 470h14v100h-8" fill="none" stroke="#c9a15a" stroke-width="3"/>
    <rect x="584" y="400" width="72" height="34" rx="8" fill="#ffb3e0" ${st} stroke-width="4"/><text x="620" y="424" text-anchor="middle" font-size="16" fill="${O}">GLOW</text>
  </g>
  <!-- Mayor Glorp's name-tag board (Alien Word Decoder) -->
  <g id="nameBoard">
    <path d="M700 600v-210M820 600v-210" stroke="${O}" stroke-width="7"/>
    <rect x="680" y="360" width="160" height="150" rx="14" fill="#fff3d6" ${st} stroke-width="5"/>
    ${[[712, 392, 'zib'], [796, 410, 'vop'], [730, 458, 'plok'], [800, 476, 'glim']].map(([x, y, w], i) => `<rect x="${x - 30}" y="${y - 20}" width="60" height="32" rx="8" fill="${BLIP_COLORS[i]}" stroke="${O}" stroke-width="2.500"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-size="18" fill="${O}">${w}</text>`).join('')}
    ${sign(760, 344, 140, 'NAME TAGS', '#7fe0d8', 17)}
  </g>
  <!-- Vendo, the vending machine with a face -->
  <g id="vendo">
    <rect x="852" y="400" width="96" height="200" rx="14" fill="#e2473b" ${st} stroke-width="5"/>
    <rect x="864" y="414" width="72" height="104" rx="8" fill="#bfe6ff" ${st} stroke-width="4"/>
    ${[0, 1, 2].map((r) => [0, 1].map((c) => `<circle cx="${884 + c * 32}" cy="${434 + r * 32}" r="10" fill="${BLIP_COLORS[(r * 2 + c) % 6]}" ${st} stroke-width="2.500"/>`).join('')).join('')}
    <g id="vendoFace"><circle cx="884" cy="544" r="6" fill="${O}"/><circle cx="916" cy="544" r="6" fill="${O}"/><path id="vendoMouth" d="M886 566q14 10 28 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/></g>
    <rect x="874" y="578" width="52" height="14" rx="4" fill="#1b1640"/>
    <!-- crystals stuck in Vendo's tray -->
    <g transform="translate(900,592) scale(.6)">${gemPile(0, 0, 'villageGems')}</g>
  </g>
  <g id="slot-zibby"></g>
  <g id="slot-zorp"></g>
  <g id="slot-mayor"></g>
  <g id="slot-biscuit"></g>`;

const JOKES = ['vendo_joke_1', 'vendo_joke_2', 'vendo_joke_3', 'vendo_joke_4', 'vendo_joke_5', 'vendo_joke_6'];
const vendoBump = (root) => { const v = root.querySelector('#vendo'); sfx('click'); if (v) anim(v, [{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }], { duration: 300 }); };
async function vendoJoke(game, root) {
  if (game.busy) return;
  await game.run(async () => {
    vendoBump(root);
    const n = (game.state.vendoJoke || 0) % JOKES.length;
    game.state.vendoJoke = n + 1;
    const mouth = root.querySelector('#vendoMouth');
    const flap = setInterval(() => { if (mouth) mouth.setAttribute('d', mouth.getAttribute('d').includes('q14 10') ? 'M886 562q14 16 28 0' : 'M886 566q14 10 28 0'); }, 160);
    try { await game.say(JOKES[n]); } finally { clearInterval(flap); if (mouth) mouth.setAttribute('d', 'M886 566q14 10 28 0'); }
    if (game.biscuit) game.biscuit.react('dance');
    sfx('boing');
  });
}
async function blipTower(game, root) {
  if (game.busy) return;
  const bs = [...root.querySelectorAll('.blipOne')];
  if (!bs.length || bs[0].stacking) return;
  bs[0].stacking = true;
  await game.run(async () => {
    sfx('blip');
    // hop onto each other's heads, one by one, into a wobbly tower
    for (let i = 1; i < bs.length; i++) {
      const [x0, y0] = [BLIPS[i][0], i === 4 ? 590 : 600];
      const tx = 300, ty = 600 - i * 50;
      sfx('pop');
      await tween(260, (t) => bs[i].setAttribute('transform', `translate(${x0 + (tx - x0) * t},${y0 + (ty - y0) * t - Math.sin(t * Math.PI) * 60})`));
    }
    await tween(260, (t) => bs[0].setAttribute('transform', `translate(${262 + (300 - 262) * t},600)`));
    const g = root.querySelector('#blips');
    sfx('tada');
    sparkles(stage.fx, 300, 360, 10, 80);
    await anim(g, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0deg)' }], { duration: 900, origin: '300px 600px' });
    await game.say('biscuit_blip_tower');
    await wait(400);
    // ...and tumble back down
    sfx('boing');
    await tween(500, (t) => bs.forEach((b, i) => { const [x, y] = [BLIPS[i][0], i === 4 ? 590 : 600]; const ty = 600 - i * 50; b.setAttribute('transform', `translate(${300 + (x - 300) * t},${ty + (y - ty) * t})`); }));
    bs[0].stacking = false;
  });
}
function zibbyMoonHint() {
  if (!flag('metMayor')) return 'zibby_moon_hint_mayor';
  if (!flag('seenCloset')) return 'zibby_moon_hint_closet';
  if (!flag('metMamaZib')) return 'zibby_moon_hint_caves';
  if (!flag('metPapaZib')) return 'zibby_moon_hint_papa';
  if (!flag('crystals_craterGems') || !flag('crystals_villageGems') || !flag('crystals_caveGems')) return 'zibby_moon_hint_gems';
  return pick(['zibby_moon_hint_play', 'zibby_moon_hint_visit']);
}
async function tapZibby(game) {
  const z = game.actors.zibby;
  sfx('blip'); setTimeout(() => sfx('blip'), 160);
  if (z) z.react('dance');
  await game.say(['zibby_moon_chirp', zibbyMoonHint()]);
}
async function talkMayor(game) {
  const m = game.actors.mayorGlorp;
  if (m) m.react('wave');
  if (!flag('metMayor')) { setFlag('metMayor'); await game.say(['mayor_hi_01', 'mayor_hi_02']); return; }
  await game.say(pick(['mayor_again', 'mayor_names']));
}

/** The welcome party, the first time Biscuit reaches Blip Village. */
async function welcomeParty(game) {
  setFlag('moonParty');
  saveState(game.state);
  const root = game.root;
  const slot = root.querySelector('#slot-zibby');
  const zibby = game.makeActor(ZIBBY, slot, 210, GROUND - 10, 0.55).face(1);
  const mama = game.makeActor(MAMA_ZIB, slot, 280, GROUND, 0.58).face(-1);
  const papa = game.makeActor(PAPA_ZIB, slot, 350, GROUND, 0.62).face(-1);
  mama.node.style.opacity = 0; papa.node.style.opacity = 0;
  await game.say('biscuit_village_arrive');
  // the Zibs come out of their house
  sfx('click');
  await Promise.all([mama, papa].map((p) => anim(p.node, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'forwards' })));
  zibby.react('dance'); mama.react('dance'); papa.react('dance');
  await game.say(['zibby_family', 'mama_party', 'papa_party']);
  // the party: confetti stars, the Blips bounce, Mayor Glorp's speech
  sfx('tada');
  const fx = el('g', {}, stage.fx);
  const bits = Array.from({ length: 36 }, (_, i) => S(`<path d="${STAR(0, 0, 9)}" fill="${BLIP_COLORS[i % 6]}" stroke="${O}" stroke-width="2"/>`, {}, fx));
  const seed = bits.map(() => [rand(0, 1024), rand(-300, -20), rand(0.6, 1.4), rand(-1, 1)]);
  const fall = tween(3200, (t) => bits.forEach((b, i) => { const [x, y, k, w] = seed[i]; b.setAttribute('transform', `translate(${x + Math.sin(t * 8 + i) * 30 * w},${y + t * 900 * k}) rotate(${t * 360 * w})`); }), (t) => t);
  root.querySelectorAll('.blipOne').forEach((b, i) => b.firstElementChild && anim(b.firstElementChild, [{ transform: 'translateY(0)' }, { transform: 'translateY(-34px)' }, { transform: 'translateY(0)' }], { duration: 500, iterations: 4, delay: i * 90 }));
  if (game.actors.mayorGlorp) game.actors.mayorGlorp.react('dance');
  await game.say(['mayor_party_01', 'mayor_party_02']);
  await fall;
  fx.remove();
  await pay(10, { x: 760, y: 420 }, 'crystals');
  await game.say(['mayor_party_03', 'biscuit_party_thanks']);
  // Mama and Papa head off to their favourite places
  await game.say(['mama_party_bye', 'papa_party_bye']);
  await Promise.all([mama, papa].map((p) => anim(p.node, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' })));
  mama.destroy(); papa.destroy();
  delete game.actors.mamaZib; delete game.actors.papaZib;
  zibby.destroy();
  // Zibby stays in the village from now on (a scene actor)
  const { refreshScene } = await import('../engine/scenes.js');
  const z = game.makeActor(ZIBBY, slot, 210, GROUND - 10, 0.55).face(1);
  game.actors.zibby = z;
  refreshScene();
}

const blipVillage = {
  ...BASE,
  entries: { default: [90, 1], landingCrater: [90, 1], crystalCaves: [920, -1] },
  art: villageArt,
  actors: [
    { def: ZIBBY, x: 214, y: GROUND - 10, scale: 0.55, slot: '#slot-zibby', dir: 1, when: () => flag('moonParty') },
    { def: ZORP, x: 540, y: GROUND, scale: 0.58, slot: '#slot-zorp', dir: -1 },
    { def: MAYOR_GLORP, x: 790, y: GROUND, scale: 0.6, slot: '#slot-mayor', dir: -1 },
  ],
  update(root) { showGems(root, 'villageGems'); },
  exits: [
    { dir: 'left', to: 'landingCrater' },
    { dir: 'right', to: 'crystalCaves' },
  ],
  hotspots: [
    { id: 'blips', rect: [236, 540, 170, 70], surprise: blipTower },
    { id: 'zibHouse', rect: [20, 340, 180, 260], walkX: 160, async do(game) { await game.say(flag('moonParty') ? 'biscuit_zib_house' : 'biscuit_zib_house_first'); } },
    { id: 'zibby', rect: [170, 560, 80, 80], walkX: 290, when: () => flag('moonParty'), do: tapZibby },
    { id: 'closet', rect: [410, 340, 150, 260], walkX: 420, async do(game) { if (game.actors.zorp) game.actors.zorp.react('wave'); await cosmicCloset(ZORP); } },
    { id: 'zorp', rect: [500, 470, 90, 170], walkX: 440, async do(game) { if (game.actors.zorp) game.actors.zorp.react('wave'); await cosmicCloset(ZORP); } },
    { id: 'glowMatic', rect: [576, 396, 96, 210], walkX: 560,
      async do(game) { if (game.actors.zorp) game.actors.zorp.react('wave'); await glowShop(ZORP); } },
    { id: 'nameBoard', rect: [676, 330, 168, 190], walkX: 680, async do(game) { await game.puzzle('alienWordDecoder'); } },
    { id: 'mayorGlorp', rect: [740, 440, 110, 200], walkX: 700, do: talkMayor },
    { id: 'vendo', rect: [850, 396, 100, 206], walkX: 820, surprise: vendoJoke },
    gemSpot('villageGems', [860, 520, 80, 82], 900, 590, (g) => vendoBump(g.root)),
  ],
  next() {
    if (!flag('metMayor')) return 'mayorGlorp';
    if (!flag('seenCloset')) return 'closet';
    if (!flag('seen_crystalCaves')) return 'exit-crystalCaves';
    return null;
  },
  async onEnter(game) {
    if (!flag('moonParty')) await welcomeParty(game);
  },
};

// =====================================================================
//  Crystal Caves
// =====================================================================
const CRYS = [[874, 470, 1, '#b5a6ff'], [912, 446, 1.3, '#7fe0d8'], [952, 474, 1, '#ffb3e0'], [990, 456, 1.2, '#b5a6ff'], [930, 500, 0.8, '#ffe27a']];
const crystal = (x, y, k, c, i) => `<g class="crys" data-i="${i}"><path d="M${x} ${y - 70 * k}l${20 * k} ${30 * k}-${6 * k} ${40 * k}h-${28 * k}l-${6 * k}-${40 * k}z" fill="${c}" ${st} stroke-width="4"/>
  <path d="M${x} ${y - 70 * k}l-${5 * k} ${30 * k} ${5 * k} ${40 * k}" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/></g>`;
const cavesArt = () => `
  <rect width="1024" height="768" fill="#1d1640"/>
  <!-- the cave mouth, with the starry sky outside -->
  <path d="M0 0h1024v768H0z" fill="#2e2460"/>
  <path d="M-10 120q120-110 300-90q160-40 300 10q200-40 444 40v-90H-10z" fill="#1d1640" ${st} stroke-width="5"/>
  ${[[40, 260], [70, 420], [980, 300], [960, 200]].map(([x, y]) => `<path d="M${x - 30} ${y}q30-40 60 0q-30 30-60 0z" fill="#3b2f78" opacity=".7"/>`).join('')}
  <path d="M0 560q160-26 330-12t340 4 354-6V768H0z" fill="#4a3d8f" ${st} stroke-width="5"/>
  <path d="M0 640q240-10 520 0t504-6V768H0z" fill="#3b2f78"/>
  <!-- stalactites -->
  ${[[150, 60, 60], [380, 40, 80], [520, 50, 50], [760, 60, 70], [880, 70, 44]].map(([x, y, h]) => `<path d="M${x - 18} ${y}l18 ${h}l18-${h}z" fill="#3b2f78" ${st} stroke-width="4"/>`).join('')}
  <!-- Mama Zib's star chart on the wall (Star Connect) -->
  <g id="starChart">
    <rect x="60" y="170" width="300" height="250" rx="22" fill="#1b1640" ${st} stroke-width="5"/>
    ${[[110, 230], [170, 290], [230, 250], [290, 330], [200, 370], [130, 340]].map(([x, y], i, a) => `${i ? `<line x1="${a[i - 1][0]}" y1="${a[i - 1][1]}" x2="${x}" y2="${y}" stroke="#ffe27a" stroke-width="4" opacity=".7"/>` : ''}<path d="${STAR(x, y, 11)}" fill="#fff3a0" stroke="${O}" stroke-width="2.500"/>`).join('')}
    ${sign(210, 160, 170, 'STAR CHART', '#7fe0d8', 18)}
  </g>
  <!-- the great crystal clock (Moon Clock) -->
  <g id="moonClock">
    <path d="M664 520v-80h32v80z" fill="#8a7ae0" ${st} stroke-width="5"/>
    <path d="M610 560l20-50h100l20 50z" fill="#6e5fc8" ${st} stroke-width="5"/>
    ${clock([10, 10], 680, 330, 120)}
  </g>
  <!-- glowing crystals on a ledge -->
  <path d="M840 500q90-20 184-6v40H840z" fill="#3b2f78" ${st} stroke-width="4"/>
  <g id="crystals">${CRYS.map(([x, y, k, c], i) => crystal(x, y, k, c, i)).join('')}</g>
  ${gemPile(560, 606, 'caveGems')}
  <g id="slot-mama"></g>
  <g id="slot-biscuit"></g>`;

const CHIME = [0, 2, 4, 7, 5];   // scale notes
async function chime(game, root) {
  const cs = [...root.querySelectorAll('.crys')];
  cs.forEach((c, i) => setTimeout(() => {
    sfx('note', CHIME[i]);
    anim(c, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.8)' }, { filter: 'brightness(1)' }], { duration: 500 });
  }, i * 160));
  sparkles(stage.fx, 930, 440, 8, 90);
  quip(game, 'biscuit_crystal_song', 0.5);
}
async function talkMama(game) {
  const m = game.actors.mamaZib;
  if (m) m.react('wave');
  if (!flag('metMamaZib')) { setFlag('metMamaZib'); await game.say(['mama_hi_01', 'mama_hi_02']); return; }
  await game.say(pick(['mama_again', 'mama_stars', 'mama_clock']));
}

const crystalCaves = {
  ...BASE,
  entries: { default: [200, 1], blipVillage: [90, 1] },
  art: cavesArt,
  actors: [{ def: MAMA_ZIB, x: 440, y: GROUND, scale: 0.58, slot: '#slot-mama', dir: 1 }],
  update(root) { showGems(root, 'caveGems'); },
  exits: [{ dir: 'left', to: 'blipVillage' }],
  hotspots: [
    { id: 'starChart', rect: [56, 140, 310, 290], walkX: 220, async do(game) { await game.puzzle('starConnect'); } },
    { id: 'moonClock', rect: [550, 190, 260, 380], walkX: 580, async do(game) { await game.puzzle('moonClock'); } },
    { id: 'mamaZib', rect: [390, 440, 110, 200], walkX: 350, do: talkMama },
    { id: 'crystals', rect: [840, 360, 184, 150], walkX: 860, surprise: chime },
    gemSpot('caveGems', [514, 570, 92, 56], 560, 600),
  ],
  next() {
    if (!flag('metMamaZib')) return 'mamaZib';
    return null;
  },
  async onEnter(game) {
    if (!flag('cavesHi')) { setFlag('cavesHi'); await wait(200); await game.say('biscuit_caves_arrive'); }
  },
};

export default { landingCrater, blipVillage, crystalCaves };

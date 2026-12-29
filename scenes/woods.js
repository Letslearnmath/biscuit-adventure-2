// The Whispering Woods and the Witch Hut.
//
//                    Hut inside (Potion Brewing, Spell Casting)
//                          │ in
//   Woods ──(5 right moves)── Witch Hut clearing (Hazel, Rocket Fins) ──mossy gate── Park
//     │ up from the Park                                                 (a shortcut once solved)
//
// The Woods is one screen that loops: every move redraws the same trees with one small marker
// changed (the Woods loop in the design doc). A right move goes one step further in; a wrong
// move goes back to step 0 with a giggling breeze; 3 wrong moves, or any move down, end in the
// Park. The path is the same in every game (data/words.js WOODS_PATH):
//   up at the thin rock, right at the kookaburra, up past the red mushroom ring,
//   left at the hollow log, up by the sleepy owl.
// The Bottle Map (found on the Beach) shows the path as a reading puzzle.
// Hazel gives the Shrinking Potion (3 visits of Potion Brewing), the Magic Wand (3 visits of
// Spell Casting) and then the Wishing Snow Globe (teleporting).
import { S, el, anim, tween, wait, rand, sparkles, pick } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { flag, setFlag } from '../engine/quests.js';
import { addItem, hasItem, setItemUse, setItemDrop, pocketNode } from '../engine/inventory.js';
import { pay } from '../engine/wallet.js';
import { gotoScene, currentScene } from '../engine/scenes.js';
import { stopSpeech } from '../engine/speech.js';
import { say, Wd } from '../engine/dialogue.js';
import { speak } from '../engine/speech.js';
import { burst } from '../engine/fireworks.js';
import { WOODS_PATH } from '../data/words.js';
import { HAZEL } from '../characters/woods.js';
import { O, st, cloud, tuft, coinPile, bush } from './parts.js';

const quip = (game, id, chance = 0.5) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const GROUND = 650, SCALE = 0.78;
const owned = (id) => hasItem(id) || game.state.chest.includes(id);

// =====================================================================
//  Little pictures shared by the Woods screens and the Bottle Map
// =====================================================================
/** Each is drawn with its base at (0,0); `odd` is the path marker, the plain one is everywhere. */
export const MARK = {
  rock: (odd) => (odd
    ? `<path d="M-14 0q-6-50 4-92q10-8 18 0q8 44 6 92z" fill="#a9a9a0" ${st}/><path d="M-4-80q2 30 0 60" stroke="#8a8a80" stroke-width="3" fill="none"/>`
    : `<path d="M-38 0q-4-36 34-40q40 2 40 40z" fill="#a9a9a0" ${st}/><path d="M-14-24q10-6 20 0" stroke="#8a8a80" stroke-width="3" fill="none"/>`),
  bird: (odd) => (odd
    ? `<g class="kooka"><path d="M-24 0q-16-30 8-44q30-8 38 18q4 22-14 26z" fill="#e9ddc6" ${st} stroke-width="3"/>
        <path d="M-20-6q-8-24 10-34q14 6 10 30z" fill="#8a6a4c" ${st} stroke-width="3"/><path d="M-26-4l-22 24 14-2z" fill="#6a5038" ${st} stroke-width="3"/>
        <circle cx="4" cy="-38" r="16" fill="#f1e8d6" ${st} stroke-width="3"/><path d="M-4-48q10-10 20-2" stroke="#8a6a4c" stroke-width="6" fill="none"/>
        <path d="M18-38l26 4-26 6z" fill="#5a4a3a" ${st} stroke-width="2.500"/><circle cx="8" cy="-40" r="3" fill="${O}"/>
        <path d="M-6 0v8M6 0v8" stroke="${O}" stroke-width="3"/></g>`
    : ''),
  mushrooms: (odd) => (odd
    ? Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2, x = Math.cos(a) * 54, y = Math.sin(a) * 16;
      return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><rect x="-4" y="-14" width="8" height="14" rx="3" fill="#fffaf0" ${st} stroke-width="2.500"/>
        <path d="M-14-12q14-22 28 0z" fill="#e2473b" ${st} stroke-width="2.500"/><circle cx="-4" cy="-17" r="2.200" fill="#fff"/><circle cx="5" cy="-15" r="1.800" fill="#fff"/></g>`; }).join('')
    : [[-18, 0, 1], [14, 4, 0.8]].map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-5" y="-20" width="10" height="20" rx="3" fill="#f1e8d6" ${st} stroke-width="3"/>
        <path d="M-18-16q18-26 36 0z" fill="#a8713f" ${st} stroke-width="3"/></g>`).join('')),
  log: (odd) => `<rect x="-70" y="-44" width="140" height="44" rx="10" fill="#8a5a34" ${st}/><path d="M-50-30h50M-30-14h60" stroke="#6b4423" stroke-width="3"/>
    <ellipse cx="70" cy="-22" rx="14" ry="22" fill="${odd ? '#2a1a0c' : '#e8c890'}" ${st}/>
    ${odd ? '<ellipse cx="70" cy="-22" rx="7" ry="12" fill="#bfe6a0"/>' : `<ellipse cx="70" cy="-22" rx="7" ry="12" fill="none" stroke="#a8713f" stroke-width="2.500"/>`}
    <path d="M-40-44q4-12 14-10" stroke="#4f9d52" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  owl: (odd) => `<ellipse cx="0" cy="0" rx="26" ry="32" fill="#2a1a0c" ${st}/>
    ${odd ? `<g class="owl"><path d="M-22 26q-4-44 22-48q26 4 22 48z" fill="#a8845c" ${st} stroke-width="3"/><path d="M-20-12l-4-14 12 8M20-12l4-14-12 8" fill="#a8845c" ${st} stroke-width="2.500"/>
      <circle cx="-9" cy="-6" r="8" fill="#f1e8d6" ${st} stroke-width="2"/><circle cx="9" cy="-6" r="8" fill="#f1e8d6" ${st} stroke-width="2"/>
      <path d="M-14-6q5 4 10 0M4-6q5 4 10 0" stroke="${O}" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M-3 2l3 6 3-6z" fill="#f6a52c" ${st} stroke-width="2"/>
      <path d="M-12 14q12 8 24 0" stroke="#8a6a4c" stroke-width="3" fill="none"/></g>` : ''}`,
};

// =====================================================================
//  The Woods loop
// =====================================================================
let step = 0, wrong = 0, cameBy = null, blown = false;
/** True once, right after the breeze has carried Biscuit back to the Park (hollow.js asks). */
export function consumeBlown() { const b = blown; blown = false; return b; }

const trunk = (x, y0, y1, w, c = '#5e3f24') => `<path d="M${x - w / 2} ${y1}q-6-${(y1 - y0) / 2} 4-${y1 - y0}h${w - 8}q10 ${(y1 - y0) / 2} 4 ${y1 - y0}z" fill="${c}" ${st}/>`;
const crown = (x, y, r, c = '#2f5b3c') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${st}/>`;
const woodsArt = () => `
  <rect width="1024" height="768" fill="#28503a"/>
  <path d="M0 0h1024v300H0z" fill="#3c6b4a"/>
  <!-- far trees, then light beams -->
  ${[40, 170, 250, 420, 600, 690, 820, 980].map((x, i) => trunk(x, 80, 470, 26 + (i % 3) * 6, '#3a5a3e')).join('')}
  ${[[60, 70, 110], [240, 40, 120], [470, 30, 130], [700, 50, 120], [930, 60, 120]].map(([x, y, r]) => crown(x, y, r, '#24492f')).join('')}
  <path d="M380 0l60 0-140 520h-60zM620 0h40l90 520h-50z" fill="#fff8c8" opacity=".12"/>
  <!-- the forest floor and the four paths -->
  <path d="M0 450q260-30 512-20t512 20v318H0z" fill="#4f7f45"/>
  <path d="M0 520q240 20 460 20l12-110h80l12 110q220 0 448-20v80q-240-14-440-4l-24 50q-80 120-170 222H60q100-100 168-200q-120-6-228 6z" fill="#c9b98a"/>
  <path d="M484 430h56l4 24h-64z" fill="#b5a576"/>
  <!-- near trees: the owl tree by the up path and the kookaburra tree on the right -->
  ${trunk(340, 120, 520, 56)}
  ${trunk(880, 100, 540, 64)}
  <path d="M856 320q-60-6-110 10" fill="none" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M856 320q-60-6-110 10" fill="none" stroke="#5e3f24" stroke-width="11" stroke-linecap="round"/>
  ${trunk(70, 60, 560, 70)}
  ${[[330, 110, 110], [70, 70, 120], [880, 90, 120], [620, 60, 90]].map(([x, y, r]) => crown(x, y, r)).join('')}
  ${[[300, 150, 50], [380, 140, 56], [840, 140, 56], [930, 150, 52], [30, 130, 60], [120, 120, 54]].map(([x, y, r]) => crown(x, y, r, '#356a45')).join('')}
  ${bush(760, 520, 0.9, '#3f7f4a')}${bush(990, 600, 0.9, '#3f7f4a')}
  <!-- the markers: on each step one of them is the odd one -->
  <g transform="translate(408,488)">${MARK.rock(step === 0)}</g>
  <g id="w-bird" transform="translate(792,322) scale(1.35)">${MARK.bird(step === 1)}</g>
  <g transform="translate(626,500)">${MARK.mushrooms(step === 2)}</g>
  <g transform="translate(236,578)">${MARK.log(step === 3)}</g>
  <g id="w-owl" transform="translate(340,300) scale(1.35)">${MARK.owl(step === 4)}</g>
  ${tuft(300, 640, 0.4)}${tuft(720, 620, 1.2)}${tuft(980, 680, 0.8)}
  <g id="slot-biscuit"></g>
  <g id="w-leaves"></g>`;

/** The giggling breeze: leaves whirl across the screen. */
async function breeze(root, back = false) {
  sfx('giggle');
  const box = root.querySelector('#w-leaves') || root;
  const leaves = Array.from({ length: 9 }, (_, i) => S(`<path d="M0-10q12 0 10 12q-12 2-10-12z" fill="${['#9bd36a', '#f6b23c', '#6dbb5a'][i % 3]}" stroke="${O}" stroke-width="2"/>`, {}, box));
  await tween(1400, (t) => leaves.forEach((l, i) => {
    const x = back ? 1100 - t * 1300 + i * 40 : -80 + t * 1300 - i * 40, y = 300 + i * 38 + Math.sin(t * 9 + i) * 40;
    l.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(t * 720 + i * 40).toFixed(0)})`);
  }), (t) => t);
  leaves.forEach((l) => l.remove());
}

async function move(g, dir) {
  if (WOODS_PATH[step].dir === dir) {
    step++;
    if (step === WOODS_PATH.length) {
      step = 0; wrong = 0;
      setFlag('woodsSolved');
      await gotoScene('witchHut', 'woods', 'up');
      return;
    }
    cameBy = { dir, ok: true };
  } else {
    step = 0; wrong++;
    if (wrong >= 3) {
      wrong = 0; blown = true;
      await breeze(g.root);
      await gotoScene('park', 'woods', 'down');
      return;
    }
    cameBy = { dir, ok: false };
  }
  await gotoScene('woods', 'woods', dir);
}

const birdLaugh = async (game, root) => {
  const b = root.querySelector('#w-bird .kooka');
  if (!b) return;
  sfx('kooka');
  await anim(b, [0, -12, 8, -10, 6, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1000, origin: '50% 100%' });
};
const markSpot = (id, k, rect, line, surprise) => ({
  id, rect, when: () => step === k,
  async surprise(game, root) { if (surprise) surprise(game, root); else sfx('pop'); if (!game.busy) game.run(() => game.say(line)); },
});

const woods = {
  area: 'woods', ground: GROUND + 10, scale: SCALE,
  get entries() {
    const d = cameBy && cameBy.dir;
    return { woods: d === 'left' ? [914, -1] : d === 'right' ? [110, 1] : [512, 1], witchHut: [512, 1] };
  },
  art: woodsArt,
  exits: [
    { dir: 'down', to: 'park', rect: [20, 640, 170, 110], walkX: 110, go: async (g) => { step = 0; wrong = 0; await gotoScene('park', 'woods', 'down'); } },
    { dir: 'left', to: 'woods-left', go: (g) => move(g, 'left') },
    { dir: 'right', to: 'woods-right', go: (g) => move(g, 'right') },
    { dir: 'up', to: 'woods-up', rect: [448, 330, 128, 140], walkX: 512, go: (g) => move(g, 'up') },
  ],
  hotspots: [
    markSpot('w-rock', 0, [380, 390, 60, 100], 'biscuit_woods_rock'),
    markSpot('w-kooka', 1, [730, 240, 120, 100], 'biscuit_woods_bird', birdLaugh),
    markSpot('w-ring', 2, [566, 470, 120, 50], 'biscuit_woods_mushrooms'),
    markSpot('w-log', 3, [160, 524, 170, 60], 'biscuit_woods_log'),
    markSpot('w-owlspot', 4, [300, 250, 80, 100], 'biscuit_woods_owl', () => sfx('hoot')),
  ],
  next() { return ['w-rock', 'w-kooka', 'w-ring', 'w-log', 'w-owlspot'][step]; },
  async onEnter(game, from) {
    if (from !== 'woods') {
      step = 0; wrong = 0; cameBy = null;
      if (from === 'park' && !flag('woodsIntro')) {
        setFlag('woodsIntro');
        await wait(300);
        await game.say('biscuit_woods_arrive');
        await game.say(owned('bottleMap') ? 'biscuit_woods_map' : 'biscuit_woods_nomap');
      }
      return;
    }
    const came = cameBy; cameBy = null;
    if (!came) return;
    if (came.ok) {
      sfx('chime');
      if (step === 1) setTimeout(() => game.root && birdLaugh(game, game.root), 300);
      if (Math.random() < 0.35) await game.say(pick(['biscuit_woods_right_01', 'biscuit_woods_right_02']));
    } else {
      await breeze(game.root, came.dir === 'left');
      if (game.biscuit) game.biscuit.react('tilt');
      await game.say(pick(['biscuit_woods_wrong_01', 'biscuit_woods_wrong_02']));
    }
  },
};

// =====================================================================
//  Shared: hidden coins and Hazel's rewards
// =====================================================================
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
//  Witch Hut clearing
// =====================================================================
const teapot = (x, y) => `<g transform="translate(${x},${y}) scale(.9)">
  <path d="M-40 0l-8 14M40 0l8 14M0 4v12" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
  <path d="M-46-58q-30 0-26 26q4 18 26 18" fill="none" stroke="${O}" stroke-width="10"/><path d="M-46-58q-30 0-26 26q4 18 26 18" fill="none" stroke="#5b4b8a" stroke-width="5"/>
  <path d="M44-30q30-10 40-46l12 4q-6 48-46 58z" fill="#5b4b8a" ${st}/>
  <path d="M-56-30q0-46 56-46t56 46q0 34-56 34t-56-34z" fill="#5b4b8a" ${st}/><path d="M-50-20q50 14 100 0" stroke="#ffd54a" stroke-width="5" fill="none"/>
  <path d="M-30-74q30-14 60 0" fill="#4b3a8c" ${st}/><circle cx="0" cy="-86" r="8" fill="#ffd54a" ${st} stroke-width="3"/>
  <path d="M-40-44q8-12 18-14" stroke="#8f80c4" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
const pumpkin = (x, y, s = 1, id = '') => `<g ${id ? `id="${id}"` : ''} transform="translate(${x},${y}) scale(${s})">
  <path d="M0-44q4-10 12-12" stroke="#4f7f45" stroke-width="6" fill="none" stroke-linecap="round"/>
  <ellipse cx="-16" cy="-22" rx="22" ry="22" fill="#f08a2c" ${st}/><ellipse cx="16" cy="-22" rx="22" ry="22" fill="#f08a2c" ${st}/><ellipse cx="0" cy="-22" rx="18" ry="24" fill="#f6a03c" ${st}/>
  ${id ? `<g class="pk-face"><path d="M-14-30l6-6 6 6z" fill="#7a3a12"/><g class="pk-wink"><path d="M2-30l6-6 6 6z" fill="#7a3a12"/></g><path d="M-14-14q14 10 28 0q-14 4-28 0z" fill="#7a3a12"/></g>` : ''}</g>`;
const clearingArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${cloud(70, 0.7, 120, 30)}
  <!-- the ring of trees around Hazel's clearing -->
  <path d="M-10 470V230q50-80 130-40q50-70 140-30q80-50 150 10q80-40 150 0q70-50 150 0q80-60 160 10q70-20 150 30v290z" fill="#2f5b3c" ${st} stroke-width="4"/>
  ${[40, 120, 560, 640, 720, 980].map((x, i) => `<path d="M${x} ${440 + (i % 2) * 10}l-44 0 44-${130 + (i % 3) * 20} 44 ${130 + (i % 3) * 20}z" fill="#24492f" ${st} stroke-width="3"/>`).join('')}
  <path d="M0 470q300-40 600-10t424-10v318H0z" fill="#8fd16f"/>
  <!-- the path down into the Woods -->
  <path d="M30 768q40-80 110-130q40-20 80-20l40 30q-60 20-90 60q-20 30-30 60z" fill="#c9b98a"/>
  <!-- Hazel's hut: crooked walls, a roof like a witch's hat, a round door -->
  <path d="M150 600l12-250h250l8 250z" fill="#c98f5a" ${st} stroke-width="5"/>
  <path d="M170 420h40M220 470h50M330 400h40M350 520h40M180 540h30" stroke="#a8713f" stroke-width="4"/>
  <rect x="360" y="196" width="30" height="140" fill="#8a8a80" ${st}/><rect x="354" y="190" width="42" height="14" rx="3" fill="#8a8a80" ${st}/>
  <path d="M120 360q180 22 330-6q-60-40-110-130q-30-60-20-130q-40 20-70 80q-40 90-130 186z" fill="#4b3a8c" ${st} stroke-width="5"/>
  <path d="M150 346q140 16 280-4" stroke="#ffd54a" stroke-width="10" fill="none"/>
  <path d="M320 94l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd54a" ${st} stroke-width="2"/>
  <g class="drift-slow">${[0, 1, 2].map((i) => `<circle cx="${376 + i * 14}" cy="${170 - i * 34}" r="${12 + i * 5}" fill="#efe8f7" opacity=".8"/>`).join('')}</g>
  <rect x="180" y="400" width="54" height="50" rx="8" fill="#fff3a0" ${st}/><path d="M207 400v50M180 425h54" stroke="${O}" stroke-width="3"/>
  <path d="M240 600V510q0-56 46-56t46 56v90z" fill="#7a3a8c" ${st} stroke-width="5"/><circle cx="314" cy="534" r="6" fill="#ffd54a" ${st} stroke-width="2.500"/>
  <rect x="360" y="420" width="44" height="44" rx="22" fill="#fff3a0" ${st}/>
  ${pumpkin(64, 584, 0.95, 'pumpkin')}${pumpkin(112, 600, 0.65)}
  <!-- the broom that sweeps by itself -->
  <g id="broom"><path d="M450 450l-6 130" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M450 450l-6 130" stroke="#a8713f" stroke-width="6" stroke-linecap="round"/>
    <path d="M430 570h30l12 34h-56z" fill="#e8c35a" ${st}/><path d="M428 590h34" stroke="${O}" stroke-width="3"/></g>
  <!-- Hazel's herb patch -->
  <g id="herbs"><path d="M476 626h120" stroke="#6b4423" stroke-width="12" stroke-linecap="round"/>
    ${[488, 510, 532, 554, 576].map((x, i) => `<g class="sway" style="transform-origin:${x}px 622px;animation-delay:-${i * 0.4}s"><path d="M${x} 622q-4-24 0-40M${x} 610q-12-6-14-16M${x} 604q12-6 14-16" stroke="#4f9d52" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="${x}" cy="578" r="6" fill="${i % 2 ? '#c79bff' : '#fff3a0'}" ${st} stroke-width="2"/></g>`).join('')}</g>
  ${coinPile(560, 646, 'hutCoins')}
  <!-- the stone wall and the mossy gate back to the Park (standing open) -->
  <path d="M880 610v-170h160v170z" fill="#a9a9a0" ${st}/>
  <path d="M884 470h14M1000 500h30M1000 570h30M884 560h14" stroke="#8a8a80" stroke-width="3"/>
  <path d="M906 610V470q0-42 46-42t46 42v140z" fill="#1f3a28" ${st}/><path d="M914 610q38-50 76 0" fill="#3c6b4a"/>
  <path d="M906 470l-34 14v130l34-6z" fill="#7a5a3c" ${st}/><path d="M880 500l20-6M880 560l20-4" stroke="${O}" stroke-width="3"/>
  <path d="M874 494q12 10 24 0M874 560q12-8 24 4" stroke="#6dbb5a" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M906 440q30-16 60-2M980 446q30-12 60 0" stroke="#6dbb5a" stroke-width="9" fill="none" stroke-linecap="round"/>
  <!-- the teapot cauldron -->
  <g id="cauldron">${teapot(770, 636)}<g id="burp"></g></g>
  <g id="slot-hazel"></g>
  <!-- the rocket fins, lying in the grass -->
  <g id="fins" transform="translate(150,580) scale(.62) rotate(-18 50 50)">
    <path d="M40 14v60l-28 18V52z" fill="#e2473b" ${st}/><path d="M60 14v60l28 18V52z" fill="#e2473b" ${st}/>
    <rect x="38" y="10" width="24" height="70" rx="6" fill="#cfd4dc" ${st}/><path d="M18 60l22-12M82 60L60 48" stroke="#ffd54a" stroke-width="5"/></g>
  ${tuft(70, 630, 0.3)}${tuft(140, 600, 1)}
  <g id="slot-biscuit"></g>
  ${tuft(450, 700, 0.6)}${tuft(1000, 700, 1.4)}`;

async function broomSweep(game, root) {
  const b = root.querySelector('#broom');
  sfx('sweep');
  quip(game, 'biscuit_broom', 0.5);
  await anim(b, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(20px,4px) rotate(-18deg)' }, { transform: 'translate(70px,4px) rotate(14deg)' },
    { transform: 'translate(110px,4px) rotate(-16deg)' }, { transform: 'translate(60px,4px) rotate(12deg)' }, { transform: 'translate(0,0) rotate(0)' }], { duration: 2200, origin: '50% 0%' });
}
async function pumpkinWink(game, root) {
  const w = root.querySelector('#pumpkin .pk-wink');
  sfx('click');
  await anim(w, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)' }, { transform: 'scaleY(.1)' }, { transform: 'scaleY(1)' }], { duration: 600, origin: '50% 100%' });
  quip(game, 'biscuit_pumpkin', 0.6);
}
async function cauldronBurp(game, root) {
  const pot = root.querySelector('#cauldron'), box = root.querySelector('#burp');
  sfx('burp');
  anim(pot, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.08,.92)' }, { transform: 'scale(.96,1.06)' }, { transform: 'scale(1,1)' }], { duration: 600, origin: '50% 100%' });
  const bubbles = Array.from({ length: 6 }, (_, i) => S(`<circle r="${8 + (i % 3) * 4}" fill="#b6ff7a" fill-opacity=".7" stroke="${O}" stroke-width="2"/>`, {}, box));
  await tween(1500, (t) => bubbles.forEach((b, i) => b.setAttribute('transform', `translate(${846 + i * 6 + Math.sin(t * 8 + i) * 14},${560 - t * (180 + i * 30)}) scale(${1 - t * 0.4})`)), (t) => t);
  bubbles.forEach((b) => b.remove());
  quip(game, 'biscuit_cauldron', 0.5);
}
async function herbWiggle(game, root) {
  sfx('sparkle');
  sparkles(stage.fx, 536, 590, 6, 50);
  quip(game, 'biscuit_herbs', 0.6);
}

const witchHut = {
  area: 'woods', ground: GROUND + 6, scale: SCALE,
  entries: { default: [512, 1], woods: [330, 1] },
  art: clearingArt,
  actors: [{ def: HAZEL, x: 640, y: GROUND - 4, scale: 0.78, slot: '#slot-hazel', dir: -1 }],
  update(root) {
    showPile(root, 'hutCoins');
    const f = root.querySelector('#fins'); if (f) f.style.display = flag('got_rocketFins') ? 'none' : '';
  },
  exits: [
    { dir: 'down', to: 'woods', rect: [20, 640, 170, 110], walkX: 140 },
    { dir: 'out', to: 'park', rect: [880, 420, 140, 190], walkX: 900 },
    { dir: 'in', to: 'hutInside', rect: [236, 450, 104, 150], walkX: 286 },
  ],
  hotspots: [
    { id: 'broom', rect: [410, 440, 70, 170], surprise: broomSweep },
    { id: 'pumpkin', rect: [24, 524, 90, 70], surprise: pumpkinWink },
    { id: 'cauldron', rect: [710, 550, 150, 100], surprise: cauldronBurp },
    { id: 'herbs', rect: [470, 566, 130, 50], surprise: herbWiggle },
    {
      id: 'hazel', rect: [580, 340, 120, 300],
      async do(game) {
        game.actors.hazel.react('bounce');
        await game.say(owned('snowGlobe') ? 'hazel_clearing_done' : 'hazel_clearing');
      },
    },
    {
      id: 'fins', rect: [140, 560, 90, 80], walkX: 230, when: () => !flag('got_rocketFins'),
      async do(game) {
        setFlag('got_rocketFins');
        await addItem('rocketFins', { x: 180, y: 600 });
        game.biscuit.react('dance');
        await game.say('biscuit_found_fins');
      },
    },
    coinSpot('hutCoins', [534, 620, 56, 40], 560, 626),
  ],
  next() {
    if (!flag('got_rocketFins')) return 'fins';
    if (!owned('snowGlobe')) return 'exit-hutInside';
    return flag('coins_hutCoins') ? null : 'hutCoins';
  },
  async onEnter(game, from) {
    if (flag('metHazel')) return;
    setFlag('metHazel');
    const h = game.actors.hazel;
    if (h) h.react('dance');
    sfx('sparkle');
    await game.say('hazel_hi_01');
    await game.say('biscuit_hi_hazel');
    await game.say('hazel_hi_02');
    await game.say('hazel_hi_03');
  },
};

// =====================================================================
//  Inside the hut: the potion bench and the spellbook
// =====================================================================
const insideArt = () => `
  <rect width="1024" height="768" fill="#8a5a34"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 90} 0v600" stroke="#6b4423" stroke-width="4"/>`).join('')}
  <path d="M0 0h1024v40q-512 30-1024 0z" fill="#4b3a8c"/>
  <!-- hanging herbs -->
  ${[200, 420, 640].map((x) => `<path d="M${x} 30v40" stroke="${O}" stroke-width="3"/><path d="M${x} 70q-14 30-6 50M${x} 70q0 30 0 54M${x} 70q14 30 6 50" stroke="#4f9d52" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}
  <!-- the round window -->
  <circle cx="520" cy="200" r="70" fill="#bfe6ff" ${st} stroke-width="6"/><path d="M460 230q30-40 60-10t60-30v40q-30 50-120 0z" fill="#4f9d52"/>
  <path d="M520 130v140M450 200h140" stroke="${O}" stroke-width="6"/>
  <!-- the floor -->
  <path d="M0 600h1024v168H0z" fill="#6b4423"/><path d="M0 600h1024" stroke="${O}" stroke-width="5"/>
  <ellipse cx="500" cy="680" rx="240" ry="40" fill="#7a3a8c" opacity=".6"/>
  <!-- shelves of jars that rattle -->
  <g id="jars">
    <path d="M50 210h270M50 300h270" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M50 210h270M50 300h270" stroke="#a8713f" stroke-width="7" stroke-linecap="round"/>
    ${[[80, 210, '#b6ff7a'], [130, 210, '#ff7eb6'], [190, 210, '#7fe0ff'], [250, 210, '#ffd54a'], [100, 300, '#c79bff'], [170, 300, '#ff9a5a'], [240, 300, '#b6ff7a'], [290, 300, '#7fe0ff']].map(([x, y, c], i) =>
      `<g class="jar"><rect x="${x - 18}" y="${y - 52}" width="36" height="46" rx="8" fill="${c}" fill-opacity=".8" ${st} stroke-width="3"/><rect x="${x - 14}" y="${y - 60}" width="28" height="10" rx="3" fill="#a8713f" ${st} stroke-width="2.500"/>
       ${i % 3 === 0 ? `<circle cx="${x - 4}" cy="${y - 30}" r="3" fill="${O}"/><circle cx="${x + 6}" cy="${y - 30}" r="3" fill="${O}"/>` : ''}</g>`).join('')}
  </g>
  <!-- the potion bench -->
  <g id="bench">
    <rect x="50" y="470" width="320" height="22" rx="6" fill="#a8713f" ${st}/><path d="M70 492v110M350 492v110" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M70 492v110M350 492v110" stroke="#8a5a34" stroke-width="8" stroke-linecap="round"/>
    <path d="M110 470q-26-4-26-30q0-26 34-34q34 8 34 34q0 26-26 30z" fill="#3a3f4b" ${st}/><path d="M92 420q26-10 52 0" stroke="#b6ff7a" stroke-width="8" fill="none"/>
    <rect x="180" y="410" width="30" height="60" rx="6" fill="#ff7eb6" fill-opacity=".85" ${st} stroke-width="3"/><rect x="186" y="398" width="18" height="14" rx="3" fill="#a8713f" ${st} stroke-width="2.500"/>
    <path d="M240 470l30-40 30 40z" fill="#c98f5a" ${st} stroke-width="3"/><path d="M226 430h88" stroke="${O}" stroke-width="5"/><path d="M226 430l-10 20h28zM314 430l-10 20h28z" fill="#ffd54a" ${st} stroke-width="2.500"/>
    <path d="M330 470l20-60" stroke="${O}" stroke-width="8" stroke-linecap="round"/><ellipse cx="352" cy="404" rx="10" ry="14" fill="#a8713f" ${st} stroke-width="3"/>
  </g>
  <!-- the spellbook on its stand -->
  <g id="book">
    <path d="M690 620l-30 0 20-150h40l20 150z" fill="#8a5a34" ${st}/>
    <path d="M610 470l90 22 90-22-10-60-80 20-80-20z" fill="#fffaf0" ${st}/><path d="M700 430v62" stroke="${O}" stroke-width="3"/>
    <path d="M630 430l56 14M632 446l54 14M714 444l56-14M714 460l52-14" stroke="#c9b98a" stroke-width="3"/>
    <circle cx="700" cy="420" r="70" fill="url(#glowGold)" opacity=".6" class="pulse" style="transform-origin:700px 420px;animation-duration:2.6s"/>
  </g>
  <g id="slot-hazel"></g>
  ${coinPile(210, 640, 'insideCoins')}
  <!-- the door back out to the clearing -->
  <path d="M870 600V350q0-56 60-56t60 56v250z" fill="#3a2412" ${st} stroke-width="5"/>
  <path d="M878 600V354q0-50 52-50t52 50v246z" fill="#7a3a8c" ${st}/><circle cx="900" cy="470" r="7" fill="#ffd54a" ${st} stroke-width="2.500"/>
  <g id="slot-biscuit"></g>`;

async function jarRattle(game, root) {
  sfx('rattle');
  const jars = [...root.querySelectorAll('#jars .jar')];
  await Promise.all(jars.map((j, i) => anim(j, [0, -6, 5, -4, 3, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 600, delay: i * 40, origin: '50% 100%' })));
  quip(game, 'biscuit_jars', 0.5);
}

/** A visit to the bench or the book: count it, and hand out Hazel's presents. */
async function brew(game, which) {
  const done = await game.puzzle(which === 'potion' ? 'potionBrewing' : 'spellCasting');
  if (!done) return;
  const h = game.actors.hazel;
  const key = `plays_${which}`, n = (game.flags[key] || 0) + 1;
  setFlag(key, n);
  const gift = which === 'potion' ? 'shrinkingPotion' : 'magicWand';
  if (!owned(gift)) {
    if (n < 3) { if (h) h.react('bounce'); await game.say(n === 1 ? 'hazel_more_2' : 'hazel_more_1'); return; }
    if (h) h.react('dance');
    await addItem(gift, { x: h ? h.x : 500, y: 400 });
    await game.say(which === 'potion' ? 'hazel_give_potion' : 'hazel_give_wand');
    if (which === 'potion') await game.say('hazel_potion_oak');
    await game.say('biscuit_thanks_hazel');
  }
  if (owned('shrinkingPotion') && owned('magicWand') && !owned('snowGlobe')) {
    if (h) h.react('dance');
    await addItem('snowGlobe', { x: h ? h.x : 500, y: 400 });
    await game.say('hazel_give_globe');
    await game.say('biscuit_thanks_hazel');
  }
}

const hutInside = {
  area: 'woods', ground: GROUND + 20, scale: 0.82,
  entries: { default: [800, -1] },
  art: insideArt,
  actors: [{ def: HAZEL, x: 480, y: GROUND + 14, scale: 0.8, slot: '#slot-hazel' }],
  update(root) { showPile(root, 'insideCoins'); },
  exits: [{ dir: 'out', to: 'witchHut', rect: [866, 296, 130, 304], walkX: 860 }],
  hotspots: [
    { id: 'jars', rect: [50, 140, 280, 170], surprise: jarRattle },
    { id: 'bench', rect: [50, 390, 320, 210], walkX: 330, do: (game) => brew(game, 'potion') },
    { id: 'book', rect: [600, 380, 200, 240], walkX: 600, do: (game) => brew(game, 'spell') },
    {
      id: 'hazel', rect: [410, 330, 140, 340],
      async do(game) {
        game.actors.hazel.react('bounce');
        await game.say(flag('plays_potion') || flag('plays_spell') ? 'hazel_inside_again' : 'hazel_inside_hi');
      },
    },
    coinSpot('insideCoins', [180, 614, 60, 44], 210, 620),
  ],
  next() {
    if (!owned('shrinkingPotion')) return 'bench';
    if (!owned('magicWand')) return 'book';
    return flag('coins_insideCoins') ? null : 'insideCoins';
  },
  async onEnter(game) {
    if (flag('hutInsideHi')) return;
    setFlag('hutInsideHi');
    await wait(300);
    await game.say('hazel_inside_hi');
  },
};

// =====================================================================
//  The Bottle Map: the Woods path as a reading puzzle
// =====================================================================
const ARROW = { up: -90, right: 0, left: 180 };
const arrow = (x, y, dir, s = 1) => `<g transform="translate(${x},${y}) rotate(${ARROW[dir]}) scale(${s})"><path d="M-30-12h28v-18l34 30-34 30v-18h-28z" fill="#e2473b" stroke="${O}" stroke-width="4" stroke-linejoin="round"/></g>`;
const MAP_PIC = { rock: [0.9, 40], bird: [1.05, 34], mushrooms: [1, 16], log: [0.62, 20], owl: [0.9, 10] };

async function readMap(game) {
  const tier = game.state.tiers.reading || 1;
  const g = S(`<rect width="1024" height="768" fill="rgba(29,21,48,.6)" pointer-events="all"/>
    <path d="M150 60h724q20 0 20 20v600q0 20-20 20H150q-20 0-20-20V80q0-20 20-20z" fill="#f1dfb8" stroke="${O}" stroke-width="6"/>
    <path d="M150 60q-40 0-40 40t40 40M874 60q40 0 40 40t-40 40" fill="#e3cc9c" stroke="${O}" stroke-width="5"/>`, { class: 'map' }, stage.fx);
  const rows = el('g', {}, g);
  const speakWords = (words) => speak('biscuit', words.map((w, i) => Wd(w.toLowerCase().replace(/[.]/g, ''), i === words.length - 1 ? '.' : '')));
  WOODS_PATH.forEach((p, i) => {
    const y = 140 + i * 108;
    const row = el('g', {}, rows);
    S(`<text x="190" y="${y + 18}" font-size="40" fill="#a8713f" text-anchor="middle">${i + 1}</text>`, {}, row);
    if (tier === 1) {
      const [s, dy] = MAP_PIC[p.mark];
      S(`<g transform="translate(400,${y + dy}) scale(${s})">${p.mark === 'owl' ? `<rect x="-40" y="-50" width="80" height="100" rx="20" fill="#5e3f24"/>` : ''}${MARK[p.mark](true)}</g>${arrow(600, y, p.dir, 1.3)}
        <rect x="240" y="${y - 50}" width="560" height="100" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, row)
        .addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); speakWords(p.short); });
    } else {
      const words = tier === 2 ? p.short : p.long;
      const size = tier === 2 ? 46 : 38, cw = size * 0.56, gap = 10;
      let widths = words.map((w) => w.length * cw + 22);
      const total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1), room = tier === 2 ? 520 : 620;
      const k = Math.min(1, room / total);
      widths = widths.map((v) => v * k);
      let x = 240;
      words.forEach((w, wi) => {
        const wide = widths[wi];
        const t = S(`<rect x="${x}" y="${y - 38}" width="${wide}" height="70" rx="12" fill="#fffaf0" stroke="#c9b98a" stroke-width="3"/>
          <text x="${x + wide / 2}" y="${y + 12}" font-size="${size * k}" fill="#3a2412" text-anchor="middle" style="font-family:'Chalkboard SE','Comic Sans MS','Andika',sans-serif">${w}</text>`, { class: 'hot' }, row);
        t.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); speak('biscuit', [Wd(w.toLowerCase().replace(/[.]/g, ''))]); });
        x += wide + gap * k;
      });
      if (tier === 2) S(arrow(x + 50, y - 3, p.dir, 0.8), {}, row);
    }
  });
  const close = S(`<circle r="38" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M-14-14l28 28M14-14l-28 28" stroke="${O}" stroke-width="8" stroke-linecap="round"/>`,
    { transform: 'translate(900,84)', class: 'hot' }, g);
  sfx('chime');
  say(tier === 1 ? 'biscuit_map_pics' : 'biscuit_map_read');
  await new Promise((res) => close.addEventListener('pointerdown', (e) => { e.preventDefault(); res(); }));
  stopSpeech();
  sfx('pop');
  g.remove();
}

// =====================================================================
//  The Wishing Snow Globe: pick a place, shake, and arrive in a swirl of snow
// =====================================================================
const PLACES = [
  { id: 'home', name: 'Home', art: `<path d="M-30 20V-6l30-24 30 24v26z" fill="#f6c94a" ${st} stroke-width="3"/><path d="M-36-4l36-30 36 30" fill="none" stroke="#e2473b" stroke-width="7"/><rect x="-8" y="2" width="16" height="18" fill="#e88a5a"/>` },
  { id: 'square', name: 'Town Square', art: `<ellipse cx="0" cy="14" rx="34" ry="10" fill="#7cc8f2" ${st} stroke-width="3"/><path d="M-4 12v-30h8v30z" fill="#cfd4dc" ${st} stroke-width="3"/><path d="M0-22q-14-10-18 6M0-22q14-10 18 6" stroke="#7cc8f2" stroke-width="5" fill="none"/>` },
  { id: 'zooGate', name: 'Zoo Gate', art: `<path d="M-32 20v-36q32-26 64 0v36" fill="none" stroke="#62b865" stroke-width="9"/><text y="-2" font-size="18" text-anchor="middle" fill="#3a2412">ZOO</text>` },
  { id: 'dock', name: 'Lighthouse Dock', art: `<path d="M-10 20l4-44h12l4 44z" fill="#fffaf0" ${st} stroke-width="3"/><path d="M-8 0h16M-6-14h12" stroke="#e2473b" stroke-width="5"/><path d="M-36 20h72" stroke="#5fb2e8" stroke-width="8"/>` },
  { id: 'witchHut', name: 'Witch Hut', art: `<path d="M-24 20l2-22h44l2 22z" fill="#c98f5a" ${st} stroke-width="3"/><path d="M-30 0q20 4 56-2q-20-20-26-40q-10 20-30 42z" fill="#4b3a8c" ${st} stroke-width="3"/>` },
  { id: 'balloonLanding', name: 'Sky Islands', later: true, art: `<circle cx="0" cy="-14" r="22" fill="#ff9d4a" ${st} stroke-width="3"/><path d="M0-36q-12 22 0 44q12-22 0-44z" fill="#ffd54a" ${st} stroke-width="2.500"/><path d="M-12 4l6 10M12 4l-6 10" stroke="${O}" stroke-width="2.500"/><rect x="-8" y="14" width="16" height="10" rx="2" fill="#a8713f" ${st} stroke-width="2.500"/>` },
  { id: 'reefGate', name: 'Mermaid Palace', later: true, art: `<path d="M-24 14q-8-32 24-36q32 4 24 36q-24 8-48 0z" fill="#f49ac1" ${st} stroke-width="3"/><path d="M0-20v32M-12-16l4 28M12-16l-4 28" stroke="${O}" stroke-width="2"/><circle cx="18" cy="-22" r="5" fill="#dff3ff" ${st} stroke-width="2"/><circle cx="26" cy="-34" r="3.500" fill="#dff3ff" ${st} stroke-width="2"/>` },
  { id: 'blipVillage', name: 'The Moon', later: true, art: `<circle cx="0" cy="-6" r="30" fill="#d9d4e8" ${st} stroke-width="3"/><circle cx="-10" cy="-14" r="7" fill="#b6b2c8"/><circle cx="12" cy="4" r="5" fill="#b6b2c8"/><circle cx="8" cy="-20" r="3.500" fill="#b6b2c8"/><path d="M-30 22h60" stroke="#c9b3f5" stroke-width="6" stroke-linecap="round"/>` },
  { id: 'mushroomVillage', name: 'Fairy Garden', later: true, art: `<path d="M-6 20v-16h12v16z" fill="#fff3d6" ${st} stroke-width="3"/><path d="M-30 6q2-34 30-36q28 2 30 36q-30 8-60 0z" fill="#e2473b" ${st} stroke-width="3"/><circle cx="-12" cy="-12" r="5" fill="#fff"/><circle cx="10" cy="-18" r="6" fill="#fff"/><circle cx="16" cy="-2" r="4" fill="#fff"/>` },
];
async function snowSwirl() {
  sfx('whoosh');
  const flakes = Array.from({ length: 40 }, () => S(`<circle r="${rand(4, 9).toFixed(1)}" fill="#fff" opacity=".9"/>`, {}, stage.fx));
  const seed = flakes.map(() => [rand(0, 1024), rand(-200, 768), rand(0.5, 1.5)]);
  await tween(1100, (t) => flakes.forEach((f, i) => { const [x, y, k] = seed[i]; f.setAttribute('transform', `translate(${x + Math.sin(t * 6 + i) * 80},${y + t * 300 * k})`); }), (t) => t);
  flakes.forEach((f) => f.remove());
}
async function useGlobe(game) {
  if (game.busy || game.inPuzzle) return;
  await game.run(async () => {
    const g = S(`<rect width="1024" height="768" fill="rgba(29,21,48,.6)" pointer-events="all"/>
      <rect x="70" y="170" width="884" height="380" rx="36" fill="#fffaf0" stroke="${O}" stroke-width="6"/>`, {}, stage.fx);
    let chosen = null;
    const done = new Promise((res) => {
      // places marked `later` only appear once Biscuit has been there; more than 5 go in two rows
      const list = PLACES.filter((p) => !p.later || flag(`seen_${p.id}`));
      const two = list.length > 5, per = two ? Math.ceil(list.length / 2) : list.length, sc = two ? 0.72 : 1;
      list.forEach((p, i) => {
        const col = i % per, row = Math.floor(i / per);
        const x = 512 + (col - (per - 1) / 2) * (two ? Math.min(240, 840 / per) : 171), y = two ? 258 + row * 176 : 340;
        const here = currentScene() === p.id, open = flag(`seen_${p.id}`) && !here;
        const b = S(`<path d="M-56 70h112l10 26H-66z" fill="#7a4fb0" ${st}/>
          <circle cx="0" cy="0" r="72" fill="#d6f1ff" ${st}/><g transform="scale(1.3)">${p.art}</g>
          ${[[-40, -30], [30, -44], [44, 20], [-30, 34], [0, -56]].map(([fx, fy]) => `<circle cx="${fx}" cy="${fy}" r="3.500" fill="#fff"/>`).join('')}
          <path d="M-46-40q14-24 40-32" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
          <text y="${two ? 136 : 134}" font-size="${((per > 4 ? 19 : 24) / sc).toFixed(1)}" text-anchor="middle" fill="#3a2412">${p.name}</text>
          <rect x="-80" y="-80" width="160" height="230" fill="transparent" pointer-events="all"/>`, { transform: `translate(${x},${y}) scale(${sc})`, class: open ? 'hot' : 'hot dim' }, g);
        b.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (!open) { sfx('boing'); if (!here) say('biscuit_globe_not_yet'); return; }
          sfx('pop'); chosen = p.id; res();
        });
      });
      const close = S(`<circle r="38" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M-14-14l28 28M14-14l-28 28" stroke="${O}" stroke-width="8" stroke-linecap="round"/>`,
        { transform: 'translate(944,180)', class: 'hot' }, g);
      close.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); res(); });
    });
    say('biscuit_globe_where');
    await done;
    stopSpeech();
    g.remove();
    if (!chosen) return;
    await say('biscuit_globe_shake');
    await snowSwirl();
    await gotoScene(chosen, 'globe', 'globe');
  });
}

// =====================================================================
//  The Magic Wand: tap it to switch it on, then tap anywhere for fireworks
// =====================================================================
let wandOn = false;
function setWand(on) {
  wandOn = on;
  const n = pocketNode('magicWand');
  if (n) n.classList.toggle('wand-on', on);
}
function useWand(game) {
  setWand(!wandOn);
  if (wandOn) { burst(114, 112, 10); say('biscuit_wand_on'); } else say('biscuit_wand_off');
}
stage.root.addEventListener('pointerdown', (e) => {
  if (!wandOn || game.inPuzzle || !currentScene() || currentScene() === 'title' || currentScene() === 'intro') return;
  const t = e.target;
  if (t && t.closest && (t.closest('#wagon') || t.closest('#replay') || t.closest('#gear') || t.closest('#parent') || t.closest('.map'))) return;
  if (!pocketNode('magicWand')) { setWand(false); return; }
  const p = stage.pt(e);
  burst(p.x, p.y);
});

setItemUse('bottleMap', (game) => game.run(() => readMap(game)));
setItemUse('snowGlobe', (game) => useGlobe(game));
setItemUse('magicWand', (game) => useWand(game));
setItemDrop('magicWand', (pt) => burst(pt.x, pt.y));

export default { woods, witchHut, hutInside };

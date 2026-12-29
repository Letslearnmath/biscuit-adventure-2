// Maple Hollow, the hub: six screens joined edge to edge.
//
//                    Hilltop ── Meadow Lane (Meadow Hills, scenes/meadowHills.js)
//                       │ up
//   Zoo Gate (scenes/zoo.js) ── Park ── Garden ── Town Square ── Market Lane ── Coast Path (scenes/coast.js)
//    │ up      │ in
//  (Woods)    Home
//
// Everything here is data for the engine: art, actors, exits, hotspots, quest logic.
import { openMirror } from './wardrobe.js';
import { S, el, anim, tween, wait, pick, rand, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { flag, setFlag } from '../engine/quests.js';
import { addItem, hasItem, removeItem, openToyChest } from '../engine/inventory.js';
import { openJournal } from './journal.js';
import { pay } from '../engine/wallet.js';
import { saveState } from '../engine/save.js';
import { showCard } from '../engine/ui.js';
import { balloonRide, rocketUp, rocketDown } from './sky.js';
import { POD_FIXED } from './moon.js';
import { PIP } from '../characters/pip.js';
import { ROSIE } from '../characters/rosie.js';
import { BEA } from '../characters/bea.js';
import { MOE } from '../characters/moe.js';
import { OLLIE } from '../characters/ollie.js';
import { CLOVER } from '../characters/clover.js';
import { ZIBBY, TEACUP } from '../characters/zibby.js';
import { POD_ART } from './intro.js';
import { tankPreview, watchTank } from './aquarium.js';
import { consumeBlown } from './woods.js';
import { seedShop, gardenLife, gardenGrew, watchGarden } from './garden.js';
import { refreshScene, gotoScene } from '../engine/scenes.js';
import { tankState } from '../data/aquarium.js';
import { gardenState, seedCount } from '../data/seeds.js';
import { game } from '../engine/game.js';
import { O, st, cloud, maple, tuft, envelope, biscuitHouse, moon, bush, coinPile, sign, balloonEnvelope } from './parts.js';

const quip = (game, id, chance = 0.34) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const GROUND = 650, SCALE = 0.78;
const sun = (x, y) => `<g class="pulse" style="transform-origin:${x}px ${y}px;animation-duration:3s"><circle cx="${x}" cy="${y}" r="70" fill="url(#glowGold)"/><circle cx="${x}" cy="${y}" r="38" fill="#ffd54a" stroke="#f6a52c" stroke-width="4"/></g>`;
const flowerDot = (x, y, c) => `<path d="M${x} ${y}v-20" stroke="#4f9d52" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y - 25}" r="9" fill="${c}" stroke="${O}" stroke-width="2.500"/><circle cx="${x}" cy="${y - 25}" r="3.500" fill="#fffaf0"/>`;

// =====================================================================
//  Shared: puzzles pay coins every time; the first finish sets a flag
// =====================================================================
async function play(game, puzzle, doneFlag, who, thanks) {
  const done = await game.puzzle(puzzle);
  if (!done) return;
  if (!flag(doneFlag)) setFlag(doneFlag);
  const p = game.actors[who];
  if (p) p.react('bounce');
  if (thanks) await game.say(thanks);
}

/** A one-time pile of hidden coins. */
const COINS_PER_PILE = 4;
function coinSpot(id, rect, x, y) {
  return {
    id, rect, when: () => !flag(`coins_${id}`),
    async do(game) {
      setFlag(`coins_${id}`);
      const pile = game.root.querySelector(`#${id}`);
      if (pile) pile.style.display = 'none';
      game.biscuit.react('dance');
      await pay(COINS_PER_PILE, { x, y });
      await game.say('biscuit_coins_found');
    },
  };
}
const showPile = (root, id) => { const p = root.querySelector(`#${id}`); if (p) p.style.display = flag(`coins_${id}`) ? 'none' : ''; };

// =====================================================================
//  Biscuit's Home (inside)
// =====================================================================
const homeArt = () => `
  <rect width="1024" height="768" fill="url(#wallHome)"/>
  ${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i % 12) * 90 + (Math.floor(i / 12) % 2) * 45 + 20}" cy="${Math.floor(i / 12) * 100 + 40}" r="5" fill="#f2bf8a"/>`).join('')}
  <rect y="548" width="1024" height="220" fill="url(#planks)"/>
  <path d="M0 548h1024" stroke="${O}" stroke-width="5"/>
  <rect y="520" width="1024" height="28" fill="#e8a86a" ${st}/>
  ${coinPile(800, 616, 'homeCoins')}
  <ellipse cx="520" cy="612" rx="300" ry="42" fill="#e27b8a" ${st}/><ellipse cx="520" cy="612" rx="240" ry="30" fill="none" stroke="#fff3d6" stroke-width="6" stroke-dasharray="14 12"/>
  <g id="rugcorner"><path d="M772 596q34-6 48 16q-26 10-48-16z" fill="#c95d6c" ${st} stroke-width="3"/></g>

  <!-- window, with Zibby's teacup on the sill -->
  <rect x="420" y="130" width="200" height="190" rx="12" fill="#7cc8f2" ${st} stroke-width="6"/>
  <circle cx="575" cy="175" r="22" fill="#ffd54a"/>${cloud(250, 0.5, 60, 20).replace('translate(0,', 'translate(420,').replace('class="drift"', 'class="bob"')}
  <path d="M520 130v190M420 225h200" stroke="${O}" stroke-width="6"/>
  <path d="M400 120q30 120 6 210h28q10-110-14-210z" fill="#ff9d4a" ${st}/><path d="M640 120q-30 120-6 210h-28q-10-110 14-210z" fill="#ff9d4a" ${st}/>
  <rect x="396" y="110" width="248" height="16" rx="8" fill="#a8713f" ${st}/>
  <rect x="404" y="318" width="232" height="20" rx="6" fill="#e8a86a" ${st}/>
  <g transform="translate(520,330)">${TEACUP(false)}</g>
  <g id="slot-zibby"></g>
  <g transform="translate(520,330)">${TEACUP(true)}</g>

  <!-- wardrobe mirror -->
  <rect x="96" y="520" width="16" height="40" fill="#8a5a34" ${st} stroke-width="3"/><rect x="166" y="520" width="16" height="40" fill="#8a5a34" ${st} stroke-width="3"/>
  <ellipse cx="139" cy="370" rx="80" ry="150" fill="#c98f5a" ${st} stroke-width="5"/>
  <ellipse cx="139" cy="370" rx="62" ry="130" fill="#d6f1ff" ${st}/>
  <path d="M104 300q14-40 40-50M98 340q10-20 22-28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <path d="M139 214q-12-24 0-30q12 6 0 30z" fill="#ffd54a" ${st} stroke-width="3"/>

  <!-- journal desk -->
  <rect x="240" y="430" width="150" height="20" rx="6" fill="#a8713f" ${st}/>
  <path d="M252 450v98M378 450v98" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M252 450v98M378 450v98" stroke="#c98f5a" stroke-width="4" stroke-linecap="round"/>
  <g id="journal"><path d="M266 430l4-30h40l4 30zM314 430l4-30h40l4 30z" fill="#62b865" ${st} stroke-width="3"/><path d="M276 414h26M324 414h26" stroke="#fffaf0" stroke-width="4"/>
    <path d="M286 404l4-8 4 8" fill="none" stroke="#ffd54a" stroke-width="3"/></g>
  <g id="lamp"><path d="M352 430v-60" stroke="${O}" stroke-width="5"/><path d="M330 372h44l-10-34h-24z" fill="#ffd54a" ${st}/>
    <circle id="lamp-glow" cx="352" cy="380" r="60" fill="url(#glowGold)" opacity=".8"/></g>

  <!-- Toy Chest -->
  <g id="chest"><rect x="436" y="464" width="166" height="92" rx="10" fill="#c8553d" ${st} stroke-width="5"/>
    <path d="M436 494h166" stroke="${O}" stroke-width="4"/><rect x="505" y="486" width="28" height="20" rx="4" fill="#ffd54a" ${st} stroke-width="3"/>
    <path d="M454 520l14 14M484 520l14 14M560 520l14 14" stroke="#e2735f" stroke-width="6" stroke-linecap="round"/></g>

  <!-- aquarium tank (its fish and decorations come from Coral Cove: scenes/aquarium.js) -->
  <rect x="650" y="456" width="200" height="16" rx="5" fill="#8a5a34" ${st}/><path d="M666 472v76M834 472v76" stroke="${O}" stroke-width="10" stroke-linecap="round"/>
  <rect x="660" y="330" width="180" height="126" rx="10" fill="#bfe6ff" fill-opacity=".8" ${st} stroke-width="5"/>
  <path d="M664 360h172" stroke="#7cc8f2" stroke-width="4"/><path d="M664 440q40-14 86 0t86 0v12H664z" fill="#f1dfb8"/>
  <g id="tank-preview"></g>
  <g class="bob">${[0, 1, 2].map((i) => `<circle cx="${700 + i * 50}" cy="${410 - i * 18}" r="${5 + i}" fill="none" stroke="#fff" stroke-width="2.5"/>`).join('')}</g>

  <!-- yarn basket -->
  <path d="M60 640h90l-10 40H70z" fill="#d9a066" ${st}/><g id="yarn"><circle cx="105" cy="628" r="22" fill="#9b7be0" ${st}/><path d="M88 620q16-6 34 4M88 634q16 6 34-4" fill="none" stroke="#7a5cc4" stroke-width="3"/></g>

  <!-- the door out to the garden -->
  <path d="M880 548V300q0-50 60-50t60 50v248z" fill="#3a2412" ${st} stroke-width="5"/>
  <path d="M888 548V304q0-44 52-44t52 44v244z" fill="#e88a5a" ${st}/><circle cx="976" cy="420" r="7" fill="#ffd54a" ${st} stroke-width="2.500"/>
  <path d="M940 290c-11-14-28 0-14 14l14 12 14-12c14-14-3-28-14-14z" fill="#fff3d6" stroke="${O}" stroke-width="2.500"/>

  <g id="slot-biscuit"></g>`;

export function zibbyHint() {
  if (!flag('postcard1Read') && flag('seen_garden')) return 'zibby_hint_mailbox';
  if (!flag('mailSortDone')) return 'zibby_hint_mail';
  if (!flag('recipeDone')) return 'zibby_hint_food';
  if (!flag('beeCountDone')) return 'zibby_hint_bees';
  if (!flag('hasShinyButton')) return 'zibby_hint_shiny';
  if (!flag('talkedOllie')) return 'zibby_hint_hill';
  if (!flag('changeDone')) return 'zibby_hint_money';
  if (!flag('coins_homeCoins') || !flag('coins_parkCoins') || !flag('coins_marketCoins')) return 'zibby_hint_coins';
  if (!flag('visited_meadow')) return 'zibby_hint_fair';
  if (!flag('visited_zoo')) return 'zibby_hint_zoo';
  if (!flag('visited_coast')) return 'zibby_hint_coast';
  if (hasItem('shinyButton') && !flag('magsTraded')) return 'zibby_hint_mags';
  if (['gigi', 'leo', 'tobias', 'wendell', 'sunny', 'momo', 'ellie', 'fifi'].some((a) => !flag(`helped_${a}`))) return 'zibby_hint_animals';
  if (!flag('signalDone')) return 'zibby_hint_lighthouse';
  if (!flag('woodsSolved')) return flag('got_bottleMap') ? 'zibby_hint_woods' : 'zibby_hint_bottle';
  if (!hasItem('snowGlobe') && !game.state.chest.includes('snowGlobe')) return 'zibby_hint_hazel';
  if (!tankState(game.state).fish.length && (game.state.wallet.coins || 0) >= 10) return 'zibby_hint_tank';
  const gs = gardenState(game.state);
  if (!gs.plots.some(Boolean) && seedCount(game.state)) return 'zibby_hint_plant';
  if (!gs.plots.some(Boolean) && (game.state.wallet.coins || 0) >= 8) return 'zibby_hint_seeds';
  if (!flag('seen_rootTunnel')) return 'zibby_hint_fairydoor';
  if (flag('magsTraded') && !flag('visited_sky')) return 'zibby_hint_sky';
  if (['noseCone', 'fuelTank', 'rocketFins', 'rocketEngine', 'porthole'].some((p) => hasItem(p))) return 'zibby_hint_rocket';
  // the Moon
  if (['noseCone', 'fuelTank', 'rocketFins', 'rocketEngine', 'porthole'].every((p) => flag(`rocket_${p}`)) && !flag('visited_moon')) return 'zibby_hint_launch';
  // the Mermaid Palace
  if (hasItem('pearlCrown')) return 'zibby_hint_crown_back';
  const gear = ['scubaMask', 'flippers', 'airTank'].every((g) => game.state.wardrobe.owned.includes(g));
  if (gear && !flag('visited_mermaid')) return 'zibby_hint_dive';
  if (flag('askedConch') && !flag('gateOpen')) return 'zibby_hint_conch';
  if (flag('metPearla') && !flag('crownBack')) return 'zibby_hint_crown';
  if (!hasItem('noseCone') && !game.state.chest.includes('noseCone')) return 'zibby_hint_flowers';
  return flag('visited_moon') && Math.random() < 0.5 ? 'zibby_hint_moon' : 'zibby_hint_play';
}
async function tapZibby(game) {
  const z = game.actors.zibby;
  sfx('blip'); setTimeout(() => sfx('blip'), 160);
  if (z) z.react('dance');
  await game.say('zibby_chirp');
  await game.say(zibbyHint());
}

async function lampSurprise(game, root) {
  sfx('click');
  const g = root.querySelector('#lamp-glow');
  g.style.display = g.style.display === 'none' ? '' : 'none';
}
async function yarnSurprise(game, root) {
  const y = root.querySelector('#yarn');
  sfx('boing');
  await tween(1200, (t) => y.setAttribute('transform', `translate(${t < 0.5 ? 260 * t * 2 : 260 * (2 - t * 2)},${-Math.abs(Math.sin(t * Math.PI * 3)) * 40}) rotate(${720 * t} 105 628)`), (t) => t);
  y.removeAttribute('transform');
}
async function rugSurprise(game, root) {
  sfx('whoosh');
  await anim(root.querySelector('#rugcorner'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-40deg)' }, { transform: 'rotate(0)' }], { duration: 800, origin: '0% 50%' });
}

const home = {
  area: 'hollow', ground: GROUND - 8, scale: 0.8,
  entries: { default: [700, -1], intro: [520, -1] },
  art: homeArt,
  actors: [{ def: ZIBBY, x: 520, y: 300, scale: 0.62, slot: '#slot-zibby' }],
  update(root, game) { showPile(root, 'homeCoins'); root.querySelector('#tank-preview').innerHTML = tankPreview(game.state); },
  exits: [{ dir: 'out', to: 'garden', rect: [870, 250, 140, 300], walkX: 930 }],
  hotspots: [
    { id: 'lamp', rect: [326, 330, 56, 100], surprise: lampSurprise },
    { id: 'yarn', rect: [64, 596, 90, 84], surprise: yarnSurprise },
    { id: 'rug', rect: [680, 580, 70, 50], surprise: rugSurprise },
    coinSpot('homeCoins', [756, 570, 80, 60], 800, 600),
    { id: 'mirror', rect: [58, 214, 162, 340], walkX: 230, do: () => openMirror() },
    { id: 'journal', rect: [256, 390, 120, 50], walkX: 320, async do() { await openJournal(); } },
    { id: 'chest', rect: [430, 460, 180, 100], walkX: 520,
      async do(game) {
        sfx('click');
        const open = openToyChest();
        if (!flag('chestHi')) { setFlag('chestHi'); game.say('biscuit_chest_hi'); }
        await open;
      } },
    { id: 'tank', rect: [654, 324, 192, 140], walkX: 750, do: (game) => (tankState(game.state).fish.length || tankState(game.state).decor.length ? watchTank() : game.say('biscuit_tank')) },
    { id: 'zibby', rect: [460, 240, 120, 100], walkX: 560, do: tapZibby },
  ],
  next(game) { return game.flags.seen_garden ? null : 'exit-garden'; },
  async onEnter(game, from) {
    if (from !== 'intro') return;
    await wait(400);
    const z = game.actors.zibby;
    if (z) z.react('bounce');
    sfx('blip');
    await game.say(['biscuit_morning_01', 'biscuit_morning_02']);
  },
};

// =====================================================================
//  Biscuit's Garden
// =====================================================================
const PLOTS = Array.from({ length: 12 }, (_, i) => [462 + (i % 6) * 46, 604 + Math.floor(i / 6) * 26]);
const gardenArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(120, 90)}${cloud(80, 0.9, 100, 30)}${cloud(150, 0.6, 140, 90)}
  <path d="M0 450q150-70 320-30q180-60 360 0q170-40 344 10v120H0z" fill="#b5e09a"/>
  <path d="M0 520q512-50 1024 0v248H0z" fill="#8fd16f"/>
  <path d="M0 600h1024" stroke="#7fc063" stroke-width="0"/>
  ${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 76} 560v-50M${i * 76 - 6} 520h76" stroke="#fffaf0" stroke-width="8" stroke-linecap="round"/>`).join('')}

  <!-- Biscuit's house -->
  ${biscuitHouse(180, 600, 236, 190, '#fff3d6', '#4f9d8f')}
  <ellipse cx="${180 + 236 * 0.27}" cy="${600 - 190 * 0.55 + 12}" rx="13" ry="5" fill="#fff3f8" stroke="${O}" stroke-width="2"/><circle cx="${180 + 236 * 0.27}" cy="${600 - 190 * 0.55 + 4}" r="7" fill="#c9b3f5" stroke="${O}" stroke-width="2"/>
  <rect x="120" y="598" width="112" height="10" rx="4" fill="#c98f5a" ${st} stroke-width="3"/>

  <!-- mailbox (sneezes; a red flag means a postcard is waiting) -->
  <rect x="356" y="548" width="12" height="62" fill="#8a5a34" ${st} stroke-width="3"/>
  <g id="mailbox"><path d="M330 554v-34q0-24 32-24q32 0 32 24v34z" fill="#3f6fc4" ${st}/><rect x="342" y="518" width="40" height="8" rx="4" fill="#1d2f5a"/>
    <g id="mailflag"><path d="M394 528h10v-26h18v12h-18" fill="#e2473b" ${st} stroke-width="3"/></g></g>

  <!-- the crashed pod, and the dent it made -->
  <ellipse cx="650" cy="548" rx="64" ry="9" fill="#6aa457"/>
  <g id="podCrashed"><g transform="translate(650,548) scale(.56) rotate(-8)">${POD_ART}</g></g>
  <!-- ... until Papa Zib mends it after the Moon party: then it flies Biscuit to the Moon -->
  <g id="podFixed" transform="translate(650,548)" style="display:none">${POD_FIXED}</g>

  <!-- 12 flower plots -->
  <rect x="438" y="586" width="296" height="64" rx="12" fill="#a8713f" ${st}/>
  ${PLOTS.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="8" fill="#7a4f2c" stroke="#5a3a22" stroke-width="2"/>`).join('')}
  <g id="plants"></g>

  <!-- Moe's dirt mounds -->
  <clipPath id="clip-moe-garden"><rect x="250" y="400" width="640" height="220"/></clipPath>
  <g clip-path="url(#clip-moe-garden)"><g id="slot-moe"></g></g>
  <path d="M290 620q30-30 60 0z" fill="#8a5a34" ${st} stroke-width="3"/>
  <path d="M760 620q30-30 60 0z" fill="#8a5a34" ${st} stroke-width="3"/>

  <!-- the old oak with a tiny door at its roots -->
  <path d="M836 620q10-80 4-200h60q-6 120 6 200z" fill="#8a5a34" ${st} stroke-width="5"/>
  <path d="M836 620q-24 4-34 14M906 620q24 4 34 14" fill="none" ${st} stroke-width="5"/>
  <g class="sway" style="transform-origin:870px 420px;animation-duration:5s">
    ${[[820, 360, 80], [930, 360, 76], [876, 280, 90], [990, 290, 60], [770, 300, 56]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${O}"/>`).join('')}
    ${[[820, 360, 80, '#4f9d52'], [930, 360, 76, '#62b865'], [876, 280, 90, '#6dbb5a'], [990, 290, 60, '#4f9d52'], [770, 300, 56, '#62b865']].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r - 3}" fill="${c}"/>`).join('')}</g>
  <g id="knothole"><path d="M862 618v-22q0-12 9-12t9 12v22z" fill="#3a2412" ${st} stroke-width="3"/><circle cx="876" cy="606" r="1.800" fill="#ffd54a"/>
    <circle class="twinkle" cx="871" cy="592" r="16" fill="url(#glowGold)"/></g>

  <g id="slot-biscuit"></g>
  <g id="gfairies"></g>
  ${tuft(40, 700, 0.3)}${tuft(290, 742, 1.1)}${tuft(980, 740, 1.6)}`;

async function readPostcard(game) {
  const card = `<rect x="-10" y="10" width="220" height="150" rx="10" fill="#fff6dc" ${st} stroke-width="5"/>
    <rect x="130" y="22" width="64" height="44" rx="4" fill="#3fb5b0" ${st} stroke-width="3"/><path d="M142 58h40v-22l-20-8-20 8z" fill="#ffd54a"/>
    <text x="4" y="50" font-size="17" fill="${O}">Come cook</text><text x="4" y="74" font-size="17" fill="${O}">with me at my</text><text x="4" y="98" font-size="17" fill="${O}">food truck!</text>
    <text x="100" y="142" font-size="18" fill="#c8553d">Love, Rosie</text>`;
  setFlag('postcard1Read');
  await showCard(card, 'biscuit_postcard_01');
}
async function tapMailbox(game) {
  const m = game.root.querySelector('#mailbox');
  await anim(m, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.05,.92)' }, { transform: 'scale(.94,1.14)' }], { duration: 500, origin: '50% 100%' });
  sfx('sneeze');
  anim(m, [{ transform: 'scale(.94,1.14)' }, { transform: 'scale(1.2,.8)' }, { transform: 'scale(1,1)' }], { duration: 500, origin: '50% 100%' });
  await wait(260);
  if (!flag('postcard1Read')) return readPostcard(game);
  await Promise.all([0, 1, 2].map(async (i) => {
    const e = S(envelope(0, 0), { 'pointer-events': 'none' }, game.root);
    const dx = rand(-140, 160), top = rand(90, 170), spin = rand(-300, 300);
    await wait(i * 70);
    await tween(900, (t) => { e.setAttribute('transform', `translate(${362 + dx * t},${520 - top * Math.sin(Math.PI * t) + 90 * t}) rotate(${spin * t})`); e.style.opacity = t > 0.8 ? (1 - t) * 5 : 1; }, (t) => t);
    e.remove();
  }));
  await game.say('biscuit_blessyou');
}

let moeBusy = false;
async function moeSurprise(game, root) {
  if (moeBusy) return;
  moeBusy = true;
  const x = pick([320, 790]);
  const moe = game.makeActor(MOE, root.querySelector('#slot-moe'), x, 760, 0.5);
  sfx('rattle');
  await tween(380, (t) => moe.setPos(x, 760 - 140 * t, 0.5));
  moe.react('wave');
  sfx('squeak');
  if (!game.busy && Math.random() < 0.5) await game.say(['biscuit_moe', 'moe_hi']);
  else await wait(900);
  await tween(320, (t) => moe.setPos(x, 620 + 140 * t, 0.5));
  moe.destroy();
  moeBusy = false;
}

const garden = {
  area: 'hollow', ground: GROUND + 4, scale: SCALE,
  art: gardenArt,
  get entries() { return { default: [143, 1], rootTunnel: [800, -1], landingCrater: [580, 1] }; },
  update(root) {
    root.querySelector('#mailflag').style.display = flag('postcard1Read') ? 'none' : '';
    root.querySelector('#podCrashed').style.display = flag('podFixed') ? 'none' : '';
    root.querySelector('#podFixed').style.display = flag('podFixed') ? '' : 'none';
    gardenLife(root, PLOTS);
  },
  exits: [
    { dir: 'left', to: 'park' },
    { dir: 'right', to: 'square' },
    { dir: 'in', to: 'home', rect: [93, 470, 100, 134], walkX: 143 },
  ],
  hotspots: [
    { id: 'moe', rect: [282, 580, 76, 46], surprise: moeSurprise },
    { id: 'moe2', rect: [752, 580, 76, 46], surprise: moeSurprise },
    { id: 'mailbox', rect: [322, 480, 110, 130], walkX: 300, do: tapMailbox },
    { id: 'pod', rect: [596, 470, 110, 76], walkX: 580,
      async do(game) {
        if (!flag('podFixed')) { await game.say('biscuit_pod'); return; }
        await game.say('biscuit_pod_ride');
        await rocketUp(game, game.root.querySelector('#podFixed'), 650, 548, 'landingCrater');
      } },
    { id: 'plots', rect: [436, 560, 300, 94], walkX: 520, async do(game) { await watchGarden(); refreshScene(); } },
    { id: 'knothole', rect: [848, 570, 56, 56], walkX: 800,
      async do(game) { if (hasItem('shrinkingPotion') || game.state.chest.includes('shrinkingPotion')) await shrinkIn(game); else await game.say('biscuit_knothole'); },
      accepts: { shrinkingPotion: (game) => shrinkIn(game) } },
  ],
  next() { return flag('postcard1Read') ? null : 'mailbox'; },
  async onEnter(game, from) {
    if (from === 'landingCrater') {
      await rocketDown(game, game.root.querySelector('#podFixed'), 650, 548);
      return;
    }
    // after the Moon party, Papa Zib mends Zibby's pod and Zibby flies it home to the garden
    if (flag('moonParty') && !flag('podFixed')) {
      setFlag('podFixed');
      saveState(game.state);
      const pod = game.root.querySelector('#podFixed');
      game.root.querySelector('#podCrashed').style.display = 'none';
      pod.style.display = '';
      await rocketDown(game, pod, 650, 548);
      const z = game.makeActor(ZIBBY, game.root.querySelector('#slot-biscuit'), 700, GROUND - 30, 0.5);
      sfx('blip'); setTimeout(() => sfx('blip'), 160);
      z.react('dance');
      await game.say('zibby_pod_fixed');
      sfx('whoosh');
      await tween(900, (t) => z.setPos(700 - 600 * t, GROUND - 30 - Math.sin(t * Math.PI) * 120, 0.5));
      z.destroy();
    }
    if (from === 'rootTunnel') {
      sparkles(stage.fx, game.biscuit.x, game.biscuit.y - 60, 10, 60);
      game.biscuit.react('bounce');
      await game.say('biscuit_big_again');
    }
    if (gardenGrew(game.state)) {
      sparkles(stage.fx, 586, 600, 12, 160);
      sfx('sparkle');
      await game.say('biscuit_garden_grew');
    }
  },
};

/** One sip of the Shrinking Potion at the old oak: Biscuit shrinks and goes through the tiny door. */
async function shrinkIn(game) {
  const b = game.biscuit;
  if (Math.abs(b.x - 800) > 10) await b.walkTo(800);
  b.face(1);
  sfx('bubble');
  await game.say('biscuit_potion_sip');
  sfx('zap');
  if (b.rolly) b.rolly.style.opacity = 0;
  const y = GROUND + 4;
  await tween(900, (t) => { b.setPos(800 + 64 * t, y - 14 * t, SCALE * (1 - 0.86 * t)); });
  sparkles(stage.fx, 866, 600, 10, 40);
  await wait(300);
  await gotoScene('rootTunnel', 'garden', 'down');
}

// =====================================================================
//  Town Square
// =====================================================================
const TRUCK = { tx: 347.6, ty: 222.3, s: 0.72 };   // Rosie's truck, drawn in game 1's coordinates and scaled in
const tr = (x, y) => [x * TRUCK.s + TRUCK.tx, y * TRUCK.s + TRUCK.ty];
const squareArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(880, 80)}${cloud(70, 1, 90, 20)}${cloud(150, 0.7, 120, 75)}
  <path d="M0 440q160-80 330-30q140-160 330-40q170-50 364 20v130H0z" fill="#b5e09a"/>
  <!-- the hill behind the square, with the path up to the Hilltop -->
  <path d="M380 520Q470 250 570 250T780 520z" fill="#a6d98a" ${st}/>
  <path d="M520 512q-40-50 20-90t-6-80q-12-40 26-64" fill="none" stroke="#f1dfb8" stroke-width="30" stroke-linecap="round"/>
  <path d="M520 512q-40-50 20-90t-6-80q-12-40 26-64" fill="none" stroke="#e8d2a2" stroke-width="18" stroke-linecap="round" stroke-dasharray="2 18"/>
  <rect x="600" y="400" width="8" height="58" fill="#8a5a34" ${st} stroke-width="3"/>
  <rect x="580" y="386" width="48" height="28" rx="5" fill="#f6e2c0" ${st} stroke-width="3"/><path d="M604 408v-14M598 398l6-6 6 6" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
  ${maple(700, 470, 0.7, 2)}
  <path d="M0 490q512-44 1024 0v278H0z" fill="#8fd16f"/>
  <ellipse cx="520" cy="680" rx="580" ry="130" fill="url(#cobble)" stroke="#d9c08a" stroke-width="4"/>

  <!-- clock tower with a cuckoo -->
  <rect x="396" y="150" width="72" height="370" fill="#e8b25a" ${st} stroke-width="5"/>
  <path d="M386 156l46-60 46 60z" fill="#c8553d" ${st} stroke-width="5"/>
  <circle cx="432" cy="196" r="28" fill="#fffaf0" ${st}/><path d="M432 196v-18M432 196l12 6" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
  <g id="cuckoo-door"><rect x="416" y="238" width="32" height="30" rx="4" fill="#8a5a34" ${st} stroke-width="3"/></g>
  <g id="cuckoo" style="display:none"><circle cx="432" cy="252" r="12" fill="#62b865" ${st} stroke-width="3"/><path d="M442 252l12 3-12 4z" fill="#f6c94a" ${st} stroke-width="2"/><circle cx="436" cy="249" r="2" fill="${O}"/></g>
  <path d="M410 330h44M410 420h44" stroke="#c98f2c" stroke-width="4"/>

  <!-- Pip's Post Office (game 1's building, scaled) -->
  <g transform="translate(-26,133) scale(.75)">
    <path d="M240 172v-46" stroke="${O}" stroke-width="5"/>
    <g id="vane"><path d="M226 112q-18-14-12-28q10 6 16 20z" fill="#f6b23c" ${st} stroke-width="3"/><ellipse cx="240" cy="113" rx="17" ry="12" fill="#c8553d" ${st} stroke-width="3"/>
      <circle cx="255" cy="100" r="9" fill="#c8553d" ${st} stroke-width="3"/><path d="M250 92q2-8 5-2q3-7 6 1z" fill="#e2473b" ${st} stroke-width="2"/><path d="M263 99l10 3-10 4z" fill="#f6c94a" ${st} stroke-width="2"/><circle cx="257" cy="98" r="1.800" fill="${O}"/></g>
    <path d="M62 284L240 170L418 284Z" fill="#c8553d" ${st} stroke-width="5"/>
    <path d="M120 250h240M160 224h160M198 198h84" stroke="#a8412e" stroke-width="4" stroke-linecap="round"/>
    <rect x="88" y="280" width="304" height="252" rx="6" fill="#fbe7c1" ${st} stroke-width="5"/>
    <rect x="186" y="298" width="108" height="58" rx="10" fill="#3f6fc4" ${st}/>${envelope(240, 327, 0, 1.5)}
    <path d="M198 532v-108q0-42 42-42q42 0 42 42v108z" fill="#4a8fd6" ${st} stroke-width="5"/><circle cx="268" cy="468" r="6" fill="#f6c94a" ${st} stroke-width="2.500"/>
    ${[112, 308].map((x) => `<rect x="${x}" y="398" width="64" height="74" rx="8" fill="#bfe6ff" ${st}/><path d="M${x + 32} 398v74M${x} 435h64" stroke="${O}" stroke-width="3"/>
      <rect x="${x - 6}" y="472" width="76" height="18" rx="4" fill="#a8713f" ${st} stroke-width="3"/>
      <circle cx="${x + 8}" cy="468" r="8" fill="#ff7a9a"/><circle cx="${x + 32}" cy="465" r="8" fill="#ffd54a"/><circle cx="${x + 56}" cy="468" r="8" fill="#ff7a9a"/>`).join('')}
  </g>
  <g id="slot-pip"></g>

  <!-- fountain, with something shiny at the bottom -->
  <g transform="translate(-70,0)">
    <ellipse cx="590" cy="572" rx="124" ry="38" fill="#cfd8dc" ${st}/>
    <ellipse cx="590" cy="565" rx="106" ry="28" fill="#7cc8f2" stroke="#4a9fd0" stroke-width="3"/>
    <g id="button-glint"><circle class="twinkle" cx="636" cy="572" r="16" fill="url(#glowGold)"/><circle cx="636" cy="572" r="7" fill="#f6c94a" stroke="${O}" stroke-width="2"/></g>
    <rect x="578" y="476" width="24" height="90" fill="#cfd8dc" ${st}/><ellipse cx="590" cy="476" rx="46" ry="13" fill="#dfe7ea" ${st}/>
    <path class="flow" d="M590 468q-44-54-58 96M590 468q44-54 58 96" fill="none" stroke="#d6f1ff" stroke-width="5" stroke-dasharray="10 14" stroke-linecap="round"/>
    <g id="fish" style="opacity:0"><path d="M-14 0l-16-11v22z" fill="#f6a52c" ${st} stroke-width="2.500"/><ellipse cx="2" cy="0" rx="20" ry="11" fill="#ff8a3a" ${st} stroke-width="2.500"/><circle cx="12" cy="-3" r="2.500" fill="${O}"/></g>
  </g>

  <!-- Rosie's Food Truck (game 1's truck, scaled) -->
  <g transform="translate(${TRUCK.tx},${TRUCK.ty}) scale(${TRUCK.s})"><g id="truck">
    <rect x="470" y="330" width="240" height="130" fill="#2a6f6c"/>
    <g id="slot-rosie"></g>
    <path fill-rule="evenodd" d="M420 300q0-12 12-12h406q12 0 12 12v252H420zM476 336h228v118H476z" fill="#3fb5b0" ${st} stroke-width="5"/>
    <rect x="420" y="476" width="430" height="26" fill="#fffaf0" ${st} stroke-width="3"/>
    <path d="M850 384h44q26 0 36 30l12 38v100h-92z" fill="#3fb5b0" ${st} stroke-width="5"/><path d="M862 400h30q12 0 16 14l7 24h-53z" fill="#bfe6ff" ${st}/>
    <rect x="464" y="452" width="252" height="15" rx="6" fill="#c98f5a" ${st}/>
    <path d="M462 300h256l34 46H428z" fill="#e2473b" ${st}/><path d="M512 300l-12 46h36l4-46zM592 300v46h36l-4-46zM668 300l12 46h36l-22-46z" fill="#fffaf0"/>
    <path d="M428 346q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0q18 16 36 0" fill="none" ${st}/>
    <g id="pot"><path d="M486 452h60v-30q0-14-14-14h-32q-14 0-14 14z" fill="#8a8f9c" ${st}/><ellipse cx="516" cy="408" rx="30" ry="7" fill="#f6c94a" ${st} stroke-width="3"/>
      ${[0, 1].map((i) => `<g class="puff" style="transform-origin:${506 + i * 18}px 390px;animation-delay:-${i * 2}s"><circle cx="${506 + i * 18}" cy="390" r="10" fill="#fff" opacity=".85"/></g>`).join('')}</g>
    <g id="cashbox"><rect x="664" y="426" width="46" height="28" rx="5" fill="#f6c94a" ${st}/><rect x="672" y="414" width="30" height="14" rx="3" fill="#fffaf0" ${st} stroke-width="3"/><circle cx="687" cy="440" r="4" fill="${O}"/></g>
    <g id="spatula"><path d="M442 336v18" stroke="${O}" stroke-width="4"/><rect x="437" y="352" width="10" height="46" rx="4" fill="#8a5a34" ${st} stroke-width="3"/><rect x="428" y="396" width="28" height="38" rx="6" fill="#b9c2cc" ${st} stroke-width="3"/><path d="M436 404v22M442 404v22M448 404v22" stroke="${O}" stroke-width="2"/></g>
    <rect x="732" y="328" width="108" height="60" rx="8" fill="#fffaf0" ${st} stroke-width="3"/><text x="786" y="355" text-anchor="middle" font-size="19" fill="${O}">Rosie's</text><text x="786" y="377" text-anchor="middle" font-size="14" fill="#c8553d">Food Truck</text>
    <circle cx="520" cy="560" r="34" fill="#3a3340" ${st} stroke-width="5"/><circle cx="520" cy="560" r="13" fill="#b9c2cc" ${st} stroke-width="3"/>
    <circle cx="770" cy="560" r="34" fill="#3a3340" ${st} stroke-width="5"/><circle cx="770" cy="560" r="13" fill="#b9c2cc" ${st} stroke-width="3"/>
  </g></g>

  <g id="slot-biscuit"></g>
  ${tuft(140, 720, 0.3)}${tuft(380, 742, 1.1)}`;

async function talkToPip(game) {
  const pip = game.actors.pip;
  if (pip) pip.react('wave');
  if (!flag('talkedPip')) {
    await game.say(['pip_hi_01', 'biscuit_pip_zibby', 'pip_hi_02']);
    setFlag('talkedPip');
  } else await game.say('pip_again');
  await play(game, 'mailSort', 'mailSortDone', 'pip', 'pip_sorted');
}
const rosieFirst = async (game) => {
  if (flag('talkedRosie')) return game.say('rosie_again');
  if (game.actors.rosie) game.actors.rosie.react('wave');
  await game.say(['rosie_hi_01', 'rosie_hi_02']);
  setFlag('talkedRosie');
};
const playRecipe = async (game) => { await rosieFirst(game); await play(game, 'recipeCards', 'recipeDone', 'rosie', 'rosie_thanks'); };
const playChange = async (game) => { await rosieFirst(game); await play(game, 'makeChange', 'changeDone', 'rosie', 'rosie_thanks'); };

async function fountain(game) {
  const root = game.root;
  if (!flag('hasShinyButton')) {
    await game.say('biscuit_fountain_look');
    sfx('splash');
    game.biscuit.react('bounce');
    root.querySelector('#button-glint').style.display = 'none';
    setFlag('hasShinyButton');
    await addItem('shinyButton', { x: 566, y: 560 });
    await game.say('biscuit_fountain_got');
    return;
  }
  const f = root.querySelector('#fish');
  sfx('splash');
  f.style.opacity = 1;
  await tween(950, (t) => f.setAttribute('transform', `translate(${530 + 120 * t},${566 - 170 * Math.sin(Math.PI * t)}) rotate(${-70 + 140 * t})`), (t) => t);
  f.style.opacity = 0;
  sfx('splash');
  sparkles(stage.fx, 580, 560, 5, 30);
  if (Math.random() < 0.3) await game.say('biscuit_fountain_wish');
}

async function vaneSurprise(game, root) {
  const v = root.querySelector('#vane');
  sfx('creak');
  await anim(v, [1, -1, 1, -1, 1].map((s) => ({ transform: `scaleX(${s})` })), { duration: 900, origin: '50% 100%' });
  sfx('crow');
  await anim(v, [{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(-16deg) scale(1.25)' }, { transform: 'rotate(0deg) scale(1)' }], { duration: 800, origin: '50% 100%' });
}
async function cuckooSurprise(game, root) {
  const door = root.querySelector('#cuckoo-door'), bird = root.querySelector('#cuckoo');
  sfx('click');
  door.style.display = 'none'; bird.style.display = '';
  for (let i = 0; i < 2; i++) {
    sfx('cuckoo');
    await anim(bird, [{ transform: 'translateX(0)' }, { transform: 'translateX(18px)' }, { transform: 'translateX(0)' }], { duration: 520 });
  }
  door.style.display = ''; bird.style.display = 'none';
  quip(game, 'biscuit_cuckoo', 0.3);
}
async function spatulaSurprise(game, root) {
  const sp = root.querySelector('#spatula');
  [0, 2, 4, 2, 5].forEach((n, i) => setTimeout(() => sfx('note', n), i * 220));
  await anim(sp, [0, 24, -24, 18, -18, 30, -30, 0].map((a, i) => ({ transform: `rotate(${a}deg) translateY(${i % 2 ? -8 : 0}px)` })), { duration: 1300, origin: '50% 0%' });
}

const square = {
  area: 'hollow', ground: GROUND, scale: SCALE,
  art: squareArt,
  actors: [
    { def: PIP, x: 250, y: 620, scale: 0.6, slot: '#slot-pip', dir: 1 },
    { def: ROSIE, x: 590, y: 536, scale: 0.84, slot: '#slot-rosie' },
  ],
  update(root) { root.querySelector('#button-glint').style.display = flag('hasShinyButton') ? 'none' : ''; },
  exits: [
    { dir: 'left', to: 'garden' },
    { dir: 'right', to: 'market' },
    { dir: 'up', to: 'hilltop', rect: [490, 270, 140, 190], walkX: 530 },
  ],
  hotspots: [
    { id: 'vane', rect: [116, 188, 72, 66], surprise: vaneSurprise },
    { id: 'clock', rect: [392, 150, 80, 130], surprise: cuckooSurprise },
    { id: 'spatula', rect: [652, 462, 28, 74], surprise: spatulaSurprise },
    { id: 'pip', rect: [104, 410, 200, 220], walkX: 370, do: talkToPip },
    { id: 'fountain', rect: [400, 470, 240, 130], walkX: 400, do: fountain },
    { id: 'rosie', rect: [...tr(476, 300), 164, 110], walkX: 760, do: playRecipe },
    { id: 'cashbox', rect: [...tr(652, 404).map((v) => v - 8), 66, 62], walkX: 830, do: playChange },
  ],
  next() {
    if (!flag('mailSortDone')) return 'pip';
    if (!flag('recipeDone')) return 'rosie';
    if (!flag('hasShinyButton')) return 'fountain';
    if (!flag('changeDone')) return 'cashbox';
    return null;
  },
};

// =====================================================================
//  Market Lane
// =====================================================================
const marketArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(700, 80)}${cloud(90, 0.8, 110, 60)}${cloud(40, 0.6, 140, 10)}
  <path d="M0 470q200-80 420-20t604-30v120H0z" fill="#b5e09a"/>
  <path d="M0 500q512-40 1024 0v268H0z" fill="#8fd16f"/>
  <path d="M0 600q512-30 1024 0v168H0z" fill="url(#cobble)"/>
  <path d="M0 96q130 60 260 0q130 60 260 0q130 60 260 0q130 60 260 0" fill="none" stroke="${O}" stroke-width="3"/>
  ${Array.from({ length: 16 }, (_, i) => { const x = 20 + i * 64, t = (x % 260) / 260, y = 96 + 120 * t * (1 - t); return `<path d="M${x - 14} ${y}l14 30 14-30z" fill="${['#ff7a9a', '#ffd54a', '#7cc8f2', '#8fd16f'][i % 4]}" stroke="${O}" stroke-width="2.500" stroke-linejoin="round"/>`; }).join('')}

  <!-- Bea's Honey Stand (game 1's stand, moved left) -->
  <g transform="translate(-560,0)">
    <rect x="704" y="372" width="12" height="190" fill="#a8713f" ${st} stroke-width="3"/><rect x="864" y="372" width="12" height="190" fill="#a8713f" ${st} stroke-width="3"/>
    <rect x="692" y="482" width="196" height="84" rx="6" fill="#e8b25a" ${st}/>
    <path d="M722 510l12-7 12 7v14l-12 7-12-7zM772 524l12-7 12 7v14l-12 7-12-7zM824 506l12-7 12 7v14l-12 7-12-7z" fill="#f6c94a" stroke="#c98f2c" stroke-width="3"/>
    ${[728, 762, 796].map((x) => `<rect x="${x}" y="452" width="24" height="30" rx="6" fill="#f6a52c" ${st} stroke-width="3"/><rect x="${x + 2}" y="446" width="20" height="8" rx="2" fill="#fffaf0" ${st} stroke-width="2.500"/>`).join('')}
    <path d="M678 384L702 330H878L902 384Z" fill="#ffd54a" ${st}/>
    <path d="M724 330L706 384h36l10-54zM796 330l-6 54h36l-2-54zM852 330l14 54h36L878 330z" fill="#fffaf0" opacity=".85"/>
    <path d="M678 384q18 16 37 0q19 16 37 0q19 16 38 0q18 16 37 0q19 16 37 0q19 16 38 0" fill="none" ${st}/>
    <g><path d="M822 482q-10-22 4-38q4-22 22-24q18 2 22 24q14 16 4 38z" fill="#f6b23c" ${st} stroke-width="3"/><path d="M826 468h44M828 452h40" stroke="#d98a2c" stroke-width="3" stroke-linecap="round"/><ellipse cx="848" cy="474" rx="7" ry="6" fill="${O}"/></g>
    <g id="slot-bea"></g>
  </g>
  ${sign(230, 300, 170, "Bea's Honey", '#fff3b0')}

  <!-- apple cart -->
  <g id="applecart"><rect x="360" y="540" width="110" height="50" rx="6" fill="#c98f5a" ${st}/><circle cx="384" cy="600" r="16" fill="#fff3d6" ${st} stroke-width="3"/><circle cx="446" cy="600" r="16" fill="#fff3d6" ${st} stroke-width="3"/>
    <g id="apples">${[[378, 534], [400, 530], [424, 534], [448, 530], [390, 516], [414, 514], [438, 516]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#e2473b" ${st} stroke-width="2.500"/><path d="M${x} ${y - 10}l3-6" stroke="${O}" stroke-width="2.500"/>`).join('')}</g></g>

  <!-- Sprout's Seed Shop -->
  <rect x="500" y="250" width="320" height="320" rx="8" fill="#dff0c8" ${st} stroke-width="5"/>
  <path d="M484 262l40-60h272l40 60z" fill="#62b865" ${st} stroke-width="5"/>
  <path d="M520 262v-12M600 262v-12M680 262v-12M760 262v-12" stroke="#fffaf0" stroke-width="10"/>
  ${sign(660, 230, 220, "Sprout's Seeds", '#fffaf0', 24)}
  <rect x="530" y="300" width="260" height="170" rx="10" fill="#7a5a3c" ${st}/>
  <g id="slot-clover"></g>
  <rect x="514" y="460" width="292" height="28" rx="6" fill="#a8713f" ${st}/>
  ${[0, 1, 2, 3, 4].map((i) => `<rect x="${540 + i * 50}" y="432" width="34" height="28" rx="4" fill="${['#ffd54a', '#ff9ec4', '#9be7ff', '#c58af0', '#ff9d4a'][i]}" ${st} stroke-width="2.500"/>`).join('')}
  <path d="M520 488v80h280v-80" fill="#c9e7a8" ${st}/>
  ${flowerDot(540, 562, '#ff7a9a')}${flowerDot(580, 562, '#ffd54a')}${flowerDot(740, 562, '#c58af0')}${flowerDot(780, 562, '#ff7a9a')}

  <!-- crates (with coins hiding behind) -->
  ${coinPile(892, 584, 'marketCoins')}
  <rect x="850" y="520" width="70" height="60" rx="4" fill="#d9a066" ${st}/><path d="M850 540h70M850 560h70" stroke="#b9793f" stroke-width="3"/>
  <rect x="872" y="470" width="56" height="50" rx="4" fill="#d9a066" ${st}/><path d="M872 487h56M872 503h56" stroke="#b9793f" stroke-width="3"/>
  <rect x="960" y="430" width="10" height="160" fill="#8a5a34" ${st} stroke-width="3"/>
  <path d="M916 440h80l20 20-20 20h-80z" fill="#f6e2c0" ${st} stroke-width="3"/><path d="M930 464q8-9 16 0t16 0 16 0" fill="none" stroke="#4ab0e8" stroke-width="5" stroke-linecap="round"/>

  <g id="slot-biscuit"></g>
  ${tuft(40, 720, 0.3)}${tuft(470, 742, 1.4)}`;

async function visitBea(game) {
  const bea = game.actors.bea;
  if (bea) bea.react('wave');
  if (!flag('talkedBea')) {
    await game.say(['bea_hi_01', 'bea_hi_02']);
    setFlag('talkedBea');
  } else await game.say('bea_again');
  await play(game, 'beeCount', 'beeCountDone', 'bea');
}
async function visitClover(game) {
  const c = game.actors.clover;
  if (c) c.react('wave');
  if (!flag('talkedClover')) {
    await game.say(['clover_hi_01', 'clover_hi_02']);
    setFlag('talkedClover');
  }
  await seedShop(game);
}
async function applesSurprise(game, root) {
  const a = root.querySelector('#apples');
  sfx('rattle');
  const kids = [...a.children].filter((n) => n.tagName === 'circle').sort((m, n) => +m.getAttribute('cy') - +n.getAttribute('cy')).slice(0, 3);
  // each apple moves with its stem (the path right after it)
  const move = (k, v) => { k.setAttribute('transform', v); if (k.nextElementSibling) k.nextElementSibling.setAttribute('transform', v); };
  await Promise.all(kids.map((k, i) => tween(1000, (t) => move(k, `translate(${(60 + i * 40) * t},${86 * Math.min(1, t * 2) - (t > 0.5 ? Math.abs(Math.sin(t * 12)) * 8 : 0)})`), (t) => t)));
  quip(game, 'biscuit_apples', 0.4);
  await wait(600);
  kids.forEach((k) => { k.removeAttribute('transform'); if (k.nextElementSibling) k.nextElementSibling.removeAttribute('transform'); });
}

const market = {
  area: 'hollow', ground: GROUND + 6, scale: SCALE,
  art: marketArt,
  actors: [
    { def: BEA, x: 760, y: 486, scale: 0.6, slot: '#slot-bea', dir: 1 },
    { def: CLOVER, x: 660, y: 470, scale: 0.78, slot: '#slot-clover' },
  ],
  update(root) { showPile(root, 'marketCoins'); },
  exits: [
    { dir: 'left', to: 'square' },
    { dir: 'right', to: 'coastPath' },
  ],
  hotspots: [
    { id: 'apples', rect: [356, 500, 120, 110], surprise: applesSurprise },
    coinSpot('marketCoins', [850, 464, 84, 130], 892, 560),
    { id: 'bea', rect: [120, 330, 220, 236], walkX: 300, do: visitBea },
    { id: 'clover', rect: [530, 290, 260, 200], walkX: 660, do: visitClover },
  ],
  next() {
    if (!flag('beeCountDone')) return 'bea';
    if (!flag('talkedClover')) return 'clover';
    return null;
  },
};

// =====================================================================
//  Park
// =====================================================================
const duck = (i) => `<g id="duck${i}"><g class="bob" style="animation-delay:-${i * 0.7}s;animation-duration:2.2s">
  <path d="M-22 0q-4-22 18-22q8-18 22-8q8 8 0 16q12 2 8 14z" fill="#fffaf0" ${st} stroke-width="3"/><path d="M18-22l14 3-12 5z" fill="#f6a52c" ${st} stroke-width="2"/><circle cx="12" cy="-24" r="2.400" fill="${O}"/></g></g>`;
const DUCKS = [[420, 592], [500, 602], [580, 590]];
const parkArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(620, 70)}${cloud(80, 0.9, 100, 50)}${cloud(160, 0.6, 130, 5)}
  <!-- the Whispering Woods, all along the back, with the path into them in the middle -->
  <path d="M-10 480V250q60-60 130-20q60-70 140-20q70-60 140 0q60-40 110-10q50-40 110 0q70-60 140-10q60-50 130 0q60-30 104 10h40v290z" fill="#2f5b3c" ${st} stroke-width="4"/>
  ${[50, 130, 210, 300, 380, 640, 720, 800, 880, 960].map((x, i) => `<path d="M${x} ${400 + (i % 2) * 20}l-48 0 48-${140 + (i % 3) * 20} 48 ${140 + (i % 3) * 20}z" fill="#24492f" ${st} stroke-width="3"/>`).join('')}
  <path d="M462 470V392q50-56 100 0v78z" fill="#16301f"/>
  <path d="M458 470V380q-4-30 18-40M566 470V380q4-30-18-40" fill="none" stroke="#5a3a22" stroke-width="16" stroke-linecap="round"/>
  <path d="M458 470V380q-4-30 18-40M566 470V380q4-30-18-40" fill="none" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/>
  <path d="M0 470q240-60 520-20t504-30v120H0z" fill="#b5e09a"/>
  <path d="M478 470h68l28 60h-124z" fill="#d9c9a0"/>
  <!-- a mossy stone wall across the park: the path goes through a gap, the mossy gate is beside it -->
  ${[[-10, 452], [584, 452]].map(([x0, w]) => `<path d="M${x0} 510v-62h${w}v62z" fill="#a9a9a0" ${st}/>`).join('')}
  ${Array.from({ length: 30 }, (_, i) => { const x = 6 + i * 34; return x > 440 && x < 584 ? '' : `<path d="M${x} ${466 + (i % 2) * 22}h22" stroke="#8a8a80" stroke-width="3"/>`; }).join('')}
  <path d="M20 452q30-10 60 0M260 452q40-12 70 0M820 452q30-10 70 0" fill="none" stroke="#6dbb5a" stroke-width="8" stroke-linecap="round"/>
  <rect x="436" y="430" width="22" height="82" rx="4" fill="#b9b9b0" ${st}/><rect x="566" y="430" width="22" height="82" rx="4" fill="#b9b9b0" ${st}/>
  <g id="mossygate"><rect x="650" y="414" width="100" height="98" rx="10" fill="#7a5a3c" ${st}/><path d="M675 414v98M700 414v98M725 414v98" stroke="${O}" stroke-width="3"/>
    <path d="M648 430q20 10 40-4t34 6 30-6M652 480q20-10 36 4t30-6 32 4" fill="none" stroke="#6dbb5a" stroke-width="9" stroke-linecap="round"/><circle cx="736" cy="466" r="6" fill="#ffd54a" ${st} stroke-width="2"/></g>
  <!-- once the Woods are solved the gate stands open: a shortcut to the Witch Hut -->
  <g id="mossyopen" style="display:none"><rect x="650" y="414" width="100" height="98" rx="10" fill="#1f3a28" ${st}/><path d="M660 512q40-40 80 0" fill="#3c6b4a"/>
    <path d="M650 414l-26 12v94l26-8z" fill="#7a5a3c" ${st}/><path d="M628 440q10 8 20 0M628 490q10-8 20 2" fill="none" stroke="#6dbb5a" stroke-width="7" stroke-linecap="round"/></g>
  <path d="M0 520q512-40 1024 0v248H0z" fill="#8fd16f"/>
  <!-- duck pond -->
  <ellipse cx="500" cy="594" rx="150" ry="28" fill="#7cc8f2" stroke="#4a9fd0" stroke-width="5"/>
  <path d="M396 588q14-6 28 0M560 600q14-6 28 0" stroke="#d6f1ff" stroke-width="4" stroke-linecap="round" fill="none"/>
  ${DUCKS.map(([x, y], i) => `<g transform="translate(${x},${y})">${duck(i)}</g>`).join('')}
  <!-- swing set -->
  <path d="M206 600l30-170M334 600l-30-170M226 430h88" fill="none" stroke="#e2473b" stroke-width="10" stroke-linecap="round"/>
  <g id="swing"><path d="M250 432v120M290 432v120" stroke="${O}" stroke-width="3"/><rect x="240" y="550" width="60" height="12" rx="4" fill="#ffd54a" ${st} stroke-width="3"/></g>
  <!-- the squirrel's tree -->
  <rect x="868" y="310" width="34" height="290" rx="8" fill="#8a5a34" ${st} stroke-width="5"/>
  <g class="sway" style="transform-origin:885px 320px;animation-duration:5.5s">
    ${[[850, 260, 70], [930, 250, 66], [890, 190, 76]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${O}"/>`).join('')}
    ${[[850, 260, 70, '#e8622c'], [930, 250, 66, '#f08a2c'], [890, 190, 76, '#f6b23c']].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r - 3}" fill="${c}"/>`).join('')}</g>
  <g id="squirrel" transform="translate(888,380)"><g class="bob" style="animation-duration:1.6s">
    <path d="M10 0q30-10 22-46q-4-14-16-8q10 20-8 40z" fill="#c8662c" ${st} stroke-width="3"/>
    <ellipse cx="0" cy="-6" rx="14" ry="16" fill="#d9773a" ${st} stroke-width="3"/><circle cx="-6" cy="-24" r="11" fill="#d9773a" ${st} stroke-width="3"/>
    <path d="M-12-32l-2-10 8 5z" fill="#d9773a" ${st} stroke-width="2"/><circle cx="-10" cy="-26" r="2" fill="${O}"/></g></g>
  ${bush(90, 608, 0.9)}
  ${coinPile(176, 612, 'parkCoins')}
  ${bush(150, 618, 0.6, '#4f9d52')}
  <g id="slot-biscuit"></g>
  ${tuft(330, 740, 0.4)}${tuft(980, 720, 1.2)}`;

let ducking = false;
async function ducksFollow(game, root) {
  if (ducking || !game.biscuit) return;
  ducking = true;
  sfx('honk');
  const bx = Math.max(380, Math.min(620, game.biscuit.x));
  await Promise.all(DUCKS.map(([x, y], i) => {
    const d = root.querySelector(`#duck${i}`), tx = bx - 60 + i * 50 - x;
    return tween(1400 + i * 200, (t) => d.setAttribute('transform', `translate(${tx * t},0) scale(${tx < 0 ? -1 : 1},1)`));
  }));
  quip(game, 'biscuit_ducks', 0.5);
  await wait(2200);
  await Promise.all(DUCKS.map((_, i) => {
    const d = root.querySelector(`#duck${i}`), m = /translate\(([-\d.]+)/.exec(d.getAttribute('transform') || ''), dx = m ? +m[1] : 0;
    return tween(1400, (t) => d.setAttribute('transform', `translate(${dx * (1 - t)},0) scale(${dx < 0 ? 1 : -1},1)`));
  }));
  DUCKS.forEach((_, i) => root.querySelector(`#duck${i}`).removeAttribute('transform'));
  ducking = false;
}
async function swingSurprise(game, root) {
  sfx('squeak');
  await anim(root.querySelector('#swing'), [0, 30, -26, 20, -14, 6, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1800, origin: '50% 0%' });
}
let squirrelBusy = false;
async function squirrelSurprise(game, root) {
  const b = game.biscuit;
  if (squirrelBusy || !b || game.busy) return;
  squirrelBusy = true;
  const sq = root.querySelector('#squirrel'), hat = b.node.querySelector('.p-hat');
  const from = [888, 380], hatY = b.y - 150 * b.scale;
  const at = (x, y, f = 1) => sq.setAttribute('transform', `translate(${x},${y}) scale(${f},1)`);
  sfx('squeak');
  await tween(700, (t) => at(888 + (b.x - 888) * t, 380 + (hatY - 380) * t - Math.sin(Math.PI * t) * 80, b.x < 888 ? 1 : -1));
  // grab the hat
  hat.style.visibility = 'hidden';
  const flying = S(hat.outerHTML, { 'pointer-events': 'none' }, root);
  flying.firstElementChild.style.visibility = '';
  const placeHat = (x, y) => flying.setAttribute('transform', `translate(${x},${y + 150 * b.scale}) scale(${b.scale})`);
  sfx('boing');
  b.react('tilt');
  const lap = [[b.x - 160, 560], [b.x + 140, 540], [b.x, hatY]];
  let px = b.x, py = hatY;
  for (const [x, y] of lap) {
    const x0 = px, y0 = py;
    sfx('squeak');
    await tween(600, (t) => { const cx = x0 + (x - x0) * t, cy = y0 + (y - y0) * t - Math.sin(Math.PI * t) * 60; at(cx, cy, x < x0 ? 1 : -1); placeHat(cx, cy - 20); });
    px = x; py = y;
  }
  flying.remove();
  hat.style.visibility = '';
  b.react('bounce');
  sfx('chime');
  await tween(700, (t) => at(px + (from[0] - px) * t, py + (from[1] - py) * t - Math.sin(Math.PI * t) * 80, from[0] < px ? 1 : -1));
  at(...from);
  quip(game, 'biscuit_hat_back', 0.6);
  squirrelBusy = false;
}

const park = {
  area: 'hollow', ground: GROUND + 6, scale: SCALE,
  art: parkArt,
  update(root) {
    showPile(root, 'parkCoins');
    const open = flag('woodsSolved');
    root.querySelector('#mossygate').style.display = open ? 'none' : '';
    root.querySelector('#mossyopen').style.display = open ? '' : 'none';
  },
  async onEnter(game) {
    if (!consumeBlown()) return;
    if (game.biscuit) game.biscuit.react('tilt');
    await game.say('biscuit_woods_blown');
  },
  exits: [
    { dir: 'right', to: 'garden' },
    { dir: 'left', to: 'zooGate' },
    { dir: 'up', to: 'woods', rect: [456, 290, 112, 180], walkX: 512 },
    { dir: 'in', to: 'witchHut', rect: [646, 410, 108, 104], walkX: 700, blocked: () => (flag('woodsSolved') ? null : 'biscuit_mossy_gate') },
  ],
  hotspots: [
    { id: 'swing', rect: [226, 430, 88, 140], surprise: swingSurprise },
    { id: 'squirrel', rect: [858, 340, 64, 60], surprise: squirrelSurprise },
    { id: 'pond', rect: [360, 564, 280, 56], surprise: ducksFollow },
    coinSpot('parkCoins', [40, 540, 170, 80], 176, 590),
  ],
  next() { return flag('coins_parkCoins') ? null : 'parkCoins'; },
};

// =====================================================================
//  Hilltop
// =====================================================================
const hilltopArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  <g opacity=".55">${moon(150, 110, 40)}</g>
  ${cloud(70, 0.8, 90, 40)}${cloud(190, 0.6, 120, 100)}${cloud(140, 1, 150, 10)}
  <!-- Maple Hollow far below -->
  <path d="M0 440q260-30 520 0t504-10v338H0z" fill="#a6d98a"/>
  ${[[40, 452], [86, 456], [132, 450], [214, 455], [262, 450]].map(([x, y], i) => `<rect x="${x}" y="${y - 22}" width="30" height="22" fill="${['#fbe7c1', '#fff3d6', '#e8b25a', '#dff0c8', '#fbe7c1'][i]}" stroke="${O}" stroke-width="2"/><path d="M${x - 5} ${y - 21}l20-17 20 17z" fill="${['#c8553d', '#4f9d8f', '#3f6fc4', '#62b865', '#e2473b'][i]}" stroke="${O}" stroke-width="2"/>`).join('')}
  <rect x="178" y="406" width="11" height="48" fill="#e8b25a" stroke="${O}" stroke-width="2"/><path d="M174 408l10-14 10 14z" fill="#c8553d" stroke="${O}" stroke-width="2"/>
  <ellipse cx="320" cy="460" rx="26" ry="6" fill="#7cc8f2"/>
  <!-- the hilltop itself -->
  <path d="M-10 768V570q200-110 520-120q320 10 524 150v168z" fill="#8fd16f" ${st} stroke-width="5"/>
  <path d="M60 768q30-90 140-170" fill="none" stroke="#f1dfb8" stroke-width="54" stroke-linecap="round"/>
  <!-- balloon pad -->
  <ellipse cx="620" cy="560" rx="130" ry="26" fill="#d9c08a" ${st}/><path d="M540 556h160" stroke="#c9a15a" stroke-width="5" stroke-dasharray="14 10"/>
  <g id="balloon"><g class="bob" style="animation-duration:3.4s">
    <path d="M560 336l40 170M680 336l-40 170" stroke="${O}" stroke-width="4"/>
    <g transform="translate(620,230)">${balloonEnvelope(130)}</g>
    <rect x="580" y="490" width="80" height="58" rx="8" fill="#a8713f" ${st} stroke-width="5"/><path d="M580 510h80M580 530h80M600 490v58M620 490v58M640 490v58" stroke="${O}" stroke-width="2.500"/>
  </g></g>
  <path d="M672 552q14 14 12 40" fill="none" stroke="#c9a15a" stroke-width="5"/><path d="M674 600l12-16 10 20z" fill="#8a5a34" ${st} stroke-width="3"/>
  <g id="slot-ollie"></g>
  <!-- kite tree -->
  <rect x="884" y="380" width="26" height="180" rx="6" fill="#8a5a34" ${st} stroke-width="4"/>
  ${maple(897, 400, 0.9, 1.3).replace(/<rect[^>]*\/>/, '')}
  <g id="kite"><path d="M840 300l20-34 20 34-20 30z" fill="#ff7a9a" ${st} stroke-width="3"/><path d="M860 330q-10 30 20 60" fill="none" stroke="${O}" stroke-width="2.500"/></g>
  <!-- dandelions -->
  <g id="dandelions">${[[300, 560], [340, 574], [380, 556]].map(([x, y]) => `<path d="M${x} ${y}v-36" stroke="#4f9d52" stroke-width="4"/><circle cx="${x}" cy="${y - 42}" r="12" fill="#fffaf0" stroke="#d6dbe6" stroke-width="2.500"/>`).join('')}</g>
  <!-- signpost to the country fair -->
  <rect x="966" y="470" width="10" height="120" fill="#8a5a34" ${st} stroke-width="3"/>
  <path d="M920 476h76l20 20-20 20h-76z" fill="#ff9ec4" ${st} stroke-width="3"/><circle cx="950" cy="496" r="10" fill="#ffd54a" stroke="${O}" stroke-width="2.500"/>
  <g id="slot-biscuit"></g>
  ${tuft(460, 700, 0.4)}${tuft(800, 690, 1.2)}`;

async function talkToOllie(game) {
  const o = game.actors.ollie;
  if (o) o.react('wave');
  if (!flag('talkedOllie')) {
    await game.say(['ollie_hi_01', 'ollie_hi_02']);
    setFlag('talkedOllie');
    if (hasItem('shinyButton')) await game.say('biscuit_ollie_trade');
    if (!hasItem('compass')) return;
  }
  if (flag('ollieFlies')) { await game.say('ollie_balloon_ready'); return; }
  if (hasItem('compass')) { await giveCompass(game); return; }
  await game.say('ollie_wait');
}
/** Ollie gets his compass back, and the balloon can fly to the Sky Islands. */
async function giveCompass(game) {
  const o = game.actors.ollie;
  removeItem('compass');
  setFlag('ollieFlies');
  sfx('tada');
  if (o) { o.react('dance'); sparkles(stage.fx, o.x, o.y - 120, 12, 90); }
  await game.say('ollie_compass');
  await game.say('ollie_compass_fly');
}
async function kiteSurprise(game, root) {
  sfx('whoosh');
  await anim(root.querySelector('#kite'), [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-120px,-180px) rotate(-30deg)' }, { transform: 'translate(-60px,-230px) rotate(20deg)' }, { transform: 'translate(0,0) rotate(0)' }], { duration: 2600 });
  quip(game, 'biscuit_kite', 0.4);
}
async function dandelionSurprise(game, root) {
  sfx('whoosh');
  for (let i = 0; i < 10; i++) {
    const s = S('<path d="M0 0v-8M-4-8h8" stroke="#fffaf0" stroke-width="2"/>', { 'pointer-events': 'none' }, root);
    const x0 = 300 + rand(0, 80), y0 = 510 + rand(0, 20);
    tween(2200, (t) => { s.setAttribute('transform', `translate(${x0 + 260 * t + Math.sin(t * 9 + i) * 20},${y0 - 220 * t})`); s.style.opacity = 1 - t; }, (t) => t).then(() => s.remove());
  }
  await wait(500);
}

const hilltop = {
  area: 'hollow', ground: GROUND - 20, scale: SCALE,
  entries: { square: [160, 1], balloonLanding: [480, 1] },
  art: hilltopArt,
  actors: [{ def: OLLIE, x: 760, y: 590, scale: 0.62, slot: '#slot-ollie', dir: -1 }],
  exits: [
    { dir: 'down', to: 'square', rect: [40, 600, 170, 80], walkX: 140 },
    { dir: 'right', to: 'meadowLane' },
    { dir: 'up', to: 'balloonLanding', rect: [540, 100, 170, 460], walkX: 500, when: () => flag('ollieFlies'), go: (g) => balloonRide(g, 'balloonLanding', 'up') },
  ],
  hotspots: [
    { id: 'kite', rect: [826, 256, 70, 90], surprise: kiteSurprise },
    { id: 'dandelions', rect: [284, 500, 116, 80], surprise: dandelionSurprise },
    { id: 'town', rect: [20, 380, 330, 90], walkX: 260, say: 'biscuit_view' },
    { id: 'balloon', rect: [540, 100, 170, 460], walkX: 500, when: () => !flag('ollieFlies'), do: talkToOllie, accepts: { compass: giveCompass } },
    { id: 'ollie', rect: [710, 390, 110, 210], walkX: 660, do: talkToOllie, accepts: { compass: giveCompass } },
  ],
  next() { return !flag('talkedOllie') || (hasItem('compass') && !flag('ollieFlies')) ? 'ollie' : null; },
};

export default { home, garden, square, market, park, hilltop };

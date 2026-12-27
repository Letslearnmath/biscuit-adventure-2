// The Maple Hollow Zoo: five screens west of the Park.
//
//      Lily Pond          Jungle House (Mags, Momo, Animal Sound Match)
//         │ up               │ up
//   Penguin Cove ── Savanna ── Zoo Gate ── Park (Maple Hollow)
//   (Penguin Parade) (Feeding Time) (Hattie, Gift Shop)
//
// The missing-item hunt: eight animals each miss something. Tapping an animal plays its
// clue (an action and a line); from the second visit a thought bubble shows the item too.
// Six items are hidden around the Zoo and two are sold in the Gift Shop. Dropping the right
// item on an animal pays 10 coins and a Journal sticker. Sunny also gives the Conch Shell;
// once all eight are happy, Hattie gives the rocket's Fuel Tank.
// Mags the Magpie trades Ollie's Compass for the Shiny Button.
import { S, el, anim, tween, wait, rand, sparkles, flash } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { flag, setFlag } from '../engine/quests.js';
import { addItem, hasItem, removeItem } from '../engine/inventory.js';
import { pay } from '../engine/wallet.js';
import { saveState } from '../engine/save.js';
import { ITEMS } from '../data/items.js';
import { HATTIE, GIGI, LEO, TOBIAS, WENDELL, SUNNY, MOMO, MAGS, ELLIE, FIFI } from '../characters/zoo.js';
import { O, st, cloud, tuft, bush, coinPile, sign } from './parts.js';
import { openShop } from './shop.js';
import { wearShopItem, boughtWear } from './wardrobe.js';
import { WEAR } from '../data/wardrobe.js';
import { ownsWear } from '../engine/wardrobe.js';

const quip = (game, id, chance = 0.4) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const GROUND = 650, SCALE = 0.78;
const sun = (x, y) => `<g class="pulse" style="transform-origin:${x}px ${y}px;animation-duration:3s"><circle cx="${x}" cy="${y}" r="70" fill="url(#glowGold)"/><circle cx="${x}" cy="${y}" r="38" fill="#ffd54a" stroke="#f6a52c" stroke-width="4"/></g>`;
const itemAt = (id, x, y, s = 0.6, extra = '') => `<g id="item-${id}" transform="translate(${x - 50 * s},${y - 50 * s}) scale(${s})" ${extra}>${ITEMS[id].art}</g>`;
const fence = (y, x0 = 0, x1 = 1024) => `<path d="M${x0} ${y}h${x1 - x0}M${x0} ${y + 26}h${x1 - x0}" stroke="#a8713f" stroke-width="8"/>
  ${Array.from({ length: Math.ceil((x1 - x0) / 60) + 1 }, (_, i) => `<rect x="${x0 + i * 60 - 6}" y="${y - 14}" width="12" height="60" rx="4" fill="#c98f5a" stroke="${O}" stroke-width="3"/>`).join('')}`;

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
//  The missing-item hunt
// =====================================================================
// bubble: where the thought bubble floats (screen coordinates); act: the clue action.
export const ANIMALS = {
  gigi: { item: 'sweater', bubble: [760, 230], act: 'shiver' },
  leo: { item: 'maneBrush', bubble: [640, 330], act: 'look' },
  tobias: { item: 'readingGlasses', bubble: [330, 440], act: 'squint' },
  wendell: { item: 'floaties', bubble: [560, 420], act: 'backAway' },
  sunny: { item: 'stripedBall', bubble: [880, 300], act: 'honk', gift: 'conchShell' },
  momo: { item: 'bongoDrum', bubble: [380, 330], act: 'pat' },
  ellie: { item: 'rubberDuck', bubble: [470, 320], act: 'squirt' },
  fifi: { item: 'pinkTutu', bubble: [700, 250], act: 'wobble' },
};
const HUNT_ITEMS = Object.values(ANIMALS).map((a) => a.item);
export const helpedCount = () => Object.keys(ANIMALS).filter((a) => flag(`helped_${a}`)).length;
const gotItem = (item) => flag(`got_${item}`) || Object.entries(ANIMALS).some(([a, d]) => d.item === item && flag(`helped_${a}`));

async function clueAction(game, id) {
  const p = game.actors[id];
  if (!p) return;
  const node = p.node.querySelector('.p-react');   // the inner figure (the outer groups hold position and facing)
  switch (ANIMALS[id].act) {
    case 'shiver': sfx('rattle'); flash(node, 'shiver', 1400); break;
    case 'backAway': {
      const x0 = p.x; sfx('splash');
      await p.walkTo(x0 - 60, 200); p.face(1); await wait(300); await p.walkTo(x0, 200); break;
    }
    case 'honk': sfx('honk'); p.react('tilt'); break;
    case 'pat': for (let i = 0; i < 3; i++) { sfx('thud'); p.react('bounce'); await wait(260); } break;
    case 'squirt': {
      sfx('splash');
      const [bx, by] = [p.x + 70 * p.scale * 2, p.y - 60];
      for (let i = 0; i < 8; i++) {
        const d = S('<circle r="6" fill="#7cc8f2" stroke="#4a9fd0" stroke-width="2"/>', { 'pointer-events': 'none' }, game.root);
        const dx = rand(-30, 60);
        tween(900, (t) => d.setAttribute('transform', `translate(${bx + dx * t},${by - Math.sin(Math.PI * t) * 160 + 60 * t})`), (t) => t).then(() => d.remove());
        await wait(60);
      }
      p.react('tilt'); break;
    }
    case 'wobble': await anim(node, [0, -10, 8, -6, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1200, origin: '50% 100%' }); break;
    default: p.react('tilt');
  }
}
async function thought(game, id) {
  const [x, y] = ANIMALS[id].bubble;
  const b = S(`<circle cx="${x - 60}" cy="${y + 70}" r="8" fill="#fffaf0" stroke="${O}" stroke-width="3"/><circle cx="${x - 40}" cy="${y + 50}" r="12" fill="#fffaf0" stroke="${O}" stroke-width="3"/>
    <ellipse cx="${x}" cy="${y}" rx="70" ry="54" fill="#fffaf0" stroke="${O}" stroke-width="4"/>
    <g transform="translate(${x - 40},${y - 40}) scale(.8)">${ITEMS[ANIMALS[id].item].art}</g>`, { class: 'thought' }, game.root);
  b.style.opacity = 0;
  await tween(300, (t) => { b.style.opacity = t; });
  await wait(2600);
  await tween(300, (t) => { b.style.opacity = 1 - t; });
  b.remove();
}
async function visitAnimal(game, id) {
  const p = game.actors[id];
  if (flag(`helped_${id}`)) {
    if (p) p.react('dance');
    sfx('chime');
    if (id === 'gigi') { await anim(p.node.querySelector('.p-react'), [{ transform: 'translateY(0)' }, { transform: 'translateY(30px) rotate(6deg)' }, { transform: 'translateY(0)' }], { duration: 1200, origin: '50% 100%' }); await game.say('biscuit_gigi_sniff'); }
    return;
  }
  const seen = flag(`clue_${id}`);
  const act = clueAction(game, id);
  await game.say(`${id}_clue`);
  await act;
  setFlag(`clue_${id}`);
  if (seen) await thought(game, id);
  else await game.say('biscuit_what_need');
}
async function helpAnimal(game, id) {
  const d = ANIMALS[id], p = game.actors[id];
  removeItem(d.item);
  setFlag(`helped_${id}`);
  sfx('tada');
  if (p) { p.react('dance'); sparkles(stage.fx, p.x, p.y - 100, 12, 100); }
  await game.say(`${id}_thanks`);
  await game.say('biscuit_thanks_animal');
  await pay(10, { x: p ? p.x : 512, y: p ? p.y - 120 : 300 });
  const stk = game.state.stickers || (game.state.stickers = []);
  if (!stk.includes(id)) { stk.push(id); saveState(game.state); }
  await game.say('biscuit_sticker');
  if (d.gift) { await game.say(`${id}_gift`); await addItem(d.gift, { x: p.x, y: p.y - 100 }); }
}
/** A hotspot on an animal: tap for the clue; drop the right item to help. */
function animalSpot(id, rect, walkX) {
  const accepts = {};
  for (const item of HUNT_ITEMS) {
    accepts[item] = async (game) => {
      if (flag(`helped_${id}`) || item !== ANIMALS[id].item) { if (game.biscuit) game.biscuit.react('tilt'); await game.say('biscuit_not_that'); return; }
      await helpAnimal(game, id);
    };
  }
  return { id, rect, walkX, do: (game) => visitAnimal(game, id), accepts };
}
/** A hidden item: tap to pick it up. */
function itemSpot(item, rect, line, walkX) {
  return {
    id: `find-${item}`, rect, walkX, when: () => !gotItem(item),
    async do(game) {
      setFlag(`got_${item}`);
      const g = game.root.querySelector(`#item-${item}`);
      const box = g ? g.getBBox() : null;
      if (g) g.style.display = 'none';
      if (game.biscuit) game.biscuit.react('bounce');
      await game.say(line);
      await addItem(item, box ? { x: rect[0] + rect[2] / 2, y: rect[1] + rect[3] / 2 } : undefined);
    },
  };
}
const showItem = (root, item) => { const g = root.querySelector(`#item-${item}`); if (g) g.style.display = gotItem(item) ? 'none' : ''; };
const nextAnimal = (ids) => ids.find((a) => !flag(`helped_${a}`) && (hasItem(ANIMALS[a].item) || !flag(`clue_${a}`)));

// =====================================================================
//  Zoo Gate: Hattie, the Gift Shop, the lost-and-found board, the peacock
// =====================================================================
const peacock = `<g id="peacock" transform="translate(470,628)">
  <g id="tail" style="transform-origin:0px -40px;transform:scale(.25,.6)">${Array.from({ length: 9 }, (_, i) => { const a = -80 + i * 20; return `<g transform="rotate(${a} 0 -40)"><path d="M0-40q-14-60 0-110q14 50 0 110z" fill="#2e9e8f" stroke="${O}" stroke-width="2"/><circle cx="0" cy="-130" r="10" fill="#3f6fc4" stroke="#ffd54a" stroke-width="3"/></g>`; }).join('')}</g>
  <path d="M-6 0v-14M6 0v-14" stroke="#c98f5a" stroke-width="3"/>
  <ellipse cx="0" cy="-30" rx="20" ry="18" fill="#2b6cb0" stroke="${O}" stroke-width="3"/><path d="M8-42q6-24 2-34" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M8-42q6-24 2-34" fill="none" stroke="#2b6cb0" stroke-width="7" stroke-linecap="round"/>
  <circle cx="10" cy="-80" r="9" fill="#2b6cb0" stroke="${O}" stroke-width="3"/><path d="M18-80l8 3-8 3z" fill="#f6a52c"/><circle cx="12" cy="-82" r="2" fill="#fff"/>
  <path d="M8-90l-4-10M10-90v-12M12-90l4-10" stroke="${O}" stroke-width="2"/><circle cx="4" cy="-100" r="2.500" fill="#2e9e8f"/><circle cx="10" cy="-102" r="2.500" fill="#2e9e8f"/><circle cx="16" cy="-100" r="2.500" fill="#2e9e8f"/></g>`;

const gateArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(560, 70)}${cloud(80, 0.8, 110, 30)}${cloud(150, 0.55, 140, 80)}
  <path d="M-10 460q200-60 420-30t620-20v120H-10z" fill="#b5e09a"/>
  <!-- the Jungle House: a glasshouse full of jungle plants, at the top of the path -->
  <defs><clipPath id="jhGlass"><path d="M60 410V320q110-120 220 0v90z"/></clipPath></defs>
  <g>
    <g clip-path="url(#jhGlass)">
    <path d="M164 404q-6-56 6-102" fill="none" stroke="#8a5a34" stroke-width="10" stroke-linecap="round"/>
    ${[[-70, -20], [-30, -50], [20, -48], [60, -14], [0, -70]].map(([dx, dy]) => `<path d="M170 304q${dx * 0.35} ${dy * 0.7 - 7} ${dx * 0.7} ${dy * 0.7 + 21}q${-dx * 0.14} ${-dy * 0.28 - 4} ${-dx * 0.7} ${-dy * 0.7 - 21}z" fill="#3f9d4a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`).join('')}
    <path d="M60 410V320q110-120 220 0v90z" fill="#bfe6ff" fill-opacity=".75" ${st}/>
    ${[[100, 360, 34, '#4f9d52'], [140, 340, 40, '#62b865'], [210, 345, 42, '#4f9d52'], [250, 372, 28, '#62b865']].map(([x, y, r, c]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="${c}" stroke="${O}" stroke-width="2.500" transform="rotate(${x > 170 ? 24 : -24} ${x} ${y})"/>`).join('')}
    <circle cx="118" cy="372" r="7" fill="#ff7a9a" stroke="${O}" stroke-width="2"/><circle cx="232" cy="362" r="7" fill="#ffd54a" stroke="${O}" stroke-width="2"/>
    <path d="M60 410V320q110-120 220 0v90z" fill="#fff" fill-opacity=".18" ${st}/>
    <path d="M170 228v182M60 350h220M94 278q76-34 152 0M110 254v156M230 254v156" fill="none" stroke="${O}" stroke-width="2.500" opacity=".7"/>
    <path d="M86 318q8-22 22-34" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/></g>
    <path d="M60 410V320q110-120 220 0v90z" fill="none" ${st}/>
    <rect x="52" y="406" width="236" height="30" rx="4" fill="#c8553d" ${st}/><path d="M52 421h236M90 406v15M130 421v15M170 406v15M210 421v15M250 406v15" stroke="#a8432f" stroke-width="2.500"/>
    <path d="M150 436v-46q20-24 40 0v46z" fill="#2f6b3c" ${st} stroke-width="3"/><circle cx="182" cy="414" r="3" fill="#ffd54a"/>
  </g>
  <path d="M0 520q512-40 1024 0v248H0z" fill="#8fd16f"/>
  <path d="M118 660L150 436h40l32 224z" fill="#f1dfb8"/>
  <path d="M-10 700q520-60 1044 0" fill="none" stroke="#f1dfb8" stroke-width="70" stroke-linecap="round"/>
  <!-- the zoo's entrance arch, back toward the Park -->
  <rect x="900" y="300" width="34" height="320" fill="#c98f5a" ${st}/><rect x="1000" y="300" width="34" height="320" fill="#c98f5a" ${st}/>
  <path d="M884 312q84-90 168 0" fill="none" stroke="${O}" stroke-width="26"/><path d="M884 312q84-90 168 0" fill="none" stroke="#62b865" stroke-width="18"/>
  <text x="968" y="272" text-anchor="middle" font-size="30" fill="#fffaf0" stroke="${O}" stroke-width="1.500">ZOO</text>
  <!-- lost and found board -->
  <path d="M310 600V420M420 600V420" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M310 600V420M420 600V420" stroke="#a8713f" stroke-width="5" stroke-linecap="round"/>
  <rect x="292" y="400" width="146" height="120" rx="8" fill="#c98f5a" ${st}/><rect x="302" y="412" width="126" height="98" rx="4" fill="#e9d2a8"/>
  ${sign(365, 394, 128, 'LOST + FOUND', '#fffaf0', 15)}
  <rect x="316" y="460" width="34" height="40" fill="#fffaf0" stroke="${O}" stroke-width="2" transform="rotate(-6 333 480)"/><path d="M322 470h20M322 480h20M322 490h14" stroke="#9aa1ad" stroke-width="2" transform="rotate(-6 333 480)"/>
  ${itemAt('pinkTutu', 392, 466, 0.56)}<circle cx="392" cy="440" r="4" fill="#e2473b" stroke="${O}" stroke-width="1.500"/>
  <!-- the Gift Shop -->
  <g id="giftshop">
    <rect x="620" y="380" width="250" height="230" fill="#fff3d6" ${st} stroke-width="5"/>
    ${Array.from({ length: 7 }, (_, i) => `<path d="M${612 + i * 38} 340h38v40q-19 14-38 0z" fill="${i % 2 ? '#fffaf0' : '#9b7be0'}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`).join('')}
    <path d="M606 340h278" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
    ${sign(745, 314, 160, 'GIFT SHOP', '#ffd54a', 24)}
    <rect x="640" y="400" width="210" height="10" rx="4" fill="#c98f5a" stroke="${O}" stroke-width="2.500"/>
    <g transform="translate(652,410) scale(.5)">${ITEMS.floaties.art}</g><g transform="translate(722,410) scale(.5)">${ITEMS.sweater.art}</g>
    <circle cx="815" cy="436" r="20" fill="#ffd54a" stroke="${O}" stroke-width="3"/><text x="815" y="444" text-anchor="middle" font-size="22" fill="${O}">¢</text>
    <rect x="610" y="520" width="270" height="92" rx="8" fill="#9b7be0" ${st} stroke-width="5"/><path d="M610 540h270" stroke="#b9a4ef" stroke-width="6"/>
  </g>
  <g id="slot-hattie"></g>
  ${peacock}
  ${bush(250, 650, 0.5)}
  ${coinPile(860, 648, 'zooCoins')}
  <g id="slot-biscuit"></g>
  ${tuft(260, 740, 0.4)}${tuft(980, 740, 1.2)}`;

async function visitHattie(game) {
  const h = game.actors.hattie;
  if (h) h.react('wave');
  if (!flag('talkedHattie')) {
    await game.say(['hattie_hi_01', 'hattie_hi_02', 'hattie_hi_03']);
    setFlag('talkedHattie');
    return;
  }
  if (helpedCount() === 8 && !flag('got_fuelTank')) {
    await game.say(['hattie_all_done_01', 'hattie_all_done_02']);
    setFlag('got_fuelTank');
    await addItem('fuelTank', { x: h ? h.x : 560, y: 480 });
    if (game.biscuit) game.biscuit.react('dance');
    await game.say('biscuit_fueltank');
    return;
  }
  await game.say('hattie_again');
}

/** The Gift Shop (the shared shop window in shop.js): the two animal things, then hats, glasses
 *  and other clothes for Biscuit's wardrobe (coins; data/wardrobe.js shop 'hattie'). */
const HATTIE_WEAR = Object.keys(WEAR).filter((id) => WEAR[id].shop === 'hattie');
const SHOP = [['floaties', 15, 'hattie_floaties'], ['sweater', 25, 'hattie_sweater']];
async function giftShop(game) {
  const h = game.actors.hattie;
  if (h) h.react('wave');
  await openShop({
    title: 'GIFT SHOP', color: '#ffd54a', keeper: HATTIE, hello: 'hattie_shop',
    items: [...SHOP.map(([id, price, line]) => ({ id, art: ITEMS[id].art, price, line })), ...HATTIE_WEAR.map((id) => wearShopItem(id, 'hattie'))],
    status: (id) => (WEAR[id] ? (ownsWear(id) ? 'hattie_have_it' : null) : gotItem(id) ? 'hattie_have_it' : null),
    async buy(id, at) {
      if (WEAR[id]) { await boughtWear(id); return; }
      setFlag(`got_${id}`); await addItem(id, at);
    },
    lines: { sold: 'hattie_sold', need: 'hattie_need_more', have: 'hattie_have_it' },
  });
}
let fanned = false;
async function peacockFan(game, root) {
  if (fanned) return;
  fanned = true;
  const t = root.querySelector('#tail');
  sfx('whoosh');
  await tween(600, (k) => { t.style.transform = `scale(${0.25 + 0.75 * k},${0.6 + 0.4 * k})`; });
  quip(game, 'biscuit_peacock', 0.6);
  await wait(2600);
  await tween(600, (k) => { t.style.transform = `scale(${1 - 0.75 * k},${1 - 0.4 * k})`; });
  fanned = false;
}

const zooGate = {
  area: 'zoo', ground: GROUND, scale: SCALE,
  art: gateArt,
  actors: [{ def: HATTIE, x: 580, y: 612, scale: 0.62, slot: '#slot-hattie', dir: -1 }],
  update(root) { showPile(root, 'zooCoins'); showItem(root, 'pinkTutu'); },
  exits: [
    { dir: 'right', to: 'park' },
    { dir: 'left', to: 'savanna' },
    { dir: 'up', to: 'jungleHouse', rect: [120, 420, 110, 150], walkX: 170 },
  ],
  hotspots: [
    { id: 'peacock', rect: [436, 520, 70, 120], surprise: peacockFan },
    coinSpot('zooCoins', [826, 620, 70, 46], 860, 630),
    { id: 'lostfound', rect: [292, 380, 146, 140], walkX: 365, when: () => gotItem('pinkTutu'), say: 'biscuit_lostfound_empty' },
    itemSpot('pinkTutu', [292, 380, 146, 140], 'biscuit_found_tutu', 365),
    { id: 'giftshop', rect: [606, 300, 278, 210], walkX: 700, do: giftShop },
    { id: 'hattie', rect: [536, 480, 90, 140], walkX: 476, do: visitHattie },
  ],
  next() {
    if (!flag('talkedHattie')) return 'hattie';
    if (helpedCount() === 8 && !flag('got_fuelTank')) return 'hattie';
    if (!gotItem('pinkTutu')) return 'find-pinkTutu';
    return null;
  },
  async onEnter(game) {
    if (flag('zooArrived')) return;
    setFlag('zooArrived');
    await wait(300);
    await game.say('biscuit_zoo_arrive');
  },
};

// =====================================================================
//  Savanna: Gigi, Leo, Tobias, the anteater, Feeding Time
// =====================================================================
const acacia = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-8 0q4-80-30-140M4 0q0-80 40-130" fill="none" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M-8 0q4-80-30-140M4 0q0-80 40-130" fill="none" stroke="#8a5a34" stroke-width="11" stroke-linecap="round"/>
  <path d="M-120-150q40-50 120-44q90-6 130 40q-60 24-130 18q-80 6-120-14z" fill="#7aa84a" ${st}/></g>`;
const zebra = (x, y, s = 1, f = 1) => `<g transform="translate(${x},${y}) scale(${s * f},${s})">
  <path d="M-30 0v-34M-14 0v-34M16 0v-34M30 0v-34" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M-30 0v-34M-14 0v-34M16 0v-34M30 0v-34" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="0" cy="-48" rx="44" ry="22" fill="#fffaf0" stroke="${O}" stroke-width="3"/>
  <path d="M-30-66q4 16 0 34M-14-70q4 20 0 42M2-70q4 20 0 42M18-68q4 18 0 38" stroke="#3a3f4b" stroke-width="5" fill="none"/>
  <path d="M-44-52q-10 6-8 20" stroke="${O}" stroke-width="3" fill="none"/>
  <g class="graze"><path d="M36-56q18 10 24 40" fill="none" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M36-56q18 10 24 40" fill="none" stroke="#fffaf0" stroke-width="12" stroke-linecap="round"/>
    <path d="M40-66q10-6 14 4" stroke="#3a3f4b" stroke-width="5" fill="none"/><ellipse cx="62" cy="-12" rx="11" ry="9" fill="#3a3f4b" stroke="${O}" stroke-width="2.500"/>
    <path d="M44-62l-2-12 8 6z" fill="#fffaf0" stroke="${O}" stroke-width="2"/><circle cx="56" cy="-30" r="2.500" fill="${O}"/></g></g>`;
const savannaArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(180, 80)}${cloud(90, 0.7, 120, 60)}
  <path d="M-10 450q200-60 420-30t620-20v120H-10z" fill="#e9d48a"/>
  ${acacia(560, 470, 0.9)}
  <!-- the sneezy anteater by the tree -->
  <g id="anteater" transform="translate(470,500)"><path d="M-30 0v-10M20 0v-10" stroke="${O}" stroke-width="6" stroke-linecap="round"/><ellipse cx="0" cy="-22" rx="40" ry="18" fill="#9b8b7a" stroke="${O}" stroke-width="3"/>
    <path d="M30-26q30-4 56 10" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M30-26q30-4 56 10" fill="none" stroke="#9b8b7a" stroke-width="6" stroke-linecap="round"/><path d="M-40-26q-26-14-30 8q14 6 30 0z" fill="#7d6e60" stroke="${O}" stroke-width="2.500"/><circle cx="34" cy="-30" r="2.500" fill="${O}"/></g>
  <path d="M0 520q512-40 1024 0v248H0z" fill="#d9c070"/>
  ${fence(470, -10, 400)}
  <path d="M-10 700q520-60 1044 0" fill="none" stroke="#f1dfb8" stroke-width="70" stroke-linecap="round"/>
  <!-- picnic table with someone's glasses -->
  <rect x="40" y="540" width="170" height="16" rx="5" fill="#c98f5a" ${st}/><path d="M60 556l-14 56M190 556l14 56M70 590h110" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
  ${itemAt('readingGlasses', 150, 526, 0.5)}
  <!-- Tobias's book -->
  <g transform="translate(326,612) rotate(-8)"><rect x="-26" y="-34" width="52" height="40" rx="4" fill="#3f8fd6" ${st} stroke-width="3"/><path d="M0-34v40" stroke="${O}" stroke-width="2.500"/></g>
  <g id="slot-tobias"></g>
  <!-- Feeding Time: two zebras grazing at a feeding trough full of food -->
  <g id="trough">
    <path d="M446 570h84l-8 36h-68z" fill="#c98f5a" ${st}/><path d="M454 606l-6 22M514 606l6 22" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
    <path d="M450 572q14-16 28-4q12-14 24-2q12-12 26 6z" fill="#e8c95a" ${st} stroke-width="3"/>
    <circle cx="486" cy="562" r="7" fill="#e2473b" stroke="${O}" stroke-width="2"/><path d="M500 556l16 18" stroke="#f6a52c" stroke-width="7" stroke-linecap="round"/>
    ${zebra(404, 618, 0.9, 1)}
  </g>
  <!-- the rock (with a brush behind it) and Leo's puddle -->
  ${itemAt('maneBrush', 594, 562, 0.5)}
  <path d="M520 620q-6-60 40-66q50-4 56 30q4 30-20 36z" fill="#a9a39a" ${st}/><path d="M540 580q16-10 36-6" fill="none" stroke="#c9c3ba" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="716" cy="622" rx="66" ry="12" fill="#7cc8f2" stroke="#4a9fd0" stroke-width="4"/>
  <g id="slot-leo"></g>
  <path d="M850 360q-14 10-30 4M870 380q-14 10-30 4" fill="none" stroke="#7cc8f2" stroke-width="4" stroke-linecap="round" class="twinkle"/>
  <g id="slot-gigi"></g>
  <g id="slot-biscuit"></g>
  ${tuft(260, 740, 0.4)}${tuft(980, 740, 1.2)}`;

async function anteaterSneeze(game, root) {
  const a = root.querySelector('#anteater');
  sfx('sneeze');
  await anim(a, [{ transform: 'translate(470px,500px)' }, { transform: 'translate(460px,500px) rotate(-6deg)' }, { transform: 'translate(478px,500px)' }, { transform: 'translate(470px,500px)' }], { duration: 500, origin: '0 0' });
  for (let i = 0; i < 6; i++) {
    const d = S('<circle r="3" fill="#3a2412"/>', { 'pointer-events': 'none' }, root);
    const dx = rand(10, 80), dy = rand(-20, 20);
    tween(700, (t) => { d.setAttribute('transform', `translate(${556 + dx * t},${484 + dy * t})`); d.style.opacity = 1 - t; }).then(() => d.remove());
  }
  quip(game, 'biscuit_anteater', 0.5);
}
const savanna = {
  area: 'zoo', ground: GROUND, scale: SCALE,
  art: savannaArt,
  actors: [
    { def: TOBIAS, x: 252, y: 620, scale: 0.7, slot: '#slot-tobias' },
    { def: LEO, x: 690, y: 640, scale: 0.55, slot: '#slot-leo', dir: -1 },
    { def: GIGI, x: 820, y: 640, scale: 0.75, slot: '#slot-gigi', dir: -1 },
  ],
  update(root) { showItem(root, 'readingGlasses'); showItem(root, 'maneBrush'); },
  exits: [
    { dir: 'right', to: 'zooGate' },
    { dir: 'left', to: 'penguinCove' },
  ],
  hotspots: [
    { id: 'anteater', rect: [420, 460, 140, 50], surprise: anteaterSneeze },
    itemSpot('readingGlasses', [100, 490, 100, 60], 'biscuit_found_glasses', 160),
    itemSpot('maneBrush', [520, 510, 120, 110], 'biscuit_found_brush', 520),
    { id: 'feeding', rect: [360, 520, 170, 120], walkX: 450, do: (game) => play(game, 'feedingTime', 'feedingDone') },
    animalSpot('tobias', [180, 540, 160, 100], 330),
    animalSpot('leo', [630, 520, 130, 140], 620),
    animalSpot('gigi', [760, 330, 200, 330], 760),
  ],
  next() {
    const a = nextAnimal(['tobias', 'leo', 'gigi']);
    if (a) return a;
    if (!flag('feedingDone')) return 'feeding';
    return null;
  },
};

// =====================================================================
//  Penguin Cove: Wendell, Sunny's show pool, the igloo, Penguin Parade
// =====================================================================
const coveArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${cloud(80, 0.8, 110, 20)}${cloud(140, 0.5, 140, 90)}
  <path d="M-10 430l120-90 80 60 120-110 140 120 120-70 160 100 120-60 200 80v120H-10z" fill="#eef7ff" ${st}/>
  <path d="M0 500q512-40 1024 0v268H0z" fill="#e3f1fb"/>
  <!-- path up to the Lily Pond, through the pass between two hills -->
  <path d="M396 545L440 412h22l58 133z" fill="#d9c9a8"/>
  <!-- igloo -->
  <g id="igloo"><path d="M60 600q0-150 120-150t120 150z" fill="#fffaf0" ${st}/><path d="M80 560h200M72 520h216M100 486h160M140 460v40M220 460v40M120 520v40M180 520v40M240 520v40" stroke="#cfe3f5" stroke-width="3"/>
    <path d="M144 600v-50q36-30 72 0v50z" fill="#3a5a7a" ${st}/></g>
  ${itemAt('bongoDrum', 180, 584, 0.42)}
  <!-- a huddle of penguins: Penguin Parade -->
  <g id="huddle">${[[300, 600], [340, 590], [378, 604]].map(([x, y], i) => `<g transform="translate(${x},${y}) scale(.6)"><g class="bob" style="animation-delay:-${i * 0.4}s;animation-duration:1.8s"><path d="M0-92q34 4 34 52q0 36-34 40q-34-4-34-40q0-48 34-52z" fill="#3a3f4b" stroke="${O}" stroke-width="4"/><path d="M0-66q20 4 20 30q0 30-20 32q-20-2-20-32q0-26 20-30z" fill="#fff"/><circle cx="-9" cy="-72" r="4" fill="#fff"/><circle cx="9" cy="-72" r="4" fill="#fff"/><path d="M-6-64h12l-6 7z" fill="#f6a52c"/></g></g>`).join('')}
    <path d="M282 520l10-50M398 520l-10-50M292 476q48 14 96 0" fill="none" stroke="${O}" stroke-width="4"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${300 + i * 18} ${478 + (i === 0 || i === 4 ? 0 : 4)}l8 14 8-14z" fill="${['#e2473b', '#ffd54a', '#7cc8f2', '#62b865', '#ff9ec4'][i]}" stroke="${O}" stroke-width="1.500"/>`).join('')}</g>
  <!-- Sunny's show pool -->
  <path d="M580 636q-10-96 180-96t190 96z" fill="#5fb2e8" stroke="#3a8cc4" stroke-width="5"/>
  <path d="M640 600q20-6 40 0M790 580q20-6 40 0M870 616q20-6 40 0" stroke="#d6f1ff" stroke-width="4" fill="none" stroke-linecap="round"/>
  <rect x="780" y="520" width="100" height="70" rx="10" fill="#e2473b" ${st}/><path d="M780 540h100" stroke="#ffd54a" stroke-width="8"/>
  <g id="slot-sunny"></g>
  <g id="slot-wendell"></g>
  ${coinPile(560, 662, 'coveCoins')}
  <g id="slot-biscuit"></g>
  ${tuft(40, 740, 0.4)}`;
async function iglooPeek(game) { await game.say('biscuit_igloo'); }

const penguinCove = {
  area: 'zoo', ground: GROUND + 10, scale: SCALE,
  art: coveArt,
  actors: [
    { def: SUNNY, x: 830, y: 524, scale: 0.6, slot: '#slot-sunny', dir: -1 },
    { def: WENDELL, x: 620, y: 646, scale: 0.7, slot: '#slot-wendell', dir: 1 },
  ],
  update(root) { showPile(root, 'coveCoins'); showItem(root, 'bongoDrum'); },
  exits: [
    { dir: 'right', to: 'savanna' },
    { dir: 'up', to: 'lilyPond', rect: [400, 400, 116, 140], walkX: 458 },
  ],
  hotspots: [
    coinSpot('coveCoins', [526, 636, 70, 46], 560, 650),
    { id: 'igloo', rect: [60, 450, 240, 150], walkX: 180, when: () => gotItem('bongoDrum'), do: iglooPeek },
    itemSpot('bongoDrum', [60, 450, 240, 150], 'biscuit_found_drum', 180),
    { id: 'huddle', rect: [270, 480, 140, 130], walkX: 340, do: (game) => play(game, 'penguinParade', 'paradeDone') },
    animalSpot('wendell', [580, 560, 90, 100], 560),
    animalSpot('sunny', [760, 420, 140, 170], 720),
  ],
  next() {
    const a = nextAnimal(['wendell', 'sunny']);
    if (a) return a;
    if (!gotItem('bongoDrum')) return 'find-bongoDrum';
    if (!flag('paradeDone')) return 'huddle';
    return null;
  },
};

// =====================================================================
//  Jungle House: Momo, Mags in the aviary, the hammock, Animal Sound Match
// =====================================================================
const jungleArt = () => `
  <rect width="1024" height="768" fill="#cfeec0"/>
  <path d="M-10 520V120q522-220 1044 0v400z" fill="#e6f7ff" ${st} stroke-width="5"/>
  <path d="M512 -60v580M200 30v490M824 30v490M-10 300h1044" stroke="${O}" stroke-width="4" opacity=".5"/>
  <g id="vines">${Array.from({ length: 9 }, (_, i) => `<path d="M${60 + i * 115} 0q${18 + (i % 3) * 8} 120 0 ${190 + (i % 3) * 50}" fill="none" stroke="#4f9d52" stroke-width="8" stroke-linecap="round"/>`).join('')}</g>
  <path d="M0 520q512-30 1024 0v248H0z" fill="#8fd16f"/>
  ${bush(60, 540, 1.1, '#4f9d52')}${bush(980, 540, 1.1, '#4f9d52')}
  <!-- Sound Match stage: drums and a sign -->
  <g id="stage"><ellipse cx="190" cy="590" rx="110" ry="22" fill="#c98f5a" ${st}/>
    <path d="M150 586v-40h40v40zM196 586v-30h34v30z" fill="#e2473b" ${st} stroke-width="3"/><ellipse cx="170" cy="546" rx="20" ry="6" fill="#fff3d6" ${st} stroke-width="2.500"/><ellipse cx="213" cy="556" rx="17" ry="5" fill="#fff3d6" ${st} stroke-width="2.500"/>
    ${sign(190, 470, 180, 'SOUND MATCH', '#ffd54a', 20)}<rect x="185" y="490" width="10" height="50" fill="#8a5a34"/></g>
  <g id="slot-momo"></g>
  <!-- hammock with a rubber duck -->
  <path d="M470 380v200M720 380v200" stroke="#8a5a34" stroke-width="12" stroke-linecap="round"/>
  <path d="M470 400q125 90 250 0" fill="#e8b25a" ${st}/><path d="M490 410q105 60 210 0" fill="none" stroke="#c98f5a" stroke-width="3" stroke-dasharray="10 8"/>
  ${itemAt('rubberDuck', 600, 418, 0.44)}
  <!-- Mags's aviary -->
  <g id="aviary"><path d="M760 600V340q100-80 200 0v260z" fill="#f4fbff" fill-opacity=".6" ${st}/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${770 + i * 23} ${i === 0 || i === 8 ? 340 : 312}V600" stroke="${O}" stroke-width="3"/>`).join('')}
    <path d="M790 480h140" stroke="#8a5a34" stroke-width="8" stroke-linecap="round"/>
    <path d="M900 600v-50h40v50z" fill="#c98f5a" ${st} stroke-width="3"/>
    ${[[910, 548], [924, 544], [918, 538]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffd54a" stroke="${O}" stroke-width="1.500"/>`).join('')}</g>
  <g id="slot-mags"></g>
  <path d="M60 800q-20-70 20-130" fill="none" stroke="#f1dfb8" stroke-width="90" stroke-linecap="round"/>
  <g id="slot-biscuit"></g>`;

let swinging = false;
async function monkeysSwing(game, root) {
  if (swinging) return;
  swinging = true;
  sfx('whoosh');
  const m = (d) => S(`<g transform="scale(${d},1)"><circle r="16" fill="#9b6a44" stroke="${O}" stroke-width="3"/><ellipse cx="0" cy="3" rx="10" ry="8" fill="#e8c49a"/><circle cx="-4" cy="-2" r="2" fill="${O}"/><circle cx="4" cy="-2" r="2" fill="${O}"/>
    <path d="M0-14q-4-30 0-60" stroke="${O}" stroke-width="4" fill="none"/><path d="M-10 14q-14 20-30 16" stroke="#9b6a44" stroke-width="6" fill="none" stroke-linecap="round"/></g>`, { 'pointer-events': 'none' }, root);
  const a = m(1), b = m(1);
  await Promise.all([a, b].map((n, i) => tween(2400 + i * 300, (t) => n.setAttribute('transform', `translate(${-60 + 1150 * t},${150 + Math.abs(Math.sin(t * Math.PI * 4)) * 90 + i * 40})`), (t) => t)));
  a.remove(); b.remove();
  quip(game, 'biscuit_monkeys', 0.5);
  swinging = false;
}
async function visitMags(game) {
  const m = game.actors.mags;
  if (m) m.react('bounce');
  if (flag('magsTraded')) { await game.say('mags_after'); return; }
  if (!flag('talkedMags')) { await game.say('mags_hi'); setFlag('talkedMags'); }
  await game.say('mags_want');
}
const magsSpot = {
  id: 'mags', rect: [760, 320, 200, 280], walkX: 720, do: visitMags,
  accepts: {
    async shinyButton(game) {
      const m = game.actors.mags;
      removeItem('shinyButton');
      sfx('tada');
      if (m) m.react('dance');
      await game.say('mags_trade');
      setFlag('magsTraded');
      await addItem('compass', { x: 860, y: 460 });
      await game.say('biscuit_compass');
    },
  },
};

const jungleHouse = {
  area: 'zoo', ground: GROUND + 10, scale: SCALE,
  art: jungleArt,
  actors: [
    { def: MOMO, x: 330, y: 600, scale: 0.62, slot: '#slot-momo', dir: 1 },
    { def: MAGS, x: 860, y: 476, scale: 0.9, slot: '#slot-mags', dir: -1 },
  ],
  update(root) { showItem(root, 'rubberDuck'); },
  exits: [{ dir: 'down', to: 'zooGate', rect: [20, 640, 170, 110], walkX: 110 }],
  hotspots: [
    { id: 'vines', rect: [300, 0, 420, 150], surprise: monkeysSwing },
    itemSpot('rubberDuck', [520, 380, 160, 90], 'biscuit_found_duck', 600),
    { id: 'soundMatch', rect: [80, 440, 220, 170], walkX: 260, do: (game) => play(game, 'animalSoundMatch', 'soundMatchDone', 'momo') },
    animalSpot('momo', [280, 470, 110, 140], 400),
    magsSpot,
  ],
  next() {
    if (hasItem('shinyButton') && !flag('magsTraded')) return 'mags';
    const a = nextAnimal(['momo']);
    if (a) return a;
    if (!gotItem('rubberDuck')) return 'find-rubberDuck';
    if (!flag('soundMatchDone')) return 'soundMatch';
    return null;
  },
};

// =====================================================================
//  Lily Pond: Ellie and Fifi, the striped ball on the lily pads
// =====================================================================
const pondArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(880, 80)}${cloud(90, 0.8, 120, 40)}
  <path d="M-10 450q200-60 420-30t620-20v120H-10z" fill="#b5e09a"/>
  ${Array.from({ length: 6 }, (_, i) => `<path d="M${40 + i * 180} 470q-10-60 6-110" stroke="#4f9d52" stroke-width="5" fill="none"/><ellipse cx="${46 + i * 180}" cy="356" rx="7" ry="20" fill="#8a5a34" stroke="${O}" stroke-width="2"/>`).join('')}
  <path d="M0 500q512-40 1024 0v268H0z" fill="#8fd16f"/>
  <ellipse cx="610" cy="552" rx="350" ry="50" fill="#7cc8f2" stroke="#4a9fd0" stroke-width="6"/>
  <path d="M300 556q20-6 40 0M720 580q20-6 40 0M470 588q20-6 40 0" stroke="#d6f1ff" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${[[420, 561], [540, 580], [610, 555], [680, 578], [380, 576]].map(([x, y]) => `<path d="M${x} ${y}m-34 0a34 12 0 1 0 68 0a34 12 0 1 0-68 0" fill="#62b865" stroke="${O}" stroke-width="3"/><path d="M${x} ${y}l30-6" stroke="#8fd16f" stroke-width="4"/>`).join('')}
  ${[[460, 552], [650, 574]].map(([x, y]) => `<g transform="translate(${x},${y})"><circle r="8" fill="#ffb3d1" stroke="${O}" stroke-width="2"/><circle r="3" fill="#ffd54a"/></g>`).join('')}
  <g class="bob" style="animation-duration:2.4s">${itemAt('stripedBall', 520, 556, 0.5)}</g>
  <g id="slot-ellie"></g>
  <g id="slot-fifi"></g>
  ${coinPile(64, 548, 'pondCoins')}
  <path d="M60 800q-20-70 20-130" fill="none" stroke="#f1dfb8" stroke-width="90" stroke-linecap="round"/>
  <g id="slot-biscuit"></g>`;

const lilyPond = {
  area: 'zoo', ground: GROUND + 20, scale: SCALE,
  art: pondArt,
  actors: [
    { def: ELLIE, x: 180, y: 600, scale: 0.6, slot: '#slot-ellie', dir: 1 },
    { def: FIFI, x: 800, y: 610, scale: 0.7, slot: '#slot-fifi', dir: -1 },
  ],
  update(root) { showPile(root, 'pondCoins'); showItem(root, 'stripedBall'); },
  exits: [{ dir: 'down', to: 'penguinCove', rect: [20, 640, 170, 110], walkX: 110 }],
  hotspots: [
    coinSpot('pondCoins', [30, 518, 70, 46], 64, 536),
    itemSpot('stripedBall', [480, 516, 80, 80], 'biscuit_found_ball', 420),
    animalSpot('ellie', [110, 420, 200, 190], 330),
    animalSpot('fifi', [740, 380, 140, 240], 700),
  ],
  next() {
    const a = nextAnimal(['ellie', 'fifi']);
    if (a) return a;
    if (!gotItem('stripedBall')) return 'find-stripedBall';
    return null;
  },
};

export default { zooGate, savanna, penguinCove, jungleHouse, lilyPond };

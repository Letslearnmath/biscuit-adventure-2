// Meadow Hills: the country fair, three screens east of the Hilltop.
//
//                    Ride Hill  (carousel, roller coaster, Ferris wheel)
//                       │ up
//   Hilltop ── Meadow Lane ── Carnival Midway
//              (food stalls)  (Ring Toss, Duck Pond, Dot)
//
// Puzzles: Lemonade Stand and Popcorn Cart (Meadow Lane), Ring Toss and Duck Pond (Midway),
// Carousel Sentences and Roller Coaster Hops (Ride Hill). The Ferris wheel is free.
import { S, el, anim, tween, wait, rand, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { flag, setFlag } from '../engine/quests.js';
import { pay } from '../engine/wallet.js';
import { createPuppet } from '../engine/puppet.js';
import { BISCUIT } from '../characters/biscuit.js';
import { MO, JO, PEPPER, GRAN, DOT } from '../characters/fair.js';
import { O, st, cloud, tuft, bush, coinPile, sign, maple, moon } from './parts.js';

const quip = (game, id, chance = 0.4) => { if (!game.busy && Math.random() < chance) game.run(() => game.say(id)); };
const GROUND = 650, SCALE = 0.78;
const sun = (x, y) => `<g class="pulse" style="transform-origin:${x}px ${y}px;animation-duration:3s"><circle cx="${x}" cy="${y}" r="70" fill="url(#glowGold)"/><circle cx="${x}" cy="${y}" r="38" fill="#ffd54a" stroke="#f6a52c" stroke-width="4"/></g>`;
const bunting = (y, x0 = -20, x1 = 1044, sag = 30) => {
  const n = 16, cols = ['#e2473b', '#ffd54a', '#7cc8f2', '#62b865', '#ff9ec4'];
  const pt = (t) => [x0 + (x1 - x0) * t, y + 4 * sag * t * (1 - t)];
  return `<path d="M${x0} ${y}Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" fill="none" stroke="${O}" stroke-width="3"/>
    ${Array.from({ length: n }, (_, i) => { const [x, yy] = pt((i + 0.5) / n); return `<path d="M${x - 14} ${yy}h28l-14 26z" fill="${cols[i % 5]}" stroke="${O}" stroke-width="2.500" stroke-linejoin="round"/>`; }).join('')}`;
};
/** A striped canopy over a stall: x..x+w, top edge at y. */
const awning = (x, y, w, a = '#e2473b', b = '#fffaf0') => {
  const n = Math.round(w / 34), sw = w / n;
  return `${Array.from({ length: n }, (_, i) => `<path d="M${x + i * sw} ${y}h${sw}v40q${-sw / 2} 16 ${-sw} 0z" fill="${i % 2 ? b : a}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`).join('')}
    <path d="M${x - 6} ${y}h${w + 12}" stroke="${O}" stroke-width="6" stroke-linecap="round"/>`;
};
const hills = (c1 = '#b5e09a', c2 = '#a6d98a') => `<path d="M-10 470q160-120 330-40q170-110 360-10q170-80 354 0v120H-10z" fill="${c2}"/>
  <path d="M-10 500q260-70 520-20t524-20v120H-10z" fill="${c1}"/>`;

// =====================================================================
//  Shared: puzzles pay coins every time; the first finish sets a flag
// =====================================================================
async function play(game, puzzle, doneFlag, who, thanks, after) {
  const done = await game.puzzle(puzzle);
  if (!done) return;
  if (!flag(doneFlag)) setFlag(doneFlag);
  const p = who && game.actors[who];
  if (p) p.react('bounce');
  if (thanks) await game.say(thanks);
  if (after) await after(game);
}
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
//  Meadow Lane: the food stalls
// =====================================================================
const balloonBunch = (cols) => cols.map((c, i) => {
  const x = (i - (cols.length - 1) / 2) * 26, y = -150 - (i % 2) * 26;
  return `<path d="M0 -64Q${x / 2} ${(y - 64) / 2} ${x} ${y + 26}" fill="none" stroke="${O}" stroke-width="1.500"/>
    <ellipse cx="${x}" cy="${y}" rx="20" ry="25" fill="${c}" stroke="${O}" stroke-width="3"/><path d="M${x - 8} ${y - 10}q4-8 10-8" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round" opacity=".8"/>`;
}).join('');
const BALLOONS = ['#e2473b', '#ffd54a', '#7cc8f2', '#62b865', '#ff9ec4'];
const mouse = `<ellipse cx="0" cy="-26" rx="16" ry="22" fill="#c9c3d6" ${st} stroke-width="3"/>
  <circle cx="-12" cy="-58" r="10" fill="#c9c3d6" ${st} stroke-width="3"/><circle cx="12" cy="-58" r="10" fill="#c9c3d6" ${st} stroke-width="3"/>
  <circle cx="-12" cy="-58" r="5" fill="#f9b7b0"/><circle cx="12" cy="-58" r="5" fill="#f9b7b0"/>
  <ellipse cx="0" cy="-46" rx="15" ry="13" fill="#c9c3d6" ${st} stroke-width="3"/><circle cx="-5" cy="-48" r="2.200" fill="${O}"/><circle cx="5" cy="-48" r="2.200" fill="${O}"/><circle cx="0" cy="-41" r="3" fill="#e27b8a"/>
  <path d="M14-24q8-30 -14-40" fill="none" stroke="${O}" stroke-width="3"/>`;

const laneArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(860, 80)}${cloud(70, 0.8, 110, 20)}${cloud(150, 0.6, 140, 70)}
  ${hills()}
  <!-- the carnival peeks over the hill to the right -->
  <path d="M900 470l40-70 40 70z" fill="#e2473b" ${st} stroke-width="3"/><path d="M940 400v-14" stroke="${O}" stroke-width="3"/><path d="M940 386l14 5-14 5z" fill="#ffd54a"/>
  <path d="M0 530q512-40 1024 0v238H0z" fill="#8fd16f"/>
  <path d="M-10 690q520-60 1044 0" fill="none" stroke="#f1dfb8" stroke-width="70" stroke-linecap="round"/>
  ${bunting(96, -20, 1044, 22)}

  <!-- Mo and Jo's lemonade stand -->
  <g id="lemonade">
    <path d="M128 420v190M332 420v190" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M128 420v190M332 420v190" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>
    ${awning(118, 380, 224, '#ffd54a')}
    <g id="slot-twins"></g>
    <rect x="116" y="500" width="228" height="112" rx="8" fill="#fff3b0" ${st} stroke-width="5"/>
    <rect x="132" y="486" width="196" height="18" rx="6" fill="#c98f5a" ${st}/>
    ${sign(230, 560, 170, 'LEMONADE', '#fffaf0', 26)}
    <path d="M168 486v-40h34v40z" fill="#fff9d6" fill-opacity=".85" ${st} stroke-width="3"/><path d="M170 462h30" stroke="#ffd54a" stroke-width="16"/><circle cx="185" cy="462" r="6" fill="#ffd54a" stroke="#e8b83a" stroke-width="2"/>
    <circle cx="270" cy="474" r="12" fill="#ffd54a" ${st} stroke-width="3"/><circle cx="292" cy="476" r="10" fill="#ffe066" ${st} stroke-width="3"/>
  </g>
  <!-- the balloon seller (a little mouse) -->
  <g id="balloonMouse" transform="translate(410,610)"><g class="bob" style="animation-duration:2.4s">${balloonBunch(BALLOONS)}</g>${mouse}</g>
  <!-- hay bale -->
  <rect x="452" y="578" width="98" height="56" rx="10" fill="#f0c95c" ${st}/><path d="M466 590h70M466 606h70M466 622h70" stroke="#d1a63c" stroke-width="3"/>
  ${coinPile(536, 582, 'laneCoins')}
  <!-- Pepper's popcorn cart -->
  <g id="popcorn">
    <path d="M590 410v-40h140v40" fill="none" stroke="${O}" stroke-width="4"/>${awning(580, 360, 160, '#e2473b')}
    <rect x="596" y="420" width="128" height="88" rx="6" fill="#fff9e8" fill-opacity=".9" ${st} stroke-width="5"/>
    ${Array.from({ length: 22 }, (_, i) => `<circle cx="${610 + (i * 37) % 100}" cy="${496 - Math.floor(i / 5) * 12 - (i % 3) * 3}" r="7" fill="#fffaf0" stroke="#e8c070" stroke-width="2"/>`).join('')}
    <rect x="586" y="506" width="148" height="78" rx="8" fill="#e2473b" ${st} stroke-width="5"/>
    ${sign(660, 546, 112, 'POPCORN', '#ffd54a', 20)}
    <circle cx="610" cy="600" r="20" fill="#5a6478" ${st}/><circle cx="710" cy="600" r="20" fill="#5a6478" ${st}/><circle cx="610" cy="600" r="6" fill="#ffd54a"/><circle cx="710" cy="600" r="6" fill="#ffd54a"/>
  </g>
  <g id="slot-pepper"></g>
  <!-- Gran Goose's pie stand -->
  <g id="pies">
    <path d="M830 420v190M1000 420v190" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M830 420v190M1000 420v190" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>
    ${awning(820, 380, 190, '#62b865')}
    <g id="slot-gran"></g>
    <rect x="818" y="500" width="194" height="112" rx="8" fill="#e9f6dc" ${st} stroke-width="5"/>
    <rect x="830" y="486" width="170" height="18" rx="6" fill="#c98f5a" ${st}/>
    ${sign(915, 560, 120, 'PIES', '#fffaf0', 26)}
    ${[[856, '#c8553d'], [915, '#e8a03a'], [972, '#d94a6a']].map(([x, c]) => `<path d="M${x - 26} ${486}q0-22 26-22t26 22z" fill="${c}" ${st} stroke-width="3"/><path d="M${x - 14} 476l8-4M${x} 472l8-2M${x + 8} 478l8-4" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/>`).join('')}
    <g id="steam" opacity=".8">${[0, 1].map((i) => `<path d="M${905 + i * 20} 456q-10-16 0-30t0-30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" class="twinkle" style="animation-delay:-${i}s"/>`).join('')}</g>
  </g>
  <g id="slot-biscuit"></g>
  ${tuft(70, 744, 0.4)}${tuft(980, 740, 1.2)}`;

async function visitTwins(game) {
  const mo = game.actors.mo, jo = game.actors.jo;
  if (mo) mo.react('wave');
  if (!flag('talkedTwins')) {
    await game.say('mo_hi');
    if (jo) jo.react('wave');
    await game.say(['jo_hi', 'mo_hi_02']);
    setFlag('talkedTwins');
  } else await game.say('mo_again');
  await play(game, 'lemonadeStand', 'lemonadeDone', 'jo', 'jo_thanks');
}
async function visitPepper(game) {
  const p = game.actors.pepper;
  if (p) p.react('wave');
  if (!flag('talkedPepper')) { await game.say(['pepper_hi', 'pepper_hi_02']); setFlag('talkedPepper'); } else await game.say('pepper_again');
  await play(game, 'popcornCart', 'popcornDone', 'pepper', 'pepper_thanks');
}
async function visitGran(game) {
  const g = game.actors.gran;
  if (g) g.react('wave');
  if (!flag('talkedGran')) { await game.say('gran_hi'); setFlag('talkedGran'); }
  await game.say('gran_pie');
}
async function pieHeart(game, root) {
  sfx('chime');
  const h = S(`<path d="M0 0c-14-18-38 0-18 18l18 16 18-16c20-18-4-36-18-18z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>`, { 'pointer-events': 'none' }, root);
  await tween(1800, (t) => { h.setAttribute('transform', `translate(915,${446 - 120 * t}) scale(${0.4 + t})`); h.style.opacity = t < 0.7 ? 1 : (1 - t) / 0.3; }, (t) => t);
  h.remove();
  quip(game, 'biscuit_pie_heart', 0.6);
}
let floating = false;
async function balloonLift(game, root) {
  if (floating) return;
  floating = true;
  const m = root.querySelector('#balloonMouse');
  const at = (y, r = 0) => m.setAttribute('transform', `translate(${410 + Math.sin(y / 30) * 12},${610 - y}) rotate(${r})`);
  sfx('whoosh');
  quip(game, 'biscuit_balloons', 1);
  await tween(4200, (t) => at(220 * t, Math.sin(t * 12) * 6), (t) => t);
  // he lets one balloon go and drifts back down
  const one = S(`<ellipse rx="20" ry="25" fill="${BALLOONS[4]}" stroke="${O}" stroke-width="3"/><path d="M0 25q-6 20 4 40" fill="none" stroke="${O}" stroke-width="1.500"/>`, { 'pointer-events': 'none' }, root);
  const bunch = m.querySelector('.bob'), last = bunch.querySelectorAll('ellipse')[4];
  if (last) last.style.visibility = 'hidden';
  sfx('pop');
  tween(2600, (t) => one.setAttribute('transform', `translate(${462 + 40 * t},${238 - 340 * t})`), (t) => t).then(() => one.remove());
  await tween(3400, (t) => at(220 * (1 - t), Math.sin(t * 9) * 4), (t) => t);
  at(0);
  quip(game, 'biscuit_balloons_back', 1);
  await wait(4000);
  if (last) last.style.visibility = '';
  floating = false;
}

const meadowLane = {
  area: 'meadow', ground: GROUND, scale: SCALE,
  art: laneArt,
  actors: [
    { def: MO, x: 196, y: 500, scale: 0.5, slot: '#slot-twins' },
    { def: JO, x: 266, y: 500, scale: 0.5, slot: '#slot-twins', dir: -1 },
    { def: PEPPER, x: 780, y: 612, scale: 0.52, slot: '#slot-pepper', dir: -1 },
    { def: GRAN, x: 915, y: 500, scale: 0.55, slot: '#slot-gran' },
  ],
  update(root) { showPile(root, 'laneCoins'); },
  exits: [
    { dir: 'left', to: 'hilltop' },
    { dir: 'right', to: 'midway' },
  ],
  hotspots: [
    { id: 'balloons', rect: [370, 420, 84, 200], surprise: balloonLift },
    { id: 'steam', rect: [860, 400, 56, 60], surprise: pieHeart },
    coinSpot('laneCoins', [500, 560, 70, 50], 536, 570),
    { id: 'twins', rect: [116, 380, 228, 232], walkX: 230, do: visitTwins },
    { id: 'pepper', rect: [580, 360, 240, 260], walkX: 660, do: visitPepper },
    { id: 'gran', rect: [818, 470, 96, 142], walkX: 860, do: visitGran },
  ],
  next() {
    if (!flag('lemonadeDone')) return 'twins';
    if (!flag('popcornDone')) return 'pepper';
    if (!flag('seen_midway')) return 'exit-midway';
    return null;
  },
  async onEnter(game) {
    if (flag('fairArrived')) return;
    setFlag('fairArrived');
    await wait(300);
    if (game.biscuit) game.biscuit.react('bounce');
    await game.say('biscuit_fair_arrive');
  },
};

// =====================================================================
//  Carnival Midway
// =====================================================================
const tent = (x, y, w, h, c) => `<path d="M${x} ${y}l${w / 2}-${h}l${w / 2} ${h}z" fill="${c}" ${st}/><path d="M${x + w / 2} ${y - h}l-${w / 6} ${h}M${x + w / 2} ${y - h}l${w / 6} ${h}" stroke="#fffaf0" stroke-width="10"/>
  <path d="M${x + w / 2} ${y - h}v-20" stroke="${O}" stroke-width="3"/><path d="M${x + w / 2} ${y - h - 20}l16 6-16 6z" fill="#ffd54a" stroke="${O}" stroke-width="2"/>`;
const goatArt = `<g class="bob" style="animation-duration:1.4s">
  <ellipse cx="0" cy="-36" rx="34" ry="22" fill="#fffaf0" ${st} stroke-width="3"/>
  <path d="M-22-18v18M-8-18v18M10-18v18M24-18v18" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
  <path d="M-34-40q-10-6-6-14" fill="none" stroke="${O}" stroke-width="3"/>
  <g class="goat-head"><ellipse cx="38" cy="-58" rx="14" ry="18" fill="#fffaf0" ${st} stroke-width="3"/>
    <path d="M30-72q-6-14 2-20M44-72q4-14 14-16" fill="none" stroke="#a8713f" stroke-width="4" stroke-linecap="round"/>
    <path d="M24-66l-12-4 10 10z" fill="#fffaf0" ${st} stroke-width="2"/><circle cx="42" cy="-62" r="2.500" fill="${O}"/>
    <path d="M40-42q4 10 0 14" fill="none" stroke="#d9d0c0" stroke-width="5" stroke-linecap="round"/></g></g>`;

const midwayArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${cloud(80, 0.8, 120, 50)}${cloud(150, 0.55, 150, 10)}
  ${hills()}
  <!-- Ride Hill behind: the Ferris wheel and the coaster -->
  <g opacity=".75"><circle cx="560" cy="250" r="110" fill="none" stroke="#e2473b" stroke-width="8"/>
    ${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M560 250l${110 * Math.cos(a)} ${110 * Math.sin(a)}" stroke="#e2473b" stroke-width="3"/>`; }).join('')}
    <path d="M520 420l40-170 40 170" fill="none" stroke="#a8713f" stroke-width="8"/>
    <path d="M700 420q40-200 90-120t80-60 100 80" fill="none" stroke="#7cc8f2" stroke-width="8"/></g>
  ${tent(860, 470, 170, 130, '#ff9ec4')}
  <path d="M0 520q512-40 1024 0v248H0z" fill="#8fd16f"/>
  <!-- the path up to the rides -->
  <path d="M326 680L372 470h44l46 210z" fill="#f1dfb8"/><path d="M372 470h44" stroke="#e6cf9e" stroke-width="6"/>
  <path d="M-10 700q520-60 1044 0" fill="none" stroke="#f1dfb8" stroke-width="70" stroke-linecap="round"/>
  <rect x="452" y="410" width="10" height="90" fill="#8a5a34" ${st} stroke-width="3"/>${sign(457, 410, 104, 'RIDES', '#ffd54a', 22)}
  ${bunting(96, -20, 1044, 22)}

  <!-- Ring Toss booth -->
  <g id="ringToss">
    <rect x="60" y="360" width="250" height="250" fill="#ffe9c4" ${st} stroke-width="5"/>
    ${Array.from({ length: 4 }, (_, i) => `<path d="M${60 + i * 62} 400h31v210h-31z" fill="#ffd0d0"/>`).join('')}
    ${awning(52, 340, 266, '#e2473b')}
    ${[110, 185, 260].map((x) => `<path d="M${x} 540v-70" stroke="#e2473b" stroke-width="10" stroke-linecap="round"/><path d="M${x} 540v-70" stroke="${O}" stroke-width="2.500" stroke-dasharray="2 12"/>`).join('')}
    <ellipse cx="185" cy="530" rx="26" ry="9" fill="none" stroke="#ffd54a" stroke-width="8"/>
    <rect x="52" y="540" width="266" height="72" rx="8" fill="#c98f5a" ${st} stroke-width="5"/>
    ${sign(185, 576, 150, 'RING TOSS', '#fffaf0', 24)}
  </g>
  <!-- Duck Pond booth -->
  <g id="duckPond">
    <rect x="620" y="360" width="260" height="250" fill="#e3f4ff" ${st} stroke-width="5"/>
    ${awning(612, 340, 276, '#3f8fd6')}
    <rect x="636" y="486" width="228" height="54" rx="14" fill="#7cc8f2" stroke="#4a9fd0" stroke-width="5"/>
    ${[670, 730, 790, 850].map((x, i) => `<g class="bob" style="animation-delay:-${i * 0.5}s;animation-duration:1.6s"><path d="M${x - 18} 500q-4-18 14-18q6-14 18-6q6 6 0 12q10 2 6 12z" fill="#ffd54a" ${st} stroke-width="2.500"/><path d="M${x + 14} 482l10 2-9 4z" fill="#f6a52c"/></g>`).join('')}
    <rect x="612" y="540" width="276" height="72" rx="8" fill="#c98f5a" ${st} stroke-width="5"/>
    ${sign(750, 576, 160, 'DUCK POND', '#fffaf0', 24)}
  </g>
  <!-- strongman bell -->
  <g id="bell">
    <rect x="930" y="240" width="40" height="370" rx="8" fill="#fffaf0" ${st} stroke-width="5"/>
    ${Array.from({ length: 6 }, (_, i) => `<path d="M934 ${290 + i * 52}h32" stroke="${['#e2473b', '#f6a52c', '#ffd54a', '#62b865', '#3f8fd6', '#9b7be0'][i]}" stroke-width="12"/>`).join('')}
    <circle cx="950" cy="226" r="24" fill="#ffd54a" ${st} stroke-width="5"/><circle cx="950" cy="226" r="8" fill="#f6a52c"/>
    <rect id="puck" x="938" y="584" width="24" height="16" rx="5" fill="#e2473b" ${st} stroke-width="3"/>
    <rect x="910" y="604" width="80" height="22" rx="6" fill="#a8713f" ${st}/>
    <path d="M880 650l40-50" stroke="#8a5a34" stroke-width="8" stroke-linecap="round"/><rect x="908" y="584" width="36" height="22" rx="6" fill="#e2473b" ${st} stroke-width="3" transform="rotate(-50 926 595)"/>
  </g>
  <g id="slot-dot"></g>
  ${coinPile(560, 640, 'midwayCoins')}
  <g id="goat" transform="translate(300,690)">${goatArt}</g>
  <g id="slot-biscuit"></g>
  ${tuft(40, 744, 0.4)}${tuft(700, 750, 1.2)}`;

async function visitDot(game) {
  const d = game.actors.dot;
  if (d) d.react('wave');
  if (!flag('talkedDot')) { await game.say(['dot_hi', 'dot_hi_02', 'dot_hi_03']); setFlag('talkedDot'); } else await game.say('dot_again');
}
const booth = (puzzle, doneFlag) => async (game) => {
  if (!flag('talkedDot')) await visitDot(game);
  await play(game, puzzle, doneFlag, 'dot', 'dot_thanks');
};
async function ringBell(game, root) {
  const b = game.biscuit;
  const puck = root.querySelector('#puck');
  if (b) b.react('bounce');
  sfx('boing');
  await tween(700, (t) => puck.setAttribute('transform', `translate(0,${-350 * t})`), (t) => 1 - (1 - t) * (1 - t));
  sfx('ding');
  sparkles(stage.fx, 950, 226, 10, 70);
  await game.say('biscuit_bell');
  await tween(500, (t) => puck.setAttribute('transform', `translate(0,${-350 * (1 - t)})`), (t) => t * t);
  puck.removeAttribute('transform');
}
let goatBusy = false;
async function goatNibble(game, root) {
  const b = game.biscuit;
  if (goatBusy || !b || game.busy) return;
  goatBusy = true;
  const g = root.querySelector('#goat'), hat = b.node.querySelector('.p-hat');
  const tx = b.x - 60 * (b.x > 300 ? 1 : -1), f = tx > 300 ? 1 : -1;
  sfx('honk');
  await tween(900, (t) => g.setAttribute('transform', `translate(${300 + (tx - 300) * t},690) scale(${f},1)`));
  if (hat) await anim(hat, [{ transform: 'rotate(-9deg)' }, { transform: 'rotate(-30deg) translate(-6px,4px)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-24deg)' }, { transform: 'rotate(-9deg)' }], { duration: 1200, origin: '0px -150px' });
  b.react('tilt');
  await game.say('biscuit_goat');
  await tween(900, (t) => g.setAttribute('transform', `translate(${tx + (300 - tx) * t},690) scale(${-f},1)`));
  g.setAttribute('transform', 'translate(300,690)');
  goatBusy = false;
}

const midway = {
  area: 'meadow', ground: GROUND, scale: SCALE,
  art: midwayArt,
  actors: [{ def: DOT, x: 540, y: 600, scale: 0.6, slot: '#slot-dot', dir: -1 }],
  update(root) { showPile(root, 'midwayCoins'); },
  exits: [
    { dir: 'left', to: 'meadowLane' },
    { dir: 'up', to: 'rideHill', rect: [340, 380, 100, 170], walkX: 390 },
  ],
  hotspots: [
    { id: 'goat', rect: [250, 610, 110, 90], surprise: goatNibble },
    coinSpot('midwayCoins', [526, 610, 70, 46], 560, 630),
    { id: 'bell', rect: [900, 200, 100, 430], walkX: 860, do: (game) => ringBell(game, game.root) },
    { id: 'dot', rect: [490, 470, 100, 140], walkX: 470, do: visitDot },
    { id: 'ringTossBooth', rect: [52, 340, 266, 272], walkX: 185, do: booth('ringToss', 'ringTossDone') },
    { id: 'duckPondBooth', rect: [612, 340, 276, 272], walkX: 750, do: booth('duckPond', 'duckPondDone') },
  ],
  next() {
    if (!flag('talkedDot')) return 'dot';
    if (!flag('ringTossDone')) return 'ringTossBooth';
    if (!flag('duckPondDone')) return 'duckPondBooth';
    if (!flag('seen_rideHill')) return 'exit-rideHill';
    return null;
  },
};

// =====================================================================
//  Ride Hill
// =====================================================================
const WHEEL = [540, 270, 170];       // Ferris wheel centre and radius
const TRACK = 'M600 560H660C730 560 720 250 790 250S850 450 890 450S950 300 990 320S1010 560 940 560H660';
const gondola = (i) => `<g class="gondola" data-i="${i}"><path d="M0 0v12" stroke="${O}" stroke-width="3"/><path d="M-22 12h44v20q0 12-12 12h-20q-12 0-12-12z" fill="${['#e2473b', '#ffd54a', '#7cc8f2', '#62b865', '#ff9ec4', '#9b7be0', '#f6a52c', '#3f8fd6'][i]}" ${st} stroke-width="3"/></g>`;
const placeGondolas = (root, rot) => root.querySelectorAll('.gondola').forEach((g) => {
  const a = (+g.dataset.i * Math.PI) / 4 + rot;
  g.setAttribute('transform', `translate(${WHEEL[0] + WHEEL[2] * Math.cos(a)},${WHEEL[1] + WHEEL[2] * Math.sin(a)})`);
});
const horse = (x, y, c, i) => `<g class="cr-horse" data-i="${i}"><path d="M${x} ${y - 120}v150" stroke="#ffd54a" stroke-width="7"/>
  <g class="bob" style="animation-delay:-${i * 0.6}s;animation-duration:1.6s"><path d="M${x - 36} ${y}q0-24 26-24h28q14-18 28-8l-6 10q-8 28-28 30v20h-8v-18h-26v18h-8v-18q-6-2-6-10z" fill="${c}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M${x + 18} ${y - 30}q8-4 12 6" fill="none" stroke="#e2473b" stroke-width="5"/></g></g>`;

const rideArt = () => `
  <rect width="1024" height="768" fill="url(#skyDay)"/>
  ${sun(120, 80)}${cloud(60, 0.7, 120, 0)}${cloud(130, 0.5, 160, 60)}
  ${hills('#a6d98a', '#bfe8a8')}
  <path d="M0 540q512-40 1024 0v228H0z" fill="#8fd16f"/>
  <!-- Ferris wheel -->
  <g id="wheel">
    <path d="M${WHEEL[0] - 90} 600L${WHEEL[0]} ${WHEEL[1]}L${WHEEL[0] + 90} 600" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round"/>
    <path d="M${WHEEL[0] - 90} 600L${WHEEL[0]} ${WHEEL[1]}L${WHEEL[0] + 90} 600" fill="none" stroke="#a8713f" stroke-width="10" stroke-linecap="round"/>
    <g id="wheelSpin">
      <circle cx="${WHEEL[0]}" cy="${WHEEL[1]}" r="${WHEEL[2]}" fill="none" stroke="${O}" stroke-width="12"/><circle cx="${WHEEL[0]}" cy="${WHEEL[1]}" r="${WHEEL[2]}" fill="none" stroke="#e2473b" stroke-width="7"/>
      <circle cx="${WHEEL[0]}" cy="${WHEEL[1]}" r="${WHEEL[2] * 0.6}" fill="none" stroke="#ffd54a" stroke-width="4"/>
      ${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${WHEEL[0]} ${WHEEL[1]}l${WHEEL[2] * Math.cos(a)} ${WHEEL[2] * Math.sin(a)}" stroke="#e2473b" stroke-width="4"/><circle cx="${WHEEL[0] + WHEEL[2] * Math.cos(a)}" cy="${WHEEL[1] + WHEEL[2] * Math.sin(a)}" r="5" fill="#fff3b0" class="twinkle" style="animation-delay:-${i * 0.3}s"/>`; }).join('')}
    </g>
    ${Array.from({ length: 8 }, (_, i) => gondola(i)).join('')}
    <circle cx="${WHEEL[0]}" cy="${WHEEL[1]}" r="16" fill="#ffd54a" ${st}/>
    <rect x="${WHEEL[0] - 60}" y="596" width="120" height="16" rx="6" fill="#c98f5a" ${st}/>
  </g>
  <!-- roller coaster -->
  <g id="coaster">
    ${[[700, 470], [760, 300], [800, 260], [840, 390], [880, 450], [950, 330], [990, 340]].map(([x, y]) => `<path d="M${x} ${y}V600" stroke="#a8713f" stroke-width="7"/>`).join('')}
    <path d="${TRACK}" fill="none" stroke="${O}" stroke-width="16" stroke-linejoin="round"/>
    <path id="track" d="${TRACK}" fill="none" stroke="#3f8fd6" stroke-width="9" stroke-linejoin="round"/>
    <path d="${TRACK}" fill="none" stroke="#fffaf0" stroke-width="2" stroke-dasharray="4 14"/>
    <rect x="590" y="560" width="120" height="50" rx="6" fill="#fff3b0" ${st}/>${sign(650, 586, 104, 'COASTER', '#fffaf0', 18)}
    <g id="coasterCar" transform="translate(640,548)"><path d="M-30-6q0-24 18-24h36q8 0 8 8v16z" fill="#e2473b" ${st} stroke-width="3"/><rect x="-34" y="-8" width="68" height="12" rx="5" fill="#ffd54a" ${st} stroke-width="3"/></g>
  </g>
  <!-- carousel -->
  <g id="carousel">
    <ellipse cx="200" cy="590" rx="170" ry="34" fill="#c98f5a" ${st} stroke-width="5"/>
    <path d="M30 590v14q170 50 340 0v-14" fill="#a8713f" ${st}/>
    <path d="M200 380v210" stroke="${O}" stroke-width="14"/><path d="M200 380v210" stroke="#ffd54a" stroke-width="8"/>
    <g id="horses">${[[90, '#fffaf0'], [160, '#ff9ec4'], [240, '#9be7ff'], [310, '#ffd54a']].map(([x, c], i) => horse(x, 560 - (i % 2) * 14, c, i)).join('')}</g>
    <path d="M20 410L200 300l180 110z" fill="#e2473b" ${st} stroke-width="5"/>
    <path d="M200 300L110 410h60zM200 300l50 110h60z" fill="#fffaf0"/>
    <path d="M20 410L200 300l180 110z" fill="none" ${st} stroke-width="5"/>
    <rect x="14" y="406" width="372" height="30" rx="8" fill="#ffd54a" ${st}/>
    ${Array.from({ length: 9 }, (_, i) => `<circle cx="${40 + i * 40}" cy="421" r="6" fill="#fff3b0" class="twinkle" style="animation-delay:-${i * 0.3}s"/>`).join('')}
    <path d="M200 300v-24" stroke="${O}" stroke-width="3"/><path d="M200 276l18 7-18 7z" fill="#ffd54a" stroke="${O}" stroke-width="2"/>
  </g>
  ${coinPile(420, 648, 'rideCoins')}
  <!-- the path back down to the midway -->
  <path d="M90 800q-20-70 20-130" fill="none" stroke="#f1dfb8" stroke-width="90" stroke-linecap="round"/>
  ${bush(960, 650, 0.6)}
  <g id="slot-biscuit"></g>
  ${tuft(60, 744, 0.4)}${tuft(400, 740, 1.2)}`;

/** Biscuit (and Rolly) out of sight while a ride carries a small Biscuit; resolves to a restore(). */
function takeBiscuit(game) {
  const b = game.biscuit;
  if (b) { b.node.style.visibility = 'hidden'; if (b.rolly) b.rolly.style.visibility = 'hidden'; }
  return () => { if (b) { b.node.style.visibility = ''; if (b.rolly) b.rolly.style.visibility = ''; game.talkers.biscuit = b; } };
}
async function carouselRide(game) {
  const root = game.root, restore = takeBiscuit(game);
  const mini = createPuppet(BISCUIT, root.querySelector('#carousel'));
  game.talkers.biscuit = mini;
  sfx('scale');
  const say = game.say('biscuit_carousel_ride');
  await tween(5200, (t) => {
    const a = t * Math.PI * 4;
    mini.setPos(200 + 130 * Math.sin(a), 556 + 16 * Math.cos(a) - Math.abs(Math.sin(a * 3)) * 6, 0.42 + 0.06 * Math.cos(a)).face(Math.cos(a) > 0 ? 1 : -1);
  }, (t) => t);
  await say;
  mini.destroy();
  restore();
}
async function coasterRide(game) {
  const root = game.root, restore = takeBiscuit(game);
  const track = root.querySelector('#track'), car = root.querySelector('#coasterCar');
  const mini = createPuppet(BISCUIT, car).setPos(0, -8, 0.3);
  game.talkers.biscuit = mini;
  await game.say('biscuit_coaster_ride');
  const len = track.getTotalLength();
  sfx('whoosh');
  await tween(4200, (t) => {
    const d = len * t, p = track.getPointAtLength(d), q = track.getPointAtLength(Math.min(len, d + 2));
    const ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    car.setAttribute('transform', `translate(${p.x},${p.y - 12}) rotate(${ang})`);
  }, (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2));
  car.setAttribute('transform', 'translate(640,548)');
  sfx('ding');
  await game.say('biscuit_coaster_done');
  mini.destroy();
  restore();
}
let wheelTurn = 0;
async function ferrisWheel(game) {
  const root = game.root, restore = takeBiscuit(game);
  // ride to the top
  const gond = root.querySelector('.gondola[data-i="2"]');
  // Biscuit sits IN the gondola: drawn before the cup, so the cup's front hides her legs
  const mini = createPuppet(BISCUIT, gond).setPos(0, 36, 0.26);
  gond.insertBefore(mini.node, gond.lastElementChild);
  game.talkers.biscuit = mini;
  const spin = root.querySelector('#wheelSpin');
  const turn = (from, to, ms) => tween(ms, (t) => { const r = from + (to - from) * t; spin.setAttribute('transform', `rotate(${(r * 180) / Math.PI} ${WHEEL[0]} ${WHEEL[1]})`); placeGondolas(root, r); });
  sfx('scale');
  // gondola 2 starts at the bottom (angle pi/2); a half turn takes it to the top
  await turn(wheelTurn, wheelTurn + Math.PI, 3000);
  wheelTurn += Math.PI;
  await game.say('biscuit_ferris_up');
  await panorama(game);
  await turn(wheelTurn, wheelTurn + Math.PI, 3000);
  wheelTurn += Math.PI;
  mini.destroy();
  restore();
  setFlag('ferrisDone');
}
/** The view from the top of the Ferris wheel: every place of the Moon trip, far away. */
async function panorama(game) {
  const v = S(`<rect width="1024" height="768" fill="url(#skyDay)"/>
    ${cloud(90, 0.7, 120, 30)}
    <!-- Sky Islands -->
    <g transform="translate(640,170)"><g class="bob" style="animation-duration:4s">
      <path d="M-90 0q90-30 180 0q-30 60-90 70q-60-10-90-70z" fill="#a8713f" ${st}/><path d="M-90 0q90-30 180 0q-90 16-180 0z" fill="#8fd16f" ${st} stroke-width="3"/>
      <path d="M40 10q4 50 0 110" stroke="#bfe6ff" stroke-width="10" stroke-linecap="round" opacity=".8"/>
      <path d="M-40-6v-30l14 6z" fill="#fffaf0" ${st} stroke-width="2"/></g>
      <g transform="translate(-200,40) scale(.55)"><g class="bob"><path d="M-90 0q90-30 180 0q-30 60-90 70q-60-10-90-70z" fill="#a8713f" ${st}/><path d="M-90 0q90-30 180 0q-90 16-180 0z" fill="#8fd16f" ${st} stroke-width="3"/></g></g></g>
    ${moon(900, 90, 36)}
    <!-- the sea and the Lighthouse -->
    <path d="M560 510q230-12 470 0v258H560z" fill="#5fb2e8"/><path d="M700 560q20-6 40 0M800 590q20-6 40 0M900 548q20-6 40 0" stroke="#d6f1ff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M780 512q46-30 92 0z" fill="#9aa1ad" ${st} stroke-width="3"/>
    <g transform="translate(0,90)"><path d="M800 420l12-130h28l12 130z" fill="#fffaf0" ${st} stroke-width="3"/><path d="M806 380h40M802 410h48" stroke="#e2473b" stroke-width="12"/><path d="M810 290h32v-20h-32z" fill="#ffd54a" ${st} stroke-width="3"/><path d="M806 270l20-16 20 16z" fill="#e2473b" ${st} stroke-width="3"/></g>
    <!-- the land -->
    <path d="M-10 768V440q200-40 420-10q150 20 210 30q40 10 70 80v228z" fill="#a6d98a"/>
    <!-- the Zoo -->
    <g transform="translate(170,430)"><path d="M-70 0v-50h140v50" fill="#e8b25a" ${st} stroke-width="3"/><path d="M-80-50q80-50 160 0z" fill="#62b865" ${st} stroke-width="3"/>
      <path d="M20-30v-80M20-110q14-4 18 6" stroke="#f6b23c" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="16" cy="-60" r="3" fill="#a8713f"/><circle cx="24" cy="-84" r="3" fill="#a8713f"/>
      <path d="M-50 0v-30h30v30" fill="#3a2412"/></g>
    <!-- Maple Hollow -->
    <g transform="translate(400,600) scale(1.4)">
      ${[[-120, '#c8553d'], [-70, '#4f9d8f'], [-20, '#3f6fc4'], [40, '#62b865'], [90, '#e2473b']].map(([x, c], i) => `<rect x="${x}" y="-${30 + (i % 2) * 6}" width="40" height="${30 + (i % 2) * 6}" fill="#fbe7c1" stroke="${O}" stroke-width="2.500"/><path d="M${x - 6} -${29 + (i % 2) * 6}l26-22 26 22z" fill="${c}" stroke="${O}" stroke-width="2.500"/>`).join('')}
      ${maple(150, 0, 0.4)}${maple(-160, 4, 0.35, 1)}</g>
    <!-- the gondola window frame -->
    <path d="M0 0h1024v768H0zM60 60v600q0 50 50 50h804q50 0 50-50V60z" fill="#e2473b" fill-rule="evenodd" ${st} stroke-width="6"/>
    <path d="M60 700h904" stroke="#ffd54a" stroke-width="14"/>`, { 'pointer-events': 'all' }, stage.fx);
  v.style.opacity = 0;
  await tween(500, (t) => { v.style.opacity = t; });
  const spots = [[170, 380, 'biscuit_ferris_zoo'], [826, 440, 'biscuit_ferris_lighthouse'], [660, 200, 'biscuit_ferris_sky'], [400, 570, 'biscuit_ferris_home']];
  for (const [x, y, line] of spots) {
    const r = el('circle', { cx: x, cy: y, r: 90, fill: 'none', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow' }, v);
    r.style.transformBox = 'fill-box'; r.style.transformOrigin = '50% 50%';
    sfx('chime');
    await game.say(line);
    await wait(300);
    r.remove();
  }
  await tween(500, (t) => { v.style.opacity = 1 - t; });
  v.remove();
}
async function rideOn(game, puzzle, doneFlag, ride) {
  await play(game, puzzle, doneFlag, null, null, ride);
}

const rideHill = {
  area: 'meadow', ground: GROUND + 10, scale: SCALE,
  art: rideArt,
  update(root) { showPile(root, 'rideCoins'); placeGondolas(root, wheelTurn); },
  exits: [{ dir: 'down', to: 'midway', rect: [20, 640, 170, 110], walkX: 110 }],
  hotspots: [
    coinSpot('rideCoins', [386, 616, 70, 46], 420, 636),
    { id: 'carousel', rect: [14, 290, 372, 330], walkX: 400, do: (game) => rideOn(game, 'carouselSentences', 'carouselDone', carouselRide) },
    { id: 'coaster', rect: [590, 250, 430, 360], walkX: 700, do: (game) => rideOn(game, 'rollerCoasterHops', 'coasterDone', coasterRide) },
    { id: 'ferris', rect: [360, 90, 230, 520], walkX: 540, do: ferrisWheel },
  ],
  next() {
    if (!flag('carouselDone')) return 'carousel';
    if (!flag('coasterDone')) return 'coaster';
    if (!flag('ferrisDone')) return 'ferris';
    return null;
  },
};

export default { meadowLane, midway, rideHill };

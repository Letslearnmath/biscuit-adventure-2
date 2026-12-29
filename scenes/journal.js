// Biscuit's Explorer Journal (the desk at home). One page per area, with sticker spots for:
//   friends met (grey shapes until met), things found, click surprises found out of the total,
//   and each puzzle's 0-3 mastery stars. Then a page of outfit snapshots from the mirror, and a
//   page with all three money totals. Zibby sits in the corner of every page: tap her for
//   something to try next (the same hints as her teacup).
// Every heading and sticker can be tapped to hear it, so the Journal works before reading.
import { S, el, O, anim, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { game } from '../engine/game.js';
import { stopSpeech } from '../engine/speech.js';
import { createPuppet } from '../engine/puppet.js';
import { flag } from '../engine/quests.js';
import { allScenes } from '../engine/scenes.js';
import { MONEY_ART } from '../engine/wallet.js';
import { applyOutfit } from '../engine/wardrobe.js';
import { ITEMS } from '../data/items.js';
import { AREAS, PUZZLES, starsFor } from '../data/puzzleInfo.js';
import { BISCUIT } from '../characters/biscuit.js';
import { ZIBBY } from '../characters/zibby.js';
import * as C1 from '../characters/bea.js';
import * as C2 from '../characters/clementine.js';
import * as C3 from '../characters/clover.js';
import * as C4 from '../characters/coast.js';
import * as C5 from '../characters/fair.js';
import * as C6 from '../characters/fairy.js';
import * as C7 from '../characters/fennimore.js';
import * as C8 from '../characters/mermaid.js';
import * as C9 from '../characters/moe.js';
import * as C10 from '../characters/moon.js';
import * as C11 from '../characters/ollie.js';
import * as C12 from '../characters/pip.js';
import * as C13 from '../characters/rosie.js';
import * as C14 from '../characters/sky.js';
import * as C15 from '../characters/woods.js';
import * as C16 from '../characters/zoo.js';
import { zibbyHint } from './hollow.js';
import { READ_FONT } from '../puzzles/kit.js';

const DEFS = {};
[C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16].forEach((m) => Object.values(m).forEach((d) => { if (d && d.id && d.markup) DEFS[d.id] = d; }));
DEFS.zibby = ZIBBY;

/** The friends on each area's page, in the order Biscuit usually meets them. */
export const FRIENDS = {
  hollow: ['zibby', 'pip', 'rosie', 'bea', 'ollie', 'moe'],
  meadow: ['dot', 'pepper', 'gran'],
  zoo: ['hattie', 'mags', 'gigi', 'leo', 'tobias', 'wendell', 'sunny', 'momo', 'ellie', 'fifi'],
  coast: ['walter', 'sandy', 'clementine'],
  woods: ['hazel'],
  fairy: ['clover', 'thistle', 'fennimore'],
  sky: ['nimbus', 'quill'],
  mermaid: ['sirBubbles', 'pearla', 'shelby', 'inky'],
  moon: ['papaZib', 'mayorGlorp', 'zorp', 'mamaZib'],
};
/** Where each Rolly item turns up. */
export const ITEM_AREA = {
  shinyButton: 'hollow',
  floaties: 'zoo', sweater: 'zoo', stripedBall: 'zoo', rubberDuck: 'zoo', maneBrush: 'zoo', bongoDrum: 'zoo', pinkTutu: 'zoo', readingGlasses: 'zoo', conchShell: 'zoo', compass: 'zoo', fuelTank: 'zoo',
  bottleMap: 'coast', scubaMask: 'coast', flippers: 'coast', airTank: 'coast',
  rocketFins: 'woods', snowGlobe: 'woods', shrinkingPotion: 'woods', magicWand: 'woods',
  noseCone: 'fairy', rocketEngine: 'sky',
  shipKey: 'mermaid', pearlCrown: 'mermaid', porthole: 'mermaid',
};

// ---- what counts as found (older saves are filled in from flags and what Biscuit holds) ----
export function metFriend(id) {
  const st = game.state;
  if (st.met && st.met[id]) return true;
  const low = id.toLowerCase();
  return Object.keys(st.flags || {}).some((k) => st.flags[k] && /^(met|talked|helped_|seen)/i.test(k) && k.toLowerCase().includes(low));
}
export function foundItem(id) {
  const st = game.state;
  return !!((st.found && st.found[id]) || st.inv.includes(id) || st.chest.includes(id) || (st.pocket || []).includes(id)
    || flag(`got_${id}`) || flag(`rocket_${id}`) || (st.wardrobe && st.wardrobe.owned.includes(id)));
}
/** [found, total] click surprises in an area. */
export function surpriseCount(area) {
  const found = game.state.surprises || {};
  let n = 0, got = 0;
  for (const [sid, def] of Object.entries(allScenes())) {
    if (def.area !== area) continue;
    for (const h of def.hotspots || []) if (h.surprise) { n++; if (found[`${sid}:${h.id}`]) got++; }
  }
  return [got, n];
}
export const visitedArea = (area) => area === 'hollow' || flag(`visited_${area}`);

const STAR = 'M0-15l4.4 9 10 1.4-7.2 7 1.7 10L0 7.6-8.9 12.4l1.7-10-7.2-7 10-1.4z';
const txt = (x, y, t, size = 26, fill = '#3a2412', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" style="font-family:${READ_FONT}">${t}</text>`;
const ICON = {
  hollow: `<path d="M0-16l5 9 9-3-3 9 7 4-10 3 1 9-9-6-9 6 1-9-10-3 7-4-3-9 9 3z" fill="#e2733b" stroke="${O}" stroke-width="2.500"/>`,
  meadow: `<circle r="15" fill="none" stroke="#e2473b" stroke-width="4"/><path d="M0-15V15M-15 0H15M-10-10l20 20M10-10l-20 20" stroke="#e2473b" stroke-width="2.500"/><circle r="4" fill="#ffd54a" stroke="${O}" stroke-width="2"/>`,
  zoo: `<ellipse cy="6" rx="9" ry="8" fill="#8a5a34"/><circle cx="-11" cy="-6" r="4.500" fill="#8a5a34"/><circle cx="-4" cy="-13" r="4.500" fill="#8a5a34"/><circle cx="4" cy="-13" r="4.500" fill="#8a5a34"/><circle cx="11" cy="-6" r="4.500" fill="#8a5a34"/>`,
  coast: `<path d="M-7 16l3-26h8l3 26z" fill="#fffaf0" stroke="${O}" stroke-width="2.500"/><path d="M-5 0h10M-6 8h12" stroke="#e2473b" stroke-width="4"/><path d="M-5-10h10v-6h-10z" fill="#ffd54a" stroke="${O}" stroke-width="2"/>`,
  woods: `<path d="M-14-2h28q0 18-14 18t-14-18z" fill="#4a3a5a" stroke="${O}" stroke-width="2.500"/><circle cx="-4" cy="-8" r="4" fill="#8fe39a"/><circle cx="5" cy="-12" r="3" fill="#8fe39a"/>`,
  fairy: `<path d="M-15 0q0-15 15-15t15 15z" fill="#e2473b" stroke="${O}" stroke-width="2.500"/><rect x="-5" y="0" width="10" height="14" rx="3" fill="#fff3d6" stroke="${O}" stroke-width="2.500"/><circle cx="-6" cy="-7" r="2.500" fill="#fff"/><circle cx="5" cy="-9" r="2.500" fill="#fff"/>`,
  sky: `<path d="M-15 8q-6-10 4-12q2-10 12-8q8-6 13 4q8 2 4 12z" fill="#fff" stroke="${O}" stroke-width="2.500"/>`,
  mermaid: `<path d="M0 14l-14-18q14-14 28 0z" fill="#ff9ab8" stroke="${O}" stroke-width="2.500"/><path d="M0 14l-6-20M0 14l6-20M0 14V-8" stroke="${O}" stroke-width="1.500"/>`,
  moon: `<path d="M5-15a15 15 0 1 0 8 26a12 12 0 1 1-8-26z" fill="#ffe38a" stroke="${O}" stroke-width="2.500"/>`,
  outfits: `<rect x="-15" y="-11" width="30" height="22" rx="5" fill="#9aa1ad" stroke="${O}" stroke-width="2.500"/><circle r="6" fill="#dff3ff" stroke="${O}" stroke-width="2.500"/><rect x="-6" y="-15" width="10" height="5" rx="2" fill="#9aa1ad" stroke="${O}" stroke-width="2"/>`,
  money: `<circle r="14" fill="#ffd54a" stroke="${O}" stroke-width="2.500"/><circle r="8" fill="none" stroke="#c98f2c" stroke-width="2.500"/>`,
};

/** Open the Journal; resolves when it is closed. */
export async function openJournal() {
  const v = S(`<rect width="1024" height="768" fill="#3a2412" opacity=".88"/>
    <rect x="76" y="56" width="880" height="664" rx="28" fill="#3f8f6a" stroke="${O}" stroke-width="7"/>
    <rect x="96" y="72" width="420" height="632" rx="16" fill="#fff8e6" stroke="${O}" stroke-width="4"/>
    <rect x="516" y="72" width="420" height="632" rx="16" fill="#fff8e6" stroke="${O}" stroke-width="4"/>
    <path d="M516 72v632" stroke="#c9b48a" stroke-width="6"/>`, { 'pointer-events': 'all' }, stage.fx);
  const tabsG = el('g', {}, v);
  const page = el('g', {}, v);
  const pups = [];
  const clear = () => { pups.splice(0).forEach((p) => p.destroy()); page.textContent = ''; };
  const hear = (node, line) => {
    node.classList.add('hot');
    node.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); sfx('pop'); stopSpeech(); anim(node, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 260, origin: 'center' }); game.say(line); });
    return node;
  };
  /** A puppet scaled to fit a w x h box whose bottom centre is (x, y). */
  const fitPuppet = (def, x, y, w, h, parent = page) => {
    const p = createPuppet(def, parent).setPos(0, 0, 1);
    const b = p.node.getBBox();
    const sc = Math.min(w / (b.width || w), h / (b.height || h));
    p.setPos(x - (b.x + b.width / 2) * sc, y - (b.y + b.height) * sc, sc);
    pups.push(p);
    return p;
  };
  const heading = (x, y, icon, line, label) => hear(S(`<g transform="translate(${x},${y})">${icon}</g>${txt(x + 26, y + 9, label, 24, '#3a2412', 'start')}
    <rect x="${x - 22}" y="${y - 22}" width="${label.length * 13 + 60}" height="44" fill="transparent" pointer-events="all"/>`, {}, page), line);

  // ---- an area's page ----
  function areaPage(area, name) {
    if (!visitedArea(area)) {
      hear(S(`<circle cx="306" cy="360" r="90" fill="#efe3c4" stroke="#c9b48a" stroke-width="6" stroke-dasharray="14 10"/>${txt(306, 396, '?', 120, '#c9b48a')}
        ${txt(726, 360, name, 34)}<rect x="96" y="72" width="840" height="632" fill="transparent" pointer-events="all"/>`, {}, page), 'journal_not_yet');
      return;
    }
    hear(S(`<rect x="146" y="88" width="320" height="52" rx="16" fill="#ffd54a" stroke="${O}" stroke-width="4"/>${txt(306, 124, name, 28)}`, {}, page), `journal_area_${area}`);
    // friends: 3 across, sticker circles
    const F = FRIENDS[area] || [];
    heading(124, 172, `<circle r="15" fill="#ffb3c6" stroke="${O}" stroke-width="2.500"/><path d="M-6-2q0 8 6 8t6-8" fill="none" stroke="${O}" stroke-width="2.500"/>`, 'journal_friends', 'Friends');
    const fw = F.length > 6 ? 68 : 110, cols = F.length > 6 ? 5 : 3;
    F.forEach((id, i) => {
      const x = 306 + ((i % cols) - (cols - 1) / 2) * (fw + 8), y = 218 + Math.floor(i / cols) * (fw + 12);
      const met = metFriend(id);
      S(`<circle cx="${x}" cy="${y + fw / 2}" r="${fw / 2}" fill="${met ? '#e6f4ff' : '#efe3c4'}" stroke="${met ? O : '#c9b48a'}" stroke-width="3" ${met ? '' : 'stroke-dasharray="8 6"'}/>`, {}, page);
      if (!DEFS[id]) return;
      const p = fitPuppet(DEFS[id], x, y + fw - 6, fw - 18, fw - 14);
      if (!met) { p.node.style.filter = 'brightness(0)'; p.node.style.opacity = 0.16; }
      else {
        const hit = S(`<circle cx="${x}" cy="${y + fw / 2}" r="${fw / 2}" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, page);
        hit.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); p.react('bounce'); });
      }
    });
    // things found
    const items = Object.keys(ITEM_AREA).filter((id) => ITEM_AREA[id] === area && ITEMS[id]);
    let y = 172;
    if (items.length) {
      heading(544, y, `<path d="M-14 4h28l-4 12h-20z" fill="#e2473b" stroke="${O}" stroke-width="2.500"/><circle cx="-8" cy="18" r="4" fill="#fffaf0" stroke="${O}" stroke-width="2"/><circle cx="8" cy="18" r="4" fill="#fffaf0" stroke="${O}" stroke-width="2"/><rect x="-8" y="-10" width="14" height="14" rx="3" fill="#ffd54a" stroke="${O}" stroke-width="2"/>`, 'journal_found', 'Found');
      const per = 6, cw = 56;
      items.forEach((id, i) => {
        const x = 560 + (i % per) * (cw + 4), yy = y + 26 + Math.floor(i / per) * (cw + 4);
        const got = foundItem(id);
        S(`<rect x="${x}" y="${yy}" width="${cw}" height="${cw}" rx="12" fill="${got ? '#e6f4ff' : '#efe3c4'}" stroke="${got ? O : '#c9b48a'}" stroke-width="2.500"/>`, {}, page);
        const g = S(`<g transform="translate(${x + 5},${yy + 5}) scale(.52)">${ITEMS[id].art}</g>`, {}, page);
        if (!got) { g.style.filter = 'brightness(0)'; g.style.opacity = 0.14; }
        else hear(S(`<rect x="${x}" y="${yy}" width="${cw}" height="${cw}" fill="transparent" pointer-events="all"/>`, {}, page), ITEMS[id].line);
      });
      y += 26 + Math.ceil(items.length / per) * (cw + 4) + 30;
    }
    // surprises found out of the total: a row of stars, gold when found
    const [got, n] = surpriseCount(area);
    if (n) {
      heading(544, y, `<circle cx="-3" cy="-3" r="10" fill="#dff3ff" stroke="${O}" stroke-width="3"/><path d="M4 4l9 9" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`, 'journal_surprises', `Surprises ${got} / ${n}`);
      const per = 12, sw = 30;
      for (let i = 0; i < n; i++) S(`<path d="${STAR}" transform="translate(${562 + (i % per) * sw},${y + 44 + Math.floor(i / per) * 32}) scale(.9)" fill="${i < got ? '#ffd54a' : '#efe3c4'}" stroke="${i < got ? O : '#c9b48a'}" stroke-width="2.500" stroke-linejoin="round"/>`, {}, page);
      y += 44 + Math.ceil(n / per) * 32 + 20;
    }
    // games and their mastery stars
    const games = Object.entries(PUZZLES).filter(([, p]) => p.area === area);
    if (games.length) {
      heading(544, y, `<rect x="-14" y="-12" width="28" height="24" rx="6" fill="#9b6bd1" stroke="${O}" stroke-width="2.500"/><circle cx="-6" cy="0" r="3" fill="#fff"/><circle cx="6" cy="0" r="3" fill="#fff"/>`, 'journal_games', 'Games');
      const rh = Math.min(44, (690 - (y + 30)) / games.length);
      games.forEach(([id, p], i) => {
        const yy = y + 40 + i * rh, s = starsFor(game.state, id);
        S(`${txt(556, yy + 8, p.name, 21, '#3a2412', 'start')}${[0, 1, 2].map((k) => `<path d="${STAR}" transform="translate(${838 + k * 32},${yy}) scale(.95)" fill="${k < s ? '#ffd54a' : '#efe3c4'}" stroke="${k < s ? O : '#c9b48a'}" stroke-width="2.500" stroke-linejoin="round"/>`).join('')}`, {}, page);
      });
    }
  }

  // ---- outfit snapshots ----
  function outfitsPage() {
    const snaps = (game.state.wardrobe && game.state.wardrobe.snaps) || [];
    heading(124, 112, ICON.outfits, snaps.length ? 'journal_outfits' : 'journal_no_snaps', 'Outfits');
    for (let i = 0; i < 12; i++) {
      const col = i % 6, row = Math.floor(i / 6);
      const x = col < 3 ? 176 + col * 130 : 596 + (col - 3) * 130, y = 170 + row * 260;
      S(`<rect x="${x - 54}" y="${y}" width="108" height="232" rx="8" fill="${snaps[i] ? '#fffaf0' : '#efe3c4'}" stroke="${snaps[i] ? O : '#c9b48a'}" stroke-width="3" transform="rotate(${(i % 3) - 1} ${x} ${y + 116})"/>
        ${snaps[i] ? `<rect x="${x - 45}" y="${y + 10}" width="90" height="176" fill="#cfeaff"/><rect x="${x - 18}" y="${y - 10}" width="36" height="20" fill="#f6e7a8" opacity=".85"/>` : ''}`, {}, page);
      if (!snaps[i]) continue;
      const p = fitPuppet(BISCUIT, x, y + 182, 82, 166);
      applyOutfit(p.node, snaps[i].worn, snaps[i].dyes || {});
    }
    if (!snaps.length) hear(S(`${txt(306, 690, '', 1)}<rect x="96" y="160" width="840" height="540" fill="transparent" pointer-events="all"/>`, {}, page), 'journal_no_snaps');
  }

  // ---- money totals ----
  function moneyPage() {
    heading(124, 112, ICON.money, 'journal_money', 'Saved');
    const w = game.state.wallet;
    [['coins', 'Coins'], ['shells', 'Shells'], ['crystals', 'Crystals']].forEach(([c, label], i) => {
      const y = 230 + i * 150;
      hear(S(`<rect x="146" y="${y - 60}" width="320" height="120" rx="24" fill="#fffaf0" stroke="${O}" stroke-width="4"/>
        <g transform="translate(220,${y}) scale(2.2)">${MONEY_ART[c]}</g>${txt(380, y + 20, String(w[c] || 0), 56)}`, {}, page), 'journal_money');
    });
    const st = game.state.stats || {};
    S(`${txt(726, 200, 'Games played', 26)}${txt(726, 260, String((st.mathRounds || 0) + (st.readingRounds || 0)), 56)}
      ${txt(726, 360, 'Friends met', 26)}${txt(726, 420, `${Object.values(FRIENDS).flat().filter(metFriend).length} / ${Object.values(FRIENDS).flat().length}`, 50)}`, {}, page);
  }

  // ---- tabs down the left edge ----
  const pages = [...AREAS.map(([id, name]) => ({ id, icon: ICON[id], draw: () => areaPage(id, name), line: `journal_area_${id}` })),
    { id: 'outfits', icon: ICON.outfits, draw: outfitsPage }, { id: 'money', icon: ICON.money, draw: moneyPage }];
  let curPage = null;
  const tabNodes = pages.map((pg, i) => {
    const y = 84 + i * 56, locked = AREAS.some(([a]) => a === pg.id) && !visitedArea(pg.id);
    const t = S(`<rect x="22" y="${y}" width="66" height="50" rx="14" stroke="${O}" stroke-width="4"/>
      <g transform="translate(52,${y + 25})" ${locked ? 'opacity=".35"' : ''}>${locked ? txt(0, 10, '?', 30, '#3a2412') : pg.icon}</g>`, { class: 'hot' }, tabsG);
    t.addEventListener('pointerdown', (e) => { e.preventDefault(); if (curPage === i) return; sfx('sweep'); stopSpeech(); show(i); if (pg.line && !locked) game.say(pg.line); });
    return t;
  });
  function show(i) {
    curPage = i;
    clear();
    tabNodes.forEach((t, k) => t.firstElementChild.setAttribute('fill', k === i ? '#fff8e6' : ['#ffd54a', '#ff9ab8', '#8fd6ff', '#8fe39a', '#c9a7ff'][k % 5]));
    pages[i].draw();
  }
  // Zibby in the corner: something to try next
  const zib = el('g', { class: 'hot' }, v);
  const zp = createPuppet(ZIBBY, zib).setPos(988, 752, 0.6);
  S('<rect x="952" y="600" width="72" height="168" fill="transparent" pointer-events="all"/>', {}, zib);
  zib.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('blip'); stopSpeech(); zp.react('dance'); game.say(['zibby_chirp', zibbyHint()]); });
  const close = S(`<circle cx="980" cy="48" r="36" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M966 34l28 28M994 34l-28 28" stroke="${O}" stroke-width="7" stroke-linecap="round"/>`, { class: 'hot' }, v);
  const left = new Promise((res) => close.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); stopSpeech(); res(); }));
  // open on the page of the area Biscuit is exploring now
  const start = Math.max(0, AREAS.findIndex(([a]) => a === game.state.lastArea));
  show(start);
  sparkles(stage.fx, 512, 380, 10, 200);
  game.say('journal_open');
  await left;
  clear();
  zp.destroy();
  v.remove();
}

// Title screen: "Tap to Play!" (the tap also unlocks audio on iPad/iOS).
import { BISCUIT } from '../characters/biscuit.js';
import { ZIBBY } from '../characters/zibby.js';
import { O, stars, moon } from './parts.js';
import { listProfiles, currentProfile, switchProfile } from '../engine/save.js';
import { game } from '../engine/game.js';
import { sfx } from '../engine/sfx.js';

/** The four player badges (grown-ups add players in the settings menu). */
export const PROFILE_ART = {
  star: `<path d="M0-22l6.500 13.200 14.500 2.100-10.500 10.200 2.500 14.500L0 11.200-13 18l2.500-14.500L-21-6.700l14.500-2.100z" fill="#ffd54a" stroke="${O}" stroke-width="3.500" stroke-linejoin="round"/>`,
  moon: `<path d="M6-20a21 21 0 1 0 12 36a17 17 0 1 1-12-36z" fill="#e9defc" stroke="${O}" stroke-width="3.500" stroke-linejoin="round"/>`,
  heart: `<path d="M0 18C-24 2-20-18-8-18c4 0 7 3 8 6c1-3 4-6 8-6c12 0 16 20-8 36z" fill="#ff7aa8" stroke="${O}" stroke-width="3.500" stroke-linejoin="round"/>`,
  sun: `<circle r="11" fill="#ffb347" stroke="${O}" stroke-width="3.500"/>${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${(Math.cos(a) * 15).toFixed(1)} ${(Math.sin(a) * 15).toFixed(1)}L${(Math.cos(a) * 22).toFixed(1)} ${(Math.sin(a) * 22).toFixed(1)}" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`; }).join('')}`,
};
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** With two or more players, a column of badges: tap yours to play as you. */
function drawProfiles(root) {
  const g = root.querySelector('#profiles');
  const list = listProfiles();
  if (!g || list.length < 2) return;
  const cur = currentProfile(), y0 = 470 - (list.length - 1) * 54;
  g.innerHTML = list.map((p, i) => {
    const y = y0 + i * 108, on = p.n === cur;
    return `<g class="hot" data-prof="${p.n}"><circle cx="944" cy="${y}" r="36" fill="${on ? '#fff3b0' : '#4a3a7a'}" stroke="${on ? '#ffd54a' : O}" stroke-width="${on ? 7 : 4}"/>
      <g transform="translate(944,${y})">${PROFILE_ART[p.icon] || PROFILE_ART.star}</g>
      <text x="944" y="${y + 56}" text-anchor="middle" font-size="19" fill="#fff3d6" stroke="${O}" stroke-width="4" paint-order="stroke">${esc(p.name.slice(0, 12))}</text>
      <rect x="896" y="${y - 40}" width="96" height="104" fill="transparent" pointer-events="all"/></g>`;
  }).join('');
  g.querySelectorAll('[data-prof]').forEach((b) => b.addEventListener('click', (e) => {
    const n = +b.dataset.prof;
    if (n === cur) return;                       // your own badge: the tap plays as usual
    e.stopPropagation();
    sfx('pop');
    switchProfile(n);
    game.leaving = true;
    location.reload();
  }));
}

export const title = {
  ui: 'title',
  actors: [{ def: BISCUIT, x: 230, y: 706, scale: 1.45 }, { def: ZIBBY, x: 392, y: 700, scale: 1.3 }],
  art: () => `
    <rect width="1024" height="768" fill="url(#skyNight)"/>${stars(30, 380)}
    ${moon(880, 120, 80)}
    <g class="bob" style="animation-duration:4s"><path d="M120 120l70 40" stroke="#fff3b0" stroke-width="6" stroke-linecap="round" opacity=".7"/><path d="M190 160l-10-14-14 6 6-14-10-12 16 2 8-14 4 16 16 4-14 8z" fill="#ffe27a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/></g>
    <path d="M0 580q180-110 380-40t340-30 304 20v238H0z" fill="#4a3a7a"/>
    <path d="M0 650q260-80 520-20t504-30v168H0z" fill="#33275a"/>
    <text x="640" y="250" text-anchor="middle" font-size="124" fill="#ffd54a" stroke="${O}" stroke-width="12" stroke-linejoin="round" paint-order="stroke">Biscuit</text>
    <text x="640" y="328" text-anchor="middle" font-size="56" fill="#e9defc" stroke="${O}" stroke-width="8" stroke-linejoin="round" paint-order="stroke">Over the Moon</text>
    <g class="pulse" style="transform-origin:700px 500px">
      <circle cx="700" cy="500" r="90" fill="#ffd54a" stroke="${O}" stroke-width="7"/>
      <path d="M674 452v96l80-48z" fill="#fffaf0" stroke="${O}" stroke-width="7" stroke-linejoin="round"/>
    </g>
    <text x="700" y="650" text-anchor="middle" font-size="54" fill="#fff3d6" stroke="${O}" stroke-width="8" stroke-linejoin="round" paint-order="stroke">Tap to Play!</text>
    <text x="1010" y="754" text-anchor="end" font-size="15" fill="#fff3d6" opacity=".75">Grown-ups: hold the gear (top right) for 3 seconds for settings</text>
    <g id="profiles"></g>`,
  update: drawProfiles,
};

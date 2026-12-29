// Shared building blocks for game 2's puzzles: money, answer buttons, word cards, glows.
// Every helper draws into the puzzle layer and works with the framework in engine/puzzles.js.
import { el, S, O, flash, anim, tween, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';

export const READ_FONT = '"Chalkboard SE","Comic Sans MS","Andika","Trebuchet MS",sans-serif';

// ---- money (the same coins as game 1's Make Change) ----
export const COINS = {
  1: { name: 'penny', plural: 'pennies', r: 27, fill: '#d08a4e', edge: '#a8632e' },
  5: { name: 'nickel', plural: 'nickels', r: 31, fill: '#cfd4dc', edge: '#9aa1ad' },
  10: { name: 'dime', plural: 'dimes', r: 23, fill: '#e3e7ee', edge: '#9aa1ad' },
  25: { name: 'quarter', plural: 'quarters', r: 36, fill: '#cfd4dc', edge: '#9aa1ad' },
};
export const coinArt = (v) => { const c = COINS[v];
  return `<circle r="${c.r}" fill="${c.fill}" stroke="${O}" stroke-width="3.500"/><circle r="${c.r - 5}" fill="none" stroke="${c.edge}" stroke-width="2"/>
    <text y="${c.r * 0.3}" text-anchor="middle" font-size="${c.r * 0.82}" fill="#3a2412">${v}¢</text>`; };
/** Fewest coins for an amount, as [[value, count], ...]. */
export function greedy(amount, kinds) {
  const out = [];
  for (const v of [...kinds].sort((a, b) => b - a)) { const n = Math.floor(amount / v); if (n) out.push([v, n]); amount -= n * v; }
  return out;
}
export const coinCount = (amount, kinds) => greedy(amount, kinds).reduce((n, [, k]) => n + k, 0);
/** A price tag like game 1's, centred on (x,y). */
export const priceTag = (x, y, cents, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-62-34h100l24 34-24 34h-100z" fill="#ffd54a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><circle cx="40" cy="0" r="6" fill="#fffaf0" stroke="${O}" stroke-width="3"/>
  <text x="-12" y="18" text-anchor="middle" font-size="48" fill="#3a2412">${cents}¢</text></g>`;

/** A soft glowing ring behind something, for hints. */
export function glow(layer, x, y, r, before) {
  const e = el('circle', { cx: x, cy: y, r, fill: 'none', stroke: '#ffe066', 'stroke-width': 10, class: 'hintglow', 'pointer-events': 'none' });
  e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%';
  if (before && before.parentNode === layer) layer.insertBefore(e, before); else layer.appendChild(e);
  return e;
}

/**
 * A row of big answer buttons. items: [{ value, art(cx, cy) -> markup }]. The child taps one
 * and api.answer(value) is called. Returns the view hooks the framework expects.
 */
export function choices(layer, api, items, right, { y = 640, w = 170, h = 120, gap = 30, onTap } = {}) {
  const off = items.map(() => false);
  let last = -1;
  const total = items.length * w + (items.length - 1) * gap, x0 = 512 - total / 2;
  const btns = items.map((it, i) => {
    const x = x0 + i * (w + gap);
    const g = S(`<rect x="${x}" y="${y - h / 2}" width="${w}" height="${h}" rx="22" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
      ${it.art(x + w / 2, y)}<rect x="${x}" y="${y - h / 2}" width="${w}" height="${h}" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
    g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (off[i]) return; sfx('pop'); last = i; if (onTap) onTap(i); api.answer(it.value); });
    g.cx = x + w / 2;
    return g;
  });
  return {
    btns,
    wrong() { if (last >= 0) flash(btns[last], 'shake', 400); },
    scaffold(level) {
      if (level >= 2 && !layer.querySelector('.choice-glow')) glow(layer, btns[right].cx, y, Math.max(w, h) / 2 + 10, btns[0]).classList.add('choice-glow');
      if (level >= 3) btns.forEach((g, i) => { if (i !== right) { g.classList.add('dim'); off[i] = true; } });
    },
    async celebrate() {
      sparkles(stage.fx, btns[right].cx, y, 10, 90);
      await anim(btns[right], [{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 500 });
    },
    nudge() { btns.forEach((b, i) => setTimeout(() => anim(b, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 400 }), i * 140)); },
  };
}

/** Big readable text, centred. */
export const word = (x, y, text, size = 46, fill = '#3a2412') =>
  `<text x="${x}" y="${y + size * 0.35}" text-anchor="middle" font-size="${size}" fill="${fill}" style="font-family:${READ_FONT}">${text}</text>`;

/** Bounce a node, e.g. to celebrate. */
export const bounce = (node, ms = 500) => anim(node, [{ transform: 'translateY(0)' }, { transform: 'translateY(-24px)' }, { transform: 'translateY(0)' }], { duration: ms });
export { tween };

/** A number as clips: 0–120 and round hundreds have their own clip; 352 = "300" + "52". */
export const Nbig = (n, suffix = '') => {
  const Nm = (v, s = '') => ({ id: `num_${v}`, text: String(v) + s });
  if (n <= 120 || n % 100 === 0) return [Nm(n, suffix)];
  return [Nm(n - (n % 100)), Nm(n % 100, suffix)];
};

/** The Moon's puzzle backdrop: a starry sky, the Earth, and grey moon ground from y. */
export const moonBackdrop = (y = 600, earth = true) => `<defs><linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1540"/><stop offset="1" stop-color="#3b2f78"/></linearGradient></defs>
  <rect width="1024" height="768" fill="url(#mSky)"/>
  ${[[60, 90], [180, 40], [300, 130], [420, 60], [560, 110], [690, 50], [820, 120], [950, 70], [120, 220], [880, 240], [40, 330], [980, 360]].map(([x, yy], i) => `<circle cx="${x}" cy="${yy}" r="${2 + (i % 3)}" fill="#fff8d6" class="twinkle" style="animation-delay:-${i * 0.3}s"/>`).join('')}
  ${earth ? `<g transform="translate(110,520)"><circle r="40" fill="#4a90d9" stroke="${O}" stroke-width="4"/><path d="M-26-16q14-8 20 4t16 0q8 14-6 22-18 4-22-8zM10 18q10-4 18 4-6 10-16 8z" fill="#62b865"/></g>` : ''}
  <path d="M0 ${y}q140-24 300-8t320 0 404-6v${768 - y + 10}H0z" fill="#b8b4c8" stroke="${O}" stroke-width="5"/>
  ${[[120, y + 70, 40], [460, y + 110, 56], [820, y + 80, 44]].map(([x, yy, r]) => `<ellipse cx="${x}" cy="${yy}" rx="${r}" ry="${r * 0.3}" fill="#9d98b2" stroke="${O}" stroke-width="3"/>`).join('')}`;

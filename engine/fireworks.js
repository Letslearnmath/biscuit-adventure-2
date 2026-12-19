// Wand fireworks: a light particle layer over the stage. At most MAX particles live at once
// (about 60, so it stays smooth on older tablets); one requestAnimationFrame loop moves them
// all and stops itself when the sky is empty.
import { stage } from './stage.js';
import { el, rand, pick } from './svg.js';
import { sfx } from './sfx.js';

const MAX = 60;
const COLS = ['#ffd54a', '#ff7eb6', '#7fe0ff', '#b6ff7a', '#c79bff', '#fff3b0'];
const live = [];
let layer = null, raf = 0, last = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (let i = live.length - 1; i >= 0; i--) {
    const p = live[i];
    p.t += dt;
    p.vy += 260 * dt;                 // a little gravity
    p.x += p.vx * dt; p.y += p.vy * dt;
    const k = 1 - p.t / p.life;
    if (k <= 0) { p.node.remove(); live.splice(i, 1); continue; }
    p.node.setAttribute('transform', `translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(${(0.5 + k * 0.7).toFixed(2)})`);
    p.node.setAttribute('opacity', k.toFixed(2));
  }
  raf = live.length ? requestAnimationFrame(frame) : 0;
}

/** One burst of little stars at (x,y). */
export function burst(x, y, n = 18) {
  if (!layer || !layer.isConnected) layer = el('g', { 'pointer-events': 'none' }, stage.fx);
  while (live.length + n > MAX && live.length) live.shift().node.remove();
  const col = pick(COLS);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand(-0.15, 0.15), v = rand(150, 290);
    const node = el('path', { d: 'M0-9L3-3 9 0 3 3 0 9-3 3-9 0-3-3Z', fill: i % 3 ? col : pick(COLS) }, layer);
    live.push({ node, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0, life: rand(0.7, 1.1) });
  }
  sfx('sparkle'); sfx('pop');
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
export const particleCount = () => live.length;

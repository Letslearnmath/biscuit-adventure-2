// Hotspot system. A hotspot is data:
//   { id, rect:[x,y,w,h], when?(game), arrow?:'left'|'right'|'up'|'down', walkX?, walk?:false,
//     surprise?(game, root)          -> tap-for-fun, fires instantly, never blocks
//     goto?:'sceneId' | say?:'lineId'|[ids] | puzzle?:'id' | do?(game)  -> the action
//     accepts?: { itemId: async (game) => {} }   -> items that can be dropped here }
// Later hotspots sit on top of earlier ones.
import { game } from './game.js';
import { el, S, clamp, O } from './svg.js';
import { hitRect } from './drag.js';
import { idle } from './idle.js';
import { badgeFor } from './bonus.js';
import { saveState } from './save.js';

let layer = null, def = null, live = [], glowEl = null;

export function mountHotspots(sceneDef, root) {
  def = sceneDef;
  layer = el('g', { class: 'hotspots' }, root);
  refreshHotspots();
}
export function unmountHotspots() { layer = null; def = null; live = []; glowEl = null; }

export function refreshHotspots() {
  if (!layer) return;
  layer.textContent = ''; glowEl = null;
  layer.classList.toggle('exits-on', arrowsOn);
  live = (def.hotspots || []).filter((h) => !h.when || h.when(game));
  for (const h of live) {
    const [x, y, w, hh] = h.rect;
    const arrow = h.arrow || ({ in: 'up', out: 'up' }[h.exit] || h.exit);
    if (arrow) {
      const ax = h.exit === 'left' ? x + 50 : h.exit === 'right' ? x + w - 50 : x + w / 2;
      const ay = h.exit === 'left' || h.exit === 'right' ? 470 : y + hh / 2;
      S(`<g class="${h.exit ? 'arrow exit-arrow' : 'arrow'}"><path d="M-36-17h36v-23l42 40-42 40v-23h-36z" fill="#ffd54a" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></g>`,
        { transform: `translate(${ax},${ay}) rotate(${{ right: 0, left: 180, up: -90, down: 90 }[arrow] || 0}) scale(${h.exit ? 0.8 : 1})` }, layer);
    }
    // the featured-puzzle star (pays double) or the balance-bonus sparkle (+3) on a puzzle's spot
    const badge = badgeFor(def.sceneId, h.id);
    if (badge === 'star') S(`<g class="pulse" style="transform-origin:${x + w - 18}px ${y + 18}px"><circle cx="${x + w - 18}" cy="${y + 18}" r="30" fill="#fff6a8" opacity=".55"/>
      <path d="M${x + w - 18} ${y - 6}l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffd54a" stroke="${O}" stroke-width="3.500" stroke-linejoin="round"/></g>`, { 'pointer-events': 'none', class: 'badge' }, layer);
    else if (badge === 'sparkle') S([[w - 20, 10, 12], [w - 44, 34, 8], [w - 8, 44, 7]].map(([dx, dy, r], i) => `<path class="twinkle" style="animation-delay:-${i * 0.4}s" d="M${x + dx} ${y + dy - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z" fill="#fff3a0" stroke="${O}" stroke-width="2"/>`).join(''), { 'pointer-events': 'none', class: 'badge' }, layer);
    const r = el('rect', { x, y, width: w, height: hh, fill: 'transparent', 'pointer-events': 'all', class: 'hot' }, layer);
    r.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(h); });
  }
}

async function tap(h) {
  if (h.surprise) {
    if (h.running) return;
    h.running = true;
    // the Journal counts the click surprises found on each screen
    const k = `${def.sceneId}:${h.id}`, found = game.state.surprises || (game.state.surprises = {});
    if (def.sceneId && !found[k]) { found[k] = true; saveState(game.state); }
    try { await h.surprise(game, game.root); } catch (e) { console.error(e); } finally { h.running = false; }
    return;
  }
  game.run(async () => {
    if (game.biscuit && h.walk !== false) {
      await game.biscuit.walkTo(h.walkX !== undefined ? h.walkX : clamp(h.rect[0] + h.rect[2] / 2, 70, 954));
    }
    if (h.do) await h.do(game);
    else if (h.say) await game.say(h.say);
    else if (h.goto) await game.goto(h.goto);
    else if (h.puzzle) await game.puzzle(h.puzzle);
  });
}

/** Which live hotspot accepts this item at this point? */
export function dropTarget(itemId, pt) {
  const i = hitRect(pt, live.map((h) => (h.accepts && h.accepts[itemId] ? h.rect : null)), 40);
  return i < 0 ? null : live[i];
}

export function showGlow(id) {
  clearGlow();
  const h = live.find((k) => k.id === id);
  if (!h || !layer) return;
  const [x, y, w, hh] = h.rect;
  glowEl = el('ellipse', { cx: x + w / 2, cy: y + hh / 2, rx: w / 2 + 12, ry: hh / 2 + 12, fill: 'url(#glowGold)', stroke: '#ffe066', 'stroke-width': 7, class: 'hintglow' });
  glowEl.style.transformBox = 'fill-box';
  glowEl.style.transformOrigin = '50% 50%';
  layer.insertBefore(glowEl, layer.firstChild);
}
export function clearGlow() { if (glowEl) { glowEl.remove(); glowEl = null; } }

/** Show or hide the bouncing arrows on every exit of the current screen. */
let arrowsOn = false;
export function showExitArrows(on) {
  arrowsOn = on;
  if (layer) layer.classList.toggle('exits-on', on);
}
idle.onReset = () => { clearGlow(); showExitArrows(false); };

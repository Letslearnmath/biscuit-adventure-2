// Shape Builder (math: geometry) — the kite-making table on the Cloud Bridges, with Nimbus.
//   Tier 1 (K): name 2D shapes. "Tap the triangle." Step 1 circle / square / triangle; step 2
//           adds rectangles and turned shapes; step 3 hexagon, rhombus and trapezoid, stretched
//           and turned (a skinny triangle is still a triangle).
//   Tier 2 (1st grade): build shapes from shapes. "Build a hexagon out of 2 shapes that are the
//           same. Which shape do we need?" The pieces fly in and fill the outline.
//   Tier 3 (2nd grade): step 1 3D shapes (cube, sphere, cone, cylinder, pyramid); steps 2-3
//           halves, thirds and fourths ("Tap the shape cut into thirds"); step 3 adds shapes cut
//           into parts that are not equal.
// Every word and number in a prompt or hint is spoken by Biscuit; Nimbus says only whole lines.
import { el, S, O, pick, shuffle, rand, anim, tween, sparkles, wait } from '../engine/svg.js';
import { L, Nm, Wd } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { NIMBUS } from '../characters/sky.js';
import { choices, glow } from './kit.js';

const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const COLORS = ['#ff9ec4', '#7fc8ff', '#ffd54a', '#9be38a', '#c79bff', '#ffa04a'];

// ---- 2D shapes as point lists around (0,0), about 1 unit across ----
const hexPts = (R = 1) => Array.from({ length: 6 }, (_, k) => [R * Math.cos((k * Math.PI) / 3), R * Math.sin((k * Math.PI) / 3)]);
const FLAT = {
  triangle: [[0, -0.9], [0.95, 0.75], [-0.95, 0.75]],
  square: [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]],
  rectangle: [[-1.1, -0.6], [1.1, -0.6], [1.1, 0.6], [-1.1, 0.6]],
  hexagon: hexPts(0.95),
  rhombus: [[0, -1], [0.62, 0], [0, 1], [-0.62, 0]],
  trapezoid: [[-0.5, -0.6], [0.5, -0.6], [1.05, 0.6], [-1.05, 0.6]],
};
const ptsPath = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}z`;
const tf = (pts, { s = 1, rot = 0, sx = 1, sy = 1, dx = 0, dy = 0 } = {}) => {
  const c = Math.cos(rot), n = Math.sin(rot);
  return pts.map(([x, y]) => { const X = x * sx * s, Y = y * sy * s; return [dx + X * c - Y * n, dy + X * n + Y * c]; });
};
/** A flat shape centred on (cx, cy). */
function flat(name, cx, cy, size, fill, { rot = 0, sx = 1, sy = 1 } = {}) {
  if (name === 'circle') return `<ellipse cx="${cx}" cy="${cy}" rx="${size * 0.85 * sx}" ry="${size * 0.85 * sy}" fill="${fill}" ${st}/>`;
  return `<path d="${ptsPath(tf(FLAT[name], { s: size, rot, sx, sy, dx: cx, dy: cy }))}" fill="${fill}" ${st}/>`;
}

// ---- 3D shapes, drawn with simple shading ----
function solid(name, cx, cy, s, fill) {
  const g = (inner) => `<g transform="translate(${cx},${cy}) scale(${s / 60})">${inner}</g>`;
  if (name === 'cube') return g(`<path d="M-40-20h56v56h-56z" fill="${fill}" ${st}/><path d="M-40-20l24-22h56l-24 22z" fill="#fff" fill-opacity=".55" ${st}/><path d="M16-20l24-22v56l-24 22z" fill="#000" fill-opacity=".18" ${st}/>`);
  if (name === 'sphere') return g(`<circle r="46" fill="${fill}" ${st}/><ellipse cx="-14" cy="-16" rx="14" ry="10" fill="#fff" opacity=".6"/><path d="M-44 6q44 22 88 0" fill="none" stroke="${O}" stroke-width="2" opacity=".35"/>`);
  if (name === 'cone') return g(`<path d="M0-50L38 34q-38 18-76 0z" fill="${fill}" ${st}/><path d="M-38 34q38-16 76 0" fill="none" stroke="${O}" stroke-width="3" stroke-dasharray="5 6"/><path d="M-8-30l-14 50" stroke="#fff" stroke-width="6" opacity=".5" stroke-linecap="round"/>`);
  if (name === 'cylinder') return g(`<path d="M-34-34v68q34 18 68 0v-68" fill="${fill}" ${st}/><ellipse cy="-34" rx="34" ry="12" fill="#fff" fill-opacity=".6" ${st}/><path d="M-22-14v40" stroke="#fff" stroke-width="7" opacity=".45" stroke-linecap="round"/>`);
  return g(`<path d="M0-48L-44 26l30 16z" fill="${fill}" ${st}/><path d="M0-48L-14 42l50-14z" fill="#000" fill-opacity=".12" ${st}/><path d="M0-48l36 76" fill="none" ${st}/>`);   // pyramid
}
const SOLIDS = ['cube', 'sphere', 'cone', 'cylinder', 'pyramid'];

// ---- Tier 2 recipes: a big outline and the pieces that fill it (coordinates around (0,0)) ----
const H = hexPts(150);
const RECIPES = [
  { big: 'square', piece: 'triangle', n: 2, step: 1, outline: [[-120, -120], [120, -120], [120, 120], [-120, 120]], parts: [[[-120, -120], [120, -120], [-120, 120]], [[120, -120], [120, 120], [-120, 120]]] },
  { big: 'rectangle', piece: 'square', n: 2, step: 1, outline: [[-170, -85], [170, -85], [170, 85], [-170, 85]], parts: [[[-170, -85], [0, -85], [0, 85], [-170, 85]], [[0, -85], [170, -85], [170, 85], [0, 85]]] },
  { big: 'hexagon', piece: 'trapezoid', n: 2, step: 1, outline: H, parts: [[H[3], H[4], H[5], H[0]], [H[0], H[1], H[2], H[3]]] },
  { big: 'rhombus', piece: 'triangle', n: 2, step: 2, outline: tf([[0, 0], H[4], H[5], H[0]], { dx: -35 * 1.25, dy: 60 * 1.25, s: 1.25 }), parts: [tf([[0, 0], H[4], H[5]], { dx: -35 * 1.25, dy: 60 * 1.25, s: 1.25 }), tf([[0, 0], H[5], H[0]], { dx: -35 * 1.25, dy: 60 * 1.25, s: 1.25 })] },
  { big: 'square', piece: 'square', n: 4, step: 2, outline: [[-120, -120], [120, -120], [120, 120], [-120, 120]], parts: [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [[0, 0], [a * 120, 0], [a * 120, b * 120], [0, b * 120]]) },
  { big: 'trapezoid', piece: 'triangle', n: 3, step: 3, outline: tf([H[3], H[4], H[5], H[0]], { dy: 64 }), parts: [[H[3], H[4]], [H[4], H[5]], [H[5], H[0]]].map(([p, q]) => tf([[0, 0], p, q], { dy: 64 })) },
  { big: 'hexagon', piece: 'triangle', n: 6, step: 3, outline: H, parts: H.map((p, k) => [[0, 0], p, H[(k + 1) % 6]]) },
  { big: 'rectangle', piece: 'rectangle', n: 3, step: 3, outline: [[-170, -85], [170, -85], [170, 85], [-170, 85]], parts: [0, 1, 2].map((k) => [[-170, -85 + k * 56.7], [170, -85 + k * 56.7], [170, -85 + (k + 1) * 56.7], [-170, -85 + (k + 1) * 56.7]]) },
];
const PIECES = ['triangle', 'square', 'trapezoid', 'rhombus', 'rectangle', 'circle'];

// ---- Tier 3 fractions: a circle or a bar cut into parts (equal or not) ----
const FRACS = { halves: 2, thirds: 3, fourths: 4 };
function cutShape(cx, cy, n, equal, kind, fill) {
  if (kind === 'circle') {
    const R = 62, cuts = equal ? Array.from({ length: n }, (_, k) => (k * 2 * Math.PI) / n - Math.PI / 2)
      : [-Math.PI / 2, -Math.PI / 2 + 2.4, -Math.PI / 2 + 3.6, -Math.PI / 2 + 4.6].slice(0, n);
    return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${fill}" ${st}/>${cuts.map((a) => `<path d="M${cx} ${cy}L${(cx + R * Math.cos(a)).toFixed(1)} ${(cy + R * Math.sin(a)).toFixed(1)}" stroke="${O}" stroke-width="4"/>`).join('')}`;
  }
  const W = 140, Hh = 84, x0 = cx - W / 2;
  const widths = equal ? Array(n).fill(W / n) : n === 2 ? [W * 0.3, W * 0.7] : n === 3 ? [W * 0.2, W * 0.3, W * 0.5] : [W * 0.14, W * 0.2, W * 0.3, W * 0.36];
  let x = x0;
  const lines = widths.slice(0, -1).map((w) => { x += w; return `<path d="M${x.toFixed(1)} ${cy - Hh / 2}v${Hh}" stroke="${O}" stroke-width="4"/>`; });
  return `<rect x="${x0}" y="${cy - Hh / 2}" width="${W}" height="${Hh}" rx="6" fill="${fill}" ${st}/>${lines.join('')}`;
}

let round = null, lastKey = '';

export default {
  id: 'shapeBuilder',
  rounds: 5,
  skill: 'math',
  speaker: 'nimbus',
  intro: 'sh_intro',
  actors: [{ def: NIMBUS, x: 930, y: 650, scale: 0.6 }],

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 610q160-30 340-10t360 0 324-10v178H0z" fill="#fff" stroke="#d6e4f5" stroke-width="5"/>
      <rect x="150" y="140" width="680" height="420" rx="30" fill="#c98f5a" stroke="${O}" stroke-width="6"/>
      <rect x="170" y="160" width="640" height="380" rx="20" fill="#fdf3e0"/>`;
  },

  generate(tier, step) {
    let r;
    for (let k = 0; k < 20; k++) {
      if (tier === 1) {
        const pool = step === 1 ? ['circle', 'square', 'triangle'] : step === 2 ? ['circle', 'square', 'triangle', 'rectangle'] : ['triangle', 'square', 'rectangle', 'hexagon', 'rhombus', 'trapezoid'];
        const target = pick(pool), opts = shuffle([target, ...shuffle(pool.filter((x) => x !== target)).slice(0, step === 1 ? 2 : 3)]);
        // from step 2 the shapes are turned and stretched a little
        const looks = opts.map(() => (step === 1 ? {} : { rot: rand(-0.6, 0.6), sx: rand(0.8, 1.15), sy: rand(0.8, 1.15) }));
        r = { tier, kind: 'name', target, opts, looks, key: target };
      } else if (tier === 2) {
        const recipe = pick(RECIPES.filter((x) => x.step <= step && (step === 1 || x.step >= step - 1)));
        const lures = shuffle(PIECES.filter((p) => p !== recipe.piece && p !== recipe.big)).slice(0, 2);
        r = { tier, kind: 'build', recipe, target: recipe.piece, opts: shuffle([recipe.piece, ...lures]), key: recipe.big + recipe.n };
      } else if (step === 1) {
        const target = pick(SOLIDS), opts = shuffle([target, ...shuffle(SOLIDS.filter((x) => x !== target)).slice(0, 3)]);
        r = { tier, kind: 'solid', target, opts, key: target };
      } else {
        const frac = pick(Object.keys(FRACS)), n = FRACS[frac];
        const others = shuffle(Object.keys(FRACS).filter((f) => f !== frac));
        // each option: [parts, equal?]; step 3 adds a shape with n parts that are not equal
        const items = [[n, true], ...others.map((f) => [FRACS[f], true])];
        if (step === 3) items[2] = [n, false];
        const kinds = items.map(() => pick(['circle', 'bar']));
        r = { tier, kind: 'frac', frac, target: 0, opts: shuffle(items.map((it, i) => ({ id: i, n: it[0], equal: it[1], shape: kinds[i] }))), key: frac + step };
        r.target = r.opts.findIndex((o) => o.id === 0);
      }
      if (r.key !== lastKey) break;
    }
    lastKey = r.key;
    round = r;
    return r;
  },

  check(a) { return a === round.target; },

  prompt(ri) {
    const r = round;
    const segs = r.kind === 'name' || r.kind === 'solid' ? [L('sh_q_tap'), Wd(r.target, '.')]
      : r.kind === 'build' ? [L(ri === 0 ? 'sh_q_build' : 'sh_q_build_short'), Wd(r.recipe.big), L('sh_q_with'), Nm(r.recipe.n), L('sh_q_same')]
        : [L('sh_q_frac'), Wd(r.frac, '.')];
    return { segs: [], after: (say) => say(segs, 'biscuit') };
  },

  hint(level) {
    const r = round;
    if (level >= 3) return { segs: [L('sh_last')] };
    if (r.kind === 'name' || r.kind === 'solid') return { segs: [], after: (say) => say([L(`sh_about_${r.target}`)], 'biscuit') };
    if (r.kind === 'build') {
      if (level === 1) return { segs: [], after: (say) => say([L('sh_hint_build')], 'biscuit') };
      return { segs: [], async after(say) { r.view.cuts(); await say([L('sh_hint_cuts')], 'biscuit'); } };
    }
    if (level === 1) return { segs: [], after: (say) => say([L('sh_hint_equal')], 'biscuit') };
    return { segs: [], after: (say) => say([L(`sh_about_${r.frac}`)], 'biscuit') };
  },

  mount(layer, api) {
    const r = round;
    const view = {};
    let opts, art, box;
    if (r.kind === 'build') {
      const { recipe } = r;
      const CXb = 490, CYb = 350, sc = 0.95;
      const at = (pts) => tf(pts, { s: sc, dx: CXb, dy: CYb });
      S(`<path d="${ptsPath(at(recipe.outline))}" fill="#fff" stroke="${O}" stroke-width="5" stroke-dasharray="14 10"/>`, { 'pointer-events': 'none' }, layer);
      const cutLayer = el('g', { 'pointer-events': 'none' }, layer);
      const fillLayer = el('g', { 'pointer-events': 'none' }, layer);
      view.cuts = () => {
        cutLayer.textContent = '';
        recipe.parts.forEach((p) => S(`<path d="${ptsPath(at(p))}" fill="none" stroke="#e2a52c" stroke-width="4" stroke-dasharray="6 8"/>`, {}, cutLayer));
      };
      view.fill = async () => {
        for (let i = 0; i < recipe.parts.length; i++) {
          const p = S(`<path d="${ptsPath(at(recipe.parts[i]))}" fill="${COLORS[i % COLORS.length]}" ${st}/>`, {}, fillLayer);
          sfx('note', i);
          await anim(p, [{ transform: 'translateY(-80px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 300 });
        }
      };
      opts = r.opts;
      art = (v) => (cx, cy) => flat(v, cx, cy, 40, COLORS[PIECES.indexOf(v) % COLORS.length]);
      box = { y: 664, w: 150, h: 120, gap: 40 };
    } else if (r.kind === 'name' || r.kind === 'solid') {
      opts = r.opts;
      // the shapes sit on the table; the answer buttons are the shapes themselves
      const four = opts.length > 3, xs = opts.map((_, i) => 490 + (i - (opts.length - 1) / 2) * (four ? 158 : 190));
      const right = opts.indexOf(r.target);
      const nodes = opts.map((v, i) => {
        const inner = r.kind === 'solid' ? solid(v, xs[i], 350, four ? 74 : 84, COLORS[i]) : flat(v, xs[i], 350, four ? 50 : 62, COLORS[i], r.looks[i]);
        const g = S(`${inner}<rect x="${xs[i] - 72}" y="250" width="144" height="200" fill="transparent" pointer-events="all"/>`, { class: 'hot' }, layer);
        g.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx('pop'); view.last = i; api.answer(v); });
        g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 50%';
        return g;
      });
      return {
        wrong() { if (view.last >= 0) anim(nodes[view.last], [{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], { duration: 400 }); sfx('boing'); },
        scaffold(level) {
          if (level >= 2 && !layer.querySelector('.hintglow')) glow(layer, xs[right], 350, 84, nodes[0]);
          if (level >= 3) nodes.forEach((g, i) => { if (i !== right) g.classList.add('dim'); });
        },
        async celebrate() {
          sfx('ding'); sparkles(stage.fx, xs[right], 350, 10, 90);
          await anim(nodes[right], [{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 600 });
        },
        nudge() { nodes.forEach((n, i) => setTimeout(() => anim(n, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 400 }), i * 140)); },
      };
    } else {
      opts = r.opts.map((_, i) => i);
      art = (i) => (cx, cy) => cutShape(cx, cy, r.opts[i].n, r.opts[i].equal, r.opts[i].shape, COLORS[(i + 1) % COLORS.length]);
      box = { y: 350, w: 172, h: 172, gap: 22 };
    }
    const c = choices(layer, api, opts.map((v) => ({ value: v, art: art(v) })), opts.indexOf(r.target), box);
    const done = c.celebrate;
    c.celebrate = async () => {
      if (r.kind === 'build') { await view.fill(); sfx('ding'); sparkles(stage.fx, 490, 350, 12, 160); }
      await done();
    };
    r.view = view;
    return c;
  },
};

/** For tests: the current round. */
export const peek = () => round;

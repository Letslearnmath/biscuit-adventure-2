// Reusable bits of scenery, returned as SVG markup strings.
export const O = '#5a3a22';
export const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

/** A drifting cloud. dur = seconds to cross the sky, delay = head start in seconds. */
export function cloud(y, s, dur, delay) {
  return `<g transform="translate(0,${y}) scale(${s})"><g class="drift" style="animation-duration:${dur}s;animation-delay:-${delay}s" fill="#fff">
    <ellipse cx="0" cy="0" rx="60" ry="24"/><ellipse cx="-34" cy="8" rx="34" ry="18"/><ellipse cx="36" cy="8" rx="38" ry="18"/><ellipse cx="6" cy="-16" rx="30" ry="20"/></g></g>`;
}

/** A maple tree with a gently swaying crown; (x,y) is the base of the trunk. */
export function maple(x, y, s = 1, delay = 0) {
  const blobs = [[-30, -96, 36, '#f08a2c'], [30, -98, 38, '#e8622c'], [0, -132, 42, '#f6b23c']];
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-9" y="-72" width="18" height="76" rx="5" fill="#8a5a34" ${st}/>
    <g class="sway" style="transform-origin:0px -70px;animation-delay:-${delay}s">
      ${blobs.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r + 2}" fill="${O}"/>`).join('')}
      ${blobs.map(([cx, cy, r, c]) => `<circle cx="${cx}" cy="${cy}" r="${r - 2}" fill="${c}"/>`).join('')}
    </g></g>`;
}

/** A tuft of swaying grass. */
export function tuft(x, y, delay = 0) {
  return `<g class="sway" style="transform-origin:${x}px ${y}px;animation-delay:-${delay}s;animation-duration:2.6s">
    <path d="M${x - 12} ${y}q2-18-4-26M${x} ${y}q0-22 2-32M${x + 12} ${y}q-2-18 6-24" fill="none" stroke="#5fae4a" stroke-width="5" stroke-linecap="round"/></g>`;
}

/** A small envelope centred on (x,y). */
export function envelope(x, y, rot = 0, s = 1) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-22" y="-14" width="44" height="28" rx="3" fill="#fffaf0" stroke="${O}" stroke-width="2.500"/><path d="M-22-13L0 4 22-13" fill="none" stroke="${O}" stroke-width="2.500" stroke-linejoin="round"/></g>`;
}

/** A simple house front; (x,y) is the bottom centre of the wall. */
export function house(x, y, w, h, wall, roof) {
  return `<path d="M${x - w / 2 - 22} ${y - h + 6}L${x} ${y - h - 96}L${x + w / 2 + 22} ${y - h + 6}Z" fill="${roof}" ${st} stroke-width="5"/>
    <rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="6" fill="${wall}" ${st} stroke-width="5"/>`;
}

/** A parcel box centred on (x,y). */
export function parcel(x, y, w = 50, h = 38, rot = 0) {
  return `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4" fill="#d9a066" stroke="${O}" stroke-width="3"/><path d="M0 ${-h / 2}v${h}" stroke="#b9793f" stroke-width="6"/></g>`;
}

// ---- game 2 ----

/** Twinkling night stars, spread over the top `h` units of the sky. */
export function stars(n = 24, h = 300) {
  return Array.from({ length: n }, (_, i) => `<circle class="twinkle" cx="${(i * 197 + 40) % 1024}" cy="${(i * 83) % h + 14}" r="${1.5 + (i % 3)}" fill="#fff8d6" style="animation-delay:-${(i % 7) * 0.4}s"/>`).join('');
}

/** A big friendly Moon with craters; (x,y) is the centre. */
export function moon(x, y, r = 70) {
  return `<g transform="translate(${x},${y})"><circle r="${r * 1.7}" fill="url(#glowGold)" opacity=".55"/>
    <circle r="${r}" fill="#fff6d0" stroke="#e8d28a" stroke-width="4"/>
    <circle cx="${-r * 0.35}" cy="${-r * 0.25}" r="${r * 0.18}" fill="#f0e2a8"/><circle cx="${r * 0.3}" cy="${r * 0.3}" r="${r * 0.24}" fill="#f0e2a8"/><circle cx="${r * 0.42}" cy="${-r * 0.38}" r="${r * 0.1}" fill="#f0e2a8"/></g>`;
}

/** A round green bush; (x,y) is the bottom centre. */
export function bush(x, y, s = 1, c = '#62b865') {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-62 0q-14-40 16-52q6-32 46-30q40-2 46 30q30 12 16 52z" fill="${c}" ${st}/>
    <path d="M-30-40q8-10 20-6M12-56q10-4 18 4" fill="none" stroke="#4f9d52" stroke-width="4" stroke-linecap="round"/></g>`;
}

/** A pile of hidden coins (shown until it is found). (x,y) = bottom centre. */
export function coinPile(x, y, id) {
  const c = (cx, cy) => `<ellipse cx="${cx}" cy="${cy}" rx="13" ry="6" fill="#ffd54a" stroke="${O}" stroke-width="2.500"/>`;
  return `<g id="${id}" transform="translate(${x},${y})">${c(-10, -4)}${c(10, -4)}${c(0, -10)}${c(-2, -16)}<path d="M-14-22l3 3M14-24l-3 3" stroke="#fff" stroke-width="3" stroke-linecap="round" class="twinkle"/></g>`;
}

/** A shop or house sign with words on it. */
export function sign(x, y, w, text, fill = '#fffaf0', size = 22) {
  return `<rect x="${x - w / 2}" y="${y - 20}" width="${w}" height="40" rx="10" fill="${fill}" ${st} stroke-width="3.5"/>
    <text x="${x}" y="${y + size * 0.36}" text-anchor="middle" font-size="${size}" fill="${O}">${text}</text>`;
}

/** Ollie's patchwork balloon envelope, centred on (0,0) with radius r (from game 1). */
export const balloonEnvelope = (r) => `<circle r="${r}" fill="#ff9d4a" ${st} stroke-width="6"/>
  <path d="M0-${r}q-${r * 0.6} ${r} 0 ${r * 2}q${r * 0.6}-${r} 0-${r * 2}z" fill="#ffd54a" ${st}/>
  <path d="M-${r * 0.94}-${r * 0.3}q${r * 0.94} ${r * 0.3} ${r * 1.88} 0M-${r * 0.94} ${r * 0.3}q${r * 0.94} ${r * 0.3} ${r * 1.88} 0" fill="none" stroke="${O}" stroke-width="4"/>
  <path d="M-${r * 0.7}-${r * 0.62}l${r * 0.3} ${r * 0.2}-${r * 0.14} ${r * 0.32}-${r * 0.34}-${r * 0.1}z" fill="#7cc8f2" ${st}/>
  <path d="M${r * 0.42} ${r * 0.34}l${r * 0.26}-${r * 0.1} ${r * 0.04} ${r * 0.34}-${r * 0.3} ${r * 0.08}z" fill="#62b865" ${st}/>`;

/**
 * Biscuit's house, as in game 1: a cottage whose roof has two little cat ears, a heart on the
 * door and a round window. (x,y) is the bottom centre of the wall. Returns the markup; the door
 * centre is (x - w*0.2, y - 42) and the window centre is (x + w*0.27, y - h*0.55).
 */
export function biscuitHouse(x, y, w, h, wall, roof, doorFill = '#e88a5a', windowFill = '#bfe6ff') {
  const ex = w / 2 + 22, top = y - h - 96, eave = y - h + 6;
  const on = (t, side) => [x + side * ex * t, top + (eave - top) * t];        // a point on a roof slope
  const ear = (side) => {
    const [ax, ay] = on(0.18, side), [bx, by] = on(0.5, side), [mx, my] = on(0.32, side);
    const tx = mx + side * 26, ty = my - 52;                                    // ear tip, up and outward
    return `<path d="M${ax} ${ay}L${tx} ${ty}L${bx} ${by}z" fill="${roof}" ${st}/>
      <path d="M${ax + side * 8} ${ay + 6}L${tx - side * 2} ${ty + 16}L${bx - side * 12} ${by - 4}z" fill="#f9b7b0" opacity=".85"/>`;
  };
  const dx = x - w * 0.2, wx = x + w * 0.27, wy = y - h * 0.55;
  return `${ear(-1)}${ear(1)}${house(x, y, w, h, wall, roof)}
    <circle cx="${wx}" cy="${wy}" r="26" fill="${windowFill}" ${st}/><path d="M${wx - 26} ${wy}h52M${wx} ${wy - 26}v52" stroke="${O}" stroke-width="3"/>
    <path d="M${dx - 40} ${y}v-84a40 40 0 0 1 80 0v84z" fill="${doorFill}" ${st} stroke-width="5"/><circle cx="${dx + 26}" cy="${y - 44}" r="5" fill="#ffd54a" stroke="${O}" stroke-width="2"/>
    <path d="M${dx} ${y - 92}c-9-12-24 0-12 12l12 10 12-10c12-12-3-24-12-12z" fill="#fff3d6" stroke="${O}" stroke-width="2.500"/>`;
}

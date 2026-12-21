// Sprout's Seed Shop (Clover the Rabbit, Market Lane) and Biscuit's 12 flower plots.
// A planted seed waits for one tap of the watering can, then grows a stage each time Biscuit
// finishes a puzzle visit anywhere: sprout (watered) -> bud -> bloom. Plants never wilt.
// state.seeds = { daisy: 2, ... } seeds in the bag; state.garden.plots[12] = null | { seed, w }
// where w is the growth tick count when it was watered (null = not watered yet).
// Art is drawn with the base of the stem at (0,0), about 80 units tall when blooming.
const O = '#5a3a22';
const st = `stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const stem = (h = 56, c = '#4f9d52') => `<path d="M0 0V-${h}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 0V-${h}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>
  <path d="M0-14q-18-4-22-18q16-2 22 12zM0-24q18-4 22-18q-16-2-22 12z" fill="#62b865" ${st}/>`;
const petals = (n, r, w, c, cy = -64) => Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${cy - r}" rx="${w}" ry="${r}" fill="${c}" ${st} transform="rotate(${(360 / n) * i} 0 ${cy})"/>`).join('');

export const SEEDS = {
  daisy: { name: 'Daisy', price: 8, line: 'clover_daisy', color: '#fffaf0',
    bloom: `${stem()}${petals(10, 12, 6, '#fffaf0')}<circle cx="0" cy="-64" r="9" fill="#ffd54a" ${st}/>` },
  tulip: { name: 'Tulip', price: 8, line: 'clover_tulip', color: '#e2473b',
    bloom: `${stem()}<path d="M-16-76q-2 24 16 26q18-2 16-26l-8 8-8-12-8 12z" fill="#e2473b" ${st}/>` },
  sunflower: { name: 'Sunflower', price: 10, line: 'clover_sunflower', color: '#ffd54a', effect: 'follow',
    bloom: `${stem(66)}<g class="sunface">${petals(14, 13, 6, '#ffd54a', -76)}<circle cx="0" cy="-76" r="13" fill="#8a5a34" ${st}/></g>` },
  bluebell: { name: 'Bluebell', price: 10, line: 'clover_bluebell', color: '#7fa6ff',
    bloom: `<path d="M0 0V-60q0-16 22-18" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M0 0V-60q0-16 22-18" fill="none" stroke="#4f9d52" stroke-width="3" stroke-linecap="round"/>
      <path d="M0-14q-18-4-22-18q16-2 22 12z" fill="#62b865" ${st}/>
      ${[[-2, -56], [12, -72], [26, -70]].map(([x, y]) => `<path d="M${x - 8} ${y + 16}q0-16 8-16t8 16l-3-3-5 4-5-4z" fill="#7fa6ff" ${st}/>`).join('')}` },
  glowMushroom: { name: 'Glow Mushroom', price: 12, line: 'clover_glowmushroom', color: '#7fe0ff', effect: 'glow',
    bloom: `<circle cx="0" cy="-34" r="36" fill="url(#glowGold)" class="pulse" style="transform-origin:0px -34px"/><rect x="-7" y="-30" width="14" height="30" rx="5" fill="#fffaf0" ${st}/>
      <path d="M-28-26q0-34 28-34t28 34z" fill="#7fe0ff" ${st}/><circle cx="-10" cy="-42" r="4" fill="#fff"/><circle cx="8" cy="-36" r="3" fill="#fff"/>` },
  bubbleBloom: { name: 'Bubble Bloom', price: 15, line: 'clover_bubblebloom', color: '#ff9ec4', effect: 'bubbles',
    bloom: `${stem()}${petals(6, 13, 10, '#ff9ec4')}<circle cx="0" cy="-64" r="8" fill="#fffaf0" ${st}/>
      <g class="bob">${[[16, -96, 6], [26, -112, 4], [8, -118, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d6f1ff" stroke="#7fb8dd" stroke-width="2"/>`).join('')}</g>` },
  lanternFlower: { name: 'Lantern Flower', price: 15, line: 'clover_lanternflower', color: '#ffa04a', effect: 'lantern',
    bloom: `<path d="M0 0V-58q0-12 10-14" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M0 0V-58q0-12 10-14" fill="none" stroke="#4f9d52" stroke-width="3"/>
      <path d="M0-14q-18-4-22-18q16-2 22 12z" fill="#62b865" ${st}/>
      <circle class="lantern-glow" cx="10" cy="-56" r="26" fill="url(#glowGold)" opacity="0"/>
      <path d="M10-72q-16 2-16 18t16 18q16-2 16-18t-16-18z" fill="#ffa04a" ${st}/><path d="M10-72v36M-2-66q12 4 24 0M-2-44q12-4 24 0" stroke="#d9772a" stroke-width="2" fill="none"/>` },
  musicBellflower: { name: 'Music Bellflower', price: 20, line: 'clover_musicbellflower', color: '#b48ce8', effect: 'chime',
    bloom: `${stem()}<path d="M-16-50q0-30 16-30t16 30l-5-4-5 5-6-5-6 5-5-5z" fill="#b48ce8" ${st}/><circle cx="0" cy="-48" r="4" fill="#ffd54a" ${st}/>
      <path d="M22-86v-16l10-3v14" fill="none" stroke="${O}" stroke-width="2.500"/><circle cx="19" cy="-86" r="4" fill="${O}"/><circle cx="29" cy="-91" r="4" fill="${O}"/>` },
  rainbowRose: { name: 'Rainbow Rose', price: 20, line: 'clover_rainbowrose', color: '#ff7eb6', effect: 'rainbow',
    bloom: `${stem()}<g class="rainbow"><circle cx="0" cy="-66" r="17" fill="#ff7eb6" ${st}/><path d="M-10-66q0-10 10-10t10 8q-2 8-10 8t-6-6q2-4 6-2" fill="none" stroke="#c94a86" stroke-width="2.500"/>
      <path d="M-17-62q-4 10 8 12M17-62q4 10-8 12" fill="none" stroke="#c94a86" stroke-width="2.500"/></g>` },
  starLily: { name: 'Star Lily', price: 25, line: 'clover_starlily', color: '#fff3a0', effect: 'sparkle',
    bloom: `${stem()}<path d="M0-90l7 17 19 2-14 12 4 19-16-10-16 10 4-19-14-12 19-2z" fill="#fff3a0" ${st}/><circle cx="0" cy="-66" r="5" fill="#ffd54a"/>
      <g class="twinkle">${[[-24, -92], [22, -98], [26, -60]].map(([x, y]) => `<path d="M${x} ${y - 6}l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#fff"/>`).join('')}</g>` },
};
export const SEED_IDS = Object.keys(SEEDS);

/** Art for the plant at each stage: 0 planted (waiting for water), 1 sprout, 2 bud, 3 bloom. */
export function plantArt(seed, stage) {
  const s = SEEDS[seed];
  if (stage === 0) return `<path d="M-20 2q20-18 40 0z" fill="#8a5a34" ${st}/><ellipse cx="-5" cy="-4" rx="3" ry="2" fill="#f1dfb8"/><ellipse cx="6" cy="-5" rx="3" ry="2" fill="#f1dfb8"/>`;
  if (stage === 1) return `<path d="M0 0v-18" stroke="#4f9d52" stroke-width="4" stroke-linecap="round"/><path d="M0-14q-14-2-16-14q12 0 16 10zM0-16q14-2 16-14q-12 0-16 10z" fill="#62b865" ${st}/>`;
  if (stage === 2) return `${stem(44)}<path d="M-8-44q0-18 8-20q8 2 8 20q-8 6-16 0z" fill="${s.color}" ${st}/>`;
  return s.bloom;
}
/** A seed packet (for the shop and the seed tray), drawn in a 100 x 100 box. */
export const packetArt = (seed) => `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M20 12h60v80H20z" fill="#fffaf0"/><path d="M20 12h60v14H20z" fill="${SEEDS[seed].color}"/>
  <path d="M20 26l8-6 8 6 8-6 8 6 8-6 8 6 8-6 6 4" fill="none" stroke-width="2"/></g>
  <g transform="translate(50,84) scale(.62)">${SEEDS[seed].bloom}</g>`;

/** The garden state, created on first use. */
export function gardenState(state) {
  if (!state.seeds) state.seeds = {};
  if (!state.garden.plots) state.garden.plots = Array(12).fill(null);
  return state.garden;
}
export const plantStage = (state, p) => (!p ? -1 : p.w === null || p.w === undefined ? 0 : Math.min(3, 1 + state.garden.ticks - p.w));
export const bloomCount = (state) => (gardenState(state).plots || []).filter((p) => plantStage(state, p) === 3).length;
export const seedCount = (state) => { gardenState(state); return Object.values(state.seeds).reduce((a, b) => a + b, 0); };
export const plantCount = (state) => gardenState(state).plots.filter(Boolean).length;

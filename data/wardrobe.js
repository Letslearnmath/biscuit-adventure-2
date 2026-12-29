// Biscuit's wardrobe: everything she can wear, in six slots (design doc: Customization).
// Every item is SVG drawn in Biscuit's own coordinates (feet at 0,0, facing the viewer), split
// into the layers of her puppet so it moves with her:
//   back  behind her body (backpacks, capes, wings, the air tank)
//   body  over her tummy, under her arms (shirts, the mermaid tail)
//   feet  over her feet (boots, flippers, sneakers)
//   neck  over her arms, under her head (scarves, necklaces, bow tie, cape clasp)
//   face  on her face (goggles, glasses, the scuba mask)
//   head  on top of her head, tilted like her explorer hat (hats, clips, crowns)
// Each art function gets a paint p = { f, m, d }: the main colour, a slightly darker one and a
// dark trim. A dye (Inky's Dye Shop) only changes the paint, so every dyeable item is just
// drawn with p instead of fixed colours. Undyed items use their `base` colour.
//   shop: 'shelby' (shells, Mermaid Palace), 'hattie' (coins, Zoo Gift Shop), 'clem' (the scuba
//   set from Dockside Sea Supply), 'zorp' (crystals, Zorp's Cosmic Closet on the Moon), or null
//   (starting hat, game-1 bonus, the bubble helmet from Professor Quill on launch day).
// Special motion classes (css/style.css): w-flutter, w-sway, w-flap, w-wobble (antennae),
// zib-antenna; .twinkle and .flow make star glasses sparkle and the planet's ring spin. Moon Boots
// change Biscuit's walk (engine/scenes.js) and the Jetpack makes her hover (engine/wardrobe.js).
const O = '#5a3a22';
const st = (w = 4) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const star5 = (cx, cy, R, r) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}z`;
};
const heart = (cx, cy, s) => `M${cx} ${cy + 9 * s}c${-14 * s}${-9 * s} ${-16 * s}${-20 * s} ${-9 * s}${-23 * s}c${4 * s}${-2 * s} ${8 * s} 0 ${9 * s} ${3 * s}c${1 * s}${-3 * s} ${5 * s}${-5 * s} ${9 * s}${-3 * s}c${7 * s} ${3 * s} ${5 * s} ${14 * s}${-9 * s} ${23 * s}z`;
const daisy = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-9" rx="5.500" ry="8" transform="rotate(${a})" fill="#fffaf0" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}<circle r="5.500" fill="#ffd54a" stroke="${O}" stroke-width="2.5"/></g>`;
const flower = (x, y, c) => `<g transform="translate(${x},${y})">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-6" r="5" transform="rotate(${a})" fill="${c}" ${st(2)}/>`).join('')}<circle r="3.500" fill="#ffd54a" ${st(1.5)}/></g>`;
/** Two shoes/boots: `one(x)` draws the one whose centre is x (left foot -17, right foot 17). */
const pair = (one) => one(-17) + one(17);
/** The shirt shape: covers her tummy from under her scarf to her hips. */
const SHIRT = 'M-35-18q-7-34 4-50q31 10 62 0q11 16 4 50q-35 10-70 0z';

export const SLOTS = ['head', 'face', 'neck', 'body', 'back', 'feet'];

export const WEAR = {
  // ---------------- Head ----------------
  explorerHat: {
    name: 'Explorer Hat', slot: 'head', shop: null, dye: true, base: '#62b865', box: [0, -172, 140],
    art: { head: (p) => `
      <ellipse cx="0" cy="-143" rx="66" ry="14" fill="${p.m}" ${st()}/>
      <path d="M-40-146q-2-48 40-48q42 0 40 48z" fill="${p.f}" ${st()}/>
      <path d="M-40-150q40 9 80 0" fill="none" stroke="${p.d}" stroke-width="9"/>
      <circle cx="0" cy="-194" r="5" fill="${p.d}"/>
      <g class="p-daisy">${daisy(6, -174, 1.25)}</g>` },
  },
  lanternHat: {
    name: 'Festival Lantern Hat', slot: 'head', shop: null, dye: false, box: [0, -178, 130],
    art: { head: () => `
      <ellipse cx="0" cy="-146" rx="48" ry="11" fill="#ffd54a" ${st()}/>
      <path d="M-36-148q-14-28 0-56h72q14 28 0 56z" fill="#e2473b" ${st()}/>
      <path d="M-14-148q-6-28 0-56M14-148q6-28 0-56M-40-176h80" fill="none" stroke="#b8322a" stroke-width="3"/>
      <ellipse cx="-12" cy="-182" rx="7" ry="12" fill="#ff9e7a" opacity=".6"/>
      <rect x="-30" y="-212" width="60" height="10" rx="4" fill="#ffd54a" ${st(3)}/>
      <path d="M0-212v-10" stroke="${O}" stroke-width="4"/><circle cx="0" cy="-226" r="5" fill="#ffd54a" ${st(3)}/>` },
  },
  starfishClip: {
    name: 'Starfish Hair Clip', slot: 'head', shop: 'shelby', price: 10, dye: true, base: '#f4778f', box: [-4, -160, 50],
    art: { head: (p) => `<g transform="rotate(14 -4 -160)"><path d="${star5(-4, -160, 19, 8.500)}" fill="${p.f}" ${st(3.5)}/>
      ${[[-4, -166], [-10, -158], [2, -158], [-4, -154]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.800" fill="${p.d}"/>`).join('')}</g>` },
  },
  sailorHat: {
    name: 'Sailor Hat', slot: 'head', shop: 'shelby', price: 15, dye: true, base: '#fffaf0', box: [0, -168, 112],
    art: { head: (p) => `
      <path d="M-40-146q-6-40 40-42q46 2 40 42z" fill="${p.f}" ${st()}/>
      <path d="M-40-162q40 10 80 0" fill="none" stroke="#2f4f8f" stroke-width="7"/>
      <path d="M-54-152q54 14 108 0l2 16q-56 16-112 0z" fill="${p.f}" ${st()}/>
      <path d="M-50-146q50 12 100 0" fill="none" stroke="${p.d}" stroke-width="2.500" opacity=".5"/>` },
  },
  coralCrown: {
    name: 'Coral Crown', slot: 'head', shop: 'shelby', price: 35, dye: false, box: [0, -172, 110],
    art: { head: () => {
      const tips = [[-34, -176], [-17, -188], [0, -196], [17, -188], [34, -176]];
      return `<path d="M-44-140l-2-30 14 14 12-28 12 24 8-32 8 32 12-24 12 28 14-14-2 30q-44 14-88 0z" fill="#f27a8a" ${st()}/>
        <path d="M-40-150q40 12 80 0" fill="none" stroke="#d9536a" stroke-width="4"/>
        ${[[-26, -160], [-8, -168], [10, -166], [28, -160], [0, -178]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.600" fill="#ffd0d8"/>`).join('')}
        ${tips.map(([x, y]) => `<circle cx="${x}" cy="${y + 4}" r="6" fill="#fffaf0" ${st(2.5)}/>`).join('')}`;
    } },
  },
  beanie: {
    name: 'Cozy Beanie', slot: 'head', shop: 'hattie', price: 15, dye: true, base: '#4a90d9', box: [0, -170, 116],
    art: { head: (p) => `
      <path d="M-48-142q-6-58 48-58t48 58z" fill="${p.f}" ${st()}/>
      <path d="M-24-196q-6 24-6 50M0-200v54M24-196q6 24 6 50" fill="none" stroke="${p.m}" stroke-width="4"/>
      <rect x="-52" y="-152" width="104" height="20" rx="10" fill="${p.m}" ${st()}/>
      ${[-38, -24, -10, 4, 18, 32].map((x) => `<path d="M${x + 3}-148v12" stroke="${p.d}" stroke-width="2.500" stroke-linecap="round" opacity=".6"/>`).join('')}
      <circle cx="0" cy="-204" r="14" fill="#fffaf0" ${st()}/>` },
  },
  flowerCrown: {
    name: 'Flower Crown', slot: 'head', shop: 'hattie', price: 20, dye: false, box: [0, -152, 100],
    art: { head: () => `
      <path d="M-50-146q50 16 100 0" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M-50-146q50 16 100 0" fill="none" stroke="#62b865" stroke-width="5" stroke-linecap="round"/>
      ${[[-44, -146], [-24, -140], [-4, -138], [16, -139], [36, -143]].map(([x, y], i) => `<ellipse cx="${x + 10}" cy="${y + 2}" rx="7" ry="4" transform="rotate(20 ${x + 10} ${y + 2})" fill="#8fd16f" ${st(2)}/>${flower(x, y - 4, ['#f49ac1', '#fffaf0', '#9b6bd1', '#f49ac1', '#ffd54a'][i])}`).join('')}` },
  },

  // ---------------- Face ----------------
  snorkelGoggles: {
    name: 'Snorkel Goggles', slot: 'face', shop: 'shelby', price: 15, dye: true, base: '#3fb3a8', box: [8, -128, 112],
    art: { face: (p) => `
      <path d="M-52-120h104" stroke="#3a3f4b" stroke-width="7"/>
      <path d="M-8-118h16" stroke="${O}" stroke-width="8"/><path d="M-8-118h16" stroke="${p.f}" stroke-width="4"/>
      ${[-21, 21].map((x) => `<circle cx="${x}" cy="-117" r="16" fill="#bfe6ff" fill-opacity=".45" stroke="${O}" stroke-width="10"/><circle cx="${x}" cy="-117" r="16" fill="none" stroke="${p.f}" stroke-width="6"/><path d="M${x - 9}-123q3-5 8-6" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`).join('')}
      <path d="M26-92q30 2 30-24v-70" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/>
      <path d="M26-92q30 2 30-24v-70" fill="none" stroke="${p.f}" stroke-width="7" stroke-linecap="round"/>
      <rect x="49" y="-198" width="14" height="12" rx="4" fill="${p.d}" ${st(2.5)}/>` },
  },
  scubaMask: {
    name: 'Scuba Mask', slot: 'face', shop: 'clem', dye: false, box: [0, -112, 100],
    art: { face: () => `
      <path d="M-52-120h104" stroke="#3a3f4b" stroke-width="8"/>
      <path d="M-40-136h80q8 0 8 10v18q0 16-16 16H22l-22-14-22 14h-10q-16 0-16-16v-18q0-10 8-10z" fill="#ffd54a" ${st()}/>
      <path d="M-34-130h68q4 0 4 5v14q0 11-11 11H20l-20-12-20 12h-7q-11 0-11-11v-14q0-5 4-5z" fill="#bfe6ff" fill-opacity=".5" stroke="none"/>
      <path d="M-28-124l10-3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` },
  },
  heartGlasses: {
    name: 'Heart Sunglasses', slot: 'face', shop: 'hattie', price: 12, dye: true, base: '#f49ac1', box: [0, -118, 96],
    art: { face: (p) => `
      <path d="M-50-122l14 2M50-122l-14 2" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
      <path d="M-8-122q8-6 16 0" fill="none" stroke="${O}" stroke-width="4"/>
      ${[-22, 22].map((x) => `<path d="${heart(x, -116, 1.15)}" fill="${p.f}" ${st(3.5)}/><path d="M${x - 9}-125q2-4 6-4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>`).join('')}` },
  },
  roundGlasses: {
    name: 'Round Glasses', slot: 'face', shop: 'hattie', price: 10, dye: true, base: '#8a5a34', box: [0, -118, 96],
    art: { face: (p) => `
      <path d="M-50-122l16 3M50-122l-16 3M-7-119q7-5 14 0" fill="none" stroke="${p.d}" stroke-width="4" stroke-linecap="round"/>
      ${[-21, 21].map((x) => `<circle cx="${x}" cy="-117" r="14" fill="#fff" fill-opacity=".18" stroke="${O}" stroke-width="7"/><circle cx="${x}" cy="-117" r="14" fill="none" stroke="${p.f}" stroke-width="3.500"/>`).join('')}` },
  },

  // ---------------- Neck ----------------
  seaweedScarf: {
    name: 'Seaweed Scarf', slot: 'neck', shop: 'shelby', price: 12, dye: true, base: '#4f9d52', box: [4, -50, 84],
    art: { neck: (p) => `
      <path d="M-37-72q37 14 74 0l3 15q-40 16-80 0z" fill="${p.f}" ${st()}/>
      <path d="M-26-64q6 3 12 4M2-60q8 0 14-2" stroke="${p.d}" stroke-width="2.500" stroke-linecap="round" opacity=".6"/>
      <g class="w-flutter" style="transform-origin:16px -60px"><path d="M10-60q-6 12 2 22q-6 10 0 22l14-2q-6-10 0-20q-8-10-2-22z" fill="${p.m}" ${st(3.5)}/></g>` },
  },
  pearlNecklace: {
    name: 'Pearl Necklace', slot: 'neck', shop: 'shelby', price: 20, dye: false, box: [0, -58, 72],
    art: { neck: () => {
      const pts = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([-28 + 56 * t, -68 + 4 * 16 * t * (1 - t)]); }
      return `<path d="M-30-69q30 34 60 0" fill="none" stroke="${O}" stroke-width="2"/>${pts.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 5 ? 7 : 4.800}" fill="#fffaf0" ${st(2)}/>`).join('')}
        <circle cx="-2" cy="-54" r="2" fill="#fff"/>`;
    } },
  },
  bowTie: {
    name: 'Bow Tie', slot: 'neck', shop: 'hattie', price: 10, dye: true, base: '#e2473b', box: [0, -62, 60],
    art: { neck: (p) => `
      <path d="M0-63l-22-12v26zM0-63l22-12v26z" fill="${p.f}" ${st(3.5)}/>
      <path d="M-16-70v14M16-70v14" stroke="${p.d}" stroke-width="2.500" opacity=".5"/>
      <rect x="-7" y="-70" width="14" height="14" rx="4" fill="${p.m}" ${st(3)}/>` },
  },

  // ---------------- Body ----------------
  sailorShirt: {
    name: 'Striped Sailor Shirt', slot: 'body', shop: 'shelby', price: 25, dye: true, base: '#2f6fb8', box: [0, -44, 88],
    art: { body: (p) => `
      <path d="${SHIRT}" fill="#fffaf0" ${st()}/>
      ${[-26, -36, -46].map((y) => `<path d="M-34 ${y}q34 8 68 0" fill="none" stroke="${p.f}" stroke-width="6"/>`).join('')}
      <path d="M-30-66l30 22 30-22q-30 10-60 0z" fill="${p.f}" ${st(3)}/>
      <path d="M-8-52l8 12 8-12z" fill="#e2473b" ${st(2.5)}/>` },
  },
  mermaidTail: {
    name: 'Mermaid Tail Costume', slot: 'body', shop: 'shelby', price: 40, dye: true, base: '#3fb3a8', box: [0, -24, 110], hides: ['feet'],
    art: { body: (p) => `
      <path d="M-38-44q38 12 76 0q4 30-4 44h-68q-8-14-4-44z" fill="${p.f}" ${st()}/>
      ${[[-22, -26], [0, -24], [22, -26], [-12, -12], [12, -12], [-26, -10], [26, -10]].map(([x, y]) => `<path d="M${x - 8} ${y}q8 8 16 0" fill="none" stroke="${p.d}" stroke-width="2.500" opacity=".55"/>`).join('')}
      <path d="M-40-44q40 12 80 0" fill="none" stroke="#ffd54a" stroke-width="6"/>
      <g class="w-flutter" style="transform-origin:0px 0px;animation-duration:1.6s"><path d="M0 0q16-12 46-4q-14 8-12 18q-18-12-34-12q-16 0-34 12q2-10-12-18q30-8 46 4z" fill="${p.m}" ${st(3.5)}/></g>` },
  },
  pawTee: {
    name: 'Paw Print T-Shirt', slot: 'body', shop: 'hattie', price: 20, dye: true, base: '#4a90d9', box: [0, -44, 88],
    art: { body: (p) => `
      <path d="${SHIRT}" fill="${p.f}" ${st()}/>
      <path d="M-20-66q20 10 40 0" fill="none" stroke="${p.d}" stroke-width="3" opacity=".6"/>
      <ellipse cx="0" cy="-32" rx="9" ry="7" fill="#fffaf0"/>
      ${[[-10, -44], [-3, -48], [5, -48], [12, -44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500" fill="#fffaf0"/>`).join('')}` },
  },

  // ---------------- Back ----------------
  shellBackpack: {
    name: 'Seashell Backpack', slot: 'back', shop: 'shelby', price: 25, dye: true, base: '#f6b58a', box: [0, -60, 130],
    art: {
      back: (p) => `<path d="M-56-34q-8-56 56-64q64 8 56 64q-56 16-112 0z" fill="${p.f}" ${st()}/>
        ${[-40, -20, 0, 20, 40].map((x) => `<path d="M${x * 0.2}-94L${x * 1.1}-30" stroke="${p.d}" stroke-width="3" opacity=".5"/>`).join('')}`,
      body: (p) => `${[-1, 1].map((s) => `<path d="M${s * 22}-70q${s * 6} 26 ${s * 2} 46" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M${s * 22}-70q${s * 6} 26 ${s * 2} 46" fill="none" stroke="${p.m}" stroke-width="5" stroke-linecap="round"/>`).join('')}`,
    },
  },
  airTank: {
    name: 'Air Tank', slot: 'back', shop: 'clem', dye: false, box: [30, -66, 120],
    art: {
      back: () => `<rect x="18" y="-110" width="38" height="92" rx="18" fill="#e2473b" ${st()}/><path d="M18-72h38" stroke="#fffaf0" stroke-width="7"/>
        <rect x="29" y="-124" width="16" height="16" rx="3" fill="#9aa1ad" ${st(3)}/>`,
      body: () => `${[-1, 1].map((s) => `<path d="M${s * 22}-70q${s * 6} 26 ${s * 2} 46" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M${s * 22}-70q${s * 6} 26 ${s * 2} 46" fill="none" stroke="#3a3f4b" stroke-width="4" stroke-linecap="round"/>`).join('')}`,
    },
  },
  superCape: {
    name: 'Super Cape', slot: 'back', shop: 'hattie', price: 25, dye: true, base: '#e2473b', box: [0, -40, 140],
    art: {
      back: (p) => `<g class="w-sway" style="transform-origin:0px -72px"><path d="M-30-74q-34 40-52 72q52 14 104 0q-18-32-52-72z" fill="${p.f}" ${st()}/>
        <path d="M-60-12q30 8 60 6" fill="none" stroke="${p.d}" stroke-width="3" opacity=".45"/></g>`,
      neck: (p) => `<path d="M-30-70q30 10 60 0" fill="none" stroke="${p.m}" stroke-width="6"/>${[-18, 18].map((x) => `<circle cx="${x}" cy="-64" r="6" fill="#ffd54a" ${st(2.5)}/>`).join('')}`,
    },
  },
  butterflyWings: {
    name: 'Butterfly Wings', slot: 'back', shop: 'hattie', price: 30, dye: true, base: '#9b6bd1', box: [0, -60, 150],
    art: { back: (p) => [-1, 1].map((s) => `<g class="w-flap" style="transform-origin:${s * 6}px -58px">
        <ellipse cx="${s * 50}" cy="-80" rx="32" ry="24" transform="rotate(${s * -28} ${s * 50} -80)" fill="${p.f}" ${st()}/>
        <ellipse cx="${s * 44}" cy="-40" rx="20" ry="16" transform="rotate(${s * 24} ${s * 44} -40)" fill="${p.m}" ${st()}/>
        <circle cx="${s * 56}" cy="-84" r="7" fill="#fffaf0" opacity=".85"/><circle cx="${s * 46}" cy="-40" r="4.500" fill="#fffaf0" opacity=".85"/></g>`).join('') },
  },

  // ---------------- Feet ----------------
  rainBoots: {
    name: 'Rain Boots', slot: 'feet', shop: 'shelby', price: 18, dye: true, base: '#ffd54a', box: [0, -14, 76],
    art: { feet: (p) => pair((x) => `<path d="M${x - 13}-26h26v12q6 2 6 9v7h-38v-7q0-7 6-9z" fill="${p.f}" ${st(3.5)}/>
        <rect x="${x - 15}" y="-30" width="30" height="8" rx="4" fill="${p.m}" ${st(3)}/><path d="M${x - 19}-3h38" stroke="${p.d}" stroke-width="4"/>`) },
  },
  flippers: {
    name: 'Flippers', slot: 'feet', shop: 'clem', dye: false, box: [0, -4, 120],
    art: { feet: () => pair((x) => `<path d="M${x - 12}-18h24l${x > 0 ? 18 : 10} 22q-2 6-8 6h-${x > 0 ? 46 : 38}q-6 0-8-6z" transform="${x < 0 ? `translate(${2 * x},0) scale(-1,1)` : ''}" fill="#3fb3a8" ${st(3.5)}/>
        <path d="M${x - 6}-14v12M${x + 6}-14v12" stroke="#2a8a80" stroke-width="3"/>`) },
  },
  sneakers: {
    name: 'Sneakers', slot: 'feet', shop: 'hattie', price: 18, dye: true, base: '#e2473b', box: [0, -10, 80],
    art: { feet: (p) => pair((x) => `<path d="M${x - 17}-6q0-14 14-16h8q14 2 14 16z" fill="${p.f}" ${st(3.5)}/>
        <rect x="${x - 19}" y="-7" width="38" height="8" rx="4" fill="#fffaf0" ${st(3)}/><path d="M${x - 5}-18l6 4M${x - 2}-14l6 4" stroke="#fffaf0" stroke-width="2.500" stroke-linecap="round"/>`) },
  },

  // ---------------- Zorp's Cosmic Closet (crystals) and the launch-day helmet ----------------
  antennaHeadband: {
    name: 'Antenna Headband', slot: 'head', shop: 'zorp', price: 15, dye: true, base: '#9b6bd1', box: [0, -180, 110],
    art: { head: (p) => `
      <path d="M-50-142q-2-44 50-46q52 2 50 46" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/>
      <path d="M-50-142q-2-44 50-46q52 2 50 46" fill="none" stroke="${p.f}" stroke-width="7" stroke-linecap="round"/>
      ${[-1, 1].map((k) => `<g class="w-wobble" style="transform-origin:${k * 18}px -184px;animation-delay:-${k > 0 ? 0.4 : 0}s">
        <path d="M${k * 18}-184q${k * 4}-22 ${k * 16}-34" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${k * 36}" cy="-222" r="9" fill="${p.m}" ${st(3)}/><circle cx="${k * 33}" cy="-225" r="3" fill="#fff" opacity=".7"/></g>`).join('')}` },
  },
  planetHat: {
    name: 'Ringed Planet Hat', slot: 'head', shop: 'zorp', price: 30, dye: true, base: '#f28c28', box: [0, -184, 130],
    art: { head: (p) => `
      <path d="M-58-176a58 14 0 0 1 116 0" fill="none" stroke="${O}" stroke-width="12"/><path d="M-58-176a58 14 0 0 1 116 0" fill="none" stroke="#ffe27a" stroke-width="6"/>
      <circle cx="0" cy="-182" r="36" fill="${p.f}" ${st()}/>
      <path d="M-30-196q30 10 60 0M-34-176q34 10 68 0" fill="none" stroke="${p.d}" stroke-width="4" opacity=".45"/>
      <ellipse cx="-12" cy="-198" rx="10" ry="6" fill="#fff" opacity=".35"/>
      <path d="M-58-176a58 14 0 0 0 116 0" fill="none" stroke="${O}" stroke-width="12"/><path d="M-58-176a58 14 0 0 0 116 0" fill="none" stroke="#ffe27a" stroke-width="6"/>
      <path d="M-58-176a58 14 0 0 0 116 0" fill="none" stroke="#fffaf0" stroke-width="3" stroke-dasharray="6 18" class="flow" style="animation-duration:1.4s"/>
      <path d="M-40-146q40 12 80 0" fill="none" stroke="${p.d}" stroke-width="6"/>` },
  },
  bubbleHelmet: {
    name: 'Bubble Space Helmet', slot: 'head', shop: null, dye: false, box: [0, -120, 190],
    art: { head: () => `
      <circle cx="0" cy="-116" r="86" fill="#dff3ff" fill-opacity=".18" stroke="${O}" stroke-width="6"/>
      <circle cx="0" cy="-116" r="86" fill="none" stroke="#bfe6ff" stroke-width="2.500"/>
      <path d="M-58-166q20-30 54-34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>
      <circle cx="58" cy="-82" r="6" fill="#fff" opacity=".7"/>
      <path d="M-54-60q54 22 108 0l3 13q-57 25-114 0z" fill="#cfd4dc" ${st()}/><path d="M-44-50q44 15 88 0" fill="none" stroke="#9aa1ad" stroke-width="3"/>` },
    upright: true,
  },
  starGlasses: {
    name: 'Star Glasses', slot: 'face', shop: 'zorp', price: 15, dye: true, base: '#ffd54a', box: [0, -118, 108],
    art: { face: (p) => `
      <path d="M-8-118h16" stroke="${O}" stroke-width="8"/><path d="M-8-118h16" stroke="${p.f}" stroke-width="4"/>
      ${[-23, 23].map((x) => `<path d="${star5(x, -118, 25, 13)}" fill="#bfe6ff" fill-opacity=".45" stroke="${O}" stroke-width="10"/>
        <path d="${star5(x, -118, 25, 13)}" fill="none" stroke="${p.f}" stroke-width="5"/>
        <path d="M${x + 4}-128l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff" class="twinkle" style="animation-duration:1.${x > 0 ? 3 : 7}s"/>`).join('')}
      <path d="M-46-120h-8M46-120h8" stroke="${p.d}" stroke-width="5" stroke-linecap="round"/>` },
  },
  spaceSuit: {
    name: 'Silver Space Suit', slot: 'body', shop: 'zorp', price: 40, dye: true, base: '#e3e7ee', box: [0, -44, 92],
    art: {
      body: (p) => `
        <path d="${SHIRT}" fill="${p.f}" ${st()}/>
        <path d="M-34-26q34 10 68 0" fill="none" stroke="${p.d}" stroke-width="7"/>
        <rect x="-16" y="-58" width="32" height="22" rx="5" fill="#3a3f6b" ${st(3)}/>
        <circle cx="-8" cy="-47" r="4" fill="#e2473b"/><circle cx="2" cy="-47" r="4" fill="#ffd54a"/><circle cx="10" cy="-51" r="2.500" fill="#62b865"/><circle cx="10" cy="-43" r="2.500" fill="#4a90d9"/>
        <path d="M-22-66q-2 24 2 40M22-66q2 24-2 40" fill="none" stroke="${p.m}" stroke-width="3" opacity=".7"/>`,
      neck: (p) => `<path d="M-30-72q30 14 60 0" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M-30-72q30 14 60 0" fill="none" stroke="${p.m}" stroke-width="6" stroke-linecap="round"/>`,
    },
  },
  zibbyCostume: {
    name: 'Zibby Costume', slot: 'body', shop: 'zorp', price: 50, dye: false, box: [0, -110, 200],
    art: {
      body: () => `
        <path d="M-36-16q-9-60 36-64q45 4 36 64q-36 12-72 0z" fill="#c9b3f5" ${st()}/>
        <ellipse cx="0" cy="-38" rx="20" ry="24" fill="#e3d8fb"/>
        <ellipse cx="-14" cy="-60" rx="8" ry="5" fill="#fff" opacity=".45"/>`,
      head: () => `<g class="zib-antenna" style="transform-origin:0px -150px">
        <path d="M-44-142q-4-46 44-48q48 2 44 48" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M-44-142q-4-46 44-48q48 2 44 48" fill="none" stroke="#a48ae6" stroke-width="5" stroke-linecap="round"/>
        <path d="M0-190q-6-22 8-36" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="9" cy="-232" r="10" fill="#ffe27a" ${st(3.5)}/></g>`,
    },
  },
  cometCape: {
    name: 'Comet Cape', slot: 'back', shop: 'zorp', price: 35, dye: true, base: '#3a3f86', box: [0, -40, 140],
    art: {
      back: (p) => `<g class="w-sway" style="transform-origin:0px -72px"><path d="M-30-74q-34 40-52 72q52 14 104 0q-18-32-52-72z" fill="${p.f}" ${st()}/>
        ${[[-40, -16, 6], [-12, -30, 5], [22, -18, 6], [8, -52, 4], [-22, -50, 3.500], [44, -10, 4]].map(([x, y, r], i) => `<path d="${star5(x, y, r, r * 0.45)}" fill="#ffe27a" class="twinkle" style="animation-duration:${1 + (i % 3) * 0.4}s"/>`).join('')}
        ${[[-62, 6], [-30, 14], [10, 16], [50, 8]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + (i % 2)}" fill="#fff3a0" class="twinkle" style="animation-duration:${0.8 + i * 0.3}s"/>`).join('')}</g>`,
      neck: (p) => `<path d="M-30-70q30 10 60 0" fill="none" stroke="${p.m}" stroke-width="6"/><path d="${star5(0, -64, 9, 4)}" fill="#ffe27a" ${st(2.5)}/>`,
    },
  },
  jetpack: {
    name: 'Jetpack', slot: 'back', shop: 'zorp', price: 45, dye: true, base: '#e2473b', box: [0, -60, 150],
    art: {
      back: (p) => `${[-1, 1].map((k) => `
        <g class="puff" style="transform-origin:${k * 30}px 2px;animation-duration:1.6s;animation-delay:-${k > 0 ? 0.8 : 0}s"><circle cx="${k * 30}" cy="6" r="9" fill="#fff" opacity=".8"/></g>
        <path d="M${k * 30 - 8}-24l8 22 8-22z" fill="#ffb347" ${st(3)}/>
        <rect x="${k * 30 - 17}" y="-108" width="34" height="86" rx="16" fill="${p.f}" ${st()}/>
        <path d="M${k * 30 - 17}-84h34" stroke="${p.d}" stroke-width="5"/>
        <rect x="${k * 30 - 9}" y="-30" width="18" height="10" rx="3" fill="#9aa1ad" ${st(3)}/>`).join('')}
        <rect x="-14" y="-96" width="28" height="56" rx="6" fill="#cfd4dc" ${st(3.5)}/>`,
      body: () => `${[-1, 1].map((s) => `<path d="M${s * 22}-70q${s * 6} 26 ${s * 2} 46" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M${s * 22}-70q${s * 6} 26 ${s * 2} 46" fill="none" stroke="#3a3f4b" stroke-width="4" stroke-linecap="round"/>`).join('')}`,
    },
  },
  moonBoots: {
    name: 'Moon Boots', slot: 'feet', shop: 'zorp', price: 25, dye: true, base: '#cfd4dc', box: [0, -14, 90],
    art: { feet: (p) => pair((x) => `<path d="M${x - 15}-30h30v18q4 2 4 8v6h-38v-6q0-6 4-8z" fill="${p.f}" ${st(3.5)}/>
        <path d="M${x - 15}-20h30" stroke="${p.m}" stroke-width="4"/>
        <rect x="${x - 21}" y="-4" width="42" height="10" rx="5" fill="#7fc8ff" ${st(3)}/>
        <path d="M${x - 12}-34h24" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M${x - 12}-34h24" stroke="#ffe27a" stroke-width="3" stroke-linecap="round"/>`) },
  },
};

/** Inky's ink pots: solid colours (8 shells), then patterns (15) and rainbow (25). */
export const INKS = {
  red: '#e2473b', orange: '#f28c28', yellow: '#ffd54a', green: '#62b865', blue: '#4a90d9',
  purple: '#9b6bd1', pink: '#f49ac1', brown: '#8a5a34', black: '#3a3240', white: '#fffaf0',
};
export const DYE_PRICE = { solid: 8, stripes: 15, dots: 15, rainbow: 25 };
/** Zorp's finishes (crystals): a soft Glow or a Twinkle sparkle on top of any dyeable item's colour. */
export const FINISH_PRICE = { glow: 20, twinkle: 25 };
export const RAINBOW = ['#e2473b', '#f28c28', '#ffd54a', '#62b865', '#4a90d9', '#9b6bd1'];

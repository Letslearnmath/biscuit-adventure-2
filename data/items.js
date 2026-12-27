// Items Biscuit can carry in Rolly. Art is drawn in a 100 x 100 box. `line` is spoken on tap.
// pocket: true items ride in Rolly's side pocket and never take a slot (Snow Globe, Magic Wand).
const O = '#5a3a22';

export const ITEMS = {
  shinyButton: {
    name: 'Shiny Button',
    line: 'item_shinybutton',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round">
      <circle cx="50" cy="50" r="32" fill="#f6c94a"/><circle cx="50" cy="50" r="22" fill="#ffe27a" stroke-width="2.5"/>
      <circle cx="42" cy="44" r="4.500" fill="${O}" stroke="none"/><circle cx="58" cy="44" r="4.500" fill="${O}" stroke="none"/>
      <circle cx="42" cy="58" r="4.500" fill="${O}" stroke="none"/><circle cx="58" cy="58" r="4.500" fill="${O}" stroke="none"/>
      <path d="M30 34l6 4M66 30l-3 6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    </g>`,
  },

  // ---- the Zoo (missing-item hunt, Mags's trade, Hattie's gift) ----
  floaties: {
    name: 'Floaties', line: 'item_floaties',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round">
      <ellipse cx="32" cy="54" rx="22" ry="26" fill="#ff8a5c"/><ellipse cx="32" cy="54" rx="9" ry="12" fill="#fffaf0"/><path d="M14 44q18 6 36 0" fill="none" stroke="#fffaf0" stroke-width="5"/>
      <ellipse cx="68" cy="50" rx="22" ry="26" fill="#ff8a5c"/><ellipse cx="68" cy="50" rx="9" ry="12" fill="#fffaf0"/><path d="M50 40q18 6 36 0" fill="none" stroke="#fffaf0" stroke-width="5"/></g>`,
  },
  sweater: {
    name: 'Extra-long Sweater', line: 'item_sweater',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round">
      <path d="M38 6h24v44l18 6v36H20V56l18-6z" fill="#e2473b"/><path d="M38 14h24M38 24h24M38 34h24M38 44h24" stroke="#ffd54a" stroke-width="4"/>
      <path d="M20 56l-12 26 10 4 10-18M80 56l12 26-10 4-10-18" fill="#e2473b"/><path d="M24 72h52" stroke="#ffd54a" stroke-width="5"/></g>`,
  },
  stripedBall: {
    name: 'Striped Ball', line: 'item_stripedball',
    art: `<g stroke="${O}" stroke-width="3.500"><circle cx="50" cy="52" r="34" fill="#fffaf0"/>
      <path d="M22 32q28 14 56 0M16 52q34 14 68 0M22 72q28 12 56 0" fill="none" stroke="#e2473b" stroke-width="9"/><path d="M50 18q-16 34 0 68" fill="none" stroke="#3f8fd6" stroke-width="8"/><circle cx="50" cy="52" r="34" fill="none"/></g>`,
  },
  rubberDuck: {
    name: 'Rubber Duck', line: 'item_rubberduck',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M14 64q-4-26 30-26q-6-24 16-28q22 0 20 22q-2 10-12 16q26 4 24 22q-6 18-34 18H34q-20 0-20-24z" fill="#ffd54a"/>
      <path d="M78 24l16 6-16 6z" fill="#f6a52c"/><circle cx="66" cy="22" r="3.500" fill="${O}" stroke="none"/><path d="M36 66q14 10 30 0" fill="none" stroke="#e8b83a" stroke-width="4"/></g>`,
  },
  maneBrush: {
    name: 'Mane Brush', line: 'item_manebrush',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><rect x="14" y="20" width="56" height="34" rx="12" fill="#c98f5a"/>
      <path d="M22 54v12M32 54v12M42 54v12M52 54v12M62 54v12" stroke-width="4"/><path d="M68 34l22 30-8 6-24-28z" fill="#a8713f"/></g>`,
  },
  bongoDrum: {
    name: 'Bongo Drum', line: 'item_bongodrum',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M10 34h40l-4 50H14z" fill="#e2473b"/><ellipse cx="30" cy="34" rx="20" ry="7" fill="#fff3d6"/>
      <path d="M50 42h40l-4 42H54z" fill="#3f8fd6"/><ellipse cx="70" cy="42" rx="20" ry="7" fill="#fff3d6"/><path d="M16 60h28M56 64h28" stroke="#ffd54a" stroke-width="5"/></g>`,
  },
  pinkTutu: {
    name: 'Pink Tutu', line: 'item_pinktutu',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M30 30h40v12H30z" fill="#f48fb1"/>
      <path d="M30 42L6 70l14-2 4 10 12-8 8 10 6-10 6 10 8-10 12 8 4-10 14 2-24-28z" fill="#f8bbd9"/><circle cx="50" cy="36" r="4" fill="#ffd54a"/></g>`,
  },
  readingGlasses: {
    name: 'Reading Glasses', line: 'item_readingglasses',
    art: `<g stroke="${O}" stroke-width="4" fill="none"><circle cx="30" cy="54" r="18" fill="#d6f1ff"/><circle cx="70" cy="54" r="18" fill="#d6f1ff"/>
      <path d="M48 52q2-6 4 0M12 50L4 36M88 50l8-14"/><path d="M22 46q4-4 10-4M62 46q4-4 10-4" stroke="#fff" stroke-width="4"/></g>`,
  },
  compass: {
    name: "Ollie's Compass", line: 'item_compass',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><circle cx="50" cy="54" r="34" fill="#e8b25a"/><circle cx="50" cy="54" r="26" fill="#fffaf0"/>
      <rect x="44" y="12" width="12" height="10" rx="3" fill="#e8b25a"/><path d="M50 32l8 22-8 4-8-4z" fill="#e2473b" stroke-width="2.500"/><path d="M50 76l8-22-8-4-8 4z" fill="#5a6478" stroke-width="2.500"/></g>`,
  },
  conchShell: {
    name: 'Conch Shell', line: 'item_conchshell',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M14 64q10-44 52-52q22 4 22 22q-6 30-36 44q-20 10-38-14z" fill="#ffd0b8"/>
      <path d="M66 12q-10 20 2 34M48 20q0 20 18 30M30 38q10 16 32 20" fill="none" stroke="#e8a07a" stroke-width="3"/><path d="M14 64q10 6 22 4" fill="#f8b4c8"/></g>`,
  },
  fuelTank: {
    name: 'Rocket Fuel Tank', line: 'item_fueltank',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><rect x="26" y="18" width="48" height="70" rx="20" fill="#cfd4dc"/>
      <rect x="40" y="8" width="20" height="12" rx="4" fill="#5a6478"/><path d="M26 44h48M26 62h48" stroke="#9aa1ad" stroke-width="4"/>
      <path d="M44 48l12 0-8 12h10l-16 18 4-14h-8z" fill="#ffd54a" stroke-width="2.500"/></g>`,
  },

  // ---- the Lighthouse and Ocean ----
  bottleMap: {
    name: 'Bottle Map', line: 'item_bottlemap',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M30 30h40v8q12 8 12 24v24q0 8-8 8H26q-8 0-8-8V62q0-16 12-24z" fill="#bfeadc" fill-opacity=".85"/>
      <rect x="38" y="16" width="24" height="16" rx="3" fill="#c98f5a"/><rect x="30" y="52" width="40" height="34" rx="4" fill="#f1dfb8" transform="rotate(-8 50 69)"/>
      <path d="M38 76l8-10 8 6 8-12" fill="none" stroke="#e2473b" stroke-width="3" stroke-dasharray="4 4" transform="rotate(-8 50 69)"/><path d="M26 44q-4 10-2 20" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,
  },

  // ---- the Witch Hut ----
  rocketFins: {
    name: 'Rocket Fins', line: 'item_rocketfins',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M40 14v60l-28 18V52z" fill="#e2473b"/><path d="M60 14v60l28 18V52z" fill="#e2473b"/>
      <rect x="38" y="10" width="24" height="70" rx="6" fill="#cfd4dc"/><path d="M18 60l22-12M82 60L60 48" stroke="#ffd54a" stroke-width="5"/><circle cx="50" cy="30" r="6" fill="#bfe6ff"/></g>`,
  },
  rocketEngine: {
    name: 'Rocket Engine', line: 'item_rocketengine',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M26 14h48l10 54H16z" fill="#5a6478"/><path d="M26 30h48M22 48h56" stroke="#9aa1ad" stroke-width="4"/>
      <rect x="30" y="4" width="40" height="12" rx="4" fill="#cfd4dc"/><path d="M22 68q28 34 56 0z" fill="#ffa04a"/><path d="M36 68q14 18 28 0z" fill="#ffd54a" stroke-width="2"/></g>`,
  },
  shipKey: {
    name: 'Ship Key', line: 'item_shipkey',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><circle cx="30" cy="50" r="18" fill="#ffd54a"/><circle cx="30" cy="50" r="7" fill="#fff3d6"/>
      <path d="M48 46h40v8H48z" fill="#ffd54a"/><path d="M74 54v14h8V54M62 54v10h8V54" fill="#ffd54a"/></g>`,
  },
  pearlCrown: {
    name: "Queen Pearla's Crown", line: 'item_pearlcrown',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M16 74l-4-44 18 18 20-30 20 30 18-18-4 44q-34 10-68 0z" fill="#ffd54a"/>
      <circle cx="50" cy="56" r="8" fill="#f27a8a"/><circle cx="28" cy="62" r="5" fill="#5fd0c4"/><circle cx="72" cy="62" r="5" fill="#5fd0c4"/>
      ${[[12, 28], [50, 16], [88, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fffaf0"/>`).join('')}</g>`,
  },
  porthole: {
    name: 'Porthole Window', line: 'item_porthole',
    art: `<g stroke="${O}" stroke-width="3.500"><circle cx="50" cy="50" r="38" fill="#cfd4dc"/><circle cx="50" cy="50" r="28" fill="#bfe6ff"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<circle cx="${50 + 33 * Math.cos(k * Math.PI / 4)}" cy="${50 + 33 * Math.sin(k * Math.PI / 4)}" r="3" fill="#9aa1ad" stroke-width="1.500"/>`).join('')}
      <path d="M36 38q8-8 18-6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`,
  },
  noseCone: {
    name: 'Nose Cone', line: 'item_nosecone',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M50 6q30 30 30 84H20q0-54 30-84z" fill="#e2473b"/><path d="M34 40q16-6 32 0" fill="none" stroke="#fffaf0" stroke-width="6"/>
      <rect x="16" y="84" width="68" height="12" rx="4" fill="#cfd4dc"/><circle cx="50" cy="62" r="9" fill="#bfe6ff"/><path d="M47 20q-6 10-8 20" stroke="#ffb0a8" stroke-width="4" stroke-linecap="round"/></g>`,
  },
  shrinkingPotion: {
    name: 'Shrinking Potion', line: 'item_shrinkingpotion',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><rect x="40" y="8" width="20" height="14" rx="4" fill="#c98f5a"/>
      <path d="M42 22h16v14q26 10 24 34q-2 24-32 24T18 70q-2-24 24-34z" fill="#9be7c4"/><path d="M20 64q30 12 60 0q2 26-30 28T20 64z" fill="#3fb98a"/>
      <circle cx="40" cy="72" r="4" fill="#fff" stroke="none"/><circle cx="56" cy="80" r="3" fill="#fff" stroke="none"/><path d="M30 46q-6 8-6 16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M58 26l12-6" stroke="#7a4fb0" stroke-width="5" stroke-linecap="round"/></g>`,
  },
  magicWand: {
    name: 'Magic Wand', line: 'item_magicwand', pocket: true,
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M20 86L64 36" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M20 86L64 36" stroke="#3a2412" stroke-width="7" stroke-linecap="round"/>
      <path d="M24 80l6 6" stroke="#ffd54a" stroke-width="5"/><path d="M72 8l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z" fill="#ffd54a"/></g>`,
  },
  snowGlobe: {
    name: 'Wishing Snow Globe', line: 'item_snowglobe', pocket: true,
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M20 78h60l6 16H14z" fill="#7a4fb0"/><circle cx="50" cy="46" r="34" fill="#d6f1ff" fill-opacity=".9"/>
      <path d="M30 66q20-12 40 0" fill="#fff"/><path d="M50 30l12 22H38z" fill="#4f9d52"/><rect x="47" y="52" width="6" height="10" fill="#8a5a34"/>
      ${[[32, 34], [64, 28], [40, 22], [68, 48], [30, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.600" fill="#fff" stroke="none"/>`).join('')}<path d="M30 30q4-10 14-14" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></g>`,
  },
};

// Worn gear (it goes to the wardrobe, not Rolly). Bought at Dockside Sea Supply.
export const GEAR = {
  scubaMask: {
    name: 'Scuba Mask', price: 30, line: 'clem_scubamask',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M14 50q36-26 72 0" fill="none" stroke="#3a3f4b" stroke-width="8"/>
      <path d="M18 40h64q6 0 6 8v14q0 12-12 12H62l-12-10-12 10H24q-12 0-12-12V48q0-8 6-8z" fill="#ffd54a"/>
      <path d="M24 46h52q4 0 4 4v8q0 8-8 8H62l-12-8-12 8H28q-8 0-8-8v-8q0-4 4-4z" fill="#bfe6ff"/><path d="M28 50l8-2" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`,
  },
  flippers: {
    name: 'Flippers', price: 30, line: 'clem_flippers',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><path d="M22 20h20v26l10 36q-8 10-24 10t-20-10l8-36z" fill="#3fb3a8"/><path d="M58 14h20v26l10 36q-8 10-24 10t-20-10l8-36z" fill="#3fb3a8"/>
      <path d="M22 34h20M58 28h20" stroke="#2a8a80" stroke-width="5"/></g>`,
  },
  airTank: {
    name: 'Air Tank', price: 40, line: 'clem_airtank',
    art: `<g stroke="${O}" stroke-width="3.500" stroke-linejoin="round"><rect x="32" y="20" width="36" height="70" rx="16" fill="#e2473b"/><rect x="42" y="8" width="16" height="14" rx="3" fill="#9aa1ad"/>
      <path d="M58 14q20 0 20 20v20" fill="none" stroke="#3a3f4b" stroke-width="5"/><path d="M32 46h36" stroke="#fffaf0" stroke-width="6"/></g>`,
  },
};

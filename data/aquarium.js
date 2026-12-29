// Biscuit's aquarium: everything Walter sells at Coral Cove Aquarium (the design doc's
// catalog). The tank holds 12 fish and 6 decorations; fish can be bought more than once,
// each decoration once. Special fish (cur: 'shells') pay with Mermaid Palace shells.
// fish art: centred on (0,0), facing right, about 70 wide.  decor art: bottom centre at (0,0).
// line: Walter says the name and price in the shop.  traits drive watch mode (scenes/aquarium.js).
const O = '#5a3a22';
const s3 = `stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#fffaf0" stroke="${O}" stroke-width="1.500"/><circle cx="${x + 1}" cy="${y}" r="2.200" fill="#3a2412"/>`;
/** A plain fish body: body colour, tail colour, extra markup on top. */
const fishBody = (c, tail, extra = '', w = 30, h = 18) => `<path d="M${-w + 4} 0l-16-14v28z" fill="${tail}" ${s3}/>
  <path d="M${-w} 0q${w * 0.4}-${h * 1.1} ${w}-${h}q${w * 0.9} 2 ${w} ${h}q${-w * 0.1} ${h - 2}-${w} ${h}q${-w * 0.6} 0-${w}-${h}z" fill="${c}" ${s3}/>
  ${extra}${eye(w * 0.5, -4)}<path d="M${w - 4} 6q-4 3-8 1" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`;

export const TANK_SIZE = { fish: 12, decor: 6 };

export const AQUA = {
  // ---- decorations ----
  seaweed: { name: 'Seaweed', kind: 'decor', price: 5, line: 'walter_seaweed', traits: ['sways', 'hide'],
    art: `<g class="sway" style="transform-origin:0px 0px;animation-duration:3s">${[-18, 0, 18].map((x, i) => `<path d="M${x} 0q${-14 + i * 6}-40 ${4 - i * 2}-${80 + i * 20}q${16}-${30} ${-6}-${60 - i * 10}" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M${x} 0q${-14 + i * 6}-40 ${4 - i * 2}-${80 + i * 20}q${16}-${30} ${-6}-${60 - i * 10}" fill="none" stroke="${['#3f9d4a', '#62b865', '#4f9d52'][i]}" stroke-width="9" stroke-linecap="round"/>`).join('')}</g>` },
  sandcastle: { name: 'Sandcastle', kind: 'decor', price: 10, line: 'walter_sandcastle', traits: [],
    art: `<path d="M-60 0v-50h20v-14h12v14h16v-40h-8v-14h12v8h8v-8h8v8h8v-8h12v14h-8v40h16v-14h12v14h20v50z" fill="#f1d38a" ${s3}/>
      <path d="M-8 0v-26q8-10 16 0v26z" fill="#c99c4a" ${s3}/><path d="M0-118v-20l14 6-14 6" fill="#e2473b" ${s3}/>` },
  treasureChest: { name: 'Treasure Chest', kind: 'decor', price: 15, line: 'walter_treasurechest', traits: ['opens', 'hide'],
    art: `<rect x="-44" y="-44" width="88" height="44" rx="4" fill="#a8713f" ${s3}/><path d="M-44-22h88" stroke="${O}" stroke-width="3"/>
      <g class="lid"><path d="M-46-44q0-30 46-30q46 0 46 30z" fill="#c98f5a" ${s3}/><path d="M-30-46q0-18 30-20M10-66q24 2 30 20" fill="none" stroke="#ffd54a" stroke-width="4"/></g>
      <rect x="-8" y="-52" width="16" height="18" rx="3" fill="#ffd54a" ${s3}/>
      <path d="M-44-10h88" stroke="#ffd54a" stroke-width="4"/>` },
  coralArch: { name: 'Coral Arch', kind: 'decor', price: 15, line: 'walter_coralarch', traits: ['arch'],
    art: `<path d="M-74 0q-10-90 74-110q84 20 74 110h-34q4-64-40-72q-44 8-40 72z" fill="#ff8a7a" ${s3}/>
      ${[[-60, -40], [-40, -84], [10, -100], [52, -70], [62, -30], [-56, -10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffc2b8" stroke="${O}" stroke-width="2"/>`).join('')}
      <path d="M-30-104q-10-24 6-30M40-96q10-20 24-18" fill="none" stroke="#ff8a7a" stroke-width="10" stroke-linecap="round"/>` },
  sunkenShip: { name: 'Sunken Ship', kind: 'decor', price: 20, line: 'walter_sunkenship', traits: ['hide'],
    art: `<g transform="rotate(-8)"><path d="M-90-10h170l-26 40h-120z" transform="translate(0,-30)" fill="#8a5a34" ${s3}/>
      <path d="M-70-24h140M-70-12h130" stroke="#6b4426" stroke-width="3"/><path d="M-6-40v-90" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M-6-40v-90" stroke="#a8713f" stroke-width="4"/>
      <path d="M-4-124q40 10 50 44q-30-6-50 0z" fill="#e9e1cc" ${s3}/><path d="M18-102l10 10M30-110l-6 14" stroke="#c9bfa8" stroke-width="3"/>
      <circle cx="-50" cy="-24" r="7" fill="#3a5a7a" ${s3}/><circle cx="-24" cy="-24" r="7" fill="#3a5a7a" ${s3}/></g>` },
  bubblingDiver: { name: 'Bubbling Diver', kind: 'decor', price: 20, line: 'walter_bubblingdiver', traits: ['bubbles', 'lamp'],
    art: `<path d="M-22 0v-30h44v30z" fill="#e8b25a" ${s3}/><path d="M-26-30q0-40 26-44q26 4 26 44z" fill="#e8b25a" ${s3}/>
      <circle cx="0" cy="-48" r="20" fill="#bfe6ff" stroke="${O}" stroke-width="4"/><circle cx="0" cy="-48" r="20" fill="none" stroke="#c98f2c" stroke-width="7"/>
      <circle class="diver-lamp" cx="0" cy="-48" r="9" fill="#fff6c0"/>
      <circle cx="0" cy="-76" r="5" fill="#c98f2c" ${s3}/><path d="M-30 0h60" stroke="${O}" stroke-width="5" stroke-linecap="round"/>` },

  // ---- fish ----
  goldfish: { name: 'Goldfish', kind: 'fish', price: 10, line: 'walter_goldfish', traits: [],
    art: fishBody('#f6a52c', '#ffcf5a', '<path d="M-4-16q8-10 16-2" fill="#ffcf5a" stroke="#5a3a22" stroke-width="2.500"/>') },
  guppy: { name: 'Guppy', kind: 'fish', price: 10, line: 'walter_guppy', traits: ['school'], size: 0.7,
    art: fishBody('#9bd6f0', '#ff7ab0', '<path d="M-36-12l-16-14M-36 12l-16 14" stroke="#ff7ab0" stroke-width="6" stroke-linecap="round"/>') },
  clownfish: { name: 'Clownfish', kind: 'fish', price: 15, line: 'walter_clownfish', traits: ['hides'],
    art: fishBody('#ff8a2c', '#ff8a2c', '<path d="M-14-16q6 16 0 32M6-17q6 17 0 34" fill="none" stroke="#fffaf0" stroke-width="7"/><path d="M-14-16q6 16 0 32M6-17q6 17 0 34" fill="none" stroke="#5a3a22" stroke-width="1.500" stroke-dasharray="0"/>') },
  blueTang: { name: 'Blue Tang', kind: 'fish', price: 15, line: 'walter_bluetang', traits: [],
    art: fishBody('#3f6fd8', '#ffd54a', '<path d="M-18-8q14-10 34 0q-16 6-34 0z" fill="#1f3f8f"/>', 32, 20) },
  angelfish: { name: 'Angelfish', kind: 'fish', price: 20, line: 'walter_angelfish', traits: [],
    art: `<path d="M-4-14l12-40 14 34zM-4 14l12 40 14-34z" fill="#fff3a0" ${s3}/>${fishBody('#fff3a0', '#fff3a0', '<path d="M-10-16v32M4-18v36" stroke="#3a3f4b" stroke-width="5"/>', 28, 20)}` },
  pufferfish: { name: 'Pufferfish', kind: 'fish', price: 20, line: 'walter_pufferfish', traits: ['puffs'],
    art: `<path d="M-30 0l-14-12v24z" fill="#e8c95a" ${s3}/><circle r="26" fill="#f2dc7a" ${s3}/>
      ${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<path d="M${(Math.cos(a) * 25).toFixed(1)} ${(Math.sin(a) * 25).toFixed(1)}l${(Math.cos(a) * 8).toFixed(1)} ${(Math.sin(a) * 8).toFixed(1)}" stroke="${O}" stroke-width="2.500" stroke-linecap="round"/>`; }).join('')}
      <path d="M-14 6q14 14 32 0" fill="#fffaf0" opacity=".7"/>${eye(10, -6)}<circle cx="22" cy="6" r="3" fill="none" stroke="${O}" stroke-width="2"/>` },
  // ---- special fish: shells, from the Mermaid Palace (cur: 'shells') ----
  seahorse: { name: 'Seahorse', kind: 'fish', cur: 'shells', price: 15, line: 'walter_seahorse', traits: ['curls'], size: 0.9,
    art: `<path d="M-2 26q-14 4-12 16q2 10 12 6q6-4 2-9" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M-2 26q-14 4-12 16q2 10 12 6q6-4 2-9" fill="none" stroke="#ffb347" stroke-width="5" stroke-linecap="round"/>
      <path d="M-4 28q-10-14-6-30q2-14 12-22q-10-6-4-14q8-6 18 2q6 6 18 6q2 8-6 10q-8 0-10 4q6 14 0 28q-6 14-22 16z" fill="#ffb347" ${s3}/>
      <path d="M-12 6l-10-4M-12 16l-10 2M-10-6l-10-8" stroke="#f08a2c" stroke-width="4" stroke-linecap="round"/><path d="M2 0q6 8 2 18" fill="none" stroke="#f08a2c" stroke-width="3"/>${eye(12, -24)}` },
  glowJelly: { name: 'Glow Jellyfish', kind: 'fish', cur: 'shells', price: 20, line: 'walter_glowjelly', traits: ['glows', 'drifts'],
    art: `<path d="M-16 4q-4 14 2 26M-6 6q2 16-4 30M6 6q-4 16 2 30M16 4q4 14-2 26" fill="none" stroke="#c9a7ff" stroke-width="4" stroke-linecap="round"/>
      <path d="M-28 6q0-34 28-34q28 0 28 34q-14 6-28 0q-14 6-28 0z" fill="#e2c9ff" fill-opacity=".9" ${s3}/><path d="M-16-12q6-8 14-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>${eye(-8, -4)}${eye(8, -4)}` },
  babyOcto: { name: 'Baby Octopus', kind: 'fish', cur: 'shells', price: 25, line: 'walter_babyocto', traits: ['octo'], size: 0.85,
    art: `${[-20, -10, 0, 10, 20].map((x, i) => `<path d="M${x} 8q${i % 2 ? 6 : -6} 14 ${i % 2 ? -2 : 2} 26" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M${x} 8q${i % 2 ? 6 : -6} 14 ${i % 2 ? -2 : 2} 26" fill="none" stroke="#ff8fb0" stroke-width="6" stroke-linecap="round"/>`).join('')}
      <ellipse cx="0" cy="-6" rx="26" ry="24" fill="#ff8fb0" ${s3}/><circle cx="-14" cy="4" r="4" fill="#ff6f96" opacity=".6"/><circle cx="14" cy="4" r="4" fill="#ff6f96" opacity=".6"/>${eye(-9, -8)}${eye(9, -8)}<path d="M-4 4q4 3 8 0" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` },
  rainbowFish: { name: 'Rainbow Fish', kind: 'fish', cur: 'shells', price: 30, line: 'walter_rainbowfish', traits: ['shimmer'],
    art: fishBody('#8fd6ff', '#c9a7ff', '<path d="M-20-12q4 12 0 24" fill="none" stroke="#ff8fb0" stroke-width="6"/><path d="M-8-16q4 16 0 32" fill="none" stroke="#ffd54a" stroke-width="6"/><path d="M4-16q4 16 0 32" fill="none" stroke="#8fe39a" stroke-width="6"/><circle cx="-14" cy="-4" r="2.5" fill="#fff"/><circle cx="2" cy="6" r="2.5" fill="#fff"/>') },
  narwhal: { name: 'Tiny Narwhal', kind: 'fish', cur: 'shells', price: 40, line: 'walter_narwhal', traits: ['loops'],
    art: `<path d="M-34 0l-14-12q4 12 0 24z" fill="#8fa7d8" ${s3}/><ellipse cx="0" cy="2" rx="34" ry="20" fill="#a9c0ec" ${s3}/><path d="M-26 10q26 14 54 0" fill="#e8f0ff" opacity=".8"/>
      <path d="M28-6l30-14l-26 22z" fill="#fff6d0" ${s3}/><path d="M36-8l6 4M44-12l5 5" stroke="${O}" stroke-width="1.500"/><path d="M-6 16l-6 12q10-2 12-10" fill="#8fa7d8" ${s3}/>
      ${eye(14, -4)}<path d="M24 8q-4 3-8 1" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` },
};

export const AQUA_IDS = Object.keys(AQUA);
export const tankState = (state) => state.tank || (state.tank = { fish: [], decor: [] });

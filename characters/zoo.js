// Maple Hollow Zoo folk: Hattie the Hippo (zookeeper) and the eight animals of the
// missing-item hunt, plus Mags the Magpie. Each is drawn with its feet at (0,0), using the
// standard puppet part classes (p-breathe, p-head, p-eyes, p-ear, p-tail, p-arm, p-mouth-*).
const O = '#5a3a22';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const eyes = (y, dx = 15, r = 6.5, cx = 0) => `<g class="p-eyes" style="transform-origin:${cx}px ${y}px">
  <circle cx="${cx - dx}" cy="${y}" r="${r}" fill="#3a2412"/><circle cx="${cx - dx + 2}" cy="${y - 2.5}" r="${r * 0.36}" fill="#fff"/>
  <circle cx="${cx + dx}" cy="${y}" r="${r}" fill="#3a2412"/><circle cx="${cx + dx + 2}" cy="${y - 2.5}" r="${r * 0.36}" fill="#fff"/></g>`;
const mouth = (y, cx = 0, w = 8) => `<path class="p-mouth-closed" d="M${cx - w} ${y}q${w} ${w * 0.75} ${w * 2} 0" fill="none" ${st} stroke-width="3.5"/>
  <g class="p-mouth-open"><ellipse cx="${cx}" cy="${y + 2}" rx="${w * 0.9}" ry="${w * 0.7}" fill="#7a2f2f" ${st} stroke-width="3"/></g>`;
const cheeks = (y, dx, c = '#f2a58e') => `<ellipse cx="${-dx}" cy="${y}" rx="7" ry="4.5" fill="${c}" opacity=".7"/><ellipse cx="${dx}" cy="${y}" rx="7" ry="4.5" fill="${c}" opacity=".7"/>`;

/** Hattie the Hippo, the zookeeper: round and lilac, green zookeeper hat and vest. */
export const HATTIE = {
  id: 'hattie',
  voice: { pitch: 0.95, rate: 0.95 },
  markup: `
<g class="p-breathe">
  <ellipse cx="-24" cy="-8" rx="20" ry="10" fill="#9b8bc4" ${st}/><ellipse cx="24" cy="-8" rx="20" ry="10" fill="#9b8bc4" ${st}/>
  <path d="M-58-14q-12-90 58-94q70 4 58 94q-58 14-116 0z" fill="#b3a3dc" ${st}/>
  <path d="M-40-96h80l8 80q-48 10-96 0z" fill="#62b865" ${st} stroke-width="3.500"/><path d="M0-96v82" stroke="${O}" stroke-width="3"/>
  <circle cx="-8" cy="-70" r="3.500" fill="#ffd54a"/><circle cx="-8" cy="-50" r="3.500" fill="#ffd54a"/>
  <rect x="12" y="-74" width="22" height="16" rx="3" fill="#4f9d52" ${st} stroke-width="2.500"/>
  <ellipse cx="-58" cy="-62" rx="12" ry="22" transform="rotate(16 -58 -62)" fill="#b3a3dc" ${st}/>
  <g class="p-arm" style="transform-origin:54px -80px"><ellipse cx="58" cy="-62" rx="12" ry="22" transform="rotate(-16 58 -62)" fill="#b3a3dc" ${st}/></g>
  <g class="p-head" style="transform-origin:0px -106px">
    <g class="p-ear" style="transform-origin:-30px -160px"><ellipse cx="-32" cy="-162" rx="10" ry="8" fill="#b3a3dc" ${st}/></g>
    <g class="p-ear" style="transform-origin:30px -160px"><ellipse cx="32" cy="-162" rx="10" ry="8" fill="#b3a3dc" ${st}/></g>
    <ellipse cx="0" cy="-138" rx="44" ry="32" fill="#b3a3dc" ${st}/>
    <ellipse cx="0" cy="-110" rx="50" ry="26" fill="#c9bce8" ${st}/>
    <ellipse cx="-16" cy="-116" rx="4" ry="6" fill="${O}"/><ellipse cx="16" cy="-116" rx="4" ry="6" fill="${O}"/>
    ${eyes(-148, 16, 6)}
    ${cheeks(-100, 34, '#e7a1c4')}
    ${mouth(-98, 0, 10)}
    <path d="M-48-166q48-30 96 0l-6 10h-84z" fill="#4f9d52" ${st}/><path d="M-60-158h120" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M-60-158h120" stroke="#62b865" stroke-width="5" stroke-linecap="round"/>
  </g>
</g>`,
};

/** Gigi the Giraffe: very tall; the head is high on a long neck. */
export const GIGI = {
  id: 'gigi',
  voice: { pitch: 1.25, rate: 0.95 },
  markup: `
<g class="p-breathe">
  <path d="M-40 0v-80M-16 0v-80M24 0v-80M46 0v-80" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M-40 0v-80M-16 0v-80M24 0v-80M46 0v-80" stroke="#f6c357" stroke-width="10" stroke-linecap="round"/>
  <g class="p-tail" style="transform-origin:-60px -110px"><path d="M-60-110q-20 10-18 44" fill="none" stroke="${O}" stroke-width="4"/><path d="M-82-70l8 14 6-14z" fill="#a8713f"/></g>
  <ellipse cx="4" cy="-112" rx="70" ry="40" fill="#f6c357" ${st}/>
  <path d="M-36-126l14-8 12 10-8 14-16-2zM12-134l18-4 8 14-14 10-12-8zM-10-96l14-6 10 10-10 10-12-4zM40-104l12-6 10 12-12 8z" fill="#c98a3a"/>
  <g class="neck"><path d="M40-130q6-130 30-210" fill="none" stroke="${O}" stroke-width="40" stroke-linecap="round"/><path d="M40-130q6-130 30-210" fill="none" stroke="#f6c357" stroke-width="32" stroke-linecap="round"/>
    <path d="M44-180l10-4 6 10-10 6zM52-240l12-4 4 12-12 4zM62-300l10-2 2 10-10 4z" fill="#c98a3a"/>
    <path d="M28-150q4-100 26-180" fill="none" stroke="#a8713f" stroke-width="7" stroke-dasharray="10 6"/></g>
  <g class="p-arm" style="transform-origin:46px -80px"></g>
  <g class="p-head" style="transform-origin:70px -340px">
    <path d="M56-388v-26M86-388v-26" stroke="${O}" stroke-width="6" stroke-linecap="round"/><circle cx="56" cy="-416" r="7" fill="#c98a3a" ${st} stroke-width="3"/><circle cx="86" cy="-416" r="7" fill="#c98a3a" ${st} stroke-width="3"/>
    <g class="p-ear" style="transform-origin:42px -376px"><path d="M42-376q-28-10-30 6q16 8 30 2z" fill="#f6c357" ${st} stroke-width="3"/></g>
    <g class="p-ear" style="transform-origin:100px -376px"><path d="M100-376q28-10 30 6q-16 8-30 2z" fill="#f6c357" ${st} stroke-width="3"/></g>
    <ellipse cx="71" cy="-362" rx="34" ry="30" fill="#f6c357" ${st}/>
    <ellipse cx="74" cy="-334" rx="28" ry="18" fill="#f9dc9a" ${st} stroke-width="3"/>
    <circle cx="64" cy="-336" r="3" fill="${O}"/><circle cx="84" cy="-336" r="3" fill="${O}"/>
    ${eyes(-368, 14, 5.5, 71)}
    <path d="M50-382q8-6 14 0M80-382q8-6 14 0" fill="none" stroke="${O}" stroke-width="2.500"/>
    ${mouth(-324, 74, 7)}
  </g>
</g>`,
};

/** Leo the Lion, with a big (messy) mane. */
export const LEO = {
  id: 'leo',
  voice: { pitch: 0.85, rate: 0.95 },
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:-44px -30px"><path d="M-44-30q-40 10-46-30" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M-44-30q-40 10-46-30" fill="none" stroke="#f0b44c" stroke-width="6" stroke-linecap="round"/><circle cx="-90" cy="-62" r="10" fill="#b5652c" ${st} stroke-width="3"/></g>
  <ellipse cx="-18" cy="-8" rx="16" ry="9" fill="#f0b44c" ${st}/><ellipse cx="18" cy="-8" rx="16" ry="9" fill="#f0b44c" ${st}/>
  <path d="M-42-12q-10-80 42-84q52 4 42 84q-42 12-84 0z" fill="#f0b44c" ${st}/>
  <ellipse cx="0" cy="-40" rx="20" ry="26" fill="#f9dc9a"/>
  <ellipse cx="-44" cy="-54" rx="10" ry="18" transform="rotate(16 -44 -54)" fill="#f0b44c" ${st}/>
  <g class="p-arm" style="transform-origin:40px -70px"><ellipse cx="44" cy="-54" rx="10" ry="18" transform="rotate(-16 44 -54)" fill="#f0b44c" ${st}/></g>
  <g class="p-head" style="transform-origin:0px -96px">
    <g class="mane"><path d="M0-186l14 16 20-10 4 22 22-2-8 20 20 10-18 14 14 18-22 4 2 22-20-8-10 20-18-14-18 14-10-20-20 8 2-22-22-4 14-18-18-14 20-10-8-20 22 2 4-22 20 10z" fill="#b5652c" ${st}/>
      <path d="M-40-178l-12-18M44-176l14-14M-60-120l-22-4M62-110l22 2M10-188l4-18" stroke="#b5652c" stroke-width="8" stroke-linecap="round"/></g>
    <g class="p-ear" style="transform-origin:-28px -156px"><circle cx="-30" cy="-156" r="11" fill="#f0b44c" ${st}/></g>
    <g class="p-ear" style="transform-origin:28px -156px"><circle cx="30" cy="-156" r="11" fill="#f0b44c" ${st}/></g>
    <ellipse cx="0" cy="-120" rx="40" ry="36" fill="#f0b44c" ${st}/>
    <ellipse cx="0" cy="-104" rx="18" ry="13" fill="#f9dc9a" ${st} stroke-width="3"/><path d="M-7-112h14l-7 7z" fill="${O}" ${st} stroke-width="2"/>
    ${eyes(-128, 15, 6)}
    ${mouth(-98, 0, 7)}
  </g>
</g>`,
};

/** Tobias the Tortoise: low and wide, with a book-reading squint. */
export const TOBIAS = {
  id: 'tobias',
  voice: { pitch: 0.75, rate: 0.82 },
  markup: `
<g class="p-breathe">
  <path d="M-44 0v-20M-14 0v-18M24 0v-18M50 0v-20" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M-44 0v-20M-14 0v-18M24 0v-18M50 0v-20" stroke="#9bbf6a" stroke-width="12" stroke-linecap="round"/>
  <g class="p-tail" style="transform-origin:-60px -20px"><path d="M-60-22l-16 6 14 4z" fill="#9bbf6a" ${st} stroke-width="3"/></g>
  <path d="M-66-18q0-74 66-74t66 74z" fill="#6f9a4a" ${st}/>
  <path d="M-30-80l30-10 30 10 10 30-10 32h-60l-10-32z" fill="#85ad5a" ${st} stroke-width="3"/><path d="M-30-80l-26 30 26 32M30-80l26 30-26 32M-40-50h80" fill="none" stroke="${O}" stroke-width="3"/>
  <path d="M-70-18h140" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M-70-18h140" stroke="#d9c57a" stroke-width="5" stroke-linecap="round"/>
  <g class="p-arm" style="transform-origin:60px -30px"></g>
  <g class="p-head" style="transform-origin:72px -40px">
    <path d="M60-30q10-30 30-40" fill="none" stroke="${O}" stroke-width="26" stroke-linecap="round"/><path d="M60-30q10-30 30-40" fill="none" stroke="#9bbf6a" stroke-width="18" stroke-linecap="round"/>
    <ellipse cx="96" cy="-78" rx="28" ry="24" fill="#9bbf6a" ${st}/>
    <g class="p-eyes" style="transform-origin:100px -86px"><circle cx="90" cy="-86" r="4.500" fill="#3a2412"/><circle cx="108" cy="-86" r="4.500" fill="#3a2412"/></g>
    <path d="M82-96q8-4 14 0M102-96q8-4 14 0" fill="none" stroke="${O}" stroke-width="2.500"/>
    <path class="p-mouth-closed" d="M94-66q8 5 16 0" fill="none" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><ellipse cx="102" cy="-64" rx="6" ry="4.500" fill="#7a2f2f" ${st} stroke-width="2.500"/></g>
  </g>
</g>`,
};

/** Wendell the penguin chick: small and fluffy grey. */
export const WENDELL = {
  id: 'wendell',
  voice: { pitch: 1.6, rate: 1.05 },
  markup: `
<g class="p-breathe">
  <path d="M-16 0h-14l8-8zM16 0h14l-8-8z" fill="#f6a52c" ${st} stroke-width="3"/>
  <path d="M-34-10q-8-70 34-74q42 4 34 74q-34 12-68 0z" fill="#9aa3b2" ${st}/>
  <ellipse cx="0" cy="-36" rx="22" ry="28" fill="#eef1f6"/>
  <path d="M-34-40q-20 8-22 30q14-2 24-14z" fill="#7d8697" ${st} stroke-width="3"/>
  <g class="p-arm" style="transform-origin:32px -56px"><path d="M34-40q20 8 22 30q-14-2-24-14z" fill="#7d8697" ${st} stroke-width="3"/></g>
  <g class="p-head" style="transform-origin:0px -80px">
    <path d="M-6-130q4-16 14-8M2-132q8-12 16-2" fill="none" stroke="${O}" stroke-width="3"/>
    <circle cx="0" cy="-100" r="34" fill="#5f6878" ${st}/>
    <ellipse cx="0" cy="-94" rx="24" ry="20" fill="#eef1f6"/>
    ${eyes(-100, 11, 5)}
    <path d="M-7-90h14l-7 9z" fill="#f6a52c" ${st} stroke-width="2.500"/>
    <g class="p-ear" style="transform-origin:0px -130px"></g>
    <path class="p-mouth-closed" d="M-4-80h8" stroke="${O}" stroke-width="2"/>
    <g class="p-mouth-open"><path d="M-7-82h14l-7 8z" fill="#e8902c" ${st} stroke-width="2"/></g>
  </g>
</g>`,
};

/** Sunny the Sea Lion: sleek and brown, sitting up on her flippers. */
export const SUNNY = {
  id: 'sunny',
  voice: { pitch: 1.15, rate: 1.05 },
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:-40px -10px"><path d="M-40-10q-40 0-50 10q20 10 50 2z" fill="#8a5e3e" ${st}/></g>
  <path d="M-46 0q-10-40 10-80q20-40 46-40q20 30 14 70q-4 40 24 50z" fill="#a8713f" ${st}/>
  <path d="M-16-24q20-40 30-80" fill="none" stroke="#c98f5a" stroke-width="16" stroke-linecap="round"/>
  <path d="M-30-10q-20-10-30 6q20 8 34 4z" fill="#8a5e3e" ${st} stroke-width="3"/>
  <g class="p-arm" style="transform-origin:30px -30px"><path d="M30-30q30 0 36 22q-24 6-40-6z" fill="#8a5e3e" ${st} stroke-width="3"/></g>
  <g class="p-head" style="transform-origin:10px -120px">
    <ellipse cx="16" cy="-138" rx="32" ry="28" fill="#a8713f" ${st}/>
    <ellipse cx="36" cy="-124" rx="18" ry="13" fill="#c98f5a" ${st} stroke-width="3"/>
    <ellipse cx="44" cy="-132" rx="6" ry="4.500" fill="${O}"/>
    <path d="M30-124l-18-4M30-120l-18 2M50-124l16-4M50-120l16 2" stroke="${O}" stroke-width="1.500"/>
    <g class="p-eyes" style="transform-origin:16px -146px"><circle cx="4" cy="-146" r="5.500" fill="#3a2412"/><circle cx="26" cy="-148" r="5.500" fill="#3a2412"/><circle cx="6" cy="-148" r="2" fill="#fff"/><circle cx="28" cy="-150" r="2" fill="#fff"/></g>
    <g class="p-ear" style="transform-origin:-8px -146px"><circle cx="-12" cy="-146" r="3.500" fill="${O}"/></g>
    <path class="p-mouth-closed" d="M32-114q6 4 12 0" fill="none" ${st} stroke-width="2.500"/>
    <g class="p-mouth-open"><ellipse cx="38" cy="-112" rx="6" ry="5" fill="#7a2f2f" ${st} stroke-width="2.500"/></g>
  </g>
</g>`,
};

/** Momo the Monkey. */
export const MOMO = {
  id: 'momo',
  voice: { pitch: 1.35, rate: 1.12 },
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:-30px -24px"><path d="M-30-24q-50 0-44-50q4-22 22-14" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M-30-24q-50 0-44-50q4-22 22-14" fill="none" stroke="#9b6a44" stroke-width="6" stroke-linecap="round"/></g>
  <ellipse cx="-16" cy="-7" rx="15" ry="8" fill="#e8c49a" ${st}/><ellipse cx="16" cy="-7" rx="15" ry="8" fill="#e8c49a" ${st}/>
  <path d="M-34-12q-8-66 34-70q42 4 34 70q-34 10-68 0z" fill="#9b6a44" ${st}/>
  <ellipse cx="0" cy="-38" rx="20" ry="24" fill="#e8c49a"/>
  <path d="M-34-60q-26 10-22 44" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M-34-60q-26 10-22 44" fill="none" stroke="#9b6a44" stroke-width="10" stroke-linecap="round"/>
  <g class="p-arm" style="transform-origin:32px -60px"><path d="M34-60q26 10 22 44" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M34-60q26 10 22 44" fill="none" stroke="#9b6a44" stroke-width="10" stroke-linecap="round"/></g>
  <g class="p-head" style="transform-origin:0px -82px">
    <g class="p-ear" style="transform-origin:-40px -116px"><circle cx="-42" cy="-116" r="14" fill="#e8c49a" ${st}/></g>
    <g class="p-ear" style="transform-origin:40px -116px"><circle cx="42" cy="-116" r="14" fill="#e8c49a" ${st}/></g>
    <circle cx="0" cy="-116" r="36" fill="#9b6a44" ${st}/>
    <path d="M-26-120q0-22 26-14q26-8 26 14q4 26-26 30q-30-4-26-30z" fill="#e8c49a"/>
    ${eyes(-120, 11, 5.5)}
    <ellipse cx="-4" cy="-106" rx="2" ry="1.500" fill="${O}"/><ellipse cx="4" cy="-106" rx="2" ry="1.500" fill="${O}"/>
    ${mouth(-98, 0, 8)}
    <path d="M-6-152q6-14 14-4" fill="none" stroke="${O}" stroke-width="3"/>
  </g>
</g>`,
};

/** Mags the Magpie: black and white with a blue-green sheen; loves shiny things. */
export const MAGS = {
  id: 'mags',
  voice: { pitch: 1.3, rate: 1.1 },
  markup: `
<g class="p-breathe">
  <path d="M-8 0v-14M8 0v-14" stroke="${O}" stroke-width="4"/><path d="M-16 0h14M2 0h14" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
  <g class="p-tail" style="transform-origin:-24px -30px"><path d="M-24-30l-56 26 6-14-10-6z" fill="#2c3e50" ${st} stroke-width="3"/><path d="M-30-26l-40 18" stroke="#3fa7a0" stroke-width="4"/></g>
  <ellipse cx="0" cy="-36" rx="30" ry="26" fill="#2c3e50" ${st}/>
  <ellipse cx="6" cy="-30" rx="16" ry="16" fill="#fffaf0"/>
  <g class="p-arm" style="transform-origin:-6px -44px"><path d="M-6-46q-30 4-34 24q24 4 36-12z" fill="#2c3e50" ${st} stroke-width="3"/><path d="M-30-26q12-2 22-12" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/><path d="M-34-22q14-2 24-10" stroke="#3fa7a0" stroke-width="3"/></g>
  <g class="p-head" style="transform-origin:10px -60px">
    <circle cx="14" cy="-72" r="20" fill="#2c3e50" ${st}/>
    <g class="p-eyes" style="transform-origin:20px -76px"><circle cx="20" cy="-76" r="5" fill="#fff"/><circle cx="21" cy="-76" r="3" fill="#111"/><circle cx="22" cy="-77.500" r="1.200" fill="#fff"/></g>
    <path class="p-mouth-closed" d="M32-74l20 4-20 4z" fill="#3a3a44" ${st} stroke-width="2.500"/>
    <g class="p-mouth-open"><path d="M32-76l20 2-18-4zM32-68l18 4-18-2z" fill="#3a3a44" ${st} stroke-width="2.500"/></g>
    <g class="p-ear" style="transform-origin:10px -90px"></g>
  </g>
</g>`,
};

/** Ellie the Elephant: big, grey-blue, with a curly trunk. */
export const ELLIE = {
  id: 'ellie',
  voice: { pitch: 1.05, rate: 0.92 },
  markup: `
<g class="p-breathe">
  <path d="M-50 0v-50M-20 0v-50M24 0v-50M54 0v-50" stroke="${O}" stroke-width="28" stroke-linecap="round"/><path d="M-50 0v-50M-20 0v-50M24 0v-50M54 0v-50" stroke="#a9b8cc" stroke-width="20" stroke-linecap="round"/>
  <g class="p-tail" style="transform-origin:-78px -80px"><path d="M-78-80q-16 10-14 30" fill="none" stroke="${O}" stroke-width="4"/></g>
  <ellipse cx="0" cy="-86" rx="82" ry="52" fill="#a9b8cc" ${st}/>
  <g class="p-arm" style="transform-origin:60px -60px"></g>
  <g class="p-head" style="transform-origin:60px -110px">
    <g class="p-ear" style="transform-origin:46px -130px"><path d="M46-150q-60-20-62 30q4 40 52 26z" fill="#c3cfdf" ${st}/><path d="M36-140q-36-8-38 20q4 22 30 16" fill="#f2c4d0"/></g>
    <ellipse cx="80" cy="-136" rx="44" ry="40" fill="#a9b8cc" ${st}/>
    <g class="trunk"><path d="M106-118q30 20 20 60q-6 22 14 26" fill="none" stroke="${O}" stroke-width="28" stroke-linecap="round"/><path d="M106-118q30 20 20 60q-6 22 14 26" fill="none" stroke="#a9b8cc" stroke-width="20" stroke-linecap="round"/>
      <path d="M116-90l12 2M120-74l12 2" stroke="#8796ab" stroke-width="3"/></g>
    <path d="M100-108q10 10 22 6" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/>
    <g class="p-eyes" style="transform-origin:86px -146px"><circle cx="72" cy="-146" r="5.500" fill="#3a2412"/><circle cx="100" cy="-148" r="5.500" fill="#3a2412"/><circle cx="74" cy="-148" r="2" fill="#fff"/><circle cx="102" cy="-150" r="2" fill="#fff"/></g>
    <ellipse cx="66" cy="-122" rx="7" ry="4.500" fill="#f2a58e" opacity=".7"/>
    <path class="p-mouth-closed" d="M84-106q8 6 14 0" fill="none" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><ellipse cx="90" cy="-104" rx="7" ry="5.500" fill="#7a2f2f" ${st} stroke-width="2.500"/></g>
  </g>
</g>`,
};

/** Fifi the Flamingo: pink, on long legs (one tucked up). */
export const FIFI = {
  id: 'fifi',
  voice: { pitch: 1.4, rate: 0.98 },
  markup: `
<g class="p-breathe">
  <path d="M0 0v-120" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M0 0v-120" stroke="#f48fb1" stroke-width="4" stroke-linecap="round"/>
  <path d="M-10 0h22" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
  <path d="M10-120l14 34-16 6" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M10-120l14 34-16 6" fill="none" stroke="#f48fb1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <g class="p-tail" style="transform-origin:-40px -150px"><path d="M-40-150l-26-4 20 14z" fill="#f06292" ${st} stroke-width="3"/></g>
  <ellipse cx="0" cy="-150" rx="46" ry="30" fill="#f8a5c2" ${st}/>
  <g class="p-arm" style="transform-origin:-6px -160px"><path d="M-6-164q-30-4-34 20q24 8 40-8z" fill="#f48fb1" ${st} stroke-width="3"/></g>
  <g class="p-head" style="transform-origin:30px -170px">
    <path d="M34-160q30-30 6-70q-20-30 10-50" fill="none" stroke="${O}" stroke-width="20" stroke-linecap="round"/><path d="M34-160q30-30 6-70q-20-30 10-50" fill="none" stroke="#f8a5c2" stroke-width="13" stroke-linecap="round"/>
    <circle cx="56" cy="-284" r="20" fill="#f8a5c2" ${st}/>
    <path d="M72-290q24 2 22 20l-8 6q0-14-16-14z" fill="#fffaf0" ${st} stroke-width="3"/><path d="M90-276l-4 12-6-6z" fill="#3a2412"/>
    <g class="p-eyes" style="transform-origin:58px -290px"><circle cx="58" cy="-290" r="4.500" fill="#3a2412"/><circle cx="59.500" cy="-292" r="1.600" fill="#fff"/></g>
    <path d="M50-298q8-6 16-2" fill="none" stroke="${O}" stroke-width="2.500"/>
    <path class="p-mouth-closed" d="M72-280h14" stroke="${O}" stroke-width="2"/>
    <g class="p-mouth-open"><path d="M72-282l16 4-16 4z" fill="#7a2f2f" stroke="${O}" stroke-width="2"/></g>
    <g class="p-ear" style="transform-origin:50px -300px"></g>
  </g>
</g>`,
};

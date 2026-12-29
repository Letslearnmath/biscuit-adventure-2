// The Moon's cast (Blip Village). Everyone is drawn with their feet at (0,0).
// Mama Zib and Papa Zib: Zibby's parents, round lavender moon aliens like Zibby but bigger,
//   each with one antenna. Mama has a pink bulb and a necklace of little stars; Papa has a blue
//   bulb, a bow tie and round glasses.
// Mayor Glorp: a tall, jolly green alien with three eyes, a star-topped hat and a gold sash.
// Zorp: the tailor of the Cosmic Closet. A teal alien with one big eye, two springy antennae
//   with stars on top and a tape measure round the neck.
// Blips: tiny round moon folk in bright colours (not puppets: blip() draws one, for the village
//   and the stacking surprise).
const O = '#5a3a22';
const st = (w = 4) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const eye = (x, y, rx = 8, ry = 10) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2d2150"/><circle cx="${x + rx * 0.35}" cy="${y - ry * 0.4}" r="${rx * 0.42}" fill="#fff"/><circle cx="${x - rx * 0.3}" cy="${y + ry * 0.35}" r="${rx * 0.2}" fill="#fff"/>`;
const cheeks = (x, y) => `<ellipse cx="${-x}" cy="${y}" rx="8" ry="4.500" fill="#ff9ec4" opacity=".7"/><ellipse cx="${x}" cy="${y}" rx="8" ry="4.500" fill="#ff9ec4" opacity=".7"/>`;
const STAR = (cx, cy, R, r = R * 0.45) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}z`;
};
export { STAR };

/** A Zib (Zibby's family): round body, one antenna. h = body height. */
function zib({ body = '#c9b3f5', deep = '#a48ae6', bulb = '#ff9ec4', h = 120, extra = '', face = '' }) {
  const ry = h / 2, cy = -ry - 8, w = ry * 1.02;
  return `
<g class="p-breathe">
  <ellipse cx="0" cy="0" rx="${w * 0.8}" ry="8" fill="#000" opacity=".12"/>
  <g class="p-ear zib-antenna" style="transform-origin:0px ${cy - ry + 4}px">
    <path d="M0 ${cy - ry + 4}q-6-26 8-42" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="9" cy="${cy - ry - 40}" r="11" fill="${bulb}" ${st(3.5)}/><circle cx="6" cy="${cy - ry - 44}" r="3.500" fill="#fff" opacity=".7"/>
  </g>
  <ellipse cx="${-w * 0.42}" cy="-6" rx="${w * 0.3}" ry="10" fill="${deep}" ${st(3.5)}/>
  <ellipse cx="${w * 0.42}" cy="-6" rx="${w * 0.3}" ry="10" fill="${deep}" ${st(3.5)}/>
  <ellipse cx="${-w - 4}" cy="${cy + 6}" rx="10" ry="20" transform="rotate(22 ${-w - 4} ${cy + 6})" fill="${deep}" ${st(3.5)}/>
  <ellipse cx="0" cy="${cy}" rx="${w}" ry="${ry}" fill="${body}" ${st()}/>
  <ellipse cx="${-w * 0.35}" cy="${cy - ry * 0.5}" rx="${w * 0.28}" ry="${ry * 0.16}" fill="#fff" opacity=".4"/>
  ${extra}
  <g class="p-arm" style="transform-origin:${w - 4}px ${cy}px"><ellipse cx="${w + 4}" cy="${cy + 6}" rx="10" ry="20" transform="rotate(-22 ${w + 4} ${cy + 6})" fill="${deep}" ${st(3.5)}/></g>
  <g class="p-head" style="transform-origin:0px ${cy}px">
    <g class="p-eyes" style="transform-origin:0px ${cy - ry * 0.2}px">${eye(-w * 0.32, cy - ry * 0.2, 10, 13)}${eye(w * 0.32, cy - ry * 0.2, 10, 13)}</g>
    ${cheeks(w * 0.58, cy + ry * 0.1)}
    ${face}
    <path class="p-mouth-closed" d="M-10 ${cy + ry * 0.16}q10 9 20 0" fill="none" ${st(3.5)}/>
    <g class="p-mouth-open"><ellipse cx="0" cy="${cy + ry * 0.2}" rx="9" ry="8" fill="#7a2f5f" ${st(3.5)}/></g>
  </g>
</g>`;
}

export const MAMA_ZIB = {
  id: 'mamaZib',
  voice: { pitch: 1.4, rate: 1.0 },
  markup: zib({ bulb: '#ff9ec4', h: 128,
    extra: `<path d="M-46-44q46 24 92 0" fill="none" stroke="#ffd54a" stroke-width="4"/>${[-32, -16, 0, 16, 32].map((x) => `<path d="${STAR(x, -32 - (32 - Math.abs(x)) * 0.0 - Math.abs(x) * 0.25 + 2, 7)}" fill="#ffe27a" ${st(2)}/>`).join('')}` }),
};

export const PAPA_ZIB = {
  id: 'papaZib',
  voice: { pitch: 0.85, rate: 0.95 },
  markup: zib({ body: '#b9a6f2', deep: '#9078de', bulb: '#7fc8ff', h: 140,
    extra: `<path d="M-16-48l16 10 16-10v20l-16-10-16 10z" fill="#e2473b" ${st(3)}/><circle cx="0" cy="-38" r="4.500" fill="#b8322a" ${st(2)}/>`,
    face: `<g fill="none" stroke="${O}" stroke-width="4"><circle cx="-23" cy="-92" r="17"/><circle cx="23" cy="-92" r="17"/><path d="M-6-92h12"/></g>` }),
};

export const MAYOR_GLORP = {
  id: 'mayorGlorp',
  voice: { pitch: 0.75, rate: 0.92 },
  markup: `
<g class="p-breathe">
  <ellipse cx="0" cy="0" rx="56" ry="9" fill="#000" opacity=".12"/>
  <path d="M-30-6q-4-10 6-12h14v14zM30-6q4-10-6-12h-14v14z" fill="#4f9d52" ${st(3.5)}/>
  <ellipse cx="-62" cy="-96" rx="12" ry="26" transform="rotate(24 -62 -96)" fill="#62b865" ${st(3.5)}/>
  <path d="M-56-14q-12-150 56-156q68 6 56 156q-56 16-112 0z" fill="#7fd07a" ${st()}/>
  <ellipse cx="0" cy="-60" rx="34" ry="40" fill="#b9eaa8"/>
  <path d="M-50-120l100 82" stroke="${O}" stroke-width="20" stroke-linecap="round"/><path d="M-50-120l100 82" stroke="#ffd54a" stroke-width="13" stroke-linecap="round"/>
  <path d="${STAR(10, -80, 11)}" fill="#fff3a0" ${st(2.5)}/>
  <g class="p-arm" style="transform-origin:54px -110px"><ellipse cx="64" cy="-96" rx="12" ry="26" transform="rotate(-24 64 -96)" fill="#62b865" ${st(3.5)}/></g>
  <g class="p-head" style="transform-origin:0px -140px">
    <g class="p-eyes" style="transform-origin:0px -134px">${eye(-24, -132, 8, 10)}${eye(0, -142, 9, 11)}${eye(24, -132, 8, 10)}</g>
    ${cheeks(36, -112)}
    <path class="p-mouth-closed" d="M-16-108q16 12 32 0" fill="none" ${st(3.5)}/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-104" rx="12" ry="10" fill="#7a2f2f" ${st(3.5)}/></g>
    <g class="p-hat">
      <ellipse cx="0" cy="-166" rx="40" ry="9" fill="#3a3f6b" ${st(3.5)}/>
      <path d="M-24-168v-36h48v36z" fill="#4a4f86" ${st(3.5)}/><path d="M-24-178h48" stroke="#ffd54a" stroke-width="6"/>
      <path d="${STAR(0, -218, 12)}" fill="#ffd54a" ${st(2.5)}/>
    </g>
  </g>
</g>`,
};

export const ZORP = {
  id: 'zorp',
  voice: { pitch: 1.2, rate: 1.1 },
  markup: `
<g class="p-breathe">
  <ellipse cx="0" cy="0" rx="46" ry="8" fill="#000" opacity=".12"/>
  ${[-1, 1].map((s) => `<g class="p-ear" style="transform-origin:${s * 16}px -128px"><path d="M${s * 16}-128q${s * 6}-30 ${s * 24}-40" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    <path d="${STAR(s * 42, -170, 11)}" fill="#ffd54a" ${st(2.5)}/></g>`).join('')}
  <path d="M-24-4l-4-14h18v14zM24-4l4-14h-18v14z" fill="#2a9d93" ${st(3.5)}/>
  <ellipse cx="-50" cy="-70" rx="10" ry="22" transform="rotate(20 -50 -70)" fill="#2a9d93" ${st(3.5)}/>
  <path d="M-46-14q-10-116 46-118q56 2 46 118q-46 14-92 0z" fill="#4fd0c4" ${st()}/>
  <ellipse cx="0" cy="-48" rx="26" ry="28" fill="#bff0ea"/>
  <!-- tape measure round the neck -->
  <path d="M-40-88q40 18 80 0" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M-40-88q40 18 80 0" fill="none" stroke="#ffd54a" stroke-width="7" stroke-linecap="round"/>
  <path d="M-30-84v4M-18-80v4M-6-78v4M6-78v4M18-80v4M30-84v4" stroke="${O}" stroke-width="2"/>
  <path d="M30-84q8 30-2 56" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M30-84q8 30-2 56" fill="none" stroke="#ffd54a" stroke-width="7" stroke-linecap="round"/>
  <g class="p-arm" style="transform-origin:44px -84px"><ellipse cx="52" cy="-70" rx="10" ry="22" transform="rotate(-20 52 -70)" fill="#2a9d93" ${st(3.5)}/></g>
  <g class="p-head" style="transform-origin:0px -100px">
    <g class="p-eyes" style="transform-origin:0px -104px"><ellipse cx="0" cy="-104" rx="22" ry="20" fill="#fff" ${st(3.5)}/>${eye(2, -104, 11, 13)}</g>
    ${cheeks(32, -90)}
    <path class="p-mouth-closed" d="M-10-80q10 8 20 0" fill="none" ${st(3.5)}/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-78" rx="9" ry="7" fill="#7a2f5f" ${st(3.5)}/></g>
  </g>
</g>`,
};

/** A Blip: a tiny round moon person (about 56 tall), bottom at (0,0). */
export const BLIP_COLORS = ['#ffb3c7', '#9be7ff', '#ffe27a', '#b9f0a8', '#ffc58a', '#d9c7ff'];
export const blip = (c, k = 0) => `<g>
  <ellipse cx="0" cy="0" rx="22" ry="5" fill="#000" opacity=".12"/>
  <path d="M0-48q-2-12 6-18" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/><circle cx="7" cy="-68" r="5" fill="#fff3a0" ${st(2.5)}/>
  <path d="M-26-2q-4-46 26-48q30 2 26 48q-26 6-52 0z" fill="${c}" ${st(3.5)}/>
  ${k % 2 ? `${eye(-9, -28, 5, 6.500)}${eye(9, -28, 5, 6.500)}` : `${eye(0, -30, 7, 8.500)}`}
  <path d="M-6-16q6 5 12 0" fill="none" ${st(2.5)}/></g>`;

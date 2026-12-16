// Zibby: a tiny, round, lavender moon alien with one bobbing antenna and big shiny eyes.
// Speaks in chirps and a few happy words. Drawn with its bottom at (0,0); about 80 units tall.
const O = '#5a3a22', LAV = '#c9b3f5', DEEP = '#a48ae6';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const ZIBBY = {
  id: 'zibby',
  voice: { pitch: 2, rate: 1.15 },
  markup: `
<g class="p-breathe">
  <g class="p-ear zib-antenna" style="transform-origin:0px -64px">
    <path d="M0-64q-4-18 6-30" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
    <circle class="zib-bulb" cx="7" cy="-97" r="8" fill="#ffe27a" ${st} stroke-width="3"/>
  </g>
  <ellipse cx="-16" cy="-4" rx="11" ry="6" fill="${DEEP}" ${st} stroke-width="3"/>
  <ellipse cx="16" cy="-4" rx="11" ry="6" fill="${DEEP}" ${st} stroke-width="3"/>
  <ellipse cx="0" cy="-34" rx="34" ry="32" fill="${LAV}" ${st}/>
  <ellipse cx="-12" cy="-50" rx="10" ry="6" fill="#fff" opacity=".45"/>
  <ellipse cx="-33" cy="-30" rx="7" ry="11" transform="rotate(25 -33 -30)" fill="${DEEP}" ${st} stroke-width="3"/>
  <g class="p-arm" style="transform-origin:30px -36px"><ellipse cx="34" cy="-30" rx="7" ry="11" transform="rotate(-25 34 -30)" fill="${DEEP}" ${st} stroke-width="3"/></g>
  <g class="p-head" style="transform-origin:0px -40px">
    <g class="p-eyes" style="transform-origin:0px -38px">
      <ellipse cx="-12" cy="-38" rx="8" ry="10" fill="#2d2150"/><circle cx="-9" cy="-42" r="3.4" fill="#fff"/><circle cx="-14" cy="-34" r="1.6" fill="#fff"/>
      <ellipse cx="12" cy="-38" rx="8" ry="10" fill="#2d2150"/><circle cx="15" cy="-42" r="3.4" fill="#fff"/><circle cx="10" cy="-34" r="1.6" fill="#fff"/>
    </g>
    <ellipse cx="-22" cy="-24" rx="6" ry="3.5" fill="#ff9ec4" opacity=".75"/><ellipse cx="22" cy="-24" rx="6" ry="3.5" fill="#ff9ec4" opacity=".75"/>
    <path class="p-mouth-closed" d="M-6-22q6 6 12 0" fill="none" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-20" rx="6" ry="5" fill="#7a2f5f" ${st} stroke-width="3"/></g>
  </g>
</g>`,
};

/** Zibby's teacup home on the windowsill (cup only; Zibby's puppet sits in it). (0,0) = cup bottom. */
export const TEACUP = (front) => front
  ? `<path d="M-46-44h92q-4 44-46 44t-46-44z" fill="#fff3f8" ${st}/><path d="M-40-30q40 10 80 0" fill="none" stroke="#ff9ec4" stroke-width="5" stroke-linecap="round"/>
     <circle cx="-20" cy="-18" r="4" fill="#ff9ec4"/><circle cx="0" cy="-14" r="4" fill="#9be7ff"/><circle cx="20" cy="-18" r="4" fill="#ff9ec4"/>
     <path d="M46-38q24-2 20 16q-4 12-24 10" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M46-38q24-2 20 16q-4 12-24 10" fill="none" stroke="#fff3f8" stroke-width="4" stroke-linecap="round"/>`
  : `<ellipse cx="0" cy="-44" rx="46" ry="9" fill="#d9c7e6" ${st}/>`;

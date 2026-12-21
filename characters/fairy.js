// The Fairy Garden cast.
// Queen Thistle: a cheerful fairy queen in a thistle-purple dress with a spiky thistle crown and
// big dragonfly wings. She hovers; (0,0) is the ground below her, like Fennimore.
// fairyArt(): the little garden fairies, centred on (0,0) and about 44 units tall, with
// fluttering wings. They come in six colours (one per fairy, see FAIRY_COLORS).
const O = '#5a3a22';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const SKIN = '#f6d6b8', DRESS = '#9a6ad0', DRESS2 = '#7a4fb0', HAIR = '#f2c14e';

const wing = (side) => `<g class="p-wing" style="transform-origin:${side * 10}px -112px;animation-duration:.18s">
  <path d="M${side * 10} -112q${side * 70} -70 ${side * 96} -30q${side * 6} 36 ${-side * 96} 36z" fill="#e6f6ff" opacity=".85" ${st} stroke-width="3"/>
  <path d="M${side * 10} -104q${side * 60} 30 ${side * 70} 54q${-side * 34} 16 ${-side * 70} -46z" fill="#f3e6ff" opacity=".85" ${st} stroke-width="3"/></g>`;

export const THISTLE = {
  id: 'thistle',
  voice: { pitch: 1.3, rate: 1.0 },
  markup: `
<g class="bob" style="animation-duration:2.600s">
<g class="p-breathe">
  <ellipse cx="0" cy="-2" rx="34" ry="7" fill="#000" opacity=".12"/>
  <circle cx="0" cy="-110" r="96" fill="url(#glowGold)" opacity=".5"/>
  ${wing(-1)}${wing(1)}
  <!-- dress: a thistle-flower skirt -->
  <path d="M-12-70l-46 54q22 14 58 14t58-14l-46-54z" fill="${DRESS}" ${st}/>
  <path d="M-40-30q10 10 20 0q10 10 20 0q10 10 20 0q10 10 20 0" fill="none" stroke="${DRESS2}" stroke-width="3"/>
  <path d="M-58-16l8-12 10 14 10-14 10 14 10-14 10 14 10-14 10 14 10-14 8 12" fill="none" ${st} stroke-width="3"/>
  <path d="M-16-112q16-6 32 0l-4 44h-24z" fill="#6dbb5a" ${st}/>
  <path d="M-10-14v12M10-14v12" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
  <!-- arms; the right one holds a thistle wand -->
  <path d="M-16-104q-22 14-28 34" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M-16-104q-22 14-28 34" fill="none" stroke="${SKIN}" stroke-width="7" stroke-linecap="round"/>
  <g class="p-arm" style="transform-origin:16px -104px">
    <path d="M16-104q22 8 30 26" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M16-104q22 8 30 26" fill="none" stroke="${SKIN}" stroke-width="7" stroke-linecap="round"/>
    <path d="M46-76l10-50" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
    <path d="M50-128q-8-2-6-10h24q2 8-6 10z" fill="#6dbb5a" ${st} stroke-width="2.500"/><path d="M49-138q-2-14 9-16q11 2 9 16z" fill="#c38cf0" ${st} stroke-width="2.500"/>
  </g>
  <g class="p-head" style="transform-origin:0px -120px">
    <path d="M-30-150q-6-34 30-36q36 2 30 36q4 22-6 34h-48q-10-12-6-34z" fill="${HAIR}" ${st}/>
    <circle cx="0" cy="-142" r="26" fill="${SKIN}" ${st}/>
    <path d="M-26-150q10-20 26-18q16-2 26 18q-14-8-26-6q-12-2-26 6z" fill="${HAIR}" ${st} stroke-width="3"/>
    <!-- thistle crown: three purple thistle heads on green cups -->
    ${[[-16, -170, -14], [0, -176, 0], [16, -170, 14]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y + 8})"><path d="M${x - 8} ${y + 4}q8 10 16 0l-2-10h-12z" fill="#6dbb5a" ${st} stroke-width="2.500"/>
      <path d="M${x - 8} ${y - 6}l-2-10 5 4 2-8 3 7 3-7 2 8 5-4-2 10z" fill="#c38cf0" ${st} stroke-width="2.500"/></g>`).join('')}
    <g class="p-eyes" style="transform-origin:0px -144px">
      <ellipse cx="-9" cy="-144" rx="4" ry="5.5" fill="#3a2412"/><circle cx="-7.500" cy="-146" r="1.600" fill="#fff"/>
      <ellipse cx="9" cy="-144" rx="4" ry="5.5" fill="#3a2412"/><circle cx="10.500" cy="-146" r="1.600" fill="#fff"/>
    </g>
    <circle cx="-17" cy="-134" r="5" fill="#ff9e9e" opacity=".7"/><circle cx="17" cy="-134" r="5" fill="#ff9e9e" opacity=".7"/>
    <path class="p-mouth-closed" d="M-7-130q7 6 14 0" fill="none" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><path d="M-7-132q7 12 14 0z" fill="#7a2f2f" ${st} stroke-width="2.500"/></g>
  </g>
</g></g>`,
};

export const FAIRY_COLORS = ['#ff9ec4', '#7fe0ff', '#b6ff7a', '#ffd54a', '#c79bff', '#ffa04a'];
/** A little garden fairy, centred on (0,0), about 44 tall (before any scale). */
export const fairyArt = (c = FAIRY_COLORS[0]) => `<circle r="26" fill="url(#glowGold)" opacity=".8"/>
  <g class="p-wing" style="transform-origin:0px -4px;animation-duration:.1s"><path d="M0-4q-26-24-30-4q2 14 30 4zM0-4q26-24 30-4q-2 14-30 4z" fill="#eefaff" opacity=".85" stroke="${O}" stroke-width="2"/></g>
  <path d="M-8 14l8-18 8 18q-8 5-16 0z" fill="${c}" stroke="${O}" stroke-width="2.500" stroke-linejoin="round"/>
  <circle cx="0" cy="-10" r="8" fill="${SKIN}" stroke="${O}" stroke-width="2.500"/>
  <path d="M-8-12q2-10 8-10t8 10q-4-5-8-4q-4-1-8 4z" fill="${c}" stroke="${O}" stroke-width="2"/>
  <circle cx="-3" cy="-10" r="1.400" fill="#3a2412"/><circle cx="3" cy="-10" r="1.400" fill="#3a2412"/>`;

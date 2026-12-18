// The Lighthouse and Ocean cast (Captain Clementine lives in clementine.js).
// Each puppet is drawn facing the viewer with its feet at (0,0), using the shared part classes
// (p-breathe, p-head, p-eyes, p-ear, p-arm, p-tail, p-mouth-open/closed) so they blink,
// breathe and talk like everyone else.
const O = '#5a3a22';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3a2412"/><circle cx="${x + 2}" cy="${y - 2}" r="${r / 3}" fill="#fff"/>`;

// Walter the Walrus, keeper of Coral Cove Aquarium. Big, round and gentle, with a bow tie,
// a little blue cap and very fine whiskers.
const W = '#b88a70', WD = '#946a52', WL = '#dcb9a0';
export const WALTER = {
  id: 'walter',
  voice: { pitch: 0.7, rate: 0.85 },
  markup: `
<g class="p-breathe">
  <path d="M-60-6q-30 4-36 0q10-16 36-18zM60-6q30 4 36 0q-10-16-36-18z" fill="${WD}" ${st}/>
  <path d="M-78-4q-20-130 78-138q98 8 78 138q-78 14-156 0z" fill="${W}" ${st}/>
  <ellipse cx="0" cy="-58" rx="48" ry="46" fill="${WL}"/>
  <ellipse cx="-74" cy="-60" rx="16" ry="30" transform="rotate(20 -74 -60)" fill="${WD}" ${st}/>
  <g class="p-arm" style="transform-origin:70px -82px"><ellipse cx="76" cy="-60" rx="16" ry="30" transform="rotate(-20 76 -60)" fill="${WD}" ${st}/></g>
  <g class="p-head" style="transform-origin:0px -132px">
    <path d="M-58-176q0-40 58-40q58 0 58 40v38q0 30-58 30q-58 0-58-30z" fill="${W}" ${st}/>
    <g class="p-eyes" style="transform-origin:0px -182px">${eye(-24, -182)}${eye(24, -182)}</g>
    <path d="M-34-196q8-5 16-1M34-196q-8-5-16-1" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    <path class="p-mouth-closed" d="M-8-130q8 5 16 0" fill="none" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-128" rx="9" ry="6" fill="#7a2f2f" ${st} stroke-width="3"/></g>
    <path d="M-16-136q-4 40 2 50M16-136q4 40-2 50" fill="#fffaf0" stroke="${O}" stroke-width="3"/>
    <path d="M-16-136l-4 46h10zM16-136l4 46H10z" fill="#fffaf0" ${st} stroke-width="3"/>
    <ellipse cx="-18" cy="-148" rx="22" ry="16" fill="${WL}" ${st} stroke-width="3"/><ellipse cx="18" cy="-148" rx="22" ry="16" fill="${WL}" ${st} stroke-width="3"/>
    <ellipse cx="0" cy="-162" rx="12" ry="8" fill="${O}"/>
    ${[-1, 1].map((s) => [0, 8, 16].map((d) => `<path d="M${s * 36} ${-150 + d / 2}l${s * 30} ${d - 6}" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`).join('')).join('')}
    ${[[-26, -150], [-14, -144], [-24, -140], [14, -144], [26, -150], [24, -140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.800" fill="${O}"/>`).join('')}
    <path d="M-40-208q40-26 80 0v10h-80z" fill="#3f7fc4" ${st}/><path d="M-48-200h96" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M-48-200h96" stroke="#2f5f9f" stroke-width="3" stroke-linecap="round"/>
    <g class="p-ear" style="transform-origin:-52px -186px"><circle cx="-54" cy="-188" r="6" fill="${WD}" ${st} stroke-width="3"/></g>
    <g class="p-ear" style="transform-origin:52px -186px"><circle cx="54" cy="-188" r="6" fill="${WD}" ${st} stroke-width="3"/></g>
  </g>
  <path d="M-22-104l22 10-22 10zM22-104l-22 10 22 10z" fill="#e2473b" ${st} stroke-width="3"/><circle cx="0" cy="-94" r="6" fill="#c33" ${st} stroke-width="2.500"/>
</g>`,
};

// Sandy the Hermit Crab, who looks after the tide pools. Red, quick and cheerful, living in
// a pink spiral shell. Eyes on stalks; her big claw waves (p-arm).
const C = '#e2563b', CL = '#f08a6a';
export const SANDY = {
  id: 'sandy',
  voice: { pitch: 1.35, rate: 1.05 },
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:0px -40px">
    <path d="M-62-22q-10-70 50-82q66-6 72 50q2 40-40 52q-60 10-82-20z" fill="#ffc2d4" ${st}/>
    <path d="M-12-104q40 6 46 46q0 30-30 34q-26 0-28-24q0-16 16-18" fill="none" stroke="#e57b98" stroke-width="5" stroke-linecap="round"/>
    <path d="M-44-90q-10 30 10 60" fill="none" stroke="#e57b98" stroke-width="4" stroke-linecap="round"/>
  </g>
  ${[-1, 1].map((s) => `<path d="M${s * 22}-10l${s * 26} 10M${s * 30}-16l${s * 28} 6" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M${s * 22}-10l${s * 26} 10M${s * 30}-16l${s * 28} 6" stroke="${C}" stroke-width="4" stroke-linecap="round"/>`).join('')}
  <path d="M-40-8q-6-36 40-38q46 2 40 38q-40 10-80 0z" fill="${C}" ${st}/>
  <g transform="translate(-52,-26)"><path d="M0 0q-18-4-22-20q8-12 20-6q-4 10 8 12z" fill="${C}" ${st} stroke-width="3"/></g>
  <g class="p-arm" style="transform-origin:44px -24px"><path d="M40-24q22-8 26-28" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M40-24q22-8 26-28" fill="none" stroke="${C}" stroke-width="5" stroke-linecap="round"/>
    <path d="M66-52q-18-10-10-30q14-10 26 0q-12 4-10 12q12-2 16 6q-6 14-22 12z" fill="${CL}" ${st} stroke-width="3"/></g>
  <g class="p-head" style="transform-origin:0px -40px">
    <path d="M-14-42v-34M14-42v-34" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M-14-42v-34M14-42v-34" stroke="${C}" stroke-width="3.500" stroke-linecap="round"/>
    <g class="p-eyes" style="transform-origin:0px -82px"><circle cx="-14" cy="-82" r="11" fill="#fffaf0" ${st} stroke-width="3"/><circle cx="14" cy="-82" r="11" fill="#fffaf0" ${st} stroke-width="3"/>${eye(-12, -82, 5)}${eye(16, -82, 5)}</g>
    <path class="p-mouth-closed" d="M-9-28q9 6 18 0" fill="none" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-27" rx="7" ry="5" fill="#7a2f2f" ${st} stroke-width="2.500"/></g>
    <circle cx="-24" cy="-30" r="5" fill="#ff9e9e" opacity=".7"/><circle cx="24" cy="-30" r="5" fill="#ff9e9e" opacity=".7"/>
    <g class="p-ear" style="transform-origin:-20px -44px"><path d="M-20-44q-14-8-22-24" fill="none" stroke="${O}" stroke-width="2.500" stroke-linecap="round"/></g>
    <g class="p-ear" style="transform-origin:20px -44px"><path d="M20-44q14-8 22-24" fill="none" stroke="${O}" stroke-width="2.500" stroke-linecap="round"/></g>
  </g>
</g>`,
};

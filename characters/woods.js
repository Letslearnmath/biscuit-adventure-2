// The Witch Hut cast. Drawn facing the viewer with feet at (0,0), using the shared part
// classes (p-breathe, p-head, p-eyes, p-ear, p-arm, p-mouth-open/closed).
const O = '#5a3a22';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3a2412"/><circle cx="${x + 2}" cy="${y - 2}" r="${r / 3}" fill="#fff"/>`;

// Hazel the Hedgehog Witch: giggly and kind, round and small, with spines all round her back,
// a starry purple dress, and a pointy hat far too tall for her that flops over at the tip.
const SP = '#7a5434', SPD = '#5e3f24', FACE = '#f1d3a6', DRESS = '#7a4fb0', HAT = '#4b3a8c';
const spines = Array.from({ length: 13 }, (_, i) => {
  const a = Math.PI * (0.95 + (i / 12) * 1.1), r0 = 62, r1 = 88;
  const x0 = Math.cos(a - 0.12) * r0, y0 = Math.sin(a - 0.12) * r0, x2 = Math.cos(a + 0.12) * r0, y2 = Math.sin(a + 0.12) * r0;
  const x1 = Math.cos(a) * r1, y1 = Math.sin(a) * r1;
  return `M${x0.toFixed(1)} ${(y0 - 96).toFixed(1)}L${x1.toFixed(1)} ${(y1 - 96).toFixed(1)}L${x2.toFixed(1)} ${(y2 - 96).toFixed(1)}`;
}).join('');
export const HAZEL = {
  id: 'hazel',
  voice: { pitch: 1.25, rate: 1.0 },
  markup: `
<g class="p-breathe">
  <!-- spines behind everything -->
  <path d="${spines}z" fill="${SPD}" ${st}/>
  <ellipse cx="0" cy="-96" rx="66" ry="62" fill="${SP}" ${st}/>
  <path d="M-14-6l-6 6h18zM14-6l6 6h-18z" fill="#3a2412" ${st} stroke-width="3"/>
  <!-- starry dress -->
  <path d="M-50-6q-6-60 22-82h56q28 22 22 82z" fill="${DRESS}" ${st}/>
  ${[[-24, -40], [18, -24], [6, -62], [-30, -18]].map(([x, y]) => `<path d="M${x} ${y - 7}l2 5 6 1-4 4 1 6-5-3-5 3 1-6-4-4 6-1z" fill="#ffd54a"/>`).join('')}
  <g class="p-arm" style="transform-origin:-38px -74px"><path d="M-38-74q-28 10-34 36" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M-38-74q-28 10-34 36" fill="none" stroke="${DRESS}" stroke-width="10" stroke-linecap="round"/><circle cx="-72" cy="-36" r="9" fill="${FACE}" ${st} stroke-width="3"/></g>
  <path d="M38-74q26 12 30 36" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M38-74q26 12 30 36" fill="none" stroke="${DRESS}" stroke-width="10" stroke-linecap="round"/><circle cx="68" cy="-36" r="9" fill="${FACE}" ${st} stroke-width="3"/>
  <g class="p-head" style="transform-origin:0px -96px">
    <path d="M-44-120q-6-46 44-50q50 4 44 50q-4 30-44 34q-40-4-44-34z" fill="${FACE}" ${st}/>
    <g class="p-ear" style="transform-origin:-40px -150px"><circle cx="-42" cy="-152" r="10" fill="${FACE}" ${st} stroke-width="3"/><circle cx="-42" cy="-152" r="4" fill="#e8a07a"/></g>
    <g class="p-ear" style="transform-origin:40px -150px"><circle cx="42" cy="-152" r="10" fill="${FACE}" ${st} stroke-width="3"/><circle cx="42" cy="-152" r="4" fill="#e8a07a"/></g>
    <g class="p-eyes" style="transform-origin:0px -132px">${eye(-17, -132)}${eye(17, -132)}</g>
    <path d="M-12-118q12 14 24 0q-4-8-12-8t-12 8z" fill="#f6e2c0" ${st} stroke-width="3"/>
    <ellipse cx="0" cy="-120" rx="7" ry="5" fill="#3a2412"/>
    <path class="p-mouth-closed" d="M-9-104q9 7 18 0" fill="none" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><path d="M-9-106q9 14 18 0z" fill="#7a2f2f" ${st} stroke-width="3"/></g>
    <circle cx="-28" cy="-112" r="7" fill="#ff9e9e" opacity=".7"/><circle cx="28" cy="-112" r="7" fill="#ff9e9e" opacity=".7"/>
    <!-- the too-tall hat: brim, a tall cone that bends over, a gold band with a star -->
    <ellipse cx="0" cy="-160" rx="62" ry="13" fill="${HAT}" ${st}/>
    <path d="M-34-164q8-80 30-130q18-20 46-10q-26-2-34 16q-10 50-8 124z" fill="${HAT}" ${st}/>
    <path d="M-32-176q30 8 64 0l-1-14q-30 8-62 0z" fill="#ffd54a" ${st} stroke-width="3"/>
    <path d="M0-192l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff3a0" ${st} stroke-width="2"/>
    <circle cx="42" cy="-304" r="7" fill="#ffd54a" ${st} stroke-width="3"/>
  </g>
</g>`,
};

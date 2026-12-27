// The Sky Islands cast.
// Nimbus: a little cloud lamb who keeps the cloud bridges tidy. A fluffy white cloud body, a soft
//   grey face, tiny hooves and a rainbow ribbon. Feet at (0,0).
// Professor Quill: an owl inventor in the Sky Workshop. Round brown owl, big round glasses,
//   a red bow tie and a tool belt with a spanner. Feet at (0,0).
const O = '#5a3a22';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

/** A puff of cloud made of circles: [[dx, dy, r], ...] around (x, y). */
const puff = (x, y, circles, fill = '#ffffff') => `${circles.map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="${fill}" ${st}/>`).join('')}
  ${circles.map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r - 3}" fill="${fill}"/>`).join('')}`;

export const NIMBUS = {
  id: 'nimbus',
  voice: { pitch: 1.45, rate: 1.0 },
  markup: `
<g class="p-breathe">
  <ellipse cx="0" cy="-2" rx="50" ry="8" fill="#000" opacity=".12"/>
  <!-- legs -->
  ${[-28, -10, 12, 30].map((x) => `<path d="M${x} -36v32" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M${x} -36v30" stroke="#8a8f9c" stroke-width="7" stroke-linecap="round"/>`).join('')}
  <!-- the cloud body -->
  ${puff(0, -66, [[-40, 4, 26], [-14, -14, 30], [18, -12, 30], [42, 6, 24], [0, 12, 30]])}
  <!-- rainbow ribbon -->
  <path d="M-28-92q28 14 56 0" fill="none" stroke="#e2473b" stroke-width="6"/><path d="M-28-86q28 14 56 0" fill="none" stroke="#ffd54a" stroke-width="6"/><path d="M-28-80q28 14 56 0" fill="none" stroke="#5bb6f0" stroke-width="6"/>
  <g class="p-head" style="transform-origin:-40px -96px">
    ${puff(-48, -128, [[-10, -14, 14], [12, -16, 14], [0, -22, 14]])}
    <g class="p-ear" style="transform-origin:-74px -118px"><ellipse cx="-80" cy="-114" rx="14" ry="7" transform="rotate(20 -80 -114)" fill="#8a8f9c" ${st} stroke-width="3"/></g>
    <g class="p-ear" style="transform-origin:-22px -118px"><ellipse cx="-16" cy="-114" rx="14" ry="7" transform="rotate(-20 -16 -114)" fill="#8a8f9c" ${st} stroke-width="3"/></g>
    <ellipse cx="-48" cy="-108" rx="24" ry="27" fill="#a3a8b4" ${st}/>
    <g class="p-eyes" style="transform-origin:-48px -112px">
      <ellipse cx="-57" cy="-112" rx="4.500" ry="6" fill="#3a2412"/><circle cx="-55.500" cy="-114" r="1.800" fill="#fff"/>
      <ellipse cx="-39" cy="-112" rx="4.500" ry="6" fill="#3a2412"/><circle cx="-37.500" cy="-114" r="1.800" fill="#fff"/>
    </g>
    <circle cx="-64" cy="-100" r="5" fill="#ff9e9e" opacity=".7"/><circle cx="-32" cy="-100" r="5" fill="#ff9e9e" opacity=".7"/>
    <ellipse cx="-48" cy="-98" rx="5" ry="3.500" fill="${O}"/>
    <path class="p-mouth-closed" d="M-54-91q6 5 12 0" fill="none" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><path d="M-54-92q6 11 12 0z" fill="#7a2f2f" ${st} stroke-width="2.500"/></g>
  </g>
  <g class="p-tail" style="transform-origin:46px -66px">${puff(56, -70, [[0, 0, 12]])}</g>
</g>`,
};

export const QUILL = {
  id: 'quill',
  voice: { pitch: 0.85, rate: 0.95 },
  markup: `
<g class="p-breathe">
  <ellipse cx="0" cy="-2" rx="52" ry="9" fill="#000" opacity=".12"/>
  <!-- feet -->
  <path d="M-26-6l-8 6M-22-6v8M-18-6l8 6M18-6l-8 6M22-6v8M26-6l8 6" stroke="#e8a33a" stroke-width="6" stroke-linecap="round"/>
  <!-- body -->
  <path d="M-56-60q-4-80 56-84q60 4 56 84q-4 56-56 56t-56-56z" fill="#9a6a44" ${st}/>
  <path d="M-32-64q0-52 32-52t32 52q0 50-32 50t-32-50z" fill="#f0d9b5"/>
  ${[[-14, -86], [8, -80], [-4, -60], [16, -56], [-16, -40], [6, -34]].map(([x, y]) => `<path d="M${x - 7} ${y}q7 7 14 0" fill="none" stroke="#c9a77a" stroke-width="3" stroke-linecap="round"/>`).join('')}
  <!-- tool belt with a spanner -->
  <path d="M-54-34q54 18 108 0v14q-54 18-108 0z" fill="#6b4425" ${st} stroke-width="3.500"/><rect x="-10" y="-30" width="20" height="16" rx="3" fill="#ffd54a" ${st} stroke-width="3"/>
  <g transform="translate(36,-24) rotate(20)"><rect x="-4" y="0" width="8" height="34" rx="3" fill="#cfd4dc" ${st} stroke-width="3"/><path d="M-10 34h20l-4 12h-4l-2-6-2 6h-4z" fill="#cfd4dc" ${st} stroke-width="3"/></g>
  <!-- wings -->
  <path d="M-54-96q-24 30-10 74q14-6 18-30z" fill="#7a4f30" ${st}/>
  <g class="p-arm" style="transform-origin:52px -96px"><path d="M54-96q24 30 10 74q-14-6-18-30z" fill="#7a4f30" ${st}/></g>
  <g class="p-head" style="transform-origin:0px -128px">
    <path d="M-50-130q-8-40 4-58l20 22q26-10 52 0l20-22q12 18 4 58q-8 26-50 26t-50-26z" fill="#9a6a44" ${st}/>
    <!-- round glasses -->
    <circle cx="-20" cy="-140" r="19" fill="#fffaf0" ${st}/><circle cx="20" cy="-140" r="19" fill="#fffaf0" ${st}/>
    <circle cx="-20" cy="-140" r="22" fill="none" stroke="#c9a15a" stroke-width="4"/><circle cx="20" cy="-140" r="22" fill="none" stroke="#c9a15a" stroke-width="4"/><path d="M-2-142h4" stroke="#c9a15a" stroke-width="4"/>
    <g class="p-eyes" style="transform-origin:0px -140px">
      <circle cx="-20" cy="-140" r="8" fill="#3a2412"/><circle cx="-17" cy="-143" r="3" fill="#fff"/>
      <circle cx="20" cy="-140" r="8" fill="#3a2412"/><circle cx="23" cy="-143" r="3" fill="#fff"/>
    </g>
    <path d="M-30-170q30-10 60 0" fill="none" stroke="#7a4f30" stroke-width="5" stroke-linecap="round"/>
    <path class="p-mouth-closed" d="M-8-118l8 12 8-12z" fill="#e8a33a" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><path d="M-8-120l8 8 8-8z" fill="#e8a33a" ${st} stroke-width="3"/><path d="M-7-110l7 8 7-8z" fill="#e8a33a" ${st} stroke-width="3"/></g>
  </g>
  <!-- bow tie -->
  <path d="M0-100l-18-10v20zM0-100l18-10v20z" fill="#e2473b" ${st} stroke-width="3"/><circle cx="0" cy="-100" r="5" fill="#e2473b" ${st} stroke-width="3"/>
</g>`,
};

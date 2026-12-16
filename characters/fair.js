// Meadow Hills folk: Mo and Jo (twin raccoons at the lemonade stand), Pepper the Porcupine
// (popcorn cart), Gran Goose (pie stand) and Dot the Dalmatian (runs the carnival).
// Each is drawn with its feet at (0,0), using the standard puppet part classes.
const O = '#5a3a22';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const eyes = (y, dx = 15, r = 6.5) => `<g class="p-eyes" style="transform-origin:0px ${y}px">
  <circle cx="${-dx}" cy="${y}" r="${r}" fill="#3a2412"/><circle cx="${-dx + 2}" cy="${y - 2.5}" r="2.3" fill="#fff"/>
  <circle cx="${dx}" cy="${y}" r="${r}" fill="#3a2412"/><circle cx="${dx + 2}" cy="${y - 2.5}" r="2.3" fill="#fff"/></g>`;
const mouth = (y) => `<path class="p-mouth-closed" d="M-8 ${y}q8 6 16 0" fill="none" ${st} stroke-width="3.5"/>
  <g class="p-mouth-open"><ellipse cx="0" cy="${y + 2}" rx="7" ry="5.5" fill="#7a2f2f" ${st} stroke-width="3"/></g>`;

/** A twin raccoon. Mo wears a yellow cap, Jo a pink bow. */
const raccoon = (id, accent, bow) => ({
  id,
  voice: { pitch: id === 'mo' ? 1.2 : 1.3, rate: 1.08 },
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:-36px -30px"><path d="M-34-26q-50 0-58-44" fill="none" stroke="${O}" stroke-width="26" stroke-linecap="round"/>
    <path d="M-34-26q-50 0-58-44" fill="none" stroke="#8d8d98" stroke-width="18" stroke-linecap="round"/>
    <path d="M-62-30l-8-12M-80-46l-10-6" stroke="#4a4a52" stroke-width="8" stroke-linecap="round"/></g>
  <ellipse cx="-16" cy="-7" rx="15" ry="8" fill="#4a4a52" ${st}/><ellipse cx="16" cy="-7" rx="15" ry="8" fill="#4a4a52" ${st}/>
  <path d="M-36-12q-8-70 36-74q44 4 36 74q-36 10-72 0z" fill="#9b9ba6" ${st}/>
  <ellipse cx="0" cy="-38" rx="18" ry="24" fill="#e6e2da"/>
  <ellipse cx="-36" cy="-48" rx="9" ry="17" transform="rotate(16 -36 -48)" fill="#4a4a52" ${st}/>
  <g class="p-arm" style="transform-origin:34px -62px"><ellipse cx="36" cy="-48" rx="9" ry="17" transform="rotate(-16 36 -48)" fill="#4a4a52" ${st}/></g>
  <g class="p-head" style="transform-origin:0px -86px">
    <g class="p-ear" style="transform-origin:-28px -134px"><path d="M-44-128l2-26 24 14z" fill="#9b9ba6" ${st}/></g>
    <g class="p-ear" style="transform-origin:28px -134px"><path d="M44-128l-2-26-24 14z" fill="#9b9ba6" ${st}/></g>
    <ellipse cx="0" cy="-112" rx="44" ry="36" fill="#9b9ba6" ${st}/>
    <path d="M-40-118q20-16 40 2q20-18 40-2q-6 22-20 18q-12-2-20 6q-8-8-20-6q-14 4-20-18z" fill="#3a3a44"/>
    ${eyes(-114)}
    <path d="M-20-96q20 18 40 0q-6 12-20 12t-20-12z" fill="#f4f1ea"/>
    <ellipse cx="0" cy="-100" rx="6" ry="4.5" fill="${O}"/>
    ${mouth(-92)}
    ${bow ? `<path d="M10-146l16-10v20zM10-146l-16-10v20z" fill="${accent}" ${st} stroke-width="3"/><circle cx="10" cy="-146" r="5" fill="${accent}" ${st} stroke-width="2.5"/>`
    : `<path d="M-34-138q34-30 68 0z" fill="${accent}" ${st}/><path d="M24-138h28" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M24-138h26" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>`}
  </g>
</g>`,
});
export const MO = raccoon('mo', '#ffd54a', false);
export const JO = raccoon('jo', '#ff9ec4', true);

export const PEPPER = {
  id: 'pepper',
  voice: { pitch: 1.05, rate: 0.95 },
  markup: `
<g class="p-breathe">
  <ellipse cx="-16" cy="-6" rx="16" ry="8" fill="#a8713f" ${st}/><ellipse cx="16" cy="-6" rx="16" ry="8" fill="#a8713f" ${st}/>
  <path d="M-62-20l-20-24 22 2-18-30 26 10-6-34 24 22 4-34 18 30 14-30 6 34 22-20-4 32 24-8-16 28 22 4-20 22z" fill="#6e4a32" ${st}/>
  <path d="M-46-12q-8-76 46-80q54 4 46 80q-46 12-92 0z" fill="#8a5e3e" ${st}/>
  <ellipse cx="0" cy="-36" rx="24" ry="28" fill="#f0d9b5"/>
  <path d="M-24-40h48v30h-48z" fill="#e2473b" ${st} stroke-width="3"/><path d="M-24-30h48M-12-40v30M0-40v30M12-40v30" stroke="#fffaf0" stroke-width="3"/>
  <ellipse cx="-44" cy="-50" rx="9" ry="17" transform="rotate(16 -44 -50)" fill="#a8713f" ${st}/>
  <g class="p-arm" style="transform-origin:42px -64px"><ellipse cx="44" cy="-50" rx="9" ry="17" transform="rotate(-16 44 -50)" fill="#a8713f" ${st}/></g>
  <g class="p-head" style="transform-origin:0px -88px">
    <path d="M-40-118l-18-26 24 6-4-30 22 22 8-28 12 28 18-24 2 30 22-12-12 28 22 4-24 16z" fill="#6e4a32" ${st}/>
    <g class="p-ear" style="transform-origin:-30px -118px"><circle cx="-34" cy="-118" r="9" fill="#a8713f" ${st}/></g>
    <g class="p-ear" style="transform-origin:30px -118px"><circle cx="34" cy="-118" r="9" fill="#a8713f" ${st}/></g>
    <ellipse cx="0" cy="-108" rx="36" ry="30" fill="#f0d9b5" ${st}/>
    ${eyes(-112, 13, 6)}
    <ellipse cx="-22" cy="-98" rx="6" ry="4" fill="#f2a58e" opacity=".7"/><ellipse cx="22" cy="-98" rx="6" ry="4" fill="#f2a58e" opacity=".7"/>
    <ellipse cx="0" cy="-100" rx="6" ry="4.5" fill="${O}"/>
    ${mouth(-92)}
  </g>
</g>`,
};

export const GRAN = {
  id: 'gran',
  voice: { pitch: 1.1, rate: 0.82 },
  markup: `
<g class="p-breathe">
  <path d="M-14 0v-18M14 0v-18" stroke="#f6a52c" stroke-width="6" stroke-linecap="round"/><path d="M-26 0h22M4 0h22" stroke="#f6a52c" stroke-width="7" stroke-linecap="round"/>
  <g class="p-tail" style="transform-origin:-40px -50px"><path d="M-44-50q-26-10-24-28q14 4 30 16z" fill="#fffaf0" ${st}/></g>
  <ellipse cx="0" cy="-56" rx="48" ry="40" fill="#fffaf0" ${st}/>
  <path d="M-36-44q36 30 72 0v26q-36 22-72 0z" fill="#9fc7e8" ${st} stroke-width="3"/><path d="M-20-30l6 6M0-26l6 6M20-30l6 6" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>
  <path d="M-46-60q-20 10-14 30q12-4 20-18z" fill="#f4efe6" ${st}/>
  <g class="p-arm" style="transform-origin:40px -70px"><path d="M46-60q20 10 14 30q-12-4-20-18z" fill="#f4efe6" ${st}/></g>
  <g class="p-head" style="transform-origin:0px -96px">
    <path d="M-10-90q-6-30 8-60" fill="none" stroke="${O}" stroke-width="30" stroke-linecap="round"/>
    <path d="M-10-90q-6-30 8-60" fill="none" stroke="#fffaf0" stroke-width="22" stroke-linecap="round"/>
    <circle cx="4" cy="-158" r="26" fill="#fffaf0" ${st}/>
    <path d="M26-160l26 6-26 8z" fill="#f6a52c" ${st} stroke-width="3"/>
    <g class="p-eyes" style="transform-origin:10px -164px"><circle cx="10" cy="-164" r="4.5" fill="#3a2412"/><circle cx="11.5" cy="-166" r="1.6" fill="#fff"/></g>
    <circle cx="10" cy="-164" r="10" fill="none" stroke="${O}" stroke-width="2.5"/><path d="M0-164h-10" stroke="${O}" stroke-width="2.5"/>
    <path class="p-mouth-closed" d="M28-150h20" stroke="${O}" stroke-width="2.5"/>
    <g class="p-mouth-open"><path d="M28-152l22 4-22 6z" fill="#e8902c" ${st} stroke-width="2"/></g>
    <g class="p-ear" style="transform-origin:-6px -180px"><path d="M-22-176q10-20 30-10q-8-16-30-8z" fill="#c6dff2" ${st} stroke-width="3"/><circle cx="-14" cy="-182" r="5" fill="#ff7a9a" ${st} stroke-width="2"/></g>
  </g>
</g>`,
};

export const DOT = {
  id: 'dot',
  voice: { pitch: 1.2, rate: 1.05 },
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:-34px -36px"><path d="M-34-36q-30-10-30-40" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M-34-36q-30-10-30-40" fill="none" stroke="#fffaf0" stroke-width="8" stroke-linecap="round"/></g>
  <ellipse cx="-16" cy="-7" rx="15" ry="8" fill="#fffaf0" ${st}/><ellipse cx="16" cy="-7" rx="15" ry="8" fill="#fffaf0" ${st}/>
  <path d="M-38-12q-8-76 38-80q46 4 38 80q-38 10-76 0z" fill="#e2473b" ${st}/>
  <path d="M-20-88h40l-6 40h-28z" fill="#fffaf0" ${st} stroke-width="3"/><circle cx="0" cy="-60" r="5" fill="#ffd54a" ${st} stroke-width="2"/>
  <path d="M-38-60h76" stroke="#ffd54a" stroke-width="6"/>
  <ellipse cx="-40" cy="-52" rx="9" ry="18" transform="rotate(16 -40 -52)" fill="#fffaf0" ${st}/>
  <g class="p-arm" style="transform-origin:38px -66px"><ellipse cx="40" cy="-52" rx="9" ry="18" transform="rotate(-16 40 -52)" fill="#fffaf0" ${st}/><circle cx="44" cy="-46" r="4" fill="#333"/></g>
  <g class="p-head" style="transform-origin:0px -90px">
    <g class="p-ear" style="transform-origin:-36px -130px"><path d="M-34-136q-24 4-22 40q14 0 24-24z" fill="#333" ${st}/></g>
    <g class="p-ear" style="transform-origin:36px -130px"><path d="M34-136q24 4 22 40q-14 0-24-24z" fill="#333" ${st}/></g>
    <ellipse cx="0" cy="-118" rx="40" ry="36" fill="#fffaf0" ${st}/>
    <circle cx="-22" cy="-134" r="6" fill="#333"/><circle cx="18" cy="-142" r="5" fill="#333"/><circle cx="26" cy="-104" r="4" fill="#333"/><circle cx="-28" cy="-104" r="4" fill="#333"/>
    ${eyes(-120, 14, 6)}
    <ellipse cx="0" cy="-102" rx="16" ry="11" fill="#fffaf0" ${st} stroke-width="3"/>
    <ellipse cx="0" cy="-108" rx="7" ry="5" fill="#333"/>
    ${mouth(-98)}
    <path d="M-30-150l30-26 30 26z" fill="#e2473b" ${st}/><circle cx="0" cy="-178" r="6" fill="#ffd54a" ${st} stroke-width="2.5"/><path d="M-24-152h48" stroke="#ffd54a" stroke-width="5"/>
  </g>
</g>`,
};

// The Mermaid Palace cast. Everyone floats gently (the .bob group), drawn with their lowest
// point at (0,0).
// Sir Bubbles: a round yellow pufferfish guard with a silver helmet, a red plume and a trident.
// Queen Pearla: a mer-seal (grey seal top, teal mermaid tail) with a pearl necklace. Her crown is
//   lost; the .pearla-crown group is shown once Biscuit brings it back.
// Shelby: a hermit crab with a pink spiral shell and a fashion scarf, keeper of the Boutique.
// Inky: a purple octopus painter with a beret; she dyes clothes with her own ink.
const O = '#5a3a22';
const st = (w = 4) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const eyes = (x1, x2, y, rx = 7, ry = 9.5) => `<g class="p-eyes" style="transform-origin:${(x1 + x2) / 2}px ${y}px">
  <ellipse cx="${x1}" cy="${y}" rx="${rx}" ry="${ry}" fill="#3a2412"/><circle cx="${x1 + 2.5}" cy="${y - 3.5}" r="${rx * 0.42}" fill="#fff"/>
  <ellipse cx="${x2}" cy="${y}" rx="${rx}" ry="${ry}" fill="#3a2412"/><circle cx="${x2 + 2.5}" cy="${y - 3.5}" r="${rx * 0.42}" fill="#fff"/></g>`;

export const SIR_BUBBLES = {
  id: 'sirBubbles',
  voice: { pitch: 0.85, rate: 0.95 },
  markup: `
<g class="bob" style="animation-duration:2.6s"><g class="p-breathe">
  <ellipse cx="0" cy="0" rx="40" ry="7" fill="#000" opacity=".1"/>
  <g class="p-tail" style="transform-origin:46px -86px"><path d="M44-86l34-26q6 26 0 52z" fill="#f6b23c" ${st()}/></g>
  <circle cx="0" cy="-86" r="58" fill="#ffd54a" ${st()}/>
  <ellipse cx="0" cy="-64" rx="38" ry="26" fill="#fff3c4"/>
  ${[[-56, -110], [-62, -80], [-50, -50], [56, -110], [62, -80], [50, -50], [-30, -40], [30, -40], [0, -32]].map(([x, y]) => `<path d="M${x} ${y}l${x < 0 ? -12 : x > 0 ? 12 : 0} ${y < -60 ? -4 : 8}" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`).join('')}
  <path d="M-52-84q-18 6-18 20q14 2 24-8z" fill="#f6b23c" ${st(3)}/>
  <g class="p-arm" style="transform-origin:50px -80px">
    <path d="M52-84q20 4 22 18q-14 4-24-6z" fill="#f6b23c" ${st(3)}/>
    <path d="M70-170v150" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M70-170v150" stroke="#cfd4dc" stroke-width="4" stroke-linecap="round"/>
    <path d="M56-186v14q0 10 14 10t14-10v-14M70-190v26" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/>
    <path d="M56-186v14q0 10 14 10t14-10v-14M70-190v26" fill="none" stroke="#ffd54a" stroke-width="4" stroke-linecap="round"/>
  </g>
  <g class="p-head" style="transform-origin:0px -86px">
    <path d="M-44-120q4-40 44-42q40 2 44 42q-44 10-88 0z" fill="#cfd4dc" ${st()}/>
    <path d="M-46-118q46 12 92 0" fill="none" stroke="#9aa1ad" stroke-width="6"/>
    <path d="M0-160q-6-30 14-40q24 0 30 18q-18-8-26 4q-8 6-18 18z" fill="#e2473b" ${st(3)}/>
    ${eyes(-20, 20, -98, 8, 10)}
    <ellipse cx="-32" cy="-80" rx="7" ry="4.500" fill="#f7a58c" opacity=".7"/><ellipse cx="32" cy="-80" rx="7" ry="4.500" fill="#f7a58c" opacity=".7"/>
    <ellipse class="p-mouth-closed" cx="0" cy="-74" rx="7" ry="6" fill="#f27a8a" ${st(3)}/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-72" rx="10" ry="10" fill="#7a2f2f" ${st(3)}/></g>
  </g>
</g></g>`,
};

export const PEARLA = {
  id: 'pearla',
  voice: { pitch: 1.15, rate: 0.95 },
  markup: `
<g class="p-breathe">
  <g class="p-tail" style="transform-origin:10px -30px">
    <path d="M-30-70q-10 50 20 64q30 10 54-6" fill="none" stroke="${O}" stroke-width="40" stroke-linecap="round"/>
    <path d="M-30-70q-10 50 20 64q30 10 54-6" fill="none" stroke="#3fb3a8" stroke-width="32" stroke-linecap="round"/>
    ${[[-24, -50], [-12, -26], [10, -14], [32, -14]].map(([x, y]) => `<path d="M${x - 7} ${y}q7 7 14 0" fill="none" stroke="#2a8a80" stroke-width="2.500"/>`).join('')}
    <path d="M48-10q20-26 46-18q-10 12-4 24q-22-2-42-6z" fill="#5fd0c4" ${st()}/>
  </g>
  <path d="M-42-60q-8-70 42-80q50 10 42 80q-42 18-84 0z" fill="#9aa1ad" ${st()}/>
  <ellipse cx="0" cy="-72" rx="26" ry="34" fill="#cfd4dc"/>
  <path d="M-40-64q40 16 80 0" fill="none" stroke="#3fb3a8" stroke-width="6" opacity=".7"/>
  <path d="M-40-80q-26 10-30 30q16 4 30-12z" fill="#8a909c" ${st(3)}/>
  <g class="p-arm" style="transform-origin:38px -90px"><path d="M40-80q26 10 30 30q-16 4-30-12z" fill="#8a909c" ${st(3)}/></g>
  ${Array.from({ length: 9 }, (_, i) => { const t = i / 8; return `<circle cx="${(-26 + 52 * t).toFixed(1)}" cy="${(-120 + 30 * t * (1 - t) * 4 * 0.5).toFixed(1)}" r="${i === 4 ? 6.5 : 4.500}" fill="#fffaf0" ${st(2)}/>`; }).join('')}
  <g class="p-head" style="transform-origin:0px -130px">
    <ellipse cx="0" cy="-168" rx="44" ry="38" fill="#9aa1ad" ${st()}/>
    <ellipse cx="0" cy="-150" rx="24" ry="16" fill="#cfd4dc"/>
    ${eyes(-17, 17, -174, 9, 11)}
    <path d="M-6-160h12l-6 6z" fill="#3a2412"/>
    <path d="M-24-150l-26-4M-24-146l-24 5M24-150l26-4M24-146l24 5" stroke="${O}" stroke-width="2" stroke-linecap="round" opacity=".6"/>
    <ellipse cx="-30" cy="-156" rx="7" ry="4.500" fill="#f7a58c" opacity=".6"/><ellipse cx="30" cy="-156" rx="7" ry="4.500" fill="#f7a58c" opacity=".6"/>
    <path class="p-mouth-closed" d="M-8-148q4 5 8 0q4 5 8 0" fill="none" ${st(3)}/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-145" rx="8" ry="7" fill="#7a2f2f" ${st(3)}/></g>
    <g class="pearla-crown" style="display:none">
      <path d="M-30-198l-2-26 12 12 10-24 10 20 10-20 10 24 12-12-2 26q-30 10-60 0z" fill="#ffd54a" ${st(3.5)}/>
      <circle cx="0" cy="-206" r="6" fill="#f27a8a" ${st(2.5)}/><circle cx="-18" cy="-204" r="4" fill="#5fd0c4" ${st(2)}/><circle cx="18" cy="-204" r="4" fill="#5fd0c4" ${st(2)}/>
    </g>
  </g>
</g>`,
};

export const SHELBY = {
  id: 'shelby',
  voice: { pitch: 1.2, rate: 1.05 },
  markup: `
<g class="p-breathe">
  <ellipse cx="0" cy="0" rx="60" ry="8" fill="#000" opacity=".1"/>
  ${[-44, -30, 30, 44].map((x) => `<path d="M${x * 0.6} -30q${x * 0.4}-4 ${x * 0.7} 30" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M${x * 0.6} -30q${x * 0.4}-4 ${x * 0.7} 30" fill="none" stroke="#f0703c" stroke-width="5" stroke-linecap="round"/>`).join('')}
  <g class="p-tail" style="transform-origin:0px -60px">
    <path d="M-40-40q-30-60 14-96q50-30 74 14q20 46-26 76z" fill="#f49ac1" ${st()}/>
    <path d="M-8-90q0-26 24-24q22 4 18 26q-4 20-26 16q-14-4-12-18q2-10 12-8" fill="none" stroke="#d9608f" stroke-width="5" stroke-linecap="round"/>
  </g>
  <ellipse cx="0" cy="-40" rx="38" ry="26" fill="#f0703c" ${st()}/>
  <path d="M-36-38q-34-2-36 18q22 10 34-6" fill="#f0703c" ${st(3.5)}/>
  <path d="M-62-24q-10-14-2-24l10 8z" fill="#f0703c" ${st(3)}/>
  <g class="p-arm" style="transform-origin:34px -40px"><path d="M36-38q34-8 40 12q-20 12-36-2" fill="#f0703c" ${st(3.5)}/><path d="M70-30q10-16 2-26l-10 8z" fill="#f0703c" ${st(3)}/></g>
  <path d="M-28-56q28 12 56 0l2 10q-30 14-60 0z" fill="#9b6bd1" ${st(3)}/><path d="M18-50q4 16 0 26h10q4-14 0-26z" fill="#9b6bd1" ${st(3)}/>
  <g class="p-head" style="transform-origin:0px -60px">
    <path d="M-16-58v-40M16-58v-40" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M-16-58v-40M16-58v-40" stroke="#f0703c" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-16" cy="-104" r="13" fill="#fffaf0" ${st(3.5)}/><circle cx="16" cy="-104" r="13" fill="#fffaf0" ${st(3.5)}/>
    ${eyes(-14, 18, -104, 6, 7.5)}
    <path d="M-28-118q4-6 10-6M28-118q-4-6-10-6" stroke="${O}" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path class="p-mouth-closed" d="M-8-36q8 7 16 0" fill="none" ${st(3)}/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-34" rx="8" ry="6" fill="#7a2f2f" ${st(3)}/></g>
  </g>
</g>`,
};

export const INKY = {
  id: 'inky',
  voice: { pitch: 1.3, rate: 1.05 },
  markup: `
<g class="bob" style="animation-duration:3.2s"><g class="p-breathe">
  <ellipse cx="0" cy="0" rx="54" ry="8" fill="#000" opacity=".1"/>
  ${[[-46, 1], [-26, -1], [-6, 1], [16, -1], [36, 1]].map(([x, f]) => `<path d="M${x + 6}-50q${f * 6} 24 ${-f * 4} 40q-6 8 4 10" fill="none" stroke="${O}" stroke-width="17" stroke-linecap="round"/><path d="M${x + 6}-50q${f * 6} 24 ${-f * 4} 40q-6 8 4 10" fill="none" stroke="#9b6bd1" stroke-width="10" stroke-linecap="round"/>`).join('')}
  <g class="p-arm" style="transform-origin:40px -60px">
    <path d="M40-62q30-4 40-30" fill="none" stroke="${O}" stroke-width="17" stroke-linecap="round"/><path d="M40-62q30-4 40-30" fill="none" stroke="#9b6bd1" stroke-width="10" stroke-linecap="round"/>
    <path d="M80-92l10-34" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M80-92l10-34" stroke="#c98f5a" stroke-width="4" stroke-linecap="round"/>
    <path d="M86-128q4-14 10-12q4 8-4 16z" fill="#4a90d9" ${st(2.5)}/>
  </g>
  <g class="p-head" style="transform-origin:0px -60px">
    <path d="M-50-56q-8-84 50-86q58 2 50 86q-50 16-100 0z" fill="#9b6bd1" ${st()}/>
    <circle cx="-26" cy="-106" r="6" fill="#b48ae0"/><circle cx="30" cy="-116" r="4" fill="#b48ae0"/><circle cx="18" cy="-128" r="3" fill="#b48ae0"/>
    <path d="M-46-128q20-30 60-22q20 4 26 16q-40-6-86 6z" fill="#e2473b" ${st(3.5)}/><path d="M6-146l4-10" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    ${eyes(-18, 18, -90, 8, 10)}
    <ellipse cx="-32" cy="-72" rx="7" ry="4.500" fill="#f7a58c" opacity=".7"/><ellipse cx="32" cy="-72" rx="7" ry="4.500" fill="#f7a58c" opacity=".7"/>
    <path class="p-mouth-closed" d="M-10-70q10 9 20 0" fill="none" ${st(3)}/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-68" rx="9" ry="7" fill="#7a2f2f" ${st(3)}/></g>
  </g>
</g></g>`,
};

/** A seahorse facing right, standing on its curled tail at (0,0). */
export const seahorse = (body = '#ffb347', fin = '#ffd54a') => `
  <path d="M-6-44q-10 26 6 36q14 6 12-8q-2-8-10-4" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round"/>
  <path d="M-6-44q-10 26 6 36q14 6 12-8q-2-8-10-4" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
  <path d="M-6-86q-16-4-18 10q8 6 18-2z" fill="${fin}" ${st(3)}/>
  <path d="M-4-122q14-6 18 8l22 0q6 5 0 10l-20 2q18 22 6 52q-6 14-20 14q-14-4-12-24q-12-34 6-62z" fill="${body}" ${st(3.5)}/>
  <path d="M-6-122l-2-10 8 6 4-10 4 12" fill="${fin}" ${st(2.5)}/>
  <path d="M4-84q10 4 16 0M0-70q10 4 16 0M-2-56q10 4 14 0" fill="none" stroke="${O}" stroke-width="2" opacity=".45"/>
  <circle cx="6" cy="-110" r="5" fill="#3a2412"/><circle cx="7.500" cy="-112" r="1.800" fill="#fff"/>`;

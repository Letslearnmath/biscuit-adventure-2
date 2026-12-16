// Clover the Rabbit, who runs Sprout's Seed Shop. Soft grey-brown fur, long ears
// (one flops over), green gardening apron with a seed packet in the pocket. Feet at (0,0).
const O = '#5a3a22', FUR = '#c9b29a', LIGHT = '#f4e8da';
const st = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export const CLOVER = {
  id: 'clover',
  voice: { pitch: 1.35, rate: 1.0 },
  markup: `
<g class="p-breathe">
  <ellipse cx="-20" cy="-8" rx="20" ry="10" fill="${FUR}" ${st}/><ellipse cx="20" cy="-8" rx="20" ry="10" fill="${FUR}" ${st}/>
  <g class="p-tail" style="transform-origin:-44px -40px"><circle cx="-50" cy="-38" r="14" fill="#fffaf0" ${st}/></g>
  <path d="M-44-12q-10-86 44-92q54 6 44 92q-44 12-88 0z" fill="${FUR}" ${st}/>
  <path d="M-30-14q-4-62 30-66q34 4 30 66q-30 8-60 0z" fill="#7cc26a" ${st}/>
  <rect x="-16" y="-44" width="32" height="22" rx="5" fill="#5aa04f" ${st} stroke-width="3"/>
  <rect x="-8" y="-56" width="16" height="20" rx="3" fill="#ffd54a" ${st} stroke-width="2.5"/><circle cx="0" cy="-48" r="4" fill="#ff7a9a"/>
  <ellipse cx="-44" cy="-56" rx="10" ry="20" transform="rotate(14 -44 -56)" fill="${FUR}" ${st}/>
  <g class="p-arm" style="transform-origin:42px -72px"><ellipse cx="44" cy="-56" rx="10" ry="20" transform="rotate(-14 44 -56)" fill="${FUR}" ${st}/></g>
  <g class="p-head" style="transform-origin:0px -100px">
    <g class="p-ear" style="transform-origin:-16px -150px"><path d="M-26-146q-14-70 2-82q16 10 10 82z" fill="${FUR}" ${st}/><path d="M-20-152q-8-46 0-62q8 12 4 62z" fill="#f9c0c8"/></g>
    <g class="p-ear" style="transform-origin:16px -150px"><path d="M14-148q10-40 48-50q8 14-30 56z" fill="${FUR}" ${st}/><path d="M22-152q12-26 34-36q-2 10-26 40z" fill="#f9c0c8"/></g>
    <ellipse cx="0" cy="-128" rx="40" ry="34" fill="${FUR}" ${st}/>
    <ellipse cx="0" cy="-114" rx="20" ry="14" fill="${LIGHT}"/>
    <g class="p-eyes" style="transform-origin:0px -134px">
      <circle cx="-15" cy="-134" r="6.5" fill="#3a2412"/><circle cx="-13" cy="-136.5" r="2.3" fill="#fff"/>
      <circle cx="15" cy="-134" r="6.5" fill="#3a2412"/><circle cx="17" cy="-136.5" r="2.3" fill="#fff"/>
    </g>
    <ellipse cx="-26" cy="-118" rx="6" ry="4" fill="#f2a58e" opacity=".7"/><ellipse cx="26" cy="-118" rx="6" ry="4" fill="#f2a58e" opacity=".7"/>
    <path d="M-5-122h10l-5 6z" fill="#e8707a" ${st} stroke-width="2.5"/>
    <path class="p-mouth-closed" d="M-8-110q4 5 8 0q4 5 8 0" fill="none" ${st} stroke-width="3"/>
    <g class="p-mouth-open"><ellipse cx="0" cy="-107" rx="7" ry="5.5" fill="#7a2f2f" ${st} stroke-width="3"/><rect x="-4" y="-113" width="8" height="5" fill="#fff"/></g>
    <path d="M-34-152q2-10 14-6" fill="none" stroke="#ff7a9a" stroke-width="5" stroke-linecap="round"/><circle cx="-30" cy="-156" r="6" fill="#ff7a9a" ${st} stroke-width="2.5"/><circle cx="-30" cy="-156" r="2.5" fill="#ffd54a"/>
  </g>
</g>`,
};

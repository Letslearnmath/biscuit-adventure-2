// Opening story (about a minute, plays once): a shooting star crash-lands in Biscuit's
// backyard. Inside the dented pod is Zibby, a tiny moon alien who wants to go home.
// Biscuit promises to help, and Zibby moves into a teacup on her windowsill.
// A skip button (bottom right) jumps straight to the morning.
import { S, tween, anim, wait, sparkles } from '../engine/svg.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { stopSpeech } from '../engine/speech.js';
import { setFlag } from '../engine/quests.js';
import { gotoScene } from '../engine/scenes.js';
import { BISCUIT } from '../characters/biscuit.js';
import { ZIBBY } from '../characters/zibby.js';
import { O, st, maple, tuft, biscuitHouse, stars, moon, bush } from './parts.js';

const GROUND = 648, HX = 190, POD = { x: 700, y: GROUND - 6 };

/** Zibby's dented little pod. (0,0) = bottom centre. */
export const POD_ART = `
  <ellipse cx="0" cy="0" rx="70" ry="12" fill="#3d6b3a" opacity=".5"/>
  <path d="M-58-6q-14-58 26-82q32-16 62-2q44 26 30 84z" fill="#d6dbe6" ${st} stroke-width="5"/>
  <path d="M-30-80q10-6 22-6M24-62l10 8-6 6" fill="none" stroke="#8a90a0" stroke-width="4" stroke-linecap="round"/>
  <path d="M-40-30q20 8 40 0t40 0" fill="none" stroke="#9aa2b4" stroke-width="5"/>
  <circle cx="-6" cy="-52" r="20" fill="#9be7ff" ${st}/><path d="M-16-60q6-6 14-4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <path d="M-58-6l-18 10M58-6l18 10" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
  <circle cx="34" cy="-84" r="6" fill="#ff7a6a" ${st} stroke-width="3"/>`;

export const intro = {
  ui: 'title',
  actors: [{ def: BISCUIT, x: 330, y: GROUND, scale: 0.82, dir: 1 }],
  art: () => `
    <rect width="1024" height="768" fill="url(#skyNight)"/>${stars(28, 330)}
    ${moon(860, 120, 64)}
    <path d="M0 520q200-90 430-30t594-50v328H0z" fill="#3f5a52"/>
    <path d="M0 ${GROUND - 40}q260-46 520-14t504-22v196H0z" fill="#4c7a50"/>
    <path d="M0 ${GROUND + 26}q300-22 1024-6v100H0z" fill="#6e6a52"/>
    ${maple(930, GROUND - 6, 1.5, 0.6)}${bush(520, GROUND - 20, 0.8, '#4f8f4a')}
    ${biscuitHouse(HX, GROUND, 236, 170, '#e9dcc2', '#3f7f74', '#c9784a', '#ffe9a0')}
    <g id="star" style="display:none"><path d="M0 0l-140-70" stroke="#fff3b0" stroke-width="10" stroke-linecap="round" opacity=".6"/><circle r="24" fill="url(#glowGold)"/><circle r="11" fill="#fff8d6" stroke="#ffd54a" stroke-width="4"/></g>
    <g id="pod" style="display:none" transform="translate(${POD.x},${POD.y})">
      <g id="pod-hatch">${POD_ART}</g>
      <g id="smoke">${[0, 1, 2].map((i) => `<g class="puff" style="transform-origin:${20 + i * 14}px -96px;animation-delay:-${i * 1.6}s"><circle cx="${20 + i * 14}" cy="-96" r="12" fill="#c9c4d6" opacity=".8"/></g>`).join('')}</g>
    </g>
    <g id="slot-zibby"></g>
    <g id="slot-biscuit"></g>
    ${tuft(560, GROUND + 4, 0.3)}${tuft(820, GROUND + 14, 1.1)}${tuft(40, GROUND + 10, 1.6)}
    <g id="skip" class="hot" transform="translate(950,700)"><circle r="40" fill="#fffaf0" stroke="${O}" stroke-width="5"/>
      <path d="M-20-16l18 16-18 16zM2-16l18 16-18 16z" fill="${O}"/><circle r="44" fill="transparent" pointer-events="all"/></g>`,

  async onEnter(game) {
    const root = game.root, b = game.actors.biscuit;
    let skipped = false;
    const finish = async () => {
      setFlag('introDone');
      await gotoScene('home', 'intro');
    };
    root.querySelector('#skip').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (skipped) return;
      skipped = true; stopSpeech(); sfx('pop');
      finish();
    });
    const say = async (id) => { if (!skipped) await game.say(id); return !skipped; };
    const pause = async (ms) => { await wait(ms); return !skipped; };

    if (!(await pause(500))) return;
    b.face(1); b.react('wave');
    if (!(await say('open_narr_01'))) return;
    // the shooting star
    const star = root.querySelector('#star');
    star.style.display = '';
    sfx('whoosh');
    const fly = tween(2200, (t) => {
      const x = -60 + 820 * t, y = 60 + 120 * t + 460 * t * t;
      star.setAttribute('transform', `translate(${x},${y}) rotate(${20 + 30 * t})`);
    }, (t) => t);
    say('open_narr_02');
    await wait(900);
    if (skipped) return;
    b.react('bounce');
    say('biscuit_open_star');
    await fly;
    if (skipped) return;
    star.style.display = 'none';
    stopSpeech();
    // crash!
    sfx('thud'); sfx('splash');
    const pod = root.querySelector('#pod');
    pod.style.display = '';
    sparkles(stage.fx, POD.x, POD.y - 50, 14, 120);
    anim(root, [{ transform: 'translate(0,0)' }, { transform: 'translate(-10px,6px)' }, { transform: 'translate(8px,-4px)' }, { transform: 'translate(0,0)' }], { duration: 400 });
    b.react('tilt');
    if (!(await say('open_narr_03'))) return;
    if (!(await say('biscuit_open_look'))) return;
    await b.walkTo(470);
    if (skipped) return;
    // the hatch pops and Zibby peeks out
    sfx('click');
    await anim(root.querySelector('#pod-hatch'), [{ transform: 'scale(1,1)' }, { transform: 'scale(1.08,.9)' }, { transform: 'scale(1,1)' }], { duration: 400, origin: '50% 100%' });
    sfx('boing');
    const z = game.makeActor(ZIBBY, root.querySelector('#slot-zibby'), POD.x, POD.y - 40, 1);
    z.face(-1);
    await tween(500, (t) => z.setPos(POD.x - 110 * t, POD.y - 40 + 46 * t - Math.sin(Math.PI * t) * 110, 1));
    if (skipped) return;
    sfx('blip');
    z.react('bounce');
    if (!(await say('zibby_hello'))) return;
    if (!(await say('biscuit_open_who'))) return;
    z.react('dance');
    if (!(await say('zibby_name'))) return;
    // points at the Moon, then at the broken pod
    z.face(1); z.react('wave');
    sparkles(stage.fx, 860, 120, 10, 90);
    if (!(await say('zibby_moon'))) return;
    z.react('tilt');
    if (!(await say('zibby_sad'))) return;
    z.face(-1);
    if (!(await say('biscuit_open_help'))) return;
    z.react('dance'); b.react('dance'); sfx('tada');
    if (!(await say('zibby_yay'))) return;
    if (!(await say('open_narr_04'))) return;
    if (!(await pause(300))) return;
    skipped = true;
    await finish();
  },
};

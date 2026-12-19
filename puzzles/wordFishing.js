// Word Fishing (reading: sight words) — off the end of the Dock with Captain Clementine.
// Fish with words on their sides swim slowly past. Clementine says a word and the child
// taps the fish that carries it; the line drops, the fish is caught and hops into the bucket.
//   Tier 1: pre-primer words (the, see, I ...).
//   Tier 2: first-grade words (said, was, they ...).
//   Tier 3: second-grade words (because, around, would ...).
// Biscuit reads out the word to catch (so the shared word clips are used); Clementine hosts.
// The adaptive step chooses the other fish: different first letters, then any words,
// then look-alikes (was / saw, there / their).
import { el, S, O, pick, shuffle, flash, anim, tween, sparkles, rand } from '../engine/svg.js';
import { L, Wd } from '../engine/dialogue.js';
import { sfx } from '../engine/sfx.js';
import { stage } from '../engine/stage.js';
import { SIGHT_WORDS, LOOKALIKE } from '../data/words.js';
import { CLEMENTINE } from '../characters/clementine.js';
import { glow, READ_FONT } from './kit.js';

const COLORS = [['#f6a52c', '#ffcf5a'], ['#7cc8f2', '#4a9fd0'], ['#9b7be0', '#b9a4ef'], ['#62b865', '#8fd16f'], ['#ff8a7a', '#ffc2b8']];
const LANES = [350, 440, 530, 615];
const TIP = [450, 236];                 // the tip of Clementine's rod
const BUCKET = [344, 642];
let round = null;
const recent = [];

export default {
  id: 'wordFishing',
  rounds: 5,
  skill: 'reading',
  intro: 'wf_intro',
  speaker: 'clementine',
  actors: [{ def: CLEMENTINE, x: 236, y: 650, scale: 0.76 }],

  background() {
    return `<rect width="1024" height="768" fill="url(#skyDay)"/>
      <path d="M0 270h1024v498H0z" fill="#4fa6dc"/><path d="M0 270h1024v40H0z" fill="#7cc8f2"/>
      <path d="M0 290q64-10 128 0t128 0 128 0 128 0 128 0 128 0 128 0 128 0" fill="none" stroke="#d6f1ff" stroke-width="4"/>
      ${[[600, 700], [840, 690], [700, 740]].map(([x, y]) => `<path d="M${x} ${y}q-10-40 4-70M${x + 12} ${y}q10-50-6-90" fill="none" stroke="#3f9d4a" stroke-width="8" stroke-linecap="round"/>`).join('')}
      <path d="M-10 640h400v44h-400z" fill="#c98f5a" stroke="${O}" stroke-width="4"/><path d="M70 640v44M160 640v44M250 640v44M340 640v44" stroke="#a8713f" stroke-width="3"/>
      <path d="M40 684v90M200 684v90M360 684v90" stroke="${O}" stroke-width="22"/><path d="M40 684v90M200 684v90M360 684v90" stroke="#8a5a34" stroke-width="15"/>
      <path d="M296 600L${TIP[0]} ${TIP[1]}" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M296 600L${TIP[0]} ${TIP[1]}" stroke="#c98f2c" stroke-width="5" stroke-linecap="round"/>
      <path d="M${BUCKET[0] - 34} ${BUCKET[1] - 64}h68l-8 64h-52z" fill="#cfd4dc" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M${BUCKET[0] - 34} ${BUCKET[1] - 64}q34-40 68 0" fill="none" stroke="${O}" stroke-width="4"/>`;
  },

  generate(tier, step) {
    const list = SIGHT_WORDS[tier];
    const fresh = list.filter((w) => !recent.includes(w));
    const word = pick(fresh.length ? fresh : list);
    recent.push(word); if (recent.length > 8) recent.shift();
    const n = step === 1 ? 3 : 4;
    const others = shuffle(list.filter((w) => w !== word));
    let ds;
    if (step === 1) ds = others.filter((w) => w[0].toLowerCase() !== word[0].toLowerCase());
    else if (step === 2) ds = others;
    else {
      const alike = shuffle(LOOKALIKE.filter((g) => g.includes(word)).flat().filter((w) => w !== word));
      ds = [...new Set([...alike, ...others])];
    }
    round = { tier, word, words: shuffle([word, ...ds.slice(0, n - 1)]) };
    return round;
  },

  check(a) { return a === round.word; },

  // Biscuit says the word, so the game's one set of word recordings is reused (no Clementine copies).
  prompt(r) { return { segs: [], after: (say) => say([L(r === 0 ? 'wf_q' : 'wf_q_short'), Wd(round.word, '.')], 'biscuit') }; },

  hint(level) {
    const { word, view } = round;
    if (level >= 3) return { segs: [L('wf_last')] };
    if (level === 2) return { segs: [], after: (say) => say([L('wf_here'), Wd(word, '.')], 'biscuit') };
    view.letter();
    return { segs: [], after: (say) => say([L('wf_starts'), Wd(word, '.')], 'biscuit') };
  },

  mount(layer, api) {
    const { words, word } = round;
    const right = words.indexOf(word);
    const line = el('path', { stroke: '#3a3f4b', 'stroke-width': 2.5, fill: 'none', 'pointer-events': 'none' }, layer);
    const hook = S(`<path d="M0 0v14q0 10-9 10q-7 0-8-8" fill="none" stroke="#3a3f4b" stroke-width="3.500" stroke-linecap="round"/>`, { 'pointer-events': 'none' }, layer);
    let hx = 640, hy = 300;
    const drawLine = () => { line.setAttribute('d', `M${TIP[0]} ${TIP[1]}Q${(TIP[0] + hx) / 2} ${Math.max(TIP[1], hy) - 20} ${hx} ${hy}`); hook.setAttribute('transform', `translate(${hx},${hy})`); };
    drawLine();
    let locked = false, lastTap = -1;
    const off = words.map(() => false);
    const fish = words.map((w, i) => {
      const [c, c2] = COLORS[i % COLORS.length];
      const fw = Math.max(150, 40 + w.length * 26);
      const g = el('g', { class: 'hot' }, layer);
      const body = S(`<path d="M${-fw / 2 + 6} 0l-34-30v60z" fill="${c2}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M${-fw / 2} 0q${fw * 0.2}-42 ${fw / 2}-40q${fw * 0.45} 2 ${fw / 2} 40q${-fw * 0.05} 38-${fw / 2} 40q${-fw * 0.3} 0-${fw / 2}-40z" fill="${c}" stroke="${O}" stroke-width="4"/>
        <circle cx="${fw / 2 - 22}" cy="-12" r="8" fill="#fffaf0" stroke="${O}" stroke-width="2"/><circle cx="${fw / 2 - 20}" cy="-12" r="4" fill="#3a2412"/>`, {}, g);
      S(`<rect x="${-fw / 2 + 14}" y="-24" width="${fw - 52}" height="48" rx="20" fill="#fffaf0" stroke="${O}" stroke-width="2.500"/>
        <text x="${-12}" y="13" text-anchor="middle" font-size="36" fill="#3a2412" style="font-family:${READ_FONT}">${w}</text>
        <rect x="${-fw / 2 - 34}" y="-46" width="${fw + 40}" height="92" fill="transparent" pointer-events="all"/>`, {}, g);
      const f = { g, body, w, fw, i, y: LANES[i], x: 520 + ((i * 173) % 380), vx: (i % 2 ? -1 : 1) * rand(34, 52), caught: false, dart: 0 };
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (locked || off[i] || f.caught) return;
        sfx('pop'); lastTap = i;
        api.answer(w);
      });
      anim(g, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: i * 120, fill: 'backwards' });
      return f;
    });
    // gentle swimming: each fish keeps to its lane and turns at the edges; the label never flips
    let last = performance.now();
    const loop = (now) => {
      if (!layer.isConnected) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      for (const f of fish) {
        if (f.caught) continue;
        const sp = f.dart > 0 ? 4 : 1;
        f.dart = Math.max(0, f.dart - dt);
        f.x += f.vx * dt * sp;
        const lo = 420 + f.fw / 2, hi = 960 - f.fw / 2;
        if (f.x < lo) { f.x = lo; f.vx = Math.abs(f.vx); }
        if (f.x > hi) { f.x = hi; f.vx = -Math.abs(f.vx); }
        const bob = Math.sin(now / 600 + f.i * 2) * 6;
        f.g.setAttribute('transform', `translate(${f.x.toFixed(1)},${(f.y + bob).toFixed(1)})`);
        f.body.setAttribute('transform', `scale(${f.vx > 0 ? 1 : -1},1)`);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    let bubble = null;
    round.view = {
      letter() {
        if (bubble) return;
        bubble = S(`<circle cx="330" cy="150" r="56" fill="#fffaf0" stroke="${O}" stroke-width="5"/><path d="M290 190l-30 40 50-26z" fill="#fffaf0" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
          <text x="330" y="174" text-anchor="middle" font-size="66" fill="#3a2412" style="font-family:${READ_FONT}">${word[0]}</text>`, { 'pointer-events': 'none' }, layer);
      },
    };
    return {
      wrong() {
        const f = fish[lastTap];
        if (!f) return;
        flash(f.g, 'shake', 400);
        f.dart = 0.6;
      },
      scaffold(level) {
        if (level >= 2 && !layer.querySelector('.hintglow')) {
          const f = fish[right];
          const g = glow(layer, 0, 0, f.fw / 2 + 24);
          // keep the glow on the swimming fish
          const follow = () => { if (!g.isConnected || f.caught) { g.remove(); return; } g.setAttribute('cx', f.x); g.setAttribute('cy', f.y); requestAnimationFrame(follow); };
          follow();
        }
        if (level >= 3) fish.forEach((f, i) => { if (i !== right) { f.g.classList.add('dim'); off[i] = true; } });
      },
      async celebrate() {
        locked = true;
        const f = fish[right];
        f.caught = true;
        layer.querySelectorAll('.hintglow').forEach((n) => n.remove());
        sfx('whoosh');
        const x0 = hx, y0 = hy;
        await tween(380, (t) => { hx = x0 + (f.x - x0) * t; hy = y0 + (f.y - 30 - y0) * t; drawLine(); });
        sfx('splash');
        sparkles(stage.fx, f.x, f.y, 10, 90);
        const fx = f.x, fy = f.y;
        await tween(900, (t) => {
          const x = fx + (BUCKET[0] - fx) * t, y = fy + (BUCKET[1] - 80 - fy) * t - Math.sin(Math.PI * t) * 260;
          f.g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${-200 * t}) scale(${1 - 0.6 * t})`);
          hx = x; hy = y - 30; drawLine();
        });
        sfx('splash');
        f.g.style.opacity = 0;
        await tween(300, (t) => { hx = BUCKET[0] + (640 - BUCKET[0]) * t; hy = BUCKET[1] - 110 + (300 - BUCKET[1] + 110) * t; drawLine(); });
      },
      nudge() { fish.forEach((f, i) => setTimeout(() => { f.dart = 0.4; }, i * 150)); },
    };
  },
};

/** For tests: the current round, and where each fish is right now. */
export const peek = () => round;

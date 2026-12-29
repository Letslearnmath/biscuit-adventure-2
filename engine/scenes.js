// Scene manager and screen graph. A scene (one screen of the world) is data:
//   { art(game) -> SVG markup, ui:'scene'|'title', ground, scale,
//     area:'hollow', currency?:'coins'      // which area this screen belongs to
//     underwater?:true                      // Biscuit wears her scuba mask and air tank here
//     space?:true                           // the Moon: bubble helmet on, slow floaty hops
//     exits:[ ... ]                         // the screen graph, see below
//     entries?:{ <fromSceneId>:[x,dir] }    // optional override of where Biscuit appears
//     actors:[{ def, x, y, scale, slot, when?(game) }], hotspots:[...],
//     update(root, game)   // sync art with quest flags
//     next(game)           // id of the hotspot to hint at when idle
//     onEnter(game, from)  // optional scripted arrival }
// Art may contain <g id="slot-biscuit"> / other slots to control layering.
//
// Exits. Each exit is { dir, to, rect?, walkX?, blocked?(game) -> lineId|null, soon?:lineId }
//   dir 'left' | 'right'  walk off that edge; the next screen slides in from that side.
//                         No rect needed: the edge strip of the screen is the exit.
//   dir 'up' | 'down'     a path, gate, hole or steps at `rect`; the next screen slides
//                         in from the top or bottom.
//   dir 'in' | 'out'      a door at `rect`; a circle wipe like game 1.
//   blocked(game)         return a line id to say instead of leaving (a shut gate), or null.
//   soon                  this place is not built yet: Biscuit says the line and stays.
//   go(game)              custom move instead of a plain trip to `to` (the Woods loop uses it;
//                         `to` is then only the hotspot's name).
// Biscuit's entry spot on the new screen comes from the exit that leads back where she
// came from, so every screen only lists its own exits.
// When the child does nothing for a while every exit shows a bouncing arrow.
import { game } from './game.js';
import { stage } from './stage.js';
import { el, S, clamp, tween } from './svg.js';
import { createPuppet } from './puppet.js';
import { mountHotspots, unmountHotspots, refreshHotspots, showGlow, showExitArrows } from './hotspots.js';
import { wipe } from './transitions.js';
import { uiMode } from './ui.js';
import { idle } from './idle.js';
import { saveState } from './save.js';
import { stopSpeech, setVoice } from './speech.js';
import { sfx } from './sfx.js';
import { wiggleWagon } from './inventory.js';
import { showWallet } from './wallet.js';
import { BISCUIT, rollyArt } from '../characters/biscuit.js';
import { applyOutfit, wardrobe, rollyPaint } from './wardrobe.js';

const defs = {};
let cur = null, puppets = [];
const EDGE = { left: [0, 250, 104, 430], right: [920, 250, 104, 430] };
const SLIDE = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };   // where the NEW screen comes from

export function registerScenes(map) { Object.assign(defs, map); }
export const allScenes = () => defs;
export const currentScene = () => (cur ? cur.id : null);
export const sceneDef = (id) => defs[id];

export function refreshScene() {
  if (!cur) return;
  if (cur.def.update) cur.def.update(game.root, game);
  refreshHotspots();
}

/** Turn a scene's exits into hotspots (listed first, so the scene's own hotspots sit on top). */
function exitHotspots(def) {
  return (def.exits || []).map((x, i) => {
    const rect = x.rect || EDGE[x.dir];
    const walkX = x.walkX !== undefined ? x.walkX : x.dir === 'left' ? 40 : x.dir === 'right' ? 984 : clamp(rect[0] + rect[2] / 2, 70, 954);
    return {
      id: `exit-${x.to || i}`, rect, exit: x.dir, when: x.when, walkX,
      async do(g) {
        const no = x.soon || (x.blocked && x.blocked(g));
        if (no) { if (g.biscuit) g.biscuit.react('tilt'); await g.say(no); return; }
        if (x.go) { await x.go(g); return; }
        await gotoScene(x.to, cur.id, x.dir);
      },
    };
  });
}

/** Where Biscuit appears on `def` when arriving from scene `from`. */
function entryFor(def, from) {
  if (def.entries && def.entries[from]) return def.entries[from];
  const back = (def.exits || []).find((x) => x.to === from);
  if (back) {
    if (back.dir === 'left') return [110, 1];
    if (back.dir === 'right') return [914, -1];
    const r = back.rect || [462, 0, 100, 0];
    const x = back.walkX !== undefined ? back.walkX : r[0] + r[2] / 2;
    return [x, x < 512 ? 1 : -1];
  }
  return (def.entries && def.entries.default) || [512, 1];
}

function build(id, def, from, parent) {
  const root = S(def.art(game), { id: `scene-${id}` }, parent);
  const list = [];
  const actors = {}, talkers = {};
  for (const a of def.actors || []) {
    if (a.when && !a.when(game)) continue;
    if (a.def.voice) setVoice(a.def.id, a.def.voice);
    const slot = (a.slot && root.querySelector(a.slot)) || root;
    const p = createPuppet(a.def, slot).setPos(a.x, a.y, a.scale || 1).face(a.dir || 1);
    actors[a.def.id] = talkers[a.def.id] = p;
    list.push(p);
  }
  let biscuit = null, bx = 512, by = 384;
  if (def.ground) {
    const [x, dir] = entryFor(def, from);
    const slot = root.querySelector('#slot-biscuit') || el('g', {}, root);
    const s = def.scale || 0.8;
    const rolly = S(rollyArt(rollyPaint(game.state.rolly)), { class: 'rolly' }, slot);
    const b = createPuppet(BISCUIT, slot).setPos(x, def.ground, s).face(dir);
    applyOutfit(b.node, wardrobe().worn, wardrobe().dyes, def.underwater ? 'sea' : def.space ? 'space' : false);
    // the Moon's low gravity (big slow hops) and Moon Boots (bouncy hops anywhere)
    b.gait = () => (def.space ? { hop: 170, height: 70, speed: 300 } : wardrobe().worn.feet === 'moonBoots' ? { hop: 90, height: 34 } : null);
    let rx = x - dir * 86 * s, nudge = 0, hopY = 0;
    const placeRolly = (d) => rolly.setAttribute('transform', `translate(${(rx + nudge).toFixed(1)},${(def.ground + hopY).toFixed(1)}) scale(${s * d},${s})`);
    placeRolly(dir);
    b.follow = (px, d) => { rx += (px - d * 86 * s - rx) * 0.18; placeRolly(d); };
    b.node.addEventListener('pointerdown', () => { sfx('boing'); b.react('bounce'); });
    b.rollRolly = (ms) => tween(ms, (t) => { nudge = Math.sin(t * Math.PI * 2) * 16 * s; hopY = -Math.abs(Math.sin(t * Math.PI * 4)) * 5 * s; placeRolly(b.dir); }, (t) => t);
    b.rolly = rolly;
    biscuit = talkers.biscuit = b;
    list.push(b);
    bx = x; by = def.ground - 70;
  }
  return { root, list, actors, talkers, biscuit, bx, by };
}

/**
 * Go to a screen. `how` is the exit direction used to get there:
 * 'left'/'right'/'up'/'down' slide, anything else (doors, the title, loading) is a circle wipe.
 */
export async function gotoScene(id, from = cur ? cur.id : null, how = null) {
  const def = defs[id];
  if (!def) { console.warn('Unknown scene', id); return; }
  stopSpeech();
  const slide = cur && SLIDE[how];
  const old = { root: game.root, list: puppets };

  if (!slide) {
    if (cur) {
      const b = game.biscuit;
      await wipe(false, b ? clamp(b.x, 60, 964) : 512, b ? b.y - 70 : 384);
    } else await wipe(false, 512, 384, 0);
  }
  unmountHotspots();
  if (!slide) { old.list.forEach((p) => p.destroy()); stage.scene.textContent = ''; }

  cur = { id, def };
  const n = build(id, def, from, stage.scene);
  game.root = n.root; game.actors = n.actors; game.talkers = n.talkers; game.biscuit = n.biscuit;
  puppets = n.list;

  if (def.update) def.update(n.root, game);
  mountHotspots({ ...def, sceneId: id, hotspots: [...exitHotspots(def), ...(def.hotspots || [])] }, n.root);
  if (def.area) {
    game.currentArea = def.area;
    game.currency = def.currency || 'coins';
    game.underwater = !!def.underwater;
    game.space = !!def.space;
    game.flags[`visited_${def.area}`] = true;
    if (def.area !== 'hollow') game.state.lastArea = def.area;   // the Journal opens on this page
  }
  game.flags[`seen_${id}`] = true;
  uiMode(def.ui || 'scene');
  showWallet(def.ui !== 'title');
  if (def.ui !== 'title') { game.state.scene = id; saveState(game.state); }
  armIdle();

  if (slide) {
    const [sx, sy] = slide, W = 1024, H = 768;
    sfx('whoosh');
    const put = (node, x, y) => node.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`);
    put(n.root, sx * W, sy * H);
    await tween(560, (t) => {
      if (old.root) put(old.root, -sx * W * t, -sy * H * t);
      put(n.root, sx * W * (1 - t), sy * H * (1 - t));
    });
    n.root.removeAttribute('transform');
    old.list.forEach((p) => p.destroy());
    if (old.root) old.root.remove();
  } else await wipe(true, n.bx, n.by);

  if (def.ui !== 'title' && (def.exits || []).length) flashExits();
  if (def.onEnter) await def.onEnter(game, from);
}

/** Show the exit arrows for a moment when a screen opens, so kids see where they can go. */
let flashT = null;
function flashExits() {
  clearTimeout(flashT);
  showExitArrows(true);
  flashT = setTimeout(() => showExitArrows(false), 2600);
}

/** Add a puppet to the current screen mid-scene (it is cleaned up with the screen). */
game.makeActor = (def, parent, x, y, s = 1) => {
  if (def.voice) setVoice(def.id, def.voice);
  const p = createPuppet(def, parent || game.root).setPos(x, y, s);
  game.actors[def.id] = game.talkers[def.id] = p;
  puppets.push(p);
  return p;
};

/** Rolly squeaks and rolls back and forth a little: the small wagon behind Biscuit and the wagon bar together. */
game.rollRolly = async () => {
  sfx('squeak'); setTimeout(() => sfx('squeak'), 380);
  await Promise.all([game.biscuit && game.biscuit.rollRolly ? game.biscuit.rollRolly(800) : null, wiggleWagon(800)]);
};

/** Idle hints for exploring: glow the next useful hotspot and show every exit, then a spoken nudge. */
export function armIdle() {
  idle.set(
    () => {
      if (!cur || cur.def.ui === 'title') return;
      clearTimeout(flashT);
      showExitArrows(true);
      if (cur.def.next) { const h = cur.def.next(game); if (h) showGlow(h); }
    },
    () => { if (cur && cur.def.ui !== 'title' && cur.def.next && cur.def.next(game)) game.run(() => game.say('biscuit_nudge_01')); },
  );
}

/** Hide/show the scene while a puzzle covers the stage. */
export function setSceneVisible(on) { stage.scene.style.display = on ? '' : 'none'; }

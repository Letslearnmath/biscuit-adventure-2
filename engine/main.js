// Boot: wire the engine together, register content, show the title screen.
import { game } from './game.js';
import { initStage, stage } from './stage.js';
import { loadState, saveState, finishedGame1 } from './save.js';
import { onFlagChange, flag, setFlag } from './quests.js';
import { say, registerLines, onSpeaker } from './dialogue.js';
import { onTalk, unlockSpeech, isSpeaking } from './speech.js';
import { startPreload } from './preload.js';
import { sfx, unlockAudio } from './sfx.js';
import { registerScenes, gotoScene, refreshScene } from './scenes.js';
import { registerPuzzles, runPuzzle } from './puzzles.js';
import { initInventory } from './inventory.js';
import { initWallet } from './wallet.js';
import { initUI } from './ui.js';
import { applySettings } from './parentMenu.js';
import { idle } from './idle.js';

// ---- content (add new areas here; the engine needs no changes) ----
import commonLines from '../data/dialogue/common.js';
import puzzleLines from '../data/dialogue/puzzles.js';
import hollowLines from '../data/dialogue/hollow.js';
import meadowLines from '../data/dialogue/meadowHills.js';
import zooLines from '../data/dialogue/zoo.js';
import coastLines from '../data/dialogue/coast.js';
import woodsLines from '../data/dialogue/woods.js';
import fairyLines from '../data/dialogue/fairy.js';
import harderLines from '../data/dialogue/harder.js';
import skyLines from '../data/dialogue/sky.js';
import wardrobeLines from '../data/dialogue/wardrobe.js';
import { title } from '../scenes/title.js';
import { initLockdown } from './lockdown.js';
import { intro } from '../scenes/intro.js';
import hollowScenes from '../scenes/hollow.js';
import meadowScenes from '../scenes/meadowHills.js';
import zooScenes from '../scenes/zoo.js';
import coastScenes from '../scenes/coast.js';
import woodsScenes from '../scenes/woods.js';
import fairyScenes from '../scenes/fairy.js';
import skyScenes from '../scenes/sky.js';
import mermaidScenes from '../scenes/mermaid.js';
import moonScenes from '../scenes/moon.js';
import mermaidLines from '../data/dialogue/mermaid.js';
import moonLines from '../data/dialogue/moon.js';
import extrasLines from '../data/dialogue/extras.js';
import mailSort from '../puzzles/mailSort.js';
import recipeCards from '../puzzles/recipeCards.js';
import makeChange from '../puzzles/makeChange.js';
import beeCount from '../puzzles/beeCount.js';
import signalLight from '../puzzles/signalLight.js';
import lemonadeStand from '../puzzles/lemonadeStand.js';
import popcornCart from '../puzzles/popcornCart.js';
import ringToss from '../puzzles/ringToss.js';
import duckPond from '../puzzles/duckPond.js';
import carouselSentences from '../puzzles/carouselSentences.js';
import rollerCoasterHops from '../puzzles/rollerCoasterHops.js';
import feedingTime from '../puzzles/feedingTime.js';
import penguinParade from '../puzzles/penguinParade.js';
import animalSoundMatch from '../puzzles/animalSoundMatch.js';
import tidePoolCount from '../puzzles/tidePoolCount.js';
import wordFishing from '../puzzles/wordFishing.js';
import potionBrewing from '../puzzles/potionBrewing.js';
import spellCasting from '../puzzles/spellCasting.js';
import ladybugDoubles from '../puzzles/ladybugDoubles.js';
import bluebellFamilies from '../puzzles/bluebellFamilies.js';
import sandbagBalance from '../puzzles/sandbagBalance.js';
import seahorseRace from '../puzzles/seahorseRace.js';
import sunkenLibrary from '../puzzles/sunkenLibrary.js';
import pearlPatterns from '../puzzles/pearlPatterns.js';
import cloudMap from '../puzzles/cloudMap.js';
import shapeBuilder from '../puzzles/shapeBuilder.js';
import craterCount from '../puzzles/craterCount.js';
import alienWordDecoder from '../puzzles/alienWordDecoder.js';
import starConnect from '../puzzles/starConnect.js';
import moonClock from '../puzzles/moonClock.js';

registerLines(commonLines);
registerLines(puzzleLines);
registerLines(hollowLines);
registerLines(meadowLines);
registerLines(zooLines);
registerLines(coastLines);
registerLines(woodsLines);
registerLines(fairyLines);
registerLines(harderLines);
registerLines(skyLines);
registerLines(wardrobeLines);
registerLines(mermaidLines);
registerLines(moonLines);
registerLines(extrasLines);
// the Explorer Journal lists each friend on the page of the area where Biscuit met them
onSpeaker((who) => {
  if (who === 'biscuit' || !game.state || !game.currentArea) return;
  const met = game.state.met || (game.state.met = {});
  if (!met[who]) met[who] = game.currentArea;
});
registerScenes({ title, intro, ...hollowScenes, ...meadowScenes, ...zooScenes, ...coastScenes, ...woodsScenes, ...fairyScenes, ...skyScenes, ...mermaidScenes, ...moonScenes });
registerPuzzles([mailSort, recipeCards, makeChange, beeCount, signalLight,
  lemonadeStand, popcornCart, ringToss, duckPond, carouselSentences, rollerCoasterHops,
  feedingTime, penguinParade, animalSoundMatch, tidePoolCount, wordFishing, potionBrewing, spellCasting,
  ladybugDoubles, bluebellFamilies, sandbagBalance, cloudMap, shapeBuilder,
  seahorseRace, sunkenLibrary, pearlPatterns, craterCount, alienWordDecoder, starConnect, moonClock]);

// ---- game context ----
game.state = loadState();
game.flags = game.state.flags;
game.say = say;
game.sfx = sfx;
game.goto = gotoScene;
game.puzzle = runPuzzle;
game.flag = flag;
game.setFlag = setFlag;
/** Run a scripted sequence; taps on story hotspots are ignored until it ends. */
game.run = async (fn) => {
  if (game.busy) return;
  game.busy = true;
  try { await fn(); } catch (e) { console.error(e); } finally { game.busy = false; idle.reset(); }
};

// Bonus for finishing game 1 on this device: the Festival Lantern Hat (worn once the wardrobe is built).
if (!game.state.wardrobe.owned.includes('lanternHat') && finishedGame1()) {
  game.state.wardrobe.owned.push('lanternHat');
  game.flags.lanternHatBonus = true;
  saveState(game.state);
}

initStage();
initLockdown();
initInventory();
initWallet();
initUI();
applySettings();
onTalk((who, on) => { const p = game.talkers[who]; if (p) p.talk(on); if (!on) idle.reset(); });
idle.blocked = () => (game.busy && !game.inPuzzle) || isSpeaking() || !stage.parent.hidden;
onFlagChange(refreshScene);

// ---- title screen: the first tap unlocks audio and speech (needed on iPad) ----
// A press that began on the settings icon (or inside the parent menu) is never a "tap to play":
// after a 3-second hold the menu covers the icon, so the release lands somewhere else.
let started = false, pressOnMenu = false;
const onMenu = (t) => !!(t && t.closest && (t.closest('#gear') || t.closest('#parent')));
document.addEventListener('pointerdown', (e) => { pressOnMenu = onMenu(e.target) || !stage.parent.hidden; }, true);
function start(e) {
  if (started || pressOnMenu || !stage.parent.hidden || onMenu(e.target)) return;
  started = true;
  unlockAudio();
  unlockSpeech();
  startPreload();   // download every recording in the background
  sfx('tada');
  if (game.actors.biscuit) game.actors.biscuit.react('dance');
  if (game.actors.zibby) game.actors.zibby.react('dance');
  game.run(async () => {
    await new Promise((r) => setTimeout(r, 500));
    // a brand-new game opens with Zibby's crash landing
    await gotoScene(game.flags.introDone ? game.state.scene || 'home' : 'intro', 'title');
  });
}
stage.root.addEventListener('click', start);
// Audio contexts can be suspended when the app is backgrounded; any tap wakes them.
document.addEventListener('pointerup', () => { if (started) unlockAudio(); });
window.addEventListener('pagehide', () => saveState(game.state));

gotoScene('title');

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
window.__game = game; // handy for debugging in the console

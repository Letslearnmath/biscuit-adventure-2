// Keep a young player inside the game on a tablet (setting: "Keep full screen", on by default).
//   - Full screen: browsers only allow it from a tap, so every tap re-enters full screen if the
//     child swiped out of it. Skipped when the game already runs from the Home Screen (no browser
//     bars to hide) and while the grown-ups' menu is open, so a grown-up can still leave.
//   - Rotation: asks the browser to lock landscape after going full screen. Android Chrome allows
//     it; Safari on iPad does not (use the iPad's own rotation lock or the Home Screen app).
//   - Back swipe: a spare history entry, so swiping back from the screen edge stays in the game.
//   - Leaving or refreshing: browsers that support it ask "Leave site?" first (not Safari on iPad).
// Progress is saved continuously anyway (save.js), so a refresh only returns to the title screen.
import { game } from './game.js';
import { stage } from './stage.js';

const on = () => !game.state || !game.state.settings || game.state.settings.fullscreen !== false;
export const isHomeScreenApp = () => navigator.standalone === true
  || ['fullscreen', 'standalone'].some((m) => window.matchMedia && matchMedia(`(display-mode: ${m})`).matches);
const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement;
/** iPad and iPhone, in any browser (they all use Safari's engine). iPads report themselves as a Mac. */
export const isAppleTouch = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// On iPad, browser full screen pops up "It looks like you're typing in full screen" (Safari's
// anti-phishing warning) whenever a key is pressed, and a child can't make sense of it. So on
// Apple tablets the game doesn't use it: the Home Screen app is the real full screen there.
export const canFullscreen = () => !isAppleTouch() && !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);

// One request at a time: asking again while Chrome is still switching (a tap fires both
// pointerup and click) made the screen shrink, show a black border, then grow back.
let entering = false, lastExit = 0;
export async function enterFullscreen() {
  if (entering || fsElement() || isHomeScreenApp() || !canFullscreen()) return;
  entering = true;
  const el = document.documentElement;
  try {
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
    else el.webkitRequestFullscreen();
  } catch (e) { entering = false; return; }
  setTimeout(() => { entering = false; }, 800);
  // lock rotation once per full-screen session (asking again re-runs Chrome's transition)
  try { if (screen.orientation && screen.orientation.lock && !locked) { locked = true; await screen.orientation.lock('landscape'); } } catch (e) { /* not allowed here */ }
}
let locked = false;
document.addEventListener('fullscreenchange', () => { if (!fsElement()) { locked = false; lastExit = Date.now(); } });

export function exitFullscreen() {
  if (!fsElement()) return;
  try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* ignore */ }
}

let armed = false;
export function initLockdown() {
  // every tap is a chance to go (back) to full screen
  const tap = (e) => {
    if (!on() || !stage.parent.hidden) return;
    if (e.target && e.target.closest && e.target.closest('#parent')) return;
    // don't jump straight back in during the same tap that a grown-up used to leave
    if (Date.now() - lastExit < 300) return;
    enterFullscreen();
  };
  if (window.PointerEvent) document.addEventListener('pointerup', tap, true);
  else document.addEventListener('click', tap, true);
  // a spare history entry: an edge swipe "back" lands on it and we step forward again
  const trap = () => { try { history.pushState({ bom: 1 }, ''); } catch (e) { /* ignore */ } };
  document.addEventListener('pointerup', () => { if (!armed && on()) { armed = true; trap(); } }, true);
  window.addEventListener('popstate', () => { if (on()) trap(); });
  // "Leave site?" before a refresh or closing the tab (once the child has tapped)
  window.addEventListener('beforeunload', (e) => {
    if (!on() || !armed || game.leaving) return;
    e.preventDefault(); e.returnValue = '';
  });
}

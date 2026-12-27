// Auto-save to localStorage. The game still runs if storage is unavailable.
//
// Game 1 and game 2 live on the same GitHub Pages site (/game-1/ and /game-2/), so they share
// one browser storage area. Every key this game writes starts with "bom:" (Biscuit Over the Moon)
// and every save carries a version number, so later updates can upgrade old saves.
// One save per child profile: bom:save:1 ... bom:save:4 (profiles arrive in a later phase;
// for now everyone plays profile 1).
export const PREFIX = 'bom:';
export const SAVE_VERSION = 1;
const GAME1_KEY = 'biscuit-lantern-festival-v1';   // read-only: game 1's save, for the Lantern Hat bonus
let profile = 1;
const key = () => `${PREFIX}save:${profile}`;

export function freshState() {
  return {
    v: SAVE_VERSION,
    tiers: { math: 1, reading: 1 },        // set separately in the grown-ups' menu
    scene: 'home', flags: {},
    inv: [],                               // Rolly, 8 slots
    pocket: [],                            // Rolly's side pocket, 2 items (Magic Wand, Snow Globe)
    chest: [],                             // Toy Chest at home, 24 slots (later phase)
    wallet: { coins: 0, shells: 0, crystals: 0 },
    steps: {},                             // adaptive step inside each puzzle tier
    stats: { rounds: 0, mathRounds: 0, readingRounds: 0, perfect: {} },
    garden: { ticks: 0 },                  // one growth tick per finished puzzle round
    stickers: [],                          // Journal stickers (one per Zoo animal helped, ...)
    wardrobe: { owned: ['explorerHat'], worn: { head: 'explorerHat' } },
    settings: { captions: true, volume: 0.8, trim: true, fullscreen: true },
  };
}

// Upgrades from older save versions go here, one step at a time: if (s.v === 1) { ...; s.v = 2; }
function migrate(s) {
  return s.v === SAVE_VERSION ? s : null;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(key());
    if (raw) {
      const s = migrate(JSON.parse(raw));
      if (s) {
        const f = freshState();
        return { ...f, ...s, tiers: { ...f.tiers, ...(s.tiers || {}) }, wallet: { ...f.wallet, ...(s.wallet || {}) },
          stats: { ...f.stats, ...(s.stats || {}) }, settings: { ...f.settings, ...(s.settings || {}) } };
      }
    }
  } catch (e) { /* private mode or corrupt save: start fresh */ }
  return freshState();
}

export function saveState(state) {
  try { localStorage.setItem(key(), JSON.stringify(state)); } catch (e) { /* ignore */ }
}

/** Did this device finish game 1? (Biscuit then gets a free Festival Lantern Hat.) */
export function finishedGame1() {
  try {
    const s = JSON.parse(localStorage.getItem(GAME1_KEY) || 'null');
    return !!(s && s.flags && s.flags.gameComplete);
  } catch (e) { return false; }
}

// Auto-save to localStorage. The game still runs if storage is unavailable.
//
// Game 1 and game 2 live on the same GitHub Pages site (/game-1/ and /game-2/), so they share
// one browser storage area. Every key this game writes starts with "bom:" (Biscuit Over the Moon)
// and every save carries a version number, so later updates can upgrade old saves.
// One save per child profile: bom:save:1 ... bom:save:4. The list of profiles (name and
// picture) is bom:profiles and the one playing now is bom:profile.
export const PREFIX = 'bom:';
export const SAVE_VERSION = 1;
const GAME1_KEY = 'biscuit-lantern-festival-v1';   // read-only: game 1's save, for the Lantern Hat bonus
const LIST_KEY = `${PREFIX}profiles`, CUR_KEY = `${PREFIX}profile`;
export const MAX_PROFILES = 4;
export const PROFILE_ICONS = ['star', 'moon', 'heart', 'sun'];
const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
let profile = Math.min(MAX_PROFILES, Math.max(1, +(get(CUR_KEY) || 1) || 1));
const key = (n = profile) => `${PREFIX}save:${n}`;

/** The child profiles: [{ n, name, icon }]. There is always at least profile 1. */
export function listProfiles() {
  let list = [];
  try { list = JSON.parse(get(LIST_KEY) || '[]'); } catch (e) { list = []; }
  if (!list.some((p) => p.n === 1)) list.unshift({ n: 1, name: 'Player 1', icon: 'star' });
  return list.sort((a, b) => a.n - b.n);
}
const saveList = (list) => put(LIST_KEY, JSON.stringify(list));
export const currentProfile = () => profile;
/** Play as profile n from the next load (the page reloads to switch). */
export function switchProfile(n) { put(CUR_KEY, String(n)); }
export function addProfile(name) {
  const list = listProfiles();
  if (list.length >= MAX_PROFILES) return null;
  const n = [1, 2, 3, 4].find((k) => !list.some((p) => p.n === k));
  const icon = PROFILE_ICONS.find((i) => !list.some((p) => p.icon === i)) || 'star';
  list.push({ n, name: name || `Player ${n}`, icon });
  saveList(list);
  return n;
}
export function updateProfile(n, patch) { const list = listProfiles(); const p = list.find((x) => x.n === n); if (p) Object.assign(p, patch); saveList(list); }
export function removeProfile(n) {
  if (n === 1) return;
  saveList(listProfiles().filter((p) => p.n !== n));
  try { localStorage.removeItem(key(n)); } catch (e) { /* ignore */ }
  if (profile === n) switchProfile(1);
}
/** A short summary of a profile's save, for the menu. */
export function profileSummary(n) {
  try {
    const s = JSON.parse(get(key(n)) || 'null');
    if (!s) return null;
    return { rounds: ((s.stats && s.stats.mathRounds) || 0) + ((s.stats && s.stats.readingRounds) || 0), coins: (s.wallet && s.wallet.coins) || 0, scene: s.scene };
  } catch (e) { return null; }
}

// ---- backup code: the whole save as text a grown-up can keep (Safari may clear site storage) ----
const b64 = (bytes) => { let s = ''; bytes.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = (t) => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, (c) => c.charCodeAt(0)); };
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
/** "BOM1z." + compressed save, or "BOM1." + plain save where the browser can't compress. */
export async function exportCode(state) {
  const raw = new TextEncoder().encode(JSON.stringify(state));
  if (typeof CompressionStream !== 'undefined') {
    try { return `BOM1z.${b64(await pipe(raw, new CompressionStream('deflate-raw')))}`; } catch (e) { /* fall through */ }
  }
  return `BOM1.${b64(raw)}`;
}
/** Read a backup code back into a save, or null if it isn't one. */
export async function importCode(code) {
  try {
    const t = String(code).replace(/\s+/g, '');
    let bytes;
    if (t.startsWith('BOM1z.')) bytes = await pipe(unb64(t.slice(6)), new DecompressionStream('deflate-raw'));
    else if (t.startsWith('BOM1.')) bytes = unb64(t.slice(5));
    else return null;
    const s = JSON.parse(new TextDecoder().decode(bytes));
    return s && s.v && s.flags && s.wallet ? s : null;
  } catch (e) { return null; }
}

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
    surprises: {},                         // click surprises found, 'scene:hotspot' -> true (Journal)
    found: {},                             // every item Biscuit has ever picked up (Journal)
    rolly: null,                           // Inky's paint on Rolly: null (red) or a dye like the clothes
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
    const raw = get(key());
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

export function saveState(state) { put(key(), JSON.stringify(state)); }

/** Did this device finish game 1? (Biscuit then gets a free Festival Lantern Hat.) */
export function finishedGame1() {
  try {
    const s = JSON.parse(localStorage.getItem(GAME1_KEY) || 'null');
    return !!(s && s.flags && s.flags.gameComplete);
  } catch (e) { return false; }
}

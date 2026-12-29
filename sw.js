// Service worker: makes the game installable and fully playable offline.
// Strategy: pre-cache the whole app on install, then serve from cache first
// and refresh each file in the background (updates show on the next launch).
// When you add a new file (scene, puzzle, data), add it to SHELL and bump VERSION.
const VERSION = 'v17-extras';
// Caches are shared with game 1 (same site). Game 1 deletes every cache whose name starts with
// "biscuit-", so this game's caches start with "bom-" and it only ever deletes its own.
const CACHE = 'bom-' + VERSION;
const SHELL = [
  './',
  '.nojekyll',
  'characters/bea.js',
  'characters/biscuit.js',
  'characters/clementine.js',
  'characters/clover.js',
  'characters/coast.js',
  'characters/fair.js',
  'characters/fairy.js',
  'characters/fennimore.js',
  'characters/mermaid.js',
  'characters/moe.js',
  'characters/moon.js',
  'characters/ollie.js',
  'characters/pip.js',
  'characters/rosie.js',
  'characters/sky.js',
  'characters/woods.js',
  'characters/zibby.js',
  'characters/zoo.js',
  'css/style.css',
  'data/aquarium.js',
  'data/areas.js',
  'data/dialogue/coast.js',
  'data/dialogue/common.js',
  'data/dialogue/extras.js',
  'data/dialogue/fairy.js',
  'data/dialogue/harder.js',
  'data/dialogue/hollow.js',
  'data/dialogue/meadowHills.js',
  'data/dialogue/mermaid.js',
  'data/dialogue/moon.js',
  'data/dialogue/puzzles.js',
  'data/dialogue/sky.js',
  'data/dialogue/wardrobe.js',
  'data/dialogue/woods.js',
  'data/dialogue/zoo.js',
  'data/foods.js',
  'data/items.js',
  'data/pictures.js',
  'data/puzzleInfo.js',
  'data/seeds.js',
  'data/stories.js',
  'data/voiceFiles.js',
  'data/wardrobe.js',
  'data/words.js',
  'engine/bonus.js',
  'engine/dialogue.js',
  'engine/drag.js',
  'engine/fireworks.js',
  'engine/game.js',
  'engine/hotspots.js',
  'engine/idle.js',
  'engine/inventory.js',
  'engine/lockdown.js',
  'engine/main.js',
  'engine/parentMenu.js',
  'engine/preload.js',
  'engine/puppet.js',
  'engine/puzzles.js',
  'engine/quests.js',
  'engine/save.js',
  'engine/scenes.js',
  'engine/sfx.js',
  'engine/speech.js',
  'engine/stage.js',
  'engine/svg.js',
  'engine/transitions.js',
  'engine/ui.js',
  'engine/wallet.js',
  'engine/wardrobe.js',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/icon.svg',
  'index.html',
  'manifest.json',
  'puzzles/alienWordDecoder.js',
  'puzzles/animalSoundMatch.js',
  'puzzles/beeCount.js',
  'puzzles/bluebellFamilies.js',
  'puzzles/carouselSentences.js',
  'puzzles/cloudMap.js',
  'puzzles/craterCount.js',
  'puzzles/duckPond.js',
  'puzzles/feedingTime.js',
  'puzzles/kit.js',
  'puzzles/ladybugDoubles.js',
  'puzzles/lemonadeStand.js',
  'puzzles/mailSort.js',
  'puzzles/makeChange.js',
  'puzzles/moonClock.js',
  'puzzles/pearlPatterns.js',
  'puzzles/penguinParade.js',
  'puzzles/popcornCart.js',
  'puzzles/potionBrewing.js',
  'puzzles/recipeCards.js',
  'puzzles/ringToss.js',
  'puzzles/rollerCoasterHops.js',
  'puzzles/sandbagBalance.js',
  'puzzles/seahorseRace.js',
  'puzzles/shapeBuilder.js',
  'puzzles/signalLight.js',
  'puzzles/spellCasting.js',
  'puzzles/starConnect.js',
  'puzzles/sunkenLibrary.js',
  'puzzles/tidePoolCount.js',
  'puzzles/wordFishing.js',
  'scenes/aquarium.js',
  'scenes/coast.js',
  'scenes/fairy.js',
  'scenes/garden.js',
  'scenes/hollow.js',
  'scenes/intro.js',
  'scenes/journal.js',
  'scenes/meadowHills.js',
  'scenes/mermaid.js',
  'scenes/moon.js',
  'scenes/parts.js',
  'scenes/shop.js',
  'scenes/sky.js',
  'scenes/title.js',
  'scenes/wardrobe.js',
  'scenes/woods.js',
  'scenes/zoo.js',
  'voice-list.html',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('bom-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    // Recorded audio dropped into /audio/ is cached the first time it is fetched.
    const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(fresh); return hit; }
    return (await fresh) || new Response('', { status: 504, statusText: 'Offline' });
  }));
});

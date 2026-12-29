// Every repeatable puzzle: its name (for the Journal and the grown-ups' progress page), its area,
// and the screen and hotspot that start it (where the featured-puzzle star and the balance-bonus
// sparkle are drawn). Areas are listed in the order a child usually reaches them.
export const AREAS = [
  ['hollow', 'Maple Hollow'], ['meadow', 'Meadow Hills'], ['zoo', 'The Zoo'], ['coast', 'Lighthouse and Ocean'],
  ['woods', 'Witch Hut'], ['fairy', 'Fairy Garden'], ['sky', 'Sky Islands'], ['mermaid', 'Mermaid Palace'], ['moon', 'The Moon'],
];

export const PUZZLES = {
  mailSort: { name: 'Mail Sort', area: 'hollow', scene: 'square', spot: 'pip' },
  recipeCards: { name: 'Recipe Cards', area: 'hollow', scene: 'square', spot: 'rosie' },
  makeChange: { name: 'Make Change', area: 'hollow', scene: 'square', spot: 'cashbox' },
  beeCount: { name: 'Bee Count', area: 'hollow', scene: 'market', spot: 'bea' },
  lemonadeStand: { name: 'Lemonade Stand', area: 'meadow', scene: 'meadowLane', spot: 'twins' },
  popcornCart: { name: 'Popcorn Cart', area: 'meadow', scene: 'meadowLane', spot: 'pepper' },
  ringToss: { name: 'Ring Toss', area: 'meadow', scene: 'midway', spot: 'ringTossBooth' },
  duckPond: { name: 'Duck Pond', area: 'meadow', scene: 'midway', spot: 'duckPondBooth' },
  carouselSentences: { name: 'Carousel Sentences', area: 'meadow', scene: 'rideHill', spot: 'carousel' },
  rollerCoasterHops: { name: 'Roller Coaster Hops', area: 'meadow', scene: 'rideHill', spot: 'coaster' },
  feedingTime: { name: 'Feeding Time', area: 'zoo', scene: 'savanna', spot: 'feeding' },
  penguinParade: { name: 'Penguin Parade', area: 'zoo', scene: 'penguinCove', spot: 'huddle' },
  animalSoundMatch: { name: 'Animal Sound Match', area: 'zoo', scene: 'jungleHouse', spot: 'soundMatch' },
  tidePoolCount: { name: 'Tide Pool Count', area: 'coast', scene: 'beach', spot: 'sandy' },
  wordFishing: { name: 'Word Fishing', area: 'coast', scene: 'dock', spot: 'fishing' },
  signalLight: { name: 'Signal Light', area: 'coast', scene: 'lampRoom', spot: 'lamp' },
  potionBrewing: { name: 'Potion Brewing', area: 'woods', scene: 'hutInside', spot: 'bench' },
  spellCasting: { name: 'Spell Casting', area: 'woods', scene: 'hutInside', spot: 'book' },
  ladybugDoubles: { name: 'Ladybug Doubles', area: 'fairy', scene: 'mushroomVillage', spot: 'ladybugs' },
  bluebellFamilies: { name: 'Bluebell Families', area: 'fairy', scene: 'dewdropPond', spot: 'bluebells' },
  sandbagBalance: { name: 'Sandbag Balance', area: 'sky', scene: 'balloonLanding', spot: 'scale' },
  cloudMap: { name: 'Cloud Map', area: 'sky', scene: 'cloudBridges', spot: 'mapboard' },
  shapeBuilder: { name: 'Shape Builder', area: 'sky', scene: 'cloudBridges', spot: 'kitetable' },
  seahorseRace: { name: 'Seahorse Race', area: 'mermaid', scene: 'reefGate', spot: 'race' },
  sunkenLibrary: { name: 'Sunken Library', area: 'mermaid', scene: 'throneRoom', spot: 'library' },
  pearlPatterns: { name: 'Pearl Patterns', area: 'mermaid', scene: 'royalArcade', spot: 'pearls' },
  craterCount: { name: 'Crater Count', area: 'moon', scene: 'landingCrater', spot: 'craterCount' },
  alienWordDecoder: { name: 'Alien Word Decoder', area: 'moon', scene: 'blipVillage', spot: 'nameBoard' },
  starConnect: { name: 'Star Connect', area: 'moon', scene: 'crystalCaves', spot: 'starChart' },
  moonClock: { name: 'Moon Clock', area: 'moon', scene: 'crystalCaves', spot: 'moonClock' },
};

/** Mastery stars for a puzzle (0-3): one per level finished with a perfect visit. */
export const starsFor = (state, id) => [1, 2, 3].filter((t) => state.stats.perfect[`${id}:${t}`]).length;

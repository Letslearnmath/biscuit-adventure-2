// Places the grown-ups' menu can jump to (handy for testing). Each entry sets the screen
// and the flags a child would already have by then. More areas join as they are built.
const OPENED = { introDone: true };

export const JUMPS = [
  { name: 'Watch the opening again', scene: 'intro', flags: {} },
  { name: "Biscuit's Home", scene: 'home', flags: OPENED },
  { name: "Biscuit's Garden", scene: 'garden', flags: OPENED },
  { name: 'Town Square', scene: 'square', flags: OPENED },
  { name: 'Market Lane', scene: 'market', flags: OPENED },
  { name: 'Park', scene: 'park', flags: OPENED },
  { name: 'Hilltop', scene: 'hilltop', flags: OPENED },
  { name: 'Meadow Hills: Meadow Lane', scene: 'meadowLane', flags: { ...OPENED, fairArrived: true } },
  { name: 'Meadow Hills: Carnival Midway', scene: 'midway', flags: { ...OPENED, fairArrived: true } },
  { name: 'Meadow Hills: Ride Hill', scene: 'rideHill', flags: { ...OPENED, fairArrived: true } },
  { name: 'Zoo: Zoo Gate', scene: 'zooGate', flags: { ...OPENED, zooArrived: true, talkedHattie: true } },
  { name: 'Zoo: Savanna', scene: 'savanna', flags: { ...OPENED, zooArrived: true, talkedHattie: true } },
  { name: 'Zoo: Penguin Cove', scene: 'penguinCove', flags: { ...OPENED, zooArrived: true, talkedHattie: true } },
  { name: 'Zoo: Jungle House', scene: 'jungleHouse', flags: { ...OPENED, zooArrived: true, talkedHattie: true } },
  { name: 'Zoo: Lily Pond', scene: 'lilyPond', flags: { ...OPENED, zooArrived: true, talkedHattie: true } },
  { name: 'Coast: Coast Path', scene: 'coastPath', flags: { ...OPENED, coastArrived: true } },
  { name: 'Coast: Beach', scene: 'beach', flags: { ...OPENED, coastArrived: true } },
  { name: 'Coast: Dock', scene: 'dock', flags: { ...OPENED, coastArrived: true } },
  { name: 'Coast: Lighthouse', scene: 'lighthouse', flags: { ...OPENED, coastArrived: true } },
  { name: 'Coast: Lamp Room', scene: 'lampRoom', flags: { ...OPENED, coastArrived: true, lampRoomArrived: true } },
  { name: 'Whispering Woods (start of the path)', scene: 'woods', flags: { ...OPENED, woodsIntro: true } },
  { name: 'Witch Hut: Clearing', scene: 'witchHut', flags: { ...OPENED, woodsIntro: true, woodsSolved: true, metHazel: true } },
  { name: 'Witch Hut: Inside', scene: 'hutInside', flags: { ...OPENED, woodsIntro: true, woodsSolved: true, metHazel: true, hutInsideHi: true } },
  { name: 'Fairy Garden: Root Tunnel', scene: 'rootTunnel', flags: { ...OPENED, tunnelHi: true } },
  { name: 'Fairy Garden: Mushroom Village', scene: 'mushroomVillage', flags: { ...OPENED, tunnelHi: true, metThistle: true } },
  { name: 'Fairy Garden: Dewdrop Pond', scene: 'dewdropPond', flags: { ...OPENED, tunnelHi: true, metThistle: true, metFennimorePond: true } },
];

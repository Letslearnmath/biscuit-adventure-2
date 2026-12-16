# Biscuit Over the Moon

The sequel to *Biscuit and the Lantern Festival*: an open-world point-and-click learning
adventure for tablets, for children ages 5–8 (K–2 phonics, reading and math). Plain HTML,
CSS and JavaScript modules, no build step, no dependencies, works offline once installed.
It starts from a copy of game 1's engine.

**Current build: Phase 2c: Maple Hollow, Meadow Hills (the country fair) and the Zoo.**
Zibby's crash-landing opening, six Maple Hollow screens, three fair screens and five Zoo screens:

```
                                                              Ride Hill
                                                                 │ up
                                        Hilltop ── Meadow Lane ── Carnival Midway
                                           │ up
 Penguin Cove ── Savanna ── Zoo Gate ── Park ── Garden ── Town Square ── Market Lane ── (Coast Path)
     │ up                     │ up       │ up      │ in
 Lily Pond             Jungle House   (Woods)    Home
```

What works now:

- **Walking screen to screen.** Tap an edge to walk off it; the next screen slides in from
  that side. Paths up (the Hilltop path) slide up and down; doors use game 1's circle wipe.
  Leave the game alone for 15 seconds and every exit shows a bouncing arrow (they also flash
  for a moment when a screen opens).
- **Coins.** The wallet (top left) fills at the end of every puzzle visit: 6 / 8 / 10 coins
  by level, +2 for a perfect visit (no hints). Six piles of 4 hidden coins (Home, Park,
  Market Lane, Meadow Lane, the Midway, Ride Hill) can each be found once.
- **The four Maple Hollow carry-over puzzles,** repeatable for coins: Mail Sort (Pip, Town
  Square), Recipe Cards and Make Change (Rosie's Food Truck, Town Square), Bee Count (Bea,
  Market Lane). Signal Light is included and ready for the Lighthouse.
- **Meadow Hills, six new puzzles,** each with three levels and repeatable for coins:
  - Lemonade Stand (Mo and Jo, Meadow Lane): pay with pennies, then with the fewest coins,
    then add up an order.
  - Popcorn Cart (Pepper, Meadow Lane): which pile is worth more, count mixed coins, equal bags.
  - Ring Toss (Dot's Midway): letter sounds, ending sounds, bossy r (ar / or / ir).
  - Duck Pond (Dot's Midway): picture words, sight words, compound words.
  - Carousel Sentences (Ride Hill): build a sentence in order, with capitals and periods, then
    fix a mixed-up question or telling sentence.
  - Roller Coaster Hops (Ride Hill): a number line, 0–10, then 0–20 forward and back, then
    0–100 by tens.
  Finishing the carousel or the coaster gives Biscuit a ride. The Ferris wheel is free and
  shows the whole trip from the top: the Zoo, the Lighthouse, the Sky Islands and home.
  Fair surprises: the balloon mouse floats away, the pie steam makes a heart, the goat nibbles
  Biscuit's hat, and the strongman bell.
- **The Zoo:** Hattie the Hippo's missing-item hunt. Eight animals each miss something: tap
  an animal for its clue (an action and a line; from the second tap a thought bubble shows the
  item too). Six items are hidden around the Zoo and two are sold in Hattie's Gift Shop
  (Floaties 15 coins, the extra-long sweater 25). Drag the right item from Rolly onto the
  animal: 10 coins and a Journal sticker each. Sunny gives the Conch Shell, and when all eight
  are happy Hattie gives the rocket's Fuel Tank. Mags the Magpie trades Ollie's Compass for
  the Shiny Button (and Ollie notices when you have it).
  Three new puzzles: Feeding Time (reading signs: "3 fish", "The seal eats 5 fish.", two-part
  signs), Penguin Parade (number order to 10, missing numbers to 20, order and < > to 100)
  and Animal Sound Match (rhymes, clapping syllables, short or long vowels).
  Zoo surprises: the peacock fans its tail, the anteater sneezes, monkeys swing across the
  Jungle House, and Gigi sniffs Biscuit's hat once she is warm.
- **Separate math and reading levels** in the grown-ups' menu.
- **Rolly holds 8 items.** If Rolly is full, Pip takes the new item home to the Toy Chest.
- **The Shiny Button** at the bottom of the Town Square fountain (the first link of the
  trade chain), and Ollie on the Hilltop explaining that Mags the magpie has his compass.
- **Zibby's hints:** tap Zibby in the teacup at home for a nudge toward something not done yet.
- **A first postcard** (from Rosie) in the garden mailbox, as reading practice.
- **Click surprises:** sneezing mailbox, Moe popping out of the garden mounds, weathervane
  rooster, the town clock's cuckoo, the squirrel that steals Biscuit's hat, ducks that follow
  Biscuit along the pond, plus a swing, kite, dandelions, rolling apples, a lamp and a yarn ball.

Placeholders in this build (Biscuit says a line instead): the wardrobe mirror, Journal desk,
Toy Chest grid, aquarium, flower plots, Clover's seed shelves, the oak's tiny door, the mossy
gate, the Journal (stickers are saved but not shown yet), and the exits to the Woods and the
Coast Path.

## Run it on your computer

ES modules and the service worker need a web server (opening `index.html` from the file
system will not work). From this folder:

```
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.

## Deploy to GitHub Pages (the game-2 repo)

The design doc puts game 2 in its own repository under the same GitHub account as game 1,
so the games live at `<you>.github.io/<game-1-repo>/` and `<you>.github.io/<game-2-repo>/`.

1. Create the new repository and push this folder's contents to `main` (keep `index.html`
   at the top level and keep the empty `.nojekyll` file).
2. **Settings → Pages → Source: Deploy from a branch**, branch `main`, folder `/ (root)`.

Because both games share one site, they share the browser's storage. This game is set up so
the two never collide:

- Every storage key starts with `bom:` (saves are `bom:save:1`, with a version number inside).
- Its offline cache names start with `bom-`. Game 1's service worker deletes every cache
  whose name starts with `biscuit-`, so game 2 must never use that prefix.
- It only reads game 1's save, to give the Festival Lantern Hat bonus to children who
  finished game 1 (stored now, wearable once the wardrobe is built).

**When you publish a change,** bump `VERSION` at the top of `sw.js`, and add any new file to
`SHELL` in the same file.

## Grown-ups' menu

Press and hold the gear (top right) for 3 seconds: math level and reading level
(Kindergarten / 1st / 2nd), captions, volume, jump to any screen, add test coins, reset.

## Voices

Every spoken line has an id and plays `audio/<id>.mp3` when the file exists, falling back to
the tablet's text-to-speech, exactly like game 1. The dialogue files keep game 1's format
(`id: [speaker, text, optional note]`), so the voice pipeline (`voice/`) reads them unchanged:
put the `voice/` folder next to `index.html` and run it from this folder.

- `data/dialogue/puzzles.js` keeps game 1's puzzle line ids, so game 1's recordings of those
  lines can be copied straight into `audio/`.
- `data/dialogue/hollow.js` holds the new Maple Hollow lines. None of its ids are used by game 1
  with different words, so copying game 1's audio folder in can't play a wrong line.
- `data/dialogue/meadowHills.js` holds the fair lines. Sentences in Carousel Sentences are
  whole lines (`cs_s_..`), so they can be recorded too.
- `data/dialogue/zoo.js` holds the Zoo lines.
- New speakers: `zibby`, `clover`, `mo`, `jo`, `pepper`, `gran`, `dot`, `hattie`, `gigi`, `leo`,
  `tobias`, `wendell`, `sunny`, `momo`, `mags`, `ellie`, `fifi` (and `narrator` for the opening). The voice pipeline's `cast.json` has a description for each, ready for auditions.
- New single words (sight words, bossy r words, compound words) are listed in
  `SPOKEN_WORDS` in `data/words.js`; the pipeline and `voice-list.html` include them.

## Project layout

```
index.html, manifest.json, sw.js     app shell and PWA files
css/style.css                        layout and shared animations
engine/                              reusable engine (scenes.js now holds the screen graph,
                                     wallet.js the coins, save.js the "bom:" saves)
scenes/                              title, the opening (intro.js), Maple Hollow (hollow.js),
                                     Meadow Hills (meadowHills.js), the Zoo (zoo.js)
puzzles/                             the five carry-over puzzles from game 1, the six fair
                                     puzzles, and kit.js (shared coins, buttons, glows)
characters/                          SVG puppets (Zibby, Clover, the fair folk in fair.js and the
                                     Zoo animals in zoo.js are new)
data/                                word bank, pictures, items, dialogue, jump list
audio/                               optional recordings
```

**Adding a screen:** add it to a scene file with its `exits` list (see the comment at the top
of `engine/scenes.js`), register the file in `engine/main.js`, and add the new files to `SHELL`
in `sw.js`. A screen's exits are the screen graph: Biscuit's arrival spot on the next screen
is worked out from the exit that leads back.

## What to test on the tablet

- Tap to Play: the opening plays (about a minute; the » button bottom right skips it). Biscuit
  wakes up at home and Zibby is in the teacup.
- Tap Zibby a few times as you play: the hint should change as you do things.
- Walk Home → Garden → Town Square → Market Lane and back, then Garden → Park, and up the path
  in Town Square to the Hilltop. Check that the slide feels right and the arrows are easy to find.
- Play each of the four puzzles once at each level and watch the coins fly into the wallet.
- Find the three hidden coin piles (Home: under the rug corner; Park: behind the bushes;
  Market Lane: behind the crates).
- Fish the Shiny Button out of the fountain, then talk to Ollie on the Hilltop.
- Garden mailbox: the red flag means a postcard is waiting.
- From the Hilltop, walk right to the fair. Play all six fair puzzles at each level (the
  grown-ups' menu sets math and reading levels separately and can jump straight to each fair
  screen). Ride the carousel and the coaster after their puzzles, and the Ferris wheel.
- From the Park, walk left into the Zoo. Help all eight animals (the grown-ups' menu Wallet
  button adds coins for the Gift Shop), trade the Shiny Button to Mags, then talk to Hattie
  for the Fuel Tank. Play the three Zoo puzzles at each level.
- Install to the home screen, turn on airplane mode, and play again.

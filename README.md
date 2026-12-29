# Biscuit Over the Moon

The sequel to *Biscuit and the Lantern Festival*: an open-world point-and-click learning
adventure for tablets, for children ages 5–8 (K–2 phonics, reading and math). Plain HTML,
CSS and JavaScript modules, no build step, no dependencies, works offline once installed.
It starts from a copy of game 1's engine.

**Current build: Phase 2j (12/28 extras), the whole world: Maple Hollow, Meadow Hills (the country fair), the
Zoo, the Lighthouse and Ocean with Biscuit's fish tank, the Whispering Woods and Witch Hut, the
Fairy Garden with Biscuit's flower garden, the Sky Islands with the rocket, the Mermaid Palace,
the Moon, and Biscuit's wardrobe.**
Zibby's crash-landing opening, six Maple Hollow screens, three fair screens, five Zoo screens,
five seaside screens, the looping Woods, Hazel's two Witch Hut screens and three tiny-size
Fairy Garden screens:

```
                                                              Ride Hill
                                                                 │ up
                                        Hilltop ── Meadow Lane ── Carnival Midway       Lamp Room
                                           │ up                                            │ up
                                                                                       Lighthouse
                                                                                           │ up
 Penguin Cove ── Savanna ── Zoo Gate ── Park ── Garden ── Town Square ── Market Lane ── Coast Path ── Beach ── Dock
     │ up                     │ up       │ up      │ in                                                      │ down (scuba set)
 Lily Pond             Jungle House   Woods ┐    Home                                                  Reef Gate ── Throne Room ── Royal Arcade
                                                                                                                       │ down
                                                                                                                  Sunken Ship
                                        │ 5 │ mossy gate (once solved)
                                Witch Hut ──┘
                                        │ in
                                    Hut inside

 Garden ── (Shrinking Potion at the oak's tiny door) ── down ── Root Tunnel ── Mushroom Village ── Dewdrop Pond

 Hilltop ── (Ollie's balloon, once he has his compass) ── up ── Balloon Landing ── Cloud Bridges ── Sky Workshop
                                                                                                   │ up (the Moon, later)
```

What works now:

- **Biscuit's wardrobe (Phase 2h).** Everything Biscuit wears is drawn onto her puppet in six
  slots (head, face, neck, body, back, feet) and moves with her: scarves flutter, capes sway,
  wings flap. The wardrobe mirror at home dresses her: tap a slot, tap a thing to put it on,
  the X takes it off. Three frames save favourite outfits (tap an empty frame to save, a full
  one to wear it, its heart to save over it) and the camera takes a snapshot for the Explorer
  Journal later. 24 things to wear: her explorer hat, the scuba set (bought at the Dock, now
  wearable), the Festival Lantern Hat bonus, nine coin things in Hattie's Zoo Gift Shop
  (beanie, flower crown, heart sunglasses, round glasses, bow tie, paw print T-shirt, super
  cape, butterfly wings, sneakers) and ten shell things in Shelby's Boutique under the sea.
  Anything bought is put on right away. Underwater Biscuit always wears her scuba mask and air
  tank on top. Items and drawings: data/wardrobe.js; dressing: engine/wardrobe.js; the mirror,
  the Boutique and the Dye Shop: scenes/wardrobe.js.
- **The Mermaid Palace (Phase 2h).** With the whole scuba set, tap the ladder at the end of the
  Dock to dive. Puzzles down here pay shells (4 / 5 / 6, +1 for a perfect visit), and three
  piles of hidden shells can be found once. Reef Gate: Sir Bubbles the pufferfish guards the
  coral gate and lets Biscuit in once she gives him Sunny's conch shell; Seahorse Race (add
  within 5; facts within 10 and pairs that make 10; facts within 20 and missing addends; it is
  never a race to lose). Throne Room: Queen Pearla the mer-seal and the Sunken Library
  (picture stories; read 2-3 sentences and answer; read a paragraph and put events in order).
  Royal Arcade: Shelby's Boutique, Inky's Dye Shop (solid colours 8 shells, stripes or polka
  dots 15, rainbow 25, wash it out free; colour words written on every ink pot and read by
  Biscuit) and Pearl Patterns (AB; AAB, ABC and growing; skip counting and even / odd).
  Sunken Ship: Queen Pearla's lost crown is in the captain's locked chest and the key is in
  the galley's cooking pot. The crown earns the Porthole Window for the rocket. New speakers
  sirBubbles, shelby and inky are in cast.json (pearla was already there). The snow globe adds
  the Mermaid Palace once Biscuit has been there.

- **The Moon (Phase 2i, 12/27).** With all five parts on the rocket, tap the sky above it.
  The first time, Professor Quill gives Biscuit the bubble helmet (worn by itself on the Moon,
  over whatever else she has on) and Zibby pops out of Rolly to come along; Biscuit counts
  down and the rocket flies off the top of the screen. On the Moon Biscuit hops in big, slow,
  floaty arcs (Moon Boots give a smaller bouncy hop everywhere), and puzzles pay crystals
  (3 / 4 / 5, +1 for a perfect visit). Three screens: Landing Crater (the rocket home, Papa
  Zib and Crater Count: tens and ones to 20, to 100, then hundreds, digit values and expanded
  form), Blip Village (the welcome party with Zibby's family and Mayor Glorp the first time;
  the Alien Word Decoder name-tag board: made-up CVC names, then digraphs and blends, then
  silent e, vowel teams and two-syllable names; Zorp's Cosmic Closet with 8 space outfits and
  the Glow-o-Matic for Glow 20 / Twinkle 25 finishes on anything dyeable) and Crystal Caves
  (Mama Zib, Star Connect: tap stars in counting order by ones, then 2s, 5s and 10s, then by
  10s and 100s from any number, with stars that don't belong; Moon Clock: to the hour, half
  hour, then 5 minutes, and "which clock shows this time?"). Click surprises: Vendo the
  vending machine tells jokes, the Earth waves back (and the lighthouse blinks), a crater
  echoes, the Blips stack into a tower, the cave crystals chime. Hidden crystals on all three
  screens. The snow globe adds the Moon once Biscuit has been there. New speakers mamaZib,
  papaZib, mayorGlorp, zorp and vendo are in cast.json. New word clips: the alien names, "oh"
  and "o'clock" (word_oclock.mp3).

- **The extras (Phase 2j, 12/28).**
  - *Toy Chest* (tap the chest at home): a 24-slot chest. Drag things down into Rolly to take
    them along, or up from Rolly into the chest to leave them home.
  - *Explorer Journal* (the desk at home): a tab per area (a "?" until visited), each page with
    friends met (grey shapes until met), things found, click surprises found out of the total,
    and every puzzle's 0-3 mastery stars. Then outfit photos from the mirror and a page with all
    three money totals. Tap Zibby in the corner for something to try next.
  - *Featured star and sparkle*: each play session one puzzle per area wears a gold star and pays
    double once. When a child has played 3+ more math rounds than reading (or the other way
    round), the other kind of puzzle shows a sparkle worth +3.
  - *Inky paints Rolly*: Rolly is the first thing on the Dye Shop shelf, same prices as clothes.
  - *Shell fish*: once Biscuit has been under the sea, Walter's shop has a shell tab: Seahorse 15
    (rests on the seaweed), Glow Jellyfish 20 (glows with the light off), Baby Octopus 25 (hides
    in the treasure chest), Rainbow Fish 30 (shimmer trail), Tiny Narwhal 40 (swims loops).
  - *Zibby's little rocket*: after the Moon party, Zibby flies her mended pod home to the
    garden. Tap it to fly to the Landing Crater, and tap it there to fly home.
  - *Players*: grown-ups' menu > Players adds up to 4 players, each with their own save. With 2+
    players the title screen shows a badge for each; tap yours.
  - *Progress report* and *Backup code* (grown-ups' menu): mastery stars per puzzle; a text code
    of this player's save to copy or download, and paste back to restore (also moves a player
    to another tablet).
  - New app icons (Biscuit in her space helmet).

- **Harder 1st and 2nd grade levels (12/21).** Level 2 is 1st grade and level 3 is 2nd grade,
  and the three steps inside each level now climb much further:
  - Math: Bee Count does tens and ones (full boxes of ten), skip counting and equal groups;
    Tide Pool adds within 20 across ten, missing parts (4 + ? = 7) and two-step stories;
    Penguin Parade has missing numbers to 100, counting by 5s, 10s and 100s, and ordering and
    comparing 3-digit numbers; Roller Coaster jumps ten more / ten less from any number and
    by hundreds; Ladybug Doubles has near doubles, even / odd and halves; Potion Brewing adds
    to 20; the money games use dimes and quarters up to 99¢.
  - Reading: Mail Sort and Signal Light move past 3-letter words (blends and digraphs, then
    magic e and 2- to 3-syllable words with look-alike lures); Ring Toss does sh / ch / th / ck,
    then vowel teams (ai, ee, oa, igh) on written words; Bluebells add blend families (-ack,
    -ill, -ump) and vowel-team families (-ain, -eet, -oat); Spell Casting adds magic e with
    blends (plan, plane); Duck Pond adds contractions (do + not = don't); Animal Sound Match
    claps up to 4 syllables and reads long and short vowels with no picture; Carousel builds
    7-word sentences and step 3 hides an extra word that does not belong.
  - New lines are in data/dialogue/harder.js (all Biscuit's). Number clips now go to 120 and
    every ten up to 1000; contraction clips are named without the apostrophe (word_dont.mp3).
- **The Sky Islands (Phase 2g).** Give Ollie his compass at the Hilltop (tap him or drag it to
  him) and his balloon flies up to the Balloon Landing (Sandbag Balance with Ollie). The
  Cloud Bridges have Nimbus the cloud lamb with Cloud Map (position words, then written
  directions "Go right 3, then up 1") and Shape Builder (2D shapes, building shapes from
  shapes, 3D shapes and halves / thirds / fourths). The Sky Workshop has Professor Quill, who
  sells the Rocket Engine (150 coins), and the launch pad: drag each rocket part from Rolly
  onto it and it snaps into place (Nose Cone, Fuel Tank, Rocket Fins, Engine; the Porthole
  Window comes from the Mermaid Palace). With all five on, tap the sky above the rocket to fly
  to the Moon. Hidden coins on the Balloon Landing and the Cloud Bridges. The snow globe adds
  the Sky Islands once Biscuit has been there.

- **Walking screen to screen.** Tap an edge to walk off it; the next screen slides in from
  that side. Paths up (the Hilltop path) slide up and down; doors use game 1's circle wipe.
  Leave the game alone for 15 seconds and every exit shows a bouncing arrow (they also flash
  for a moment when a screen opens).
- **Coins.** The wallet (top left) fills at the end of every puzzle visit: 6 / 8 / 10 coins
  by level, +2 for a perfect visit (no hints). Piles of 4 hidden coins (Home, Park, Market
  Lane, the fair, the Zoo, the Beach and the Dock's lobster trap) can each be found once.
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
- **The Lighthouse and Ocean** (walk right from Market Lane):
  - Coast Path: Walter the Walrus and **Coral Cove Aquarium**, which sells 6 fish and 6
    decorations for Biscuit's tank (5 to 20 coins). The seagull on the fence steals Biscuit's
    hat and brings it back.
  - Beach: Sandy the Hermit Crab's tide pools (**Tide Pool Count**: one more / one less to 10,
    add and subtract within 10 with the number sentence, then spoken word problems to 20, all
    shown in ten-frames). Tap the bottle in the waves: it washes in with the **Bottle Map** for
    the Woods. The crabs dance, and a wave knocks the sandcastle down (it gets rebuilt).
  - Dock: **Dockside Sea Supply** (Captain Clementine: Scuba Mask 30, Flippers 30, Air Tank 40;
    worn gear, so it goes to the wardrobe, not Rolly), **Word Fishing** with Clementine (catch the
    fish with the sight word: pre-primer, first grade, second grade; harder levels add look-alike
    words like was / saw), hidden coins in the lobster trap, and the dive point at the end of
    the dock (the Mermaid Palace comes in a later phase; Biscuit says what gear she needs).
  - Lighthouse: Captain Clementine, and the foghorn (Biscuit's ears wiggle).
  - Lamp Room: **Signal Light** at the great lamp (it shines after the signals are sent, and so
    does the lighthouse from outside), and a telescope that shows the floating Sky Islands.
- **The Whispering Woods and the Witch Hut** (up from the Park):
  - The Woods are one look-alike screen with four exits. On each step one small thing is odd,
    and it shows the way: up at the thin rock, right at the laughing kookaburra, up past the
    ring of red mushrooms, left at the hollow log, up by the sleepy owl. A wrong turn goes back
    to the start with a giggling breeze; three wrong turns (or any move down) blow Biscuit back
    to the Park. The path is the same in every game.
  - The **Bottle Map** (tap it in Rolly) shows the path as a reading puzzle: pictures and arrows
    at reading level 1, short phrases ("up at rock") at level 2, full sentences at level 3. Tap
    any word to hear it.
  - Hazel's clearing: Hazel the Hedgehog Witch, the **Rocket Fins** in the grass, the mossy gate
    back to the Park (it stays open once the Woods are solved), the path back into the Woods,
    and surprises (a broom that sweeps by itself, a winking pumpkin, a teapot cauldron that
    burps, minty herbs). Hidden coins here and inside.
  - Inside the hut: **Potion Brewing** at the bench (count scoops; add two ingredients and
    heavier / lighter; measure in spoons and fill a jar to a quarter, half, three quarters or
    the top) and **Spell Casting** at the spellbook (rhyme swaps, change one letter, magic e;
    pick the change, tap Hazel's wand, and the thing really changes). Jars rattle on the shelf.
  - Hazel's presents: 3 visits of Potion Brewing give the **Shrinking Potion** (it refills; drop
    it on the oak's tiny door in the garden), 3 visits of Spell Casting give the **Magic Wand**,
    and then the **Wishing Snow Globe**.
  - **Rolly's side pocket** (top left, under the wallet) holds the wand and the snow globe and
    never fills up. Tap the wand to switch it on, then tap anywhere for fireworks (at most 60
    sparks at once); tap it again to put it away. Tap the snow globe to pick a place (Home, Town
    Square, Zoo Gate, Lighthouse Dock, Witch Hut; places not visited yet are greyed out) and
    arrive in a swirl of snow.
- **Biscuit's flower garden and the Fairy Garden:**
  - **Sprout's Seed Shop** (Clover the Rabbit, Market Lane) sells 10 seeds, 8 to 25 coins:
    Daisy, Tulip, Sunflower, Bluebell, Glow Mushroom, Bubble Bloom, Lantern Flower, Music
    Bellflower, Rainbow Rose and Star Lily. Biscuit can carry one seed per empty flower bed.
  - Tap the flower beds in the garden for **garden watch mode**: drag a seed packet onto a bed
    (or tap a packet, then a bed), then tap the watering can once. Each plant grows a stage
    every time Biscuit finishes a puzzle anywhere: sprout, bud, bloom. Plants never wilt.
    Drag a plant to another bed to move it (onto a planted bed, the two swap).
  - **Fairies:** one comes out for every 2 blooming flowers, up to 6. They drift between the
    flowers, dance in circles, play tag, follow your finger, and gather at any flower you tap.
    Tapped flowers show off: the bellflower plays a note, the bubble bloom blows bubbles, the
    star lily sparkles, the glow mushroom glows, the rainbow rose plays a scale (its petals
    change colour all the time), and the lantern flower lights up (also whenever fairies dance
    near it). Sunflowers turn to follow Biscuit in the garden, and your finger in watch mode.
    When the garden has grown since the last visit, Biscuit says so.
  - **The tiny door in the oak:** tap it (or drop the Shrinking Potion on it) and Biscuit takes
    a sip, shrinks and goes down into the Fairy Garden, where everything is giant:
    - Root Tunnel: glowing roots, fairy lanterns, a beetle as big as a pony, hidden coins under a
      pebble. Walk up the tunnel to go home; Biscuit pops back to full size in the garden.
    - Mushroom Village: **Queen Thistle** and her fairies, mushroom houses (one snores), a
      snail with a teapot shell, coins under a clover leaf, and **Ladybug Doubles** (count the
      spots on both wings; doubles to 10 with one wing closed; doubles, near doubles and even
      or odd to 20). Once 5 flowers bloom in Biscuit's garden, the fairies give Biscuit the
      **Nose Cone** for the rocket (until then it's their slide).
    - Dewdrop Pond: **Fennimore** from game 1, a dewdrop as big as a beach ball, a water
      strider, coins under a petal, and **Bluebell Word Families** (ring every bell that rhymes
      with a picture word; -at / -ig / -op families; -ake / -ight / -ing families).
  - The snow globe adds a Fairy Garden globe once Biscuit has been there (six globes show in
    two rows).
- **Shops** all work the same way now (the Zoo Gift Shop too): tap an item and the shopkeeper
  says its name and price; a green button buys it. If Biscuit can't afford it yet, a row of
  coins shows how many more she needs. A green tick marks things she already has.
- **Biscuit's fish tank** at home shows what she has bought. Tap it for watch mode: the tank
  fills the screen, fish wander, guppies school, the clownfish hides in the seaweed, fish swim
  through the coral arch, the treasure chest burps bubbles, and the pufferfish puffs up when
  tapped. Tap the glass and the fish come to look; the food button sprinkles flakes they race
  to; the light button dims the room (the diver's lamp glows). 12 fish and 6 decorations fit.
- **Separate math and reading levels** in the grown-ups' menu.
- **Rolly holds 8 items.** If Rolly is full, Pip takes the new item home to the Toy Chest.
- **The Shiny Button** at the bottom of the Town Square fountain (the first link of the
  trade chain), and Ollie on the Hilltop explaining that Mags the magpie has his compass.
- **Zibby's hints:** tap Zibby in the teacup at home for a nudge toward something not done yet.
- **A first postcard** (from Rosie) in the garden mailbox, as reading practice.
- **Click surprises:** sneezing mailbox, Moe popping out of the garden mounds, weathervane
  rooster, the town clock's cuckoo, the squirrel that steals Biscuit's hat, ducks that follow
  Biscuit along the pond, plus a swing, kite, dandelions, rolling apples, a lamp and a yarn ball.

Placeholders in this build (Biscuit says a line instead): the wardrobe mirror (scuba gear is
saved but not worn yet), Journal desk, Toy Chest grid, the Journal (stickers are saved but not
shown yet) and the dive down to the Mermaid Palace.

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
- `data/dialogue/zoo.js` holds the Zoo lines, `data/dialogue/coast.js` the seaside lines.
- New speakers: `zibby`, `clover`, `mo`, `jo`, `pepper`, `gran`, `dot`, `hattie`, `gigi`, `leo`,
  `tobias`, `wendell`, `sunny`, `momo`, `mags`, `ellie`, `fifi`, `walter`, `sandy` (and `narrator`
  for the opening). Captain Clementine is game 1's voice. The voice pipeline's `cast.json` has a description for each, ready for auditions.
- New single words (sight words, bossy r words, compound words) are listed in
  `SPOKEN_WORDS` in `data/words.js`; the pipeline and `voice-list.html` include them.

## Project layout

```
index.html, manifest.json, sw.js     app shell and PWA files
css/style.css                        layout and shared animations
engine/                              reusable engine (scenes.js now holds the screen graph,
                                     wallet.js the coins, save.js the "bom:" saves)
scenes/                              title, the opening (intro.js), Maple Hollow (hollow.js),
                                     Meadow Hills (meadowHills.js), the Zoo (zoo.js), the seaside
                                     (coast.js), the shared shop window (shop.js) and the fish
                                     tank's watch mode (aquarium.js)
puzzles/                             the five carry-over puzzles from game 1, the six fair
                                     puzzles, and kit.js (shared coins, buttons, glows)
characters/                          SVG puppets (Zibby, Clover, the fair folk in fair.js, the
                                     Zoo animals in zoo.js and Walter and Sandy in coast.js are new)
data/                                word bank, pictures, items and scuba gear (items.js), the
                                     aquarium catalog (aquarium.js), dialogue, jump list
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
- From Market Lane, walk right to the sea. Meet Walter, then buy a few fish (the Wallet button
  in the grown-ups' menu adds coins) and visit them at home in watch mode: tap the glass, feed
  them, turn the light off. Fill the tank to 12 fish to see Walter's "full" line.
- On the Beach play Tide Pool Count, tap the bottle for the Bottle Map, and climb the path up
  the rock to the Lighthouse and the Lamp Room (Signal Light, the telescope). On the Dock play
  Word Fishing, buy the scuba set, and tap the ladder at the end of the dock to dive.
- Mermaid Palace: give Sir Bubbles the conch shell, play the three puzzles at each level, find
  the crown in the Sunken Ship, give it to Queen Pearla and take the Porthole Window to the
  launch pad. Buy something at the Boutique and dye it at Inky's.
- Moon: launch from the Sky Workshop (grown-ups' menu: "Sky Workshop, rocket ready"), watch
  the party in Blip Village, play the four Moon puzzles at each level, buy something at Zorp's
  and give it a Glow, find the three crystal piles, and fly the rocket back home.
- Wardrobe: buy something in the Zoo Gift Shop, then dress Biscuit at the mirror at home, save
  an outfit, and check that everything moves with her as she walks and in the puzzles.
- Install to the home screen, turn on airplane mode, and play again.

## Keeping a child in the game on a tablet (12/22)

`engine/lockdown.js`, switched by **Keep full screen** in the grown-ups' menu (on by default):

- Any tap goes full screen (or back to full screen if the child swiped out). Skipped when the game runs from the Home Screen, and while the grown-ups' menu is open. Turn the setting off to leave.
- After going full screen it asks to lock landscape. Android Chrome allows this; Safari on iPad does not.
- A spare history entry keeps an edge "back" swipe inside the game.
- Browsers that support it ask "Leave site?" before a refresh or closing the tab (Safari on iPad does not). Progress is saved all the time anyway.
- The grown-ups' menu has "Tablet tips": Add to Home Screen (all tablets), Guided Access (iPad), App pinning (Android).

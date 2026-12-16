// Maple Hollow (the hub): the opening, Biscuit's Home and Garden, Town Square, Market Lane,
// the Park and the Hilltop. Format: id: [speaker, text, optional note for the voice actor].
// Every id can be voiced as audio/<id>.mp3 (see the voice pipeline).
export default {
  // ---- opening: Zibby crash-lands (scenes/intro.js) ----
  open_narr_01: ['narrator', 'One starry night in Maple Hollow, Biscuit was saying goodnight to the Moon.'],
  open_narr_02: ['narrator', 'Then, whoosh! A shooting star zoomed across the sky...'],
  biscuit_open_star: ['biscuit', "A shooting star! It's coming this way!"],
  open_narr_03: ['narrator', 'Crash! It landed right in Biscuit\'s backyard.'],
  biscuit_open_look: ['biscuit', "Whoa! Let's take a look."],
  zibby_hello: ['zibby', 'Zib zib! Hello!', 'Zibby: tiny, squeaky, happy alien. "Zib zib" is a chirp.'],
  biscuit_open_who: ['biscuit', "Hi there! I'm Biscuit. Who are you?"],
  zibby_name: ['zibby', 'Zibby! Zibby!'],
  zibby_moon: ['zibby', 'Moon! Home! Moon!'],
  zibby_sad: ['zibby', 'Oh no... broken.', 'Sad, small voice.'],
  biscuit_open_help: ['biscuit', "You live on the Moon, and your pod is broken? Don't worry, Zibby. I'll help you get home!"],
  zibby_yay: ['zibby', 'Yay! Biscuit!'],
  open_narr_04: ['narrator', "So that night, Zibby moved into a teacup on Biscuit's windowsill."],
  biscuit_morning_01: ['biscuit', 'Good morning, Zibby! Today we explore Maple Hollow.'],
  biscuit_morning_02: ['biscuit', 'Tap the door to go outside. And tap Zibby any time for an idea!'],

  // ---- Zibby's hints (tap Zibby in the teacup) ----
  zibby_chirp: ['zibby', 'Zib zib!'],
  zibby_hint_mail: ['biscuit', 'Zibby wants to see the letters at the post office!'],
  zibby_hint_food: ['biscuit', 'Zibby smells something yummy at the food truck!'],
  zibby_hint_money: ['biscuit', "Zibby wants to help Rosie's customers pay!"],
  zibby_hint_bees: ['biscuit', 'Zibby hears buzzing on Market Lane!'],
  zibby_hint_shiny: ['biscuit', 'Zibby saw something shiny in the fountain!'],
  zibby_hint_hill: ['biscuit', 'Zibby wants to go up the hill and see the sky!'],
  zibby_hint_coins: ['biscuit', 'Zibby thinks there are coins hiding around town!'],
  zibby_hint_mailbox: ['biscuit', 'Zibby heard the mailbox! Maybe there is a postcard.'],
  zibby_hint_play: ['biscuit', 'Zibby wants to help our friends again! Helping earns coins.'],

  // ---- Home ----
  biscuit_mirror: ['biscuit', 'My wardrobe mirror! Soon I can dress up here.'],
  biscuit_journal: ['biscuit', 'My Explorer Journal. I will fill it with stickers from all my adventures!'],
  biscuit_chest_empty: ['biscuit', 'My Toy Chest. Extra things go in here.'],
  biscuit_chest_full: ['biscuit', 'My Toy Chest. Pip brought some things home for me.'],
  biscuit_tank: ['biscuit', 'An empty fish tank. Walter the Walrus sells fish down by the sea.'],
  biscuit_bed: ['biscuit', 'My cozy bed. No naps now, there is exploring to do!'],

  // ---- Garden ----
  biscuit_pod: ['biscuit', "Zibby's pod is too broken to fly. We will need a whole rocket!"],
  biscuit_plots: ['biscuit', 'Twelve flower beds, all ready for seeds. Clover sells seeds on Market Lane.'],
  biscuit_knothole: ['biscuit', 'A teeny tiny door in the old oak! I am much too big to fit.'],
  biscuit_blessyou: ['biscuit', 'Bless you, mailbox!'],
  biscuit_postcard_01: ['biscuit', 'A postcard! It says: Come cook with me at my food truck! Love, Rosie.'],
  biscuit_moe: ['biscuit', 'Hi, Moe!'],
  moe_hi: ['moe', 'Oh! Hello, Biscuit. Just digging by.'],

  // ---- Town Square ----
  pip_hi_01: ['pip', 'Biscuit! Did you see that shooting star last night?'],
  biscuit_pip_zibby: ['biscuit', 'I did! It was Zibby. We need to get Zibby home to the Moon.'],
  pip_hi_02: ['pip', "The Moon! Oh my. Well, my mail bag is overflowing. If you help me sort the letters, I'll give you some coins."],
  pip_again: ['pip', 'More letters came in. Want to sort them?'],
  pip_sorted: ['pip', 'Wonderful sorting! These coins are for you.'],
  rosie_hi_01: ['rosie', 'Hi, Biscuit! My food truck is busy, busy, busy today.'],
  rosie_hi_02: ['rosie', "Want to help? Tap my pot to cook, or my cash box to help my customers pay. I'll give you coins for every job!"],
  rosie_again: ['rosie', 'Hungry customers are waiting!'],
  rosie_thanks: ['rosie', 'Thank you, chef Biscuit!'],
  biscuit_fountain_look: ['biscuit', 'Something is shining at the bottom of the fountain...'],
  biscuit_fountain_got: ['biscuit', 'A shiny gold button! Into the wagon it goes.'],
  biscuit_fountain_wish: ['biscuit', 'I wish... that Zibby gets home to the Moon!'],
  biscuit_cuckoo: ['biscuit', 'Cuckoo! Ha ha!'],
  biscuit_hill_path: ['biscuit', 'This path goes up the hill.'],

  // ---- Market Lane ----
  bea_hi_01: ['bea', 'Bzz, hello Biscuit! My bees are buzzing all over the place.'],
  bea_hi_02: ['bea', "Could you help me count them? There are coins in it for you, honey!"],
  bea_again: ['bea', 'Buzz buzz! Ready to count more bees?'],
  clover_hi_01: ['clover', "Hello, Biscuit! I'm Clover. Welcome to Sprout's Seed Shop!"],
  clover_hi_02: ['clover', 'My magic seeds grow a little every time you finish a puzzle. Fairies love the flowers!'],
  clover_soon: ['clover', 'My seed shelves are almost ready. Come back soon!'],
  biscuit_coast_soon: ['biscuit', 'This road goes to the sea. I can hear the waves! Not today, though.'],
  biscuit_apples: ['biscuit', 'Whoa! Rolling apples!'],

  // ---- Park ----
  biscuit_ducks: ['biscuit', 'Quack quack! The ducks are following me!'],
  biscuit_hat_back: ['biscuit', 'Hey! My hat! Thank you, silly squirrel.'],
  biscuit_mossy_gate: ['biscuit', 'A mossy old gate. It is stuck shut tight.'],
  biscuit_woods_soon: ['biscuit', 'The Whispering Woods. It looks twisty in there. Maybe another day.'],
  biscuit_zoo_soon: ['biscuit', 'The Zoo! Hattie the Hippo is still getting it ready.'],
  biscuit_swing: ['biscuit', 'Wheee!'],

  // ---- Hilltop ----
  ollie_hi_01: ['ollie', 'Biscuit! Hello from up here! Want to fly to the Sky Islands?'],
  ollie_hi_02: ['ollie', 'Oh, but I lost my compass! Mags the magpie at the Zoo took it. She loves shiny things.'],
  biscuit_ollie_trade: ['biscuit', 'Shiny things... Maybe Mags would trade for something shiny!'],
  ollie_wait: ['ollie', 'No compass, no flying. Mags at the Zoo has it!'],
  biscuit_fair_soon: ['biscuit', 'That way is the country fair! It is still being set up.'],
  biscuit_kite: ['biscuit', 'Up, up, up goes the kite!'],
  biscuit_view: ['biscuit', 'Look, Zibby, you can see the whole town from here!'],
};

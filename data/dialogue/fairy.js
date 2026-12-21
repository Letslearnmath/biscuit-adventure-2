// The Fairy Garden: Clover's seed shop, Biscuit's flower garden and its watch mode, the trip
// through the knothole, the three tiny-size screens (Root Tunnel, Mushroom Village, Dewdrop Pond),
// Queen Thistle, Fennimore, and two puzzles (Ladybug Doubles, Bluebell Word Families).
// Format: id: [speaker, text, optional note for the voice actor].
// Lines that end without punctuation are phrases joined to a word or number clip. Those are
// always Biscuit's, so the word and number clips only ever need Biscuit's voice.
export default {
  // ---- Sprout's Seed Shop (Clover) ----
  clover_shop: ['clover', 'Tap a seed packet to hear what it grows!'],
  clover_again: ['clover', 'Hello again, Biscuit! How is your garden growing?'],
  clover_daisy: ['clover', 'Daisies! Sweet and simple. Eight coins.'],
  clover_tulip: ['clover', 'A bright red tulip. Eight coins.'],
  clover_sunflower: ['clover', 'A sunflower! It turns its face to follow you. Ten coins.'],
  clover_bluebell: ['clover', 'Bluebells, like little blue bells. Ten coins.'],
  clover_glowmushroom: ['clover', 'A glow mushroom! It glows softly. Twelve coins.'],
  clover_bubblebloom: ['clover', 'A bubble bloom! It blows bubbles. Fifteen coins.'],
  clover_lanternflower: ['clover', 'A lantern flower. It lights up when fairies dance near it. Fifteen coins.'],
  clover_musicbellflower: ['clover', 'A music bellflower! Tap it, and it plays a note. Twenty coins.'],
  clover_rainbowrose: ['clover', 'A rainbow rose. Its petals change color! Twenty coins.'],
  clover_starlily: ['clover', 'A star lily! It sparkles like the night sky. Twenty-five coins.'],
  clover_sold: ['clover', 'Here you go! Plant it in your garden, and water it once.'],
  clover_need_more: ['clover', 'You need this many more coins. Play games to earn them!'],
  clover_bag_full: ['clover', 'You have a seed for every flower bed already! Plant those first.'],

  // ---- Biscuit's garden and the garden watch mode ----
  biscuit_garden_noseeds: ['biscuit', 'Our flower beds are empty. Clover sells seeds on Market Lane!'],
  biscuit_garden_plant: ['biscuit', 'Drag a seed packet onto a flower bed!'],
  biscuit_garden_water: ['biscuit', 'Now tap the watering can!'],
  biscuit_garden_watered: ['biscuit', 'Every puzzle we finish will help it grow!'],
  biscuit_garden_grow: ['biscuit', 'It is still growing. Let us go and play a puzzle!'],
  biscuit_garden_look: ['biscuit', 'Look at our flowers! Tap one, and the fairies will come.'],
  biscuit_garden_move: ['biscuit', 'You can drag a plant to a new spot, too.'],
  biscuit_garden_fairy: ['biscuit', 'A fairy! She came out to play in our flowers!'],
  biscuit_garden_grew: ['biscuit', 'Our garden grew!'],
  zibby_hint_seeds: ['biscuit', 'Zibby wants flowers in our garden! Clover sells seeds on Market Lane.'],
  zibby_hint_plant: ['biscuit', 'Zibby wants us to plant our seeds! Tap the flower beds in our garden.'],
  zibby_hint_fairydoor: ['biscuit', 'Zibby is pointing at the tiny door in the old oak. Our potion could make us small!'],
  zibby_hint_flowers: ['biscuit', 'Zibby says the fairies want five blooming flowers. Puzzles make them grow!'],

  // ---- through the knothole ----
  biscuit_potion_sip: ['biscuit', 'Just one little sip...'],
  biscuit_tiny: ['biscuit', 'Whoa! I am teeny tiny! Now I fit through the little door.'],
  biscuit_big_again: ['biscuit', 'Pop! I am back to my own size.'],

  // ---- the Root Tunnel ----
  biscuit_tunnel_arrive: ['biscuit', 'Everything is giant! These roots are as big as trees.'],
  biscuit_roots: ['biscuit', 'The roots glow when I touch them!'],
  biscuit_lanterns: ['biscuit', 'Fairy lanterns! They are just my size now.'],
  biscuit_beetle: ['biscuit', 'Hello, Mister Beetle! He is as big as a pony!'],

  // ---- Mushroom Village ----
  thistle_hi_01: ['thistle', 'Welcome, tiny traveler! I am Queen Thistle, queen of the fairies.', 'warm, bright, a little grand'],
  biscuit_hi_thistle: ['biscuit', "Hi! I'm Biscuit. I live in the house by the big oak tree!"],
  thistle_hi_02: ['thistle', 'Then you are the one with the garden! My fairies love flowers more than anything.'],
  thistle_hi_03: ['thistle', 'Grow five blooming flowers in your garden, and we will give you a present.'],
  thistle_more_flowers: ['thistle', 'Five blooming flowers in your garden, and the present is yours! Every puzzle helps them grow.'],
  thistle_give_cone_01: ['thistle', 'Five blooming flowers! Now my fairies have a new place to play.'],
  thistle_give_cone_02: ['thistle', 'So you may have our slide. We found it in the grass long ago.'],
  biscuit_got_cone: ['biscuit', 'A rocket nose cone! Our rocket needs one. Thank you, Queen Thistle!'],
  thistle_again: ['thistle', 'My ladybugs love to count their spots. Will you count with them?'],
  biscuit_slide: ['biscuit', 'Wheee! The fairies use it as a slide!'],
  biscuit_mushroom_house: ['biscuit', 'A mushroom house! I can hear snoring inside.'],
  biscuit_snail: ['biscuit', 'A snail with a teapot shell!'],
  item_nosecone: ['biscuit', 'The rocket nose cone, from the fairies.'],

  // ---- Dewdrop Pond ----
  fennimore_pond_hi_01: ['fennimore', 'Why, Biscuit! What a pleasant surprise. You look rather small today.'],
  biscuit_hi_fennimore: ['biscuit', 'Fennimore! I drank a shrinking potion. Now I can visit you!'],
  fennimore_pond_hi_02: ['fennimore', 'My bluebells ring for words that sound alike. Shall we play?'],
  fennimore_pond_again: ['fennimore', 'Shall we ring the bluebells again?'],
  biscuit_dewdrop: ['biscuit', 'A dewdrop as big as a beach ball! I can see myself in it.'],
  biscuit_skater: ['biscuit', 'That bug is skating on the water!'],

  // ---- Ladybug Doubles (Queen Thistle) ----
  ld_intro: ['thistle', 'My ladybugs love to count their spots. Help them count!'],
  ld_q_count: ['biscuit', 'How many spots are on both wings?'],
  ld_q_one_wing: ['biscuit', 'This ladybug has'],
  ld_q_each_wing: ['biscuit', 'spots on one wing. Its wings match! How many spots in all?'],
  ld_q_in_all: ['biscuit', 'How many spots in all?'],
  ld_q_even: ['biscuit', 'Is the number of spots even, or odd?'],
  ld_hint_count: ['biscuit', 'Let us count them all together.'],
  ld_hint_double: ['biscuit', 'Both wings match. Count one wing, then count it again!'],
  ld_hint_near: ['biscuit', 'Use a double to help!'],
  ld_one_more: ['biscuit', 'and one more makes'],
  ld_hint_pairs: ['biscuit', 'Pair up the spots. If every spot has a partner, it is even. If one is left over, it is odd.'],
  ld_even: ['biscuit', 'Every spot has a partner. Even!'],
  ld_odd: ['biscuit', 'One spot is left over. Odd!'],
  ld_last: ['thistle', 'It is this one. Tap it!'],

  // ---- Bluebell Word Families (Fennimore) ----
  bb_intro: ['fennimore', 'When words sound alike at the end, my bluebells ring.'],
  bb_q_rhyme: ['biscuit', 'Ring every bell that rhymes with'],
  bb_q_family: ['biscuit', 'Ring every bell in the same word family as'],
  bb_listen: ['biscuit', 'Listen to the end of the word.'],
  bb_look_end: ['biscuit', 'Look at the end of each word. A family ends the same way.'],
  bb_rhymes: ['biscuit', 'rhymes with'],
  bb_more: ['biscuit', 'Ding! Find another one.'],
  bb_last: ['fennimore', 'Ring the glowing bell.'],
};

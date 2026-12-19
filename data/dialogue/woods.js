// The Whispering Woods and the Witch Hut: the Woods loop, the Bottle Map, Hazel's clearing and
// hut, her rewards (Shrinking Potion, Magic Wand, Wishing Snow Globe) and two puzzles
// (Potion Brewing, Spell Casting).
// Format: id: [speaker, text, optional note for the voice actor].
// Lines that end without punctuation are phrases joined to a word or number clip. Those are
// always Biscuit's, so the word and number clips only ever need Biscuit's voice.
export default {
  // ---- the Whispering Woods ----
  biscuit_woods_arrive: ['biscuit', 'The Whispering Woods! Every path looks the same.'],
  biscuit_woods_map: ['biscuit', 'Let us read the Bottle Map. I can tap it in Rolly!'],
  biscuit_woods_nomap: ['biscuit', 'Look for the one thing that is different. Maybe it shows the way.'],
  biscuit_woods_rock: ['biscuit', 'A tall, thin rock.'],
  biscuit_woods_bird: ['biscuit', 'A kookaburra! It is laughing at me!'],
  biscuit_woods_mushrooms: ['biscuit', 'A ring of red mushrooms!'],
  biscuit_woods_log: ['biscuit', 'A hollow log. I can see right through it!'],
  biscuit_woods_owl: ['biscuit', 'A sleepy owl. Shh!', 'whispering'],
  biscuit_woods_right_01: ['biscuit', 'This way feels right!'],
  biscuit_woods_right_02: ['biscuit', 'Deeper and deeper into the Woods!'],
  biscuit_woods_wrong_01: ['biscuit', 'The wind is giggling. Hey, this is where we started!'],
  biscuit_woods_wrong_02: ['biscuit', 'Oh! We are back at the beginning.'],
  biscuit_woods_blown: ['biscuit', 'Whoosh! The giggly breeze blew us all the way back to the Park!'],

  // ---- the Bottle Map ----
  biscuit_map_read: ['biscuit', 'Let us read the map! Tap a word to hear it.'],
  biscuit_map_pics: ['biscuit', 'Let us read the map! Follow the arrows.'],

  // ---- the Witch Hut clearing ----
  hazel_hi_01: ['hazel', "Hee hee! A visitor! Hello, I'm Hazel. I'm a witch. A hedgehog witch!", 'giggly and kind'],
  biscuit_hi_hazel: ['biscuit', "Hi Hazel! I'm Biscuit. I found the way through the Woods!"],
  hazel_hi_02: ['hazel', 'Clever you! I opened my mossy gate, so now you can come straight from the Park.'],
  hazel_hi_03: ['hazel', 'Come inside my hut. I can teach you potions and spells!'],
  hazel_clearing: ['hazel', 'My potion bench and my spellbook are inside. Come in, come in!'],
  hazel_clearing_done: ['hazel', 'Hee hee! Come and brew with me again any time.'],
  biscuit_found_fins: ['biscuit', 'Rocket fins! They will help our rocket fly straight!'],
  biscuit_herbs: ['biscuit', "Mmm. Hazel's herbs smell like peppermint!"],
  biscuit_broom: ['biscuit', 'The broom is sweeping all by itself!'],
  biscuit_pumpkin: ['biscuit', 'Did that pumpkin just wink at me?'],
  biscuit_cauldron: ['biscuit', 'Excuse you, cauldron!'],

  // ---- inside the hut ----
  hazel_inside_hi: ['hazel', 'Welcome to my hut! Tap my potion bench, or my spellbook.'],
  hazel_inside_again: ['hazel', 'Brew a potion or cast a spell. Every one earns you coins!'],
  biscuit_jars: ['biscuit', 'The jars are rattling! Something in there is wiggly.'],
  hazel_more_2: ['hazel', "Two more, and I'll have a present for you!"],
  hazel_more_1: ['hazel', "Just one more, and I'll have a present for you!"],
  hazel_give_potion: ['hazel', 'Here is a Shrinking Potion! One sip makes you tiny. It fills itself back up, so you can use it again and again.'],
  hazel_potion_oak: ['hazel', 'Try it by the old oak tree in your garden. I hear there is a tiny door.'],
  hazel_give_wand: ['hazel', 'Here is a Magic Wand, just for you! Tap it, then tap anywhere for fireworks.'],
  hazel_give_globe: ['hazel', 'You learned potions and spells! Take my Wishing Snow Globe. Shake it to zoom to places you have been.'],
  biscuit_thanks_hazel: ['biscuit', 'Thank you, Hazel!'],

  // ---- the pocket items ----
  item_rocketfins: ['biscuit', 'The rocket fins, for the trip to the Moon!'],
  item_shrinkingpotion: ['biscuit', 'The Shrinking Potion. Hazel said to try it by the old oak in our garden.'],
  item_magicwand: ['biscuit', 'The Magic Wand.'],
  item_snowglobe: ['biscuit', 'The Wishing Snow Globe.'],
  biscuit_wand_on: ['biscuit', 'Wand on! Tap anywhere for fireworks!'],
  biscuit_wand_off: ['biscuit', 'Wand away.'],
  biscuit_globe_where: ['biscuit', 'Where shall we go? Pick a snow globe!'],
  biscuit_globe_not_yet: ['biscuit', 'We have not been there yet.'],
  biscuit_globe_shake: ['biscuit', 'Shake, shake, shake!'],
  biscuit_potion_oak: ['biscuit', 'One sip and I will be tiny! But the fairies are not ready for visitors yet.'],

  // ---- Zibby's hints ----
  zibby_hint_bottle: ['biscuit', 'Zibby saw a bottle bobbing near the beach!'],
  zibby_hint_woods: ['biscuit', 'Zibby wants to follow the Bottle Map up into the Woods!'],
  zibby_hint_hazel: ['biscuit', 'Zibby wants to visit Hazel and learn some magic!'],

  // ---- Potion Brewing (Hazel) ----
  pb_intro: ['biscuit', "Let's make a potion!"],
  pb_scoops_of: ['biscuit', 'scoops of'],
  pb_scoop_of: ['biscuit', 'scoop of'],
  pb_tap_jar: ['hazel', 'Tap the jar to add each scoop. Then stir with my spoon!'],
  pb_need_more: ['hazel', 'Not yet! It needs more.'],
  pb_too_many: ['hazel', 'Oops, too many! The pot tipped them out. Let us try again.'],
  pb_count_scoops: ['hazel', 'Look at the card. Count each scoop as you add it.'],
  pb_we_need: ['biscuit', 'We need'],
  pb_and: ['biscuit', 'and'],
  pb_how_many_all: ['hazel', 'How many scoops is that in all?'],
  pb_count_all: ['hazel', 'Count all the scoops on the card with me.'],
  pb_heavier: ['hazel', 'Which one is heavier?'],
  pb_lighter: ['hazel', 'Which one is lighter?'],
  pb_heavy_hint: ['hazel', 'Heavy things are hard to lift. Light things are easy to lift.'],
  pb_how_long: ['biscuit', 'How many spoons long is the'],
  pb_count_spoons: ['hazel', 'Count the spoons under it, from one end to the other.'],
  pb_fill_half: ['hazel', 'Fill the jar half way, then stir!'],
  pb_fill_quarter: ['hazel', 'Fill the jar one quarter of the way, then stir!'],
  pb_fill_three: ['hazel', 'Fill the jar three quarters of the way, then stir!'],
  pb_fill_full: ['hazel', 'Fill the jar all the way to the top, then stir!'],
  pb_hint_half: ['hazel', 'Half way is the middle line. That is two of the four parts.'],
  pb_hint_quarter: ['hazel', 'A quarter is one of the four parts. Stop at the first line.'],
  pb_hint_three: ['hazel', 'Three quarters is three of the four parts. Stop at the third line.'],
  pb_hint_full: ['hazel', 'All the way means every part, right to the top.'],
  pb_pour: ['hazel', 'Tap the bottle to pour, then stir with my spoon!'],
  hazel_last: ['hazel', 'It is this one. Tap it!'],
  pb_last_stir: ['hazel', 'Now tap my spoon to stir!'],

  // ---- Spell Casting (Hazel) ----
  sc_intro: ['biscuit', "Let's cast a spell!"],
  sc_rhyme_q: ['biscuit', 'Which one rhymes with'],
  sc_then_wand: ['hazel', 'Pick one, then tap my wand to cast the spell!'],
  sc_tap_wand: ['hazel', 'Yes! Now tap my wand!'],
  sc_listen_end: ['hazel', 'Listen to the end of each word. Rhymes sound the same at the end.'],
  sc_this_says: ['biscuit', 'This says'],
  sc_make_it_say: ['biscuit', 'Make it say'],
  sc_sound_hint: ['hazel', 'Say the new word slowly. Listen for the sound that changed.'],
  sc_magic_e: ['biscuit', 'Add a magic e to'],
  sc_what_now: ['biscuit', 'What does it say now?'],
  sc_e_hint: ['hazel', 'The magic e makes the vowel say its own name!'],
};

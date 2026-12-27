// The Mermaid Palace: Reef Gate (Sir Bubbles, Seahorse Race), Throne Room (Queen Pearla,
// Sunken Library), Royal Arcade (Shelby's Boutique, Inky's Dye Shop and Pearl Patterns; their
// shop lines are in wardrobe.js) and the Sunken Ship (the lost crown).
// Format: id: [speaker, text, optional note for the voice actor].
// Lines that end without punctuation are phrases joined to a word or number clip.
import { STORY_LINES } from '../stories.js';

export default {
  // ---- diving in ----
  biscuit_dive_first: ['biscuit', 'Splash! I can breathe with my scuba gear. Look, a palace under the sea!'],
  biscuit_shells_found: ['biscuit', 'Ooh, hidden shells! Shells are money down here.'],

  // ---- Reef Gate: Sir Bubbles ----
  bubbles_halt: ['sirBubbles', 'Halt! Who goes there?', 'pompous but sweet pufferfish guard'],
  bubbles_friends: ['sirBubbles', 'Only friends of Queen Pearla may pass through the coral gate.'],
  bubbles_conch: ['sirBubbles', "The queen's friends always bring a conch shell, to call her with. Do you have one?"],
  bubbles_need_conch: ['sirBubbles', 'No conch shell, no entry! Rules are rules.'],
  bubbles_conch_yes: ['sirBubbles', 'A conch shell! Then you are a friend of the queen. Allow me!'],
  bubbles_make_way: ['sirBubbles', 'Make way for Biscuit! The gate is open.'],
  bubbles_welcome_back: ['sirBubbles', 'Welcome back, friend of the queen!'],
  bubbles_race: ['sirBubbles', 'Fancy a seahorse race? Tap the race arch!'],
  bubbles_puff: ['sirBubbles', 'Oops! I puff up when I get excited.'],

  // ---- Throne Room: Queen Pearla ----
  biscuit_palace_wow: ['biscuit', 'Wow! A throne made of a giant shell!'],
  pearla_hi_01: ['pearla', 'Oh, hello there! I am Queen Pearla, queen of the sea.', 'kind, warm mer-seal queen'],
  pearla_hi_02: ['pearla', 'I have lost my crown! I took it to the old sunken ship, and now I cannot find it.'],
  pearla_hi_03: ['pearla', 'Could you look for it? Go down through the hatch in the floor.'],
  pearla_crown_again: ['pearla', 'Any luck with my crown? It must be somewhere in the sunken ship.'],
  pearla_crown_back: ['pearla', 'My crown! You found it! Thank you, thank you, Biscuit!'],
  pearla_porthole: ['pearla', 'Please take this round window from the old ship. It might help with your rocket!'],
  biscuit_porthole: ['biscuit', 'A porthole window! That is a rocket part. I can take it to the launch pad.'],
  pearla_thanks_again: ['pearla', 'My crown fits perfectly. You are a true friend, Biscuit.'],
  pearla_library: ['pearla', 'Do you like stories? My library has lots. Tap the bookshelf!'],

  // ---- Royal Arcade ----
  biscuit_arcade: ['biscuit', 'Shops under the sea! Clothes, inks, and a pearl game.'],

  // ---- Sunken Ship: the lost crown ----
  biscuit_ship_wow: ['biscuit', 'An old sunken ship! Let me look around.'],
  biscuit_ship_crown: ['biscuit', "The sunken ship! Queen Pearla's crown must be here somewhere. Let's look everywhere!"],
  biscuit_ship_pot_empty: ['biscuit', 'Just an empty pot.'],
  biscuit_ship_barrel: ['biscuit', 'A fish in the barrel! No crown in there.'],
  biscuit_ship_hammock: ['biscuit', 'Shh, a crab is sleeping in the hammock. No crown there.'],
  biscuit_ship_wheel: ['biscuit', 'Wheee! Full speed ahead!'],
  biscuit_found_key: ['biscuit', 'A key in the pot! I wonder what it opens.'],
  biscuit_chest_locked: ['biscuit', 'The chest is locked. I need a key.'],
  biscuit_found_crown: ['biscuit', "The queen's crown! Let's take it back to her."],
  biscuit_chest_empty_ship: ['biscuit', 'The chest is empty now.'],
  item_shipkey: ['biscuit', 'An old key from the sunken ship.'],
  item_pearlcrown: ['biscuit', "Queen Pearla's crown. She will be so happy!"],

  // ---- Zibby's hints ----
  zibby_hint_dive: ['zibby', 'You have all your scuba gear! Dive in from the end of the dock.'],
  zibby_hint_conch: ['zibby', 'The pufferfish wants a conch shell. Sunny the seal at the Zoo might give you one!'],
  zibby_hint_crown: ['zibby', "The queen's crown is in the sunken ship. Look in everything!"],
  zibby_hint_crown_back: ['zibby', 'You found the crown! Bring it to Queen Pearla in the throne room.'],

  // ---- Seahorse Race (Sir Bubbles; numbers are Biscuit's clips) ----
  sr_intro: ['sirBubbles', 'Welcome to the Seahorse Race! Answer each one to help your seahorse swim to the finish.'],
  sr_what_is: ['biscuit', 'What is'],
  sr_what_number: ['biscuit', 'what number'],
  sr_start_at: ['biscuit', 'Start at'],
  sr_count_on: ['biscuit', 'and count on'],
  sr_count_back: ['biscuit', 'and count back'],
  sr_count_up: ['biscuit', 'Count up to'],
  sr_make_ten: ['biscuit', 'Make a ten first, then add the rest.'],
  sr_last: ['biscuit', 'Tap the glowing bubble!'],

  // ---- Pearl Patterns (Shelby; bead names and numbers are Biscuit's clips) ----
  prl_intro: ['shelby', "Let's make necklaces, darling! Every necklace has a pattern."],
  prl_q_next: ['shelby', 'What comes next on the necklace?'],
  prl_q_next_short: ['shelby', 'What comes next?'],
  prl_q_missing: ['shelby', 'Which one goes in the empty spot?'],
  prl_q_grow: ['shelby', 'This pattern grows! How many pearls come next?'],
  prl_is: ['biscuit', 'Is'],
  prl_even_or_odd: ['biscuit', 'even or odd?'],
  prl_hint_pairs: ['biscuit', 'Can every pearl find a partner? If one is left over, it is odd.'],
  prl_hint_even: ['biscuit', 'Even numbers end in zero, two, four, six or eight. Look at the ones.'],
  prl_ones: ['biscuit', 'The ones digit is'],
  prl_hint_grow: ['biscuit', 'One more each time!'],
  prl_hint_grow2: ['biscuit', 'Two more each time!'],
  prl_count_by: ['biscuit', 'Count by'],
  prl_count_back_by: ['biscuit', 'Count back by'],
  prl_hmm: ['biscuit', 'hmm,'],
  prl_last: ['biscuit', 'Tap the glowing one!'],

  // ---- Sunken Library (Pearla; the stories themselves are in data/stories.js) ----
  lib_intro: ['pearla', 'Welcome to my library! Let me share a story with you.'],
  lib_read_then: ['pearla', 'Read the story. Then answer my question.'],
  lib_q_order: ['pearla', 'Read the story. Then tap the cards in the order they happened.'],
  lib_q_order_short: ['pearla', 'Tap the cards in the order they happened.'],
  lib_hint_listen: ['pearla', 'Listen again.'],
  lib_hint_order: ['pearla', "Let's read it together."],
  lib_what_first: ['pearla', 'What happened first?'],
  lib_what_next: ['pearla', 'What happened next?'],
  lib_last: ['pearla', 'Tap the glowing one.'],
  lib_last_card: ['pearla', 'Tap the glowing card.'],
  ...STORY_LINES,
};

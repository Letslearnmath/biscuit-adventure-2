// Stories for the Sunken Library (puzzles/sunkenLibrary.js), read by Queen Pearla.
// Every sentence, question and event card is a whole line in Pearla's voice; STORY_LINES turns
// the stories into dialogue lines (data/dialogue/mermaid.js), so the text lives in one place.
//   STORIES_K (Kindergarten): listen, then answer who/what with a picture (picture names from
//     data/pictures.js). `pics` are shown while she reads; `lure` is a tempting wrong picture.
//   STORIES_1 (1st grade): 2-3 sentences to read, a question, and three word answers.
//   STORIES_2 (2nd grade): a short paragraph and three events to put in order.
const K = [
  ['dog', ['The dog dug a hole in the garden.', 'He found a big bone!'], 'What did the dog find?', 'bone', ['bone', 'cake', 'hat'], ['dog'], 'dog'],
  ['frog', ['A frog sat on a log.', 'A bug flew by, and the frog ate it!'], 'Who sat on the log?', 'frog', ['frog', 'pig', 'cat'], ['log', 'bug'], 'bug'],
  ['chick', ['The hen had a little chick.', 'The chick liked to eat corn.'], 'What did the chick like to eat?', 'corn', ['corn', 'fish', 'pie'], ['hen', 'chick'], 'chick'],
  ['monkey', ['A monkey climbed a tall tree.', 'At the top, he found a banana.'], 'What did the monkey find?', 'banana', ['banana', 'apple', 'carrot'], ['monkey'], 'monkey'],
  ['cat', ['The cat put on a hat.', 'Then the cat rode a bike to the park.'], 'What did the cat ride?', 'bike', ['bike', 'bus', 'ship'], ['cat', 'hat'], 'hat'],
  ['crab', ['A crab lived in a tide pool.', 'One day, a little fish came to play.'], 'Who came to play with the crab?', 'fish', ['fish', 'rabbit', 'bird'], ['crab'], 'crab'],
  ['rabbit', ['The rabbit was very hungry.', 'She ate a big orange carrot.'], 'What did the rabbit eat?', 'carrot', ['carrot', 'cookie', 'bone'], ['rabbit'], 'rabbit'],
  ['penguin', ['A penguin went for a swim.', 'He swam with a big fish.'], 'Who went for a swim?', 'penguin', ['penguin', 'elephant', 'pig'], ['fish'], 'fish'],
];
export const STORIES_K = K.map(([id, sents, q, ans, opts, pics, lure]) => ({
  id: `slk_${id}`, sents, lines: sents.map((_, i) => `slk_${id}_${i + 1}`), q: `slk_${id}_q`, qText: q, ans, opts, pics, lure,
}));

const ONE = [
  ['kite', 'Sam has a red kite. The wind is strong today. Sam flies his kite up high.', 'What does Sam have?', 'kite', ['kite', 'drum', 'map']],
  ['shell', 'Mia went to the beach. She dug in the sand and found a shell. She put it in her bag.', 'What did Mia find?', 'shell', ['shell', 'crab', 'hat']],
  ['pig', 'The pig was hot. He jumped in the mud. Now he is cool and happy.', 'Where did the pig jump?', 'mud', ['mud', 'pond', 'bed']],
  ['bear', 'Ben the bear woke up. He was very hungry. He ate a big pot of honey.', 'How did Ben feel?', 'hungry', ['hungry', 'sad', 'cold']],
  ['rain', 'It is raining. Lily puts on her boots and coat. She jumps in every puddle.', 'What is the weather?', 'rainy', ['rainy', 'sunny', 'snowy']],
  ['owl', 'The owl sleeps all day. At night she wakes up. She flies over the trees.', 'When does the owl wake up?', 'night', ['night', 'morning', 'lunch']],
  ['seed', 'Tom planted a seed. He gave it water and sun. Soon it grew into a sunflower.', 'What did the seed grow into?', 'sunflower', ['sunflower', 'tree', 'carrot']],
  ['ducks', 'Two ducks swam in the pond. A frog sat on a lily pad. The ducks said quack!', 'How many ducks swam in the pond?', 'two', ['two', 'one', 'three']],
];
const sentences = (text) => text.match(/[^.!?]+[.!?]/g).map((t) => t.trim());
export const STORIES_1 = ONE.map(([id, text, q, ans, opts]) => {
  const sents = sentences(text);
  return { id: `sl1_${id}`, text, sents, lines: sents.map((_, i) => `sl1_${id}_${i + 1}`), q: `sl1_${id}_q`, qText: q, ans, opts };
});

const TWO = [
  ['cake', 'Biscuit wanted to bake a cake. First, she mixed flour and eggs in a big bowl. Then she poured it into a pan. When it was done, she put pink frosting on top. Her friends all had a slice!',
    ['She mixed flour and eggs.', 'She poured it into a pan.', 'She put frosting on top.']],
  ['otter', 'Ollie the otter found a shiny shell on the beach. He washed it in the waves. Next, he tied it on a string. Then he gave it to his mom as a necklace. She wore it every day.',
    ['Ollie found a shell.', 'He tied it on a string.', 'He gave it to his mom.']],
  ['seed', 'A little seed fell into the soil. Rain came, and the seed began to grow roots. Soon a green sprout popped up. After many sunny days, a bright yellow flower bloomed.',
    ['A seed fell into the soil.', 'A green sprout popped up.', 'A yellow flower bloomed.']],
  ['letter', "Pip had a letter to deliver. He flew over the hills to Bea's house. He knocked on the door, but no one was home. So he left the letter under the mat.",
    ['Pip flew over the hills.', 'He knocked on the door.', 'He left the letter under the mat.']],
  ['snow', 'It snowed all night. In the morning, Rosie put on her mittens. She rolled three big snowballs. Then she stacked them up and gave her snowman a carrot nose.',
    ['It snowed all night.', 'Rosie rolled three snowballs.', 'She gave the snowman a nose.']],
  ['party', 'Queen Pearla wanted to have a party. She sent invitations to all the fish. Then she hung sparkly lights in the palace. At last, the guests arrived and everyone danced.',
    ['Pearla sent invitations.', 'She hung sparkly lights.', 'The guests arrived and danced.']],
];
export const STORIES_2 = TWO.map(([id, text, evs]) => {
  const sents = sentences(text);
  return { id: `sl2_${id}`, text, sents, lines: sents.map((_, i) => `sl2_${id}_${i + 1}`), events: evs.map((t, i) => ({ id: `sl2_${id}_e${i + 1}`, text: t })) };
});

/** Every story sentence, question and event card as Pearla's dialogue lines. */
export const STORY_LINES = {};
for (const s of [...STORIES_K, ...STORIES_1, ...STORIES_2]) {
  s.lines.forEach((id, i) => { STORY_LINES[id] = ['pearla', s.sents[i], 'Sunken Library story, read slowly and clearly']; });
  if (s.q) STORY_LINES[s.q] = ['pearla', s.qText];
  (s.events || []).forEach((e) => { STORY_LINES[e.id] = ['pearla', e.text, 'Sunken Library event card']; });
}

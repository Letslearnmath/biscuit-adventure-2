// Word bank. Every word is decodable, kid-appropriate and has a matching
// picture in pictures.js. `ph` lists its sounds (digraphs kept together).
// To add a word: add it here, draw it in pictures.js, and it joins the puzzles.
const w = (word, ph, ...tags) => ({ w: word, ph: ph.split(' '), tags });

export const WORDS = [
  // CVC words
  w('cat', 'c a t', 'cvc', 'animal'), w('dog', 'd o g', 'cvc', 'animal'), w('hen', 'h e n', 'cvc', 'animal'),
  w('pig', 'p i g', 'cvc', 'animal'), w('fox', 'f o x', 'cvc', 'animal'), w('bug', 'b u g', 'cvc', 'animal'),
  w('bat', 'b a t', 'cvc', 'animal'), w('rat', 'r a t', 'cvc', 'animal'),
  w('sun', 's u n', 'cvc'), w('hat', 'h a t', 'cvc'), w('cup', 'c u p', 'cvc'), w('bed', 'b e d', 'cvc'),
  w('net', 'n e t', 'cvc'), w('jug', 'j u g', 'cvc'), w('log', 'l o g', 'cvc'), w('mop', 'm o p', 'cvc'),
  w('pot', 'p o t', 'cvc'), w('web', 'w e b', 'cvc'), w('van', 'v a n', 'cvc'), w('bus', 'b u s', 'cvc'),
  // digraphs and blends
  w('shell', 'sh e ll', 'digraph'), w('chip', 'ch i p', 'digraph'), w('fish', 'f i sh', 'digraph'), w('ship', 'sh i p', 'digraph'),
  w('moth', 'm o th', 'digraph'), w('bath', 'b a th', 'digraph'), w('chick', 'ch i ck', 'digraph'), w('shed', 'sh e d', 'digraph'),
  w('frog', 'f r o g', 'blend'), w('slug', 's l u g', 'blend'), w('crab', 'c r a b', 'blend'),
  w('drum', 'd r u m', 'blend'), w('flag', 'f l a g', 'blend'), w('star', 's t ar', 'blend'),
  // silent-e words: the vowel "says its name" (capital letter = long vowel sound)
  w('cake', 'c A k', 'silent-e'), w('gate', 'g A t', 'silent-e'), w('bike', 'b I k', 'silent-e'), w('kite', 'k I t', 'silent-e'),
  w('rope', 'r O p', 'silent-e'), w('cone', 'c O n', 'silent-e'), w('bone', 'b O n', 'silent-e'), w('cube', 'c U b', 'silent-e'),
  w('cape', 'c A p', 'silent-e'), w('pine', 'p I n', 'silent-e'), w('tube', 't U b', 'silent-e'), w('cane', 'c A n', 'silent-e'),
];

const tagged = (t) => WORDS.filter((x) => x.tags.includes(t));
export const CVC = tagged('cvc');                       // Tier 1: beginning sounds (all start with one clear consonant)
export const CVC_ANIMALS = tagged('animal');            // Tier 2: CVC names
export const TRICKY = [...tagged('digraph'), ...tagged('blend')]; // Tier 3: digraphs and blends
export const DIGRAPH = tagged('digraph');
export const SILENT_E = tagged('silent-e');

// Rhyme families. `pics` are pictured words (possible answers); `say` are extra
// spoken-only rhyming words used as the target ("Which one rhymes with mat?").
export const RHYMES = [
  { pics: ['cat', 'hat', 'bat', 'rat'], say: ['mat', 'sat'] },
  { pics: ['bug', 'jug', 'slug'], say: ['mug', 'rug', 'hug'] },
  { pics: ['dog', 'log', 'frog'], say: ['fog', 'jog', 'hog'] },
  { pics: ['chip', 'ship'], say: ['lip', 'zip', 'dip'] },
  { pics: ['hen'], say: ['pen', 'ten', 'men'] },
  { pics: ['sun'], say: ['run', 'fun', 'bun'] },
  { pics: ['pot'], say: ['hot', 'dot', 'cot'] },
  { pics: ['net'], say: ['wet', 'jet', 'pet'] },
  { pics: ['bed'], say: ['red', 'fed'] },
  { pics: ['mop'], say: ['hop', 'top', 'pop'] },
  { pics: ['van'], say: ['man', 'fan', 'can', 'pan'] },
  { pics: ['pig'], say: ['wig', 'dig', 'big'] },
  { pics: ['fox'], say: ['box'] },
  { pics: ['fish'], say: ['dish', 'wish'] },
  { pics: ['shell'], say: ['bell', 'well', 'tell'] },
  { pics: ['flag'], say: ['bag', 'tag', 'wag'] },
  { pics: ['star'], say: ['car', 'jar', 'far'] },
  { pics: ['drum'], say: ['hum', 'gum', 'yum'] },
  { pics: ['crab'], say: ['cab', 'tab', 'grab'] },
];
export const wordInfo = (word) => WORDS.find((x) => x.w === word);

// Letter pairs that look or sound alike; kept apart at the easiest step.
export const CONFUSABLE = [['b', 'p'], ['b', 'd'], ['d', 't'], ['m', 'n'], ['f', 'v'], ['c', 'j'], ['s', 'f'], ['p', 'd']];

// How isolated letter sounds are produced, in order of preference:
//   1. a recording: audio/ph_<sound>.mp3 (e.g. ph_s.mp3, ph_sh.mp3) — always best;
//   2. a synthesized sound for the ones in SYNTH_PHONEMES (hisses and the two
//      short vowels text-to-speech has no word for) — see engine/sfx.js;
//   3. the text-to-speech stand-in below.
// RULE: every stand-in must be something a voice reads as a word or syllable.
// Never use vowel-less runs like "sss" or "mmm": voices spell those out
// ("S, S, S"). The consonant stand-ins therefore carry a small "uh".
export const PHONEMES = {
  b: 'buh', c: 'kuh', d: 'duh', f: 'fuh', g: 'guh', h: 'huh', j: 'juh', k: 'kuh', l: 'luh', m: 'muh',
  n: 'nuh', p: 'puh', r: 'ruh', s: 'suh', t: 'tuh', v: 'vuh', w: 'wuh', x: 'kuh suh', y: 'yuh', z: 'zuh',
  a: 'ah', e: 'eh', i: 'ih', o: 'ah', u: 'uh',
  sh: 'shuh', ch: 'chuh', th: 'thuh', ll: 'luh', ck: 'kuh', ar: 'are', or: 'or', ir: 'er',
  A: 'A', E: 'E', I: 'I', O: 'O', U: 'U',   // long vowels: the letter's name (clips: ph_long_a.mp3 ...)
};
export const SYNTH_PHONEMES = new Set(['s', 'sh', 'f', 'th', 'x', 'a', 'i']);

// ---- game 2 ----
// Words that game 2's puzzles say on their own (inside generated sentences) but that are not in
// WORDS above. The voice pipeline lists these as word_<word>.mp3 clips too.
export const SIGHT = [
  ['the', 'see', 'go', 'can', 'we', 'me', 'my', 'to', 'and', 'is', 'it', 'up'],
  ['said', 'was', 'they', 'you', 'have', 'what', 'come', 'here', 'look', 'like', 'want', 'there'],
  ['because', 'around', 'would', 'could', 'their', 'very', 'again', 'every', 'always', 'which', 'about', 'before'],
];
export const BOSSY_R = { ar: ['star', 'car', 'barn'], or: ['fork', 'corn', 'horn'], ir: ['bird', 'shirt', 'skirt'] };
export const COMPOUNDS = [
  ['sun', 'flower'], ['rain', 'bow'], ['cup', 'cake'], ['star', 'fish'], ['pop', 'corn'], ['snow', 'man'],
  ['foot', 'ball'], ['bath', 'tub'], ['pan', 'cake'], ['sun', 'shine'], ['rain', 'coat'], ['snow', 'ball'],
  ['star', 'light'], ['cup', 'board'], ['fish', 'bowl'], ['moon', 'light'],
];
export const SPOKEN_WORDS = [
  'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown', 'black', 'white',   // Inky's ink pots
  'shell', 'star', 'even', 'odd',   // Pearl Patterns
  ...SIGHT.flat(), ...Object.values(BOSSY_R).flat(),
  ...new Set(COMPOUNDS.flat()), ...COMPOUNDS.map(([a, b]) => a + b),
  'lemonade', 'cookie', 'apple', 'popcorn', 'pie', 'cents',
];

// ---- game 2: the Zoo ----
/** Feeding Time: the animals and their food (plural word on the sign, picture name). */
export const ZOO_ANIMALS = ['lion', 'monkey', 'penguin', 'elephant', 'seal'];
export const ZOO_FOOD = { fish: 'fish', apples: 'apple', bananas: 'banana', carrots: 'carrot', berries: 'berries', leaves: 'leaves' };
/** Animal Sound Match: syllable counts (each has a picture) and short/long vowel words. */
export const SYLLABLES = {
  1: ['cat', 'sun', 'fish', 'frog', 'dog', 'ship'],
  2: ['apple', 'cookie', 'popcorn', 'monkey', 'penguin', 'rabbit'],
  3: ['sunflower', 'lemonade', 'elephant', 'banana', 'butterfly', 'flamingo'],
};
export const VOWEL_WORDS = {
  long: [['cake', 'a'], ['gate', 'a'], ['bike', 'i'], ['kite', 'i'], ['rope', 'o'], ['cone', 'o'], ['bone', 'o'], ['cube', 'u']],
  short: [['cat', 'a'], ['hat', 'a'], ['pig', 'i'], ['fish', 'i'], ['pot', 'o'], ['log', 'o'], ['sun', 'u'], ['cup', 'u'], ['bug', 'u'], ['web', 'e'], ['bed', 'e'], ['net', 'e']],
};
/** Harder levels: written words with no pictures. */
export const SYLLABLES_HARD = {
  2: ['picnic', 'rocket', 'kitten', 'basket', 'pumpkin', 'sandwich'],
  3: ['dinosaur', 'umbrella', 'tomato', 'octopus', 'kangaroo', 'computer'],
  4: ['caterpillar', 'watermelon', 'alligator', 'helicopter', 'macaroni', 'avocado'],
};
export const VOWEL_WORDS_HARD = {
  long: [['rain', 'a'], ['plane', 'a'], ['boat', 'o'], ['note', 'o'], ['tree', 'e'], ['seed', 'e'], ['night', 'i'], ['slide', 'i'], ['smile', 'i'], ['goat', 'o'], ['snail', 'a'], ['mule', 'u']],
  short: [['frog', 'o'], ['chop', 'o'], ['stamp', 'a'], ['clap', 'a'], ['drum', 'u'], ['plum', 'u'], ['nest', 'e'], ['sled', 'e'], ['crib', 'i'], ['twig', 'i'], ['sock', 'o'], ['fish', 'i']],
};
SPOKEN_WORDS.push(...ZOO_ANIMALS, ...Object.keys(ZOO_FOOD), ...Object.values(ZOO_FOOD), 'the', 'eats', 'berry', 'leaf',
  ...Object.values(SYLLABLES).flat(), ...VOWEL_WORDS.long.map(([w]) => w), ...VOWEL_WORDS.short.map(([w]) => w));

// ---- game 2: the Lighthouse and Ocean ----
/** Word Fishing: sight words by grade (Dolch lists). Look-alikes make harder distractors. */
export const SIGHT_WORDS = {
  1: ['the', 'see', 'I', 'a', 'and', 'can', 'go', 'to', 'is', 'it', 'my', 'we', 'you', 'up', 'look', 'play', 'red', 'big', 'come', 'here', 'me', 'in', 'not', 'one'],
  2: ['said', 'was', 'they', 'have', 'of', 'what', 'when', 'were', 'there', 'could', 'from', 'some', 'then', 'them', 'any', 'again', 'every', 'know', 'once', 'over', 'put', 'old', 'by', 'has'],
  3: ['because', 'around', 'would', 'which', 'why', 'always', 'before', 'both', 'been', 'found', 'does', 'very', 'their', 'those', 'write', 'these', 'upon', 'sleep', 'right', 'first', 'many', 'wash', 'buy', 'gave'],
};
export const LOOKALIKE = [['was', 'saw'], ['the', 'then', 'them', 'they', 'there', 'their', 'these', 'those'], ['were', 'where', 'when', 'what'], ['of', 'off', 'for', 'from'],
  ['said', 'sad', 'say'], ['come', 'came', 'some'], ['could', 'would', 'should'], ['been', 'bean'], ['which', 'with', 'witch'], ['found', 'round', 'around'],
  ['here', 'her', 'there'], ['you', 'your'], ['once', 'one'], ['know', 'now', 'no'], ['does', 'goes'], ['write', 'white', 'right'], ['before', 'after'], ['why', 'way', 'when'],
  ['see', 'sea', 'bee'], ['is', 'it', 'in', 'if'], ['big', 'dig', 'pig'], ['can', 'cat', 'car'], ['go', 'to', 'so'], ['my', 'me', 'by'], ['look', 'took', 'book']];
/** Tide Pool Count: the little creatures in the pools (singular, plural). */
export const CRITTERS = [['starfish', 'starfish'], ['crab', 'crabs'], ['shell', 'shells'], ['snail', 'snails'], ['fish', 'fish']];
SPOKEN_WORDS.push(...SIGHT_WORDS[1], ...SIGHT_WORDS[2], ...SIGHT_WORDS[3], ...LOOKALIKE.flat(), ...CRITTERS.flat());

// ---- game 2: the Whispering Woods and the Witch Hut ----
/** Spell Casting. Tier 1: rhyme families (every word pictured). Tier 2: one letter changes
 *  [from, to] (both pictured). Tier 3: magic e [short, long] plus a look-alike distractor. */
export const SPELL_RHYMES = [['cat', 'hat', 'bat', 'rat'], ['dog', 'log', 'frog'], ['bug', 'jug', 'mug', 'slug'], ['hen', 'pen'], ['pig', 'wig'],
  ['can', 'pan', 'van'], ['cap', 'map'], ['star', 'car'], ['cone', 'bone'], ['sun', 'bun']];
export const SPELL_CHANGES = [['pig', 'pin'], ['pin', 'pen'], ['pen', 'hen'], ['cat', 'hat'], ['hat', 'bat'], ['bat', 'rat'], ['cat', 'cap'], ['cap', 'cup'],
  ['bug', 'bus'], ['bug', 'mug'], ['mug', 'jug'], ['dog', 'log'], ['can', 'pan'], ['pan', 'pin'], ['van', 'can'], ['map', 'cap'], ['sun', 'bun'], ['bun', 'bus'], ['pig', 'wig']];
export const MAGIC_E = [['cap', 'cape', 'cup'], ['kit', 'kite', 'cat'], ['cub', 'cube', 'cup'], ['pin', 'pine', 'pen'], ['tub', 'tube', 'bus'], ['can', 'cane', 'cone']];
/** Potion Brewing: scoop ingredients (singular, plural); weighing pairs [heavy, light]; things to measure. */
/** Spell Casting tier 3, steps 2-3: magic e words with no pictures: [short, long, look-alike]. */
export const MAGIC_E_WORDS = [['hop', 'hope', 'hip'], ['plan', 'plane', 'plant'], ['slid', 'slide', 'sled'], ['not', 'note', 'net'],
  ['tap', 'tape', 'top'], ['rob', 'robe', 'rub'], ['cut', 'cute', 'cat'], ['bit', 'bite', 'bat'], ['spin', 'spine', 'span'], ['mad', 'made', 'mud']];
export const POTION_STUFF = ['stardust', 'berries', 'acorns', 'petals', 'bubbles'];
export const WEIGH_PAIRS = [['pumpkin', 'feather'], ['rock', 'leaf'], ['teapot', 'acorn'], ['pumpkin', 'acorn'], ['rock', 'feather'], ['apple', 'feather'], ['teapot', 'leaf'], ['pumpkin', 'leaf']];
export const MEASURE_THINGS = ['wand', 'broom', 'snake'];
/** The Bottle Map: the Woods path in short phrases (Tier 2) and sentences (Tier 3). */
export const WOODS_PATH = [
  { dir: 'up', mark: 'rock', short: ['up', 'at', 'rock'], long: ['Go', 'up', 'at', 'the', 'thin', 'rock.'] },
  { dir: 'right', mark: 'bird', short: ['right', 'at', 'bird'], long: ['Go', 'right', 'at', 'the', 'laughing', 'bird.'] },
  { dir: 'up', mark: 'mushrooms', short: ['up', 'at', 'mushrooms'], long: ['Go', 'up', 'past', 'the', 'red', 'mushrooms.'] },
  { dir: 'left', mark: 'log', short: ['left', 'at', 'log'], long: ['Go', 'left', 'at', 'the', 'hollow', 'log.'] },
  { dir: 'up', mark: 'owl', short: ['up', 'at', 'owl'], long: ['Go', 'up', 'by', 'the', 'sleepy', 'owl.'] },
];
SPOKEN_WORDS.push(...SPELL_RHYMES.flat(), ...SPELL_CHANGES.flat(), ...MAGIC_E.flat(), ...POTION_STUFF, ...WEIGH_PAIRS.flat(), ...MEASURE_THINGS,
  ...WOODS_PATH.flatMap((p) => [...p.short, ...p.long.map((w) => w.toLowerCase().replace(/[.]/g, ''))]));

// ---- game 2: the Fairy Garden ----
/** Bluebell Word Families: Tier 2 short families, Tier 3 longer families, and look-alike extras. */
export const BELL_FAMILIES = {
  2: { at: ['cat', 'hat', 'bat', 'rat', 'mat', 'sat'], ig: ['pig', 'wig', 'dig', 'big', 'jig'], op: ['mop', 'top', 'hop', 'pop', 'stop'] },
  '2b': { ack: ['back', 'sack', 'black', 'snack', 'track'], ill: ['hill', 'pill', 'spill', 'grill', 'still'], ump: ['jump', 'bump', 'lump', 'stump', 'plump'] },
  '3b': { ain: ['rain', 'train', 'brain', 'chain', 'plain'], eet: ['feet', 'meet', 'sweet', 'street', 'sheet'], oat: ['boat', 'goat', 'coat', 'float', 'throat'] },
  3: { ake: ['cake', 'lake', 'make', 'bake', 'rake', 'snake'], ight: ['light', 'night', 'right', 'bright', 'tight', 'sight'], ing: ['king', 'ring', 'sing', 'wing', 'swing', 'thing'] },
};
export const BELL_EXTRAS = { '2b': ['bat', 'sick', 'block', 'hall', 'spell', 'jam', 'stamp', 'trick'], '3b': ['ran', 'plan', 'fat', 'set', 'bat', 'cot', 'trap', 'sweat'], 2: ['pin', 'hut', 'pet', 'bag', 'tip', 'cup', 'hen', 'bug'], 3: ['bike', 'kite', 'like', 'sink', 'wink', 'cape', 'late', 'fig'] };
SPOKEN_WORDS.push(...Object.values(BELL_FAMILIES).flatMap((t) => Object.values(t).flat()));

// ---- harder levels (12/21): longer pictured words for 2nd grade reading ----
/** Two- and three-syllable words that have pictures (Mail Sort and Signal Light at level 3). */
export const LONG_WORDS = ['monkey', 'penguin', 'rabbit', 'elephant', 'butterfly', 'flamingo', 'sunflower', 'popcorn', 'cookie', 'carrot', 'banana', 'lemonade'];
/** A magic-e word's short-vowel twin, which has a picture too (cap / cape). */
/** Ring Toss tier 3: vowel-team words (written on the sign). */
export const VOWEL_TEAMS = { ai: ['rain', 'tail', 'snail', 'paint', 'train'], ee: ['tree', 'feet', 'sheep', 'bee', 'seed'], oa: ['boat', 'goat', 'coat', 'toad', 'soap'], igh: ['night', 'light', 'high', 'right'] };
/** Duck Pond tier 3, steps 2-3: contractions [first, second, short way]. */
export const CONTRACTIONS = [['do', 'not', "don't"], ['did', 'not', "didn't"], ['can', 'not', "can't"], ['is', 'not', "isn't"], ['was', 'not', "wasn't"],
  ['I', 'am', "I'm"], ['it', 'is', "it's"], ['we', 'will', "we'll"], ['you', 'are', "you're"], ['they', 'are', "they're"], ['let', 'us', "let's"], ['I', 'will', "I'll"], ['we', 'are', "we're"], ['she', 'is', "she's"]];
export const MAGIC_TWIN = { cape: 'cap', kite: 'kit', cube: 'cub', pine: 'pin', tube: 'tub', cane: 'can' };
SPOKEN_WORDS.push(...LONG_WORDS, ...Object.values(VOWEL_TEAMS).flat(), ...MAGIC_E_WORDS.flat(), ...Object.values(BELL_EXTRAS).flat(),
  ...CONTRACTIONS.flatMap(([a, b]) => [a, b]), ...Object.values(SYLLABLES_HARD).flat(), ...VOWEL_WORDS_HARD.long.map(([w]) => w), ...VOWEL_WORDS_HARD.short.map(([w]) => w),
  'ship', 'shell', 'shed', 'chip', 'chick', 'fish', 'moth', 'bath');

// ---- game 2: the Sky Islands (Cloud Map and Shape Builder say these on their own) ----
SPOKEN_WORDS.push('kite', 'star', 'bird', 'sun', 'circle', 'square', 'triangle', 'rectangle', 'hexagon', 'rhombus', 'trapezoid',
  'cube', 'sphere', 'cone', 'cylinder', 'pyramid', 'halves', 'thirds', 'fourths');

// ---- game 2: the Moon ----
/** Alien Word Decoder: made-up alien names by tier-step. Each set is [name, look-alike, look-alike];
 *  only the first (the name Biscuit reads out) needs a word clip. Some look-alikes are real words. */
export const ALIEN_SETS = {
  '1-1': [['zib', 'mib', 'tib'], ['vop', 'top', 'gop'], ['mup', 'nup', 'pup'], ['kez', 'fez', 'jez'], ['jit', 'lit', 'bit'], ['wub', 'rub', 'gub'], ['yod', 'pod', 'zod'], ['fep', 'lep', 'nep'], ['ruz', 'buz', 'muz'], ['gan', 'tan', 'van']],
  '1-2': [['zib', 'zab', 'zub'], ['vop', 'vip', 'vep'], ['mup', 'mop', 'map'], ['kez', 'kiz', 'kaz'], ['jit', 'jot', 'jat'], ['wub', 'web', 'wab'], ['fep', 'fip', 'fop'], ['lom', 'lim', 'lum'], ['tav', 'tiv', 'tuv'], ['nug', 'nag', 'nig']],
  '1-3': [['zib', 'zip', 'zin'], ['vop', 'vog', 'vot'], ['mup', 'mub', 'mud'], ['kez', 'ked', 'kem'], ['jit', 'jip', 'jig'], ['wub', 'wun', 'wug'], ['fep', 'fen', 'fet'], ['lom', 'lop', 'log'], ['tav', 'tam', 'tad'], ['nug', 'nub', 'nup']],
  '2-1': [['shib', 'sib', 'chib'], ['chun', 'cun', 'shun'], ['thog', 'tog', 'shog'], ['shem', 'sem', 'them'], ['chab', 'cab', 'thab'], ['thip', 'tip', 'chip'], ['shov', 'sov', 'chov'], ['chud', 'cud', 'shud']],
  '2-2': [['plok', 'pok', 'flok'], ['frap', 'fap', 'trap'], ['glim', 'gim', 'slim'], ['snup', 'sup', 'stup'], ['trel', 'tel', 'drel'], ['blom', 'bom', 'clom'], ['crup', 'cup', 'grup'], ['spob', 'sob', 'stob'], ['drin', 'din', 'brin'], ['stam', 'sam', 'scam']],
  '2-3': [['bomp', 'bom', 'bosh'], ['zish', 'zis', 'zich'], ['gath', 'gat', 'gash'], ['tulk', 'tuk', 'tult'], ['vesk', 'ves', 'vest'], ['mich', 'mik', 'mish'], ['nund', 'nun', 'nust'], ['rolp', 'rop', 'rolt']],
  '3-1': [['vope', 'vop', 'vape'], ['zime', 'zim', 'zame'], ['tuke', 'tuk', 'take'], ['mabe', 'mab', 'mibe'], ['fote', 'fot', 'fite'], ['kade', 'kad', 'kode'], ['lune', 'lun', 'line'], ['dibe', 'dib', 'dobe']],
  '3-2': [['zibbot', 'zabbot', 'zibbet'], ['mibzag', 'mobzag', 'mibzig'], ['tobnip', 'tabnip', 'tobnap'], ['gumlet', 'gimlet', 'gumlot'], ['vixpon', 'vaxpon', 'vixpin'], ['dulbin', 'dalbin', 'dulbon'], ['ploggit', 'pluggit', 'ploggat'], ['rintop', 'rantop', 'rintap']],
  '3-3': [['zeep', 'zep', 'zoap'], ['voat', 'vot', 'veet'], ['maip', 'map', 'moap'], ['teeb', 'teb', 'taib'], ['loab', 'lob', 'laib'], ['faip', 'fap', 'foap'], ['zope', 'zop', 'zeep'], ['kipe', 'kip', 'kape']],
};
export const ALIEN_NAMES = [...new Set(Object.values(ALIEN_SETS).flatMap((list) => list.map((set) => set[0])))];
SPOKEN_WORDS.push('oh');   // Moon Clock: "four oh five" (o'clock is added in voiceFiles.js: word_oclock.mp3)

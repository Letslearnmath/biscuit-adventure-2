// The complete list of recording files the game can play, built from the game's own data.
// voice-list.html shows it as a table; engine/preload.js uses it to download every recording
// in the background so each line plays instantly (and offline).
// Each entry: { file (inside audio/), who, kind, text, notes, area }. `area` is a dialogue area
// name for whole lines, or 'shared' for single words, numbers and letter sounds.
import common from './dialogue/common.js';
import puzzles from './dialogue/puzzles.js';
import hollow from './dialogue/hollow.js';
import meadowHills from './dialogue/meadowHills.js';
import zoo from './dialogue/zoo.js';
import coast from './dialogue/coast.js';
import woods from './dialogue/woods.js';
import fairy from './dialogue/fairy.js';
import harder from './dialogue/harder.js';
import sky from './dialogue/sky.js';
import wardrobe from './dialogue/wardrobe.js';
import mermaid from './dialogue/mermaid.js';
import moon from './dialogue/moon.js';
import extras from './dialogue/extras.js';
import { WORDS, RHYMES, PHONEMES, SPOKEN_WORDS, CONTRACTIONS, ALIEN_NAMES } from './words.js';
import { FOODS } from './foods.js';

export function voiceFiles() {
  const rows = [];
  const add = (file, who, kind, text, notes = '', area = 'shared') => rows.push({ file, who, kind, text, notes, area });

  // 1. Whole lines and carrier phrases
  const areas = { common, puzzles, hollow, meadowHills, zoo, coast, woods, fairy, harder, sky, wardrobe, mermaid, moon, extras };
  const sceneArea = { puzzles: 'shared', meadowHills: 'meadow', harder: 'shared', wardrobe: 'shared', extras: 'shared' };   // the area name the screens use (scenes/*.js)
  for (const [area, lines] of Object.entries(areas)) {
    for (const [id, [who, text, note]] of Object.entries(lines)) {
      const fragment = !/[.!?]$/.test(text) || /^[a-z]/.test(text);
      add(`${id}.mp3`, who, fragment ? 'phrase (part of a sentence)' : 'line', text, (fragment ? `${area}: joined with a word or number` : area) + (note ? ` · ${note}` : ''), sceneArea[area] || area);
    }
  }

  // 2. Single words used inside generated sentences
  const words = new Set();
  WORDS.forEach((w) => words.add(w.w));
  RHYMES.forEach((f) => f.say.forEach((w) => words.add(w)));
  SPOKEN_WORDS.forEach((w) => words.add(w));   // game 2: sight words, bossy r, compound words, fair food
  Object.values(FOODS).forEach((f) => { words.add(f.name); words.add(f.plural); if (f.color) words.add(f.color); });
  ['red', 'blue', 'yellow', 'green', 'big', 'little', 'up', 'down', 'go', 'to', 'the', 'cloud', 'tree', 'star', 'kite', 'sun', 'past', 'then', 'first',   // Cloud Map
    'add', 'and', 'one', 'two', 'three', 'four', 'five', 'chop', 'crush', 'fetch', 'mash', 'chill', 'fresh',                                           // Recipe Cards
    'penny', 'pennies', 'nickel', 'nickels', 'dime', 'dimes', 'quarter', 'quarters',                                                                  // Make Change
    'light', 'flower', 'by', 'pond', 'gate'].forEach((w) => words.add(w));                                                                            // Glow Flowers
  const clemWords = new Set([...RHYMES.flatMap((f) => [...f.pics, ...f.say]), ...WORDS.filter((w) => !w.tags.includes('silent-e')).map((w) => w.w)]);
  [...words].sort().forEach((w) => add(`word_${w}.mp3`, 'biscuit', 'word', w, clemWords.has(w) ? 'also used by Clementine' : ''));

  // Contractions: the file name leaves out the apostrophe (word_dont.mp3 says "don't")
  CONTRACTIONS.forEach(([, , c]) => add(`word_${c.replace("'", '')}.mp3`, 'biscuit', 'word', c, 'Duck Pond, 2nd grade'));
  add('word_oclock.mp3', 'biscuit', 'word', "o'clock", "Moon Clock: said after an hour, as in seven o'clock");
  // Alien Word Decoder: made-up names, read exactly as spelled (sound them out)
  ALIEN_NAMES.filter((w) => !words.has(w)).sort().forEach((w) => add(`word_${w}.mp3`, 'biscuit', 'word', w, `made-up alien name, sounded out as spelled: ${w.split('').join('-')}`));

  // 3. Numbers: 0-120, then every ten up to 1000 (the harder number lines)
  for (let n = 0; n <= 120; n++) add(`num_${n}.mp3`, 'biscuit', 'number', String(n));
  for (let n = 130; n <= 1000; n += 10) add(`num_${n}.mp3`, 'biscuit', 'number', String(n));

  // 4. Letter sounds
  const hint = { a: 'short a, as in cat', e: 'short e, as in hen', i: 'short i, as in pig', o: 'short o, as in dog', u: 'short u, as in sun',
    A: 'say the letter name "ay", as in cake', E: 'say the letter name "ee", as in tree', I: 'say the letter name "eye", as in bike', O: 'say the letter name "oh", as in rope', U: 'say the letter name "you", as in cube',
    sh: 'as in ship', ch: 'as in chip', th: 'as in moth', ll: 'as in shell', ck: 'as in chick', ar: 'as in star', c: 'hard c, as in cat', x: 'ks, as in fox' };
  const phFile = (p) => (/^[AEIOU]$/.test(p) ? `ph_long_${p.toLowerCase()}` : `ph_${p}`);   // same rule as engine/dialogue.js
  for (const p of Object.keys(PHONEMES)) add(`${phFile(p)}.mp3`, 'biscuit', 'letter sound', /^[AEIOU]$/.test(p) ? `long ${p.toLowerCase()}` : `/${p}/`, /^[AEIOU]$/.test(p) ? `${hint[p]}; used in Station Signs, 2nd grade` : `just the sound, no "uh": ${hint[p] || `as in the start of a word with ${p}`}; also used by Clementine`);

  // 5. Clementine's own copies (optional): Signal Light is spoken by her
  [...clemWords].sort().forEach((w) => add(`clementine/word_${w}.mp3`, 'clementine', 'word (optional)', w, 'Signal Light; falls back to the Biscuit clip', 'lighthouse'));
  for (const p of Object.keys(PHONEMES)) if (p === p.toLowerCase()) add(`clementine/ph_${p}.mp3`, 'clementine', 'letter sound (optional)', `/${p}/`, 'Signal Light; falls back to the Biscuit clip', 'lighthouse');
  return rows;
}

// Builds the list of every clip the game can play, straight from the game's own data,
// so it can never drift from the game. Same rules as game 1's voice-list.html.
//
// If the game has data/voiceLines.js exporting `default async function clips()` that returns
// [{ file, speaker, kind, text, notes, area }], that list is used instead (the sequel's own list).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { GAME_DIR, PHONEMES_FILE, SAY_AS_FILE, readJson } from './config.mjs';

const load = async (rel) => {
  const f = path.join(GAME_DIR, rel);
  return fs.existsSync(f) ? import(pathToFileURL(f).href) : null;
};

const isFragment = (text) => !/[.!?]["')\]]?$/.test(text.trim()) || /^[a-z]/.test(text.trim());
const phFile = (p) => (/^[AEIOU]$/.test(p) ? `ph_long_${p.toLowerCase()}` : `ph_${p}`);

async function rawRows() {
  const custom = await load('data/voiceLines.js');
  if (custom && typeof custom.default === 'function') return custom.default();

  const rows = [];
  const add = (r) => rows.push({ notes: '', optional: false, ...r });

  // 1. Whole lines and carrier phrases, one dialogue file per area (common.js first).
  const dir = path.join(GAME_DIR, 'data', 'dialogue');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'))
    .sort((a, b) => (a === 'common.js' ? -1 : b === 'common.js' ? 1 : a.localeCompare(b)));
  for (const f of files) {
    const area = f.replace(/\.js$/, '');
    const lines = (await load(`data/dialogue/${f}`)).default;
    for (const [id, [who, text, note]] of Object.entries(lines)) {
      const fragment = isFragment(text);
      add({ file: `${id}.mp3`, speaker: who, kind: fragment ? 'phrase' : 'line', text, area, notes: note || '' });
    }
  }

  // 2. Single words used inside generated sentences (game 1's lists).
  const words = await load('data/words.js');
  const foods = await load('data/foods.js');
  if (words) {
    const set = new Set();
    words.WORDS.forEach((w) => set.add(w.w));
    words.RHYMES.forEach((f) => f.say.forEach((w) => set.add(w)));
    (words.SPOKEN_WORDS || []).forEach((w) => set.add(w));   // game 2's extra spoken words
    if (foods) Object.values(foods.FOODS).forEach((f) => { set.add(f.name); set.add(f.plural); if (f.color) set.add(f.color); });
    ['red', 'blue', 'yellow', 'green', 'big', 'little', 'up', 'down', 'go', 'to', 'the', 'cloud', 'tree', 'star', 'kite', 'sun', 'past', 'then', 'first',
      'add', 'and', 'one', 'two', 'three', 'four', 'five', 'chop', 'crush', 'fetch', 'mash', 'chill', 'fresh',
      'penny', 'pennies', 'nickel', 'nickels', 'dime', 'dimes', 'quarter', 'quarters',
      'light', 'flower', 'by', 'pond', 'gate'].forEach((w) => set.add(w));
    const clem = new Set([...words.RHYMES.flatMap((f) => [...f.pics, ...f.say]), ...words.WORDS.filter((w) => !w.tags.includes('silent-e')).map((w) => w.w)]);
    [...set].sort().forEach((w) => add({ file: `word_${w}.mp3`, speaker: 'biscuit', kind: 'word', text: w, area: 'shared' }));

    // 3. Numbers
    for (let n = 0; n <= 100; n++) add({ file: `num_${n}.mp3`, speaker: 'biscuit', kind: 'number', text: String(n), area: 'shared' });

    // 4. Letter sounds
    for (const p of Object.keys(words.PHONEMES)) add({ file: `${phFile(p)}.mp3`, speaker: 'biscuit', kind: 'phoneme', text: p, area: 'shared' });

    // 5. Clementine's own copies (optional; the game falls back to Biscuit's clip)
    [...clem].sort().forEach((w) => add({ file: `clementine/word_${w}.mp3`, speaker: 'clementine', kind: 'word', text: w, area: 'shared', optional: true }));
    for (const p of Object.keys(words.PHONEMES)) if (p === p.toLowerCase()) add({ file: `clementine/ph_${p}.mp3`, speaker: 'clementine', kind: 'phoneme', text: p, area: 'shared', optional: true });
  }
  return rows;
}

/**
 * Every clip with what to send to ElevenLabs:
 * { id, file, speaker, kind, area, text, say, sfx, previousText, nextText, phoneme, optional, notes }
 */
export async function buildClips(cast) {
  const rows = await rawRows();
  const phonemes = readJson(PHONEMES_FILE, {});
  const sayAs = readJson(SAY_AS_FILE, {});
  const ipaModels = new Set(cast.ipaModels || []);
  const clips = [];
  let prev = null;
  for (const r of rows) {
    const id = r.file.replace(/\.mp3$/, '');
    const c = { id, file: r.file, speaker: r.speaker, kind: r.kind, area: r.area || 'shared', text: r.text,
      notes: r.notes || '', optional: !!r.optional, say: r.text, sfx: false, previousText: '', nextText: '' };

    // Lines written entirely in square brackets ("[two happy chirps]") are sound effects, not speech.
    if (/^\[[^\]]+\]$/.test(r.text.trim())) { c.sfx = true; c.kind = 'sfx'; c.say = r.text.trim().slice(1, -1); }

    if (c.kind === 'word') c.say = `${r.text}.`;
    if (c.kind === 'number') c.say = `${r.text}.`;
    if (c.kind === 'phrase') c.nextText = cast.defaults.phraseNextText || 'the little red hen.';
    if (c.kind === 'phoneme') {
      const p = phonemes[r.text] || {};
      c.phoneme = { sound: r.text, type: p.type || 'other', ipa: p.ipa || '' };
      const model = (cast.voices[r.speaker] || {}).model || cast.defaults.model;
      c.say = p.ipa && ipaModels.has(model) ? `/${p.ipa}/` : (p.standIn || r.text);
    }
    if (c.kind === 'blend') c.sounds = r.sounds || r.text.split(/\s+/).length;

    // Consecutive lines of one conversation (fenn_intro_01, fenn_intro_02) get the line before as context.
    const stem = id.replace(/_\d+$/, '');
    if (cast.defaults.lineContext && c.kind === 'line' && prev && prev.kind === 'line' && prev.speaker === c.speaker && prev.id !== id
        && prev.id.replace(/_\d+$/, '') === stem && stem !== id) c.previousText = prev.text;

    if (sayAs[id]) c.say = sayAs[id];
    clips.push(c);
    prev = c;
  }
  return clips;
}

export function toCsv(clips) {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return ['file,speaker,kind,area,text,say,notes',
    ...clips.map((c) => [c.file, c.speaker, c.kind + (c.optional ? ' (optional)' : ''), c.area, c.text, c.say, c.notes].map(q).join(','))].join('\r\n') + '\r\n';
}

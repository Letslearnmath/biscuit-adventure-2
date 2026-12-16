// node voice/audition.mjs <speaker> [--text "sample line ..."] [--description "..."]
// Asks ElevenLabs Voice Design for a few voices matching the speaker's description in cast.json,
// each reading the speaker's real lines. Listen and pick one on the review page (Auditions tab).
// Each run uses some credits for the preview audio; picking a voice uses one of your custom voice slots.
import fs from 'node:fs';
import path from 'node:path';
import { AUDITION_DIR, loadCast, writeJson } from './lib/config.mjs';
import { buildClips } from './lib/lines.mjs';
import { designVoice } from './lib/eleven.mjs';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : null; };
const speaker = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const cast = loadCast();
if (!speaker || !cast.voices[speaker]) {
  console.log(`Usage: node voice/audition.mjs <speaker>\nSpeakers in cast.json: ${Object.keys(cast.voices).join(', ')}`);
  process.exit(1);
}
const description = opt('description') || cast.voices[speaker].description;

// Sample lines for characters who have no lines in the game yet (100–1000 characters each).
// A "sample" in cast.json or --text "..." overrides these.
const SAMPLES = {
  zibby: 'Hee hee! Zibby! Hello, Biscuit! Moon? Moon! Zibby go home to the Moon! Wheee! Thank you, thank you, friend!',
  hazel: 'Oh! Hee hee, hello, little explorer! Mind the cauldron, it burps. Three scoops of moonbeam, two drops of dew, and a pinch of giggles. Stir, stir, stir!',
  quill: 'Ah, Biscuit, welcome to my workshop. Careful with that cog, it is very important. Now then, one engine, two fins, and a nose cone. The rocket is nearly ready!',
  pearla: 'Welcome to my palace, dear Biscuit. The sea is wide and full of wonders. Oh, but my crown is lost somewhere in the sunken ship. Will you help me find it?',
  hattie: 'Hello, hello! Welcome to the Maple Hollow Zoo! Oh, my animals are a bit sad today. Wendell is scared to swim, and Gigi is shivering. Can you help them?',
  narrator: 'One night, a shooting star zoomed across the sky over Maple Hollow. Whoosh! It landed right in Biscuit\'s backyard with a soft little bump.',
};

// Sample text: the speaker's own whole lines, 100–1000 characters (Voice Design's limits).
let text = opt('text') || cast.voices[speaker].sample || SAMPLES[speaker];
if (!text) {
  const lines = (await buildClips(cast)).filter((c) => c.speaker === speaker && c.kind === 'line').map((c) => c.text);
  text = '';
  for (const l of lines) { if ((text + ' ' + l).length > 600) break; text = (text + ' ' + l).trim(); }
}
// Voice Design needs at least 100 characters: pad short samples with a friendly filler.
const FILLER = ['Hello there! It is so nice to meet you.', 'Shall we go on an adventure together today?', 'Look at that! Let\'s go and see what it is.', 'Hooray, we did it!'];
for (let i = 0; text.length < 100; i++) text = (text + ' ' + FILLER[i % FILLER.length]).trim();
text = text.slice(0, 1000);

console.log(`Designing voices for ${speaker}:\n  "${description}"\nReading: "${text.slice(0, 120)}${text.length > 120 ? '…' : ''}"`);
const previews = await designVoice({ description, text, model: cast.defaults.designModel });
const dir = path.join(AUDITION_DIR, speaker);
fs.mkdirSync(dir, { recursive: true });
const metaFile = path.join(dir, 'auditions.json');
const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : [];
for (const p of previews) {
  const file = `${p.generatedVoiceId}.mp3`;
  fs.writeFileSync(path.join(dir, file), p.audio);
  meta.push({ generatedVoiceId: p.generatedVoiceId, file, description, text, at: new Date().toISOString() });
}
writeJson(metaFile, meta);
console.log(`Saved ${previews.length} previews. Listen and pick one: node voice/review.mjs  (Auditions tab)`);
console.log('Not right? Edit the description in voice/cast.json, or pass --description "...", and run this again.');

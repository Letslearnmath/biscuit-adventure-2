// node voice/lines.mjs  ->  writes voice/lines.csv and prints a summary. Spends nothing.
import fs from 'node:fs';
import path from 'node:path';
import { VOICE_DIR, loadCast } from './lib/config.mjs';
import { buildClips, toCsv } from './lib/lines.mjs';

const cast = loadCast();
const clips = await buildClips(cast);
fs.writeFileSync(path.join(VOICE_DIR, 'lines.csv'), toCsv(clips));

const by = (key) => main.reduce((m, c) => ((m[c[key]] = (m[c[key]] || 0) + 1), m), {});
const main = clips.filter((c) => !c.optional);
const chars = main.reduce((n, c) => n + c.say.length, 0);
console.log(`${main.length} clips, ${chars.toLocaleString()} characters (plus ${clips.length - main.length} optional clips) -> voice/lines.csv`);
console.log('By kind:   ', by('kind'));
console.log('By area:   ', by('area'));
console.log('By speaker:', by('speaker'));
const uncast = Object.keys(by('speaker')).filter((s) => !(cast.voices[s] && cast.voices[s].voiceId));
if (uncast.length) console.log(`\nNo voice chosen yet for: ${uncast.join(', ')}  (run: node voice/audition.mjs <speaker>)`);

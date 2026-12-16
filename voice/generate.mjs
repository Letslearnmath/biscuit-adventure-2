// node voice/generate.mjs [options]
//
//   --area village,common   only these areas ("shared" = words, numbers and letter sounds)
//   --speaker biscuit       only these speakers
//   --kind line,phrase      only these kinds (line, phrase, word, number, phoneme, blend, sfx)
//   --only id1,id2          only these clip IDs
//   --limit 20              at most this many clips (good for a first try)
//   --dry-run               show what would be generated and the credits, spend nothing
//   --yes                   don't ask before spending
//   --force                 redo clips even if nothing changed
//   --include-optional      also make optional clips (Clementine's own word copies)
//   --no-stt                skip the speech-to-text check
import readline from 'node:readline/promises';
import { loadCast, voiceFor, MOCK } from './lib/config.mjs';
import { buildClips } from './lib/lines.mjs';
import { checkTools } from './lib/audio.mjs';
import { loadState, needsWork, creditsFor, ensureDictionary, makeMany } from './lib/pipeline.mjs';
import { subscription } from './lib/eleven.mjs';

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const list = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] ? args[i + 1].split(',').map((s) => s.trim()) : null; };
const num = (name) => { const v = list(name); return v ? parseInt(v[0], 10) : null; };

const cast = loadCast();
const state = loadState();
const all = await buildClips(cast);
const [areas, speakers, kinds, only, limit] = [list('area'), list('speaker'), list('kind'), list('only'), num('limit')];

let pick = all.filter((c) => (!areas || areas.includes(c.area)) && (!speakers || speakers.includes(c.speaker))
  && (!kinds || kinds.includes(c.kind)) && (!only || only.includes(c.id)) && (flag('include-optional') || only || !c.optional));
if (!pick.length) { console.log('No clips match. Areas:', [...new Set(all.map((c) => c.area))].join(', ')); process.exit(0); }

const uncast = new Set();
let skipped = 0;
const todo = [];
const why = {};
for (const c of pick) {
  const v = voiceFor(cast, c.speaker);
  if (!c.sfx && !(v && v.voiceId)) { uncast.add(c.speaker); skipped += 1; continue; }
  const reason = needsWork(c, v, cast, state, flag('force'));
  if (reason) { todo.push(c); why[reason] = (why[reason] || 0) + 1; }
}
const batch = limit ? todo.slice(0, limit) : todo;
const credits = batch.reduce((n, c) => n + creditsFor(c, voiceFor(cast, c.speaker), cast), 0);

console.log(`${pick.length} clips selected, ${pick.length - todo.length - skipped} already up to date.`);
if (uncast.size) console.log(`Skipping ${skipped} clips from speakers with no voice yet: ${[...uncast].join(', ')} (node voice/audition.mjs <speaker>)`);
if (!batch.length) { console.log('Nothing to generate.'); process.exit(0); }
console.log(`To generate: ${batch.length} clips (${Object.entries(why).map(([k, v]) => `${v} ${k}`).join(', ')}${limit && todo.length > limit ? `; limited from ${todo.length}` : ''})`);
console.log(`Estimated cost: about ${credits.toLocaleString()} credits for first takes; retries of failed clips add more (often 10–30%).`);
const sub = await subscription();
if (sub) console.log(`Account: ${(sub.limit - sub.used).toLocaleString()} of ${sub.limit.toLocaleString()} credits left this period.`);
if (MOCK) console.log('MOCK MODE: no requests go to ElevenLabs; clips are test tones.');

if (flag('dry-run')) {
  for (const c of batch.slice(0, 15)) console.log(`  ${c.id.padEnd(28)} ${c.speaker.padEnd(11)} ${c.kind.padEnd(8)} ${JSON.stringify(c.say)}`);
  if (batch.length > 15) console.log(`  … and ${batch.length - 15} more (full list: voice/lines.csv after node voice/lines.mjs)`);
  process.exit(0);
}
if (!flag('yes') && !MOCK) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const a = await rl.question('Go ahead? [y/N] ');
  rl.close();
  if (!/^y/i.test(a)) process.exit(0);
}

await checkTools();
const dictionaries = await ensureDictionary(state);
const res = await makeMany(batch, cast, state, { stt: !flag('no-stt'), dictionaries });
console.log(`\nDone: ${res.pass} passed, ${res.fail} need listening, ${res.error} errors.`);
if (res.fail) console.log('Listen to them: node voice/review.mjs');
if (res.error) process.exitCode = 1;

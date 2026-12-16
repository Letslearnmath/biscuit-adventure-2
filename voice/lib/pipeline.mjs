// Generate, polish, check and keep the best take of each clip. Shared by generate.mjs and review.mjs.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AUDIO_DIR, TAKES_DIR, STATE_FILE, PRONUNCIATION_FILE, readJson, writeJson, voiceFor } from './config.mjs';
import * as eleven from './eleven.mjs';
import { polish } from './audio.mjs';
import { runChecks } from './checks.mjs';

const PIPELINE_VERSION = 1;   // bump when polishing or checks change in a way that should redo clips

export const loadState = () => readJson(STATE_FILE, { clips: {}, dictionary: null });
export const saveState = (s) => writeJson(STATE_FILE, s);

// ---- pronunciation rules ----
const rulesFile = () => readJson(PRONUNCIATION_FILE, { rules: [] }).rules || [];
const ruleHits = (text, rules) => rules.filter((r) => new RegExp(`\\b${r.string_to_replace.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, r.case_sensitive === false ? 'i' : '').test(text));

/** Upload the rules if they changed since the last upload. Returns the locator list (or []). */
export async function ensureDictionary(state) {
  const rules = rulesFile();
  if (!rules.length) return [];
  const hash = crypto.createHash('sha1').update(JSON.stringify(rules)).digest('hex').slice(0, 12);
  if (!state.dictionary || state.dictionary.hash !== hash) {
    const d = await eleven.createDictionary({ name: `biscuit-${hash}`, rules });
    state.dictionary = { hash, ...d };
    saveState(state);
  }
  return [{ pronunciation_dictionary_id: state.dictionary.pronunciation_dictionary_id, version_id: state.dictionary.version_id }];
}

// ---- what a clip depends on ----
export function fingerprint(clip, voice, cast) {
  const hits = ruleHits(clip.say, rulesFile());
  const f = { v: PIPELINE_VERSION, say: clip.say, kind: clip.kind, sfx: clip.sfx, prev: clip.previousText, next: clip.nextText,
    voiceId: voice?.voiceId, model: voice?.model, settings: voice?.settings, seed: voice?.seed, rules: hits,
    fmt: cast.defaults.outputFormat, pad: cast.defaults.trimPadMs, lufs: cast.defaults.loudnessLufs };
  return crypto.createHash('sha1').update(JSON.stringify(f)).digest('hex').slice(0, 16);
}

/** Why a clip would be generated now: 'new', 'changed', 'missing file', or '' (up to date). */
export function needsWork(clip, voice, cast, state, force = false) {
  const s = state.clips[clip.id];
  const fp = fingerprint(clip, voice, cast);
  if (force) return 'forced';
  const out = path.join(AUDIO_DIR, clip.file);
  // A file that wasn't made here (or was replaced after) is a hand recording: never overwrite it.
  if (fs.existsSync(out) && (!s || (s.mtime && Math.abs(fs.statSync(out).mtimeMs - s.mtime) > 1))) return '';
  if (!s) return 'new';
  if (s.fingerprint !== fp) return 'changed';
  if (!fs.existsSync(path.join(AUDIO_DIR, clip.file))) return 'missing file';
  return '';
}

export const creditsFor = (clip, voice, cast) => (clip.sfx ? 0 : Math.ceil(clip.say.length * (cast.creditsPerChar[voice?.model] ?? 1)));

// ---- timings for word-by-word captions ----
function wordTimings(alignment, shift) {
  if (!alignment) return null;
  const { characters: ch, character_start_times_seconds: st, character_end_times_seconds: en } = alignment;
  const words = [];
  let cur = null;
  ch.forEach((c, i) => {
    if (/\s/.test(c)) { if (cur) words.push(cur); cur = null; return; }
    if (!cur) cur = [c, st[i], en[i]]; else { cur[0] += c; cur[2] = en[i]; }
  });
  if (cur) words.push(cur);
  return words.filter(([w]) => !/^\[.*\]$/.test(w)).map(([w, s, e]) => [w, +Math.max(0, s - shift).toFixed(3), +Math.max(0, e - shift).toFixed(3)]);
}

/**
 * Make one clip: up to 1 + maxRetries takes until one passes; keep the best.
 * onProgress(msg) is optional. Returns the clip's new state entry.
 */
export async function makeClip(clip, cast, state, { stt = true, dictionaries = [], onProgress = () => {} } = {}) {
  const voice = voiceFor(cast, clip.speaker);
  if (!clip.sfx && !(voice && voice.voiceId)) throw new Error(`no voice chosen for "${clip.speaker}"`);
  const d = cast.defaults;
  const dir = path.join(TAKES_DIR, clip.id);
  fs.mkdirSync(dir, { recursive: true });
  const prevTakes = (state.clips[clip.id]?.takes || []).filter((t) => fs.existsSync(path.join(TAKES_DIR, t.file)));
  let n = prevTakes.reduce((m, t) => Math.max(m, t.n), 0);
  const takes = [];
  const hits = ruleHits(clip.say, rulesFile());

  for (let attempt = 0; attempt <= d.maxRetries; attempt++) {
    n += 1;
    const seed = (voice?.seed ?? d.seed) + attempt * 1000 + (prevTakes.length ? n * 7 : 0);
    const res = clip.sfx
      ? await eleven.soundEffect({ text: clip.say, outputFormat: d.outputFormat })
      : await eleven.tts({ voiceId: voice.voiceId, model: voice.model, text: clip.say, settings: voice.settings, seed,
          previousText: clip.previousText, nextText: clip.nextText, dictionaries: hits.length ? dictionaries : [], outputFormat: d.outputFormat });
    const rawFile = path.join(os.tmpdir(), `raw-${process.pid}-${n}-${Math.random().toString(36).slice(2)}.mp3`);
    fs.writeFileSync(rawFile, res.audio);
    const rel = path.join(clip.id, `take-${n}.mp3`);
    try {
      const { trimStart, before, after } = await polish(rawFile, path.join(TAKES_DIR, rel), { padMs: d.trimPadMs, lufs: d.loudnessLufs, peakDb: d.peakDb });
      let transcript = null;
      if (stt && !clip.sfx && clip.kind !== 'phoneme' && clip.kind !== 'blend') {
        transcript = await eleven.stt({ audio: fs.readFileSync(path.join(TAKES_DIR, rel)), model: d.sttModel, expected: clip.say });
      }
      const failures = runChecks(clip, before, after, transcript, d.loudnessLufs);
      const take = { n, file: rel, seed, failures, transcript, duration: +after.duration.toFixed(3), words: wordTimings(res.alignment, trimStart), at: new Date().toISOString() };
      takes.push(take);
      onProgress(failures.length ? `take ${n}: ${failures.join('; ')}` : `take ${n}: passed`);
      if (!failures.length) break;
    } finally {
      fs.rmSync(rawFile, { force: true });
    }
  }

  const best = [...takes].sort((a, b) => a.failures.length - b.failures.length)[0];
  const entry = {
    fingerprint: fingerprint(clip, voice, cast),
    status: best.failures.length ? 'fail' : 'pass',
    chosen: best.n,
    takes: [...prevTakes, ...takes].slice(-12),
    text: clip.text, say: clip.say, speaker: clip.speaker, kind: clip.kind, area: clip.area,
  };
  state.clips[clip.id] = entry;
  useTake(clip, entry, best.n);
  saveState(state);
  return entry;
}

/** Copy a take into the game's audio folder (plus its word timings). */
export function useTake(clip, entry, n) {
  const take = entry.takes.find((t) => t.n === n);
  if (!take) throw new Error(`no take ${n} for ${clip.id}`);
  const out = path.join(AUDIO_DIR, clip.file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.copyFileSync(path.join(TAKES_DIR, take.file), out);
  const tf = out.replace(/\.mp3$/, '.json');
  if (take.words && take.words.length > 1) fs.writeFileSync(tf, JSON.stringify({ words: take.words }) + '\n');
  else fs.rmSync(tf, { force: true });
  entry.chosen = n;
  entry.mtime = fs.statSync(out).mtimeMs;
}

/** Run makeClip over many clips, a few at a time. */
export async function makeMany(clips, cast, state, opts = {}) {
  const queue = [...clips];
  const results = { pass: 0, fail: 0, error: 0, errors: [] };
  let done = 0;
  const worker = async () => {
    while (queue.length) {
      const clip = queue.shift();
      try {
        const e = await makeClip(clip, cast, state, opts);
        results[e.status] += 1;
        done += 1;
        console.log(`[${done}/${clips.length}] ${e.status === 'pass' ? 'ok  ' : 'FAIL'} ${clip.id}${e.status === 'fail' ? '  — ' + e.takes.find((t) => t.n === e.chosen).failures.join('; ') : ''}`);
      } catch (err) {
        done += 1;
        results.error += 1;
        results.errors.push(`${clip.id}: ${err.message}`);
        console.log(`[${done}/${clips.length}] ERR  ${clip.id} — ${err.message}`);
        if (err.status === 401 || err.status === 403) { queue.length = 0; console.log('\nThe API key was refused. Check voice/.env and the key\'s permissions.'); }
        if (/quota|credit/i.test(err.message)) { queue.length = 0; console.log('\nOut of credits (or the key\'s credit limit was reached). Stopping.'); }
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, cast.defaults.concurrency) }, worker));
  return results;
}

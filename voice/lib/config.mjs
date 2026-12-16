// Paths, the API key and the cast file. Every script imports this first.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const VOICE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The game folder is the one that holds voice/. Override with GAME_DIR=... for testing.
export const GAME_DIR = path.resolve(process.env.GAME_DIR || path.join(VOICE_DIR, '..'));
export const AUDIO_DIR = path.join(GAME_DIR, 'audio');
export const TAKES_DIR = path.join(VOICE_DIR, 'takes');          // every raw take, kept for the review page
export const AUDITION_DIR = path.join(VOICE_DIR, 'auditions');
export const STATE_FILE = path.join(VOICE_DIR, 'state.json');      // fingerprints, check results, approvals
export const CAST_FILE = path.join(VOICE_DIR, 'cast.json');
export const SAY_AS_FILE = path.join(VOICE_DIR, 'say-as.json');    // spoken-text overrides (captions keep the game text)
export const PHONEMES_FILE = path.join(VOICE_DIR, 'phonemes.json');
export const PRONUNCIATION_FILE = path.join(VOICE_DIR, 'pronunciation.json');

// Read voice/.env (KEY=value lines). Real environment variables win.
function loadEnv() {
  const f = path.join(VOICE_DIR, '.env');
  if (!fs.existsSync(f)) return;
  for (const raw of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
loadEnv();

export const MOCK = process.env.ELEVENLABS_MOCK === '1';
export function apiKey() {
  if (MOCK) return 'mock';
  const k = process.env.ELEVENLABS_API_KEY;
  if (!k) {
    console.error('\nNo API key. Create voice/.env with this line:\n  ELEVENLABS_API_KEY=your-key-here\n(See voice/README.md, step 4.)\n');
    process.exit(1);
  }
  return k;
}

export const readJson = (f, fallback) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : fallback);
export function writeJson(f, data) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const tmp = f + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n');
  fs.renameSync(tmp, f);
}

export function loadCast() {
  const cast = readJson(CAST_FILE, null);
  if (!cast) { console.error('voice/cast.json is missing.'); process.exit(1); }
  return cast;
}

/** The settings used for one speaker: defaults, then the speaker's own entry. */
export function voiceFor(cast, speaker) {
  const own = cast.voices[speaker] || cast.voices[cast.fallbackSpeaker] || null;
  if (!own) return null;
  return {
    speaker,
    voiceId: own.voiceId || (MOCK ? `mock_${speaker}` : ''),   // mock mode needs no casting
    model: own.model || cast.defaults.model,
    seed: own.seed ?? cast.defaults.seed,
    // "settings": "saved" uses the voice's own settings from the ElevenLabs website instead of ours.
    settings: own.settings === 'saved' ? null : { ...cast.defaults.settings, ...(own.settings || {}) },
    usesFallback: !cast.voices[speaker],
  };
}

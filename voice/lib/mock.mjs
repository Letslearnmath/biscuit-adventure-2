// Offline stand-ins for ElevenLabs (ELEVENLABS_MOCK=1): a short tone per word, with silence
// around it, so trimming, loudness, checks and the review page can all be tried for free.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ffmpeg } from './audio.mjs';

async function tones(text) {
  const words = text.replace(/[\[\]\/]/g, ' ').split(/\s+/).filter(Boolean);
  const n = Math.max(1, words.length);
  const per = n === 1 ? 0.5 : 0.28, gap = 0.08, lead = 0.35, tail = 0.45;
  const parts = [];
  const filters = [];
  let t = lead;
  const alignment = { characters: [], character_start_times_seconds: [], character_end_times_seconds: [] };
  words.forEach((w, i) => {
    parts.push('-f', 'lavfi', '-t', String(per), '-i', `sine=frequency=${300 + (i % 5) * 60}:sample_rate=44100`);
    filters.push(`[${i}:a]volume=0.4,adelay=${Math.round(t * 1000)}|${Math.round(t * 1000)}[a${i}]`);
    for (const ch of w + ' ') {
      alignment.characters.push(ch);
      alignment.character_start_times_seconds.push(+t.toFixed(3));
      alignment.character_end_times_seconds.push(+(t + per / (w.length + 1)).toFixed(3));
    }
    t += per + gap;
  });
  const total = t + tail;
  const mix = `${filters.join(';')};${words.map((_, i) => `[a${i}]`).join('')}amix=inputs=${n}:normalize=0,apad,atrim=0:${total.toFixed(3)}[out]`;
  const f = path.join(os.tmpdir(), `mock-${process.pid}-${Math.random().toString(36).slice(2)}.mp3`);
  await ffmpeg([...parts, '-filter_complex', mix, '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '128k', f]);
  const audio = fs.readFileSync(f);
  fs.rmSync(f, { force: true });
  return { audio, alignment };
}

export async function mockTts(text) { return { ...(await tones(text)), requestId: 'mock' }; }

// MOCK_STT_FAIL=0.3 makes about 30% of transcripts come back wrong, to exercise retries and review.
export async function mockStt(expected) {
  const rate = parseFloat(process.env.MOCK_STT_FAIL || '0');
  return Math.random() < rate ? 'something else entirely' : expected;
}

export async function mockDesign(text) {
  const out = [];
  for (let i = 0; i < 3; i++) out.push({ generatedVoiceId: `gen${Date.now().toString(36)}${i}`, audio: (await tones(text.split(/\s+/).slice(0, 6 + i).join(' '))).audio, durationSecs: 2 });
  return out;
}

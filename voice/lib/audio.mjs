// Audio measuring and clean-up with ffmpeg: find the speech, trim the silence around it,
// even out loudness, and write one consistent MP3 format.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    let p;
    try { p = spawn(cmd, args); } catch (e) { return reject(e); }
    let out = '', err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('error', (e) => reject(e.code === 'ENOENT' ? new Error(`${cmd} is not installed (see voice/README.md, step 3).`) : e));
    p.on('close', (code) => (code === 0 ? resolve({ out, err }) : reject(new Error(`${cmd} failed: ${err.slice(-600)}`))));
  });
}

export async function checkTools() { await run('ffmpeg', ['-version']); await run('ffprobe', ['-version']); }

const SILENCE_DB = -42;     // quieter than this counts as silence
const MIN_GAP = 0.06;       // gaps shorter than this don't split a sound in two

/**
 * Measure a clip: duration, peak, loudness, and the stretches that aren't silent.
 * regions: [[start, end], ...] in seconds.
 */
export async function analyze(file) {
  const { out } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  const duration = parseFloat(out) || 0;
  const { err } = await run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af',
    `silencedetect=noise=${SILENCE_DB}dB:d=${MIN_GAP},ebur128=peak=sample,volumedetect`, '-f', 'null', '-']);
  const silences = [];
  let open = null;
  for (const line of err.split('\n')) {
    let m;
    if ((m = line.match(/silence_start: (-?[\d.]+)/))) open = Math.max(0, parseFloat(m[1]));
    if ((m = line.match(/silence_end: ([\d.]+)/))) { silences.push([open ?? 0, parseFloat(m[1])]); open = null; }
  }
  if (open !== null) silences.push([open, duration]);
  const regions = [];
  let t = 0;
  for (const [s, e] of silences) { if (s - t > 0.02) regions.push([t, s]); t = e; }
  if (duration - t > 0.02) regions.push([t, duration]);
  // MP3 encoder padding shows up as a sliver of "sound" touching either end: drop it.
  while (regions.length && regions[regions.length - 1][1] >= duration - 0.001 && regions[regions.length - 1][1] - regions[regions.length - 1][0] < 0.06) regions.pop();
  while (regions.length && regions[0][0] <= 0.001 && regions[0][1] - regions[0][0] < 0.06 && regions.length > 1) regions.shift();
  const lufsAll = [...err.matchAll(/\bI:\s+(-?[\d.]+|-inf) LUFS/g)];
  const lufs = lufsAll.length ? parseFloat(lufsAll[lufsAll.length - 1][1]) : NaN;
  const peakM = err.match(/max_volume: (-?[\d.]+|-inf) dB/);
  const peak = peakM ? parseFloat(peakM[1]) : -Infinity;
  return { duration, regions, lufs: Number.isFinite(lufs) && lufs > -69 ? lufs : null, peak: Number.isFinite(peak) ? peak : -Infinity };
}

/**
 * Trim to the speech plus padMs each side, set loudness, write a mono MP3.
 * Returns { trimStart, before, after } (before/after are analyze() results).
 */
export async function polish(inFile, outFile, { padMs = 50, lufs = -18, peakDb = -1.5 } = {}) {
  const before = await analyze(inFile);
  const tmp = path.join(os.tmpdir(), `voice-${process.pid}-${Math.random().toString(36).slice(2)}.wav`);
  try {
    let start = 0, end = before.duration;
    if (before.regions.length) {
      const pad = padMs / 1000;
      start = Math.max(0, before.regions[0][0] - pad);
      end = Math.min(before.duration, before.regions[before.regions.length - 1][1] + pad);
    }
    // 1. Trim, mono, short fades so the cut points don't click.
    const fadeOut = Math.max(0, end - start - 0.01);
    await run('ffmpeg', ['-hide_banner', '-y', '-i', inFile, '-ac', '1', '-ar', '44100',
      '-af', `atrim=start=${start.toFixed(3)}:end=${end.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.005,afade=t=out:st=${fadeOut.toFixed(3)}:d=0.01`, tmp]);
    // 2. Gain to the loudness target, never past the peak ceiling. Clips under ~0.4 s have no
    //    measurable loudness, so they are set by peak instead.
    const mid = await analyze(tmp);
    let gain = mid.lufs !== null ? lufs - mid.lufs : (peakDb - 4) - mid.peak;
    if (Number.isFinite(mid.peak)) gain = Math.min(gain, peakDb - mid.peak);
    if (!Number.isFinite(gain)) gain = 0;
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    await run('ffmpeg', ['-hide_banner', '-y', '-i', tmp, '-af', `volume=${gain.toFixed(2)}dB`, '-c:a', 'libmp3lame', '-b:a', '96k', outFile]);
    const after = await analyze(outFile);
    return { trimStart: start, before, after };
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

/** Raw ffmpeg access for the offline mock. */
export const ffmpeg = (args) => run('ffmpeg', ['-hide_banner', '-y', ...args]);

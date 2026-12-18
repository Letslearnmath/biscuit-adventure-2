// node voice/review.mjs   ->  opens http://localhost:8017 to listen, approve, pick takes and choose voices.
// Regenerating from the page spends credits, like generate.mjs.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { VOICE_DIR, TAKES_DIR, AUDITION_DIR, AUDIO_DIR, CAST_FILE, SAY_AS_FILE, loadCast, readJson, writeJson } from './lib/config.mjs';
import { buildClips } from './lib/lines.mjs';
import { loadState, saveState, makeClip, useTake, ensureDictionary } from './lib/pipeline.mjs';
import { saveDesignedVoice } from './lib/eleven.mjs';

const PORT = parseInt(process.env.PORT || '8017', 10);
const TYPES = { '.html': 'text/html; charset=utf-8', '.mp3': 'audio/mpeg', '.json': 'application/json', '.js': 'text/javascript' };

const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
const readBody = (req) => new Promise((r) => { let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => r(b ? JSON.parse(b) : {})); });

function serveFile(res, root, rel) {
  const f = path.resolve(root, decodeURIComponent(rel));
  if (!f.startsWith(path.resolve(root) + path.sep) || !fs.existsSync(f)) return send(res, 404, { error: 'not found' });
  send(res, 200, fs.readFileSync(f), TYPES[path.extname(f)] || 'application/octet-stream');
}

async function clipsPayload() {
  const cast = loadCast();
  const state = loadState();
  const clips = await buildClips(cast);
  const sayAs = readJson(SAY_AS_FILE, {});
  return {
    clips: clips.filter((c) => state.clips[c.id]).map((c) => {
      const s = state.clips[c.id];
      return { id: c.id, file: c.file, speaker: c.speaker, kind: c.kind, area: c.area, text: c.text, say: c.say, notes: c.notes,
        status: s.status, chosen: s.chosen, override: sayAs[c.id] || '',
        takes: s.takes.map((t) => ({ n: t.n, url: `/takes/${t.file.split(path.sep).join('/')}`, failures: t.failures, transcript: t.transcript, duration: t.duration })) };
    }),
    notGenerated: clips.filter((c) => !state.clips[c.id] && !c.optional && !fs.existsSync(path.join(AUDIO_DIR, c.file))).length,
    handMade: clips.filter((c) => !state.clips[c.id] && fs.existsSync(path.join(AUDIO_DIR, c.file))).length,
  };
}

function auditionsPayload() {
  const cast = loadCast();
  const out = {};
  for (const [speaker, v] of Object.entries(cast.voices)) {
    const meta = readJson(path.join(AUDITION_DIR, speaker, 'auditions.json'), []);
    out[speaker] = { voiceId: v.voiceId, description: v.description, chosenFrom: v.generatedVoiceId || '',
      previews: meta.map((m) => ({ ...m, url: `/auditions/${speaker}/${m.file}` })).reverse() };
  }
  return out;
}

async function act(url, body) {
  const cast = loadCast();
  const state = loadState();
  const clips = await buildClips(cast);
  const clip = body.id ? clips.find((c) => c.id === body.id) : null;
  if (body.id && !clip) throw new Error(`unknown clip ${body.id}`);
  switch (url) {
    case '/api/use-take': useTake(clip, state.clips[clip.id], body.n); state.clips[clip.id].status = 'approved'; saveState(state); return { ok: true };
    case '/api/approve': state.clips[clip.id].status = 'approved'; saveState(state); return { ok: true };
    case '/api/say-as': {
      const m = readJson(SAY_AS_FILE, {});
      if (body.say && body.say.trim() && body.say.trim() !== clip.text) m[clip.id] = body.say.trim(); else delete m[clip.id];
      writeJson(SAY_AS_FILE, m);
      const fresh = (await buildClips(cast)).find((c) => c.id === clip.id);
      const e = await makeClip(fresh, cast, state, { dictionaries: await ensureDictionary(state) });
      return { ok: true, status: e.status };
    }
    case '/api/regenerate': { const e = await makeClip(clip, cast, state, { dictionaries: await ensureDictionary(state) }); return { ok: true, status: e.status }; }
    case '/api/pick-voice': {
      const v = cast.voices[body.speaker];
      const voiceId = await saveDesignedVoice({ name: `Biscuit game: ${body.speaker}`, description: v.description, generatedVoiceId: body.generatedVoiceId });
      v.voiceId = voiceId; v.generatedVoiceId = body.generatedVoiceId;
      writeJson(CAST_FILE, cast);
      return { ok: true, voiceId };
    }
    case '/api/set-voice': {
      cast.voices[body.speaker].voiceId = (body.voiceId || '').trim();
      delete cast.voices[body.speaker].generatedVoiceId;
      writeJson(CAST_FILE, cast);
      return { ok: true };
    }
    default: throw new Error('unknown action');
  }
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x').pathname;
    if (url === '/' || url === '/index.html') return serveFile(res, VOICE_DIR, 'review.html');
    if (url.startsWith('/takes/')) return serveFile(res, TAKES_DIR, url.slice(7));
    if (url.startsWith('/auditions/')) return serveFile(res, AUDITION_DIR, url.slice(11));
    if (url.startsWith('/audio/')) return serveFile(res, AUDIO_DIR, url.slice(7));
    if (url === '/api/clips') return send(res, 200, await clipsPayload());
    if (url === '/api/auditions') return send(res, 200, auditionsPayload());
    if (req.method === 'POST' && url.startsWith('/api/')) return send(res, 200, await act(url, await readBody(req)));
    send(res, 404, { error: 'not found' });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
}).listen(PORT, '127.0.0.1', () => {
  const link = `http://localhost:${PORT}/`;
  console.log(`Review page: ${link}  (Ctrl+C to stop)`);
  if (!process.env.NO_OPEN) exec(`${process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open'} ${link}`, () => {});
});

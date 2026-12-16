// The ElevenLabs calls the pipeline makes. Nothing else talks to the network.
// ELEVENLABS_MOCK=1 swaps every call for an offline stand-in (test tones), so the whole
// pipeline can be tried without a key or credits.
import { apiKey, MOCK } from './config.mjs';
import { mockTts, mockStt, mockDesign } from './mock.mjs';

const BASE = process.env.ELEVENLABS_BASE_URL || 'https://api.elevenlabs.io';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(method, path, { json, form, query } = {}) {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(query || {})) if (v !== undefined) url.searchParams.set(k, v);
  for (let attempt = 0; ; attempt++) {
    const headers = { 'xi-api-key': apiKey() };
    let body;
    if (json) { headers['content-type'] = 'application/json'; body = JSON.stringify(json); }
    if (form) body = form;
    const res = await fetch(url, { method, headers, body });
    if (res.ok) return res;
    const text = await res.text();
    // 429 = too many requests or concurrency limit; 5xx = their side. Back off and retry.
    if ((res.status === 429 || res.status >= 500) && attempt < 5) { await sleep(1000 * 2 ** attempt); continue; }
    const err = new Error(`ElevenLabs ${method} ${path} -> ${res.status}: ${text.slice(0, 400)}`);
    err.status = res.status;
    throw err;
  }
}

/** Speech with character timings. Returns { audio: Buffer (mp3), alignment, requestId }. */
export async function tts({ voiceId, model, text, settings, seed, previousText, nextText, dictionaries, outputFormat }) {
  if (MOCK) return mockTts(text);
  const json = { text, model_id: model, seed };
  if (settings) json.voice_settings = settings;
  if (previousText) json.previous_text = previousText;
  if (nextText) json.next_text = nextText;
  if (dictionaries && dictionaries.length) json.pronunciation_dictionary_locators = dictionaries;
  const res = await call('POST', `/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps`, { json, query: { output_format: outputFormat } });
  const data = await res.json();
  return { audio: Buffer.from(data.audio_base64, 'base64'), alignment: data.alignment || data.normalized_alignment || null, requestId: res.headers.get('request-id') || '' };
}

/** A sound effect (Zibby's chirps and other non-speech clips). Returns { audio: Buffer }. */
export async function soundEffect({ text, outputFormat }) {
  if (MOCK) return mockTts(text);
  const res = await call('POST', '/v1/sound-generation', { json: { text, prompt_influence: 0.5 }, query: { output_format: outputFormat } });
  return { audio: Buffer.from(await res.arrayBuffer()), alignment: null };
}

/** Transcribe a clip for the "says exactly the script" check. Returns the text. */
export async function stt({ audio, model, expected }) {
  if (MOCK) return mockStt(expected);
  const form = new FormData();
  form.append('model_id', model);
  form.append('language_code', 'en');
  form.append('tag_audio_events', 'false');
  form.append('file', new Blob([audio], { type: 'audio/mpeg' }), 'clip.mp3');
  const res = await call('POST', '/v1/speech-to-text', { form });
  return (await res.json()).text || '';
}

/** Voice Design previews: [{ generatedVoiceId, audio: Buffer, durationSecs }]. */
export async function designVoice({ description, text, model, seed }) {
  if (MOCK) return mockDesign(text);
  const res = await call('POST', '/v1/text-to-voice/design', { json: { voice_description: description, text, model_id: model, seed } });
  const data = await res.json();
  return data.previews.map((p) => ({ generatedVoiceId: p.generated_voice_id, audio: Buffer.from(p.audio_base_64, 'base64'), durationSecs: p.duration_secs }));
}

/** Save a designed preview as a voice in My Voices. Returns its voice_id. */
export async function saveDesignedVoice({ name, description, generatedVoiceId }) {
  if (MOCK) return `mock_${generatedVoiceId}`;
  const res = await call('POST', '/v1/text-to-voice', { json: { voice_name: name, voice_description: description, generated_voice_id: generatedVoiceId } });
  return (await res.json()).voice_id;
}

/** Upload pronunciation rules as a new dictionary. Returns { pronunciation_dictionary_id, version_id }. */
export async function createDictionary({ name, rules }) {
  if (MOCK) return { pronunciation_dictionary_id: 'mock_dict', version_id: 'mock_v1' };
  const res = await call('POST', '/v1/pronunciation-dictionaries/add-from-rules', { json: { name, rules } });
  const d = await res.json();
  return { pronunciation_dictionary_id: d.id, version_id: d.version_id };
}

/** Characters used and left this billing period, or null if the key may not read it. */
export async function subscription() {
  if (MOCK) return { used: 0, limit: 75000 };
  try {
    const d = await (await call('GET', '/v1/user/subscription')).json();
    return { used: d.character_count, limit: d.character_limit };
  } catch { return null; }
}

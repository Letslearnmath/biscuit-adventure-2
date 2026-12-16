// The automatic checks from the design doc. Each returns a list of failure messages;
// an empty list means the clip passed.

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function numberWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numberWords(n % 100) : '');
  if (n < 10000) return numberWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numberWords(n % 1000) : '');
  return String(n);
}

// Words that sound the same: a transcript may spell either way.
const SAME = [['to', 'two', 'too'], ['for', 'four'], ['be', 'bee'], ['see', 'sea'], ['one', 'won'], ['eight', 'ate'],
  ['no', 'know'], ['there', 'their'], ['hole', 'whole'], ['sun', 'son'], ['tail', 'tale'], ['flower', 'flour'], ['dear', 'deer'],
  ['here', 'hear'], ['by', 'buy', 'bye'], ['pear', 'pair'], ['knot', 'not'], ['night', 'knight'], ['right', 'write'],
  ['meet', 'meat'], ['blue', 'blew'], ['red', 'read'], ['week', 'weak'], ['bear', 'bare'], ['pail', 'pale'], ['wait', 'weight'],
  ['ok', 'okay'], ['cents', 'sense', 'scents'], ['peek', 'peak'], ['hi', 'high'], ['bean', 'been'], ['rows', 'rose'], ['ant', 'aunt']];
const CANON = new Map(SAME.flatMap((g) => g.map((w) => [w, g[0]])));

// Audio tags like [playfully] or [giggles] direct the delivery and aren't spoken.
export const stripTags = (text) => text.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();

export function normalize(text) {
  return stripTags(text).toLowerCase()
    .replace(/\$(\d+)\.(\d\d)/g, '$1 dollars $2 cents')
    .replace(/(\d+)¢/g, '$1 cents')
    .replace(/\d+/g, (d) => ' ' + numberWords(parseInt(d, 10)) + ' ')
    .replace(/[’']/g, '')
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/).filter(Boolean).map((w) => CANON.get(w) || w);
}

function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

/** Does the transcript say the script? Single words must match exactly; longer lines may differ by
 *  a few letters (so "Meow-tastic" vs "meowtastic" passes, a missing word doesn't). */
export function scriptMatches(script, transcript) {
  const a = normalize(script), b = normalize(transcript);
  if (a.length <= 1) return a.join('') === b.join('');
  const sa = a.join(''), sb = b.join('');
  return editDistance(sa, sb) <= Math.max(1, Math.round(sa.length * 0.04));
}

const speechSpan = (an) => (an.regions.length ? an.regions[an.regions.length - 1][1] - an.regions[0][0] : 0);

/**
 * clip: from buildClips. raw: analyze() of ElevenLabs' original. final: analyze() of the polished file.
 * transcript: text or null when speech-to-text is off. target: loudness target in LUFS.
 */
export function runChecks(clip, raw, final, transcript, target) {
  const fails = [];
  // Every clip
  if (!raw.regions.length || raw.peak < -35) fails.push('silent or nearly silent');
  if (raw.peak > -0.1) fails.push(`clipped (peak ${raw.peak.toFixed(1)} dBFS)`);
  if (final.lufs !== null && Math.abs(final.lufs - target) > 2.5) fails.push(`loudness ${final.lufs.toFixed(1)} LUFS, target ${target}`);
  if (clip.kind === 'sfx') return fails;

  // Timing and sound counts come from the original take: the polished file has padding added.
  const span = speechSpan(raw);
  if (clip.kind === 'phoneme') {
    if (raw.regions.length !== 1) fails.push(`expected one sound, heard ${raw.regions.length}`);
    const type = clip.phoneme?.type || 'other';
    const [lo, hi] = { stop: [0.03, 0.3], held: [0.4, 1.0], name: [0.15, 1.0], other: [0.15, 0.8] }[type];
    if (span < lo || span > hi) fails.push(`${type} sound lasts ${span.toFixed(2)} s, expected ${lo}–${hi} s`);
    return fails;   // speech-to-text can't judge a lone sound: listen to these
  }
  if (clip.kind === 'blend') {
    if (raw.regions.length !== clip.sounds) fails.push(`expected ${clip.sounds} separate sounds, heard ${raw.regions.length}`);
    return fails;
  }
  if (transcript !== null && !scriptMatches(clip.say, transcript)) fails.push(`heard "${transcript.trim()}"`);
  const words = stripTags(clip.say).split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;
  if (words >= 3 && span > 0) {
    const wps = words / span;
    if (wps < 1.2) fails.push(`slow: ${wps.toFixed(1)} words a second`);
    if (wps > 4.0) fails.push(`rushed: ${wps.toFixed(1)} words a second`);
  }
  if (words <= 2 && span > 2.5) fails.push(`${span.toFixed(1)} s is long for ${words} word${words > 1 ? 's' : ''}`);
  return fails;
}

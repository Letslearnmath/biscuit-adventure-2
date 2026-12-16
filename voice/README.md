# Voice pipeline (ElevenLabs)

Generates every spoken line of the game with ElevenLabs, cleans it up, checks it, and drops it
into `audio/` as `<line id>.mp3`, where the game already plays it in place of the tablet's voice.
You only listen to clips that fail a check (plus all letter sounds).

Your API key stays in `voice/.env` on your computer. Nothing here uploads it anywhere else.

## One-time setup (about 20 minutes)

1. **Account.** Sign up at elevenlabs.io and choose the **Starter** plan ($6 a month). The free plan
   has no commercial license.
2. **API key.** In ElevenLabs open **Developers → API Keys → Create key**. Name it `biscuit-voices`.
   Allow only **Text to Speech, Speech to Text, Voices, Pronunciation Dictionaries, Sound Effects**
   (and **User: read** if you want the script to show credits left). Set a **credit limit** of 60,000.
   Copy the key; it is shown once.
3. **Tools.** Install Node.js 22 or newer and ffmpeg.
   - Mac: `brew install node ffmpeg`
   - Windows: `winget install OpenJS.NodeJS.LTS Gyan.FFmpeg` (then open a new terminal)
4. **Key.** Copy `voice/.env.example` to `voice/.env` and paste your key after the `=`.
   `.env` is in `.gitignore`. Never commit it or paste it in chat: the game repo is public, and
   ElevenLabs automatically disables keys it finds on public GitHub.

Put this `voice/` folder at the top of the game folder (next to `index.html`). Run every command
from the game folder.

## Try it for free first

```
ELEVENLABS_MOCK=1 node voice/generate.mjs --area garden
ELEVENLABS_MOCK=1 node voice/review.mjs
```
On Windows PowerShell: `$env:ELEVENLABS_MOCK=1` first, then the commands without the prefix.
Mock mode makes test tones instead of voices, so you can see the whole flow with no key or
credits. Delete `voice/state.json`, `voice/takes/` and the test MP3s in `audio/` afterwards.

## Casting (once, about an hour)

```
node voice/audition.mjs biscuit
node voice/review.mjs            # Auditions tab: play the three previews, click "Use this voice"
```
- Each audition makes 3 voices from the description in `cast.json`, reading that character's real
  lines. Not right? Edit the description and run it again.
- "Use this voice" saves it to your ElevenLabs voices. Starter has **10** custom voice slots, so give
  them to the characters with the most lines. For everyone else, find a voice in the ElevenLabs
  **Voice Library** (these don't use slots), copy its voice ID, and paste it on the Auditions tab.
- Tone per character lives in `cast.json` → `settings` (stability, similarity_boost, style, speed).

## Each area

```
node voice/lines.mjs                          # list every clip -> voice/lines.csv (free)
node voice/generate.mjs --area village --dry-run   # what would be made, and the credits (free)
node voice/generate.mjs --area village        # make it (asks before spending)
node voice/review.mjs                         # listen to anything that failed
```
Areas are the dialogue file names (`common`, `village`, …) plus `shared` for words, numbers and
letter sounds. Other filters: `--speaker`, `--kind`, `--only id1,id2`, `--limit 20`,
`--include-optional`, `--no-stt`, `--force`. A first real run with `--limit 10` is a good idea.

Only new or changed clips are generated. Edit a line, a voice or its settings, and the next run
redoes just the clips that depend on it.

Then play-test (`python3 -m http.server 8000`), commit `audio/`, and bump `VERSION` in `sw.js`.

## What each clip goes through

1. ElevenLabs text to speech **with timestamps**, model `eleven_v4`, fixed seed per character.
   Carrier phrases ("Which one rhymes with") are sent with a sample ending so they sound unfinished;
   consecutive lines of one speech get the line before as context.
2. Trim to 50 ms of silence each end, mono, loudness to −18 LUFS (peak ≤ −1.5 dB), MP3.
3. Checks: not silent, not clipped, loudness on target; speech-to-text must match the script;
   pace 1.2–4 words a second; letter sounds must be one sound of the right length.
4. A failing clip is retried up to 3 times with new seeds; the best take is kept.
5. Word timings go to `audio/<id>.json` for word-by-word captions.

On the review page, **Use selected take** approves a take, **Regenerate** makes new takes (uses
credits), and **Say it as…** respells the text sent to ElevenLabs while captions keep the game's
text (saved in `say-as.json`).

## Files

| File | What it is |
|---|---|
| `cast.json` | Voice, model and settings per speaker; global defaults |
| `pronunciation.json` | IPA or respelling rules for names like Zibby and Glorp |
| `phonemes.json` | How each letter sound is sent, and which length check it gets |
| `say-as.json` | Per-clip respellings made on the review page |
| `state.json` | What was generated with what, check results, approvals. Commit it |
| `takes/`, `auditions/` | Every raw take and audition (not committed) |

A line written entirely in square brackets, like `zibby_hello: ['zibby', '[two happy chirps]']`,
is made with ElevenLabs sound effects instead of speech.

## Letter sounds

These are the hardest clips for any voice model. They are sent as IPA (`/sː/`), which `eleven_v4`
reads, and get only length checks, so listen to every one on the **Letter sounds** tab. If they
don't sound right, record them on a phone and save them as `audio/ph_<sound>.mp3`. The pipeline
never overwrites a file it didn't make (unless you pass `--force`).

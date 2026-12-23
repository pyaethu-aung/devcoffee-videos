# Voice-over: dev voice (macOS `say`) → final voice (OpenAI TTS)

Every video's narration comes from the `- VO:` lines of its `src/videos/<slug>/storyboard.md` (see [storyboard.md](storyboard.md)). It is generated in two stages:

| Stage | Command | Engine | Output | Cost |
|---|---|---|---|---|
| **Dev**: while you iterate on the script and the timing | `npm run voice:dev -- <slug>` | macOS `say` | `public/<slug>/vo-dev.wav` + `vo-dev.timing.json` | free, takes seconds |
| **Final**: once the cut is locked (needs an approved storyboard) | `npm run voice:final -- <slug>` | OpenAI TTS | `public/<slug>/vo.wav` + `vo.timing.json` | paid, per character |

Both files sit side by side. Drafts use the dev voice and the final render uses the final voice (see "Which voice gets used" below).

## How it works

1. **One storyboard beat = one audio clip.** Its `VO` lines are joined, and `*emphasis*` and backticks are removed before the text is spoken. (Older videos with a numbered `vo-script.md` still work.)
2. The clips are trimmed of silence at both ends and placed in order: each beat starts at **its storyboard time**, or later if the previous clip (plus a `pauseSec` 1.0 s pause) is still running, and the track is at least as long as the storyboard. So the storyboard's beat lengths are the minimum time the visuals get (calm pacing); a long line can only push things later. The whole track is then normalised for loudness (`loudnessLUFS`, aiming for about −14 LUFS, YouTube's level; a track with lots of pauses measures around −15).
3. Because the script builds the track itself, **the timing file holds the exact start and end frame of every beat**, so there's nothing to detect. When a beat's VO has `*highlights*`, the beat also gets a `caption` field with them kept (playful's burned-in captions show them in pink). Word times inside a beat are estimated from its length (`useWordAt`):

```json
{ "totalFrames": 1275, "beats": [ { "n": 1, "startFrame": 8, "endFrame": 113, "text": "Is this username taken? …" }, … ] }
```

The command also prints a table of beats with their start and end frames.

After the table comes a **hold check**: every beat's narration must end at least 1 s before the picture changes. If the beat's storyboard Camera line ends with a move (glide, move or whip), the picture changes when the camera starts leaving, which is the glide length before the next beat; otherwise it changes when the next beat starts. A warning means: lengthen the beat or shorten the line. Defaults are a 1 s hold and a 1.5 s glide (catalog `KMOTION.camMove`); a video whose glide differs sets it in its `tts.json`:

```json
{ "holdCheck": { "glideSec": 1.33, "minHoldSec": 1.0 } }
```

4. **The final voice fits into the dev timing** (`final.fit: true`). Each OpenAI clip starts on the same frame as its beat in the dev voice:
   - if it's shorter, the rest of the slot is silence;
   - if it's longer, it's sped up slightly (at most `maxTempo`, ×1.15) to fit before the next beat;
   - if it still doesn't fit, later beats are pushed back. The printed table flags this (`starts +N f vs dev`, `at max`), and then you shorten the line or widen the beat.

   **This means the timing you built against the dev voice stays valid**, and the final voice drops in without re-timing. Use `--no-fit` to lay the final clips out freely instead (you would then re-time against `vo.timing.json`).

## The loop

```bash
# 0. storyboard approved (npm run storyboard -- <slug> --approve); voice:dev works before that too
npm run voice:dev -- <slug>          # → beat start frames
# 2. time scenes with useBeat(n) / camera with beatStart(); the video length follows the voice automatically
npm run draft -- <slug>              # draft renders with vo-dev.wav
npm run sheet -- <slug>              # check the frames
# 3. edit the script or the visuals → repeat 1–2 (unchanged lines come from cache)

# 4. once the cut is locked:
npm run voice:final -- <slug>        # OpenAI, fitted to the dev timing
npm run render -- <slug>             # final MP4 with vo.wav
```

**The video uses the timing automatically.** Remotion loads the timing file that matches the voice being played (`vo-dev.timing.json` or `vo.timing.json`) in `calculateMetadata`. That sets the video's length to `totalFrames` and gives the scenes the beat frames through `useBeat(n)`. A `durationInFrames` set on the video's `VideoDef` overrides the length; use it only while visuals aren't timed to the voice yet.

**Timing rule:** a beat's on-screen sentence (`<Say at=…>`) should land on the beat's `startFrame` or up to about 6 frames before it, never after. Move the camera to a beat's subject a little before its start frame.

Editing the narration after the final voice exists: edit `storyboard.md`, re-approve it, run `voice:dev` again, re-time if needed, then `voice:final` again. Only the paragraphs you changed are sent to OpenAI again. If the dev and final scripts disagree, the tool warns `beat N text changed since the dev voice`.

## Which voice gets used

| Where | Picks |
|---|---|
| `npm run draft` | `vo-dev.wav`, else the final `vo.*` |
| `npm run render` | final `vo.{wav,mp3,m4a,aac}`, else `vo-dev.wav` (with a warning) |
| Remotion Studio (`npm run dev`) | final `vo.*`, else `vo-dev.wav`, else silent |
| Either command with `--vo <file>` / `--silent` | that file / no audio |

A recorded human voice also works: save it as `public/<slug>/vo.wav`, and use `npm run vo-timing -- <slug>` to find its sentence timings by detecting silences.

## Settings: `tts.config.json`

```jsonc
{
  "pauseSec": 1.0,          // minimum silence between beats
  "leadInSec": 0.25,        // silence before the first beat
  "tailSec": 1.0,           // silence after the last beat
  "loudnessLUFS": -14,
  "dev":   { "engine": "say", "voice": "Samantha", "rate": 185 },
  "final": { "engine": "openai", "model": "gpt-4o-mini-tts", "voice": "cedar",
             "instructions": "…delivery style…", "fit": true, "maxTempo": 1.15 }
}
```

- **Per-video overrides:** create `src/videos/<slug>/tts.json` with only the keys you want to change, e.g. `{"final": {"voice": "coral"}}`.
- **One-off flags:** `--voice <name>`, `--rate <wpm>` (say), `--model <id>`, `--speed <n>` (OpenAI), `--no-fit`, and `--only 3,5`, which regenerates just those beats and ignores the cache for them.

### Dev voice (macOS `say`)
- `npm run voice:list` lists the English voices installed.
- For a better dev voice, install an Enhanced or Premium one in **System Settings → Accessibility → Spoken Content → System Voice → Manage Voices** (e.g. "Ava (Premium)"), then set `dev.voice` to its exact name.
- `rate` is in words per minute. Around 185 is close to the pace of an OpenAI voice, so the dev timing carries over well.

### Final voice (OpenAI TTS)
- Put the API key in `.env` (git-ignored): `OPENAI_API_KEY=sk-...`, or export it in your shell. `OPENAI_BASE_URL` is optional.
- `model`: `gpt-4o-mini-tts` follows the `instructions` (tone, pace, emphasis). `tts-1` / `tts-1-hd` ignore instructions.
- `voice`: **`cedar`** by default (a calm male voice; OpenAI recommends `cedar` and `marin` for the best quality). Others: `alloy`, `ash`, `ballad`, `coral`, `echo`, `fable`, `marin`, `nova`, `onyx`, `sage`, `shimmer`, `verse`. Change it for every video in `tts.config.json` → `final.voice`, for one video in its `tts.json` (`{"final": {"voice": "marin"}}`), or for one run with `--voice <name>`. Listen to a few with `--only 1 --voice <name>` before choosing.
- `speed`: optional, 0.25–4 (e.g. `1.1` for a slightly brisker read); sent to OpenAI and part of the cache key.
- Only the narration text of each paragraph is sent to OpenAI.
- **Disclosure:** OpenAI's usage policies require telling listeners the voice is AI-generated. Add a line to the video description (e.g. "Narration: AI-generated voice"), and tick YouTube's "altered or synthetic content" box if it applies.

## Cache

Every clip is cached in `.tts-cache/` (git-ignored) under a hash of the engine, voice, model, instructions and text. Re-running a command only generates paragraphs that changed, so OpenAI only charges for new text. Delete the folder to start fresh.

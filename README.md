# System-design Shorts

These are short videos that explain system-design ideas, made in code with [Remotion](https://www.remotion.dev). Every video uses one of three house styles, defined once in `src/style/`:

- **catalog** (default): clean white grid paper, heavy headlines, crisp cards and tiles that fill with colour, with calm pacing. Inspired by [Bang Motion](https://github.com/bangtutorial/bang-motion)'s white catalog explainer (MIT).
- **whiteboard**: dry-erase marker on a board, hand-drawn lines (`--style whiteboard`).
- **playful**: cream dot paper, chunky outlined cards, candy colours, little characters, hard cuts between scenes and burned-in captions (`--style playful`).

**Make once, publish everywhere:** each video is written, voiced and reviewed once. One command then renders a file for each platform: **YouTube (4K), TikTok, Instagram, Facebook and Threads**, each fitted to that app's safe area. Videos are **portrait** 9:16 (Shorts/Reels, the default) or **landscape** 16:9 (regular videos). See [docs/platforms.md](docs/platforms.md).

Videos live in `src/videos/<slug>/` and are picked up automatically.

## Quick start

You need Node 18+, ffmpeg (`brew install ffmpeg`) and macOS (for the dev voice). ffmpeg is used by the review and voice helpers; Remotion renders with its own copy.

```bash
npm install
npm run dev                                  # Remotion Studio: preview and scrub (the starter is under "examples")
```

## Make a new video

The easiest way is to ask Claude Code in this folder: **"Make a video about consistent hashing"** or `/make-video consistent hashing`. The `make-video` skill (`.claude/skills/make-video/`) writes the storyboard, **stops for your approval**, then builds, reviews and renders, stopping again before the paid final voice.

By hand:

```bash
npm run new -- consistent-hashing "Consistent hashing" --seconds 45
# 1. storyboard first: fill in src/videos/consistent-hashing/storyboard.md
npm run storyboard -- consistent-hashing     # text storyboard + checks: review before anything is generated
npm run storyboard -- consistent-hashing --approve
# 2. then build and generate
npm run voice:dev -- consistent-hashing      # dev voice + beat frames for timing
npm run dev                                  # build it under videos/consistent-hashing
npm run draft -- consistent-hashing          # fast half-res render
npm run sheet -- consistent-hashing          # contact sheet to review frames
npm run render -- consistent-hashing --platform all   # final files for every platform
```

Rendering and the paid final voice **refuse to run until the storyboard is approved**, and any later edit to the storyboard needs re-approval. See **[docs/storyboard.md](docs/storyboard.md)**. The full process is in **[docs/workflow.md](docs/workflow.md)**.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Opens Remotion Studio |
| `npm run new -- <slug> ["Title"] [--seconds N] [--landscape] [--style whiteboard\|playful]` | Copies the starter (catalog by default) into `src/videos/<slug>/` and creates `public/<slug>/`. Portrait by default; `--landscape` for 16:9. `--seconds` is optional; the length follows the voice once it exists |
| `npm run storyboard -- <slug> [--approve\|--unapprove]` | Prints the text storyboard with checks (pace, text length, TODOs, voice characters); `--approve` locks it |
| `npm run draft -- <slug>` | Half-resolution render to `out/<slug>/<style>/draft.mp4` *(needs an approved storyboard)* |
| `npm run render -- <slug> [--platform all\|youtube,tiktok,…]` | Master to `out/<slug>/<style>/master.mp4`, or one file per platform to `out/<slug>/<style>/<platform>.mp4` (YouTube in 4K; `web` = a 720p file for a blog, with a poster and captions). Uses `public/<slug>/vo.*` automatically *(needs approval)* |
| `npm run sheet -- <slug\|file.mp4> [--platform p] [--times a,b,c]` | Contact sheet of frames to `<name>-sheet.png` next to the video (a slug picks its newest draft or master, or `<p>.mp4`) |
| `npm run voice:dev -- <slug>` | Dev voice-over with macOS `say` → `public/<slug>/vo-dev.wav` plus exact beat frames |
| `npm run voice:final -- <slug>` | Final voice-over (OpenAI or ElevenLabs, paid) → `public/<slug>/vo.wav`, fitted to the dev timing *(needs approval)* |
| `npm run voice:list` | Lists the English `say` voices installed |
| `npm run vo-timing -- <slug\|audio>` | Sentence timings of a *recorded* voice-over, found from its silences |
| `npm run captions -- <slug> [--dev]` | Caption files `out/<slug>/<style>/captions.srt` (platforms) and `captions.vtt` (web page) from the voice's timing file: one-line cues timed to the narration. Free |
| `npm run typecheck` | Runs TypeScript checks |

## Project layout

```
src/
  style/                 ← THE STYLES, shared by every video
    base.ts              shared values: FPS, sec, canvas, safe area, alpha()
    motion.ts            timing helpers (prog, life, pulse, easing, rnd)
    camera.ts            createCamera(keys, shakes): one camera over one tall world
    voice.tsx            beat and word timing from the voice (useBeat, useWordAt)
    format.ts            orientations and platform safe-area fit
    whiteboard/          theme (tokens), sketch (hand-drawn paths), WhiteboardVideo, Say, Note, Box, Cell, …
    catalog/             tokens, CatalogVideo, Headline, Card, Tile, Bar, Tag, EndCard, …
    playful/             tokens, PlayfulVideo (scenes + captions), PBits, PHash, PCable, PDatabase, PBanner, …
  videos/
    index.ts             registry: every src/videos/<slug>/ is discovered automatically
    types.ts             VideoDef / VideoProps
    _template/           catalog starter copied by `npm run new` (shown in Studio under "examples")
    _template-whiteboard/ whiteboard starter (`npm run new -- <slug> --style whiteboard`)
    _template-playful/   playful starter (`npm run new -- <slug> --style playful`)
    <slug>/              storyboard.md (beats, VO, approval) · index.tsx (camera) · scenes/
  Root.tsx               registers every video as a composition
  timing.ts              video length + beat frames from the voice's timing file (calculateMetadata)
platforms.json           orientations, platforms, safe areas, resolutions (4K for YouTube)
public/<slug>/           vo-dev.wav / vo.wav (+ .timing.json) and any assets for that video
scripts/                 new-video, storyboard (review/approve gate), render, contact-sheet, tts (dev/final voice), vo-timing, captions
tts.config.json          voice settings (dev: macOS say · final: OpenAI or ElevenLabs)
docs/                    storyboard, style guide, components, workflow, voice-over, platforms
.claude/skills/make-video/  the Claude Code skill: "Make a video about X"
out/<slug>/<style>/      renders (git-ignored): master.mp4, youtube.mp4, tiktok.mp4, …, web.mp4 + web.jpg, captions.srt/.vtt, draft.mp4
```

## Change the style

All look-and-feel values live in the style's tokens: **`src/style/catalog/tokens.ts`** (catalog), **`src/style/whiteboard/theme.ts`** (whiteboard) and **`src/style/playful/tokens.ts`** (playful). Change a value and every video in that style uses it on its next render. The rules every video follows, including **pacing**, are in **[docs/style-guide.md](docs/style-guide.md)**; each style's look is in [docs/style-catalog.md](docs/style-catalog.md), [docs/style-whiteboard.md](docs/style-whiteboard.md) and [docs/style-playful.md](docs/style-playful.md); the API is in **[docs/components.md](docs/components.md)**.

## Voice-over

Narration comes from the `VO` lines of each video's `storyboard.md` in two stages:

```bash
npm run voice:dev -- <slug>      # macOS say: free and instant; prints each beat's start frame for timing
npm run voice:final -- <slug>    # paid TTS once the cut is locked; fitted to the dev timing
```

The final stage needs `OPENAI_API_KEY` or `ELEVENLABS_API_KEY` (for the engine in use) in `.env` (copy `.env.example`). Voices, delivery instructions and pacing are set in `tts.config.json`. See **[docs/voice-over.md](docs/voice-over.md)**.

## Licence note

Remotion is free for individuals and for companies with up to 3 employees. Larger companies need a [company licence](https://www.remotion.dev/license).

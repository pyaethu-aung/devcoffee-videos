# System-design Shorts

These are whiteboard-style videos that explain system-design ideas, made in code with [Remotion](https://www.remotion.dev). Every video shares one visual style, defined once in `src/style/`.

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
| `npm run new -- <slug> ["Title"] [--seconds N] [--landscape]` | Copies the starter into `src/videos/<slug>/` and creates `public/<slug>/`. Portrait by default; `--landscape` for 16:9. `--seconds` is optional; the length follows the voice once it exists |
| `npm run storyboard -- <slug> [--approve\|--unapprove]` | Prints the text storyboard with checks (pace, text length, TODOs, OpenAI characters); `--approve` locks it |
| `npm run draft -- <slug>` | Half-resolution render to `out/<slug>-draft.mp4` *(needs an approved storyboard)* |
| `npm run render -- <slug> [--platform all\|youtube,tiktok,…]` | Master to `out/<slug>.mp4`, or one file per platform to `out/<slug>-<platform>.mp4` (YouTube in 4K). Uses `public/<slug>/vo.*` automatically *(needs approval)* |
| `npm run sheet -- <slug\|file.mp4> [--times a,b,c]` | Contact sheet of frames to `out/<name>-sheet.png` |
| `npm run voice:dev -- <slug>` | Dev voice-over with macOS `say` → `public/<slug>/vo-dev.wav` plus exact beat frames |
| `npm run voice:final -- <slug>` | Final voice-over with OpenAI TTS → `public/<slug>/vo.wav`, fitted to the dev timing *(needs approval)* |
| `npm run voice:list` | Lists the English `say` voices installed |
| `npm run vo-timing -- <slug\|audio>` | Sentence timings of a *recorded* voice-over, found from its silences |
| `npm run typecheck` | Runs TypeScript checks |

## Project layout

```
src/
  style/                 ← THE STYLE, shared by every video
    theme.ts             tokens: format, fonts, palette, type scale, strokes, motion, board, safe area
    motion.ts            timing helpers (prog, life, pulse, easing, rnd)
    sketch.ts            hand-drawn path generators (roughLine/Rect/Ellipse/Arrow, boil)
    camera.ts            createCamera(keys, shakes): one camera over one tall board
    components/          WhiteboardVideo, Layer, Say, Note, WriteOn, Counter, Stamp, Chip,
                         Stroke, Arrow, Box, Cell, Database, Check, Ring, CrossGlyph, Board, Grain
  videos/
    index.ts             registry: every src/videos/<slug>/ is discovered automatically
    types.ts             VideoDef / VideoProps
    _template/           starter copied by `npm run new` (shown in Studio under "examples")
    <slug>/              storyboard.md (beats, VO, approval) · index.tsx (camera) · scenes/
  Root.tsx               registers every video as a composition
  timing.ts              video length + beat frames from the voice's timing file (calculateMetadata)
platforms.json           orientations, platforms, safe areas, resolutions (4K for YouTube)
public/<slug>/           vo-dev.wav / vo.wav (+ .timing.json) and any assets for that video
scripts/                 new-video, storyboard (review/approve gate), render, contact-sheet, tts (dev/final voice), vo-timing
tts.config.json          voice settings (dev: macOS say · final: OpenAI)
docs/                    storyboard, style guide, components, workflow, voice-over, platforms
.claude/skills/make-video/  the Claude Code skill: "Make a video about X"
out/                     renders (git-ignored)
```

## Change the style

All look-and-feel values are in **`src/style/theme.ts`**: palette, fonts, type sizes, stroke widths, wobble, motion blur, board texture and grain. Change a value and every video uses it on its next render. The rules for using the style are in **[docs/style-guide.md](docs/style-guide.md)**, and the API is in **[docs/components.md](docs/components.md)**.

## Voice-over

Narration comes from the `VO` lines of each video's `storyboard.md` in two stages:

```bash
npm run voice:dev -- <slug>      # macOS say: free and instant; prints each beat's start frame for timing
npm run voice:final -- <slug>    # OpenAI TTS once the cut is locked; fitted to the dev timing
```

The final stage needs `OPENAI_API_KEY` in `.env` (copy `.env.example`). Voices, delivery instructions and pacing are set in `tts.config.json`. See **[docs/voice-over.md](docs/voice-over.md)**.

## Licence note

Remotion is free for individuals and for companies with up to 3 employees. Larger companies need a [company licence](https://www.remotion.dev/license).

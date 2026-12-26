# CLAUDE.md

This project makes system-design explainer videos in **Remotion**, in one of three styles (**playful** by default, **catalog** or **whiteboard**): **portrait** 9:16 (default; Shorts, Reels, TikTok, Threads) or **landscape** 16:9 (regular videos), 30 fps. Every video must look like it belongs to the same series, and is **made once, then rendered for every platform** (YouTube 4K, TikTok, Instagram, Facebook, Threads).

## Making a video
Use the **`make-video` skill** (`.claude/skills/make-video/SKILL.md`). It triggers on "Make a video about X" or `/make-video X`, and walks through storyboard → build → final with stops for the user's approval. The rules below apply whether or not the skill is used.

## Step 0, always: the storyboard gate
**Before writing scenes, rendering, or calling a TTS engine, the video's text storyboard must be approved by the user.**
1. Write or update `src/videos/<slug>/storyboard.md` (format: `docs/storyboard.md`).
2. Run `npm run storyboard -- <slug>` and show the user the printed storyboard, including its warnings and the voice character count.
3. **Stop and wait.** Iterate on the file with the user until they explicitly approve it.
4. Run `npm run storyboard -- <slug> --approve` **only after the user says so in this conversation**. Never approve on your own, and never use `--force` unless the user asks for it.
5. If the storyboard changes after approval (yours or theirs), it needs approval again. Show the diff and ask.

## Read first
- `docs/style-guide.md`: the rules for every video (structure, **pacing**, text, colour meaning, safe area). **Follow them.**
- `docs/style-playful.md` (default style), `docs/style-catalog.md` or `docs/style-whiteboard.md`: the look of the video's style (playful also lists the shared rules it breaks on purpose).
- `docs/components.md`: the components and helpers in `src/style`.
- `docs/storyboard.md`: the storyboard format, checks, and approval gate.
- `docs/platforms.md`: orientations, platforms, resolutions (4K for YouTube), safe areas, uploading.
- `docs/workflow.md`: the steps for a new video.
- `docs/voice-over.md`: dev voice (macOS `say`), final voice (OpenAI or ElevenLabs), timing fit, settings.
- `src/videos/_template/` (catalog), `src/videos/_template-whiteboard/` and `src/videos/_template-playful/`: the starters videos are copied from (beat-relative timing, canvas-relative layout).

## Commands
```bash
npm run new -- <slug> "Title" [--landscape] [--style catalog|whiteboard]   # scaffold a video (playful style by default; creates storyboard.md)
npm run storyboard -- <slug>                  # print the text storyboard + checks (show this to the user)
npm run storyboard -- <slug> --approve        # ONLY when the user approves
npm run dev                                   # Remotion Studio
npm run typecheck
npm run draft -- <slug>                       # half-res render → out/<slug>/<style>/draft.mp4
npm run sheet -- <slug> [--times 1,5.5,9]     # contact sheet → out/<slug>/<style>/draft-sheet.png (then READ the image; --platform instagram for that file)
npm run voice:dev -- <slug>                   # macOS say → public/<slug>/vo-dev.wav + exact beat frames (free)
npm run voice:final -- <slug>                 # OpenAI or ElevenLabs → public/<slug>/vo.wav, fitted to dev timing (PAID)
npm run voice:final -- <slug> --sample [--engine elevenlabs] [--voice <id>] [--only 1,2]   # try a voice → out/<slug>/voice-samples/ (PAID)
npm run vo-timing -- <slug>                   # timings of a human-recorded VO (silence detection)
npm run captions -- <slug>                    # caption files → out/<slug>/<style>/captions.srt (+ .vtt for the web) from the voice timing (free; upload with every platform file)
npm run render -- <slug> --platform all       # final → out/<slug>/<style>/<platform>.mp4 for all 5 platforms (YouTube 4K) + web (720p, poster, .vtt)
npm run render -- <slug>                      # master only → out/<slug>/<style>/master.mp4
```

## Hard rules
1. **Use only `src/style`.** No hex or rgba values, font names, or ad-hoc sizes inside `src/videos/**`. Use the style's tokens: catalog `K`, `KSURF`, `KTYPE`, `KFONT`, `KMOTION`; whiteboard `C`, `TINT`, `alpha()`, `TYPE`, `STROKE`, `FONT`; playful `P`, `PTINT`, `PCHAR`, `PTYPE`, `PFONT`, `PLINE`, `PMOTION`. A video uses one style only (`CatalogVideo`, `WhiteboardVideo` or `PlayfulVideo`), chosen when it is created: playful unless the user asks for another. If something is missing, add a token or component to `src/style` (and document it in `docs/components.md`). Never fork the style inside a video.
2. **Deterministic.** Everything is a pure function of `useCurrentFrame()`. No `Math.random()`, `Date.now()`, `useState`/`useEffect` animation, or per-frame accumulation. Use `rnd(i)` and `prog()`/`life()`.
3. **One world, one camera, calm pacing.** Each video is one world with an area per part of the story, and the camera (`createCamera`) moves between them. No crossfades and no slide-style sections. The camera holds during a beat and makes at most one gentle move (≥ 36 frames); the picture holds still ≥ 1 s after each beat's narration; elements enter one at a time, ≥ 15 frames apart; nothing floats or loops. Details: `docs/style-guide.md` §2. **Playful** instead runs scenes with hard cuts and lets characters blink and sweat (`docs/style-playful.md`, Exceptions); its other pacing rules are the same.
4. **Text.** One `<Say>` sentence on screen at a time, at most one `*highlighted*` word, sentence case with no full stop, nothing under 30 px, and no more than two levels of text per beat. **Playful:** a small scene title plus burned-in captions of the VO, whose `*highlights*` turn pink.
5. **Safe area.** Author against the **master** safe box only: portrait y 120–1640, x 60–960; landscape y 60–1020, x 96–1824, at the camera's zoom (`screen y = H/2 + (worldY − camY) × z`). Platform safe areas are applied automatically at render time (`platforms.json`). **Never edit scenes per platform.**
6. **Colour meaning is fixed.** Blue = data/added, green = function/success/fix, red = failure/verdict, ink2 = secondary or links. Playful has its own fixed table (green = set/yes, red = no, amber = maybe; `docs/style-playful.md`).
7. **`storyboard.md` is the single source** for beats, narration (`- VO:`, the text that gets spoken; ≤ 3 words/s, numbers written as words), on-screen sentences, drawings and camera. The scenes must match the approved storyboard. If building shows a beat won't work, propose a storyboard change; don't drift silently.
8. **Voice: dev first, final last.** Time the video against `vo-dev.timing.json` (macOS `say`). Run `voice:final` (costs money, also with `--sample`) only when the user says the cut is locked or asks for it. Never print or commit `OPENAI_API_KEY` or `ELEVENLABS_API_KEY`.
9. **No repeated spending.** One storyboard, one voice (`voice:final` once, cached), one scene set per video. Platform files come only from `npm run render -- <slug> --platform all`. Review the master sheet plus one strict platform (`instagram`), not every file. Never regenerate the voice or rebuild scenes for a platform. Details: `docs/platforms.md`.

## Workflow expectations
- After changes: `npm run typecheck`, then `npm run draft`, then `npm run sheet`, then **look at the sheet image** and fix framing, overlaps and empty frames before saying the video is done. Don't render every frame as PNGs to check; use the sheet.
- Only render the full MP4 (`npm run render`) when the draft passes review, or when the user asks.
- Changing a style's tokens (`src/style/whiteboard/theme.ts`, `src/style/catalog/tokens.ts`, `src/style/playful/tokens.ts`) or `src/style/base.ts` (all styles) affects every video in that style. Mention it, and re-check an existing video's sheet if the change is visual.
- A component that a second video could use goes in its style's folder (`src/style/<style>/`), exported from `src/style/index.ts`.
- Timing to the voice: once `npm run voice:dev` has run, the video's **length follows the voice automatically** (`calculateMetadata` in `src/timing.ts`; a `durationInFrames` on the `VideoDef` overrides it). In scenes, time from beats: `const {start: s} = useBeat(n, {start: sec(a), end: sec(b)})` and use frames relative to `s`; for the camera use `beatStart(timing, n, fallback)` (see `_template/`). A beat's `<Say>` lands at `s` or up to 6 frames before it. To anchor an element to a spoken word, use `useWordAt(n, 'word', fallback)`. The final voice is fitted to the dev frames, so nothing needs re-timing; check its table for `at max` / `starts +N f` warnings. Details: `docs/voice-over.md`.

## Layout
- `src/style/`: shared base values, camera, motion, voice timing and formats; one folder per style: `whiteboard/`, `catalog/`, `playful/`
- `src/videos/<slug>/storyboard.md`: brief + beats + approval status (the source of truth)
- `src/videos/<slug>/index.tsx`: `VideoDef` (id = slug), camera keys, world map comment, scene list
- `src/videos/<slug>/scenes/*.tsx`: one component per zone; returns `null` outside its frame range
- `src/videos/index.ts`: registry, automatic (every `src/videos/<slug>/index.tsx` is picked up; `_`-prefixed folders are skipped)
- `public/<slug>/`: `vo-dev.wav`, `vo.wav` (+ `.timing.json`) and assets; `out/<slug>/<style>/`: renders, one file per platform (`master.mp4`, `youtube.mp4`, …; git-ignored; folder from `scripts/lib/out.mjs`)
- `platforms.json`: orientations, platform safe boxes and scales (shared by `src/style/format.ts` and `scripts/render.mjs`)
- `tts.config.json`: voice settings; per-video overrides in `src/videos/<slug>/tts.json`; `.tts-cache/` is the clip cache

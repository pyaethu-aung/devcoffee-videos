# CLAUDE.md

This project makes whiteboard-style system-design videos in **Remotion**: **portrait** 9:16 (default; Shorts, Reels, TikTok, Threads) or **landscape** 16:9 (regular videos), 30 fps. Every video must look like it belongs to the same series, and is **made once, then rendered for every platform** (YouTube 4K, TikTok, Instagram, Facebook, Threads).

## Making a video
Use the **`make-video` skill** (`.claude/skills/make-video/SKILL.md`). It triggers on "Make a video about X" or `/make-video X`, and walks through storyboard → build → final with stops for the user's approval. The rules below apply whether or not the skill is used.

## Step 0, always: the storyboard gate
**Before writing scenes, rendering, or calling a TTS engine, the video's text storyboard must be approved by the user.**
1. Write or update `src/videos/<slug>/storyboard.md` (format: `docs/storyboard.md`).
2. Run `npm run storyboard -- <slug>` and show the user the printed storyboard, including its warnings and the OpenAI character count.
3. **Stop and wait.** Iterate on the file with the user until they explicitly approve it.
4. Run `npm run storyboard -- <slug> --approve` **only after the user says so in this conversation**. Never approve on your own, and never use `--force` unless the user asks for it.
5. If the storyboard changes after approval (yours or theirs), it needs approval again. Show the diff and ask.

## Read first
- `docs/style-guide.md`: the visual rules (structure, text, colour meaning, motion, safe area). **Follow them.**
- `docs/components.md`: the components and helpers in `src/style`.
- `docs/storyboard.md`: the storyboard format, checks, and approval gate.
- `docs/platforms.md`: orientations, platforms, resolutions (4K for YouTube), safe areas, uploading.
- `docs/workflow.md`: the steps for a new video.
- `docs/voice-over.md`: dev voice (macOS `say`), final voice (OpenAI TTS), timing fit, settings.
- `src/videos/_template/`: the starter every video is copied from (beat-relative timing, canvas-relative layout).

## Commands
```bash
npm run new -- <slug> "Title" --seconds 45   # scaffold + register a video (creates storyboard.md)
npm run storyboard -- <slug>                  # print the text storyboard + checks (show this to the user)
npm run storyboard -- <slug> --approve        # ONLY when the user approves
npm run dev                                   # Remotion Studio
npm run typecheck
npm run draft -- <slug>                       # half-res render → out/<slug>-draft.mp4
npm run sheet -- <slug> [--times 1,5.5,9]     # contact sheet → out/<slug>-draft-sheet.png (then READ the image)
npm run voice:dev -- <slug>                   # macOS say → public/<slug>/vo-dev.wav + exact beat frames (free)
npm run voice:final -- <slug>                 # OpenAI TTS → public/<slug>/vo.wav, fitted to dev timing (PAID)
npm run vo-timing -- <slug>                   # timings of a human-recorded VO (silence detection)
npm run render -- <slug> --platform all       # final → out/<slug>-<platform>.mp4 for all 5 platforms (YouTube 4K)
npm run render -- <slug>                      # master only → out/<slug>.mp4
```

## Hard rules
1. **Use only `src/style`.** No hex or rgba values, font names, or ad-hoc sizes inside `src/videos/**`. Use `C`, `TINT`, `alpha()`, `TYPE`, `STROKE` and `FONT`. If something is missing, add a token or component to `src/style` (and document it in `docs/components.md`). Never fork the style inside a video.
2. **Deterministic.** Everything is a pure function of `useCurrentFrame()`. No `Math.random()`, `Date.now()`, `useState`/`useEffect` animation, or per-frame accumulation. Use `rnd(i)` and `prog()`/`life()`.
3. **One world, one camera.** Each video is one tall board with zones stacked vertically, and the camera (`createCamera`) moves between them, whipping between zones with a link arrow. No crossfades between scenes and no slide-style sections.
4. **Text.** One `<Say>` sentence on screen at a time, at most one `*highlighted*` word, sentence case with no full stop, nothing under 30 px, and no more than two levels of text per beat.
5. **Safe area.** Author against the **master** safe box only: portrait y 120–1640, x 60–960; landscape y 60–1020, x 96–1824, at the camera's zoom (`screen y = H/2 + (worldY − camY) × z`). Platform safe areas are applied automatically at render time (`platforms.json`). **Never edit scenes per platform.**
6. **Colour meaning is fixed.** Blue = data/added, green = function/success/fix, red = failure/verdict, ink2 = secondary or links.
7. **`storyboard.md` is the single source** for beats, narration (`- VO:`, the text that gets spoken; ≤ 2.7 words/s, numbers written as words), on-screen sentences, drawings and camera. The scenes must match the approved storyboard. If building shows a beat won't work, propose a storyboard change; don't drift silently.
8. **Voice: dev first, final last.** Time the video against `vo-dev.timing.json` (macOS `say`). Run `voice:final` (OpenAI, costs money) only when the user says the cut is locked or asks for it. Never print or commit `OPENAI_API_KEY`.
9. **No repeated spending.** One storyboard, one voice (`voice:final` once, cached), one scene set per video. Platform files come only from `npm run render -- <slug> --platform all`. Review the master sheet plus one strict platform (`instagram`), not every file. Never regenerate the voice or rebuild scenes for a platform. Details: `docs/platforms.md`.

## Workflow expectations
- After changes: `npm run typecheck`, then `npm run draft`, then `npm run sheet`, then **look at the sheet image** and fix framing, overlaps and empty frames before saying the video is done. Don't render every frame as PNGs to check; use the sheet.
- Only render the full MP4 (`npm run render`) when the draft passes review, or when the user asks.
- Changing `src/style/theme.ts` affects every video. Mention it, and re-check an existing video's sheet if the change is visual.
- A component that a second video could use goes in `src/style/components/`, exported from `src/style/index.ts`.
- Timing to the voice: once `npm run voice:dev` has run, the video's **length follows the voice automatically** (`calculateMetadata` in `src/timing.ts`; a `durationInFrames` on the `VideoDef` overrides it). In scenes, time from beats: `const {start: s} = useBeat(n, {start: sec(a), end: sec(b)})` and use frames relative to `s`; for the camera use `beatStart(timing, n, fallback)` (see `_template/`). A beat's `<Say>` lands at `s` or up to 6 frames before it. The final voice is fitted to the dev frames, so nothing needs re-timing; check its table for `at max` / `starts +N f` warnings. Details: `docs/voice-over.md`.

## Layout
- `src/style/`: theme tokens, motion, sketch, camera, components (shared)
- `src/videos/<slug>/storyboard.md`: brief + beats + approval status (the source of truth)
- `src/videos/<slug>/index.tsx`: `VideoDef` (id = slug), camera keys, world map comment, scene list
- `src/videos/<slug>/scenes/*.tsx`: one component per zone; returns `null` outside its frame range
- `src/videos/index.ts`: registry, automatic (every `src/videos/<slug>/index.tsx` is picked up; `_`-prefixed folders are skipped)
- `public/<slug>/`: `vo-dev.wav`, `vo.wav` (+ `.timing.json`) and assets; `out/`: renders (git-ignored)
- `platforms.json`: orientations, platform safe boxes and scales (shared by `src/style/format.ts` and `scripts/render.mjs`)
- `tts.config.json`: voice settings; per-video overrides in `src/videos/<slug>/tts.json`; `.tts-cache/` is the clip cache

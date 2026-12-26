---
name: make-video
description: Make a system-design YouTube Short (playful, catalog or whiteboard style) in this Remotion project, from a topic to a finished MP4. Use when the user asks to make, create or produce a video or Short about a topic (e.g. "Make a video about consistent hashing", "/make-video rate limiting"), or to continue, re-time or finish one that's in progress. Storyboard first, with the user's approval before any build, render or paid voice.
argument-hint: <topic or slug> [--landscape] [--seconds N] [--style catalog|whiteboard]
---

# Make a video

Topic or video from the user: **$ARGUMENTS**

You produce one video in one of the house styles: **playful** (default: characters, hard cuts, burned-in captions), **catalog** (only if the user asks for it, or for a clean product-page look) or **whiteboard** (only if the user asks for hand-drawn). Don't ask which style; use playful unless the user names another. The work runs in three phases with **hard stops**: the user must reply before you continue past each one. Read these before starting: `CLAUDE.md` (hard rules), `docs/style-guide.md` (shared rules, **pacing**), the style's guide (`docs/style-catalog.md`, `docs/style-whiteboard.md` or `docs/style-playful.md`, which also lists the shared rules playful breaks), `docs/components.md`, `docs/storyboard.md`. Use the style's starter (`src/videos/_template/`, `_template-whiteboard/` or `_template-playful/`) as the structural starting point.

## Phase 0: where are we?

- Turn the topic into a slug (`consistent-hashing`). If `src/videos/<slug>/` already exists, **resume** instead of starting over. Run `npm run storyboard -- <slug>` and check `public/<slug>/` for `vo-dev.wav` and `vo.wav` to see which phase it's in. Tell the user in one line, then continue from that phase.
- **Orientation:** portrait 9:16 by default (Shorts/Reels/TikTok/Threads). Use landscape 16:9 (`--landscape`) only if the user asks for a regular, horizontal or long-form video. If it's unclear, ask in the same question as anything else.
- If the topic is vague ("caching"), ask one question to narrow it (which angle, e.g. cache-aside vs write-through, eviction, stampede) before writing anything.

## Phase 1: storyboard (cheap; no code, no renders)

1. `npm run new -- <slug> "<Title>"` (add `--landscape` for 16:9, `--style catalog` for catalog, `--style whiteboard` for hand-drawn). Add `--seconds N` only if the user asked for a length; the default is 45.
2. Write the content of `src/videos/<slug>/storyboard.md` (format: `docs/storyboard.md`):
   - **Brief:** topic, audience, a one-sentence key takeaway, length target, the one diagram that carries the story, **facts to verify with sources**, and the world map (zones about 1900 px tall stacked down the board).
   - **Beats** follow the outline in `docs/workflow.md`: hook → mechanism → (happy path) → the catch → tradeoff → real world plus a close that echoes the hook. Usually 5–7 beats.
   - Each beat has **VO** (spoken, ≤ 3 words/s, numbers as words; beat length ≈ narration + 1 s hold + 1.5 s glide if the camera moves), **Screen** (≤ 7 words, at most one `*highlight*`, one sentence on screen at a time), **Draw** (what appears, in order, buildable from `src/style` components; name any new component the beat would need), **Camera** and **Zone**.
   - Keep one diagram that changes across beats (e.g. one array whose cells fill and clear). Don't plan a new picture per beat.
   - **Calm pacing:** each beat's Camera line is "hold" or ONE move; Draw lists elements in the order the VO names them, never more than about five on screen.
3. Check facts. For numbers, formulas and "X uses Y" claims, verify them (search if you're unsure) and note the source in the brief. Don't invent usage claims.
4. Run `npm run storyboard -- <slug>`, fix every error and as many warnings as reasonable, then run it again.
5. **Show the user the printed storyboard** (paste the output), plus 2–3 lines on the main creative choices and any open questions. Ask them to approve or request changes.
6. **STOP.** Revise until the user explicitly approves. Then, and only then, run `npm run storyboard -- <slug> --approve`. Never approve on your own and never use `--force` unless asked.

## Phase 2: build against the dev voice (after approval)

1. `npm run voice:dev -- <slug>` (free macOS `say`). Note each beat's `startFrame`. From now on the video's length follows the voice automatically.
2. Plan the zones and layout constants against the **master** safe box: portrait y 120–1640, x 60–960; landscape y 60–1020, x 96–1824, with `screen y = H/2 + (worldY − camY) × z`. Platform overlays are handled automatically at render time; never adapt scenes per platform.
3. Write the scenes in `src/videos/<slug>/scenes/` (one per zone or group of zones) and the camera in `index.tsx`:
   - **Time everything from beats:** `const {start: s} = useBeat(n, {start: sec(a), end: sec(b)})` in scenes, and `beatStart(timing, n, fallback)` for camera keys (see `_template/`). Use frames relative to `s`, never absolute ones. A beat's `<Say>` lands at `s` or up to 6 frames before it.
   - Use only `src/style` tokens and components. If a component another video could reuse is missing, add it to its style's folder (`src/style/<style>/`), export it, and document it in `docs/components.md`.
   - Derive changing state from an event list (pattern in `docs/style-guide.md` §1). Everything must be deterministic.
   - Follow the pacing rules: the camera holds during a beat and glides once to the next area (`KMOTION.camMove`); elements enter one at a time (≥ `KMOTION.gap` apart); start the next headline about 20 frames before the camera lands so no frame is empty. (Whiteboard: draw a link arrow during the move.)
4. `npm run typecheck`.
5. `npm run draft -- <slug>`, then `npm run sheet -- <slug>`, then **Read the sheet image** and fix:
   - text cut off by the frame edge, or overlapping other elements
   - readable content outside the safe area
   - empty frames or large empty areas
   - two sentences on screen at once
   - blur during slow camera moves, or more than one thing moving at once (too busy)
   - visuals out of step with the beats

   Use `--times` for specific moments. Repeat until the sheet is clean (usually 1–3 rounds). Don't render frames one by one to check.
6. If building shows that a beat won't work as planned, **propose a storyboard edit**. After an edit it needs re-approval (show the diff), then `voice:dev` again.
7. Show the user the sheet path and a short summary of the draft, then ask: "Lock the cut and make the final voice (paid: N characters)?" **STOP.**

## Phase 3: final (only when the user says the cut is locked)

1. `npm run voice:final -- <slug>`. It needs the key of the engine in `tts.config.json` (`OPENAI_API_KEY` or `ELEVENLABS_API_KEY`) in `.env`; if that's missing, tell the user how to add it (`cp .env.example .env`). Check the table for `at max` or `starts +N f` warnings, and fix by shortening a line (needs storyboard re-approval) or widening the beat.
2. `npm run render -- <slug> --platform all`, which writes `out/<slug>/<style>/<platform>.mp4` for YouTube (4K), TikTok, Instagram, Facebook and Threads, all with the same voice, plus `web.mp4` (720p, shrunk from the YouTube render) with a poster `web.jpg` and `captions.vtt` for a blog. Meta platforms share one render.
3. `npm run captions -- <slug>`, which writes `out/<slug>/<style>/captions.srt` and `.vtt` from the final voice's timing (free). Skim the printed cues for awkward line breaks.
4. Run `npm run sheet -- <slug> --platform instagram` (the strictest safe area) for a last check, and `ffprobe` the YouTube file (4K, 30 fps, H.264 plus AAC). Don't review all five files; the fit is automatic.
5. Update `src/videos/<slug>/README.md` (status line) and the videos table in the root `README.md`.
6. Hand over:
   - the output files (platform, resolution, size) and the caption file
   - a suggested YouTube title and description, including "Narration: AI-generated voice" (required by OpenAI's usage policies)
   - the sources from the brief
   - anything you'd still improve

## Cost discipline

- Phase 1 costs a few tokens and no renders. Do as much thinking as possible there.
- Phase 2: `voice:dev` is free; `draft` takes about 40 s. Only render a full-resolution video in Phase 3.
- Phase 3: `voice:final` costs money per character, and the cache means unchanged beats are free. Run it once, after the user locks the cut.
- Platforms never cost extra voice credits or Claude tokens: one `render --platform all`, one review of the strictest file. Never rebuild scenes or regenerate the voice for a platform.

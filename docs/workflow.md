# Making a new video

The quickest way is to ask Claude Code: **"Make a video about consistent hashing"** (or `/make-video consistent hashing`). The `make-video` skill runs the steps below, stopping for your approval after the storyboard and before the paid final voice.

These are the steps from a topic to a finished MP4. The starter (`src/videos/_template/`) shows the structure every video follows.

## 1. Scaffold

```bash
npm run new -- consistent-hashing "Consistent hashing" --seconds 45
```

Add `--landscape` for a 16:9 regular video (the default is portrait 9:16), `--style whiteboard` for the hand-drawn style and `--style playful` for the playful style (the default is catalog). `--seconds` is optional (default 45). It only sets the length target and the length used before a voice exists. After that, the length follows the voice.

This creates `src/videos/consistent-hashing/` from the starter template (including a `storyboard.md` to fill in) and creates `public/consistent-hashing/` for its audio. The slug becomes the composition id and the name of the output file.

## 2. Storyboard, then approval (before any building or generation)

Write **`storyboard.md`**: a brief, then one block per beat with the narration (`VO`), the on-screen sentence (`Screen`), what is drawn (`Draw`), the `Camera` move and the `Zone`. The format and review checklist are in **[storyboard.md](storyboard.md)**.

A system-design Short follows this outline:

| Beat | Typical length | Job |
|---|---|---|
| Hook | 3–5 s | A concrete pain: a request, a number, a failing box |
| Mechanism | 8–12 s | How the idea works, built up one element at a time |
| Happy path | 5–8 s | It works, and here's the win |
| The catch | 6–10 s | The failure mode or edge case (false positive, hot spot, split brain…) |
| Tradeoff | 6–10 s | What you trade for what, ideally as a dial, seesaw or number pair |
| Real world | 3–5 s | Where it's used, plus a closing line that echoes the hook |

Narration: at most about 3 words per second of beat, with the picture holding 1 s after each line, so viewers have time to look at each change. Write numbers out as words, and spell names the way they're pronounced. Plan the **world map** (areas of about one screen each) in the brief, and keep to the pacing rules in `style-guide.md` §2: the camera holds during a beat and makes at most one move.

```bash
npm run storyboard -- <slug>             # print the text storyboard + checks; iterate on the file
npm run voice:dev -- <slug>              # optional: hear it (free)
npm run storyboard -- <slug> --approve   # lock it in
```

**Nothing past this point runs until the storyboard is approved.** `draft`, `render` and `voice:final` refuse to run, and any edit after approval needs re-approval.

## 3. Build

- Make one scene component per zone (or per group of zones), under `scenes/`. Each one returns `null` outside its frame range, plus a few frames of margin.
- Lay a scene out like this: `<Layer>` with the SVG drawing, then the HTML text (`Say`, `Note`, `Stamp`, `Chip`).
- Keep constants for the layout at the top of the scene (`ROW_Y`, `SLOT_Y`, `cx(i)`…), so a later re-time or re-layout only touches numbers.
- Write state that changes over time as an **event list** and derive it from the frame number (pattern in `style-guide.md` §1).
- Add camera keys in `index.tsx`: hold on each area while its beat plays, then ONE gentle move to the next area as the beat ends (catalog: `KMOTION.camMove`). No small looks or idle zooms; see the pacing rules in `style-guide.md` §2.
- Use only `src/style` tokens and components. If something is missing, add it to the style (see `components.md`, "Promoting a component").

Preview while you build:

```bash
npm run dev     # Remotion Studio → videos/<slug>; scrub with the timeline
```

## 4. Verify (look at frames, not just "it compiles")

```bash
npm run typecheck
npm run draft -- <slug>          # half resolution, about 40 s
npm run sheet -- <slug>          # out/<slug>/<style>/draft-sheet.png: 24 frames on one image
npm run sheet -- <slug> --times 5.2,11,16.3   # or specific moments
```

Check the sheet for:
- [ ] text cut off by the frame edge, or overlapping other elements
- [ ] anything that must be read sitting below y 1640 or right of x 960 on screen (where the Shorts UI is)
- [ ] large empty areas (reframe the camera or move elements closer together)
- [ ] two sentences visible at once
- [ ] a frame that is just empty board (start the next headline before the camera lands; whiteboard: add a link arrow)
- [ ] more than one thing moving at once, or the camera moving during a beat (too busy)
- [ ] text blurred by a slow camera move that should be crisp

## 5. Voice-over and timing

The narration comes from the `VO` lines of `storyboard.md` in two stages. Full details are in [voice-over.md](voice-over.md).

1. **Dev voice, while iterating:** `npm run voice:dev -- <slug>` (macOS `say`, free). It writes `public/<slug>/vo-dev.wav` and prints the **exact start frame of each beat**.
2. The video's **length now follows the voice automatically**. Time the scenes from the beats: `useBeat(n, fallback)` in scenes and `beatStart(timing, n, fallback)` for camera keys, with frames relative to the beat's start, and text landing on it or up to 6 frames before it. See `src/videos/_template/`. When the voice changes, the scenes move with it.
3. Iterate on the visuals with `draft` and `sheet`; drafts play the dev voice. If the narration needs to change, edit `storyboard.md`, re-approve it, and re-run `voice:dev`.
4. **Final voice, once the cut is locked:** `npm run voice:final -- <slug>` (OpenAI TTS). Each clip is **fitted into the dev timing**, so the video stays in sync. Check the printed table for `at max` or `starts +N f` warnings.

A recorded human voice also works: save it as `public/<slug>/vo.wav` and re-time with `npm run vo-timing -- <slug>`.

## 6. Final render

```bash
npm run render -- <slug> --platform all   # one file per platform: out/<slug>/<style>/<platform>.mp4 (YouTube in 4K) + web file for a blog
npm run render -- <slug>                  # master only: out/<slug>/<style>/master.mp4
npm run render -- <slug> --silent         # ignore the voice-over
npm run captions -- <slug>                # caption files: out/<slug>/<style>/captions.srt + .vtt (free, from the voice timing)
```

Check the master and one strict platform: `npm run sheet -- <slug> --platform instagram`. The fit is automatic, so nothing else needs reviewing. Platforms, resolutions and upload notes are in [platforms.md](platforms.md).

Put "Narration: AI-generated voice" in the YouTube description (see [voice-over.md](voice-over.md#final-voice-openai-tts)).

Every file is 30 fps, H.264 + AAC at CRF 16: YouTube at 4K, the others at 1080p.

# Style: "Whiteboard"

The hand-drawn marker style, chosen with `npm run new -- <slug> --style whiteboard`. The default style is [catalog](style-catalog.md). The rules shared by every style (structure, text, colour meaning, **pacing**, safe area) are in [style-guide.md](style-guide.md); this page covers what is specific to whiteboard. Its values live in `src/style/whiteboard/theme.ts` (shared ones in `src/style/base.ts`). If a rule here and the code ever disagree, fix whichever is wrong in the same change.

## 1. The idea in one line

> An engineer explains one system-design idea on a whiteboard while the camera follows the marker.

The look is dry-erase marker on an off-white board. Lines wobble slightly, as if drawn by hand. There is one diagram per beat, and it changes in place.

## 2. Format

| | |
|---|---|
| Canvas | **portrait** 1080 × 1920 (9:16, default; Shorts/Reels/TikTok/Threads) or **landscape** 1920 × 1080 (16:9, regular videos); 30 fps, H.264 yuv420p |
| Output | rendered per platform from one master: YouTube at 4K, others at 1080p (see [platforms.md](platforms.md)) |
| Length | 30–60 s. The default is about 45 s, with the voice-over setting the final length |
| Audio | A voice-over the user records later; silent until then. No music by default |
| Captions | None unless asked for. The on-screen sentence carries the meaning |

## 3. Structure: one board, one camera

- **A video is one tall "world"** (1080 px wide, usually 4000–8000 px tall). Each part of the story gets a **zone** stacked down the board, about one screen (≈1900 px) tall.
- **The camera moves between zones; nothing fades between scenes.** Within a zone it **holds still** (see the pacing rules in [style-guide.md](style-guide.md) §2); a single punch-in (z ≈ 1.5) is allowed only where the storyboard calls for that moment. Between zones it moves down in at least 36 frames, and directional motion blur appears on its own.
- **Draw a link arrow** (`C.ink2`, `STROKE.bold`) from the bottom of one zone to the top of the next as the camera whips, so the viewer never sees an empty board.
- **One diagram per zone that changes over time.** Items are added, bits flip, things get erased. Derive state from an event list; don't swap in a new picture:

```tsx
// state over time = an event list, derived from the frame (never stored)
const EVENTS = [{cell: 2, f: 325, to: 1}, {cell: 5, f: 331, to: 1}, {cell: 2, f: 959, to: 0}];
const cellState = (i: number, f: number) => {
  const last = EVENTS.filter((e) => e.cell === i && e.f <= f).at(-1);
  if (!last) return {fill: 0};
  const p = prog(f, last.f, 8);
  return {fill: last.to ? p : 1 - p}; // animates the change, then holds
};
```
- **Elements build up.** Each new phrase of the voice-over adds one element. A zone ends with 3–5 related elements on screen, not one icon and one sentence.

## 4. Text

| Role | Component | Font | Size token |
|---|---|---|---|
| The sentence of the beat | `<Say>` | Kalam 700 | `TYPE.sentence` (84) |
| Closing line or one-word punch | `<Say size={TYPE.hero}>` | Kalam 700 | `TYPE.hero` (116) |
| Annotation, aside, result | `<Note>` | Caveat 700 | `TYPE.note` (52) / `TYPE.noteSmall` (44) |
| Verdict | `<Stamp>` | Kalam 700, boxed | `TYPE.stamp` (64) |
| Data: ids, keys, bits, code | `<Chip>`, `<Cell>`, SVG text | JetBrains Mono | `TYPE.chip` (56) / `TYPE.mono` (44) |
| Index labels, units | SVG text | JetBrains Mono 500 | `TYPE.label` (30), **the minimum** |

Rules:
- **One sentence on screen at a time.** It sits in the zone's top slot, and the next one starts only after the previous one leaves (`out` of the first is less than or equal to `at` of the next).
- **At most two levels of text per beat:** one sentence plus labels and notes. No eyebrow, title and body stacks.
- **Sentence case, and no full stop** on short claims. Use `?` only for real questions. `…` and `→` are fine.
- **Highlight one key word** per sentence with `*asterisks*` (yellow marker). Skip it if nothing deserves it, and never highlight two words.
- **Nothing smaller than 30 px.** People watch this on a phone.

## 5. Colour

| Token | Meaning | Use for |
|---|---|---|
| `C.ink` | default | lines, sentences, outlines |
| `C.ink2` | secondary | index labels, link arrows, quiet notes |
| `C.blue` | data, "in the set", writes | items being added, set bits, requests |
| `C.green` | functions, success, the fix | hash functions or services, ticks, solutions |
| `C.red` | failure, warning, verdict | stamps, rings around the culprit, ✗ marks |
| `C.hl` | emphasis | the `*highlighted*` word only |

- Never write hex or rgba values in a video. Use `C`, `TINT` or `alpha(C.x, a)`. If you need a new shade, add it to `TINT` in `whiteboard/theme.ts`.
- Colours mean the same thing in every video. Red always means "bad", so a regular box should never be red.

## 6. Motion language

- **Lines boil:** every sketch path re-wobbles every `SKETCH.boilEvery` (4) frames. Put `boil(f)` in each path's seed.
- **Things draw themselves.** Strokes, arrows and rings animate with `<Stroke p>`, `<Arrow>` and `<Ring>`.
- **Words land one by one** with a vertical blur (`<Say>`). Notes write on from left to right (`<Note>`/`<WriteOn>`).
- **Objects pop or drop in** with an overshoot (`backE`). Chips drop from above and fly out upward.
- **Verdicts slam:** `<Stamp>` scales from 1.9× down to 1×, and on the most important stamp of the video you can add a camera shake (`createCamera(keys, [{at, dur: 14, amp: 14}])`).
- **Live elements** such as counters, request dots and shaking databases must be functions of the frame number.
- **Exits are quicker than entrances** (about 8 frames out against about 12 in).

## 7. Layout and safe area

- Plan in **screen space** at the camera's zoom. A world point appears on screen at `screen = 960 + (worldY − camY) × z` (and `540 + (worldX − camX) × z` horizontally).
- **Author against the master safe box** of the orientation: portrait y 120–1640, x 60–960 (`SAFE`); landscape y 60–1020, x 96–1824. Each platform's own overlays (TikTok and Meta cover more) are handled automatically at render time by fitting into that platform's box (`platforms.json`). Never adjust scenes for one platform.
- In landscape, use wider sentences (`<Say w={…}>` up to about 1500) and lay zones out horizontally where it helps. The world is still a board the camera travels across.
- Each zone has a **top slot** for the sentence (about 200–300 px from the top of the screen), the diagram in the middle, and notes or stamps below it.
- Avoid a lot of empty board: frame the camera so the content fills about 60–80 % of the screen height.

## 8. Board surface

`<Board>` draws a soft gradient, a dot grid, erased-marker smudges and faint **ghost words**. Give each video its own ghost words (`ghosts={[...]}` on `<WhiteboardVideo>`) and, optionally, a `boardSeed` so its smudges sit in different places. Film grain and a vignette are added in screen space.

## 9. Don'ts

- No `Math.random()`, `Date.now()` or per-frame accumulation. Use `rnd(i)` and `prog()`.
- No fade-to-white or crossfade "slides" between zones.
- No bullet lists or three-tile feature rows. Show each point as a change to the diagram.
- No stock photos and no emoji. Everything is drawn.
- No new fonts or colours inside a video. Change the style in `whiteboard/theme.ts` instead.

## 10. Changing the style

Edit `src/style/whiteboard/theme.ts`. Every video picks it up on its next render. If a change alters how videos read (palette meaning, fonts, type scale), update this guide too. Re-render older videos only if you want them to match.

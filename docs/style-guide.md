# Style guide: rules for every video

This project has three styles. Every video uses exactly one, chosen when it is created (catalog unless the user asks for another), and all videos share the rules on this page. **Playful** breaks a few of them on purpose; its exceptions are listed in [style-playful.md](style-playful.md#exceptions-to-the-shared-rules).

| Style | Looks like | Choose with | Guide |
|---|---|---|---|
| **catalog** (default) | clean white grid paper, heavy display headlines, crisp cards with soft shadows, tiles that fill with colour | `npm run new -- <slug>` | [style-catalog.md](style-catalog.md) |
| **whiteboard** | dry-erase marker on an off-white board, hand-drawn wobbling lines | `npm run new -- <slug> --style whiteboard` | [style-whiteboard.md](style-whiteboard.md) |
| **playful** | cream dot paper, chunky outlined cards, candy colours, characters, hard cuts between scenes, burned-in captions | `npm run new -- <slug> --style playful` | [style-playful.md](style-playful.md) |

## 1. Structure: one world, one camera
- A video is one continuous **world**. Each part of the story gets an **area** about one screen in size.
- **Nothing fades between scenes.** The camera moves from one area to the next; it never cuts to a fresh slide.
- **One diagram per area that changes in place.** Items are added, cells fill, things get erased. Derive state from an event list; never store it or swap in a new picture:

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

## 2. Pacing: calm, one thing at a time
Viewers must be able to follow every change. Too much movement at once confuses them, so:

- **The camera holds still while a beat plays.** It makes **at most one move per beat**, usually the glide to the next area as the beat ends. No idle drifting, breathing zooms, punch-ins or shakes unless the storyboard asks for one specific moment.
- **Camera moves are gentle:** at least 36 frames (catalog `KMOTION.camMove` = 45), with light motion blur.
- **One element enters at a time**, at least half a second apart (`KMOTION.gap` = 15 frames), each when the narration names it. Never more than about five elements on screen.
- **Nothing moves while the viewer is reading,** apart from the element that is entering. Content never floats or bobs on a loop.
- **Hold the finished picture** at least 1 s after the beat's narration ends, before the camera moves or the next beat starts (checked by `voice:dev` / `voice:final`: "Hold check"). Finish the beat's animations by the time the line ends. Prefer letting the camera glide away from a finished area over clearing the screen first.
- **Narration has room to breathe:** at most 3 words per second of beat (checked by `npm run storyboard`). Size each beat as narration + 1 s hold + the glide (about 1.5 s) when the beat ends with a camera move.

## 3. Text
- **One sentence on screen at a time,** in the area's top slot. The next starts only after the previous one leaves or scrolls away.
- **At most two levels of text per beat:** one sentence plus labels and notes. No eyebrow, title and body stacks.
- **Sentence case, no full stop** on short claims. `?` only for real questions.
- **Highlight one key word** per sentence with `*asterisks*`, or none. Never two.
- **Nothing smaller than 30 px.** People watch this on a phone.

## 4. Colour meaning (fixed within each style)
| Meaning | catalog | whiteboard |
|---|---|---|
| default text and outlines | `K.ink` | `C.ink` |
| secondary: labels, indices, links | `K.mute` | `C.ink2` |
| data, "in the set", added, requests | `K.blue` | `C.blue` |
| failure, warning, verdict | `K.red` | `C.red` |
| success, the fix (catalog: sparingly) | `K.green` | `C.green` |
| the one highlighted word | `K.yellow` | `C.hl` |

Playful has its own table in [style-playful.md](style-playful.md#colour-meaning): green marks a set slot or a yes, red a no, amber a maybe.

Never write hex or rgba values in a video. If you need a new shade, add a token to the style.

## 5. Layout and safe area
- Plan in **screen space** at the camera's zoom: `screen y = H/2 + (worldY − camY) × z`, `screen x = W/2 + (worldX − camX) × z`.
- **Author against the master safe box** of the orientation: portrait y 120–1640, x 60–960; landscape y 60–1020, x 96–1824. Each platform's own overlays are handled at render time (`platforms.json`). Never adjust scenes for one platform.
- Lay out relative to the canvas (`cx`, `zone`), so a layout works in both orientations; in landscape, put things side by side.
- Fill about 60–80 % of the screen height with content; avoid large empty areas.

## 6. Don'ts
- No `Math.random()`, `Date.now()` or per-frame accumulation. Use `rnd(i)` and `prog()`.
- No crossfade "slides", bullet lists or three-tile feature rows. Show each point as a change to the diagram.
- No stock photos and no emoji. Everything is drawn.
- No new fonts or colours inside a video. Change the style instead, and mention that it affects every video using it.

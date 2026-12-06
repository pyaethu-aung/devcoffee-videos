# Components and helpers

Everything here is exported from `src/style`. There are two families: **catalog** (the default; see [the catalog section](#catalog-style-default)) and **whiteboard** (the rest of this page). A video uses one family's shell and objects; the camera, timing and motion helpers are shared. Inside a video, import it like this:

```ts
import {Say, Note, Box, Arrow, C, TYPE, prog, life} from '../../../style'; // from src/videos/<slug>/scenes/
```

The conventions below apply to every component.

- **Coordinates are world pixels.** x runs 0–1080 and y runs down the tall board. The camera decides what is on screen.
- **`at` / `out` are frame numbers** (30 fps; `sec(2.5)` gives 75). `at` is when the element starts appearing and `out` is when it starts leaving. Leave `out` off to keep the element until the end.
- **SVG vs HTML.** SVG components must go inside a `<Layer>`. HTML components go directly in the scene fragment. Each entry below is tagged.
- **`seed`** must be unique per element. It keeps the hand-drawn wobble stable and different from one element to the next.

## Shell

### `<WhiteboardVideo {...props} camera worldHeight ghosts? boardSeed?>`
This wraps every video: board, camera, motion blur, the **platform safe-area fit**, grain and the voice-over. Spread the video's props into it (`voiceover`, `timing`, `platform`). Each video's `index.tsx` renders exactly one of these. Its canvas size comes from the composition (portrait 1080×1920 or landscape 1920×1080). Read it in components with `useVideoConfig()`, never with hard-coded 1080/1920.

### `<Layer height>`, SVG container
A transparent SVG the size of the whole world. Put SVG components inside it. Use one layer per scene, or several if you need to control what draws on top.

### `createCamera(keys, shakes?)`
- `keys`: `{f, x, y, z}[]`. At frame `f`, the screen centre shows world point `(x, y)` at zoom `z`. The camera eases between keys, and two identical keys make a hold.
- `shakes`: `{at, dur, amp}[]` for impacts.
- Returns `{at(f), transform(f), blur(f)}`. Only `WhiteboardVideo` needs the last two.

### Voice timing: `useBeat(n, fallback)`, `useVoiceTiming()`
`useBeat(3, {start: sec(15), end: sec(22)})` returns `{start, end, fromVoice}` in frames for storyboard beat 3 of the current voice (from `npm run voice:dev`/`voice:final`). Until a voice exists it returns the fallback. Time a scene relative to it, e.g. `<Say at={s} …/>` or `<Arrow at={s + 20} …/>`, so it moves when the voice changes. `useVoiceTiming()` returns the whole timing file, or `null`. Both work inside `<CatalogVideo {...props}>` and `<WhiteboardVideo {...props}>`. Camera keys are built outside scenes, so compute them from `props.timing` (see `beatStart` in `src/videos/_template/index.tsx`).

## Text (HTML)

| Component | Props | Notes |
|---|---|---|
| `Say` | `text, at, out?, y, x=540, w=940, size=TYPE.sentence, align, color, rotate` | The beat's sentence. `y` is the **top** of the block. Put `*one*` word in asterisks to highlight it |
| `Note` | `text, at, out?, x, y, size=TYPE.note, color=C.ink2, rotate=-2, anchor='center'` | Handwritten annotation that writes on. `(x, y)` is its centre |
| `WriteOn` | `at, out?, x, y, dur=14, rotate, anchor, style, children` | Write-on reveal for any content (formulas, `<sup>`, mixed fonts) |
| `Counter` | `to, at, dur, from=0, out?, y, x, size, color=C.red, format` | Counting number with tabular digits (no jitter) |
| `Stamp` | `text, at, out?, x, y, color=C.red, size=TYPE.stamp, rotate=-7` | Slammed verdict, centred on `(x, y)` |
| `Chip` | `label, at, out?, y, x=540, w=360, h=104, color, font=mono` | Item, key or request card. Drops in from above, flies out upward |

## Drawing (SVG, inside `<Layer>`)

| Component | Props | Notes |
|---|---|---|
| `Stroke` | `d, p, color, w, opacity, fill` | Any path, drawn `p` = 0..1. The basic building block |
| `Arrow` | `x1,y1,x2,y2, at, out?, dur=14, seed, bend=0, color, w` | Curved arrow. `bend` pushes the middle sideways in px |
| `Box` | `x,y,w,h, at, out?, seed, label?, color, fill?, size, font, pulse=0..1` | Service, function, cache or queue. `(x, y)` is its top-left corner |
| `Cell` | `x,y,size, drawAt, valueAt, seed, value, fill=0..1, pop=0..1, active` | One slot of an array, table or ring buffer |
| `Database` | `cx, top, w, h, at, out?, seed, shake=0, label?` | Cylinder. `top` is the centre of its top ellipse. `shake` in px shows stress |
| `Check` | `x, y, at, out?, seed, size=34` | Green tick |
| `Ring` | `cx, cy, rx, ry, at, out?, seed, color=C.red` | Marker circle around the culprit |
| `CrossGlyph` | `size=20, color, w` | Static ✗. Wrap it in `<g transform>` to animate it |

## Path generators (`sketch.ts`)

`roughLine`, `roughRect`, `roughEllipse` and `roughArrow` return SVG path strings that wobble deterministically. Always include `boil(f)` in the seed (`'box' + boil(f)`) so the line "boils" like hand animation.

## Timing helpers (`motion.ts`)

| Helper | Returns |
|---|---|
| `prog(f, at, dur, ease=outE)` | 0→1 over `dur` frames |
| `life(f, at, out, inDur=8, outDur=8)` | Fade-in/fade-out envelope, 0..1 |
| `pulse(f, at, up=2, down=10)` | A short 0→1→0 blip |
| `lerp(a, b, t)` | Linear mix |
| `rnd(i, salt)` | Deterministic 0..1 (use instead of `Math.random`) |
| `outE, inE, inOutE, backE, quadIn, linear` | Easing curves |
| `sec(s)` | Seconds → frames |

## Tokens (`theme.ts`)

`FORMAT/W/H/FPS`, `FONT`, `C`, `alpha()`, `TINT`, `TYPE`, `STROKE`, `SKETCH`, `MOTION`, `BOARD` and `SAFE` are documented in [style-whiteboard.md](style-whiteboard.md). Catalog tokens (`K`, `KSURF`, `KFONT`, `KTYPE`, `KMOTION`) are in [style-catalog.md](style-catalog.md).

## Promoting a component

If a video builds something that a second topic would want (a hash ring, a queue, a load balancer, a B-tree node), move it into `src/style/components/`. Then export it from `src/style/index.ts`, add a row here, and make the original video import it. Anything that only one video uses stays in that video's `scenes/` folder.

## Catalog style (default)

Source: `src/style/catalog/`. All HTML, placed straight in the scene fragment (no `<Layer>`), in world pixels. Every object takes `at` (starts entering) and optional `out` (starts leaving; leave it off and let the camera glide away instead). Entrances come from `appear(f, at, out, from, exitTo)`: slide `KMOTION.travel` px in from a side with a short blur, hold still, leave quickly.

### `<CatalogVideo {...props} camera worldHeight worldWidth?>`
The shell: white grid paper (moves with the camera), two soft glows drifting slowly in screen space, the camera with a light motion blur, the platform safe-area fit and the voice-over. Spread the video's props into it, like `WhiteboardVideo`.

### Text
| Component | What | Notes |
|---|---|---|
| `<Headline text at out? x? y w? size? align?>` | the one sentence on screen, heavy display type | `x` = left edge (default 80), `align` left/right/center; one `*word*` gets a yellow bar. `size={KTYPE.hero}` for the closing line |
| `<Label text at out? x y align?>` | small spaced capitals naming a thing ("DATABASE LOOKUP") | Inter 500, `KTYPE.label` |
| `<Hand text at out? x y>` | blue handwritten aside that writes on | Caveat, `KTYPE.hand` |

### Objects
| Component | What | Notes |
|---|---|---|
| `<Card label? value? x y w? from? exitTo? tilt?>` | white card with soft shadow: small caps label over a big mono value | `x` = centre, `y` = top, `w` = minimum width (grows to fit). Children allowed, e.g. a `<Tag>` |
| `<Tag text x y kind? rotate?>` | verdict: `stamp` (red outline, tilted), `block` (black, mono), `yellow` | settles from 1.4× |
| `<Tile x y size? index? show fill ringP ring? nudge?>` | one rounded slot of an array/grid | driven by 0–1 values derived from an event list; `fill` turns grey "0" into solid blue "1" |
| `tileGrid(i, {cols, x0, y0, size, gap})` | top-left of tile i in a grid | |
| `<Lens x y label size? active?>` | dashed circle with a short mono label (hash function, step, node) | `x, y` = centre |
| `<Bar x y w to from? dur? grow? format? kind?>` | bar that grows while its number counts (latency, size, cost) | number rides inside the fill |
| `<Panel x y w title?>` + `<PanelRow at mark text color?>` | document panel with marked rows (pros/cons, steps) | rows appear one at a time |
| `<DbIcon x y size?>` | clean line-drawn database | centre-anchored |
| `<Line x1 y1 x2 y2 at dur? color? head? dashed?>` | straight connector that draws itself | |
| `<Dot x1 y1 x2 y2 at dur?>` | a dot travelling along a path (hash, request, packet) | |

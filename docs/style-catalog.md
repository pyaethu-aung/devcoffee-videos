# Style: "Catalog"

Clean white grid paper, bold display headlines, crisp cards with soft shadows and rounded tiles that fill with colour. It reads like a well-designed product page explaining one idea. Choose it with `npm run new -- <slug> --style catalog`; the default style is [playful](style-playful.md). The rules shared by every style, including **pacing**, are in [style-guide.md](style-guide.md). Components are in [components.md](components.md#catalog-style), and all values are in `src/style/catalog/tokens.ts`.

Inspired by the "white catalog" explainer of [Bang Motion](https://github.com/bangtutorial/bang-motion) (MIT).

## Surface
- **White paper with a faint 120 px grid** that moves with the camera, so camera glides read as travel across one sheet.
- **Two soft glows** (blue top-left, yellow bottom-right) in screen space, drifting very slowly. They keep the background alive without moving anything the viewer reads.
- No grain, no texture, no ghost words.

## Type
| Role | Component | Font | Token |
|---|---|---|---|
| The sentence of the beat | `<Headline>` | Archivo Bold 700 (`KFONT.headline`, `KFONT.headlineWeight`) | `KTYPE.headline` (100) |
| Closing line | `<Headline size={KTYPE.hero}>` | Archivo Bold 700 | `KTYPE.hero` (124) |
| Name of a thing | `<Label>` | Inter 500, spaced capitals | `KTYPE.label` (34) |
| Aside, annotation | `<Hand>` | Caveat 600, blue | `KTYPE.hand` (62) |
| Data: keys, ids, bits, numbers | `<Card value>`, `<Tile>`, `<Lens>`, `<Tag kind="block">` | JetBrains Mono | `KTYPE.value` (88) / `KTYPE.tileDigit` (68) |
| Verdict | `<Tag>` | Archivo Black, red outline | `KTYPE.stamp` (56) |

- Headlines are **left-aligned** by default (right or centre for variety or a closing line). The one highlighted word gets a **solid yellow bar** behind its lower half.
- Headlines sit in the area's top slot. Below them the diagram is built from cards, tiles, lenses, bars and panels.

## Objects
- **Cards** are the nouns: a request, a key, a user. A small caps label over one big mono value.
- **Tiles** are slots in an array, grid or ring. Grey "0" when empty, solid blue "1" when set; a red or yellow ring marks the one the viewer should look at.
- **Lenses** (dashed circles) are functions or steps: `h1`, `h2`, `hash`.
- **Bars** carry one number that grows: latency, size, cost. Black by default, red for a bad number, yellow for a good one.
- **Panels** hold short lists (pros and cons, where it's used), one row at a time.
- **Tags** deliver the verdict: `FALSE POSITIVE`, `TOO SLOW`, `O(1)`.

## Motion
- Objects **slide a short distance in from one side** with a brief blur (`KMOTION.enter` 20 frames, travel 110 px) and then hold completely still.
- A headline **rises in as one sentence** (`KMOTION.headlineIn` 18), never word by word, so only one thing moves at the top; the yellow bar sweeps in once it has landed.
- Tags settle from 1.4× in 10 frames. Tiles fill in 12 frames.
- **The camera holds** during a beat and **glides** (`KMOTION.camMove` 45 frames, light blur) to the next area as the beat ends. Start the next headline about 20 frames before the camera lands, so the screen is never empty.
- Finished areas don't clear themselves: the camera glides away and they scroll off.

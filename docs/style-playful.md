# Style: "Playful"

Warm cream paper with a dot grid, chunky white cards with thick ink outlines and hard shadows, candy colours, and little characters that do the work: round hash functions with googly eyes, a database with a face. Scenes switch with a hard cut, each with a small title at the top, and the narration is burned in as short captions with its key words in pink. Choose it with `npm run new -- <slug> --style playful`. The default style is [catalog](style-catalog.md).

The rules shared by every style are in [style-guide.md](style-guide.md); playful keeps them **except where this page says otherwise** (see [Exceptions](#exceptions-to-the-shared-rules)). Components are in [components.md](components.md#playful-style), and all values are in `src/style/playful/tokens.ts`.

## Surface
- **Cream paper** (`P.paper`) with a faint 36 px dot grid, in screen space. No camera, no glows, no grain.
- **Cards** are white with a 5 px ink outline, 22 px corners and a 7 px hard shadow down-right (`pchunky()`).

## Type
| Role | Component | Font | Token |
|---|---|---|---|
| Scene title, top centre | `<PTitle>` | Poppins 700 | `PTYPE.title` (58) |
| Caption, burned in | automatic (`<PlayfulVideo>`) | Poppins 700, key words pink | `PTYPE.caption` (56) |
| Card title, summary rule | `<PSignup>`, `<PSummary>` | Poppins 700 | `PTYPE.cardTitle` (44) |
| Data: bits, names, counters, card labels | `<PBits>`, `<PName>`, `<PCounter>` | JetBrains Mono | `PTYPE.bit` (52) / `name` (56) / `counter` (40) / `label` (30) |
| Verdict | `<PBanner>` | Poppins 800, white on red or amber | `PTYPE.banner` (54), small tag `PTYPE.tag` (40) |

Nothing under 30 px, as in every style.

## Colour meaning
| Colour | Means |
|---|---|
| green `P.green` | set, in, yes, success (a slot that holds a 1) |
| red `P.red` | no, failure, the verdict ("DEFINITELY NOT"), a slot that proves it |
| amber `P.amber` / yellow `P.yellow` | maybe, a question, a second item ("PROBABLY YES", the "?" badge) |
| orange `P.orange` | the database or the slow thing |
| pink, blue, purple (`PCHAR`) | characters in order (h1, h2, h3); pink is also the captions' key words |
| ink / mute | text and outlines / labels, indices, hints |

## Structure: scenes with hard cuts
- A video is a run of **scenes** (`<PScene from to>`), one per idea, each with a short **title** (`<PTitle>`): "Is this username taken?", "Adding a name", "Checking a name". Titles are short questions or labels, sentence case, no highlight.
- A scene **cuts** to the next (no fade, no camera). Cut just before the beat's first word (its start frame − 4), or on the word that starts the new idea (`useWordAt(n, 'add', …) - 3`).
- An object that carries on into the next scene (the bit array) is drawn again in the same place with `at` a little before the cut, so it is already settled and the cut looks seamless.
- Elements **pop in** with a small overshoot (`ppop`), one at a time, at least `PMOTION.gap` (10) frames apart, each on the word that names it: `useWordAt(beat, 'set', fallback)`.
- Typical scene: title → main object → characters → cables/arrows → the result (slots flip, rings) → a verdict banner.

## Captions
- `<PlayfulVideo>` shows the narration as short phrases (≤ 5 words, broken at punctuation) in a chunky pill at about 75 % of the height (87 % in landscape).
- The storyboard's VO marks the key words: `- VO: Use a *Bloom filter:* a small *bit array.*`. Highlights are removed before the voice speaks them and kept in the timing file (`caption`), so the captions show them in pink. Several highlighted words per beat are fine here.
- Word times are spread across each beat by length (the voice files only record beats), so a caption can be a few frames early or late.
- `captions={false}` turns them off; `captions={{2: 'Use a *Bloom filter:* …'}}` overrides a beat's text (same words as spoken).

## Characters
- **`<PHash>`**: a round character in a candy colour with googly eyes and a label (`h1`). It blinks now and then, hops when it acts (`hopAt`) and looks toward its target (`look`). Connect it to its slot with **`<PCable>`**, a curved cable drawn out in 12 frames.
- **`<PDatabase>`**: an orange database with a face. Calm, then stressed (`stressAt`): squinting eyes, a zigzag mouth and sweat drops. Pair with flying **`<PBubble>`** requests ("taken?", "free?") and a **`<PCounter>`**.

## Exceptions to the shared rules
Playful differs from [style-guide.md](style-guide.md) on purpose:

| Shared rule | Playful |
|---|---|
| One world, one camera; no slide-style sections | Scenes with **hard cuts**; no camera. Each scene still builds one picture that changes in place. |
| One sentence on screen; at most two levels of text | A small **title** at the top and a **caption** at the bottom, plus labels inside cards. |
| One highlighted word per sentence | Captions may highlight several key words per beat. |
| Nothing floats or loops | Characters blink, the database sweats, request bubbles fly across once. Nothing else moves while the viewer reads. |
| Captions are not burned in (platforms.md) | Captions **are** burned in. Still upload `out/<slug>/<style>/captions.srt`: it helps search and lets viewers turn on the app's own captions. |

Everything else holds: storyboard first, beat-relative timing, ≥ 1 s hold after narration before a cut, colour meaning, nothing under 30 px, the master safe box, tokens only (`P`, `PTINT`, `PCHAR`, `PFONT`, `PTYPE`, `PLINE`, `PMOTION`).

## Storyboard fields in playful
- `Screen:` = the scene's **title** (a short question or label, ≤ 7 words, no highlight).
- `VO:` = what is spoken **and** captioned; mark key words with `*…*`.
- `Camera:` = `cut` (each new Screen line starts a scene).
- Brief: `Style notes: playful …` and a `Scene map:` instead of a World map.

## Changing the style
Edit `src/style/playful/tokens.ts`. Every playful video picks it up on its next render; if a change alters how videos read (colour meaning, fonts, type scale), update this guide too.

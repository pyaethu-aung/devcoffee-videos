# Storyboard: review before anything is generated

Every video starts as a **text storyboard**: `src/videos/<slug>/storyboard.md`. It is the single source for what the video says and shows. It is reviewed and approved **before** any slow or paid step:

| Step | Needs an approved storyboard? |
|---|---|
| Writing the storyboard, `npm run storyboard` | no |
| `npm run voice:dev` (free, takes seconds; useful for hearing the script) | no |
| Building the scenes (writing code, which costs Claude tokens) | **yes, by rule** (CLAUDE.md) |
| `npm run draft`, `npm run render` | **yes, enforced** |
| `npm run voice:final` (paid OpenAI) | **yes, enforced** |

## The loop

```bash
npm run new -- consistent-hashing "Consistent hashing" --seconds 45   # creates storyboard.md from the template
# fill in src/videos/consistent-hashing/storyboard.md
npm run storyboard -- consistent-hashing             # prints the text storyboard + checks
npm run voice:dev -- consistent-hashing              # optional: hear the narration (free)
# edit and re-check until you're happy, then:
npm run storyboard -- consistent-hashing --approve
```

**Approval locks the content.** It stores a hash of the file. If anyone edits the storyboard afterwards, the status shows `CHANGED since approval` and rendering and the final voice are blocked again until it is re-approved. That way the approved storyboard is exactly what gets produced. `--unapprove` sets it back to draft. `--force` on `draft`, `render` or `voice:final` skips the check for a single run, with a warning.

Approval is refused while the file still has errors: missing narration lines, beats whose end time is before their start, or any `TODO` placeholder left.

## Format

````markdown
# Storyboard — Consistent hashing

Status: draft

## Brief
- Topic: one line
- Audience: who is watching and what they already know
- Key takeaway: the one sentence a viewer should remember
- Length target: 45 s
- Style notes: the one diagram that carries the story
- Facts to verify: every number, name and claim, with a source
- World map: hook 0–1920 · ring 1920–3800 · tradeoff 3800–5600

## Beats

### 1 · Hook (0–5 s)
- VO: Spoken words for this beat. Write numbers as words.
- Screen: The on-screen sentence with one *key* word
- Screen: A second sentence later in the same beat (optional)
- Draw: what appears, in order
- Camera: close on X → pull out → whip down
- Zone: hook
- Notes: anything else (optional)
````

Rules the parser relies on:
- Beat headings must look like `### <n> · <title> (<from>–<to> s)`. The separator can be `·`, `.`, `:`, `-` or `—`.
- Fields are bullets: `- VO:`, `- Screen:`, `- Draw:`, `- Camera:`, `- Zone:`, `- Notes:`. A field can repeat, and an indented line continues the field above it.
- **`VO` is what gets spoken.** `voice:dev` and `voice:final` read it directly, with `*emphasis*` and backticks removed. There is no separate narration file.
- Don't edit the `Status:` line by hand; let `--approve` write it.
- **Playful** videos use the fields a little differently: `Screen:` is the scene's small title (no highlight), `VO:` marks the key words the burned-in captions show in pink (`*Bloom filter*`; several per beat are fine), and `Camera:` is `cut`. The brief has a `Scene map` instead of a `World map`. See [style-playful.md](style-playful.md#storyboard-fields-in-playful).

## What the check looks at

| Check | Level |
|---|---|
| Beat without a narration line, end time before start time, `TODO` left in the file | error (blocks approval) |
| Narration faster than 3 words/s for its beat | warning |
| A `*highlighted*` word that isn't spoken in that beat's narration (the screen should use the voice's own key words) | warning |
| On-screen sentence over 7 words, or more than one `*highlight*` in it | warning |
| Gaps or overlaps between beats, total far from the length target | warning |
| Beat without `Draw` or `Camera`, empty topic or key takeaway | warning |

It also prints the total length in seconds and frames, the overall narration pace, and **how many characters the final OpenAI voice will send**, so you can estimate the cost before paying.

## Reviewing: what to look for

- **Story:** does the hook state a concrete pain? Does every beat earn its place? Does the close echo the hook?
- **Accuracy:** check the "Facts to verify" line, plus every number and every product name.
- **One idea per beat:** one on-screen sentence at a time, and a drawing that changes rather than new pictures.
- **Pace:** the per-beat words/s, and whether the total fits the length target.
- **Visual load:** can each `Draw` line be built from the style's components (see components.md)? If a beat needs a new component, the review is the place to say so.

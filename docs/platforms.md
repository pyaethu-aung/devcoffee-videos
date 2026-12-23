# Platforms, orientation and resolution

**Make it once, publish it everywhere.** Each video has one storyboard, one voice, one set of scenes and one review. Every platform file is derived from those automatically at render time. Making the extra files uses your computer's CPU but no voice credits and no Claude tokens.

## Orientation (chosen per video)

| | Canvas | For | Create with |
|---|---|---|---|
| **portrait** (default) | 1080 × 1920 (9:16) | YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, Threads | `npm run new -- <slug>` |
| **landscape** | 1920 × 1080 (16:9) | regular (long-form) YouTube videos, landscape posts | `npm run new -- <slug> --landscape` |

The orientation is the authoring canvas and is set once (`ORIENTATION` in the video's `index.tsx`). The whiteboard style is identical in both. A portrait Short and a landscape regular video are **two separate videos** with their own storyboards, because the layout differs. Automatically squeezing a tall board into 16:9 would look like a pillarboxed Short.

## Platforms and files

| Platform | `--platform` | Portrait file | Landscape file | Why that resolution |
|---|---|---|---|---|
| YouTube (Shorts / regular) | `youtube` | **2160 × 3840 (4K)** | **3840 × 2160 (4K)** | YouTube supports 4K uploads and gives higher-resolution uploads a better encode (VP9/AV1), which looks better even at 1080p |
| TikTok | `tiktok` | 1080 × 1920 | 1920 × 1080 | TikTok compresses anything above 1080p down to 1080p; 4K only makes the upload bigger |
| Instagram Reels / video | `instagram` | 1080 × 1920 | 1920 × 1080 | 1080 × 1920 is the native Reels resolution |
| Facebook Reels / video | `facebook` | 1080 × 1920 | 1920 × 1080 | same Meta pipeline as Instagram |
| Threads video | `threads` | 1080 × 1920 | 1920 × 1080 | same Meta pipeline |
| Blog / website | `web` | 720 × 1280 | 1280 × 720 | a self-hosted `<video>`: small (a 55 s Short is about 2.5 MB) and starts playing before it has fully downloaded. See [Blog / website](#blog--website) |
| master (no fit) | *(none)* | 1080 × 1920 | 1920 × 1080 | as authored; for review and archiving |

All platform files are 30 fps, H.264 + AAC, high quality (CRF 16), with the voice levelled to about −14 LUFS (the web file is smaller: CRF 26, AAC 128 kbps). Every platform re-compresses uploads anyway, so higher frame rates or bitrates add size without visible gain for whiteboard animation.

```bash
npm run render -- <slug> --platform all            # all five platform files + the web file
npm run render -- <slug> --platform youtube,tiktok # just some
npm run render -- <slug>                           # master only
npm run draft -- <slug> --platform instagram       # half-res preview of one platform's framing
```

Outputs go to `out/<slug>/<style>/<platform>.mp4` (master: `master.mp4`, drafts: `draft.mp4` or `<platform>-draft.mp4`), where `<style>` is the video's style (catalog, whiteboard or playful, read from its `index.tsx`). **Platforms with identical settings are rendered once and copied**: Instagram, Facebook and Threads share one render, so portrait `all` takes 3 renders (YouTube 4K, TikTok, Meta). The web file takes no render of its own: it is shrunk from the YouTube render, which has the same safe box. A 48 s Short takes a few minutes in total, mostly the 4K render.

## Safe areas: how one video fits every app

Each app covers part of the screen with its own buttons, captions and tabs. Scenes are **authored once against the master safe box** of their orientation:

| | master safe box (author against this) |
|---|---|
| portrait | y 120–1640, x 60–960 |
| landscape | y 60–1020, x 96–1824 |

At render time each platform file is **shrunk slightly and centred into that platform's own safe box**. The whiteboard continues past the edges, so the margins show more board, never black bars, and the grain stays full-frame. Approximate portrait boxes:

| Platform | Safe box (portrait) | What it avoids |
|---|---|---|
| YouTube | y 120–1640, x 60–960 | title, channel and buttons at the bottom; actions on the right |
| TikTok | y 200–1520, x 60–930 | top tabs, caption, username and music at the bottom, action column on the right |
| Instagram / Facebook / Threads | y 220–1480, x 60–940 | top bar, caption and audio at the bottom; also keeps the hook inside the 3:4 profile-grid crop |

**All numbers live in `platforms.json`.** Apps change their overlays, so update the numbers there and every video follows on its next render. Changing a safe box never needs a scene edit. The same file also holds each platform's `scale` (2 = 4K).

## Cost: never pay twice

| Resource | Spent | Not spent |
|---|---|---|
| **Final voice (TTS)** | once per video (`voice:final`), only for changed beats (clip cache) | per platform: every file plays the same `vo.wav` |
| **Claude tokens** | storyboard, building and review of the master, once | per platform: no scene changes, the fit is automatic. Review the master plus **one** strict platform (`instagram`), not all five |
| **CPU** | one render per distinct setting | duplicates: shared settings are copied |

## Uploading

- Upload each platform's own file **directly**. Never re-upload a video downloaded from TikTok, because its watermark gets reach reduced on the other apps.
- **Captions:** upload `out/<slug>/<style>/captions.srt` (`npm run captions -- <slug>`) with the video. Many people watch with the sound off, and captions also help deaf and hard-of-hearing viewers. Every platform file shares the same voice track, so the one file fits all of them. Captions are not burned into the picture (catalog, whiteboard): the on-screen headline already uses the narration's key words, and a second sentence would break the one-sentence rule and sit under the apps' own overlays. **Playful** videos burn their captions in by design, inside the safe area; upload the `.srt` anyway for search and the apps' own caption setting.
  - **YouTube:** Subtitles → Add language → Upload file → "With timing", and choose the `.srt`. YouTube also indexes the text.
  - **Facebook:** add captions in the video's settings and upload the `.srt`. If it rejects the file, rename a copy so the name ends in a locale, e.g. `<slug>.en_US.srt`.
  - **TikTok and Instagram:** turn on the app's auto-captions and correct them against the `.srt` text where needed.
- Put "Narration: AI-generated voice" in every description (required by OpenAI's usage policies). Tick a platform's AI or synthetic-content label where it asks.
- Lengths: about 60 s or less posts as a Short or Reel everywhere. Longer limits differ per platform and change often, so check before publishing longer portrait videos.
- For YouTube 4K, the 4K playback option appears after YouTube finishes processing, which can take a while after upload.

## Blog / website

`--platform web` (included in `all`) makes three files for a self-hosted video on a web page:

| File | What |
|---|---|
| `out/<slug>/<style>/web.mp4` | 720 × 1280 (portrait) or 1280 × 720, H.264 CRF 26 + AAC 128 kbps, fast start |
| `out/<slug>/<style>/web.jpg` | poster: half a second after beat 1's narration ends, while the hook holds still (`--poster <sec>` to pick another moment) |
| `out/<slug>/<style>/captions.vtt` | captions (WebVTT), the same cues as the `.srt` |

A web page has no app overlays, so the web file uses the master safe box. It is shrunk from a render with that box (YouTube's 4K in `all`, or the master); asked for on its own, it renders a temporary 1080p source and deletes it. Drafts (`--draft`) render it at half size like any other platform, without poster or captions.

Show a portrait video at a fixed width so it doesn't fill a whole desktop screen, and load nothing until the reader presses play:

```html
<video controls playsinline preload="none" poster="/videos/bloom-filter-web.jpg"
       style="display:block; width:100%; max-width:360px; aspect-ratio:9/16; margin:0 auto">
  <source src="/videos/bloom-filter-web.mp4" type="video/mp4">
  <track kind="captions" src="/videos/bloom-filter.vtt" srclang="en" label="English">
</video>
```

Each file stays in the site's repo forever once committed, so self-host a handful of videos at most; for more, embed the YouTube upload instead.

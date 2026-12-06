/* =====================================================================
   THE STYLE — "Whiteboard" (npm run new -- <slug> --style whiteboard; the default is catalog, src/style/catalog/)
   Every look-and-feel value for every video lives in this file.
   Change a value here and every video picks it up on the next render.
   Rules for using these tokens: docs/style-whiteboard.md (shared rules: docs/style-guide.md)
   ===================================================================== */
import {loadFont as loadKalam} from '@remotion/google-fonts/Kalam';
import {loadFont as loadCaveat} from '@remotion/google-fonts/Caveat';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

/* ---------- output format ----------
   Orientations, platforms, safe areas and resolutions live in /platforms.json (see src/style/format.ts).
   W/H below are the PORTRAIT authoring canvas; landscape videos use 1920×1080. Inside components, read the
   real canvas with useVideoConfig(). */
export const FPS = 30;
export const FORMAT = {width: 1080, height: 1920, fps: FPS} as const;
export const W = FORMAT.width;
export const H = FORMAT.height;
/** seconds → frames */
export const sec = (s: number) => Math.round(s * FPS);

/* ---------- fonts ----------
   marker = headlines/sentences · note = handwritten annotations · mono = data, bits, code, ids */
export const FONT = {
  marker: loadKalam('normal', {weights: ['400', '700'], subsets: ['latin']}).fontFamily,
  note: loadCaveat('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily,
  mono: loadMono('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily,
};

/* ---------- palette: dry-erase markers on an off-white board ----------
   ink    = default lines & text      ink2  = secondary text, index labels, link arrows
   blue   = data / "in the set"       green = success, hashes/functions, "the fix"
   red    = failure, warnings, stamps highlight = the one key word in a sentence */
export const C = {
  board: '#F6F5F0',
  ink: '#1F2430',
  ink2: '#5A6070',
  blue: '#2D5BD7',
  red: '#E0413A',
  green: '#1E9E61',
  hl: 'rgba(255, 210, 0, 0.55)',
} as const;

/** hex colour → rgba() with the given alpha */
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/** standard tints (marker fill inside boxes) */
export const TINT = {
  blue: alpha(C.blue, 0.18),
  blueStrong: alpha(C.blue, 0.42),
  blueSoft: alpha(C.blue, 0.1),
  green: alpha(C.green, 0.08),
  paper: 'rgba(255,255,255,0.85)',
  stampBg: 'rgba(246,245,240,0.82)',
  eraser: '#E9ECF2', // opaque light grey for props that cover the board
} as const;

/* ---------- type scale (px on the 1080×1920 stage; never go below `min`) ---------- */
export const TYPE = {
  hero: 116, // closing line / one-word punch
  sentence: 84, // the one sentence on screen
  counter: 88, // big live numbers
  stamp: 64,
  chip: 56,
  note: 52, // handwritten annotation
  noteSmall: 44,
  mono: 44, // digits inside cells
  label: 30, // index labels; the minimum
  min: 30,
} as const;

/* ---------- strokes ---------- */
export const STROKE = {thin: 5, normal: 6, bold: 7, check: 9, plank: 12} as const;

/* ---------- hand-drawn feel ----------
   Lines re-wobble ("boil") every `boilEvery` frames, cycling `boilVariants` shapes. */
export const SKETCH = {boilEvery: 4, boilVariants: 3, wobble: 2.5} as const;

/* ---------- motion ---------- */
export const MOTION = {
  wordStagger: 3, // frames between words in <Say>
  wordIn: 12, // frames for one word to land
  highlightIn: 10, // frames for the highlighter swipe
  fadeOut: 8,
  /** camera motion blur: pixels/frame below this stay crisp */
  blurThreshold: 10,
  blurGain: 0.45,
  blurMax: {x: 30, y: 60},
} as const;

/* ---------- board surface ---------- */
export const BOARD = {
  gradient: ['#F8F7F2', '#F1F1EC', '#F7F6F1', '#EFF0EB', '#F6F5F0'],
  dot: {color: 'rgba(90,96,112,0.16)', spacing: 54, opacity: 0.55},
  smudge: {count: 22, color: '70,80,110', min: 0.045, extra: 0.05},
  ghost: {count: 18, color: 'rgba(60,70,100,0.06)'},
  grainOpacity: 0.09,
  vignette: 'rgba(40,50,70,0.16)',
} as const;

/* ---------- layout ----------
   Author every video against the MASTER safe box of its orientation (platforms.json → master):
   portrait  y 120–1640, x 60–960   ·   landscape y 60–1020, x 96–1824.
   Platform files are fitted into each platform's own safe box automatically at render time. */
export const SAFE = {top: 120, bottom: 1640, left: 60, right: 960} as const; // portrait master

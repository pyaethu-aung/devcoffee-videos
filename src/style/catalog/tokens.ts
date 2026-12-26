/* =====================================================================
   THE STYLE — "Catalog" (npm run new -- <slug> --style catalog; the default is playful)
   Clean white paper with a faint grid, heavy display headlines, crisp cards with soft shadows,
   rounded tiles that fill with colour. Calm pacing: few camera moves, one thing at a time.
   Inspired by the Bang Motion "white catalog" explainer (github.com/bangtutorial/bang-motion, MIT).
   Rules: docs/style-catalog.md
   ===================================================================== */
import {loadFont as loadArchivo} from '@remotion/google-fonts/ArchivoBlack';
import {loadFont as loadArchivoVar} from '@remotion/google-fonts/Archivo';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadCaveat} from '@remotion/google-fonts/Caveat';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {alpha} from '../base';

/* ---------- fonts ----------
   display = tags, stamps, bar numbers · headline = the beat's sentence (KFONT.headlineWeight) · ui = small caps labels, panel text · hand = blue handwritten notes · mono = data */
export const KFONT = {
  display: loadArchivo('normal', {weights: ['400'], subsets: ['latin']}).fontFamily,
  headline: loadArchivoVar('normal', {weights: ['700', '800'], subsets: ['latin']}).fontFamily,
  headlineWeight: 700,
  ui: loadInter('normal', {weights: ['500', '600'], subsets: ['latin']}).fontFamily,
  hand: loadCaveat('normal', {weights: ['600', '700'], subsets: ['latin']}).fontFamily,
  mono: loadMono('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily,
};

/* ---------- palette ----------
   ink    = text, outlines, structure      mute  = labels, indices, secondary
   blue   = data / "in the set" / added    red   = failure, warnings, verdict stamps
   yellow = the one highlighted word, "look here" rings     green = success, the fix (sparingly) */
export const K = {
  paper: '#FFFFFF',
  ink: '#111111',
  mute: '#7A7A7A',
  faint: '#C8C8C8',
  blue: '#2447F5',
  red: '#E5392B',
  yellow: '#FFD83A',
  green: '#12A150',
  cream: '#FFFDF3',
  glowBlue: '#CDD8FF',
  glowYellow: '#FFF0B0',
} as const;

/** surfaces derived from the palette (borders, grid, shadows) */
export const KSURF = {
  border: alpha(K.ink, 0.28),
  grid: alpha(K.ink, 0.07),
  gridSize: 120,
  shadow: `0 30px 34px ${alpha(K.ink, 0.16)}, 0 6px 8px ${alpha(K.ink, 0.14)}`,
  shadowSmall: `0 10px 14px ${alpha(K.ink, 0.1)}`,
  halo: alpha(K.blue, 0.2),
  lensFill: alpha(K.blue, 0.08),
  tagBg: alpha(K.paper, 0.88),
  textOnInk: K.paper,
  dimOnBlue: alpha(K.paper, 0.75),
  glowOpacity: 0.42,
} as const;

/* ---------- type scale (px on the canvas; never below `min`) ---------- */
export const KTYPE = {
  hero: 124, // closing line
  headline: 100, // the one sentence on screen
  value: 88, // the big mono value inside a card
  bar: 58, // number inside a bar
  stamp: 56,
  hand: 62, // handwritten note
  panel: 44, // panel rows
  tileDigit: 68,
  label: 34, // small caps labels
  tileIndex: 30,
  min: 30,
} as const;

/* ---------- motion: CALM ----------
   Slower entrances, one element at a time, few camera moves. See "Pacing" in docs/style-guide.md. */
export const KMOTION = {
  headlineIn: 18, // frames for the whole headline sentence to rise in (one piece, not word by word)
  headlineOut: 12, // a headline is fully gone headlineOut frames after its `out`: start the next one ≥ 12 frames later
  highlightIn: 14, // yellow bar sweep
  enter: 20, // card / object entrance
  exit: 12, // exits are quicker than entrances
  travel: 110, // px an object travels while entering
  blur: 10, // px of blur at the start of an entrance
  stampIn: 10,
  gap: 15, // minimum frames between two element entrances
  camMove: 45, // frames for a camera move between areas (never faster than 36)
  camBlurScale: 0.3, // catalog uses a much lighter camera blur than whiteboard
} as const;

/* =====================================================================
   THE STYLE — "Playful" (npm run new -- <slug> --style playful; the default is catalog)
   Warm cream paper with a dot grid, chunky white cards with thick ink outlines and hard shadows,
   candy colours, little characters (hash blobs, a database with a face), a small title per scene,
   hard cuts between scenes and burned-in phrase captions with pink key words.
   Rules: docs/style-playful.md (shared rules: docs/style-guide.md, with playful's exceptions)
   ===================================================================== */
import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

/* ---------- fonts ----------
   ui = titles, captions, card titles, banners (Poppins) · mono = data: bits, names, counters, labels */
export const PFONT = {
  ui: loadPoppins('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin']}).fontFamily,
  mono: loadMono('normal', {weights: ['500', '700', '800'], subsets: ['latin']}).fontFamily,
};

/* ---------- palette ----------
   Colour meaning (docs/style-guide.md §4): green = set / in / success · red = no / failure / verdict ·
   pink = the caption's key words and the first character · blue, purple = other characters ·
   orange = the database / warnings · yellow = "maybe", questions, the second item. */
export const P = {
  paper: '#F5EEDC',
  dot: '#DCD1B9',
  card: '#FFFEFA',
  cell: '#F7F1E2', // an empty slot
  ink: '#1A1820',
  mute: '#8A8378',
  pink: '#E8437A',
  blue: '#3C6FE6',
  purple: '#8E5CEA',
  green: '#6CC02B',
  greenDark: '#3F8A16',
  orange: '#F28C38',
  orangeLight: '#F8B477',
  amber: '#F2A01E',
  yellow: '#F7C531',
  red: '#E5342F',
  black: '#17151D',
  white: '#FFFFFF',
} as const;

/** soft fills for summary cards */
export const PTINT = {
  green: '#DDF1CB',
  yellow: '#FBEDB5',
  red: '#F9D5D2',
  blue: '#D8E3FB',
} as const;

/** the hash characters' colours, in order (h1, h2, h3, …) */
export const PCHAR = [P.pink, P.blue, P.purple, P.green, P.orange] as const;

/* ---------- lines ---------- */
export const PLINE = {
  outline: 5, // ink outline of every card, cell and pill
  shadow: 7, // hard shadow, down-right
  radius: 22,
  cable: 9, // a character's cable to its slot
} as const;

/* ---------- type scale (px on the 1080-wide canvas; nothing under 30, as in every style) ---------- */
export const PTYPE = {
  title: 58, // the scene's title at the top
  caption: 56, // the burned-in caption
  cardTitle: 44,
  name: 56, // a quoted name in a chip
  bit: 52,
  bitIndex: 30,
  label: 30, // mono label inside a card ("BLOOM FILTER · 16 bits")
  counter: 40,
  banner: 54,
  tag: 40,
  bubble: 30,
  note: 32,
  hint: 34,
  barLabel: 40, // the label above a PBar ("1 % errors")
  barValue: 38, // the value inside a PBar ("9.6 bits")
} as const;

/* ---------- motion: snappy ---------- */
export const PMOTION = {
  titleIn: 8, // title fades in after a cut
  pop: {damping: 12, stiffness: 210, mass: 0.6}, // spring for things popping in
  slam: {damping: 14, stiffness: 320, mass: 0.7}, // banners
  gap: 10, // minimum frames between two element entrances
  cable: 12, // frames for a cable to reach its slot
  bar: 16, // frames for a PBar to grow to its length
  flip: 10, // a slot filling
  captionMaxWords: 5,
} as const;

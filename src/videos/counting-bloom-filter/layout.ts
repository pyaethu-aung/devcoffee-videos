import {PCHAR, canvasOf, pbitsLayout, sec, useBeat, useWordAt} from '../../style';
import type {Orientation} from '../types';

/* Shared layout and cut times (portrait, screen pixels, no camera). Same places as the playful Bloom filter video:
   one 16-slot array stays put from beat 1 to beat 5. */

export const ORIENTATION: Orientation = 'portrait';
export const {width: W, height: H} = canvasOf(ORIENTATION);
export const CX = W / 2;

export const SLOTS = pbitsLayout({x: CX - 438, y: 860, n: 16, cols: 8, cell: 96, gap: 8});
export const NAME_Y = 520; // the name chip
export const TAG_Y = 418; // the "REMOVE" tag, between the title and the chip
export const HINT_Y = 610; // a hint under the chip
export const VERDICT_Y = 1290; // a banner or note under the array (above the captions)
export const HASH_Y = 712;
export const HASHES = [CX - 200, CX, CX + 200].map((x, k) => ({x, color: PCHAR[k], label: `h${k + 1}`}));
/** where a hash character's cable leaves its body */
export const hashFoot = (k: number) => ({x: HASHES[k].x, y: HASH_Y + 72});

/* slots per name, in the order h1 h2 h3 (alice, dave and carol as in the Bloom filter video) */
export const ALICE = [2, 7, 12];
export const DAVE = [4, 7, 10]; // 7 is shared with alice
export const ERIN = [2, 14, 12];
export const CAROL = [4, 12, 2]; // never added, but erin and dave make all three look set

/** every cut, from the voice (storyboard seconds before a voice exists): a beat's start − 4, or a word − 3 */
export const useCuts = () => {
  const b = [
    useBeat(2, {start: sec(6.9), end: sec(14.2)}),
    useBeat(3, {start: sec(15.3), end: sec(18.3)}),
    useBeat(4, {start: sec(19.7), end: sec(26.5)}),
    useBeat(5, {start: sec(27.5), end: sec(36.7)}),
    useBeat(6, {start: sec(38), end: sec(43.5)}),
    useBeat(7, {start: sec(44.9), end: sec(51.9)}),
    useBeat(8, {start: sec(53.3), end: sec(55)}),
  ].map((x) => x.start);
  const toAdd = useWordAt(2, 'to', b[0] + 128);
  const choose = useWordAt(7, 'if', b[5] + 100);
  return {
    forget: 0,
    counters: b[0] - 4,
    adding: toAdd - 3,
    sharing: b[1] - 4,
    removing: b[2] - 4,
    careful: b[3] - 4,
    memory: b[4] - 4,
    caches: b[5] - 4,
    choose: choose - 3,
    follow: b[6] - 4,
    end: 1e9,
  };
};

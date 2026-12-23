import {PCHAR, canvasOf, pbitsLayout, sec, useBeat, useWordAt} from '../../../style';
import type {Orientation} from '../../types';

/* Shared layout and cut times for the playful Bloom filter (portrait, screen pixels, no camera).
   One 16-slot array stays in the same place from beat 2 to beat 5; every scene that shows it draws it again
   a little before its cut (at = cut − 40), so it is already settled when the cut lands. */

export const ORIENTATION: Orientation = 'portrait';
export const {width: W, height: H} = canvasOf(ORIENTATION);
export const CX = W / 2;

export const BITS = pbitsLayout({x: CX - 438, y: 860, n: 16, cols: 8, cell: 96, gap: 8});
export const BITS_LABEL = 'BLOOM FILTER · 16 bits';
export const NAME_Y = 520; // the name chip
export const TAG_Y = 418; // a tag about the name ("FALSE POSITIVE", "REMOVE"), between the title and the chip
export const HINT_Y = 610; // a hint under the chip
export const VERDICT_Y = 1290; // a banner or note under the array (above the captions)
export const HASH_Y = 712;
export const HASHES = [CX - 200, CX, CX + 200].map((x, k) => ({x, color: PCHAR[k], label: `h${k + 1}`}));
/** where a hash character's cable leaves its body */
export const hashTop = (k: number) => ({x: HASHES[k].x, y: HASH_Y + 72});

export const ALICE = [2, 7, 12];
export const DAVE = [4, 7, 10]; // 7 is shared with alice
export const SET_BITS = [...new Set([...ALICE, ...DAVE])]; // the array after beat 2
export const BOB = [2, 9, 7]; // 9 is still 0 → definitely not
export const CAROL = [4, 12, 2]; // all 1, never added → false positive

/** every cut, from the voice (storyboard seconds before a voice exists): a beat's start − 4, or a word − 3 */
export const useCuts = () => {
  const b = [
    useBeat(1, {start: sec(0.3), end: sec(4)}),
    useBeat(2, {start: sec(6.5), end: sec(13)}),
    useBeat(3, {start: sec(15), end: sec(20)}),
    useBeat(4, {start: sec(21.5), end: sec(26)}),
    useBeat(5, {start: sec(27), end: sec(33.7)}),
    useBeat(6, {start: sec(36), end: sec(41.3)}),
    useBeat(7, {start: sec(43.7), end: sec(49)}),
    useBeat(8, {start: sec(51.4), end: sec(53)}),
  ];
  const how = useWordAt(1, 'how', b[0].start + 41);
  const add = useWordAt(2, 'add', b[1].start + 70);
  return {
    hook: 0,
    taken: how - 3,
    meet: b[1].start - 4,
    adding: add - 3,
    checking: b[2].start - 4,
    ones: b[3].start - 4,
    remove: b[4].start - 4,
    memory: b[5].start - 4,
    disk: b[6].start - 4,
    follow: b[7].start - 4,
    end: 1e9,
  };
};

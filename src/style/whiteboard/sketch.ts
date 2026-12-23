/* Hand-drawn path generators. Pass `boil(f)` into the seed so lines
   re-wobble every few frames like hand-animated cartoons. */
import {noise2D} from '@remotion/noise';
import {SKETCH} from './theme';

export const boil = (f: number) => Math.floor(f / SKETCH.boilEvery) % SKETCH.boilVariants;

const wob = (seed: string, i: number, amp: number) => noise2D(seed, i * 0.71, 0.3) * amp;

/** slightly bowed line */
export const roughLine = (
  x1: number, y1: number, x2: number, y2: number, seed: string, amp: number = SKETCH.wobble, bow = 1,
) => {
  const mx = (x1 + x2) / 2 + wob(seed, 1, amp * 2.5 * bow);
  const my = (y1 + y2) / 2 + wob(seed, 2, amp * 2.5 * bow);
  return `M${x1 + wob(seed, 3, amp)} ${y1 + wob(seed, 4, amp)} Q${mx} ${my} ${x2 + wob(seed, 5, amp)} ${y2 + wob(seed, 6, amp)}`;
};

/** rectangle as 4 strokes that overshoot at the corners */
export const roughRect = (x: number, y: number, w: number, h: number, seed: string, amp: number = SKETCH.wobble) => {
  const o = 6;
  return [
    roughLine(x - o, y, x + w + o * 0.5, y, seed + 'a', amp),
    roughLine(x + w, y - o * 0.5, x + w, y + h + o, seed + 'b', amp),
    roughLine(x + w + o * 0.5, y + h, x - o, y + h, seed + 'c', amp),
    roughLine(x, y + h + o * 0.5, x, y - o, seed + 'd', amp),
  ].join(' ');
};

/** wobbly ellipse that overshoots its start like a marker circle */
export const roughEllipse = (
  cx: number, cy: number, rx: number, ry: number, seed: string, amp = 3, turns = 1.08, start = -2.2,
) => {
  const n = 28;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = start + (i / n) * Math.PI * 2 * turns;
    const r = 1 + noise2D(seed, i * 0.35, 1) * (amp / Math.max(rx, ry));
    d += `${i === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * rx * r).toFixed(1)} ${(cy + Math.sin(a) * ry * r).toFixed(1)} `;
  }
  return d;
};

/** curved arrow: `shaft` + `head` paths. `bend` pushes the curve sideways (px). */
export const roughArrow = (
  x1: number, y1: number, x2: number, y2: number, seed: string, bend = 0, head = 22,
) => {
  const mx = (x1 + x2) / 2 + bend;
  const my = (y1 + y2) / 2;
  const shaft = `M${x1} ${y1} Q${mx + wob(seed, 8, 4)} ${my + wob(seed, 9, 4)} ${x2} ${y2}`;
  const ang = Math.atan2(y2 - my, x2 - mx);
  const h1 = [x2 - head * Math.cos(ang - 0.45), y2 - head * Math.sin(ang - 0.45)];
  const h2 = [x2 - head * Math.cos(ang + 0.45), y2 - head * Math.sin(ang + 0.45)];
  return {shaft, head: `M${h1[0]} ${h1[1]} L${x2} ${y2} L${h2[0]} ${h2[1]}`};
};

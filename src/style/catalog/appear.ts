import {inE, outE, prog} from '../motion';
import {KMOTION} from './tokens';

export type From = 'below' | 'above' | 'left' | 'right' | 'none';
const VEC: Record<From, [number, number]> = {below: [0, 1], above: [0, -1], left: [-1, 0], right: [1, 0], none: [0, 0]};

/**
 * Entrance + exit for any catalog object: slides `travel` px in from a side with a short blur,
 * holds still, then leaves quickly toward `exitTo`. Pure function of the frame.
 */
export const appear = (f: number, at: number, out = 1e9, from: From = 'below', exitTo: From = 'above', travel: number = KMOTION.travel) => {
  const p = prog(f, at, KMOTION.enter, outE);
  const q = prog(f, out, KMOTION.exit, inE);
  const [ix, iy] = VEC[from];
  const [ox, oy] = VEC[exitTo];
  const dx = ix * (1 - p) * travel + ox * q * travel;
  const dy = iy * (1 - p) * travel + oy * q * travel;
  const b = (1 - p) * KMOTION.blur + q * KMOTION.blur;
  return {
    visible: f >= at - 1 && q < 1,
    opacity: Math.min(1, p * 1.5) * (1 - q),
    transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`,
    filter: b > 0.3 ? `blur(${b.toFixed(2)}px)` : undefined,
  };
};

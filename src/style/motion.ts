/* Timing helpers. Everything is a pure function of the frame number:
   never use Math.random(), Date.now() or per-frame accumulation. */
import {Easing, interpolate} from 'remotion';
import {BASE_MOTION} from './base';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const outE = Easing.out(Easing.cubic);
export const inE = Easing.in(Easing.cubic);
export const inOutE = Easing.inOut(Easing.cubic);
/** overshoot — for things that pop or land */
export const backE = Easing.out(Easing.back(1.8));
export const quadIn = (t: number) => t * t;
export const linear = (t: number) => t;

/** 0→1 between `at` and `at + dur` */
export const prog = (f: number, at: number, dur: number, easing: (t: number) => number = outE) =>
  dur <= 0 ? (f >= at ? 1 : 0) : interpolate(f, [at, at + dur], [0, 1], {...clamp, easing});

/** visibility envelope: fades in at `at`, out at `out` */
export const life = (f: number, at: number, out: number, inDur = 8, outDur: number = BASE_MOTION.fadeOut) =>
  prog(f, at, inDur) * (1 - prog(f, out, outDur, inE));

/** a short 0→1→0 blip starting at `at` (pulses, flashes) */
export const pulse = (f: number, at: number, up = 2, down = 10) => prog(f, at, up) * (1 - prog(f, at + up, down));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** deterministic pseudo-random 0..1 for index `i` (use instead of Math.random) */
export const rnd = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

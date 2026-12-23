/* Camera over one continuous whiteboard ("world").
   A video is a single tall world; the camera travels across it.
   Key {f, x, y, z}: at frame f the screen centre shows world point (x, y) at zoom z.
   Between keys the camera eases (inOut cubic); two equal keys = a hold. */
import {BASE_MOTION as MOTION} from './base';
import {inOutE, lerp} from './motion';

export type CamKey = {f: number; x: number; y: number; z: number};
export type Shake = {at: number; dur: number; amp: number};

export type Camera = {
  at: (f: number) => CamKey;
  /** CSS transform for frame f on a canvas of size w×h */
  transform: (f: number, w: number, h: number) => string;
  blur: (f: number) => {x: number; y: number};
};

export const createCamera = (keys: CamKey[], shakes: Shake[] = []): Camera => {
  const sorted = [...keys].sort((a, b) => a.f - b.f);

  const at = (f: number): CamKey => {
    if (f <= sorted[0].f) return {...sorted[0], f};
    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i];
      const b = sorted[i + 1];
      if (f <= b.f) {
        const t = inOutE((f - a.f) / (b.f - a.f));
        return {f, x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t)};
      }
    }
    return {...sorted[sorted.length - 1], f};
  };

  const shake = (f: number) => {
    let dx = 0;
    let dy = 0;
    for (const s of shakes) {
      if (f >= s.at && f < s.at + s.dur) {
        const k = 1 - (f - s.at) / s.dur;
        dx += Math.sin(f * 2.9) * s.amp * k;
        dy += Math.cos(f * 3.7) * s.amp * k;
      }
    }
    return {dx, dy};
  };

  const transform = (f: number, w: number, h: number) => {
    const c = at(f);
    const s = shake(f);
    return `translate(${w / 2 - c.x * c.z + s.dx}px, ${h / 2 - c.y * c.z + s.dy}px) scale(${c.z})`;
  };

  /** directional blur from how fast the frame centre moves; slow moves stay crisp */
  const blur = (f: number) => {
    const a = at(f - 1);
    const b = at(f);
    const vz = (Math.abs(b.z - a.z) / b.z) * 700;
    const vx = Math.abs(a.x - b.x) * b.z + vz * 0.5;
    const vy = Math.abs(a.y - b.y) * b.z + vz * 0.5;
    const k = (v: number) => Math.max(0, v - MOTION.blurThreshold) * MOTION.blurGain;
    return {x: Math.min(k(vx), MOTION.blurMax.x), y: Math.min(k(vy), MOTION.blurMax.y)};
  };

  return {at, transform, blur};
};

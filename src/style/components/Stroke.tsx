import React from 'react';
import {useCurrentFrame} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {C, STROKE} from '../theme';
import {life, prog} from '../motion';
import {boil, roughArrow} from '../sketch';

/** Marker stroke that draws itself. `p` = 0..1 drawn. SVG only. */
export const Stroke: React.FC<{
  d: string; p: number; color?: string; w?: number; opacity?: number; fill?: string;
}> = ({d, p, color = C.ink, w = STROKE.normal, opacity = 1, fill = 'none'}) => {
  if (p <= 0 || opacity <= 0) return null;
  const e = p >= 1 ? null : evolvePath(p, d);
  return (
    <path
      d={d}
      fill={fill}
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      strokeDasharray={e?.strokeDasharray}
      strokeDashoffset={e?.strokeDashoffset}
    />
  );
};

/** Arrow: shaft draws in `dur` frames, then the head snaps on. SVG only. */
export const Arrow: React.FC<{
  x1: number; y1: number; x2: number; y2: number; at: number; out?: number; dur?: number;
  color?: string; seed: string; bend?: number; w?: number;
}> = ({x1, y1, x2, y2, at, out = 1e9, dur = 14, color = C.ink, seed, bend = 0, w = STROKE.normal}) => {
  const f = useCurrentFrame();
  const o = life(f, at, out, 1, 8);
  if (o <= 0) return null;
  const a = roughArrow(x1, y1, x2, y2, seed + boil(f), bend);
  return (
    <g opacity={o}>
      <Stroke d={a.shaft} p={prog(f, at, dur)} color={color} w={w} />
      <Stroke d={a.head} p={prog(f, at + dur - 2, 5)} color={color} w={w} />
    </g>
  );
};

import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, STROKE, TINT, TYPE} from '../theme';
import {backE, life, prog} from '../motion';
import {boil, roughEllipse, roughLine} from '../sketch';
import {Stroke} from './Stroke';

/** Green tick, centred on (x, y). SVG. */
export const Check: React.FC<{x: number; y: number; at: number; out?: number; seed: string; size?: number}> = ({
  x, y, at, out = 1e9, seed, size = 34,
}) => {
  const f = useCurrentFrame();
  const o = life(f, at, out, 1, 6);
  if (o <= 0) return null;
  const s = seed + boil(f);
  const d = `${roughLine(x - size, y, x - size * 0.25, y + size * 0.7, s + 'a', 1.5, 0.3)} ${roughLine(
    x - size * 0.25, y + size * 0.7, x + size, y - size * 0.8, s + 'b', 1.5, 0.3,
  )}`;
  return <g opacity={o}><Stroke d={d} p={prog(f, at, 8)} color={C.green} w={STROKE.check} /></g>;
};

/** Plain red ✗ glyph at the origin — wrap in a <g transform> to place/animate. SVG. */
export const CrossGlyph: React.FC<{size?: number; color?: string; w?: number}> = ({size = 20, color = C.red, w = 9}) => (
  <path d={`M${-size} ${-size} L${size} ${size} M${size} ${-size} L${-size} ${size}`} stroke={color} strokeWidth={w} strokeLinecap="round" />
);

/** Marker circle around something. SVG. */
export const Ring: React.FC<{
  cx: number; cy: number; rx: number; ry: number; at: number; out?: number; seed: string; color?: string; w?: number;
}> = ({cx, cy, rx, ry, at, out = 1e9, seed, color = C.red, w = 8}) => {
  const f = useCurrentFrame();
  const o = life(f, at, out, 1, 6);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <Stroke d={roughEllipse(cx, cy, rx, ry, seed + boil(f), 5, 1.12)} p={prog(f, at, 12)} color={color} w={w} />
    </g>
  );
};

/** Rubber stamp slammed onto the board — the verdict of a beat. Centred on (x, y). HTML. */
export const Stamp: React.FC<{
  text: string; at: number; out?: number; x: number; y: number; color?: string; size?: number; rotate?: number;
}> = ({text, at, out = 1e9, x, y, color = C.red, size = TYPE.stamp, rotate = -7}) => {
  const f = useCurrentFrame();
  const o = life(f, at, out, 1, 8);
  if (o <= 0) return null;
  const p = prog(f, at, 9, backE);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, opacity: o * Math.min(1, p * 2),
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${1.9 - 0.9 * p})`,
        fontFamily: FONT.marker, fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap',
        padding: '6px 26px', border: `7px solid ${color}`, borderRadius: 14, letterSpacing: '0.04em',
        background: TINT.stampBg,
      }}
    >
      {text}
    </div>
  );
};

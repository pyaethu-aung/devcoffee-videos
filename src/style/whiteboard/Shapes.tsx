import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, STROKE, TINT, TYPE} from './theme';
import {alpha} from '../base';
import {backE, life, prog, quadIn} from '../motion';
import {boil, roughEllipse, roughLine, roughRect} from './sketch';
import {Stroke} from './Stroke';

/**
 * Labelled box (a function, service, cache, queue…). Top-left at (x, y). SVG.
 * `pulse` 0..1 briefly scales + tints it when something arrives.
 */
export const Box: React.FC<{
  x: number; y: number; w: number; h: number; at: number; out?: number; seed: string; label?: string;
  color?: string; fill?: string; size?: number; font?: string; pulse?: number;
}> = ({x, y, w, h, at, out = 1e9, seed, label, color = C.ink, fill, size = 52, font = FONT.marker, pulse = 0}) => {
  const f = useCurrentFrame();
  const o = life(f, at, out);
  if (o <= 0) return null;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const s = 1 + pulse * 0.12;
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx={10} fill={fill ?? alpha(color, 0.08 + pulse * 0.2)} />
      <Stroke d={roughRect(x, y, w, h, `${seed}-${boil(f)}`, 2)} p={prog(f, at, 14)} color={color} w={STROKE.normal} />
      {label ? (
        <text x={cx} y={cy + size * 0.32} textAnchor="middle" fontFamily={font} fontWeight={700} fontSize={size}
          fill={color} opacity={prog(f, at + 10, 8)}>
          {label}
        </text>
      ) : null}
    </g>
  );
};

/**
 * One cell of an array/table/ring buffer. Top-left at (x, y). SVG.
 * `fill` 0..1 sweeps a tint in from the left; `pop` 0..1 punches the value up.
 */
export const Cell: React.FC<{
  x: number; y: number; size: number; drawAt: number; seed: string; value: string; valueAt: number;
  fill?: number; pop?: number; active?: boolean; tint?: string; color?: string; activeColor?: string;
}> = ({
  x, y, size, drawAt, seed, value, valueAt, fill = 0, pop = 0, active = false, tint = TINT.blue,
  color = C.ink2, activeColor = C.blue,
}) => {
  const f = useCurrentFrame();
  const vIn = prog(f, valueAt, 10, backE);
  const cx = x + size / 2;
  const cy = y + size / 2;
  return (
    <g>
      <rect x={x + 4} y={y + 4} width={(size - 8) * fill} height={size - 8} rx={6} fill={tint} />
      <Stroke d={roughRect(x, y, size, size, `${seed}-${boil(f)}`, 1.8)} p={prog(f, drawAt, 14)} w={STROKE.normal} />
      <text x={cx} y={cy + TYPE.mono * 0.36} textAnchor="middle" fontFamily={FONT.mono} fontWeight={700}
        fontSize={TYPE.mono} fill={active ? activeColor : color} opacity={vIn}
        transform={`translate(${cx} ${cy}) scale(${vIn * (1 + pop * 0.45)}) translate(${-cx} ${-cy})`}>
        {value}
      </text>
    </g>
  );
};

/**
 * Pill/card holding an item, request or key ("+ alice", "GET /user/42").
 * Drops in from above at `at`, flies up and out at `out`. Centred on (x, y). HTML.
 */
export const Chip: React.FC<{
  label: string; at: number; out?: number; x?: number; y: number; w?: number; h?: number; color?: string;
  font?: string; size?: number;
}> = ({label, at, out = 1e9, x = 540, y, w = 360, h = 104, color = C.ink, font = FONT.mono, size = TYPE.chip}) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 14) return null;
  const p = prog(f, at, 14, backE);
  const q = prog(f, out, 12, quadIn);
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2, top: y - h / 2 - (1 - p) * 300 - q * 260, width: w, height: h,
        opacity: Math.min(1, p * 1.4) * (1 - q),
        filter: `blur(${(1 - Math.min(1, p)) * 10 + q * 14}px)`,
        transform: `rotate(${(1 - p) * -6 + q * 6}deg)`,
      }}
    >
      <svg width={w + 20} height={h + 20} style={{position: 'absolute', left: -10, top: -10, overflow: 'visible'}}>
        <rect x={14} y={14} width={w - 8} height={h - 8} rx={50} fill={TINT.paper} />
        <Stroke d={roughRect(10, 10, w, h, `chip-${label}-${boil(f)}`, 2)} p={1} color={color} w={STROKE.normal} />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: font, fontWeight: 700, fontSize: size, color}}>
        {label}
      </div>
    </div>
  );
};

/** Database / disk cylinder. (cx, top) = centre of the top ellipse. `shake` px = stressed. SVG. */
export const Database: React.FC<{
  cx: number; top: number; w: number; h: number; at: number; out?: number; seed: string;
  shake?: number; label?: string; color?: string;
}> = ({cx, top, w, h, at, out = 1e9, seed, shake = 0, label, color = C.ink}) => {
  const f = useCurrentFrame();
  const o = life(f, at, out, 1, 8);
  if (o <= 0) return null;
  const s = seed + boil(f);
  const rx = w / 2;
  const ry = w * 0.14;
  const x0 = cx - rx;
  const x1 = cx + rx;
  const bands = [0.36, 0.68];
  const p = (k: number) => prog(f, at + k * 4, 14);
  const dx = Math.sin(f * 1.9) * shake;
  return (
    <g opacity={o} transform={`translate(${dx} 0) rotate(${Math.sin(f * 1.3) * shake * 0.25} ${cx} ${top + h})`}>
      <path d={`M${x0} ${top} L${x0} ${top + h} A${rx} ${ry} 0 0 0 ${x1} ${top + h} L${x1} ${top} Z`}
        fill={TINT.blueSoft} opacity={p(3)} />
      <Stroke d={roughEllipse(cx, top, rx, ry, s + 't', 3, 1.04)} p={p(0)} color={color} w={STROKE.bold} />
      <Stroke d={roughLine(x0, top, x0, top + h, s + 'l', 2, 0.4)} p={p(1)} color={color} w={STROKE.bold} />
      <Stroke d={roughLine(x1, top, x1, top + h, s + 'r', 2, 0.4)} p={p(1)} color={color} w={STROKE.bold} />
      {[...bands, 1].map((b, i) => (
        <Stroke key={i} d={`M${x0} ${top + h * b} A${rx} ${ry} 0 0 0 ${x1} ${top + h * b}`} p={p(2 + i)} color={color}
          w={i === bands.length ? STROKE.bold : STROKE.thin} />
      ))}
      {label ? (
        <text x={cx} y={top + h * 0.55} textAnchor="middle" fontFamily={FONT.note} fontWeight={700}
          fontSize={Math.max(36, w * 0.2)} fill={C.ink} opacity={prog(f, at + 18, 8)}>
          {label}
        </text>
      ) : null}
    </g>
  );
};

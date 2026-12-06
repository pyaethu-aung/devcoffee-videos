import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {inOutE, lerp, outE, prog} from '../motion';
import {K, KFONT, KMOTION, KSURF, KTYPE} from './tokens';
import {appear, From} from './appear';

type Timed = {at: number; out?: number};

/**
 * A crisp white card with a soft shadow: a small caps `label` over a big mono `value`
 * (or any children). Slides in from a side. HTML; `x` = centre, `y` = top.
 * `w` is the minimum width: the card grows to fit its value and stays centred on x.
 * Put a <Tag> inside as a child to stamp it (positions are relative to the card).
 */
export const Card: React.FC<Timed & {
  x: number; y: number; w?: number; label?: string; value?: string; valueSize?: number;
  from?: From; exitTo?: From; tilt?: number; children?: React.ReactNode;
}> = ({at, out, x, y, w = 700, label, value, valueSize = KTYPE.value, from = 'below', exitTo = 'above', tilt = 0, children}) => {
  const f = useCurrentFrame();
  const a = appear(f, at, out, from, exitTo);
  if (!a.visible) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, minWidth: w, width: 'max-content', boxSizing: 'border-box', padding: '22px 34px 26px',
        background: K.paper, border: `2px solid ${KSURF.border}`, boxShadow: KSURF.shadow,
        opacity: a.opacity, transform: `translateX(-50%) ${a.transform} rotate(${tilt}deg)`, filter: a.filter,
      }}
    >
      {label ? (
        <div style={{fontFamily: KFONT.ui, fontWeight: 500, fontSize: KTYPE.label, letterSpacing: '0.2em', color: K.mute, textTransform: 'uppercase'}}>
          {label}
        </div>
      ) : null}
      {value ? (
        <div style={{fontFamily: KFONT.mono, fontWeight: 700, fontSize: valueSize, lineHeight: 1.12, color: K.ink, whiteSpace: 'nowrap'}}>{value}</div>
      ) : null}
      {children}
    </div>
  );
};

/**
 * Verdict tag. kind "stamp" = red outline, tilted (FALSE POSITIVE, TOO SLOW);
 * "block" = black box with white mono text (O(1), 10 bits/key); "yellow" = yellow box.
 * Settles from 1.4× to 1× quickly. HTML; (x, y) = top-left, or top-centre with anchor="center".
 */
export const Tag: React.FC<Timed & {
  text: string; x: number; y: number; kind?: 'stamp' | 'block' | 'yellow'; rotate?: number; size?: number; anchor?: 'left' | 'center';
}> = ({text, at, out = 1e9, x, y, kind = 'stamp', rotate, size, anchor = 'left'}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, KMOTION.stampIn, outE);
  const q = prog(f, out, KMOTION.exit);
  if (f < at - 1 || q >= 1) return null;
  const stamp = kind === 'stamp';
  const r = rotate ?? (stamp ? -6 : 0);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: Math.min(1, p * 2) * (1 - q),
        transform: `${anchor === 'center' ? 'translateX(-50%) ' : ''}rotate(${r}deg) scale(${lerp(1.4, 1, p)})`, transformOrigin: '50% 50%',
        ...(stamp
          ? {padding: '2px 20px', border: `7px solid ${K.red}`, borderRadius: 8, color: K.red, background: KSURF.tagBg,
              fontFamily: KFONT.display, fontSize: size ?? KTYPE.stamp, letterSpacing: '0.06em', lineHeight: 1.2}
          : {padding: '8px 24px', background: kind === 'block' ? K.ink : K.yellow, color: kind === 'block' ? KSURF.textOnInk : K.ink,
              fontFamily: KFONT.mono, fontWeight: 700, fontSize: size ?? KTYPE.panel, lineHeight: 1.2}),
      }}
    >
      {text}
    </div>
  );
};

/** top-left position of tile i in a grid */
export const tileGrid = (i: number, {cols, x0, y0, size = 128, gap = 20}: {cols: number; x0: number; y0: number; size?: number; gap?: number}) => ({
  x: x0 + (i % cols) * (size + gap),
  y: y0 + Math.floor(i / cols) * (size + gap),
});

/**
 * One rounded tile of a bit array / slot grid. Everything is driven by 0–1 values the video
 * derives from its event list: `show` (appear), `fill` (0 → grey "0", 1 → solid colour "1"),
 * `ringP` (a red/yellow ring around it). HTML; (x, y) = top-left.
 */
export const Tile: React.FC<{
  x: number; y: number; size?: number; index?: number | string; show?: number; fill?: number;
  off?: string; on?: string; fillColor?: string; ring?: string; ringP?: number; nudge?: number;
}> = ({x, y, size = 128, index, show = 1, fill = 0, off = '0', on = '1', fillColor = K.blue, ring = K.red, ringP = 0, nudge = 0}) => {
  if (show <= 0) return null;
  const digit = {position: 'absolute' as const, left: 0, right: 0, top: size * 0.22, textAlign: 'center' as const,
    fontFamily: KFONT.mono, fontWeight: 700, fontSize: KTYPE.tileDigit * (size / 128), lineHeight: 1.15};
  const idx = {position: 'absolute' as const, left: 10, top: 4, fontFamily: KFONT.mono, fontWeight: 500, fontSize: KTYPE.tileIndex};
  return (
    <div
      style={{
        position: 'absolute', left: x + nudge, top: y, width: size, height: size, boxSizing: 'border-box',
        background: K.paper, border: `3px solid ${KSURF.border}`, borderRadius: 14, boxShadow: KSURF.shadowSmall,
        opacity: Math.min(1, show * 1.5), transform: `translateY(${(1 - show) * 30}px)`,
      }}
    >
      {index !== undefined ? <div style={{...idx, color: K.mute}}>{index}</div> : null}
      <div style={{...digit, color: K.faint}}>{off}</div>
      {fill > 0 ? (
        <div style={{position: 'absolute', inset: -3, borderRadius: 14, background: fillColor, opacity: fill,
          transform: `scale(${0.85 + 0.15 * fill})`}}>
          {index !== undefined ? <div style={{...idx, left: 13, top: 7, color: KSURF.dimOnBlue}}>{index}</div> : null}
          <div style={{...digit, top: size * 0.22 + 3, color: KSURF.textOnInk}}>{on}</div>
        </div>
      ) : null}
      {ringP > 0 ? (
        <div style={{position: 'absolute', inset: -14, border: `8px solid ${ring}`, borderRadius: 22, opacity: ringP,
          transform: `scale(${1.15 - 0.15 * ringP})`}} />
      ) : null}
    </div>
  );
};

/** Dashed circle with a short mono label (a hash function, a step, a node). `active` 0–1 fills it. HTML; (x, y) = centre. */
export const Lens: React.FC<Timed & {x: number; y: number; size?: number; label: string; color?: string; active?: number}> = ({
  at, out, x, y, size = 150, label, color = K.blue, active = 0,
}) => {
  const f = useCurrentFrame();
  const a = appear(f, at, out, 'below', 'none', 40);
  if (!a.visible) return null;
  const r = size / 2 - 4;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: a.opacity, transform: a.transform}}>
      <svg width={size} height={size} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <circle cx={size / 2} cy={size / 2} r={r} fill={KSURF.lensFill} fillOpacity={active} stroke={color} strokeWidth={5}
          strokeDasharray="14 12" strokeDashoffset={-f * 0.4} />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: KFONT.mono, fontWeight: 700,
        fontSize: size * 0.33, color}}>{label}</div>
    </div>
  );
};

/**
 * Horizontal bar that grows from the left while its number counts up (latency, size, cost).
 * kind: ink (black, white text) · yellow · red. `grow` = final width fraction. HTML; (x, y) = top-left.
 */
export const Bar: React.FC<Timed & {
  x: number; y: number; w: number; h?: number; to: number; from?: number; dur?: number; grow?: number;
  format?: (n: number) => string; kind?: 'ink' | 'yellow' | 'red';
}> = ({at, out, x, y, w, h = 110, to, from = 0, dur = 36, grow = 1, format = (n) => Math.round(n).toLocaleString('en-US'), kind = 'ink'}) => {
  const f = useCurrentFrame();
  const a = appear(f, at, out, 'none', 'none');
  if (!a.visible) return null;
  const p = prog(f, at, dur, outE);
  const v = interpolate(p, [0, 1], [from, to]);
  const bg = kind === 'ink' ? K.ink : kind === 'red' ? K.red : K.yellow;
  const fg = kind === 'yellow' ? K.ink : KSURF.textOnInk;
  const minW = 340; // room for the number from the first frame, even on short bars
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: a.opacity}}>
      {/* the number rides inside the growing fill, so it is always on the bar colour */}
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: lerp(minW, Math.max(minW, w * grow), p), background: bg}}>
        <div style={{position: 'absolute', right: 28, top: 0, lineHeight: `${h}px`, fontFamily: KFONT.display, whiteSpace: 'nowrap',
          fontSize: KTYPE.bar, color: fg, fontVariantNumeric: 'tabular-nums'}}>{format(v)}</div>
      </div>
    </div>
  );
};

/** A document-style panel (white, shadow) with an optional small caps title; put <PanelRow>s inside. HTML; x = left, y = top. */
export const Panel: React.FC<Timed & {x: number; y: number; w: number; title?: string; from?: From; exitTo?: From; children?: React.ReactNode}> = ({
  at, out, x, y, w, title, from = 'below', exitTo = 'above', children,
}) => {
  const f = useCurrentFrame();
  const a = appear(f, at, out, from, exitTo);
  if (!a.visible) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '24px 34px 26px', background: K.paper,
      border: `2px solid ${KSURF.border}`, boxShadow: KSURF.shadow, opacity: a.opacity, transform: a.transform, filter: a.filter}}>
      {title ? <div style={{marginBottom: 10, fontFamily: KFONT.ui, fontWeight: 500, fontSize: KTYPE.label, letterSpacing: '0.16em',
        color: K.mute, textTransform: 'uppercase'}}>{title}</div> : null}
      {children}
    </div>
  );
};

/** One row in a Panel: a coloured square mark (+, −, ✓, ✗) and a short phrase. Appears at `at`. */
export const PanelRow: React.FC<{at: number; mark: string; text: string; color?: string}> = ({at, mark, text, color = K.blue}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 14, outE);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22, margin: '12px 0', fontFamily: KFONT.ui, fontWeight: 600,
      fontSize: KTYPE.panel, lineHeight: 1.2, color: K.ink, opacity: p, transform: `translateX(${(1 - p) * 30}px)`}}>
      <span style={{flex: 'none', width: 54, height: 54, borderRadius: 12, background: color, color: KSURF.textOnInk,
        fontFamily: KFONT.display, fontSize: 40, lineHeight: '54px', textAlign: 'center'}}>{mark}</span>
      <span>{text}</span>
    </div>
  );
};

/** Clean line-drawn database cylinder. HTML; (x, y) = centre, `size` = width. */
export const DbIcon: React.FC<Timed & {x: number; y: number; size?: number; color?: string}> = ({at, out, x, y, size = 260, color = K.ink}) => {
  const f = useCurrentFrame();
  const a = appear(f, at, out, 'below', 'none', 50);
  if (!a.visible) return null;
  const w = size;
  const h = size * 1.1;
  const sw = size * 0.05;
  const rx = w / 2 - sw;
  const ry = w * 0.16;
  const top = ry + sw;
  const bot = h - ry - sw;
  const band = (yy: number) => `M ${sw} ${yy} A ${rx} ${ry} 0 0 0 ${w - sw} ${yy}`;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: a.opacity, transform: a.transform}}>
      <g fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round">
        <ellipse cx={w / 2} cy={top} rx={rx} ry={ry} fill={K.paper} />
        <path d={`M ${sw} ${top} L ${sw} ${bot}`} />
        <path d={`M ${w - sw} ${top} L ${w - sw} ${bot}`} />
        <path d={band(top + (bot - top) / 3)} />
        <path d={band(top + (2 * (bot - top)) / 3)} />
        <path d={band(bot)} />
      </g>
    </svg>
  );
};

/** Straight connector that draws itself from (x1,y1) to (x2,y2), with an arrowhead. World px. */
export const Line: React.FC<Timed & {x1: number; y1: number; x2: number; y2: number; dur?: number; color?: string; width?: number; head?: boolean; dashed?: boolean}> = ({
  at, out = 1e9, x1, y1, x2, y2, dur = 18, color = K.ink, width = 6, head = true, dashed = false,
}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, dur, inOutE);
  const q = prog(f, out, KMOTION.exit);
  if (p <= 0 || q >= 1) return null;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = lerp(x1, x2, p);
  const hy = lerp(y1, y2, p);
  const s = 22;
  const wing = (d: number) => `${hx - s * Math.cos(ang + d)},${hy - s * Math.sin(ang + d)}`;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - q}}>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '4 16' : undefined} />
      {head && p > 0.85 ? <polyline points={`${wing(0.5)} ${hx},${hy} ${wing(-0.5)}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
};

/** A dot that travels from (x1,y1) to (x2,y2) between `at` and `at + dur` (a hash, a request, a packet). World px. */
export const Dot: React.FC<{at: number; dur?: number; x1: number; y1: number; x2: number; y2: number; color?: string; size?: number; hold?: number}> = ({
  at, dur = 24, x1, y1, x2, y2, color = K.blue, size = 44, hold = 6,
}) => {
  const f = useCurrentFrame();
  if (f < at || f > at + dur + hold + 8) return null;
  const t = prog(f, at, dur, inOutE);
  const fade = 1 - prog(f, at + dur + hold, 8);
  return (
    <div style={{position: 'absolute', left: lerp(x1, x2, t) - size / 2, top: lerp(y1, y2, t) - size / 2, width: size, height: size,
      borderRadius: '50%', background: color, boxShadow: `0 0 0 8px ${KSURF.halo}`, opacity: fade}} />
  );
};

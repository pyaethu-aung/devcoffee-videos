import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {prog} from '../motion';
import {ppop} from './PlayfulVideo';
import {P, PFONT, PLINE, PMOTION, PTINT, PTYPE} from './tokens';

/* Every object pops in at `at` (spring with a little overshoot) and holds still. (x, y) = centre unless noted.
   An optional `out` shrinks it away. */

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** chunky surface: thick ink outline + hard shadow */
export const pchunky = (fill: string = P.card, shadow: number = PLINE.shadow): React.CSSProperties => ({
  background: fill, border: `${PLINE.outline}px solid ${P.ink}`, borderRadius: PLINE.radius,
  boxShadow: `${shadow}px ${shadow}px 0 ${P.ink}`,
});

/** Pops its child in at `at` (scale 0.5 → 1 with overshoot), optionally out at `out`. (x, y) = centre. */
export const PPop: React.FC<{at: number; out?: number; x: number; y: number; rotate?: number; children: React.ReactNode}> = ({
  at, out = 1e9, x, y, rotate = 0, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = ppop(f, at, fps);
  const q = prog(f, out, 8);
  if (f < at || q >= 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 2) * (1 - q),
      transform: `translate(-50%, -50%) scale(${(0.5 + 0.5 * p) * (1 - 0.4 * q)}) rotate(${rotate}deg)`}}>
      {children}
    </div>
  );
};

/** A white card (w × h). Children are positioned inside it. */
export const PCard: React.FC<{at: number; out?: number; x: number; y: number; w: number; h: number; fill?: string;
  children?: React.ReactNode}> = ({at, out, x, y, w, h, fill = P.card, children}) => (
  <PPop at={at} out={out} x={x} y={y}>
    <div style={{position: 'relative', width: w, height: h, ...pchunky(fill)}}>{children}</div>
  </PPop>
);

/** A quoted name in a chip: "alice". `fill` marks a second item (e.g. P.yellow). */
export const PName: React.FC<{text: string; at: number; out?: number; x: number; y: number; fill?: string}> = ({
  text, at, out, x, y, fill = P.card}) => (
  <PPop at={at} out={out} x={x} y={y}>
    <div style={{...pchunky(fill), borderRadius: 18, padding: '14px 52px', fontFamily: PFONT.mono, fontWeight: 700,
      fontSize: PTYPE.name, color: P.ink, whiteSpace: 'nowrap'}}>"{text}"</div>
  </PPop>
);

/** Small grey line of text ("all bits start at 0"). */
export const PHint: React.FC<{text: string; at: number; out?: number; x: number; y: number}> = ({text, at, out, x, y}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 8) * (1 - prog(f, out ?? 1e9, 8));
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: p, whiteSpace: 'nowrap',
      fontFamily: PFONT.ui, fontWeight: 600, fontSize: PTYPE.hint, color: P.mute}}>{text}</div>
  );
};

/* ---------- slots (bits, buckets) ---------- */

/** `counts`: for slots that hold a number (counters, queue depth): each change as {f, to}, in any order; replaces on/flipAt/offAt */
export type PSlot = {on?: boolean; flipAt?: number; offAt?: number; ring?: string; ringAt?: number; counts?: {f: number; to: number}[]};

/** Layout of a PBits card: where the card is and where each slot sits (for cables). (x, y) = card's top-left. */
export const pbitsLayout = ({x, y, n, cols, cell = 104, gap = 10}: {x: number; y: number; n: number; cols: number; cell?: number; gap?: number}) => {
  const pad = 26;
  const head = 56;
  const rowH = cell + 44; // cell + index line
  const rows = Math.ceil(n / cols);
  const w = pad * 2 + cols * cell + (cols - 1) * gap;
  const h = head + rows * rowH + pad - 14;
  const slot = (i: number) => ({x: x + pad + (i % cols) * (cell + gap), y: y + head + Math.floor(i / cols) * rowH});
  return {x, y, w, h, cell, slot, center: (i: number) => ({x: slot(i).x + cell / 2, y: slot(i).y + cell / 2}),
    top: (i: number) => ({x: slot(i).x + cell / 2, y: y})};
};

/**
 * One slot: cream "0", or green "1" once `flipAt` has passed (it pops); back to "0" from `offAt` (it pops again).
 * With `counts` it shows any number: cream "0", green from 1 up, popping on every change. A ring (red / yellow / green) marks it.
 */
export const PSlotCell: React.FC<{i: number; slot: PSlot; size: number}> = ({i, slot, size}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const off = slot.offAt !== undefined && f >= slot.offAt;
  const change = slot.counts?.filter((c) => c.f <= f).reduce((a, c) => (c.f >= a.f ? c : a), {f: -1e9, to: 0});
  const flipAt = change ? change.f : off ? (slot.offAt as number) : (slot.flipAt ?? -1e9);
  const value = change ? change.to : !off && (!!slot.on || (slot.flipAt !== undefined && f >= slot.flipAt)) ? 1 : 0;
  const on = value > 0;
  const p = ppop(f, flipAt, fps, {damping: 10, stiffness: 300, mass: 0.5});
  const bump = f >= flipAt && f < flipAt + 24 ? 1 + 0.15 * Math.sin(Math.min(1, p) * Math.PI) : 1;
  const r = slot.ring && f >= (slot.ringAt ?? 0) ? ppop(f, slot.ringAt ?? 0, fps) : 0;
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      {r > 0 ? (
        <div style={{position: 'absolute', inset: -9, border: `6px solid ${slot.ring}`, borderRadius: 18,
          transform: `scale(${0.7 + 0.3 * r})`, opacity: Math.min(1, r * 2)}} />
      ) : null}
      <div style={{position: 'absolute', inset: 0, background: on ? P.green : P.cell, border: `${PLINE.outline}px solid ${P.ink}`,
        borderRadius: 14, boxShadow: `4px 4px 0 ${P.ink}`, transform: `scale(${bump})`, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontFamily: PFONT.mono, fontWeight: 800, fontSize: PTYPE.bit, color: on ? P.white : P.ink}}>
        {value}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: size + 4, textAlign: 'center', fontFamily: PFONT.mono,
        fontWeight: 500, fontSize: PTYPE.bitIndex, color: P.mute}}>{i}</div>
    </div>
  );
};

/** A card of slots with a mono label ("BLOOM FILTER · 16 bits"). Slots pop in one after another. */
export const PBits: React.FC<{layout: ReturnType<typeof pbitsLayout>; n: number; at: number; label?: string;
  slot?: (i: number) => PSlot}> = ({layout, n, at, label, slot = () => ({})}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = ppop(f, at, fps);
  if (f < at) return null;
  return (
    <div style={{position: 'absolute', left: layout.x, top: layout.y, width: layout.w, height: layout.h, transformOrigin: '50% 50%',
      transform: `scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 2)}}>
      <div style={{position: 'absolute', inset: 0, ...pchunky()}} />
      {label ? (
        <div style={{position: 'absolute', left: 28, top: 12, fontFamily: PFONT.mono, fontWeight: 700, fontSize: PTYPE.label,
          color: P.mute, whiteSpace: 'nowrap'}}>{label}</div>
      ) : null}
      {Array.from({length: n}, (_, i) => {
        const s = layout.slot(i);
        const q = ppop(f, at + 4 + i, fps);
        return (
          <div key={i} style={{position: 'absolute', left: s.x - layout.x, top: s.y - layout.y, transform: `scale(${0.4 + 0.6 * q})`,
            opacity: Math.min(1, q * 2)}}>
            <PSlotCell i={i} slot={slot(i)} size={layout.cell} />
          </div>
        );
      })}
    </div>
  );
};

/* ---------- characters ---------- */

/**
 * A round character with googly eyes and a label (a hash function: "h1"). It blinks now and then, hops at
 * `hopAt`, and its pupils look toward `look` (a point on the canvas). (x, y) = centre of the body; 120 px wide.
 */
export const PHash: React.FC<{x: number; y: number; color: string; label: string; at: number; hopAt?: number;
  look?: {x: number; y: number}; seed?: number}> = ({x, y, color, label, at, hopAt = -1e9, look, seed = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = ppop(f, at, fps);
  if (f < at) return null;
  const hop = f >= hopAt && f < hopAt + 18 ? Math.sin(((f - hopAt) / 18) * Math.PI) * 22 : 0;
  const blink = (f + seed * 41) % 110 < 4;
  const dx = look ? Math.max(-1, Math.min(1, (look.x - x) / 300)) * 5 : 0;
  const dy = look ? Math.max(-1, Math.min(1, (look.y - y) / 300)) * 5 : 0;
  const d = 120;
  return (
    <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2 - hop, width: d, height: d + 24,
      transform: `scale(${0.5 + 0.5 * p})`, opacity: Math.min(1, p * 2)}}>
      {/* feet */}
      <div style={{position: 'absolute', left: d * 0.22, top: d - 12, width: 30, height: 22, borderRadius: 8, background: P.ink}} />
      <div style={{position: 'absolute', left: d * 0.53, top: d - 12, width: 30, height: 22, borderRadius: 8, background: P.ink}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: d, height: d, borderRadius: '50%', background: color,
        border: `${PLINE.outline}px solid ${P.ink}`, boxShadow: `5px 5px 0 ${P.ink}`}} />
      {[0.33, 0.67].map((k, i) => (
        <div key={i} style={{position: 'absolute', left: d * k - 15, top: d * 0.3 - (blink ? 3 : 15), width: 30, height: blink ? 6 : 30,
          borderRadius: 15, background: P.white, border: `4px solid ${P.ink}`}}>
          {blink ? null : (
            <div style={{position: 'absolute', left: 7 + dx, top: 7 + dy, width: 12, height: 12, borderRadius: '50%', background: P.ink}} />
          )}
        </div>
      ))}
      <div style={{position: 'absolute', left: 0, width: d, top: d * 0.55, textAlign: 'center', fontFamily: PFONT.mono,
        fontWeight: 800, fontSize: 30, color: P.ink}}>{label}</div>
    </div>
  );
};

/** A curved cable from a character to a slot, drawn out over PMOTION.cable frames from `at`; fades at `out`. */
export const PCable: React.FC<{from: {x: number; y: number}; to: {x: number; y: number}; color: string; at: number; out?: number}> = ({
  from, to, color, at, out = 1e9}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const fade = prog(f, out, 6);
  if (f < at || fade >= 1) return null;
  const t = prog(f, at, PMOTION.cable);
  const my = (to.y - from.y) * 0.55;
  const d = `M ${from.x} ${from.y} C ${from.x} ${from.y + my}, ${to.x} ${to.y - my}, ${to.x} ${to.y}`;
  const dash = {strokeDasharray: 1, strokeDashoffset: 1 - t};
  return (
    <svg width={width} height={height} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none',
      opacity: 1 - fade}}>
      <path d={d} pathLength={1} fill="none" stroke={P.ink} strokeWidth={PLINE.cable + 6} strokeLinecap="round" {...dash} />
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={PLINE.cable} strokeLinecap="round" {...dash} />
    </svg>
  );
};

/**
 * A database with a face. Calm until `stressAt`, then squinting with a zigzag mouth and sweat drops.
 * (x, y) = centre; `size` = width.
 */
export const PDatabase: React.FC<{x: number; y: number; size?: number; at: number; stressAt?: number}> = ({
  x, y, size = 300, at, stressAt = 1e9}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = ppop(f, at, fps);
  if (f < at) return null;
  const stressed = f >= stressAt;
  const drop = (side: number, phase: number) => {
    const k = ((f - stressAt + phase) % 36) / 36;
    return stressed ? (
      <path key={side} d={`M ${side} ${88 + k * 40} q -7 12 0 16 q 7 -4 0 -16 z`} fill={P.blue} stroke={P.ink} strokeWidth={2.5}
        opacity={1 - k} />
    ) : null;
  };
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size * 0.6, width: size, height: size * 1.2,
      transform: `scale(${0.5 + 0.5 * p})`, opacity: Math.min(1, p * 2)}}>
      <svg width={size} height={size * 1.2} viewBox="0 0 200 240" style={{overflow: 'visible'}}>
        <path d="M 26 46 V 196 A 74 24 0 0 0 174 196 V 46 Z" transform="translate(6 6)" fill={P.ink} />
        <g stroke={P.ink} strokeWidth={5} strokeLinejoin="round">
          <path d="M 26 46 V 196 A 74 24 0 0 0 174 196 V 46" fill={P.orange} />
          <path d="M 26 100 A 74 24 0 0 0 174 100" fill="none" />
          <path d="M 26 150 A 74 24 0 0 0 174 150" fill="none" />
          <ellipse cx={100} cy={46} rx={74} ry={24} fill={P.orangeLight} />
        </g>
        {stressed ? (
          <g stroke={P.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <polyline points="66,112 82,120 66,128" />
            <polyline points="134,112 118,120 134,128" />
            <polyline points="76,146 84,140 92,146 100,140 108,146 116,140 124,146" />
          </g>
        ) : (
          <g>
            <circle cx={78} cy={120} r={9} fill={P.white} stroke={P.ink} strokeWidth={4} />
            <circle cx={122} cy={120} r={9} fill={P.white} stroke={P.ink} strokeWidth={4} />
            <circle cx={79} cy={121} r={4} fill={P.ink} />
            <circle cx={123} cy={121} r={4} fill={P.ink} />
            <path d="M 86 142 Q 100 152 114 142" stroke={P.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          </g>
        )}
        {drop(24, 0)}
        {drop(178, 18)}
      </svg>
    </div>
  );
};

/**
 * A small speech bubble that flies from `from` to `to` over `dur` frames, then is gone ("taken?").
 * `stay`: it stops at `to` and stays (a request that is stopped there).
 */
export const PBubble: React.FC<{text: string; at: number; dur?: number; from: {x: number; y: number}; to: {x: number; y: number};
  fill?: string; stay?: boolean}> = ({text, at, dur = 40, from, to, fill = P.card, stay}) => {
  const f = useCurrentFrame();
  if (f < at || (!stay && f > at + dur)) return null;
  const t = stay ? 1 - Math.pow(1 - Math.min(1, (f - at) / dur), 2) : (f - at) / dur;
  const o = stay ? Math.min(1, (f - at) / (dur * 0.12)) : interpolate(t, [0, 0.12, 0.85, 1], [0, 1, 1, 0], clampX);
  return (
    <div style={{position: 'absolute', left: from.x + (to.x - from.x) * t, top: from.y + (to.y - from.y) * t,
      transform: 'translate(-50%, -50%)', opacity: o, background: fill, border: `4px solid ${P.ink}`, borderRadius: 999,
      boxShadow: `4px 4px 0 ${P.ink}`, padding: '4px 18px', fontFamily: PFONT.mono, fontWeight: 700, fontSize: PTYPE.bubble,
      color: P.ink, whiteSpace: 'nowrap'}}>{text}</div>
  );
};

/** Black pill with a number that counts up ("11,374,750 lookups"). */
export const PCounter: React.FC<{x: number; y: number; at: number; to: number; dur: number; unit?: string; from?: number}> = ({
  x, y, at, to, dur, unit = '', from = 0}) => {
  const f = useCurrentFrame();
  const t = prog(f, at, dur, (v) => 1 - Math.pow(1 - v, 2));
  const n = Math.round(from + (to - from) * t);
  return (
    <PPop at={at} x={x} y={y}>
      <div style={{background: P.black, borderRadius: 14, padding: '12px 34px', fontFamily: PFONT.mono, fontWeight: 700,
        fontSize: PTYPE.counter, color: P.white, whiteSpace: 'nowrap', boxShadow: `${PLINE.shadow}px ${PLINE.shadow}px 0 ${P.ink}`}}>
        {n.toLocaleString('en-US')}{unit ? ` ${unit}` : ''}
      </div>
    </PPop>
  );
};

/** Yellow round badge ("?"). */
export const PBadge: React.FC<{x: number; y: number; at: number; text?: string; size?: number}> = ({x, y, at, text = '?', size = 110}) => (
  <PPop at={at} x={x} y={y} rotate={8}>
    <div style={{width: size, height: size, borderRadius: '50%', background: P.yellow, border: `${PLINE.outline}px solid ${P.ink}`,
      boxShadow: `5px 5px 0 ${P.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: PFONT.ui,
      fontWeight: 800, fontSize: size * 0.62, color: P.ink, lineHeight: 1}}>{text}</div>
  </PPop>
);

/** A tilted verdict banner that slams in: red "DEFINITELY NOT", amber "PROBABLY YES". `small` for a tag ("SLOW"). */
export const PBanner: React.FC<{text: string; x: number; y: number; at: number; color?: string; rotate?: number; small?: boolean}> = ({
  text, x, y, at, color = P.red, rotate = -4, small}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const p = ppop(f, at, fps, PMOTION.slam);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${1.6 - 0.6 * p})`,
      opacity: Math.min(1, p * 2.5), background: color, border: `${PLINE.outline}px solid ${P.ink}`, borderRadius: small ? 12 : 16,
      boxShadow: `${PLINE.shadow}px ${PLINE.shadow}px 0 ${P.ink}`, padding: small ? '6px 26px' : '16px 46px', fontFamily: PFONT.ui,
      fontWeight: 800, fontSize: small ? PTYPE.tag : PTYPE.banner, color: P.white, whiteSpace: 'nowrap', letterSpacing: '0.01em'}}>
      {text}
    </div>
  );
};

/** Black mono pill with a short fact ("~10 bits per name, no names stored"). */
export const PNote: React.FC<{text: string; x: number; y: number; at: number; light?: boolean}> = ({text, x, y, at, light}) => (
  <PPop at={at} x={x} y={y}>
    <div style={{background: light ? P.card : P.black, border: light ? `4px solid ${P.ink}` : undefined, borderRadius: 14,
      padding: '10px 28px', fontFamily: light ? PFONT.ui : PFONT.mono, fontWeight: 700, fontSize: PTYPE.note,
      color: light ? P.ink : P.white, whiteSpace: 'nowrap', boxShadow: light ? `5px 5px 0 ${P.ink}` : undefined}}>{text}</div>
  </PPop>
);

/** A tinted summary card: a rule in bold, a small line under it ("any 0 bit = NO" / "always correct"). */
export const PSummary: React.FC<{title: string; sub?: string; tone?: 'green' | 'yellow' | 'red' | 'blue'; x: number; y: number;
  at: number; w?: number}> = ({title, sub, tone = 'green', x, y, at, w = 620}) => {
  const subColor = {green: P.greenDark, yellow: P.amber, red: P.red, blue: P.blue}[tone];
  return (
    <PPop at={at} x={x} y={y}>
      <div style={{width: w, ...pchunky(PTINT[tone]), padding: '22px 30px', textAlign: 'center'}}>
        <div style={{fontFamily: PFONT.ui, fontWeight: 700, fontSize: PTYPE.cardTitle, color: P.ink, lineHeight: 1.2}}>{title}</div>
        {sub ? <div style={{fontFamily: PFONT.ui, fontWeight: 700, fontSize: 30, color: subColor, marginTop: 4}}>{sub}</div> : null}
      </div>
    </PPop>
  );
};

/**
 * A sign-up form: "Create account", a username field that types `typed` from `typeAt` over `typeDur`
 * frames (with a cursor), and a "checking…" spinner from `checkAt`. (x, y) = centre; 620 × 300.
 */
export const PSignup: React.FC<{x: number; y: number; at: number; typed: string; typeAt: number; typeDur?: number; checkAt?: number;
  title?: string; field?: string}> = ({x, y, at, typed, typeAt, typeDur = 30, checkAt = 1e9, title = 'Create account', field = 'username'}) => {
  const f = useCurrentFrame();
  const n = Math.round(typed.length * prog(f, typeAt, typeDur, (v) => v));
  const cursor = Math.floor(f / 15) % 2 === 0;
  const spin = ((f - checkAt) * 14) % 360;
  return (
    <PCard at={at} x={x} y={y} w={620} h={300}>
      <div style={{position: 'absolute', left: 40, top: 30, fontFamily: PFONT.ui, fontWeight: 700, fontSize: 40, color: P.ink}}>{title}</div>
      <div style={{position: 'absolute', left: 40, top: 92, fontFamily: PFONT.ui, fontWeight: 500, fontSize: 30, color: P.mute}}>{field}</div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 136, height: 84, background: P.cell, border: `4px solid ${P.ink}`,
        borderRadius: 14, display: 'flex', alignItems: 'center', paddingLeft: 22, fontFamily: PFONT.mono, fontWeight: 500, fontSize: 46,
        color: P.ink}}>
        {typed.slice(0, n)}
        <span style={{display: 'inline-block', width: 4, height: 48, marginLeft: 4, background: cursor ? P.ink : 'transparent'}} />
      </div>
      {f >= checkAt ? (
        <div style={{position: 'absolute', left: 40, top: 236, display: 'flex', alignItems: 'center', gap: 16, fontFamily: PFONT.mono,
          fontWeight: 500, fontSize: 30, color: P.mute}}>
          <svg width={36} height={36} viewBox="0 0 36 36" style={{transform: `rotate(${spin}deg)`}}>
            <path d="M 18 4 A 14 14 0 1 0 32 18" stroke={P.blue} strokeWidth={5} fill="none" strokeLinecap="round" />
          </svg>
          checking...
        </div>
      ) : null}
    </PCard>
  );
};

/**
 * A chunky horizontal bar for comparing amounts: a label above it ("1 % errors") and its value inside ("9.6 bits").
 * Its length is `value / max` of `w`, and it grows out over PMOTION.bar frames after popping in. It turns `hlColor`
 * (default yellow) from `hlAt`. (x, y) = the bar's left end, vertical centre.
 */
export const PBar: React.FC<{x: number; y: number; w: number; value: number; max: number; label: string; valueText: string;
  at: number; fill?: string; hlAt?: number; hlColor?: string}> = ({
  x, y, w, value, max, label, valueText, at, fill = P.card, hlAt = 1e9, hlColor = P.yellow}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const p = ppop(f, at, fps);
  const grow = prog(f, at, PMOTION.bar, (v) => 1 - Math.pow(1 - v, 3));
  const hl = f >= hlAt;
  const bump = hl && f < hlAt + 20 ? 1 + 0.06 * Math.sin(((f - hlAt) / 20) * Math.PI) : 1;
  const len = Math.max(PBAR_H, w * (value / max) * grow);
  return (
    <div style={{position: 'absolute', left: x, top: y - PBAR_H / 2, opacity: Math.min(1, p * 2)}}>
      <div style={{position: 'absolute', left: 4, top: -58, fontFamily: PFONT.ui, fontWeight: 700, fontSize: PTYPE.barLabel,
        color: P.ink, whiteSpace: 'nowrap'}}>{label}</div>
      <div style={{position: 'absolute', left: 0, top: 0, width: len, height: PBAR_H, ...pchunky(hl ? hlColor : fill),
        borderRadius: 18, transform: `scale(${bump})`, transformOrigin: '0% 50%', display: 'flex', alignItems: 'center',
        justifyContent: 'flex-end', paddingRight: 22, boxSizing: 'border-box', fontFamily: PFONT.mono, fontWeight: 800,
        fontSize: PTYPE.barValue, color: P.ink, whiteSpace: 'nowrap', overflow: 'hidden'}}>
        <span style={{opacity: prog(f, at + PMOTION.bar - 4, 6)}}>{valueText}</span>
      </div>
    </div>
  );
};
const PBAR_H = 92;

import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, MOTION, TYPE} from '../theme';
import {life, outE, prog} from '../motion';

/**
 * The one sentence on screen. Words land one by one with a vertical blur.
 * Wrap ONE key word in *asterisks* → a yellow highlighter swipes behind it.
 * HTML (place it in the world, not inside an <svg>). `y` is the top of the block.
 */
export const Say: React.FC<{
  text: string; at: number; out?: number; x?: number; y: number; w?: number; size?: number;
  color?: string; font?: string; weight?: number; align?: 'center' | 'left'; rotate?: number;
}> = ({
  text, at, out = 1e9, x = 540, y, w = 940, size = TYPE.sentence, color = C.ink, font = FONT.marker,
  weight = 700, align = 'center', rotate = 0,
}) => {
  const f = useCurrentFrame();
  if (f < at - 1 || f > out + 20) return null;
  const words = text.split(' ');
  const st = MOTION.wordStagger;
  const landed = at + words.length * st + 8;
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: align,
        fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.12, color,
        transform: `rotate(${rotate}deg)`,
      }}
    >
      {words.map((raw, i) => {
        const hl = raw.startsWith('*');
        const word = raw.replace(/\*/g, '');
        const p = prog(f, at + i * st, MOTION.wordIn, outE);
        const q = prog(f, out + i * 1.5, 9);
        const h = hl ? prog(f, landed, MOTION.highlightIn) : 0;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block', position: 'relative', margin: '0 0.12em', whiteSpace: 'nowrap',
              opacity: p * (1 - q),
              transform: `translateY(${(1 - p) * 46 - q * 36}px) scaleY(${1 + (1 - p) * 0.25})`,
              filter: `blur(${(1 - p) * 9 + q * 12}px)`,
            }}
          >
            {hl ? (
              <span
                style={{
                  position: 'absolute', left: '-0.08em', right: '-0.08em', top: '0.5em', bottom: '0.02em',
                  background: C.hl, transform: `scaleX(${h}) skewX(-8deg)`, transformOrigin: '0 50%',
                  borderRadius: 6, zIndex: -1,
                }}
              />
            ) : null}
            <span style={{position: 'relative'}}>{word}</span>
          </span>
        );
      })}
    </div>
  );
};

/**
 * Reveals its children left→right like a pen writing them.
 * (x, y) is the centre (anchor="center") or left-middle (anchor="left"). HTML.
 */
export const WriteOn: React.FC<{
  at: number; out?: number; x: number; y: number; dur?: number; rotate?: number;
  anchor?: 'center' | 'left'; style?: React.CSSProperties; children: React.ReactNode;
}> = ({at, out = 1e9, x, y, dur = 14, rotate = -2, anchor = 'center', style, children}) => {
  const f = useCurrentFrame();
  const o = life(f, at, out, 1, 8);
  if (o <= 0) return null;
  const p = prog(f, at, dur, outE);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, lineHeight: 1,
        transform: `translate(${anchor === 'center' ? '-50%' : '0'}, -50%) rotate(${rotate}deg)`,
        clipPath: `inset(-60% ${(1 - p) * 100}% -60% -10%)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Handwritten annotation (Caveat) that writes on. HTML. */
export const Note: React.FC<{
  text: string; at: number; out?: number; x: number; y: number; size?: number; color?: string;
  dur?: number; rotate?: number; weight?: number; anchor?: 'center' | 'left'; font?: string;
}> = ({text, at, out, x, y, size = TYPE.note, color = C.ink2, dur, rotate, weight = 700, anchor, font = FONT.note}) => (
  <WriteOn at={at} out={out} x={x} y={y} dur={dur} rotate={rotate} anchor={anchor}
    style={{fontFamily: font, fontWeight: weight, fontSize: size, color}}>
    {text}
  </WriteOn>
);

/** Big live number that counts from `from` to `to` (tabular digits, so it never jitters). HTML. */
export const Counter: React.FC<{
  from?: number; to: number; at: number; dur: number; out?: number; y: number; x?: number; w?: number;
  size?: number; color?: string; format?: (n: number) => string;
}> = ({
  from = 0, to, at, dur, out = 1e9, y, x = 540, w = 1000, size = TYPE.counter, color = C.red,
  format = (n) => Math.round(n).toLocaleString('en-US'),
}) => {
  const f = useCurrentFrame();
  const o = life(f, at, out);
  if (o <= 0) return null;
  const v = interpolate(f, [at, at + dur], [from, to], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 3),
  });
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2, width: w, top: y, textAlign: 'center', fontFamily: FONT.marker,
        fontWeight: 700, fontSize: size, color, fontVariantNumeric: 'tabular-nums', opacity: o,
      }}
    >
      {format(v)}
    </div>
  );
};

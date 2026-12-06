import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {inE, outE, prog} from '../motion';
import {WriteOn} from '../components/Text';
import {K, KFONT, KMOTION, KTYPE} from './tokens';
import {appear} from './appear';

/**
 * The one sentence on screen, in heavy display type. Words rise in one by one;
 * ONE *key* word gets a yellow bar swept behind it. HTML; `x` is the LEFT edge, `y` the top.
 * align: left (default), right or center within width `w`.
 */
export const Headline: React.FC<{
  text: string; at: number; out?: number; x?: number; y: number; w?: number; size?: number;
  align?: 'left' | 'right' | 'center'; color?: string;
}> = ({text, at, out = 1e9, x = 80, y, w, size = KTYPE.headline, align = 'left', color = K.ink}) => {
  const f = useCurrentFrame();
  const {width} = useVideoConfig();
  if (f < at - 1 || f > out + KMOTION.wordOut + 12) return null;
  const words = text.split(' ');
  const st = KMOTION.wordStagger;
  const landed = at + words.length * st + 6;
  // the whole exit finishes within wordOut + 4 frames however long the sentence, so the next headline never overlaps
  const outSt = Math.min(1.5, 4 / words.length);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w ?? width - 2 * x, textAlign: align,
        fontFamily: KFONT.display, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.01em', color,
      }}
    >
      {words.map((raw, i) => {
        const hl = raw.startsWith('*');
        const word = raw.replace(/\*/g, '');
        const p = prog(f, at + i * st, KMOTION.wordIn, outE);
        const q = prog(f, out + i * outSt, KMOTION.wordOut, inE);
        const h = hl ? prog(f, landed, KMOTION.highlightIn) : 0;
        const b = (1 - p) * 8 + q * 8;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block', position: 'relative', margin: '0 0.1em', whiteSpace: 'nowrap',
              opacity: Math.min(1, p * 1.4) * (1 - q),
              transform: `translateY(${((1 - p) * 0.45 - q * 0.35) * size}px)`,
              filter: b > 0.3 ? `blur(${b.toFixed(2)}px)` : undefined,
            }}
          >
            {hl ? (
              <span
                style={{
                  position: 'absolute', left: '-0.06em', right: '-0.06em', top: '0.52em', bottom: '0.02em',
                  background: K.yellow, transform: `scaleX(${h})`, transformOrigin: '0 50%', zIndex: -1,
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

/** Small spaced capitals (Inter) naming a thing: "DATABASE LOOKUP". HTML; (x, y) = left/top. */
export const Label: React.FC<{
  text: string; at: number; out?: number; x: number; y: number; color?: string; size?: number;
  align?: 'left' | 'center' | 'right';
}> = ({text, at, out, x, y, color = K.ink, size = KTYPE.label, align = 'left'}) => {
  const f = useCurrentFrame();
  const a = appear(f, at, out, 'below', 'none', 16);
  if (!a.visible) return null;
  const shift = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontFamily: KFONT.ui, fontWeight: 500,
        fontSize: size, letterSpacing: '0.16em', textTransform: 'uppercase', color, opacity: a.opacity,
        transform: `translateX(${shift}) ${a.transform}`,
      }}
    >
      {text}
    </div>
  );
};

/** Blue handwritten aside (Caveat) that writes itself on. HTML; (x, y) = centre (or left-middle). */
export const Hand: React.FC<{
  text: string; at: number; out?: number; x: number; y: number; size?: number; color?: string;
  rotate?: number; anchor?: 'center' | 'left';
}> = ({text, at, out, x, y, size = KTYPE.hand, color = K.blue, rotate = -2, anchor = 'center'}) => (
  <WriteOn at={at} out={out} x={x} y={y} dur={20} rotate={rotate} anchor={anchor}
    style={{fontFamily: KFONT.hand, fontWeight: 600, fontSize: size, color}}>
    {text}
  </WriteOn>
);

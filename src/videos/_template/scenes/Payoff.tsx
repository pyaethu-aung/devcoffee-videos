import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Hand, Headline, KTYPE, Tile, prog, sec, tileGrid, useBeat} from '../../../style';

/* Storyboard beat 2 · area y zone–2×zone. A diagram that changes in place: tiles fill one at a time
   (state derived from an event list), then the closing line holds to the end. */
const FILLS = [{tile: 1, f: 40}, {tile: 3, f: 58}, {tile: 4, f: 76}]; // frames relative to the beat

export const Payoff: React.FC<{cx: number; zone: number}> = ({cx, zone}) => {
  const f = useCurrentFrame();
  const {start: s} = useBeat(2, {start: sec(8), end: sec(12)});
  if (f < s - 60) return null; // the headline starts landing while the camera arrives
  const size = 140;
  const gap = 20;
  const cols = 6;
  const x0 = cx - (cols * size + (cols - 1) * gap) / 2;
  const y0 = zone * 1.42;
  return (
    <>
      <Headline text="Fix it with *one idea*" at={s - 20} y={zone * 1.12} size={KTYPE.hero} align="center" />
      {Array.from({length: cols}, (_, i) => {
        const {x, y} = tileGrid(i, {cols, x0, y0, size, gap});
        const ev = FILLS.find((e) => e.tile === i);
        return (
          <Tile key={i} x={x} y={y} size={size} index={i} show={prog(f, s + 18 + i * 3, 14)} fill={ev ? prog(f, s + ev.f, 12) : 0} />
        );
      })}
      <Hand text="replace me with your topic" at={s + 84} x={cx} y={y0 + size + 90} />
    </>
  );
};

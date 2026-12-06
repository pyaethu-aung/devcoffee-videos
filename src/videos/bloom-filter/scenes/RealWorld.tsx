import React from 'react';
import {useCurrentFrame} from 'remotion';
import {DbIcon, Headline, KTYPE, Label, Line, Tile, prog, sec, tileGrid, useBeat} from '../../../style';
import {p} from './pace';

/* Beat 7 · real world + close. Who uses it → filter in RAM → arrow → disk; then the closing line. */
const PATTERN = [1, 0, 1, 1, 0, 1];

export const RealWorld: React.FC<{cx: number; top: number}> = ({cx, top}) => {
  const f = useCurrentFrame();
  const {start: s} = useBeat(7, {start: sec(43.7), end: sec(51.4)});
  const {start: e} = useBeat(8, {start: sec(51.4), end: sec(54.4)});
  if (f < s - 70 || f > e + 20) return null;
  const y = (v: number) => top + v;
  const size = 110;
  const gap = 18;
  const x0 = cx - (6 * size + 5 * gap) / 2;
  return (
    <>
      <Headline text="Used to skip *disk reads*" at={s - 20} out={s + p(98)} y={y(192)} />
      <Headline text="When it says *no*, it's right" at={s + p(110)} y={y(192)} size={KTYPE.hero} align="center" />
      <Label text="Cassandra · HBase · RocksDB" at={s + p(12)} x={cx} y={y(560)} align="center" />
      <Label text="Bloom filter · in RAM" at={s + p(60)} x={x0} y={y(660)} />
      {PATTERN.map((on, i) => (
        <Tile key={i} {...tileGrid(i, {cols: 6, x0, y0: y(710), size, gap})} size={size} show={prog(f, s + p(60) + i * 2, 14)} fill={on} />
      ))}
      <Line x1={cx} y1={y(845)} x2={cx} y2={y(915)} at={s + p(80)} />
      <DbIcon x={cx} y={y(1100)} size={300} at={s + p(95)} />
      <Label text="disk" at={s + p(110)} x={cx} y={y(1290)} align="center" />
    </>
  );
};

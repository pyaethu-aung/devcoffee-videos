import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Bar, Headline, Label, Tag, sec, useBeat} from '../../../style';
import {p} from './pace';

/* Beat 6 · memory vs accuracy. Three bars, one at a time; length follows bits per item
   (−ln p / (ln 2)²: 4.8, 9.6, 14.4). */
const ROWS = [
  {label: '10 % false positives', bits: 4.8, kind: 'ink' as const},
  {label: '1 % false positives', bits: 9.6, kind: 'yellow' as const},
  {label: '0.1 % false positives', bits: 14.4, kind: 'ink' as const},
];

export const Tradeoff: React.FC<{cx: number; top: number}> = ({cx, top}) => {
  const f = useCurrentFrame();
  const {start: s} = useBeat(6, {start: sec(36), end: sec(43.7)});
  const {start: e} = useBeat(7, {start: sec(43.7), end: sec(51.4)});
  if (f < s - 70 || f > e + 20) return null;
  const y = (v: number) => top + v;
  const w = 900;
  const x = cx - w / 2;
  return (
    <>
      <Headline text="Tradeoff two: memory versus *errors*" at={s - 20} y={y(192)} />
      {ROWS.map((r, i) => (
        <React.Fragment key={i}>
          <Label text={r.label} at={s + p(40) + i * p(35)} x={x} y={y(560 + i * 250)} />
          <Bar x={x} y={y(612 + i * 250)} w={w} to={r.bits} grow={r.bits / 14.4} kind={r.kind}
            format={(n) => `${n.toFixed(1)} bits`} at={s + p(40) + i * p(35)} dur={30} />
        </React.Fragment>
      ))}
      <Tag text="≈ 10 bits per item → 1 %" kind="block" anchor="center" at={s + p(150)} x={cx} y={y(1340)} />
    </>
  );
};

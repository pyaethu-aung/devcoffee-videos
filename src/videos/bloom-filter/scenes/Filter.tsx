import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Card, Dot, Hand, Headline, K, Label, Lens, Tag, Tile, prog, pulse, sec, tileGrid, useBeat} from '../../../style';
import {p} from './pace';

/* Beats 2–5 · the filter area. One bit array (12 tiles) and three hash lenses stay put; the card above
   changes per beat, dots carry each hash to its bit, and all bit/ring state comes from event lists. */
const SIZE = 120;
const GAP = 18;
const COLS = 6;

export const Filter: React.FC<{cx: number; top: number}> = ({cx, top}) => {
  const f = useCurrentFrame();
  const {start: s2} = useBeat(2, {start: sec(6.5), end: sec(15)});
  const {start: s3} = useBeat(3, {start: sec(15), end: sec(21.5)});
  const {start: s4} = useBeat(4, {start: sec(21.5), end: sec(27)});
  const {start: s5} = useBeat(5, {start: sec(27), end: sec(36)});
  const {start: s6} = useBeat(6, {start: sec(36), end: sec(43.7)});
  if (f < s2 - 70 || f > s6 + p(20)) return null;

  const y = (v: number) => top + v;
  const x0 = cx - (COLS * SIZE + (COLS - 1) * GAP) / 2;
  const tile = (i: number) => tileGrid(i, {cols: COLS, x0, y0: y(1000), size: SIZE, gap: GAP});
  const lensX = [cx - 300, cx, cx + 300];
  const lensY = y(860);

  // one hash dot per (lens, bit); `at` = launch, it lands 20 frames later
  const hashes = (bits: number[], at: number) => bits.map((bit, k) => ({k, bit, at: at + k * p(12)}));
  const DOTS = [
    ...hashes([2, 5, 9], s2 + p(140)), // add alice
    ...hashes([0, 5, 7], s2 + p(186)), // add dave
    ...hashes([3, 5, 9], s3 + p(40)), // lookup bob
    ...hashes([2, 7, 9], s4 + p(30)), // lookup carol
    ...hashes([2, 5, 9], s5 + p(30)), // remove alice
  ];
  const land = (d: {at: number}) => d.at + 20;
  // bit events: set by alice and dave, cleared by removing alice
  const BITS = [
    ...DOTS.filter((d) => d.at < s3).map((d) => ({bit: d.bit, f: land(d), to: 1})),
    ...DOTS.filter((d) => d.at >= s5).map((d) => ({bit: d.bit, f: land(d), to: 0})),
  ];
  const fill = (i: number) => {
    const last = BITS.filter((e) => e.bit === i && e.f <= f).at(-1);
    if (!last) return 0;
    const p = prog(f, last.f, 12);
    return last.to ? p : 1 - p;
  };
  // rings: which tile the viewer should look at
  const RINGS = [
    {bit: 5, color: K.yellow, at: s2 + p(222), out: s3 - 8},
    {bit: 3, color: K.red, at: s3 + p(62), out: s4 - 12},
    {bit: 5, color: K.yellow, at: s3 + p(74), out: s4 - 12},
    {bit: 9, color: K.yellow, at: s3 + p(86), out: s4 - 12},
    {bit: 2, color: K.yellow, at: s4 + p(50), out: s5 - 12},
    {bit: 7, color: K.yellow, at: s4 + p(62), out: s5 - 12},
    {bit: 9, color: K.yellow, at: s4 + p(74), out: s5 - 12},
    {bit: 5, color: K.red, at: s5 + p(90), out: 1e9},
  ];
  const ring = (i: number) => {
    const r = RINGS.filter((e) => e.bit === i && f >= e.at && f < e.out + 8).at(-1);
    return r ? {color: r.color, p: prog(f, r.at, 10) * (1 - prog(f, r.out, 8))} : {color: K.red, p: 0};
  };
  const centreOf = (i: number) => ({x: tile(i).x + SIZE / 2, y: tile(i).y + SIZE / 2});
  const stamp = {x: 150, y: 150, rotate: -4, size: 48}; // across the card's bottom edge, clear of the value

  return (
    <>
      {/* one sentence at a time */}
      <Headline text="A Bloom filter: a small *bit array*" at={s2 - 20} out={s2 + p(76)} y={y(192)} />
      <Headline text="Three hash functions, set bits to *1*" at={s2 + p(92)} out={s3 - 14} y={y(192)} />
      <Headline text="One 0 bit → *definitely not* there" at={s3} out={s4 - 14} y={y(192)} />
      <Headline text="All 1s → *probably* there" at={s4} out={s5 - 14} y={y(192)} />
      <Headline text="Tradeoff one: can't *remove* names" at={s5} y={y(192)} />

      {/* the card above the filter changes per beat */}
      <Card label="add" value="alice" at={s2 + p(96)} out={s2 + p(168)} x={cx} y={y(530)} from="left" />
      <Card label="add" value="dave" at={s2 + p(176)} out={s3} x={cx} y={y(530)} />
      <Card label="lookup" value="bob" at={s3 + p(10)} out={s4} x={cx} y={y(530)}>
        <Tag text="DEFINITELY NOT" at={s3 + p(125)} {...stamp} />
      </Card>
      <Card label="lookup" value="carol" at={s4 + p(10)} out={s5} x={cx} y={y(530)}>
        <Tag text="FALSE POSITIVE" at={s4 + p(115)} {...stamp} />
      </Card>
      <Card label="remove" value="alice" at={s5 + p(10)} x={cx} y={y(530)} />

      {/* hash functions */}
      {lensX.map((lx, k) => (
        <Lens key={k} label={`h${k + 1}`} x={lx} y={lensY} at={s2 + p(110) + k * p(8)}
          active={Math.max(...DOTS.filter((d) => d.k === k).map((d) => pulse(f, d.at, 4, 18)))} />
      ))}

      {/* the bit array */}
      <Label text="12 bits · all 0" at={s2 + p(66)} out={s2 + p(130)} x={x0} y={y(948)} />
      {Array.from({length: 12}, (_, i) => {
        const r = ring(i);
        return (
          <Tile key={i} {...tile(i)} size={SIZE} index={i} show={prog(f, s2 + p(50) + i * 2, 14)} fill={fill(i)} ring={r.color} ringP={r.p} />
        );
      })}
      {DOTS.map((d, i) => (
        <Dot key={i} at={d.at} dur={20} x1={lensX[d.k]} y1={lensY} x2={centreOf(d.bit).x} y2={centreOf(d.bit).y} />
      ))}

      {/* notes under the array */}
      <Hand text="already 1 · shared" at={s2 + p(230)} out={s3 - 8} x={cx} y={y(1370)} />
      <Hand text="carol was never added" at={s4 + p(132)} out={s5 - 12} x={cx} y={y(1370)} />
      <Hand text="dave now looks missing" at={s5 + p(100)} x={cx} y={y(1370)} color={K.red} />
      <Tag text="counting Bloom filter = more memory" kind="block" anchor="center" size={38} at={s5 + p(165)} x={cx} y={y(1450)} />
    </>
  );
};

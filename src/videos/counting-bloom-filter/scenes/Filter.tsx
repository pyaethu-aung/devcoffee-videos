import React from 'react';
import {useCurrentFrame} from 'remotion';
import {P, PBanner, PBits, PCable, PHash, PHint, PName, PNote, PScene, PTitle, useBeat, useWordAt} from '../../../style';
import type {PSlot} from '../../../style';
import {ALICE, CAROL, CX, DAVE, ERIN, HASH_Y, HASHES, HINT_Y, NAME_Y, SLOTS, TAG_Y, VERDICT_Y, hashFoot, useCuts} from '../layout';

/* Beats 1–5: one 16-slot array that never moves: bits in beat 1, counters from beat 2. Each operation (OPS) sends a
   cable from every hash character to its slot; the slot changes when the cable lands. Counts and rings are event lists. */
const LAND = 12; // frames for a cable to reach its slot
const STEP = 12; // between two cables of one operation

export const Filter: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = useCuts();
  const {start: s1} = useBeat(1, {start: 8, end: 175});
  const {start: s2} = useBeat(2, {start: 207, end: 426});
  const {start: s3} = useBeat(3, {start: 459, end: 548});
  const {start: s4} = useBeat(4, {start: 591, end: 794});
  const {start: s5} = useBeat(5, {start: 825, end: 1100});
  const w1 = {remove: useWordAt(1, 'remove', s1 + 52), alice: useWordAt(1, 'alice', s1 + 65), missing: useWordAt(1, 'missing', s1 + 110)};
  const w2 = {swap: useWordAt(2, 'swap', s2 + 66), small: useWordAt(2, 'small', s2 + 100), alice: useWordAt(2, 'alice', s2 + 143),
    one: useWordAt(2, 'one', s2 + 165)};
  const w3 = {dave: useWordAt(3, 'dave', s3 + 8), share: useWordAt(3, 'share', s3 + 49)};
  const w4 = {remove: useWordAt(4, 'remove', s4 + 8), alice: useWordAt(4, 'alice', s4 + 20), subtract: useWordAt(4, 'subtract', s4 + 34),
    shared: useWordAt(4, 'shared', s4 + 85), dave: useWordAt(4, 'dave', s4 + 160), still: useWordAt(4, 'still', s4 + 180)};
  const w5 = {erin: useWordAt(5, 'erin', s5 + 38), carol: useWordAt(5, 'carol', s5 + 65), never: useWordAt(5, 'never', s5 + 78),
    all: useWordAt(5, 'all', s5 + 107), remove: useWordAt(5, 'remove', s5 + 155),
    missing: useWordAt(5, 'missing', s5 + 205)};
  if (f >= cuts.memory) return null;

  // operations: fire[k] = when h(k+1) hops and sends its cable; `to` = the counts once the cables land; `out` = cables go
  const OPS = [
    {slots: ALICE, to: [1, 1, 1], fire: [0, 1, 2].map((k) => w2.one - 6 + k * STEP), out: cuts.sharing - 6},
    {slots: DAVE, to: [1, 2, 1], fire: [w3.dave + 8, w3.share, w3.dave + 8 + STEP], out: cuts.removing - 6}, // the shared slot last
    {slots: ALICE, to: [0, 1, 0], fire: [w4.subtract, w4.shared, w4.subtract + STEP], out: w4.dave - 12},
    {slots: ERIN, to: [1, 1, 1], fire: [0, 1, 2].map((k) => w5.erin + k * 10 - 4), out: w5.carol + 2},
    {slots: CAROL, to: [0, 0, 0], fire: [0, 1, 2].map((k) => w5.remove + 4 + k * STEP), out: 1e9},
  ];
  const op = OPS.filter((o) => f >= Math.min(...o.fire) - 10).at(-1) ?? OPS[0]; // the one in play, for hops and eyes
  const COUNTS = [
    ...[...new Set([...ALICE, ...DAVE])].map((i) => ({i, f: -100, to: 1})), // beat 1: alice and dave are already in
    ...ALICE.map((i, k) => ({i, f: w1.alice + 6 + k * STEP, to: 0})),
    ...DAVE.filter((i) => i !== 7).map((i) => ({i, f: w2.swap, to: 0})), // bits become counters: all start at 0
    ...OPS.flatMap((o) => o.slots.map((i, k) => ({i, f: o.fire[k] + LAND, to: o.to[k]}))),
  ];
  const RINGS = [
    {i: 7, ring: P.red, at: w1.missing, out: cuts.counters},
    {i: 7, ring: P.yellow, at: w3.share + LAND, out: cuts.removing},
    ...DAVE.map((i, k) => ({i, ring: P.green, at: w4.dave + k * 6, out: cuts.careful})),
    ...CAROL.map((i, k) => ({i, ring: P.yellow, at: w5.all + k * 10, out: w5.remove + 4 + k * STEP + LAND})),
    {i: 4, ring: P.red, at: w5.missing, out: 1e9},
  ];
  const slot = (i: number): PSlot => {
    const r = RINGS.filter((e) => e.i === i && f >= e.at && f < e.out).at(-1);
    return {counts: COUNTS.filter((c) => c.i === i), ring: r?.ring, ringAt: r?.at};
  };
  const chip = {x: CX, y: NAME_Y};
  const tag = {x: CX, y: TAG_Y, small: true, rotate: 3, text: 'REMOVE'};

  return (
    <>
      <PBits layout={SLOTS} n={16} at={4} slot={slot}
        label={f < w2.swap ? 'BLOOM FILTER · 16 bits' : 'COUNTING BLOOM FILTER · 16 counters'} />
      <PScene from={cuts.adding} to={cuts.memory}>
        {OPS.map((o, n) => o.slots.map((i, k) => (
          <PCable key={`${n}-${k}`} from={hashFoot(k)} to={SLOTS.top(i)} color={HASHES[k].color} at={o.fire[k]} out={o.out} />
        )))}
        {HASHES.map((h, k) => (
          <PHash key={k} x={h.x} y={HASH_Y} color={h.color} label={h.label} at={w2.alice + 4 + k * 8} hopAt={op.fire[k]} seed={k}
            look={SLOTS.center(op.slots[k])} />
        ))}
      </PScene>

      <PScene from={cuts.forget} to={cuts.counters}>
        <PTitle text="Why can't it forget?" at={2} />
        <PName text="alice" {...chip} at={w1.remove - 6} />
        <PBanner {...tag} at={w1.remove + 6} />
        <PNote text="dave needed this one" x={CX} y={VERDICT_Y} at={w1.missing + 12} />
      </PScene>

      <PScene from={cuts.counters} to={cuts.adding}>
        <PTitle text="Swap bits for counters" at={cuts.counters + 2} />
        <PHint text="all counters start at 0" x={CX} y={790} at={w2.small} />
      </PScene>

      <PScene from={cuts.adding} to={cuts.sharing}>
        <PTitle text="Adding a name" at={cuts.adding + 2} />
        <PName text="alice" {...chip} at={cuts.adding + 6} />
      </PScene>

      <PScene from={cuts.sharing} to={cuts.removing}>
        <PTitle text="Sharing a slot" at={cuts.sharing + 2} />
        <PName text="dave" {...chip} at={w3.dave - 4} fill={P.yellow} />
      </PScene>

      <PScene from={cuts.removing} to={cuts.careful}>
        <PTitle text="Removing a name" at={cuts.removing + 2} />
        <PName text="alice" {...chip} at={cuts.removing + 6} out={w4.dave - 12} />
        {f < w4.dave - 12 ? <PBanner {...tag} at={w4.remove + 8} /> : null}
        <PName text="dave" {...chip} at={w4.dave - 2} fill={P.yellow} />
        <PBanner text="STILL THERE" x={CX} y={VERDICT_Y} at={w4.still} color={P.green} />
      </PScene>

      <PScene from={cuts.careful} to={cuts.memory}>
        <PTitle text="Be careful what you remove" at={cuts.careful + 2} />
        <PName text="erin" {...chip} at={w5.erin - 16} out={w5.carol - 8} />
        <PName text="carol" {...chip} at={w5.carol + 2} />
        <PHint text="never added" x={CX} y={HINT_Y} at={w5.never + 2} />
        <PBanner {...tag} at={w5.remove - 6} />
        <PNote text="dave needed this one" x={CX} y={VERDICT_Y} at={w5.missing + 12} />
      </PScene>
    </>
  );
};

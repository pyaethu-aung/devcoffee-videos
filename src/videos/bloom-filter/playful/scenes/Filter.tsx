import React from 'react';
import {useCurrentFrame} from 'remotion';
import {P, PBanner, PBits, PCable, PHash, PHint, PName, PNote, PScene, PTitle, useBeat, useWordAt} from '../../../../style';
import type {PSlot} from '../../../../style';
import {
  BITS, BITS_LABEL, BOB, CAROL, CX, DAVE, HASH_Y, HASHES, HINT_Y, NAME_Y, ALICE, SET_BITS, TAG_Y, VERDICT_Y, hashTop, useCuts,
} from '../layout';

/* Beats 2–5: one 16-slot array in the same place, changing in place, one scene per idea.
   meet the filter · adding (alice, then dave) · checking (bob) · all ones (carol) · can't remove (alice) */

/** the three hash characters, each hopping and drawing a cable to its slot at fire(k) */
const Hashes: React.FC<{at: number; bits: number[]; fire: (k: number) => number; out?: number;
  seed?: number}> = ({at, bits, fire, out, seed = 0}) => (
  <>
    {HASHES.map((h, k) => (
      <React.Fragment key={k}>
        <PCable from={hashTop(k)} to={BITS.top(bits[k])} color={h.color} at={fire(k)} out={out} />
        <PHash x={h.x} y={HASH_Y} color={h.color} label={h.label} at={at} hopAt={fire(k)}
          seed={k + seed} look={BITS.center(bits[k])} />
      </React.Fragment>
    ))}
  </>
);

const isSet = (i: number) => SET_BITS.includes(i);

export const Filter: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = useCuts();

  /* beat 2: meet the filter, then add alice and dave */
  const {start: s2, end: e2} = useBeat(2, {start: 195, end: 394});
  const bloom = useWordAt(2, 'bloom', s2 + 10);
  const small = useWordAt(2, 'small', s2 + 35);
  const add = useWordAt(2, 'add', s2 + 70);
  const hash = useWordAt(2, 'hash', s2 + 90);
  const set = useWordAt(2, 'set', s2 + 159);
  const fireAdd = (k: number) => set - 6 + k * 8;
  const daveAt = Math.max(fireAdd(2) + 20, e2 - 10); // alice's last bit has flipped
  const fireDave = (k: number) => daveAt + 8 + k * 8;
  const daveFire = (k: number) => (f >= fireDave(0) - 2 ? fireDave(k) : fireAdd(k)); // the hop/look currently in play

  /* beat 3: check bob */
  const {start: s3} = useBeat(3, {start: 450, end: 605});
  const check = useWordAt(3, 'check', s3 + 5);
  const look = useWordAt(3, 'look', s3 + 27);
  const zero = useWordAt(3, 'zero', s3 + 102);
  const definitely = useWordAt(3, 'definitely', s3 + 119);
  const fireCheck = (k: number) => look + k * 8;

  /* beat 4: carol, all ones */
  const {start: s4} = useBeat(4, {start: 645, end: 776});
  const all = useWordAt(4, 'all', s4 + 17);
  const probably = useWordAt(4, 'probably', s4 + 41);
  const falsePos = useWordAt(4, 'false', s4 + 102);
  const fireOnes = (k: number) => all - 4 + k * 8;

  /* beat 5: remove alice */
  const {start: s5} = useBeat(5, {start: 810, end: 1011});
  const remove = useWordAt(5, 'remove', s5 + 40);
  const name5 = useWordAt(5, 'name', s5 + 55);
  const share = useWordAt(5, 'share', s5 + 86);
  const counting = useWordAt(5, 'counting', s5 + 115);
  const fireRemove = (k: number) => name5 - 4 + k * 8;

  return (
    <>
      <PScene from={cuts.meet} to={cuts.adding}>
        <PTitle text="Meet the Bloom filter" at={cuts.meet + 2} />
        <PBits layout={BITS} n={16} at={bloom} label={BITS_LABEL} />
        <PHint text="all bits start at 0" x={CX} y={790} at={small + 8} />
      </PScene>

      <PScene from={cuts.adding} to={cuts.checking}>
        <PTitle text="Adding a name" at={cuts.adding + 2} />
        <PBits layout={BITS} n={16} at={cuts.adding - 40} label={BITS_LABEL}
          slot={(i): PSlot => {
            if (ALICE.includes(i)) {
              const k = ALICE.indexOf(i);
              return {flipAt: fireAdd(k) + 12, ...(i === 7 ? {ring: P.yellow, ringAt: fireDave(1) + 12} : {})};
            }
            return DAVE.includes(i) ? {flipAt: fireDave(DAVE.indexOf(i)) + 12} : {};
          }} />
        <PName text="alice" x={CX} y={NAME_Y} at={add + 4} out={daveAt - 4} />
        <PName text="dave" x={CX} y={NAME_Y} at={daveAt} />
        {HASHES.map((h, k) => (
          <React.Fragment key={k}>
            <PCable from={hashTop(k)} to={BITS.top(ALICE[k])} color={h.color} at={fireAdd(k)} out={daveAt - 4} />
            <PCable from={hashTop(k)} to={BITS.top(DAVE[k])} color={h.color} at={fireDave(k)} />
            <PHash x={h.x} y={HASH_Y} color={h.color} label={h.label} at={hash + k * 6} hopAt={daveFire(k)} seed={k}
              look={BITS.center(f >= fireDave(0) - 2 ? DAVE[k] : ALICE[k])} />
          </React.Fragment>
        ))}
        <PNote text="already 1 · shared" x={CX} y={VERDICT_Y} at={fireDave(1) + 22} />
      </PScene>

      <PScene from={cuts.checking} to={cuts.ones}>
        <PTitle text="Checking a name" at={cuts.checking + 2} />
        <PBits layout={BITS} n={16} at={cuts.checking - 40} label={BITS_LABEL}
          slot={(i): PSlot => ({
            on: isSet(i),
            ...(i === 9 ? {ring: P.red, ringAt: zero - 4} : BOB.includes(i) ? {ring: P.green, ringAt: fireCheck(BOB.indexOf(i)) + 12} : {}),
          })} />
        <PName text="bob" x={CX} y={NAME_Y} at={check} />
        <Hashes at={cuts.checking - 40} bits={BOB} fire={fireCheck} seed={3} />
        {f >= definitely ? <PBanner text="DEFINITELY NOT" x={CX} y={VERDICT_Y} at={definitely} /> : null}
      </PScene>

      <PScene from={cuts.ones} to={cuts.remove}>
        <PTitle text="When every bit is one" at={cuts.ones + 2} />
        <PBits layout={BITS} n={16} at={cuts.ones - 40} label={BITS_LABEL}
          slot={(i): PSlot => ({on: isSet(i), ...(CAROL.includes(i) ? {ring: P.green, ringAt: fireOnes(CAROL.indexOf(i)) + 12} : {})})} />
        <PName text="carol" x={CX} y={NAME_Y} at={s4 + 3} />
        <Hashes at={cuts.ones - 40} bits={CAROL} fire={fireOnes} seed={6} />
        <PBanner text="PROBABLY YES" x={CX} y={VERDICT_Y} at={probably + 2} color={P.amber} />
        <PBanner text="FALSE POSITIVE" x={CX} y={TAG_Y} at={falsePos - 2} small rotate={3} />
        <PHint text="carol was never added" x={CX} y={HINT_Y} at={falsePos + 12} />
      </PScene>

      <PScene from={cuts.remove} to={cuts.memory}>
        <PTitle text="Can't remove a name" at={cuts.remove + 2} />
        <PBits layout={BITS} n={16} at={cuts.remove - 40} label={BITS_LABEL}
          slot={(i): PSlot => ({
            on: isSet(i),
            ...(ALICE.includes(i) ? {offAt: fireRemove(ALICE.indexOf(i)) + 12} : {}),
            ...(i === 7 ? {ring: P.red, ringAt: share - 2} : {}),
          })} />
        <PName text="alice" x={CX} y={NAME_Y} at={s5 + 6} />
        <PBanner text="REMOVE" x={CX} y={TAG_Y} at={remove - 2} small rotate={3} />
        <Hashes at={cuts.remove - 40} bits={ALICE} fire={fireRemove} seed={9} />
        <PHint text="dave now looks missing" x={CX} y={HINT_Y} at={share + 10} />
        <PNote text="counting Bloom filter = more memory" x={CX} y={VERDICT_Y} at={counting} />
      </PScene>
    </>
  );
};

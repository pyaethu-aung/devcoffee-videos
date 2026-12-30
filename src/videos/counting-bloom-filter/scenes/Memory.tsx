import React from 'react';
import {P, PBar, PHint, PNote, PScene, PTitle, useBeat, useWordAt} from '../../../style';
import {CX, useCuts} from '../layout';

/* Beat 6: what counters cost, bars true to scale. Bits per name at 1 % errors: −ln p / (ln 2)² = 9.6; a counter is
   4 bits instead of 1, so × 4 = 38.4. */
const BITS = 9.6;
const COUNTER_BITS = 4;
const bar = {x: 120, w: 820, max: BITS * COUNTER_BITS};

export const Memory: React.FC = () => {
  const cuts = useCuts();
  const {start: s} = useBeat(6, {start: 1140, end: 1306});
  const memory = useWordAt(6, 'memory', s + 25);
  const four = useWordAt(6, 'four', s + 70);
  const times = useWordAt(6, 'four', s + 138, 2);
  return (
    <PScene from={cuts.memory} to={cuts.caches}>
      <PTitle text="What does it cost?" at={cuts.memory + 2} />
      <PHint text="bits per name at 1 % errors" x={CX} y={450} at={s + 8} />
      <PBar {...bar} y={680} value={BITS} label="Bloom filter" valueText={BITS.toFixed(1)} at={memory} />
      <PBar {...bar} y={930} value={BITS * COUNTER_BITS} label="Counting Bloom filter" valueText={(BITS * COUNTER_BITS).toFixed(1)}
        at={four} hlAt={times} hlColor={P.red} />
      <PNote text="4 bits count up to 15" x={CX} y={1130} at={times + 14} />
    </PScene>
  );
};

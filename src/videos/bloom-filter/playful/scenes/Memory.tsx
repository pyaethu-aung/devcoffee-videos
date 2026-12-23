import React from 'react';
import {PBar, PNote, PScene, PTitle, useBeat, useWordAt} from '../../../../style';
import {CX, VERDICT_Y, useCuts} from '../layout';

/* Beat 6: memory versus errors. Bits per name for a target error rate: −ln p / (ln 2)² (Wikipedia, "Bloom filter"). */
const BARS = [
  {label: '10 % errors', bits: 4.8},
  {label: '1 % errors', bits: 9.6},
  {label: '0.1 % errors', bits: 14.4},
];
const BAR_X = 120;
const BAR_W = 780;

export const Memory: React.FC = () => {
  const cuts = useCuts();
  const {start: s} = useBeat(6, {start: 1080, end: 1240});
  const memory = useWordAt(6, 'memory', s + 25);
  const one = useWordAt(6, 'one', s + 132);
  return (
    <PScene from={cuts.memory} to={cuts.disk}>
      <PTitle text="Memory versus errors" at={cuts.memory + 2} />
      {BARS.map((b, k) => (
        <PBar key={k} x={BAR_X} y={600 + k * 240} w={BAR_W} value={b.bits} max={14.4} label={b.label} valueText={`${b.bits} bits`}
          at={memory + k * 14} hlAt={k === 1 ? one - 2 : undefined} />
      ))}
      <PNote text="≈ 10 bits per name → 1 %" x={CX} y={VERDICT_Y - 20} at={one + 12} />
    </PScene>
  );
};

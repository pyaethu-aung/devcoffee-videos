import React from 'react';
import {P, PBanner, PBits, PBubble, PDatabase, PHint, PNote, PScene, PTitle, pbitsLayout, useBeat, useWordAt} from '../../../../style';
import {CX, VERDICT_Y, useCuts} from '../layout';

/* Beat 7: the filter sits in RAM in front of the database on disk; a lookup for bob stops at the filter.
   Echoes the hook: the same database, calm this time. */
const RAM = pbitsLayout({x: CX - 374, y: 580, n: 8, cols: 8, cell: 80, gap: 8});
const RAM_ON = [1, 4, 6];
const STOP = {x: CX + 250, y: 580}; // the bubble lands on the card's top edge

export const RealWorld: React.FC = () => {
  const cuts = useCuts();
  const {start: s} = useBeat(7, {start: 1311, end: 1471});
  const use = useWordAt(7, 'use', s + 49);
  const disk = useWordAt(7, 'disk', s + 77);
  const when = useWordAt(7, 'when', s + 103);
  const no = useWordAt(7, 'no', s + 126);
  const right = useWordAt(7, 'right', s + 143);
  return (
    <PScene from={cuts.disk} to={cuts.follow}>
      <PTitle text="Skip the disk read" at={cuts.disk + 2} />
      <PNote text="Cassandra · HBase · RocksDB" x={CX} y={410} at={s + 6} />
      <PBits layout={RAM} n={8} at={use} label="BLOOM FILTER · in RAM" slot={(i) => ({on: RAM_ON.includes(i)})} />
      <PDatabase x={CX} y={1010} size={260} at={disk - 2} />
      <PHint text="on disk" x={CX} y={1205} at={disk + 10} />
      <PBubble text="bob?" at={when} dur={18} from={{x: 1010, y: 470}} to={STOP} stay />
      <PBanner text="NO" x={STOP.x + 100} y={STOP.y - 80} at={no - 2} small rotate={6} />
      <PBanner text="ALWAYS RIGHT" x={CX} y={VERDICT_Y} at={right - 2} color={P.green} />
    </PScene>
  );
};

import React from 'react';
import {PHash, PScene, PSummary, PTitle} from '../../../style';
import {CX, HASHES, useCuts} from '../layout';

/* Beat 8: the end frame. The takeaway on a green card; the three hash characters hop in, in turn, then everything
   holds still (they only blink) to the end. */
export const End: React.FC = () => {
  const cuts = useCuts();
  const at = cuts.follow;
  return (
    <PScene from={at} to={cuts.end}>
      <PTitle text="Follow for more system design" at={at + 2} />
      <PSummary title="Today: Counting Bloom filter" sub="count, and you can delete" tone="green" x={CX} y={640} at={at + 6} w={780} />
      {HASHES.map((h, k) => (
        <PHash key={k} x={h.x} y={960} color={h.color} label={h.label} at={at + 14 + k * 10} hopAt={at + 14 + k * 10} seed={k}
          look={{x: CX, y: 640}} />
      ))}
    </PScene>
  );
};

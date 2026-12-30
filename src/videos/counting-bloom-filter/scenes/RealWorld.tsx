import React from 'react';
import {PBits, PBubble, PScene, PSummary, PTitle, pbitsLayout, useBeat, useWordAt} from '../../../style';
import {CX, useCuts} from '../layout';

/* Beat 7: a page comes into a web cache (+1) and goes again (−1). Cut on "If": when to use bits, when to count. */
const ROW = pbitsLayout({x: CX - 390, y: 800, n: 8, cols: 8, cell: 84, gap: 8});
const START = [1, 0, 2, 1, 0, 1, 0, 1];
const SLOT = 3;
const FLY = 22;

export const RealWorld: React.FC = () => {
  const cuts = useCuts();
  const {start: s} = useBeat(7, {start: 1347, end: 1558});
  const web = useWordAt(7, 'web', s + 30);
  const pages = useWordAt(7, 'pages', s + 58);
  const go = useWordAt(7, 'go', s + 88);
  const never = useWordAt(7, 'never', s + 122);
  const ifIt = useWordAt(7, 'if', s + 170, 2);
  const door = {x: ROW.top(SLOT).x, y: ROW.y};
  const leave = Math.max(pages + FLY + 6, go - 14);
  return (
    <>
      <PScene from={cuts.caches} to={cuts.choose}>
        <PTitle text="Built for web caches" at={cuts.caches + 2} />
        <PSummary title="Web cache" sub="pages come and go" tone="blue" x={CX} y={560} at={web - 8} />
        <PBits layout={ROW} n={8} at={s + 4} label="COUNTING BLOOM FILTER"
          slot={(i) => ({counts: [{f: -100, to: START[i]}, ...(i === SLOT ? [{f: pages + FLY - 4, to: 2}, {f: leave, to: 1}] : [])]})} />
        <PBubble text="/home" at={pages - 2} dur={FLY} from={{x: 110, y: 700}} to={door} />
        <PBubble text="/home" at={leave} dur={FLY} from={door} to={{x: 950, y: 700}} />
      </PScene>
      <PScene from={cuts.choose} to={cuts.follow}>
        <PTitle text="Bits or counters?" at={cuts.choose + 2} />
        <PSummary title="Data never leaves: use bits" tone="yellow" x={CX} y={640} at={never - 6} w={780} />
        <PSummary title="Data comes and goes: count" tone="green" x={CX} y={900} at={ifIt} w={780} />
      </PScene>
    </>
  );
};

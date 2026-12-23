import React from 'react';
import {PNote, PSummary, PTitle, sec, useBeat, useWordAt} from '../../../style';

/* Storyboard beat 2. A run of summary cards, one per idea, each popping in on its word. */
export const Payoff: React.FC<{cx: number; h: number; cut: number}> = ({cx, h, cut}) => {
  const {start: s} = useBeat(2, {start: sec(6), end: sec(11)});
  const keep = useWordAt(2, 'keep', s + 10);
  const skip = useWordAt(2, 'skip', s + 45);
  return (
    <>
      <PTitle text="Fix it with one idea" at={cut + 2} />
      <PSummary title="keep hot data close" sub="replace me with your topic" tone="green" x={cx} y={h * 0.33} at={keep} />
      <PSummary title="skip the slow trip" sub="one card per idea" tone="yellow" x={cx} y={h * 0.47} at={skip} />
      <PNote text="~1 ms instead of ~800 ms" x={cx} y={h * 0.58} at={skip + 20} />
    </>
  );
};

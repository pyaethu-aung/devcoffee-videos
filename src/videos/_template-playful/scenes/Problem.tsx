import React from 'react';
import {P, PBanner, PBubble, PCounter, PDatabase, PTitle, sec, useBeat, useWordAt} from '../../../style';

/* Storyboard beat 1. Pattern: title → the main character pops in → things happen to it, each on the word
   that names it (useWordAt) → a verdict tag. Positions are relative to the canvas: cx = centre x, h = height. */
export const Problem: React.FC<{cx: number; h: number}> = ({cx, h}) => {
  const {start: s} = useBeat(1, {start: sec(0.3), end: sec(5)});
  const every = useWordAt(1, 'every', s + 10);
  const database = useWordAt(1, 'database', s + 40);
  const slow = useWordAt(1, 'slow', s + 70);
  return (
    <>
      <PTitle text="Every request hits the database" at={2} />
      <PCounter x={cx} y={h * 0.25} at={every} to={1_250_000} dur={60} unit="requests" />
      <PDatabase x={cx} y={h * 0.45} size={320} at={s} stressAt={database} />
      <PBubble text="GET /user/42" at={every + 6} dur={40} from={{x: cx - 380, y: h * 0.36}} to={{x: cx - 120, y: h * 0.42}} />
      <PBubble text="GET /user/7" at={every + 20} dur={40} from={{x: cx + 380, y: h * 0.33}} to={{x: cx + 120, y: h * 0.4}} fill={P.yellow} />
      <PBanner text="SLOW" x={cx + 180} y={h * 0.58} at={slow} small />
    </>
  );
};

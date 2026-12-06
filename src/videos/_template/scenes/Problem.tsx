import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Bar, Card, DbIcon, Headline, Label, Line, Tag, sec, useBeat} from '../../../style';

/* Storyboard beat 1 · area y 0–zone. Pattern: headline → objects arrive ONE at a time (≥ KMOTION.gap apart),
   each when the voice names it → verdict tag → hold. Nothing exits: the camera glides on and the area
   scrolls away, which is calmer than clearing the screen first.
   Frames are relative to the beat (`s` = its narration starts, `e` = the next beat starts).
   Positions are relative to the canvas: cx = centre x, zone = one canvas height. */
export const Problem: React.FC<{cx: number; zone: number}> = ({cx, zone}) => {
  const f = useCurrentFrame();
  const {start: s} = useBeat(1, {start: 0, end: sec(8)});
  const {start: e} = useBeat(2, {start: sec(8), end: sec(12)});
  if (f > e + 20) return null; // off screen by then
  const wide = cx * 2 > zone; // landscape: request and database side by side
  const y = (k: number) => zone * k;
  const card = wide ? {x: cx - 440, y: y(0.36)} : {x: cx, y: y(0.3)};
  const db = wide ? {x: cx + 440, y: y(0.47)} : {x: cx, y: y(0.545)};
  const dbSize = 340;
  const barW = wide ? 1200 : 920;
  const barY = y(wide ? 0.7 : 0.72);
  return (
    <>
      <Headline text="Every request hits the *database*" at={s} y={y(wide ? 0.08 : 0.1)} />
      <Card label="request" value="GET /user/42" at={s + 30} x={card.x} y={card.y} w={700} from="left" />
      {wide ? (
        <Line x1={card.x + 370} y1={card.y + 96} x2={db.x - dbSize / 2 - 30} y2={card.y + 96} at={s + 50} />
      ) : (
        <Line x1={cx} y1={card.y + 212} x2={cx} y2={db.y - dbSize * 0.55 - 20} at={s + 50} />
      )}
      <DbIcon x={db.x} y={db.y} size={dbSize} at={s + 66} />
      <Label text="database lookup" at={s + 96} x={cx - barW / 2} y={barY - 52} />
      <Bar x={cx - barW / 2} y={barY} w={barW} to={800} format={(n) => `${Math.round(n)} ms`} at={s + 100} dur={40} />
      <Tag text="TOO SLOW" at={s + 160} x={cx - 190} y={barY + 150} />
    </>
  );
};

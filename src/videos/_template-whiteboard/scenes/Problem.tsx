import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Arrow, Box, C, Chip, Database, Layer, Note, STROKE, Say, Stamp, pulse, sec, useBeat} from '../../../style';

/* Storyboard beat 1 · zone y 0–zone. Pattern: sentence in the top slot → objects accrete below → verdict stamp.
   Frames are relative to the beat (`s` = its narration starts, `e` = the next beat starts).
   Positions are relative to the canvas: cx = centre x, zone = one canvas height. */
export const Problem: React.FC<{cx: number; zone: number}> = ({cx, zone}) => {
  const f = useCurrentFrame();
  const {start: s} = useBeat(1, {start: 0, end: sec(8)});
  const {start: e} = useBeat(2, {start: sec(8), end: sec(12)});
  if (f > e + 20) return null;
  const y = (k: number) => zone * k; // vertical position as a fraction of the zone
  const textW = Math.min(cx * 2 - 140, 1500); // sentence width: 940 in portrait, wider in landscape
  return (
    <>
      <Layer height={zone}>
        <Box x={cx - 200} y={y(0.43)} w={400} h={140} at={s + 40} seed="svc" label="service" color={C.green} pulse={pulse(f, s + 92)} />
        <Arrow seed="a1" x1={cx} y1={y(0.33)} x2={cx} y2={y(0.42)} at={s + 80} dur={12} />
        <Arrow seed="a2" x1={cx} y1={y(0.43) + 150} x2={cx} y2={y(0.6) - 10} at={s + 100} dur={12} />
        <Database cx={cx} top={y(0.6)} w={300} h={Math.min(260, zone * 0.2)} at={s + 110} seed="db" shake={f > s + 150 ? 6 : 0} />
        <Arrow seed="thread" x1={cx} y1={y(0.86)} x2={cx} y2={y(1.03)} at={e - 34} dur={22} color={C.ink2} w={STROKE.bold} />
      </Layer>

      <Say text="Every request hits the *database*" at={s + 8} out={e - 40} x={cx} y={y(0.15)} w={textW} />
      <Chip label="GET /user/42" at={s + 50} out={e - 40} x={cx} y={y(0.3)} w={480} />
      <Stamp text="TOO SLOW" at={s + 150} out={e - 30} x={cx} y={y(0.8)} />
      <Note text="p99 = 800 ms" at={s + 165} out={e - 30} x={cx + 280} y={y(0.56)} color={C.red} />
    </>
  );
};

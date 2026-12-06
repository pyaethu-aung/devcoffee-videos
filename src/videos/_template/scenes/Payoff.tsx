import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Check, Layer, Note, Say, TYPE, sec, useBeat} from '../../../style';

/* Storyboard beat 2 · zone y zone–2×zone. The closing line uses TYPE.hero and holds to the end. */
export const Payoff: React.FC<{cx: number; zone: number}> = ({cx, zone}) => {
  const f = useCurrentFrame();
  const {start: s} = useBeat(2, {start: sec(8), end: sec(12)});
  if (f < s - 40) return null;
  return (
    <>
      <Layer height={zone * 2}>
        <Check x={cx} y={zone * 1.52} at={s + 30} seed="ok" size={70} />
      </Layer>
      <Say text="Fix it with *one idea*" at={s} x={cx} y={zone * 1.2} size={TYPE.hero} />
      <Note text="replace me with your topic" at={s + 38} x={cx} y={zone * 1.63} color={C.green} />
    </>
  );
};

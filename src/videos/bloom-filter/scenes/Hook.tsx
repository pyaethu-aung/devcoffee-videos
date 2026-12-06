import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Bar, Card, DbIcon, Headline, Label, Line, sec, useBeat} from '../../../style';
import {p} from './pace';

/* Beat 1 · hook. Card → arrow → database → users counter, one at a time as the question is asked. */
export const Hook: React.FC<{cx: number; top: number}> = ({cx, top}) => {
  const f = useCurrentFrame();
  const {start: s} = useBeat(1, {start: 0, end: sec(6.5)});
  const {start: e} = useBeat(2, {start: sec(6.5), end: sec(15)});
  if (f > e + 20) return null;
  const y = (v: number) => top + v;
  return (
    <>
      <Headline text="Quickly check if a username is *taken*" at={s} y={y(192)} />
      <Card label="new sign-up" value="@alice_42" at={s + p(20)} x={cx} y={y(576)} from="left" />
      <Line x1={cx} y1={y(790)} x2={cx} y2={y(840)} at={s + p(36)} />
      <DbIcon x={cx} y={y(1046)} size={340} at={s + p(52)} />
      <Label text="users" at={s + p(76)} x={80} y={y(1330)} />
      <Bar x={80} y={y(1382)} w={920} to={10_000_000} at={s + p(76)} dur={40} />
    </>
  );
};

import React from 'react';
import {useVideoConfig} from 'remotion';
import {Headline} from './Text';
import {Card, Tag} from './Objects';
import {KTYPE} from './tokens';

/** Series-wide end frame text. Change it here and every video's end frame follows. */
export const SERIES = {
  cta: 'Follow for more *system design*',
} as const;

/**
 * The series end frame: the follow line large in the centre, then a recap card ("TODAY · <topic>")
 * with the video's one-line takeaway as a tag. Elements arrive one at a time, then everything holds still.
 * Place it in its own area: `top` = world y of the area's top; `at` = the end beat's start.
 * Give the end beat ≥ 4 s so it holds still for the last ~2 s (end screen / loop point).
 */
export const EndCard: React.FC<{at: number; top: number; topic: string; takeaway?: string}> = ({at, top, topic, takeaway}) => {
  const {width, height} = useVideoConfig();
  const cx = width / 2;
  const cardY = top + height * 0.5;
  return (
    <>
      <Headline text={SERIES.cta} at={at - 20} y={top + height * 0.24} size={KTYPE.hero} align="center" />
      <Card label="today" value={topic} at={at + 24} x={cx} y={cardY} />
      {takeaway ? <Tag text={takeaway} kind="block" anchor="center" at={at + 44} x={cx} y={cardY + 240} /> : null}
    </>
  );
};

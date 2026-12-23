import React from 'react';
import {PScene, PlayfulVideo, canvasOf, sec} from '../../style';
import type {Orientation, VideoDef, VideoProps} from '../types';
import {Problem} from './scenes/Problem';
import {Payoff} from './scenes/Payoff';

/* __TITLE__
   STARTER — copied by `npm run new -- <slug> --style playful`. Style: playful (docs/style-playful.md).
   Replace the scenes, keep the structure: a run of scenes that switch with a HARD CUT (no camera),
   each with a small title at the top; captions are burned in from the voice (the VO's *highlights* turn pink).
   Scene map: problem (beat 1) · payoff (beat 2)

   Timing follows the voice: cut just before a beat starts (or on a word: useWordAt), with the storyboard's
   seconds as the fallback before a voice exists. Layout is relative to the canvas (CX / H). */

export const ORIENTATION: Orientation = 'portrait';
const {width: CANVAS_W, height: H} = canvasOf(ORIENTATION);
const CX = CANVAS_W / 2;
const DURATION = sec(12); // length until a voice exists; after `npm run voice:dev` it follows the voice

/** start frame of storyboard beat n in the current voice, or the fallback */
const beatStart = (timing: VideoProps['timing'], n: number, fallback: number) =>
  timing?.beats.find((b) => b.n === n)?.startFrame ?? fallback;

const Template: React.FC<VideoProps> = (props) => {
  const cut = beatStart(props.timing, 2, sec(6)) - 4; // the cut lands just before beat 2's first word
  return (
    <PlayfulVideo {...props}>
      <PScene from={0} to={cut}>
        <Problem cx={CX} h={H} />
      </PScene>
      <PScene from={cut} to={Infinity}>
        <Payoff cx={CX} h={H} cut={cut} />
      </PScene>
    </PlayfulVideo>
  );
};

export const video: VideoDef = {
  id: 'template-playful',
  title: '__TITLE__',
  component: Template,
  orientation: ORIENTATION,
  defaultDurationInFrames: DURATION,
};

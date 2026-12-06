import React from 'react';
import {CatalogVideo, KMOTION, canvasOf, createCamera, sec} from '../../style';
import type {Orientation, VideoDef, VideoProps} from '../types';
import {Problem} from './scenes/Problem';
import {Payoff} from './scenes/Payoff';

/* __TITLE__
   STARTER — copied by `npm run new`. Style: catalog (docs/style-catalog.md). Replace the scenes, keep the structure:
   one world, the camera holds still inside an area and makes ONE calm move between areas.
   World map (y): problem 0–ZONE · payoff ZONE–2×ZONE  (ZONE = one canvas height)

   Timing follows the voice: every frame number is relative to a storyboard beat's start
   (from `npm run voice:dev`), with the storyboard's seconds as the fallback before a voice exists.
   Layout is relative to the canvas (CX / ZONE), so the same scenes work in portrait and landscape. */

export const ORIENTATION: Orientation = 'portrait';
const {width: CANVAS_W, height: ZONE} = canvasOf(ORIENTATION);
const CX = CANVAS_W / 2;
const DURATION = sec(12); // length until a voice exists; after `npm run voice:dev` it follows the voice
const WORLD_H = ZONE * 2;

/** start frame of storyboard beat n in the current voice, or the fallback */
const beatStart = (timing: VideoProps['timing'], n: number, fallback: number) =>
  timing?.beats.find((b) => b.n === n)?.startFrame ?? fallback;

const Template: React.FC<VideoProps> = (props) => {
  const b2 = beatStart(props.timing, 2, sec(8));
  const camera = createCamera([
    {f: 0, x: CX, y: ZONE * 0.5, z: 1}, // hold on the first area
    {f: b2 - KMOTION.camMove, x: CX, y: ZONE * 0.5, z: 1}, // still holding…
    {f: b2, x: CX, y: ZONE * 1.5, z: 1}, // …one calm glide down, landing as beat 2 starts
  ]);
  return (
    <CatalogVideo {...props} camera={camera} worldHeight={WORLD_H}>
      <Problem cx={CX} zone={ZONE} />
      <Payoff cx={CX} zone={ZONE} />
    </CatalogVideo>
  );
};

export const video: VideoDef = {
  id: 'template',
  title: '__TITLE__',
  component: Template,
  orientation: ORIENTATION,
  defaultDurationInFrames: DURATION,
};

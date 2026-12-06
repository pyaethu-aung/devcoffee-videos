import React from 'react';
import {CatalogVideo, EndCard, canvasOf, createCamera, sec, useBeat} from '../../style';
import type {Orientation, VideoDef, VideoProps} from '../types';
import {Hook} from './scenes/Hook';
import {Filter} from './scenes/Filter';
import {Tradeoff} from './scenes/Tradeoff';
import {RealWorld} from './scenes/RealWorld';

/* Bloom filter: never wrong about NO. Style: catalog, calm pacing.
   World map (y, one area per canvas height): hook 0 · filter 1 (beats 2–5) · tradeoff 2 · real world 3 · end 4
   The camera holds on each area and makes one gentle glide to the next, landing as the next beat starts. */

export const ORIENTATION: Orientation = 'portrait';
const {width: CANVAS_W, height: AREA} = canvasOf(ORIENTATION);
const CX = CANVAS_W / 2;
const WORLD_H = AREA * 5;
const centre = (k: number) => AREA * k + AREA / 2;

const beatStart = (timing: VideoProps['timing'], n: number, fallback: number) =>
  timing?.beats.find((b) => b.n === n)?.startFrame ?? fallback;

const End: React.FC = () => {
  const {start: s} = useBeat(8, {start: sec(51.4), end: sec(54.4)});
  return <EndCard at={s} top={AREA * 4} topic="Bloom filter" takeaway="when it says no, it's right" />;
};

const BloomFilter: React.FC<VideoProps> = (props) => {
  const m = 40; // 10 % quicker glides than the catalog default (KMOTION.camMove = 45)
  const glides: [number, number][] = [
    [beatStart(props.timing, 2, sec(6.5)), 1],
    [beatStart(props.timing, 6, sec(36)), 2],
    [beatStart(props.timing, 7, sec(43.7)), 3],
    [beatStart(props.timing, 8, sec(51.4)), 4],
  ];
  const keys = [{f: 0, x: CX, y: centre(0), z: 1}];
  for (const [land, k] of glides) {
    keys.push({f: land - m, x: CX, y: centre(k - 1), z: 1}, {f: land, x: CX, y: centre(k), z: 1});
  }
  return (
    <CatalogVideo {...props} camera={createCamera(keys)} worldHeight={WORLD_H}>
      <Hook cx={CX} top={0} />
      <Filter cx={CX} top={AREA} />
      <Tradeoff cx={CX} top={AREA * 2} />
      <RealWorld cx={CX} top={AREA * 3} />
      <End />
    </CatalogVideo>
  );
};

export const video: VideoDef = {
  id: 'bloom-filter',
  title: 'Bloom filter: never wrong about NO',
  component: BloomFilter,
  orientation: ORIENTATION,
  defaultDurationInFrames: sec(54.4),
};

import React from 'react';
import {PlayfulVideo, sec} from '../../style';
import type {VideoDef, VideoProps} from '../types';
import {ORIENTATION} from './layout';
import {Filter} from './scenes/Filter';
import {Memory} from './scenes/Memory';
import {RealWorld} from './scenes/RealWorld';
import {End} from './scenes/End';

/* Counting Bloom filter: a filter that can forget. Style: playful (docs/style-playful.md): scenes with hard cuts,
   a title each, burned-in captions from storyboard.md's VO.
   Scene map: can't forget · bits become counters · adding · sharing a slot · removing · never added ·
   four times the memory · pages come and go · bits or counters · follow
   Cuts and layout: ./layout.ts. Every time comes from the voice (useBeat / useWordAt), with storyboard seconds
   as the fallback. */

const CountingBloomFilter: React.FC<VideoProps> = (props) => (
  <PlayfulVideo {...props}>
    <Filter />
    <Memory />
    <RealWorld />
    <End />
  </PlayfulVideo>
);

export const video: VideoDef = {
  id: 'counting-bloom-filter',
  title: 'Counting Bloom filter: a filter that can forget',
  component: CountingBloomFilter,
  orientation: ORIENTATION,
  defaultDurationInFrames: sec(57),
};

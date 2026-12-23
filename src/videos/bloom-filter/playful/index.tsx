import React from 'react';
import {PlayfulVideo, sec} from '../../../style';
import type {VideoDef, VideoProps} from '../../types';
import {ORIENTATION} from './layout';
import {Hook} from './scenes/Hook';
import {Filter} from './scenes/Filter';
import {Memory} from './scenes/Memory';
import {RealWorld} from './scenes/RealWorld';
import {End} from './scenes/End';

/* Bloom filter: never wrong about NO (playful)
   STYLE VERSION of bloom-filter: same beats and voice (public/bloom-filter/), drawn in the playful style
   (docs/style-playful.md): scenes with hard cuts, a title each, burned-in captions from storyboard.md's VO.
   Scene map: ask the database · is it taken · meet the filter · adding · checking · all ones · can't remove ·
   memory vs errors · skip the disk · follow
   Cuts and layout: ./layout.ts. Every time comes from the voice (useBeat / useWordAt), with storyboard seconds
   as the fallback. */

const BloomFilterPlayful: React.FC<VideoProps> = (props) => (
  <PlayfulVideo {...props}>
    <Hook />
    <Filter />
    <Memory />
    <RealWorld />
    <End />
  </PlayfulVideo>
);

export const video: VideoDef = {
  id: 'bloom-filter-playful',
  variantOf: {slug: 'bloom-filter', style: 'playful'},
  title: 'Bloom filter: never wrong about NO (playful)',
  component: BloomFilterPlayful,
  orientation: ORIENTATION,
  defaultDurationInFrames: sec(54.4),
};

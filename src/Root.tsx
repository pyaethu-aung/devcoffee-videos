import React from 'react';
import {Composition, Folder} from 'remotion';
import {FPS, canvasOf} from './style';
import {TEMPLATES, VIDEOS} from './videos';
import type {VideoDef} from './videos/types';
import {defaultVoice, metadataFor} from './timing';

const comp = (v: VideoDef) => {
  const {width, height} = canvasOf(v.orientation ?? 'portrait');
  return (
  <Composition
    key={v.id}
    id={v.id}
    component={v.component}
    durationInFrames={v.durationInFrames ?? v.defaultDurationInFrames} // replaced by calculateMetadata
    calculateMetadata={metadataFor(v)}
    fps={FPS}
    width={width}
    height={height}
    defaultProps={{voiceover: defaultVoice(v.id), timing: null, platform: 'master'}}
  />
  );
};

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="videos">{VIDEOS.map(comp)}</Folder>
    <Folder name="examples">{TEMPLATES.map(comp)}</Folder>
  </>
);

import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {VideoProps, orientationOf, platformFit} from '../format';
import {Camera} from '../camera';
import {Board, Grain} from './Board';
import {TimingProvider} from '../voice';

/** Full-world SVG layer: put SVG components (Stroke, Arrow, Box, Cell, Database, Check…) inside. */
export const Layer: React.FC<{height: number; children: React.ReactNode}> = ({height, children}) => (
  <svg width={useVideoConfig().width} height={height} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

/**
 * Shell for every video: board + camera + motion blur + platform safe-area fit + grain + voice-over.
 * Spread the video's props into it: <WhiteboardVideo {...props} camera={…} worldHeight={…}>.
 * Children are positioned in WORLD pixels (x 0–canvas width, y 0–worldHeight).
 */
export const WhiteboardVideo: React.FC<Partial<VideoProps> & {
  camera: Camera; worldHeight: number; ghosts?: string[]; boardSeed?: number;
  children: React.ReactNode;
}> = ({camera, worldHeight, ghosts, boardSeed, voiceover, timing, platform = 'master', children}) => {
  const f = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const fit = platformFit(orientationOf(W, H), platform);
  const b = camera.blur(f);
  const blurOn = b.x + b.y > 0.6;
  return (
    <AbsoluteFill style={{background: C.board, overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="camblur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={`${b.x.toFixed(2)} ${b.y.toFixed(2)}`} />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: blurOn ? 'url(#camblur)' : undefined}}>
        {/* platform fit: screen-space shrink/shift into the platform's safe box (identity for master) */}
        <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0',
          transform: fit.identity ? undefined : `translate(${fit.tx}px, ${fit.ty}px) scale(${fit.s})`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: worldHeight, transformOrigin: '0 0',
            transform: camera.transform(f, W, H)}}>
            <Board worldHeight={worldHeight} worldWidth={W} ghosts={ghosts} seed={boardSeed} />
            <TimingProvider timing={timing}>{children}</TimingProvider>
          </div>
        </div>
      </AbsoluteFill>
      <Grain />
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
    </AbsoluteFill>
  );
};

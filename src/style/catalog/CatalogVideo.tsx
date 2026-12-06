import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {VideoProps, orientationOf, platformFit} from '../format';
import {Camera} from '../camera';
import {TimingProvider} from '../voice';
import {K, KMOTION, KSURF} from './tokens';

/** Soft blue and yellow glows in screen space, drifting very slowly (the background is never dead, never busy). */
const Glows: React.FC = () => {
  const f = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const d = Math.min(W, H);
  const glow = (cx: number, cy: number, color: string, phase: number) => (
    <div style={{position: 'absolute', width: d, height: d, left: cx - d / 2 + Math.sin(f / 240 + phase) * 50,
      top: cy - d / 2 + Math.cos(f / 300 + phase) * 40, borderRadius: '50%', background: color,
      filter: 'blur(110px)', opacity: KSURF.glowOpacity}} />
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {glow(W * 0.15, H * 0.12, K.glowBlue, 0)}
      {glow(W * 0.9, H * 0.85, K.glowYellow, 2)}
    </AbsoluteFill>
  );
};

/** The grid paper, in world space so it travels with the camera. */
export const Paper: React.FC<{worldWidth: number; worldHeight: number}> = ({worldWidth, worldHeight}) => {
  const pad = 1600;
  const g = KSURF.grid;
  return (
    <div style={{position: 'absolute', left: -pad, top: -pad, width: worldWidth + 2 * pad, height: worldHeight + 2 * pad,
      backgroundImage: `linear-gradient(${g} 1px, transparent 1px), linear-gradient(90deg, ${g} 1px, transparent 1px)`,
      backgroundSize: `${KSURF.gridSize}px ${KSURF.gridSize}px`, backgroundPosition: `${pad}px ${pad}px`}} />
  );
};

/**
 * Shell for a catalog-style video: white grid paper + glows + camera (gentle blur) + platform
 * safe-area fit + voice-over. Spread the video's props into it:
 * <CatalogVideo {...props} camera={…} worldHeight={…} [worldWidth={…}]>. Children are in WORLD px.
 */
export const CatalogVideo: React.FC<Partial<VideoProps> & {
  camera: Camera; worldHeight: number; worldWidth?: number; children: React.ReactNode;
}> = ({camera, worldHeight, worldWidth, voiceover, timing, platform = 'master', children}) => {
  const f = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const fit = platformFit(orientationOf(W, H), platform);
  const raw = camera.blur(f);
  const b = {x: raw.x * KMOTION.camBlurScale, y: raw.y * KMOTION.camBlurScale};
  const blurOn = b.x + b.y > 0.6;
  return (
    <AbsoluteFill style={{background: K.paper, overflow: 'hidden'}}>
      <Glows />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="kcamblur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={`${b.x.toFixed(2)} ${b.y.toFixed(2)}`} />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: blurOn ? 'url(#kcamblur)' : undefined}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0',
          transform: fit.identity ? undefined : `translate(${fit.tx}px, ${fit.ty}px) scale(${fit.s})`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: worldWidth ?? W, height: worldHeight, transformOrigin: '0 0',
            transform: camera.transform(f, W, H)}}>
            <Paper worldWidth={worldWidth ?? W} worldHeight={worldHeight} />
            <TimingProvider timing={timing}>{children}</TimingProvider>
          </div>
        </div>
      </AbsoluteFill>
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
    </AbsoluteFill>
  );
};

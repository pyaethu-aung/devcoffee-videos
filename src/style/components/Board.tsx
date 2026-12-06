import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {BOARD, FONT} from '../theme';
import {rnd} from '../motion';

/** Default faint "ghost" scribbles on the board. Pass topic words per video. */
export const DEFAULT_GHOSTS = ['O(1)', 'hash(x)', 'k = 3', 'n items', '0 1 1 0', 'p ≈ ?', 'SET', 'GET', 'RAM'];

/**
 * The whiteboard surface: gradient, dot grid, erased-marker smudges, ghost words.
 * Lives inside the world, so it moves with the camera. `seed` varies the layout per video.
 */
export const Board: React.FC<{worldHeight: number; worldWidth?: number; ghosts?: string[]; seed?: number}> = ({
  worldHeight, worldWidth, ghosts = DEFAULT_GHOSTS, seed = 0,
}) => {
  const W = worldWidth ?? useVideoConfig().width;
  const pad = {x: 600, y: 400};
  const g = BOARD.gradient;
  return (
    <div style={{position: 'absolute', left: -pad.x, top: -pad.y, width: W + pad.x * 2, height: worldHeight + pad.y * 2}}>
      <div style={{position: 'absolute', inset: 0,
        background: `linear-gradient(180deg, ${g[0]} 0%, ${g[1]} 30%, ${g[2]} 55%, ${g[3]} 80%, ${g[4]} 100%)`}} />
      <div style={{position: 'absolute', inset: 0, opacity: BOARD.dot.opacity,
        backgroundImage: `radial-gradient(circle, ${BOARD.dot.color} 2px, transparent 2.5px)`,
        backgroundSize: `${BOARD.dot.spacing}px ${BOARD.dot.spacing}px`}} />
      {Array.from({length: BOARD.smudge.count}, (_, i) => {
        const rx = 160 + rnd(i, 3 + seed) * 260;
        const ry = 60 + rnd(i, 4 + seed) * 120;
        return (
          <div key={i} style={{
            position: 'absolute', left: rnd(i, 1 + seed) * W + pad.x - rx, top: rnd(i, 2 + seed) * worldHeight + pad.y - ry,
            width: rx * 2, height: ry * 2, borderRadius: '50%', filter: 'blur(38px)',
            background: `rgba(${BOARD.smudge.color},${BOARD.smudge.min + rnd(i, 6 + seed) * BOARD.smudge.extra})`,
            transform: `rotate(${rnd(i, 5 + seed) * 40 - 20}deg)`,
          }} />
        );
      })}
      {Array.from({length: BOARD.ghost.count}, (_, i) => (
        <div key={'g' + i} style={{
          position: 'absolute', left: pad.x + rnd(i, 7 + seed) * (W - 180) - 100, top: pad.y + rnd(i, 8 + seed) * worldHeight,
          fontFamily: FONT.note, fontWeight: 700, fontSize: 90 + rnd(i, 9 + seed) * 70, whiteSpace: 'nowrap',
          color: BOARD.ghost.color, transform: `rotate(${rnd(i, 10 + seed) * 24 - 12}deg)`, filter: 'blur(1.5px)',
        }}>
          {ghosts[i % ghosts.length]}
        </div>
      ))}
    </div>
  );
};

/** Live film grain + soft vignette. Screen space (outside the world). */
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: BOARD.grainOpacity}}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 6} stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.3  0 0 0 0 0.35  0 0 0 0.9 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
        background: `radial-gradient(80% 60% at 50% 45%, transparent 60%, ${BOARD.vignette} 100%)`}} />
    </>
  );
};

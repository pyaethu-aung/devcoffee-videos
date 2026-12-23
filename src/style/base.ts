/* Shared by every style: frame rate, the portrait canvas, the master safe box, colour helpers and
   the motion defaults the shared camera and timing helpers use. Style tokens live in each style's folder:
   whiteboard/theme.ts · catalog/tokens.ts · playful/tokens.ts */

/* ---------- output format ----------
   Orientations, platforms, safe areas and resolutions live in /platforms.json (see src/style/format.ts).
   W/H below are the PORTRAIT authoring canvas; landscape videos use 1920×1080. Inside components, read the
   real canvas with useVideoConfig(). */
export const FPS = 30;
export const FORMAT = {width: 1080, height: 1920, fps: FPS} as const;
export const W = FORMAT.width;
export const H = FORMAT.height;
/** seconds → frames */
export const sec = (s: number) => Math.round(s * FPS);

/** '#RRGGBB' + alpha → rgba() (for shades derived from a style's palette) */
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/* ---------- layout ----------
   Author every video against the MASTER safe box of its orientation (platforms.json → master):
   portrait  y 120–1640, x 60–960   ·   landscape y 60–1020, x 96–1824.
   Platform files are fitted into each platform's own safe box automatically at render time. */
export const SAFE = {top: 120, bottom: 1640, left: 60, right: 960} as const; // portrait master

/* ---------- shared motion defaults ---------- */
export const BASE_MOTION = {
  fadeOut: 8, // default fade-out of life()
  /** camera motion blur: pixels/frame below this stay crisp */
  blurThreshold: 10,
  blurGain: 0.45,
  blurMax: {x: 30, y: 60},
} as const;

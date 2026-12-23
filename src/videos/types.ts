import React from 'react';
import type {Orientation, VideoProps} from '../style/format';
export type {VideoProps, Platform, Orientation} from '../style/format';
export type {VoBeat, VoTiming} from '../style/voice';

/** What every video folder exports from its index.tsx. Registered in src/videos/index.ts. */
export type VideoDef = {
  /** composition id = folder name = output file name (lowercase, a-z 0-9 and dashes) */
  id: string;
  title: string;
  component: React.FC<VideoProps>;
  /** canvas: portrait 1080×1920 (default, Shorts/Reels/TikTok) or landscape 1920×1080 (regular videos) */
  orientation?: Orientation;
  /**
   * Length before any voice exists (or if the voice has no timing file).
   * Once `npm run voice:dev` has run, the length follows the voice automatically.
   */
  defaultDurationInFrames: number;
  /** Fixed length that ignores the voice. Use only when the visuals aren't timed to the voice yet. */
  durationInFrames?: number;
  /**
   * Set on a style version (src/videos/<slug>/<style>/, id "<slug>-<style>"): the video it redraws.
   * It plays that video's voice (public/<slug>/) and reads its captions from public/<slug>/captions-<style>.json.
   */
  variantOf?: {slug: string; style: 'catalog' | 'whiteboard' | 'playful'};
};

/* This video runs 10 % faster than the catalog defaults: in-beat offsets are scaled by PACE. */
export const PACE = 0.9;
/** frames after a beat start, scaled to this video's pace */
export const p = (frames: number) => Math.round(frames * PACE);

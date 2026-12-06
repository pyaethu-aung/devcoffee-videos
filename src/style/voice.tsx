/* Beat timing from the voice-over, for scenes.
   `npm run voice:dev` writes the exact frame where each storyboard beat starts; the composition
   loads it automatically (src/timing.ts) and <WhiteboardVideo> shares it with every scene. */
import React, {createContext, useContext} from 'react';

export type VoBeat = {n: number; text: string; startFrame: number; endFrame: number; startSec: number; endSec: number};
export type VoTiming = {mode: 'dev' | 'final'; totalFrames: number; totalSec: number; beats: VoBeat[]};

const TimingContext = createContext<VoTiming | null>(null);

export const TimingProvider: React.FC<{timing: VoTiming | null | undefined; children: React.ReactNode}> = ({timing, children}) => (
  <TimingContext.Provider value={timing ?? null}>{children}</TimingContext.Provider>
);

/** the whole timing file, or null when no voice exists yet */
export const useVoiceTiming = () => useContext(TimingContext);

/**
 * Frames of storyboard beat `n` in the current voice: {start, end} = when its narration starts/stops.
 * `fallback` is used until a voice exists (use the storyboard's seconds: {start: sec(5), end: sec(15)}).
 * Anchor a beat's animation to `start`: <Say at={b.start} …/>, <Arrow at={b.start + 20} …/>.
 */
export const useBeat = (n: number, fallback: {start: number; end: number}) => {
  const t = useContext(TimingContext);
  const b = t?.beats.find((x) => x.n === n);
  return b ? {start: b.startFrame, end: b.endFrame, fromVoice: true} : {...fallback, fromVoice: false};
};

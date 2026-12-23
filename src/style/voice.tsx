/* Beat timing from the voice-over, for scenes.
   `npm run voice:dev` writes the exact frame where each storyboard beat starts; the composition
   loads it automatically (src/timing.ts) and <WhiteboardVideo> shares it with every scene. */
import React, {createContext, useContext} from 'react';

/** `caption` = the VO with its *highlights* (only when it has any); `text` = what was spoken */
export type VoBeat = {n: number; text: string; caption?: string; startFrame: number; endFrame: number; startSec: number; endSec: number};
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

/* ---------- words ----------
   The timing file has each beat's start and end, not each word's. Words are spread across the beat
   by length, with a short pause after punctuation: close enough to anchor an animation to a word or
   show the word being spoken (a few frames off at most for an even-paced voice). */

export type VoWord = {w: string; s: number; e: number; hl: boolean}; // frames; hl = inside *highlight*

/** Timed words of a beat. `text` may carry *highlights* (one word or several: "*Bloom filter*"). */
export const timeWords = (text: string, start: number, end: number): VoWord[] => {
  const raw = text.split(/\s+/).filter(Boolean);
  let open = false;
  const words = raw.map((r) => {
    const starts = r.startsWith('*') || /^["'(]\*/.test(r);
    if (starts) open = true;
    const hl = open;
    if (/\*[.,:;?!"')]*$/.test(r)) open = false;
    return {w: r.replace(/\*/g, ''), hl};
  });
  const weight = (w: string) => w.replace(/[^\w']/g, '').length + 2 + (/[.?!]["')]?$/.test(w) ? 5 : /[,:;]$/.test(w) ? 2 : 0);
  const total = words.reduce((a, x) => a + weight(x.w), 0) || 1;
  let t = start;
  return words.map(({w, hl}) => {
    const d = ((end - start) * weight(w)) / total;
    const o = {w, s: Math.round(t), e: Math.round(t + d), hl};
    t += d;
    return o;
  });
};

/** the timed words of beat n ([] until a voice exists); captions use the beat's *highlighted* text if it has one */
export const useWords = (n: number): VoWord[] => {
  const t = useContext(TimingContext);
  const b = t?.beats.find((x) => x.n === n);
  return b ? timeWords(b.caption ?? b.text, b.startFrame, b.endFrame) : [];
};

/**
 * Frame at which beat n's narration says `word` (the first word starting with it, counting from the
 * `nth` match), or `fallback` until a voice exists. Anchor an animation to the word it shows:
 * const add = useWordAt(2, 'add', sec(9));
 */
export const useWordAt = (n: number, word: string, fallback: number, nth = 1) => {
  const ws = useWords(n);
  const key = word.toLowerCase();
  const hits = ws.filter((w) => w.w.toLowerCase().replace(/[^\w']/g, '').startsWith(key));
  return hits[nth - 1]?.s ?? fallback;
};

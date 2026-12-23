import React from 'react';
import {AbsoluteFill, Audio, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {VideoProps, orientationOf, platformFit} from '../format';
import {TimingProvider, VoWord, timeWords, useVoiceTiming} from '../voice';
import {prog} from '../motion';
import {P, PFONT, PLINE, PMOTION, PTYPE} from './tokens';

/** spring 0 → 1 (with overshoot) from frame `at`; cheap for any `at` */
export const ppop = (f: number, at: number, fps: number, config: {damping: number; stiffness: number; mass: number} = PMOTION.pop) =>
  spring({frame: Math.max(-1, Math.min(90, f - at)), fps, config});

/* ---------- scenes ---------- */

/** A scene: its children exist only from `from` up to (not including) `to`. Scenes switch with a hard cut. */
export const PScene: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

/** The scene's title, small and bold at the top. Fades in at `at` (just after the cut). */
export const PTitle: React.FC<{text: string; at: number; y?: number}> = ({text, at, y}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const p = prog(f, at, PMOTION.titleIn);
  if (f < at) return null;
  const top = y ?? (height > width ? height * 0.155 : height * 0.1);
  return (
    <div style={{position: 'absolute', left: 0, width, top, transform: `translateY(-50%) translateY(${(1 - p) * 10}px)`,
      textAlign: 'center', opacity: p, fontFamily: PFONT.ui, fontWeight: 700, fontSize: PTYPE.title, color: P.ink,
      whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};

/* ---------- captions ---------- */

type Phrase = {words: VoWord[]; s: number; e: number};

/** Split timed words into short phrases: break after punctuation; split long clauses evenly. */
const phrasesOf = (words: VoWord[], nextStart: number): Phrase[] => {
  const clauses: VoWord[][] = [];
  let cur: VoWord[] = [];
  words.forEach((w) => {
    cur.push(w);
    if (/[.,:;?!]["')]?$/.test(w.w)) (clauses.push(cur), (cur = []));
  });
  if (cur.length) clauses.push(cur);
  const lines: VoWord[][] = [];
  for (const c of clauses) {
    const parts = Math.ceil(c.length / PMOTION.captionMaxWords);
    const size = Math.ceil(c.length / parts);
    for (let i = 0; i < c.length; i += size) lines.push(c.slice(i, i + size));
  }
  return lines.map((ws, i) => ({
    words: ws,
    s: ws[0].s - 2,
    e: Math.min(lines[i + 1] ? lines[i + 1][0].s - 2 : ws[ws.length - 1].e + 14, nextStart - 2),
  }));
};

/**
 * Burned-in captions: the narration in short phrases inside a chunky pill, its *highlighted* words in pink.
 * Text per beat: `override[n]`, else the beat's caption (the storyboard VO with its *highlights*), else what was spoken.
 */
const PCaptions: React.FC<{override?: Record<number, string>}> = ({override}) => {
  const f = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const timing = useVoiceTiming();
  if (!timing) return null;
  const phrases = timing.beats.flatMap((b, i) => {
    const next = timing.beats[i + 1]?.startFrame ?? timing.totalFrames;
    return phrasesOf(timeWords(override?.[b.n] ?? b.caption ?? b.text, b.startFrame, b.endFrame), next);
  });
  const ph = phrases.find((x) => f >= x.s && f < x.e);
  if (!ph) return null;
  const p = ppop(f, ph.s, fps, {damping: 13, stiffness: 300, mass: 0.5});
  const y = height > width ? height * 0.75 : height * 0.87;
  return (
    <div style={{position: 'absolute', left: width / 2, top: y, transform: `translate(-50%, -50%) scale(${0.55 + 0.45 * p})`,
      background: P.card, border: `${PLINE.outline}px solid ${P.ink}`, borderRadius: PLINE.radius,
      boxShadow: `${PLINE.shadow}px ${PLINE.shadow}px 0 ${P.ink}`, padding: '10px 34px', whiteSpace: 'nowrap',
      fontFamily: PFONT.ui, fontWeight: 700, fontSize: PTYPE.caption, color: P.ink}}>
      {ph.words.map((w, i) => (
        <span key={i} style={{color: w.hl ? P.pink : P.ink}}>{w.w}{i < ph.words.length - 1 ? ' ' : ''}</span>
      ))}
    </div>
  );
};

/* ---------- the shell ---------- */

/**
 * Shell for a playful-style video: cream dot paper + platform safe-area fit + burned-in captions + voice-over.
 * No camera: the video is a run of <PScene>s that switch with hard cuts. Children are in SCREEN px of the canvas.
 * `captions`: false to turn them off, or a per-beat override { 2: 'Use a *Bloom filter*: …' } (same words as spoken).
 */
export const PlayfulVideo: React.FC<Partial<VideoProps> & {children: React.ReactNode; captions?: boolean | Record<number, string>}> = ({
  voiceover, timing, platform = 'master', captions = true, children}) => {
  const {width: W, height: H} = useVideoConfig();
  const fit = platformFit(orientationOf(W, H), platform);
  return (
    <AbsoluteFill style={{background: P.paper, overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: `radial-gradient(${P.dot} 2.4px, transparent 2.8px)`, backgroundSize: '36px 36px',
        backgroundPosition: '18px 18px'}} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0',
        transform: fit.identity ? undefined : `translate(${fit.tx}px, ${fit.ty}px) scale(${fit.s})`}}>
        <TimingProvider timing={timing}>
          {children}
          {captions ? <PCaptions override={typeof captions === 'object' ? captions : undefined} /> : null}
        </TimingProvider>
      </div>
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
    </AbsoluteFill>
  );
};

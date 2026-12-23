/* Voice timing → video length (and beat frames for the scenes).
   Runs in Remotion's calculateMetadata, so it works the same in Studio and in renders. */
import {CalculateMetadataFunction, getStaticFiles, staticFile} from 'remotion';
import type {VideoDef, VideoProps, VoTiming} from './videos/types';

const has = (name: string) => getStaticFiles().some((f) => f.name === name);

/** the public/ folder with the video's voice: its own, or for a style version the video it redraws */
export const voiceFolderOf = (v: VideoDef) => v.variantOf?.slug ?? v.id;

/** Studio preview voice: the final vo.* if present, else the dev vo-dev.wav, else silent */
export const defaultVoice = (id: string) =>
  ['wav', 'mp3', 'm4a', 'aac'].map((e) => `${id}/vo.${e}`).find(has) ?? (has(`${id}/vo-dev.wav`) ? `${id}/vo-dev.wav` : '');

/** the timing file that belongs to the voice being played (dev ↔ vo-dev.timing.json, final ↔ vo.timing.json) */
const timingFileFor = (id: string, voiceover: string) => {
  const dev = `${id}/vo-dev.timing.json`;
  const fin = `${id}/vo.timing.json`;
  const order = voiceover.includes('vo-dev') ? [dev, fin] : [fin, dev];
  return order.find(has) ?? null;
};

export const loadTiming = async (id: string, voiceover: string): Promise<VoTiming | null> => {
  const file = timingFileFor(id, voiceover);
  if (!file) return null;
  try {
    const res = await fetch(staticFile(file));
    return res.ok ? ((await res.json()) as VoTiming) : null;
  } catch {
    return null;
  }
};

/** a style version's captions (its storyboard's VO with *highlights*), written by `npm run storyboard -- <slug> --style <style>` */
const withCaptions = async (timing: VoTiming | null, v: VideoDef): Promise<VoTiming | null> => {
  const file = v.variantOf && `${v.variantOf.slug}/captions-${v.variantOf.style}.json`;
  if (!timing || !file || !has(file)) return timing;
  try {
    const res = await fetch(staticFile(file));
    if (!res.ok) return timing;
    const {beats} = (await res.json()) as {beats: {n: number; caption: string}[]};
    return {...timing, beats: timing.beats.map((b) => ({...b, caption: beats.find((c) => c.n === b.n)?.caption ?? b.caption}))};
  } catch {
    return timing;
  }
};

/** Length = fixed durationInFrames if set, else the voice's total length, else the default. */
export const metadataFor =
  (v: VideoDef): CalculateMetadataFunction<VideoProps> =>
  async ({props}) => {
    const timing = await withCaptions(await loadTiming(voiceFolderOf(v), props.voiceover), v);
    return {
      durationInFrames: v.durationInFrames ?? timing?.totalFrames ?? v.defaultDurationInFrames,
      props: {...props, timing},
    };
  };

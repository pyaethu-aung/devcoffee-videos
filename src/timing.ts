/* Voice timing → video length (and beat frames for the scenes).
   Runs in Remotion's calculateMetadata, so it works the same in Studio and in renders. */
import {CalculateMetadataFunction, getStaticFiles, staticFile} from 'remotion';
import type {VideoDef, VideoProps, VoTiming} from './videos/types';

const has = (name: string) => getStaticFiles().some((f) => f.name === name);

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

/** Length = fixed durationInFrames if set, else the voice's total length, else the default. */
export const metadataFor =
  (v: VideoDef): CalculateMetadataFunction<VideoProps> =>
  async ({props}) => {
    const timing = await loadTiming(v.id, props.voiceover);
    return {
      durationInFrames: v.durationInFrames ?? timing?.totalFrames ?? v.defaultDurationInFrames,
      props: {...props, timing},
    };
  };

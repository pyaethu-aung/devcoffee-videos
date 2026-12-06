/* Orientation + platform formats. The table itself lives in /platforms.json (shared with the render script). */
import table from '../../platforms.json';
import type {VoTiming} from './voice';

export type Orientation = 'portrait' | 'landscape';
export type PlatformId = keyof typeof table.platforms;
export type Platform = PlatformId | 'master';
export type SafeBox = {top: number; bottom: number; left: number; right: number};

export const ORIENTATIONS = table.orientations as Record<Orientation, {width: number; height: number; label: string}>;
export const PLATFORM_IDS = Object.keys(table.platforms) as PlatformId[];

/** logical canvas of an orientation (what scenes are authored on) */
export const canvasOf = (o: Orientation) => ({width: ORIENTATIONS[o].width, height: ORIENTATIONS[o].height});
export const orientationOf = (width: number, height: number): Orientation => (width > height ? 'landscape' : 'portrait');

/** safe box scenes are authored against (= master) */
export const masterSafe = (o: Orientation): SafeBox => table.master[o].safe;

export const safeFor = (o: Orientation, p: Platform): SafeBox =>
  p === 'master' ? masterSafe(o) : (table.platforms[p][o].safe as SafeBox);

/**
 * Screen-space transform that maps the master safe box into a platform's safe box:
 * shrink (never enlarge) to fit, centre inside the platform box. Identity for master.
 */
export const platformFit = (o: Orientation, p: Platform) => {
  const m = masterSafe(o);
  const t = safeFor(o, p);
  const mW = m.right - m.left;
  const mH = m.bottom - m.top;
  const tW = t.right - t.left;
  const tH = t.bottom - t.top;
  const s = Math.min(tW / mW, tH / mH, 1);
  const tx = t.left + (tW - mW * s) / 2 - m.left * s;
  const ty = t.top + (tH - mH * s) / 2 - m.top * s;
  return {s, tx, ty, identity: s === 1 && Math.abs(tx) < 0.01 && Math.abs(ty) < 0.01};
};

/** Props every video receives (set by Root / calculateMetadata / the render script). */
export type VideoProps = {
  /** voice-over file inside /public (e.g. "<slug>/vo.wav"); "" = silent */
  voiceover: string;
  /** beat timing from the voice; filled in automatically, null before any voice exists */
  timing?: VoTiming | null;
  /** which platform's safe area to fit into; "master" = as authored */
  platform?: Platform;
};

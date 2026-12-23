/*
  Which video a command means, and where its files are.

  A video is src/videos/<slug>/ in the style it was made in. It can also have STYLE VERSIONS: the same
  beats and the same voice drawn in another style, in src/videos/<slug>/<style>/ (own storyboard.md,
  index.tsx and scenes; composition "<slug>-<style>"; `npm run new -- <slug> --style <style>`).
  Commands pick one with `--style <style>`:

    npm run storyboard -- bloom-filter                  src/videos/bloom-filter/            (catalog)
    npm run storyboard -- bloom-filter --style playful  src/videos/bloom-filter/playful/

  Voice: public/<slug>/ (vo.wav, vo-dev.wav, timing), shared by every style of the video.
  Output: out/<slug>/<style>/<platform>.mp4 (master.mp4, draft.mp4, captions.srt, …).
*/
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const STYLES = ['catalog', 'whiteboard', 'playful'];
const SHELLS = {CatalogVideo: 'catalog', WhiteboardVideo: 'whiteboard', PlayfulVideo: 'playful'};

/** catalog | whiteboard | playful, from the shell a video folder's index.tsx uses (catalog if none is found) */
export const styleOfDir = (dir) => {
  const file = path.join(dir, 'index.tsx');
  const src = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const hit = Object.keys(SHELLS).find((shell) => new RegExp(`<${shell}\\b`).test(src));
  return hit ? SHELLS[hit] : 'catalog';
};

/**
 * The video a command means: {slug, style, id, dir, variant, label}.
 * `style` omitted or equal to the video's own style → the video itself; another style → its style version.
 */
export const videoOf = (slug, style) => {
  const baseDir = path.join(ROOT, 'src/videos', slug);
  const own = styleOfDir(baseDir);
  if (!style || style === own) return {slug, style: own, id: slug, dir: baseDir, variant: false, label: slug};
  if (!STYLES.includes(style)) {
    console.error(`Unknown --style "${style}". Use: ${STYLES.join(', ')}`);
    process.exit(1);
  }
  return {slug, style, id: `${slug}-${style}`, dir: path.join(baseDir, style), variant: true, label: `${slug} --style ${style}`};
};

/** `--style <s>` from a command line, or undefined */
export const styleArg = (args) => (args.includes('--style') ? args[args.indexOf('--style') + 1] : undefined);

/** the video's output folder, relative to the project root: out/<slug>/<style> (created when `create`) */
export const outDirOf = (video, {create = true} = {}) => {
  const dir = path.join('out', video.slug, video.style);
  if (create) fs.mkdirSync(path.join(ROOT, dir), {recursive: true});
  return dir;
};

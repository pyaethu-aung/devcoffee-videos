#!/usr/bin/env node
// Scaffold a new video from a starter (it is picked up automatically).
// Usage: npm run new -- <slug> ["Title"] [--seconds 45] [--landscape] [--style catalog|whiteboard|playful]
// On an EXISTING video, `--style <other style>` creates its style version instead: src/videos/<slug>/<style>/,
// the same beats and voice drawn in another style (see scripts/lib/video.mjs).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readStoryboard} from './lib/storyboard.mjs';
import {styleOfDir} from './lib/video.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
// --seconds is optional: it only sets the storyboard's length target and the length used before
// a voice exists. After `npm run voice:dev`, the video's length follows the voice automatically.
const seconds = Number(flag('--seconds') ?? 45);
// --style: catalog (default; clean white paper, cards, calm), whiteboard (hand-drawn marker) or
// playful (cream dot paper, chunky cards, characters, hard cuts, burned-in captions)
const styleFlag = flag('--style');
const style = styleFlag ?? 'catalog';
const STARTERS = {catalog: '_template', whiteboard: '_template-whiteboard', playful: '_template-playful'};
if (!STARTERS[style]) {
  console.error(`Unknown --style "${style}". Use: ${Object.keys(STARTERS).join(', ')}`);
  process.exit(1);
}
// --landscape: 16:9 canvas (1920×1080) for regular videos; default is portrait 9:16 for Shorts/Reels/TikTok
const landscapeIdx = args.indexOf('--landscape');
const landscape = landscapeIdx !== -1;
if (landscape) args.splice(landscapeIdx, 1);
const [slug, titleArg] = args;

if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run new -- <slug> ["Title"] [--seconds 45] [--landscape] [--style catalog|whiteboard|playful]\n  slug: lowercase letters, digits and dashes, e.g. consistent-hashing\n  --seconds: optional (default 45); the length follows the voice once it exists');
  process.exit(1);
}
if (slug.startsWith('template')) {
  console.error('Slugs starting with "template" are reserved.');
  process.exit(1);
}
const dest = path.join(root, 'src/videos', slug);
if (fs.existsSync(dest) && styleFlag && styleFlag !== styleOfDir(dest)) {
  makeStyleVersion(slug, styleFlag);
  process.exit(0);
}
if (fs.existsSync(dest)) {
  console.error(`src/videos/${slug} already exists.${styleFlag ? '' : ' Add --style <style> to make a style version of it.'}`);
  process.exit(1);
}

const title = titleArg ?? slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const pascal = slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('').replace(/^(\d)/, 'V$1');

fs.cpSync(path.join(root, 'src/videos', STARTERS[style]), dest, {recursive: true});

const idx = path.join(dest, 'index.tsx');
let s = fs.readFileSync(idx, 'utf8');
s = s
  .replace(/id: 'template[a-z-]*'/, `id: '${slug}'`)
  .replaceAll('__TITLE__', title.replace(/'/g, "\\'"))
  .replaceAll('Template', pascal)
  .replace(/STARTER — copied by `npm run new[^`]*`\. /, '')
  .replace('const DURATION = sec(12);', `const DURATION = sec(${seconds});`)
  .replace("export const ORIENTATION: Orientation = 'portrait';", `export const ORIENTATION: Orientation = '${landscape ? 'landscape' : 'portrait'}';`);
fs.writeFileSync(idx, s);

const sbFile = path.join(dest, 'storyboard.md');
fs.writeFileSync(sbFile, fs.readFileSync(sbFile, 'utf8').replaceAll('__TITLE__', title).replaceAll('__SECONDS__', String(seconds))
  .replace('__FORMAT__', landscape ? 'landscape 16:9 (regular video)' : 'portrait 9:16 (Shorts / Reels / TikTok)'));

// no registry edit needed: src/videos/index.ts discovers every src/videos/<slug>/index.tsx
fs.mkdirSync(path.join(root, 'public', slug), {recursive: true});

console.log(`Created src/videos/${slug}/ (composition "${slug}", ${style} style, ${landscape ? 'landscape 16:9' : 'portrait 9:16'}, ${seconds} s) and public/${slug}/.
Next — storyboard first, nothing else until it's approved:
  1. Fill in src/videos/${slug}/storyboard.md (brief + one block per beat)
  2. npm run storyboard -- ${slug}             # review the text storyboard + checks
  3. npm run storyboard -- ${slug} --approve   # unlocks building, rendering, final voice
  4. npm run voice:dev -- ${slug}              # beat frames for timing
  5. Build the scenes, then npm run draft -- ${slug} && npm run sheet -- ${slug}`);

/* ---------- a style version of an existing video ---------- */
function makeStyleVersion(slug, style) {
  const base = path.join(root, 'src/videos', slug);
  const dest = path.join(base, style);
  if (fs.existsSync(dest)) {
    console.error(`src/videos/${slug}/${style} already exists.`);
    process.exit(1);
  }
  const sb = readStoryboard(slug);
  if (!sb) {
    console.error(`src/videos/${slug} has no storyboard.md to take the beats and narration from.`);
    process.exit(1);
  }
  const id = `${slug}-${style}`;
  const pascal = id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('').replace(/^(\d)/, 'V$1');
  const landscape = /ORIENTATION:\s*Orientation\s*=\s*'landscape'/.test(fs.readFileSync(path.join(base, 'index.tsx'), 'utf8'));
  fs.cpSync(path.join(root, 'src/videos', STARTERS[style]), dest, {recursive: true});
  // one folder deeper: every relative import gains a "../"
  for (const f of fs.readdirSync(dest, {recursive: true}).filter((f) => f.endsWith('.tsx'))) {
    const p = path.join(dest, f);
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/from '\.\.\//g, "from '../../"));
  }
  const idx = path.join(dest, 'index.tsx');
  fs.writeFileSync(idx, fs.readFileSync(idx, 'utf8')
    .replace(/id: 'template[a-z-]*',/, `id: '${id}',\n  variantOf: {slug: '${slug}', style: '${style}'},`)
    .replaceAll('__TITLE__', `${sb.title.replace(/'/g, "\\'")} (${style})`)
    .replaceAll('Template', pascal)
    .replace(/STARTER — copied by `npm run new[^`]*`\. /, `STYLE VERSION of ${slug}: same beats and voice (public/${slug}/). `)
    .replace("export const ORIENTATION: Orientation = 'portrait';", `export const ORIENTATION: Orientation = '${landscape ? 'landscape' : 'portrait'}';`));

  // storyboard: the video's brief, beats and narration; the visual fields are this style's to write
  const starter = readStoryboard(STARTERS[style]);
  const styleNotes = starter.md.match(/^- Style notes:.*$/m)?.[0] ?? `- Style notes: ${style}; TODO`;
  const mapLine = starter.md.match(/^- (?:Scene|World) map:.*$/m)?.[0] ?? '- World map: TODO';
  const camera = style === 'playful' ? 'cut' : 'TODO';
  const brief = sb.md.slice(sb.md.indexOf('## Brief'), sb.md.indexOf('## Beats'))
    .replace(/^- Style notes:.*$/m, styleNotes)
    .replace(/^- (?:Scene|World) map:.*$/m, `${mapLine}\n- Voice: shared with ${slug} (public/${slug}/): keep every beat's time and spoken words; the VO may only add *highlights*`);
  const beats = sb.beats.map((b) => [
    `### ${b.n} · ${b.title} (${b.from}–${b.to} s)`,
    ...b.vo.map((v) => `- VO: ${v}`),
    '- Screen: TODO', '- Draw: TODO', `- Camera: ${camera}`, '- Zone: TODO',
  ].join('\n')).join('\n\n');
  fs.writeFileSync(path.join(dest, 'storyboard.md'),
    `# Storyboard — ${sb.title} (${style})\n\nStatus: draft\n\n${brief}## Beats\n\n${beats}\n`);

  console.log(`Created src/videos/${slug}/${style}/ (composition "${id}", ${style} style version of ${slug}; voice from public/${slug}/).
Next — storyboard first:
  1. Fill in the Screen, Draw, Camera and Zone lines of src/videos/${slug}/${style}/storyboard.md
  2. npm run storyboard -- ${slug} --style ${style}             # review + checks (beats and words must match ${slug})
  3. npm run storyboard -- ${slug} --style ${style} --approve
  4. Build the scenes, then npm run draft -- ${slug} --style ${style} && npm run sheet -- ${slug} --style ${style}`);
}


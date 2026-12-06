#!/usr/bin/env node
// Scaffold a new video from a starter (it is picked up automatically).
// Usage: npm run new -- <slug> ["Title"] [--seconds 45] [--landscape] [--style catalog|whiteboard]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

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
// --style: catalog (default; clean white paper, cards, calm) or whiteboard (hand-drawn marker)
const style = flag('--style') ?? 'catalog';
const STARTERS = {catalog: '_template', whiteboard: '_template-whiteboard'};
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
  console.error('Usage: npm run new -- <slug> ["Title"] [--seconds 45] [--landscape] [--style catalog|whiteboard]\n  slug: lowercase letters, digits and dashes, e.g. consistent-hashing\n  --seconds: optional (default 45); the length follows the voice once it exists');
  process.exit(1);
}
if (slug.startsWith('template')) {
  console.error('Slugs starting with "template" are reserved.');
  process.exit(1);
}
const dest = path.join(root, 'src/videos', slug);
if (fs.existsSync(dest)) {
  console.error(`src/videos/${slug} already exists.`);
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

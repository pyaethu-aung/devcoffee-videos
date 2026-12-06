#!/usr/bin/env node
/*
  Render a video. Needs an approved storyboard (npm run storyboard -- <slug> --approve) or --force.

    npm run render -- <slug>                         master        → out/<slug>.mp4 (1080p, as authored)
    npm run render -- <slug> --platform all          every platform → out/<slug>-<platform>.mp4
    npm run render -- <slug> --platform youtube,tiktok
    npm run draft  -- <slug> [--platform tiktok]     half-res preview → out/<slug>[-<platform>]-draft.mp4

  Platforms come from platforms.json (youtube, tiktok, instagram, facebook, threads):
    - each file is the SAME video fitted into that platform's safe area (no scene changes, same voice);
    - YouTube renders at 2× = 4K (2160×3840 portrait / 3840×2160 landscape); the others at 1080p;
    - platforms with identical settings are rendered once and copied (portrait "all" = 3 renders).

  Voice-over auto-detect (unless --vo <file> or --silent):
    draft : public/<slug>/vo-dev.wav, else the final vo.*
    render: public/<slug>/vo.{wav,mp3,m4a,aac}, else vo-dev.wav (with a warning)
*/
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {requireApproved} from './lib/storyboard.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const table = JSON.parse(fs.readFileSync(path.join(root, 'platforms.json'), 'utf8'));
const args = process.argv.slice(2);
const has = (n) => args.includes(n);
const val = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const VALUE_FLAGS = ['--vo', '--platform'];
const slug = args.find((a, i) => !a.startsWith('--') && !VALUE_FLAGS.includes(args[i - 1]));
if (!slug) {
  console.error(`Usage: npm run render -- <slug> [--platform <${Object.keys(table.platforms).join('|')}|all>] [--draft] [--vo <file>] [--silent] [--force]`);
  process.exit(1);
}
const draft = has('--draft');
requireApproved(slug, {force: has('--force'), action: draft ? 'Draft rendering' : 'Rendering'});

/* ---------- orientation (from the video's index.tsx; default portrait) ---------- */
const indexFile = path.join(root, 'src/videos', slug, 'index.tsx');
const src = fs.existsSync(indexFile) ? fs.readFileSync(indexFile, 'utf8') : '';
const orientation = /ORIENTATION:\s*Orientation\s*=\s*'landscape'|orientation:\s*'landscape'/.test(src) ? 'landscape' : 'portrait';
const canvas = table.orientations[orientation];

/* ---------- which outputs ---------- */
const platArg = val('--platform');
let targets = ['master'];
if (platArg) {
  targets = platArg === 'all' ? Object.keys(table.platforms) : platArg.split(',').map((s) => s.trim()).filter(Boolean);
  const unknown = targets.filter((t) => t !== 'master' && !table.platforms[t]);
  if (unknown.length) {
    console.error(`Unknown platform: ${unknown.join(', ')}. Known: ${Object.keys(table.platforms).join(', ')}, master, all`);
    process.exit(1);
  }
}
const settingsOf = (t) =>
  t === 'master' ? {scale: 1, safe: table.master[orientation].safe} : {scale: table.platforms[t].scale ?? 1, safe: table.platforms[t][orientation].safe};
// group identical settings → one render, then copies
const groups = new Map();
for (const t of targets) {
  const key = JSON.stringify(settingsOf(t));
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(t);
}

/* ---------- voice-over ---------- */
let vo = val('--vo');
if (vo && !vo.includes('/')) vo = `${slug}/${vo}`;
const exists = (p) => fs.existsSync(path.join(root, 'public', p));
const finalVo = ['wav', 'mp3', 'm4a', 'aac'].map((e) => `${slug}/vo.${e}`).find(exists);
const devVo = exists(`${slug}/vo-dev.wav`) ? `${slug}/vo-dev.wav` : undefined;
if (!vo && !has('--silent')) {
  vo = draft ? devVo ?? finalVo : finalVo ?? devVo;
  if (!draft && vo && vo === devVo) console.warn('⚠ No final voice yet — rendering with the DEV (macOS say) voice. Run npm run voice:final first.');
}
if (vo && !exists(vo)) {
  console.error(`Voice-over not found: public/${vo}`);
  process.exit(1);
}

/* ---------- render ---------- */
const outName = (t) => `out/${slug}${t === 'master' ? '' : '-' + t}${draft ? '-draft' : ''}.mp4`;
const summary = [];
console.log(`${slug} · ${orientation} ${canvas.width}×${canvas.height} · ${vo ? `voice public/${vo}` : 'silent'} · ${targets.length} output(s), ${groups.size} render(s)\n`);
for (const [key, members] of groups) {
  const {scale} = JSON.parse(key);
  const s = draft ? 0.5 : scale;
  const first = outName(members[0]);
  const props = {voiceover: vo ?? '', platform: members[0]};
  const cli = ['remotion', 'render', slug, first, `--props=${JSON.stringify(props)}`, `--scale=${s}`];
  if (draft) cli.push('--crf=26');
  console.log(`▶ ${members.join(' + ')} → ${canvas.width * s}×${canvas.height * s}${s === 2 ? ' (4K)' : ''}`);
  const r = spawnSync('npx', cli, {cwd: root, stdio: 'inherit'});
  if (r.status !== 0) process.exit(r.status ?? 1);
  for (const t of members.slice(1)) fs.copyFileSync(path.join(root, first), path.join(root, outName(t)));
  for (const t of members) summary.push({t, file: outName(t), res: `${canvas.width * s}×${canvas.height * s}`});
}
console.log('\nOutputs:');
for (const o of summary) {
  const mb = (fs.statSync(path.join(root, o.file)).size / 1e6).toFixed(1);
  console.log(`  ${o.t.padEnd(10)} ${o.res.padEnd(10)} ${String(mb).padStart(6)} MB  ${o.file}`);
}

#!/usr/bin/env node
/*
  Render a video. Needs an approved storyboard (npm run storyboard -- <slug> --approve) or --force.

    npm run render -- <slug>                         master        → out/<slug>/<style>/master.mp4 (1080p, as authored)
    npm run render -- <slug> --platform all          every platform → out/<slug>/<style>/<platform>.mp4
    npm run render -- <slug> --platform youtube,tiktok
    npm run draft  -- <slug> [--platform tiktok]     half-res preview → out/<slug>/<style>/[<platform>-]draft.mp4

  <style> is the video's style (catalog, whiteboard or playful), read from its index.tsx.
  --style <style> renders the video's style version instead (src/videos/<slug>/<style>/, same voice;
  scripts/lib/video.mjs).

  Platforms come from platforms.json (youtube, tiktok, instagram, facebook, threads, web):
    - each file is the SAME video fitted into that platform's safe area (no scene changes, same voice);
    - YouTube renders at 2× = 4K (2160×3840 portrait / 3840×2160 landscape); the others at 1080p;
    - platforms with identical settings are rendered once and copied (portrait "all" = 3 renders);
    - web (an "encode" platform) is not rendered: it is shrunk from a render with the same safe box
      (YouTube's, in "all") to 720p, small and fast-starting, with web.jpg (poster) and
      captions.vtt next to it. --poster <sec> picks the poster frame
      (default: half a second after beat 1's narration ends, while the hook holds still).

  Voice-over auto-detect (unless --vo <file> or --silent):
    draft : public/<slug>/vo-dev.wav, else the final vo.*
    render: public/<slug>/vo.{wav,mp3,m4a,aac}, else vo-dev.wav (with a warning)
*/
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {requireApproved} from './lib/storyboard.mjs';
import {outDirOf, styleArg, videoOf} from './lib/video.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const table = JSON.parse(fs.readFileSync(path.join(root, 'platforms.json'), 'utf8'));
const args = process.argv.slice(2);
const has = (n) => args.includes(n);
const val = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const VALUE_FLAGS = ['--vo', '--platform', '--poster', '--style'];
const slug = args.find((a, i) => !a.startsWith('--') && !VALUE_FLAGS.includes(args[i - 1]));
if (!slug) {
  console.error(`Usage: npm run render -- <slug> [--platform <${Object.keys(table.platforms).join('|')}|all>] [--style <style>] [--draft] [--vo <file>] [--silent] [--force] [--poster <sec>]`);
  process.exit(1);
}
const draft = has('--draft');
const video = videoOf(slug, styleArg(args)); // the video itself, or its style version with --style
requireApproved(video, {force: has('--force'), action: draft ? 'Draft rendering' : 'Rendering'});

/* ---------- orientation (from the video's index.tsx; default portrait) ---------- */
const indexFile = path.join(video.dir, 'index.tsx');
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
const SRC = '@src'; // a 1× render made only as the source of an encoded file, deleted afterwards
const baseOf = (t) => (t.endsWith(SRC) ? t.slice(0, -SRC.length) : t);
const settingsOf = (t) =>
  baseOf(t) === 'master'
    ? {scale: 1, safe: table.master[orientation].safe}
    : t.endsWith(SRC)
      ? {scale: 1, safe: table.platforms[baseOf(t)][orientation].safe}
      : {scale: table.platforms[t].scale ?? 1, safe: table.platforms[t][orientation].safe};
const safeKey = (t) => JSON.stringify(settingsOf(t).safe);
// encoded platforms (web) are shrunk from a render with the same safe box; drafts render them like any other
const encodeOf = (t) => (!draft && t !== 'master' ? table.platforms[t].encode : undefined);
const encTargets = targets.filter((t) => encodeOf(t));
const renderTargets = targets.filter((t) => !encodeOf(t));
for (const t of encTargets) {
  if (!renderTargets.some((x) => safeKey(x) === safeKey(t))) renderTargets.push(t + SRC);
}
// group identical settings → one render, then copies
const groups = new Map();
for (const t of renderTargets) {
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
const dir = outDirOf(video); // out/<slug>/<style>
const outName = (t) =>
  t.endsWith(SRC)
    ? `${dir}/${baseOf(t)}-src.mp4`
    : draft ? `${dir}/${t === 'master' ? '' : t + '-'}draft.mp4` : `${dir}/${t}.mp4`;
const summary = [];
console.log(`${video.id} · ${orientation} ${canvas.width}×${canvas.height} · ${vo ? `voice public/${vo}` : 'silent'} · ${targets.length} output(s), ${groups.size} render(s)\n`);
for (const [key, members] of groups) {
  const {scale} = JSON.parse(key);
  const s = draft ? 0.5 : scale;
  const first = outName(members[0]);
  const props = {voiceover: vo ?? '', platform: baseOf(members[0])};
  const cli = ['remotion', 'render', video.id, first, `--props=${JSON.stringify(props)}`, `--scale=${s}`];
  if (draft) cli.push('--crf=26');
  console.log(`▶ ${members.map((m) => (m.endsWith(SRC) ? `${baseOf(m)} (source, removed after)` : m)).join(' + ')} → ${canvas.width * s}×${canvas.height * s}${s === 2 ? ' (4K)' : ''}`);
  const r = spawnSync('npx', cli, {cwd: root, stdio: 'inherit'});
  if (r.status !== 0) process.exit(r.status ?? 1);
  for (const t of members.slice(1)) fs.copyFileSync(path.join(root, first), path.join(root, outName(t)));
  for (const t of members) summary.push({t, file: outName(t), res: `${canvas.width * s}×${canvas.height * s}`, scale: s});
}

/* ---------- encoded files (web): shrink the best render with the same safe box, + poster + captions ---------- */
const run = (cmd, a) => {
  const r = spawnSync(cmd, a, {cwd: root, stdio: ['ignore', 'pipe', 'inherit']});
  if (r.status !== 0) process.exit(r.status ?? 1);
  return r.stdout.toString();
};
const extras = [];
for (const t of encTargets) {
  const enc = encodeOf(t);
  const src = summary.filter((o) => safeKey(o.t) === safeKey(t)).sort((a, b) => b.scale - a.scale)[0];
  const portrait = canvas.height >= canvas.width;
  const long = Math.round((enc.shortSide * (portrait ? canvas.height / canvas.width : canvas.width / canvas.height)) / 2) * 2;
  const [w, h] = portrait ? [enc.shortSide, long] : [long, enc.shortSide];
  const file = outName(t);
  console.log(`▶ ${t} → ${w}×${h}, shrunk from ${src.file}`);
  run('ffmpeg', ['-loglevel', 'error', '-y', '-i', src.file, '-vf', `scale=${w}:${h}:flags=lanczos`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(enc.crf ?? 26), '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', `${enc.audioKbps ?? 128}k`, '-movflags', '+faststart', file]);
  // poster: a still moment of the hook (half a second into the hold after beat 1's narration)
  const timingFile = ['vo.timing.json', 'vo-dev.timing.json'].map((f) => path.join(root, 'public', slug, f)).find((f) => fs.existsSync(f));
  const timing = timingFile ? JSON.parse(fs.readFileSync(timingFile, 'utf8')) : undefined;
  const b1 = timing?.beats?.[0];
  const posterSec = val('--poster') !== undefined ? Number(val('--poster')) : b1 ? (b1.endFrame + 15) / (timing.fps ?? 30) : 3;
  const poster = file.replace(/\.mp4$/, '.jpg');
  run('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(posterSec), '-i', file, '-frames:v', '1', '-q:v', '3', poster]);
  extras.push({t: `${t} poster`, file: poster, res: `${w}×${h}`});
  // captions (.vtt) from the final voice's timing; skipped if there's no final voice yet
  if (fs.existsSync(path.join(root, 'public', slug, 'vo.timing.json'))) {
    run('node', ['scripts/captions.mjs', slug, '--style', video.style]);
    extras.push({t: `${t} captions`, file: `${dir}/captions.vtt`, res: ''});
  } else console.warn(`⚠ No final voice timing yet: no captions for ${t}. Run npm run captions -- ${slug} after voice:final.`);
  summary.push({t, file, res: `${w}×${h}`});
}
for (const o of summary.filter((x) => x.t.endsWith(SRC))) fs.rmSync(path.join(root, o.file));
summary.splice(0, summary.length, ...summary.filter((x) => !x.t.endsWith(SRC)), ...extras);
console.log('\nOutputs:');
for (const o of summary) {
  const mb = (fs.statSync(path.join(root, o.file)).size / 1e6).toFixed(1);
  console.log(`  ${o.t.padEnd(14)} ${o.res.padEnd(10)} ${String(mb).padStart(6)} MB  ${o.file}`);
}

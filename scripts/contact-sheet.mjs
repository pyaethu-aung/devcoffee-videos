#!/usr/bin/env node
// Grab frames from a rendered video into one image — the way to review a cut without watching it.
// Usage: npm run sheet -- <slug | path/to.mp4> [--style playful] [--platform instagram] [--times 0.5,4,9.5] [--cols 8]
// A slug picks the newer of out/<slug>/<style>/draft.mp4 and master.mp4, or <platform>.mp4 with --platform.
// Default: 24 frames evenly spaced. Output: <name>-sheet.png next to the video.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {outDirOf, styleArg, videoOf} from './lib/video.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const val = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const target = args.find((a, i) => !a.startsWith('--') && !['--times', '--cols', '--platform', '--style'].includes(args[i - 1]));
if (!target) {
  console.error('Usage: npm run sheet -- <slug | file.mp4> [--style playful] [--platform instagram] [--times 0.5,4,9.5] [--cols 8]');
  process.exit(1);
}
let file = target.endsWith('.mp4') ? path.resolve(target) : null;
if (!file) {
  const dir = path.join(root, outDirOf(videoOf(target, styleArg(args)), {create: false}));
  const plat = val('--platform');
  const names = plat ? [`${plat}-draft.mp4`, `${plat}.mp4`] : ['draft.mp4', 'master.mp4'];
  const cands = names.map((n) => path.join(dir, n)).filter((p) => fs.existsSync(p)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  file = cands[0];
}
if (!file || !fs.existsSync(file)) {
  console.error(`No video found for "${target}"${val('--platform') ? ' (' + val('--platform') + ')' : ''}. Render first: npm run draft -- ${target}`);
  process.exit(1);
}
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());
const times = val('--times')
  ? val('--times').split(',').map(Number)
  : Array.from({length: 24}, (_, i) => +(((i + 0.5) * dur) / 24).toFixed(2));
const cols = Number(val('--cols') ?? 8);
const rows = Math.ceil(times.length / cols);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-'));
times.forEach((t, i) => {
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', 'scale=270:-1',
    path.join(tmp, `f${String(i).padStart(3, '0')}.png`)]);
});
const name = path.basename(file, '.mp4');
const out = path.join(path.dirname(file), `${name}-sheet.png`);
fs.mkdirSync(path.dirname(out), {recursive: true});
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(tmp, 'f%03d.png'),
  '-vf', `tile=${cols}x${rows}:padding=4`, '-frames:v', '1', out]);
fs.rmSync(tmp, {recursive: true, force: true});
console.log(`${out}\nframes (s, left→right, top→bottom): ${times.join(', ')}`);

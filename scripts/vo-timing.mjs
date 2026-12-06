#!/usr/bin/env node
// Find the pauses in a voice-over so beats can be re-timed to it.
// Usage: npm run vo-timing -- <slug | path/to/audio> [--noise -35] [--min 0.35]
// Prints every spoken segment with start/end in seconds AND frames (30 fps);
// pauses ≥ 0.8 s are marked as paragraph breaks (= beat boundaries in storyboard.md).
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const FPS = 30;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const val = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const target = args.find((a, i) => !a.startsWith('--') && !['--noise', '--min'].includes(args[i - 1]));
if (!target) {
  console.error('Usage: npm run vo-timing -- <slug | audio file> [--noise -35] [--min 0.35]');
  process.exit(1);
}
let file = fs.existsSync(target) ? target : null;
if (!file) file = ['wav', 'mp3', 'm4a', 'aac'].map((e) => path.join(root, 'public', target, `vo.${e}`)).find((p) => fs.existsSync(p));
if (!file) {
  console.error(`No audio found: give a path, or put public/${target}/vo.wav`);
  process.exit(1);
}
const noise = val('--noise') ?? '-35';
const min = val('--min') ?? '0.35';
const r = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', `silencedetect=noise=${noise}dB:d=${min}`, '-f', 'null', '-'], {encoding: 'utf8'});
const log = r.stderr;
const total = (() => {
  const m = log.match(/Duration: (\d+):(\d+):([\d.]+)/);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : NaN;
})();
const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);

const segs = [];
let cur = 0;
starts.forEach((s, i) => {
  if (s > cur + 0.05) segs.push({a: cur, b: s, pauseAfter: (ends[i] ?? total) - s});
  cur = ends[i] ?? total;
});
if (cur < total - 0.05) segs.push({a: cur, b: total, pauseAfter: 0});

const fr = (t) => Math.round(t * FPS);
const shown = path.relative(root, file).startsWith('..') ? path.resolve(file) : path.relative(root, file);
console.log(`${shown} — ${total.toFixed(2)} s = ${fr(total)} frames\n`);
console.log(' #   start      end      frames       pause');
let para = 1;
console.log(`-- paragraph ${para}`);
segs.forEach((s, i) => {
  console.log(`${String(i + 1).padStart(2)}  ${s.a.toFixed(2).padStart(6)}s  ${s.b.toFixed(2).padStart(6)}s  ${String(fr(s.a)).padStart(5)}–${String(fr(s.b)).padEnd(5)}  ${s.pauseAfter ? s.pauseAfter.toFixed(2) + 's' : ''}`);
  if (s.pauseAfter >= 0.8 && i < segs.length - 1) console.log(`-- paragraph ${++para}`);
});
console.log(`\nSet the video's DURATION to ≥ ${fr(total) + 30} frames (VO + 1 s tail).`);

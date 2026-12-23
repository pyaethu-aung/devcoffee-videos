#!/usr/bin/env node
/*
  Caption files from the voice's timing file: free, no voice or render needed.

    npm run captions -- <slug>          → out/<slug>/<style>/captions.srt + .vtt from public/<slug>/vo.timing.json (final voice)
    npm run captions -- <slug> --dev    → captions-dev.srt + .vtt from vo-dev.timing.json (for checking before the final voice)
    npm run captions -- <slug> --style playful   → into the style version's folder, out/<slug>/playful/ (same voice, same cues)

  .srt is for uploading to the platforms; .vtt (WebVTT, same cues) is for a <video> on a web page.

  The timing file holds each beat's exact spoken text and its start/end time. Each beat is split into
  short cues (one line of at most seven words, breaking at sentence ends and commas first, then into
  even lines that never end on a word like "a" or "to"), and the beat's
  time is shared between its cues by length, so a cue appears while its words are spoken.
  Every platform file uses the same voice track, so one .srt fits all of them.
*/
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {outDirOf, styleArg, videoOf} from './lib/video.mjs';

const MAX_CHARS = 42; // one caption line: readable on a phone, the usual subtitle limit
const MAX_WORDS = 7;
const MIN_CUE_SEC = 0.8; // shorter cues flash past; merged with a neighbour instead
const LINGER_SEC = 0.4; // the last cue of a beat stays a moment after the words end (never past the next beat)

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const slug = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--style');
if (!slug) {
  console.error('Usage: npm run captions -- <slug> [--dev]');
  process.exit(1);
}
const dev = args.includes('--dev');
const timingPath = path.join(root, 'public', slug, dev ? 'vo-dev.timing.json' : 'vo.timing.json');
if (!fs.existsSync(timingPath)) {
  console.error(`No timing file: ${path.relative(root, timingPath)}\nRun npm run ${dev ? 'voice:dev' : 'voice:final'} -- ${slug} first${dev ? '' : ' (or use --dev)'}.`);
  process.exit(1);
}
const timing = JSON.parse(fs.readFileSync(timingPath, 'utf8'));

/* ---------- split a beat's text into one-line cues ---------- */
// a line should not end on a word that leans on the next one ("check if a / username")
const WEAK = new Set('a an the to of if and or but nor so with for in on at by from as is are was be that this these those your you how do does can will its it\'s'.split(' '));
const fits = (ws) => ws.length <= MAX_WORDS && ws.join(' ').length <= MAX_CHARS;
// split a clause into the fewest lines that fit, as even as possible, avoiding weak line endings
const balance = (words) => {
  if (fits(words)) return [words.join(' ')];
  const best = []; // best[k] = {cost, cuts} for words[0..k)
  best[0] = {cost: 0, cuts: []};
  const target = words.join(' ').length / Math.ceil(words.join(' ').length / MAX_CHARS);
  for (let k = 1; k <= words.length; k++) {
    for (let j = Math.max(0, k - MAX_WORDS); j < k; j++) {
      const line = words.slice(j, k);
      if (!best[j] || !fits(line)) continue;
      const weak = k < words.length && WEAK.has(line[line.length - 1].toLowerCase().replace(/[^a-z']/g, ''));
      const cost = best[j].cost + 1000 + (line.join(' ').length - target) ** 2 + (weak ? 400 : 0);
      if (!best[k] || cost < best[k].cost) best[k] = {cost, cuts: [...best[j].cuts, k]};
    }
  }
  let from = 0;
  return best[words.length].cuts.map((k) => words.slice(from, (from = k)).join(' '));
};
const chunk = (text) => {
  const out = [];
  for (const sentence of text.trim().split(/(?<=[.?!])\s+/)) {
    // clauses: break after a comma/colon when both sides have at least three words
    const words = sentence.split(/\s+/).filter(Boolean);
    let cur = [];
    words.forEach((w, i) => {
      cur.push(w);
      if (/[,;:]$/.test(w) && cur.length >= 3 && words.length - i - 1 >= 3) (out.push(...balance(cur)), (cur = []));
    });
    if (cur.length) out.push(...balance(cur));
  }
  return out;
};

/* ---------- time the cues ---------- */
const cues = [];
timing.beats.forEach((b, i) => {
  let parts = chunk(b.text);
  const span = b.endSec - b.startSec;
  // merge cues that would be too short to read
  const weight = (s) => s.length + 2;
  const total = () => parts.reduce((a, s) => a + weight(s), 0);
  while (parts.length > 1 && parts.some((s) => (weight(s) / total()) * span < MIN_CUE_SEC)) {
    const k = parts.findIndex((s) => (weight(s) / total()) * span < MIN_CUE_SEC);
    const j = k === parts.length - 1 ? k - 1 : k;
    parts.splice(j, 2, parts[j] + ' ' + parts[j + 1]);
  }
  const next = timing.beats[i + 1]?.startSec ?? timing.totalSec;
  let t = b.startSec;
  parts.forEach((s, k) => {
    const len = (weight(s) / total()) * span;
    const end = k === parts.length - 1 ? Math.min(b.endSec + LINGER_SEC, next - 0.05) : t + len;
    cues.push({start: t, end, text: s});
    t += len;
  });
});

/* ---------- write SRT + WebVTT (same cues; they differ only in the header and the ms separator) ---------- */
const stamp = (sec, sep) => {
  const ms = Math.max(0, Math.round(sec * 1000));
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`;
};
const srt = cues.map((c, i) => `${i + 1}\n${stamp(c.start, ',')} --> ${stamp(c.end, ',')}\n${c.text}\n`).join('\n');
const vtt = 'WEBVTT\n\n' + cues.map((c) => `${stamp(c.start, '.')} --> ${stamp(c.end, '.')}\n${c.text}\n`).join('\n');
const outPath = path.join(root, outDirOf(videoOf(slug, styleArg(process.argv.slice(2)))), `captions${dev ? '-dev' : ''}.srt`);
fs.mkdirSync(path.dirname(outPath), {recursive: true});
fs.writeFileSync(outPath, srt);
fs.writeFileSync(outPath.replace(/\.srt$/, '.vtt'), vtt);

console.log(`→ ${path.relative(root, outPath)} + .vtt  (${cues.length} cues from ${path.relative(root, timingPath)}${timing.voice ? ', voice ' + timing.voice : ''})`);
for (const c of cues) console.log(`  ${c.start.toFixed(2).padStart(6)}–${c.end.toFixed(2).padEnd(6)} ${c.text}`);
if (dev) console.log('\nNote: timed to the dev voice. Run it again without --dev after voice:final.');
console.log('Upload the .srt with every platform file (they share the same voice track); the .vtt goes with the web file. See docs/platforms.md.');

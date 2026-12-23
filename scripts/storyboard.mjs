#!/usr/bin/env node
/*
  Review a video's text storyboard before anything slow or paid runs.

    npm run storyboard -- <slug>             print the storyboard + checks
    npm run storyboard -- <slug> --approve   mark it approved (locks this exact content)
    npm run storyboard -- <slug> --unapprove back to draft
    npm run storyboard -- <slug> --style playful   a style version (src/videos/<slug>/playful/storyboard.md)

  A style version shares the video's voice, so its beats and spoken words must match the video's own
  storyboard (checked here). Its VO may add *highlights* for burned-in captions; they are written to
  public/<slug>/captions-<style>.json on every run, which the style version's captions read.

  Approval stores a hash of the file. Editing the storyboard afterwards makes the approval stale,
  and draft/render/voice:final refuse to run until it is approved again.
*/
import fs from 'node:fs';
import path from 'node:path';
import {captionText, readStoryboard, spokenText, storyboardPath} from './lib/storyboard.mjs';
import {ROOT, styleArg, videoOf} from './lib/video.mjs';

const args = process.argv.slice(2);
const slug = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--style');
if (!slug) {
  console.error('Usage: npm run storyboard -- <slug> [--style <style>] [--approve | --unapprove]');
  process.exit(1);
}
const video = videoOf(slug, styleArg(args));
const name = video.label;
const sbRel = path.relative(ROOT, storyboardPath(video));
const sb = readStoryboard(video);
if (!sb) {
  console.error(`No storyboard: ${sbRel} (npm run new${video.variant ? ` -- ${name}` : ''} creates one).`);
  process.exit(1);
}

const MAX_WPS = 3; // spoken words per second of beat; the 1 s hold after each line is checked by voice:dev
const MAX_SCREEN_WORDS = 7; // words in one on-screen sentence

/* ---------- checks ---------- */
const warnings = [];
const errors = [];
const words = (s) => s.split(/\s+/).filter(Boolean).length;
// lowercase words without punctuation; digits as spoken words, so *1* matches "one"
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const norm = (t) => t.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ')
  .split(/\s+/).filter(Boolean).map((w) => (/^\d+$/.test(w) && +w <= 10 ? NUM[+w] : w)).join(' ');
if (!sb.beats.length) errors.push('No beats. Use headings like "### 1 · Hook (0–5 s)".');
sb.beats.forEach((b, i) => {
  const tag = `beat ${b.n}`;
  if (b.n !== i + 1) warnings.push(`${tag}: numbering out of order (expected ${i + 1})`);
  if (b.to <= b.from) errors.push(`${tag}: end time must be after start time`);
  const prev = sb.beats[i - 1];
  if (prev && Math.abs(prev.to - b.from) > 0.01) warnings.push(`${tag}: starts at ${b.from}s but beat ${prev.n} ends at ${prev.to}s`);
  const vo = spokenText(b);
  if (!vo || /^…+$/.test(vo)) errors.push(`${tag}: missing VO line`);
  const wps = words(vo) / (b.to - b.from);
  if (wps > MAX_WPS) warnings.push(`${tag}: VO is ${wps.toFixed(1)} words/s (max ${MAX_WPS}) — shorten the line or lengthen the beat`);
  if (!b.screen.length) warnings.push(`${tag}: no on-screen sentence`);
  b.screen.forEach((s) => {
    if (words(s.replace(/[*]/g, '')) > MAX_SCREEN_WORDS) warnings.push(`${tag}: on-screen sentence "${s}" is over ${MAX_SCREEN_WORDS} words`);
    if ((s.match(/\*[^*]+\*/g) ?? []).length > 1) warnings.push(`${tag}: more than one *highlighted* word in "${s}"`);
    // the highlighted word must be heard in this beat, so screen and voice use the same key words
    for (const m of s.match(/\*([^*]+)\*/g) ?? []) {
      const hl = norm(m.replace(/\*/g, ''));
      if (hl && !` ${norm(vo)} `.includes(` ${hl} `)) warnings.push(`${tag}: highlighted "${m.replace(/\*/g, '')}" isn't spoken in this beat's VO — use the narration's own key word`);
    }
  });
  if (!b.draw.length) warnings.push(`${tag}: nothing to draw`);
  if (!b.camera.length) warnings.push(`${tag}: no camera note`);
});
const total = sb.beats.length ? sb.beats[sb.beats.length - 1].to : 0;
const target = parseFloat(sb.brief['length target'] ?? sb.brief['length'] ?? '');
if (target && Math.abs(total - target) > 8) warnings.push(`total ${total}s is far from the ${target}s target`);
const landscape = /landscape/i.test(sb.brief['format'] ?? '');
if (!landscape && total > 60) warnings.push(`total ${total}s is over 60 s for a portrait Short (≤ 60 s posts everywhere; longer limits vary by platform)`);
for (const k of ['topic', 'key takeaway']) if (!sb.brief[k] || /^…|TODO/.test(sb.brief[k])) warnings.push(`brief: "${k}" is empty`);
// a style version speaks with the video's own voice: same beats, same words
if (video.variant) {
  const base = readStoryboard(slug);
  if (!base) errors.push(`no storyboard for "${slug}", whose voice this style version uses`);
  else {
    if (base.beats.length !== sb.beats.length) errors.push(`${sb.beats.length} beats, but "${slug}" has ${base.beats.length}: a style version keeps the same beats (it shares the voice)`);
    sb.beats.forEach((b) => {
      const o = base.beats.find((x) => x.n === b.n);
      if (!o) return;
      if (o.from !== b.from || o.to !== b.to) errors.push(`beat ${b.n}: ${b.from}–${b.to} s, but "${slug}" has ${o.from}–${o.to} s (shared voice)`);
      if (spokenText(o) !== spokenText(b)) errors.push(`beat ${b.n}: the VO's words differ from "${slug}" (only *highlights* may change; the voice is shared)`);
    });
  }
  const capFile = path.join(ROOT, 'public', slug, `captions-${video.style}.json`);
  fs.mkdirSync(path.dirname(capFile), {recursive: true});
  fs.writeFileSync(capFile, JSON.stringify({style: video.style, beats: sb.beats.map((b) => ({n: b.n, caption: captionText(b)}))}, null, 2) + '\n');
}
const todos = sb.md.split('\n').filter((l) => /\bTODO\b/.test(l)).length;
if (todos) errors.push(`${todos} line${todos > 1 ? 's' : ''} still contain TODO placeholders`);

/* ---------- approve / unapprove ---------- */
const d = new Date(); // not in the render path; fine to read the clock here
const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const setStatus = (line) => {
  const md = /^Status:.*$/m.test(sb.md) ? sb.md.replace(/^Status:.*$/m, line) : sb.md.replace(/^(#.*\n)/, `$1\n${line}\n`);
  fs.writeFileSync(sb.path, md);
};
if (args.includes('--approve')) {
  if (errors.length) {
    console.error(`Cannot approve — fix these first:\n${errors.map((e) => '  ✗ ' + e).join('\n')}`);
    process.exit(1);
  }
  setStatus(`Status: approved · ${sb.hash} · ${today}`);
  console.log(`✓ Storyboard "${name}" approved (${sb.hash}). Building, rendering and the final voice are unlocked.`);
  if (warnings.length) console.log(`  (approved with ${warnings.length} warning${warnings.length > 1 ? 's' : ''} — see npm run storyboard -- ${name})`);
  process.exit(0);
}
if (args.includes('--unapprove')) {
  setStatus('Status: draft');
  console.log(`Storyboard "${name}" set back to draft.`);
  process.exit(0);
}

/* ---------- print the board ---------- */
const W = 76;
const rule = (c = '─') => c.repeat(W);
const wrap = (text, indent) => {
  const out = [];
  let line = '';
  for (const w of text.split(/\s+/)) {
    if ((line + ' ' + w).trim().length > W - indent) {
      out.push(line);
      line = w;
    } else line = (line + ' ' + w).trim();
  }
  if (line) out.push(line);
  return out.map((l, i) => (i === 0 ? l : ' '.repeat(indent) + l)).join('\n');
};
const field = (label, items) => {
  if (!items.length) return;
  items.forEach((it, i) => console.log(`  ${(i === 0 ? label : '').padEnd(8)}${wrap(it, 10)}`));
};

const state =
  sb.status.state !== 'approved' ? 'DRAFT — not approved'
  : sb.status.hash === sb.hash ? `APPROVED ${sb.status.date ?? ''}`.trim()
  : `CHANGED since approval (${sb.status.hash} → ${sb.hash}) — needs re-approval`;

console.log(rule('━'));
console.log(`STORYBOARD · ${name} · ${sb.title}`);
console.log(`Status: ${state}`);
console.log(rule('━'));
for (const [k, v] of Object.entries(sb.brief)) console.log(`${(k[0].toUpperCase() + k.slice(1) + ':').padEnd(18)}${wrap(v, 18)}`);

let voWords = 0;
let voChars = 0;
for (const b of sb.beats) {
  const vo = spokenText(b);
  const n = words(vo);
  voWords += n;
  voChars += vo.length;
  const wps = n / (b.to - b.from);
  console.log(rule());
  console.log(`#${b.n}  ${b.title}   ${b.from}–${b.to} s  (${(b.to - b.from).toFixed(1)} s · ${n} words · ${wps.toFixed(1)} w/s${wps > MAX_WPS ? ' ⚠' : ''})`);
  field('VO', b.vo.map((v) => `"${v}"`));
  field('Screen', b.screen);
  field('Draw', b.draw);
  field('Camera', b.camera);
  field('Zone', b.zone);
  field('Notes', b.notes);
}
console.log(rule('━'));
console.log(`Total ${total} s (${Math.round(total * 30)} frames) · ${sb.beats.length} beats · VO ${voWords} words (${(voWords / (total || 1)).toFixed(1)} w/s)`);
console.log(video.variant
  ? `Voice: shared with "${slug}" (public/${slug}/), so no new voice is made: 0 characters to pay for.`
  : `Final voice (paid TTS) will send ${voChars} characters — check current TTS pricing.`);
if (errors.length) console.log(`\nErrors:\n${errors.map((e) => '  ✗ ' + e).join('\n')}`);
if (warnings.length) console.log(`\nWarnings:\n${warnings.map((w) => '  ⚠ ' + w).join('\n')}`);
if (!errors.length && !warnings.length) console.log('\nChecks: all good.');
if (sb.status.state !== 'approved' || sb.status.hash !== sb.hash) {
  console.log(`\nNext: review the board above, edit ${sbRel} if needed, then\n      npm run storyboard -- ${name} --approve`);
}
process.exit(errors.length ? 1 : 0);

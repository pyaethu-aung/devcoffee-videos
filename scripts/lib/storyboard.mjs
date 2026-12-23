// Parse, hash and gate src/videos/<slug>/storyboard.md (or a style version's
// src/videos/<slug>/<style>/storyboard.md) — the text storyboard that must be approved before any
// slow or paid step (draft/final render, OpenAI voice). Functions take a slug or a video from videoOf().
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {ROOT, videoOf} from './video.mjs';

export {ROOT};
const asVideo = (v) => (typeof v === 'string' ? videoOf(v) : v);
export const storyboardPath = (v) => path.join(asVideo(v).dir, 'storyboard.md');

const STATUS_RE = /^Status:.*$/m;
const BEAT_RE = /^###\s+(\d+)\s*[·.:\-—]\s*(.+?)\s*\(\s*(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*s\s*\)\s*$/;
const FIELD_RE = /^\s*-\s*(VO|Screen|Draw|Camera|Zone|Notes)\s*:\s*(.*)$/i;
const FIELD_KEYS = {vo: 'vo', screen: 'screen', draw: 'draw', camera: 'camera', zone: 'zone', notes: 'notes'};

/** content hash that ignores the Status line, so approving doesn't change it */
export const contentHash = (md) =>
  crypto.createHash('sha1').update(md.replace(STATUS_RE, '').replace(/\s+$/g, '').replace(/\r/g, '')).digest('hex').slice(0, 8);

export const parseStoryboard = (md) => {
  const title = (md.match(/^#\s+Storyboard\s*[—–-]\s*(.+)$/m) ?? [])[1]?.trim() ?? '(untitled)';
  const statusLine = (md.match(STATUS_RE) ?? ['Status: draft'])[0];
  const approved = statusLine.match(/approved\s*·\s*([0-9a-f]{8})(?:\s*·\s*(\S+))?/i);
  const status = approved ? {state: 'approved', hash: approved[1], date: approved[2] ?? null} : {state: 'draft'};

  const brief = {};
  const beats = [];
  let section = null;
  let beat = null;
  let lastField = null;
  for (const line of md.split('\n')) {
    if (/^##\s+/.test(line) && !/^###/.test(line)) {
      section = line.replace(/^##\s+/, '').trim().toLowerCase();
      beat = null;
      continue;
    }
    const bm = line.match(BEAT_RE);
    if (bm) {
      beat = {n: +bm[1], title: bm[2], from: +bm[3], to: +bm[4], vo: [], screen: [], draw: [], camera: [], zone: [], notes: []};
      beats.push(beat);
      lastField = null;
      continue;
    }
    if (beat) {
      const fm = line.match(FIELD_RE);
      if (fm) {
        lastField = FIELD_KEYS[fm[1].toLowerCase()];
        if (fm[2].trim()) beat[lastField].push(fm[2].trim());
      } else if (lastField && /^\s{2,}\S/.test(line)) {
        const arr = beat[lastField];
        if (arr.length) arr[arr.length - 1] += ' ' + line.trim();
        else arr.push(line.trim());
      }
    } else if (section === 'brief') {
      const m = line.match(/^\s*-\s*([^:]+):\s*(.*)$/);
      if (m) brief[m[1].trim().toLowerCase()] = m[2].trim();
    }
  }
  return {title, status, brief, beats, hash: contentHash(md)};
};

/** the words that get spoken for a beat (emphasis/markdown stripped) */
export const spokenText = (b) => b.vo.join(' ').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();
/** the VO as captions show it: spoken words with their *highlights* kept (styles with burned-in captions use them) */
export const captionText = (b) => b.vo.join(' ').replace(/[_`]/g, '').replace(/\s+/g, ' ').trim();

export const readStoryboard = (v) => {
  const p = storyboardPath(v);
  if (!fs.existsSync(p)) return null;
  const md = fs.readFileSync(p, 'utf8');
  return {md, path: p, ...parseStoryboard(md)};
};

/**
 * Stop unless the storyboard is approved AND unchanged since approval.
 * `--force` (force=true) lets it through with a warning.
 */
export const requireApproved = (v, {force = false, action = 'this step'} = {}) => {
  const video = asVideo(v);
  const sb = readStoryboard(video);
  const name = video.label;
  let problem = null;
  if (!sb) problem = `No storyboard: ${path.relative(ROOT, storyboardPath(video))}`;
  else if (sb.status.state !== 'approved') problem = `Storyboard for "${name}" is not approved yet.`;
  else if (sb.status.hash !== sb.hash) problem = `Storyboard for "${name}" changed since it was approved (${sb.status.hash} → ${sb.hash}).`;
  if (!problem) return sb;
  if (force) {
    console.warn(`⚠ ${problem} Continuing because of --force.`);
    return sb;
  }
  console.error(`✋ ${problem}\n   ${action} is blocked until the storyboard is reviewed.\n` +
    `   Review:  npm run storyboard -- ${name}\n   Approve: npm run storyboard -- ${name} --approve\n   (or pass --force to skip the check)`);
  process.exit(2);
};

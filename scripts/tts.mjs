#!/usr/bin/env node
/*
  Generate a voice-over from the VO lines of src/videos/<slug>/storyboard.md
  (falls back to a numbered vo-script.md for older videos).

    npm run voice:dev   -- <slug>     macOS `say`  → public/<slug>/vo-dev.wav (+ vo-dev.timing.json)   free, instant
    npm run voice:final -- <slug>     OpenAI or ElevenLabs → public/<slug>/vo.wav (+ vo.timing.json)   paid, final
    npm run voice:final -- <slug> --sample [--engine <e>] [--voice <v>] [--only 1,2]
                                      try a voice → out/<slug>/voice-samples/<engine>-<voice>.wav      paid
                                      (never touches vo.wav; --only limits it to those beats)

  voice:final needs an approved storyboard (npm run storyboard -- <slug> --approve) or --force.

  One storyboard beat (its "- VO:" lines) = one clip. A beat starts at its storyboard time (or later, after
  the previous clip plus a pause), and the track is at least as long as the storyboard. Clips are joined,
  so the timing file holds the EXACT start/end frame of every beat (no silence detection needed).

  Final voice "fit" (default on): each clip is placed at the start of the same beat in the dev
  voice, padded with silence if shorter or sped up slightly (≤ maxTempo) if longer. The video you timed
  against the dev voice therefore stays in sync with the final voice.

  Options:
    --voice <name>   override voice           --rate <wpm>       say only
    --model <id>     TTS model                --no-fit           final: lay clips out freely
    --speed <n>      speaking speed, 1 = normal (final engines)
    --engine <e>     final: openai | elevenlabs (default: final.engine in tts.config.json)
    --only <n,n>     regenerate only these beats (others come from cache)
    --list-voices    list installed English `say` voices; with --engine elevenlabs, your account's voices + ids
  Settings: tts.config.json (project) merged with src/videos/<slug>/tts.json (optional, per video).
  Each final engine has its own block (final.openai, final.elevenlabs), so switching engine never mixes voices.
  Keys: OPENAI_API_KEY / ELEVENLABS_API_KEY in the environment or in .env (git-ignored).
*/
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {captionText, readStoryboard, requireApproved, spokenText} from './lib/storyboard.mjs';

const FPS = 30;
const MIN_GAP = 0.35; // seconds of silence always kept between beats
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const has = (n) => args.includes(n);
const val = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const VALUE_FLAGS = ['--voice', '--rate', '--model', '--speed', '--only', '--engine'];
const positional = args.filter((a, i) => !a.startsWith('--') && !VALUE_FLAGS.includes(args[i - 1]));

const die = (msg) => {
  console.error(msg);
  process.exit(1);
};
const run = (cmd, a) => execFileSync(cmd, a, {stdio: ['ignore', 'pipe', 'pipe']}).toString();
const probe = (f) => Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const fr = (s) => Math.round(s * FPS);

const envKey = (name) => {
  if (process.env[name]) return process.env[name];
  const envFile = path.join(root, '.env');
  if (!fs.existsSync(envFile)) return null;
  const m = fs.readFileSync(envFile, 'utf8').match(new RegExp(`^[ \\t]*${name}[ \\t]*=[ \\t]*"?([^"\\n]+)"?`, 'm'));
  return m ? m[1].trim() || null : null;
};
const needKey = (name) => envKey(name) ?? die(`${name} not set. Export it or add ${name}=... to .env (git-ignored).`);
const ELEVEN_URL = process.env.ELEVENLABS_BASE_URL ?? 'https://api.elevenlabs.io';

if (has('--list-voices') && val('--engine') === 'elevenlabs') {
  const key = needKey('ELEVENLABS_API_KEY');
  let page = '';
  do {
    const res = await fetch(`${ELEVEN_URL}/v2/voices?page_size=100${page && `&next_page_token=${encodeURIComponent(page)}`}`, {headers: {'xi-api-key': key}});
    if (!res.ok) die(`ElevenLabs voice list failed (${res.status}): ${(await res.text()).slice(0, 400)}`);
    const data = await res.json();
    for (const v of data.voices) {
      console.log(`${v.voice_id}  ${v.name}  (${[v.category, v.labels?.gender, v.labels?.accent].filter(Boolean).join(', ')})`);
    }
    page = data.has_more ? data.next_page_token ?? '' : '';
  } while (page);
  process.exit(0);
}
if (has('--list-voices')) {
  console.log(run('say', ['-v', '?']).split('\n').filter((l) => /en_(US|GB|AU|IE|IN|ZA)/.test(l)).join('\n'));
  process.exit(0);
}

const mode = has('--final') ? 'final' : has('--dev') ? 'dev' : die('Pass --dev or --final (use npm run voice:dev / voice:final).');
const slug = positional[0] ?? die(`Usage: npm run voice:${mode} -- <slug>`);
const videoDir = path.join(root, 'src/videos', slug);
const sample = has('--sample');
if (sample && mode !== 'final') die('--sample is for the final voice: npm run voice:final -- <slug> --sample');
const scriptFile = path.join(videoDir, 'vo-script.md');
if (mode === 'final') requireApproved(slug, {force: has('--force'), action: 'The final (paid) voice'});

/* ---------- settings ---------- */
const readJson = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {});
const base = readJson(path.join(root, 'tts.config.json'));
const local = readJson(path.join(videoDir, 'tts.json'));
const cfg = {...base, ...local, dev: {...base.dev, ...local.dev}, final: {...base.final, ...local.final}};
const PAID = ['openai', 'elevenlabs'];
let eng = {...cfg.dev};
if (mode === 'final') {
  const {openai, elevenlabs, ...shared} = cfg.final;
  const flat = ['voice', 'model', 'instructions', 'speed'].filter((k) => k in shared);
  if (flat.length) die(`Move final.${flat.join(', final.')} into final.openai or final.elevenlabs (tts.config.json or src/videos/${slug}/tts.json).`);
  const engine = val('--engine') ?? shared.engine;
  if (!PAID.includes(engine)) die(`Unknown final engine "${engine}". Use: ${PAID.join(', ')}`);
  const [b, l] = [base.final?.[engine], local.final?.[engine]];
  eng = {...shared, ...b, ...l, engine};
  if (b?.settings || l?.settings) eng.settings = {...b?.settings, ...l?.settings};
}
if (val('--voice')) eng.voice = val('--voice');
if (val('--rate')) eng.rate = Number(val('--rate'));
if (val('--model')) eng.model = val('--model');
if (val('--speed')) eng.speed = Number(val('--speed'));
if (has('--no-fit') || sample) eng.fit = false;
if (eng.engine === 'elevenlabs' && !eng.voice) die('No ElevenLabs voice set. List them with npm run voice:list -- --engine elevenlabs, then pass --voice <id> or set final.elevenlabs.voice in tts.config.json.');
const only = val('--only') ? new Set(val('--only').split(',').map(Number)) : null;

/* ---------- script → beats ---------- */
const parseScript = (md) => {
  const beats = [];
  let cur = null;
  for (const line of md.split('\n')) {
    const m = line.match(/^\s*(\d+)\.\s+(.*)$/);
    if (m) {
      if (cur) beats.push(cur);
      cur = {n: Number(m[1]), raw: m[2]};
    } else if (cur && line.trim() && !line.trim().startsWith('#')) {
      cur.raw += ' ' + line.trim();
    } else if (cur && !line.trim()) {
      beats.push(cur);
      cur = null;
    }
  }
  if (cur) beats.push(cur);
  return beats
    .map((b) => ({
      n: b.n,
      text: b.raw
        .replace(/^\(\s*[\d.]+\s*[–-]\s*[\d.]+\s*s?\s*\)\s*/, '') // "(0–5 s)" timing hint
        .replace(/[*_`]/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    }))
    .filter((b) => b.text && !/^…+$/.test(b.text));
};
const sb = readStoryboard(slug);
const allBeats = sb
  ? sb.beats.map((b) => ({n: b.n, text: spokenText(b), caption: captionText(b)})).filter((b) => b.text && !/^…+$/.test(b.text))
  : fs.existsSync(scriptFile)
    ? parseScript(fs.readFileSync(scriptFile, 'utf8'))
    : die(`Not found: src/videos/${slug}/storyboard.md`);
const beats = sample && only ? allBeats.filter((b) => only.has(b.n)) : allBeats;
if (!allBeats.length) die('No VO lines found. In storyboard.md each beat needs a "- VO: …" line.');
if (!beats.length) die(`--only ${val('--only')}: no such beat.`);

/* ---------- engines ---------- */
const cacheDir = path.join(root, '.tts-cache');
fs.mkdirSync(cacheDir, {recursive: true});

/** raw engine output → trimmed 48 kHz mono 16-bit wav */
const normalize = (rawFile, outFile) => {
  const trim = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03';
  run('ffmpeg', ['-loglevel', 'error', '-y', '-i', rawFile, '-af', `${trim},areverse,${trim},areverse`,
    '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', outFile]);
};

const synthSay = (text, out) => {
  const raw = out.replace(/\.wav$/, '.aiff');
  const a = ['-o', raw];
  if (eng.voice) a.unshift('-v', eng.voice);
  if (eng.rate) a.unshift('-r', String(eng.rate));
  execFileSync('say', [...a, text]);
  normalize(raw, out);
  fs.rmSync(raw, {force: true});
};

const synthOpenAI = async (text, out) => {
  const key = needKey('OPENAI_API_KEY');
  const body = {model: eng.model, voice: eng.voice, input: text, response_format: 'wav'};
  if (eng.instructions) body.instructions = eng.instructions;
  if (eng.speed && eng.speed !== 1) body.speed = eng.speed;
  await fetchClip('OpenAI', `${process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1'}/audio/speech`,
    {Authorization: `Bearer ${key}`}, body, out, 'wav');
};

// `settings` = ElevenLabs voice_settings (stability, similarity_boost, style, use_speaker_boost). `voice` is a voice ID.
// mp3_44100_128 is the API's default format; 44.1 kHz WAV needs the Pro plan.
const synthElevenLabs = async (text, out) => {
  const key = needKey('ELEVENLABS_API_KEY');
  const body = {text, model_id: eng.model};
  if (eng.settings) body.voice_settings = eng.settings;
  await fetchClip('ElevenLabs', `${ELEVEN_URL}/v1/text-to-speech/${encodeURIComponent(eng.voice)}?output_format=mp3_44100_128`,
    {'xi-api-key': key}, body, out, 'mp3');
};

/** POST a TTS request (retrying rate limits and server errors) and save the audio as a normalized clip */
const fetchClip = async (label, url, headers, body, out, ext) => {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {...headers, 'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const raw = out.replace(/\.wav$/, `.raw.${ext}`);
      fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
      normalize(raw, out);
      fs.rmSync(raw, {force: true});
      return;
    }
    const msg = await res.text();
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      console.log(`  ${label} ${res.status}, retrying in ${attempt * 3}s…`);
      await new Promise((r) => setTimeout(r, attempt * 3000));
      continue;
    }
    die(`${label} TTS failed (${res.status}): ${msg.slice(0, 400)}`);
  }
};

// ElevenLabs' eleven_v4 accepts a speed but ignores it (measured: same clip lengths at 1 and 1.15), so for that
// engine `speed` is applied here, when the clips are mixed. It isn't part of the clip: changing it costs nothing.
const localSpeed = eng.engine === 'elevenlabs' ? eng.speed ?? 1 : 1;
if (!(localSpeed >= 0.5 && localSpeed <= 2)) die(`speed ${eng.speed} is out of range (0.5–2).`);

const clipFor = async (b) => {
  const id = {engine: eng.engine, voice: eng.voice, rate: eng.rate, model: eng.model, instructions: eng.instructions, speed: eng.engine === 'elevenlabs' ? undefined : eng.speed, settings: eng.settings, text: b.text};
  const hash = crypto.createHash('sha1').update(JSON.stringify(id)).digest('hex').slice(0, 16);
  const file = path.join(cacheDir, `${eng.engine}-${hash}.wav`);
  const forced = !sample && only?.has(b.n);
  if (fs.existsSync(file) && !forced) return {file, cached: true};
  if (eng.engine === 'say') synthSay(b.text, file);
  else if (eng.engine === 'openai') await synthOpenAI(b.text, file);
  else if (eng.engine === 'elevenlabs') await synthElevenLabs(b.text, file);
  else die(`Unknown engine "${eng.engine}" in tts.config.json`);
  return {file, cached: false};
};

/* ---------- synthesize ---------- */
console.log(`${sample ? 'SAMPLE' : mode === 'dev' ? 'DEV' : 'FINAL'} voice · ${eng.engine} · ${eng.voice ?? 'default'}${eng.model ? ' · ' + eng.model : ''} · ${beats.length} beats`);
const clips = [];
for (const b of beats) {
  const c = await clipFor(b);
  const d = probe(c.file) / localSpeed;
  clips.push({...b, ...c, d});
  console.log(`  ${String(b.n).padStart(2)}. ${c.cached ? 'cached ' : 'new    '} ${d.toFixed(2)}s  ${b.text.slice(0, 70)}${b.text.length > 70 ? '…' : ''}`);
}

/* ---------- layout ---------- */
const devTimingFile = path.join(root, 'public', slug, 'vo-dev.timing.json');
let fitTo = null;
if (mode === 'final' && eng.fit) {
  if (!fs.existsSync(devTimingFile)) console.log('\n  (no vo-dev.timing.json — laying out freely; run voice:dev first to fit)');
  else {
    const dev = JSON.parse(fs.readFileSync(devTimingFile, 'utf8'));
    if (dev.beats.length !== clips.length) console.log(`\n  (dev timing has ${dev.beats.length} beats, script has ${clips.length} — laying out freely; re-run voice:dev)`);
    else {
      fitTo = dev;
      dev.beats.forEach((db, i) => {
        if (db.text !== clips[i].text) console.log(`  ! beat ${i + 1} text changed since the dev voice — re-run voice:dev and re-check timing`);
      });
    }
  }
}

// Storyboard pacing: a beat never starts before its storyboard time, and the track lasts at least as long
// as the storyboard, so the visuals get the room the storyboard planned (calm pacing) instead of being
// squeezed to the speed of the voice. The voice can still push a beat later if its line runs long.
const sbFrom = (n) => sample ? 0 : sb?.beats.find((b) => b.n === n)?.from ?? 0;
const sbEnd = !sample && sb?.beats.length ? Math.max(...sb.beats.map((b) => b.to)) : 0;
const placed = [];
let t = cfg.leadInSec ?? 0.25;
clips.forEach((c, i) => {
  let start;
  let tempo = 1;
  if (fitTo) {
    const devStart = fitTo.beats[i].startSec;
    const last = i === clips.length - 1;
    // a beat may run until MIN_GAP before the next beat starts; the last one until 0.5 s before the end
    const slot = last ? fitTo.totalSec - devStart - 0.5 : fitTo.beats[i + 1].startSec - devStart - MIN_GAP;
    if (c.d > slot) tempo = Math.min(c.d / slot, eng.maxTempo ?? 1.15);
    start = placed.length ? Math.max(devStart, placed[placed.length - 1].endSec + MIN_GAP) : devStart;
  } else {
    start = Math.max(t, sbFrom(c.n) + (i === 0 ? (cfg.leadInSec ?? 0.25) : 0));
  }
  const len = c.d / tempo;
  placed.push({n: c.n, text: c.text, caption: c.caption, file: c.file, tempo, startSec: start, endSec: start + len});
  t = start + len + (cfg.pauseSec ?? 0.8);
});
const lastEnd = placed[placed.length - 1].endSec;
const total = Math.max(fitTo ? fitTo.totalSec : 0, lastEnd + (cfg.tailSec ?? 1), sbEnd);

/* ---------- mix ---------- */
const outDir = sample ? path.join(root, 'out', slug, 'voice-samples') : path.join(root, 'public', slug);
fs.mkdirSync(outDir, {recursive: true});
const name = sample ? [eng.engine, eng.voice, eng.model].join('-').replace(/[^\w.-]+/g, '_') : mode === 'dev' ? 'vo-dev' : 'vo';
const outWav = path.join(outDir, `${name}.wav`);
const inputs = placed.flatMap((p) => ['-i', p.file]);
const chains = placed.map((p, i) => {
  const ms = Math.round(p.startSec * 1000);
  const tempo = p.tempo * localSpeed;
  return `[${i}]${tempo !== 1 ? `atempo=${tempo.toFixed(4)},` : ''}adelay=${ms}:all=1[a${i}]`;
});
const lufs = cfg.loudnessLUFS ?? -14;
const filter = `${chains.join(';')};${placed.map((_, i) => `[a${i}]`).join('')}amix=inputs=${placed.length}:normalize=0,apad,atrim=0:${total.toFixed(3)},loudnorm=I=${lufs}:TP=-1.5:LRA=11,aresample=48000[out]`;
run('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex', filter, '-map', '[out]', '-ac', '1', '-c:a', 'pcm_s16le', outWav]);

if (sample) {
  console.log(`\n→ ${path.relative(root, outWav)}  (${total.toFixed(2)} s). public/${slug}/ is untouched.`);
  process.exit(0);
}

/* ---------- timing ---------- */
const timing = {
  slug, mode, engine: eng.engine, voice: eng.voice ?? null, model: eng.model ?? null, fps: FPS,
  fittedToDev: !!fitTo, totalSec: +total.toFixed(3), totalFrames: fr(total),
  beats: placed.map((p) => ({
    n: p.n, text: p.text, ...(p.caption && p.caption !== p.text ? {caption: p.caption} : {}), startSec: +p.startSec.toFixed(3), endSec: +p.endSec.toFixed(3),
    startFrame: fr(p.startSec), endFrame: fr(p.endSec), tempo: +p.tempo.toFixed(3),
  })),
};
fs.writeFileSync(path.join(outDir, `${name}.timing.json`), JSON.stringify(timing, null, 2) + '\n');

console.log(`\n→ public/${slug}/${name}.wav  (${total.toFixed(2)} s = ${fr(total)} frames)  + ${name}.timing.json\n`);
console.log(' beat   start→end (frames)     seconds          note');
timing.beats.forEach((b, i) => {
  let note = '';
  if (fitTo) {
    const drift = b.startFrame - fitTo.beats[i].startFrame;
    if (drift) note += `starts ${drift > 0 ? '+' : ''}${drift} f vs dev  `;
    if (b.tempo !== 1) note += `sped up ×${b.tempo}`;
    if (b.tempo >= (eng.maxTempo ?? 1.15) - 1e-3) note += ' (at max — shorten the line or widen the beat)';
  }
  console.log(`  ${String(b.n).padStart(2)}    ${String(b.startFrame).padStart(5)} → ${String(b.endFrame).padEnd(5)}      ${b.startSec.toFixed(2).padStart(6)}–${b.endSec.toFixed(2).padEnd(6)}   ${note}`);
});
/* ---------- hold check ----------
   Viewers need a moment of stillness after a beat's narration before the picture changes. A beat whose
   storyboard Camera line ends with a move (glide / move / whip) loses its area `glideSec` before the next
   beat starts, so its narration must end `minHoldSec` before that. */
// defaults: 1 s of stillness; glide = catalog KMOTION.camMove (45 f). Override per video in tts.json → holdCheck
const HOLD = {minHoldSec: 1.0, glideSec: 1.5, ...(cfg.holdCheck ?? {})};
const holdWarnings = [];
timing.beats.forEach((b, i) => {
  const next = timing.beats[i + 1]?.startSec ?? timing.totalSec;
  const cam = (sb?.beats.find((x) => x.n === b.n)?.camera ?? []).join(' ');
  const moves = !!timing.beats[i + 1] && /glide|move|whip/i.test(cam);
  const change = next - (moves ? HOLD.glideSec : 0);
  const hold = change - b.endSec;
  if (hold < HOLD.minHoldSec - 1 / 60) // half-frame tolerance, so rounding never warns
    holdWarnings.push(`  ⚠ beat ${b.n}: narration ends ${hold.toFixed(1)} s before the ${moves ? 'camera moves away' : 'next beat'} (want ≥ ${HOLD.minHoldSec} s) — lengthen the beat or shorten the line`);
});
if (holdWarnings.length) console.log(`\nHold check (calm pacing):\n${holdWarnings.join('\n')}`);
else console.log('\nHold check: every beat holds ≥ ' + HOLD.minHoldSec + ' s after its narration.');
console.log(`\nVideo length: ${fr(total)} frames — applied automatically (unless the video sets a fixed durationInFrames).`);
if (mode === 'dev') console.log(`Next: time each beat's at/out + camera keys to the start frames above, then npm run draft -- ${slug}`);
else console.log(`Next: npm run render -- ${slug}   (uses public/${slug}/vo.wav)`);

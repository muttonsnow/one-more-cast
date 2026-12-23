'use strict';
// Differential regression check: runs a scenario against a baseline build and the
// current build, then compares every sampled frame, DOM snapshot and audio event.
// Usage:
//   node test/check.cjs                 # baseline = git branch `main`, current = index.html
//   node test/check.cjs --base <file> --html <file> --scenario play|menus [--args <json>]
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
function arg(name, fallback) { const i = process.argv.indexOf('--' + name); return i < 0 ? fallback : process.argv[i + 1]; }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'omc-check-'));
const scenario = arg('scenario', 'play');
const args = arg('args', scenario === 'play' ? '[1,120,1,-1,-1]' : scenario === 'boot' ? '[1500]' : scenario === 'miss' ? '[1,40]' : scenario === 'sites' ? '[47]' : '[7]');
let base = arg('base');
if (!base) {
  base = path.join(tmp, 'base.html');
  fs.writeFileSync(base, execFileSync('git', ['show', 'main:index.html'], { cwd: root, maxBuffer: 1 << 26 }));
}
const html = arg('html', path.join(root, 'index.html'));
function run(file) {
  const out = path.join(tmp, 'res-' + Math.random().toString(36).slice(2) + '.json');
  execFileSync(process.execPath, [path.join(__dirname, 'run.cjs'), '--html', file, '--scenario', scenario, '--args', args, '--out', out], { stdio: ['ignore', 'ignore', 'inherit'] });
  return JSON.parse(fs.readFileSync(out, 'utf8'));
}
const a = run(base), b = run(html);
let failed = false;
function fail(msg) { failed = true; console.log('FAIL ' + msg); }
if (!a.ok) fail('baseline errors: ' + a.errors.join(' | '));
if (!b.ok) fail('current errors: ' + b.errors.join(' | '));
const ra = a.result, rb = b.result;
if (scenario === 'boot') {
  if (JSON.stringify(ra) !== JSON.stringify(rb)) fail('boot state differs: ' + JSON.stringify(ra) + ' vs ' + JSON.stringify(rb));
  else console.log('boot: ' + JSON.stringify(ra));
} else if (scenario === 'play') {
  if (ra.trace.length !== rb.trace.length) fail('trace length ' + ra.trace.length + ' vs ' + rb.trace.length);
  let diff = 0, first = -1;
  for (let i = 0; i < Math.min(ra.trace.length, rb.trace.length); i++) if (ra.trace[i] !== rb.trace[i]) { diff++; if (first < 0) first = i; }
  if (diff) fail(`${diff} frames differ, first at tick ${first} (t=${(first / 60).toFixed(2)}s)`);
  for (const k of Object.keys(ra.counts)) if (ra.counts[k] !== rb.counts[k]) fail(`counts.${k}: ${ra.counts[k]} vs ${rb.counts[k]}`);
  if (ra.audio !== rb.audio) fail('audio event log differs');
  for (const k of Object.keys(ra.renders)) if (ra.renders[k] !== rb.renders[k]) fail(`canvas render differs: ${k}`);
  if (ra.final !== rb.final) fail('final state differs');
  console.log(`play: ${ra.trace.length} frames, events ${JSON.stringify(ra.counts)}, renders ${Object.keys(ra.renders).length}, audio ${ra.audio.split(',').filter(Boolean).length}`);
} else if (scenario === 'miss') {
  if ((ra.errors || []).join('|') !== (rb.errors || []).join('|')) fail('runtime errors: ' + JSON.stringify(ra.errors) + ' vs ' + JSON.stringify(rb.errors));
  if (ra.trace.length !== rb.trace.length) fail('trace length ' + ra.trace.length + ' vs ' + rb.trace.length);
  let diff = 0, first = -1;
  for (let i = 0; i < Math.min(ra.trace.length, rb.trace.length); i++) if (ra.trace[i] !== rb.trace[i]) { diff++; if (first < 0) first = i; }
  if (diff) fail(`${diff} frames differ, first at tick ${first} (t=${(first / 60).toFixed(2)}s)`);
  for (const k of Object.keys(ra.counts)) if (ra.counts[k] !== rb.counts[k]) fail(`counts.${k}: ${ra.counts[k]} vs ${rb.counts[k]}`);
  if (ra.audio !== rb.audio) fail('audio event log differs');
  if (ra.final !== rb.final) fail('final state differs');
  console.log(`miss: ${ra.trace.length} frames, events ${JSON.stringify(ra.counts)}, audio ${ra.audio.split(',').filter(Boolean).length}`);
} else if (scenario === 'sites') {
  const sa = new Map(ra.out.map(x => [x[0], x[1]])), sb = new Map(rb.out.map(x => [x[0], x[1]]));
  for (const [tag, va] of sa) if (sb.get(tag) !== va) fail(`sites.${tag}: ${va} vs ${sb.get(tag)}`);
  if (sa.size !== sb.size) fail('snapshot count ' + sa.size + ' vs ' + sb.size);
  console.log(`sites: ${sa.size} snapshots compared (${[...sa.keys()].join(', ')})`);
  if (JSON.stringify(ra.info) !== JSON.stringify(rb.info)) fail('sites info differs: ' + JSON.stringify(ra.info) + ' vs ' + JSON.stringify(rb.info));
  console.log('sites: ' + JSON.stringify(ra.info));
} else if (scenario === 'menus') {
  const ma = new Map(ra.out.map(x => [x[0], x.join(':')])), mb = new Map(rb.out.map(x => [x[0], x.join(':')]));
  for (const [tag, va] of ma) {
    const vb = mb.get(tag);
    if (va !== vb) fail(`menus.${tag}: ${va} vs ${vb}`);
  }
  if (ma.size !== mb.size) fail('snapshot count ' + ma.size + ' vs ' + mb.size);
  console.log(`menus: ${ma.size} snapshots compared`);
} else {
  if (JSON.stringify(ra) !== JSON.stringify(rb)) fail('scenario result differs');
}
try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 }); } catch {}
if (failed) { console.log('RESULT: DIFFERENT'); process.exit(1); }
console.log('RESULT: IDENTICAL');

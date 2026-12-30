'use strict';
// Random slip: the fish stays in hand for a 4 s reaction window (full catch panel + keep/release
// buttons), warns with a struggle cue for the last 1.5 s, then escapes only if left alone;
// clicking keep during the window still saves it. No fish should vanish within 1 s of landing.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'slip', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;
const a = r.atLand;
assert.equal(a.phase, 'landed');
assert.equal(a.slip, false, 'flee fish is not doomed on landing: slip starts false');
assert.ok(a.escapeAt >= 4.2 && a.escapeAt <= 4.6, 'random slip waits ~4 s in hand after handRise: ' + a.escapeAt);
assert.ok(Math.abs(+a.struggleAt - (a.escapeAt - 1.5)) < 1e-9, 'struggle warning starts 1.5 s before escape');
assert.equal(a.buttons, 2, 'flee fish shows release + keep buttons');
assert.ok(a.html.includes(a.name) && a.html.includes('放入渔网') && a.html.includes('放生'), 'full catch panel for flee fish');
assert.equal(r.after1s.phase, 'landed', 'not escaped after 1 s without tapping');
assert.ok(r.after1s.age >= .95 && r.after1s.age <= 1.05);
assert.equal(r.after1s.buttons, 2, 'catch buttons still available after 1 s');
assert.ok(r.after1s.stillHasKeep, 'keep button still in the panel after 1 s');
assert.equal(r.after1s.flop, false, 'no struggle cue yet within the first second');
assert.equal(r.atWarn.phase, 'landed', 'still held during the warning window');
assert.equal(r.atWarn.flop, true, 'struggle cue fires before the slip');
assert.ok(r.atWarn.struggled, 'struggled flag set');
assert.equal(r.after.phase, 'escaped');
assert.ok(r.after.frames >= 250 && r.after.frames <= 275, 'escapes ~4.3 s after landing when left untouched: ' + r.after.frames);
assert.ok(r.after.html.includes('鱼溜走了'), 'escape panel shown after the window');
assert.equal(r.back, 'ready', 'tap returns to ready');
assert.equal(r.keepable.slip, false);
assert.equal(r.keepable.buttons, 2);
assert.equal(r.kept.phase, 'ready', 'keeping a flee fish inside the window stows the line');
assert.equal(r.kept.basket, 1, 'keeping a flee fish inside the window saves it');
assert.equal(r.kept.total, 1, 'fleed-but-kept fish counts toward totals');
console.log('slip.test.cjs: random slip keeps a 4 s in-hand window with full panel + keep works ok');

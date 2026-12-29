'use strict';
// Random slip only happens when the fish reaches the hand; the in-hand 1-2s slide and
// catch buttons are gone for that branch.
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
assert.equal(r.atLand.phase, 'landed');
assert.equal(r.atLand.slip, true, 'slip is set on landing so keep/release are blocked');
assert.ok(r.atLand.escapeAt > .25 && r.atLand.escapeAt < .5, 'escape happens at hand arrival: ' + r.atLand.escapeAt);
assert.equal(r.atLand.struggleAt, 'Infinity', 'no in-hand struggle warning for a slipped fish');
assert.equal(r.atLand.buttons, 0, 'slipped panel has no catch buttons');
assert.ok(r.atLand.html.includes(r.atLand.name) && !r.atLand.html.includes('放入鱼篮') && !r.atLand.html.includes('放生'), 'slipped panel only shows the title');
assert.equal(r.midway.phase, 'landed', 'still rising toward the hand');
assert.equal(r.keepBlocked.phase, 'landed');
assert.equal(r.keepBlocked.basket, 0, 'keep is blocked while the fish is slipping');
assert.equal(r.after.phase, 'escaped');
assert.ok(r.after.frames >= 15 && r.after.frames <= 28, 'escapes when the fish reaches the hand: ' + r.after.frames);
assert.ok(r.after.html.includes('鱼溜走了'), 'escape panel shown');
assert.equal(r.back, 'ready', 'tap returns to ready');
console.log('slip.test.cjs: random slip occurs at hand arrival, no in-hand slide ok');

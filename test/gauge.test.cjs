'use strict';
// Headless check for the 余线 HUD gauge (new build only — no baseline comparison).
// Runs test/scenarios.cjs#gauge in Chrome and asserts the DOM never drifts from
// maxDistance − distance while fighting, and stays hidden in every other phase.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'gauge', '--args', '[4242,90]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;

assert.ok(r.fights >= 3, `expected several fights, saw ${r.fights}`);
assert.ok(r.fightFrames > 1000, `expected plenty of fight frames, saw ${r.fightFrames}`);
assert.equal(r.errCount, 0, 'gauge mismatches: ' + r.errors.join(' | '));
assert.ok(r.maxLeft > 9, `full-line reading too small: ${r.maxLeft}`);
assert.ok(r.minLeft < r.maxLeft, `line never drained: ${r.minLeft}–${r.maxLeft}`);

// Fixed threshold probes: under 3 m is red and warns; exactly 3.0 m is still normal.
assert.equal(r.synthetic.low, '1.6m|7.9%|1|余线 1.6 米，共 20.0 米');
assert.equal(r.synthetic.edge, '3.0m|15%|0|余线 3.0 米，共 20.0 米');

console.log(`gauge.test.cjs: ${r.fightFrames} fight frames across ${r.fights} fights matched maxDistance−distance (${r.minLeft}–${r.maxLeft} m), hidden outside fights, <3 m turns red`);

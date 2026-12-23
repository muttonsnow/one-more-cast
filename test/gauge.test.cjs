'use strict';
// Headless check for the 放线 HUD gauge (new build only — no baseline comparison).
// Runs test/scenarios.cjs#gauge in Chrome and asserts the DOM never drifts from
// distance (line paid out, falls while reeling in) while fighting, and stays hidden in every other phase.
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
assert.ok(r.maxOut > 5, `cast distance too small: ${r.maxOut}`);
assert.ok(r.minOut < r.maxOut, `line never came closer: ${r.minOut}–${r.maxOut}`);

// Fixed threshold probes: spare line under 3 m turns red and warns; exactly 3.0 m is still normal.
assert.equal(r.synthetic.low, '18.4m|92.2%|1|放线 18.4 米，上限 20.0 米');
assert.equal(r.synthetic.edge, '17.0m|85%|0|放线 17.0 米，上限 20.0 米');

console.log(`gauge.test.cjs: ${r.fightFrames} fight frames across ${r.fights} fights matched distance (${r.minOut}–${r.maxOut} m line out), hidden outside fights, spare line <3 m turns red`);

'use strict';
// Headless check for the reel spool thickness (new build only — no baseline comparison).
// Runs test/scenarios.cjs#gauge in Chrome and asserts the wound-line ring mirrors
// remaining line every frame, turns red under 3 m, and the old left meter is gone.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'gauge', '--args', '[4242,360]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;

assert.equal(r.oldGaugeGone, true, 'old left-side line meter should be removed');
assert.ok(r.fights >= 3, `expected several fights, saw ${r.fights}`);
assert.ok(r.fightFrames > 1000, `expected plenty of fight frames, saw ${r.fightFrames}`);
assert.equal(r.errCount, 0, 'spool mismatches: ' + r.errors.join(' | '));
assert.ok(r.maxLeft > 10, `spare line never large enough: ${r.maxLeft}`);
assert.ok(r.minLeft < r.maxLeft, `line never ran out: ${r.minLeft}–${r.maxLeft}`);
assert.ok(r.maxThick > r.minThick + 1, `wound ring never thinned: ${r.minThick}–${r.maxThick}`);

// Fixed probes: 20 m capacity; 1.6 m spare turns red, exactly 3.0 m stays normal.
// thickness = 2.5 + 22 * spare/20; r = 20 + thickness/2; edge = 20 + thickness - 0.7.
assert.match(r.synthetic.low, /^4\.23\|22\.11\|23\.53\|1\|线轮，余线约 1\.6 米，顺时针收线，逆时针放线$/);
assert.match(r.synthetic.edge, /^5\.80\|22\.90\|25\.10\|0\|线轮，余线约 3\.0 米，顺时针收线，逆时针放线$/);

console.log(`gauge.test.cjs: spool ring matched spare line over ${r.fightFrames} fight frames in ${r.fights} fights (thickness ${r.minThick}–${r.maxThick}), old meter removed, <3 m turns red`);

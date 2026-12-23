'use strict';
// Headless check for the tap-based bite QTE (new build only): no up/down arrow,
// tapping the play field outside the green zone gives miss feedback, two taps
// inside the green zone strike the fish and hide the QTE.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'qte', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;

assert.equal(r.info.hasArrow, false, '#qArrow should be removed from the QTE UI');
assert.equal(r.info.qteHidden, false, 'QTE should be visible during bite');
assert.equal(r.info.caption, '滑块进绿区时点击屏幕');
assert.ok(r.info.aria.includes('点击屏幕'), 'QTE aria-label should describe tapping: ' + r.info.aria);

assert.equal(r.beforeMiss.out, true, 'test tap should land outside the green zone');
assert.equal(r.afterMiss.hits, 0);
assert.equal(r.afterMiss.miss, 1);
assert.equal(r.afterMiss.phase, 'bite');
assert.equal(r.afterMiss.state, 'miss');
assert.equal(r.afterMiss.caption, '没进绿区，再点一次');

assert.equal(r.taps, 2, 'two in-zone taps should strike');
assert.equal(r.phase, 'fight');
assert.equal(r.qteHidden, true);

console.log('qte.test.cjs: tap anywhere counts, out-of-zone tap gives miss feedback, 2 in-zone taps strike');

'use strict';
// Headless check for the rod's drag (卸力) button inside the backpack popup.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'drag', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;

assert.equal(r.rodOpen.hidden, false, 'clicking the rod should open its popup');
assert.equal(r.rodOpen.hasBtn, true, 'rod popup should expose a drag button');
assert.equal(r.rodOpen.value, 2, 'default drag should be 适中 (2)');
assert.ok(r.rodOpen.label.includes('切换'), 'drag button label: ' + r.rodOpen.label);

assert.equal(r.seq.length, 6, 'clicking drag should cycle levels');
assert.deepEqual(r.seq.slice(0, 5).map(s => s.value), [3, 4, 0, 1, 2], 'drag levels should wrap around 0..4');
for (const s of r.seq) assert.equal(s.saved, s.value, 'each drag change should be saved immediately');
assert.ok(r.seq[0].label.includes('调节') || r.seq[0].label.includes('切换'), 'button label should stay readable');

assert.equal(r.hookPop.hidden, false, 'clicking the hook should open its popup');
assert.equal(r.hookPop.hasBtn, false, 'hook popup should not show the drag control');
assert.ok(r.hookPop.text.includes('普通钩'), 'hook popup content: ' + r.hookPop.text);

console.log('drag.test.cjs: rod popup drag button cycles 松→偏松→适中→偏紧→紧 and saves ok');

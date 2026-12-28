'use strict';
// Browser regression for the map, console, and a targeted large fish.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'bigfish', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;
assert.equal(r.maps,13);
assert.ok(r.noFields && r.direct,'map opens a ticket without a second field selection');
assert.equal(r.warps,13);
assert.ok(r.complete,'console lists each fish exactly once');
assert.equal(r.zero,0,'the first fish is selectable');
assert.ok(r.cleared);
assert.deepEqual(r.snapshot,{site:'招手岬',page:'',coins:10525,region:9,selected:true});
assert.ok(r.renderLen>100000,'scene should paint a real backdrop');
assert.equal(r.hooked,'鲸鲨');
assert.ok(r.success,'target is kept and cleared');

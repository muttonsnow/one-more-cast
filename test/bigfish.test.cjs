'use strict';
// Headless smoke check for the big-fish test scene (kind 3) in the new build.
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
assert.equal(r.hasRow, true, 'map menu should list the big-fish test scene');
assert.equal(r.kind, 3, 'traveling should enter kind 3');
assert.ok(r.site && typeof r.site === 'string', 'site name should be set');
assert.equal(r.page, '', 'menu should close after travelling');
assert.equal(r.coins, 100, 'test scene should be free');
assert.equal(r.mapTag, true, 'HUD should show the big-fish scene tag');
assert.ok(r.renderLen > 100000, 'scene should paint a real backdrop: ' + r.renderLen);
assert.equal(r.hudPhase, 'ready');
console.log('bigfish.test.cjs: map row, free travel, HUD tag and scene paint ok');

'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');

const output = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.resolve(__dirname, '../index.html'), '--scenario', 'lesson'
], { encoding: 'utf8' });
const { ok, errors, result: r } = JSON.parse(output);
assert.ok(ok, errors.join(' | '));
assert.deepEqual(r.initial, { home: true, active: true, coach: true });
assert.deepEqual(r.first, { reel: true, fish: '鲫鱼', kg: .45 });
assert.equal(r.kept.phase, 'ready');
assert.equal(r.kept.active, false);
assert.equal(r.kept.status, 'done');
assert.equal(r.saved, 'done');
assert.equal(r.kept.net, 1);
assert.equal(r.kept.total, 1);
assert.equal(r.kept.best, r.first.kg);
assert.equal(r.practice.reel, true, 'practice lends a rod with a reel');
assert.deepEqual(r.released, r.kept, 'replaying does not farm catches or release bonuses');
assert.deepEqual(r.skipped, r.kept, 'skip returns to free fishing and preserves completion');
assert.ok(r.restored, 'original rod, bait stock, gear and drag are preserved');
console.log('lesson.test.cjs: first catch, practice and skip OK');

'use strict';
// Browser regression for the map, plain-text console, and a targeted large fish.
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
assert.equal(r.maps, 13);
assert.ok(r.noFields && r.direct, 'map opens a ticket without a second field selection');
assert.equal(r.warps, 13, 'console lists every map including 旧日湖');
assert.ok(r.hasTextUi, 'console uses plain selects and blanks only: no textarea/JSON, no old card UI');
assert.ok(r.badCoin.includes('整数'), 'invalid coin input only shows a text hint: ' + r.badCoin);
assert.equal(r.badKeep, 100, 'invalid coin input leaves coins untouched');
assert.equal(r.okCoin, '金币 → 10525');
assert.equal(r.coins, 10525, 'coins set directly to the typed value');
assert.ok(r.zero, 'fish index 0 is selectable');
assert.ok(r.picked, 'fish name picks the species');
assert.ok(r.missing, 'unknown fish name keeps the current target and explains why');
assert.ok(r.cleared, 'empty target input restores random');
assert.equal(r.saveNote, '已保存修改');
assert.ok(r.formOk, 'form save applies rod select / drag select / QTE speed blank / material blank / spare part checkbox and keeps coins');
assert.ok(r.badForm.includes('麦粉数量需为整数'), 'cleared number blank is rejected with a text hint: ' + r.badForm);
assert.ok(r.badFormKeep, 'a rejected form leaves the whole save untouched');
assert.ok(r.badQteMsg.includes('QTE 转速需在 0.1–5 之间'), 'out-of-range QTE speed is rejected with a text hint: ' + r.badQteMsg);
assert.ok(r.badQteKeep, 'an out-of-range QTE speed leaves the save untouched');
assert.ok(r.formBack, 'form can be set back to bamboo rod / drag 2 / QTE speed 1 / 麦粉 3 / no spare');
assert.equal(r.qteRatio, 2, 'QTE pointer angular speed is scaled by State.P.qteSpeed');
assert.deepEqual(r.snapshot, { site: '招手岬', page: '', coins: 10525, region: 9, selected: true });
assert.ok(r.renderLen > 100000, 'scene should paint a real backdrop');
assert.equal(r.hooked, '鲸鲨');
assert.ok(r.success, 'target is kept and cleared');
console.log('bigfish.test.cjs: plain-text console (selects + blanks, no JSON) + targeted 鲸鲨 ok');

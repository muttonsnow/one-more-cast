'use strict';
// 控制台「显示体力」开关：默认勾选、保存持久化、遛鱼 HUD 体力条随开关显隐。
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'energy', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;
assert.ok(!r.missing, 'console page should be reachable');
assert.equal(r.initial.page, 'console');
assert.equal(r.initial.present, true, 'console should have the show-stamina checkbox');
assert.equal(r.initial.checked, true, 'show-stamina should default to checked');
assert.equal(r.initial.value, true);
assert.equal(r.off.value, false, 'saving unchecked should persist showEnergy=false');
assert.equal(r.off.saved, false, 'localStorage should carry showEnergy=false');
assert.equal(r.off.checked, false, 'console re-render should keep it unchecked');
assert.equal(r.hudOff.pressureHidden, false, 'steer rail keeps #pressure visible');
assert.equal(r.hudOff.controlHidden, false, 'steer rail stays visible');
assert.equal(r.hudOff.energyHidden, true, 'stamina row hides when showEnergy=false');
assert.equal(r.on.value, true, 'saving checked restores showEnergy=true');
assert.equal(r.on.checked, true);
assert.equal(r.hudOn.pressureHidden, false);
assert.equal(r.hudOn.controlHidden, false);
assert.equal(r.hudOn.energyHidden, false, 'stamina row shows when showEnergy=true');
assert.equal(r.hudOn.pct, '40%', 'readout should show the rounded stamina percentage');
assert.equal(r.hudOn.fill, 'scaleX(0.4)', 'bar fill should scale with stamina');
assert.equal(r.hudOn.low, '', '40% stamina is not low yet');
console.log('energy.test.cjs: console show-stamina toggle persists and gates the HUD stamina bar ok');

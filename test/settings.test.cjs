'use strict';
// Headless check for the settings button and the top-instrument switch in the new build.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'settings', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;
assert.equal(r.hasBtn, true, 'top bar should expose a settings button');
assert.equal(r.opened.page, 'settings', 'clicking the button should open the settings page');
assert.equal(r.opened.title, '设置');
assert.equal(r.opened.hasSwitch, true, 'settings page should render the top-instrument switch');
assert.equal(r.initial.checked, 'true', 'stamina bar should default to on');
assert.equal(r.initial.value, true);
assert.equal(r.afterOff.checked, 'false', 'toggling should flip the switch off');
assert.equal(r.afterOff.value, false, 'toggling should persist showStamina=false');
if (r.afterOff.saved !== null) assert.equal(r.afterOff.saved, false, 'saved profile should carry showStamina=false');
assert.equal(r.afterOn.checked, 'true', 'toggling again should flip it back on');
assert.equal(r.afterOn.value, true);
assert.equal(r.on.pressureHidden, false, 'top instrument should show during a fight');
assert.equal(r.on.energyGone, true, 'fish stamina bar should be removed from the HUD');
assert.equal(r.on.trackGone, true, 'old tension bar should be removed from the HUD');
assert.equal(r.on.titleGone, true, 'old stamina title should be removed from the HUD');
assert.equal(r.on.arcGone, true, 'reel tension arc should be removed (tension lives on the rod line)');
assert.equal(r.on.controlHidden, false, 'steer rail should show while the fish is fit');
assert.equal(r.on.dir, 'ok', 'centered aim should read as steady');
assert.equal(r.on.mode, '', '35 tension is neither danger nor finish');
assert.equal(r.on.zoneLeft, '45%', 'zone left edge = (aimCenter+1-band)*50%');
assert.equal(r.on.zoneWidth, '10%', 'zone width = band*100%');
assert.equal(r.on.pinLeft, '50%', 'rod pin = (aim+1)*50%');
assert.equal(r.danger.mode, 'danger', 'too-tight tension should still flag the top panel');
assert.equal(r.off.pressureHidden, true, 'off should hide the top steer rail');
assert.equal(r.off.controlHidden, true, 'off should hide the steer rail too');
console.log('settings.test.cjs: settings button, switch toggle/persist, steer-rail hide and old meters removed ok');

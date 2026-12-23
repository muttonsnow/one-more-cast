'use strict';
// Headless check for the settings button and the stamina-bar switch in the new build.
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
assert.equal(r.opened.hasSwitch, true, 'settings page should render the stamina-bar switch');
assert.equal(r.initial.checked, 'true', 'stamina bar should default to on');
assert.equal(r.initial.value, true);
assert.equal(r.afterOff.checked, 'false', 'toggling should flip the switch off');
assert.equal(r.afterOff.value, false, 'toggling should persist showStamina=false');
if (r.afterOff.saved !== null) assert.equal(r.afterOff.saved, false, 'saved profile should carry showStamina=false');
assert.equal(r.afterOn.checked, 'true', 'toggling again should flip it back on');
assert.equal(r.afterOn.value, true);
assert.equal(r.on.hidden, false, 'top stamina bar should show during a fight when on');
assert.equal(r.on.value, '62', 'top stamina bar should report the fish stamina');
assert.equal(r.on.state, 'ok');
assert.equal(r.on.transform, 'scaleX(0.62)', 'fill width should follow stamina');
assert.equal(r.off.hidden, true, 'top stamina bar should hide when the switch is off');
console.log('settings.test.cjs: settings button, switch toggle/persist and top stamina-bar gate ok');

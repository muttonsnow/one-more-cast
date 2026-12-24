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
const h = r.hud;
assert.ok(h.hudReady0.text.includes('卸力') && h.hudReady0.text.includes('适中 62%'), 'HUD drag shows current level: ' + h.hudReady0.text);
assert.equal(h.hudReady0.value, 2, 'default drag should be 适中 (2)');
assert.ok(h.hudReady0.label.includes('卸力') && h.hudReady0.label.includes('62%'), 'HUD drag label: ' + h.hudReady0.label);
assert.equal(h.hudReady0.pe, 'auto', 'HUD drag is tappable while ready');
assert.ok(h.hudReady1.text.includes('偏紧 74%'), 'HUD drag advances to next level: ' + h.hudReady1.text);
assert.equal(h.hudReady1.value, 3, 'HUD drag should cycle to 偏紧 (3)');
assert.equal(h.hudReady1.saved, 3, 'HUD drag change should save immediately');
assert.equal(h.readyPhase, 'ready', 'tapping HUD drag in ready must not cast');
assert.equal(h.waitPhase, 'waiting', 'tapping HUD drag in waiting must not recast or release');
assert.equal(h.hudWait.value, 4, 'HUD drag works while waiting');
assert.ok(h.hudWait.text.includes('紧 86%'), 'HUD drag text while waiting: ' + h.hudWait.text);
assert.equal(h.hudWait.pe, 'auto', 'HUD drag stays tappable while waiting');
assert.equal(h.fightPhase, 'fight', 'tapping HUD drag in fight must not interrupt the fight');
assert.equal(h.fightDist, 3, 'tapping HUD drag must not move line distance');
assert.equal(h.hudFight.value, 0, 'HUD drag wraps around to 松 (0)');
assert.ok(h.hudFight.text.includes('松 42%'), 'HUD drag text in fight: ' + h.hudFight.text);
assert.equal(h.hudFight.pe, 'auto', 'HUD drag is tappable during fight');
assert.equal(h.hudFight.saved, 0, 'HUD drag change in fight should save');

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

console.log('drag.test.cjs: HUD drag button (ready/waiting/fight) and rod popup drag button cycle 松→偏松→适中→偏紧→紧 and save ok');

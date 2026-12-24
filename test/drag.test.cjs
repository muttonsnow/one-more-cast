'use strict';
// Headless check for the drag (卸力) button: HUD button + rod workbench button follow the
// current pad's allowed levels (基础片 covers 偏松/适中/偏紧 only) and save immediately.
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
assert.equal(h.hudWait.value, 1, 'base pad has no 紧 level: 偏紧 wraps to 偏松 (1)');
assert.ok(h.hudWait.text.includes('偏松 52%'), 'HUD drag text while waiting: ' + h.hudWait.text);
assert.equal(h.hudWait.pe, 'auto', 'HUD drag stays tappable while waiting');
assert.equal(h.fightPhase, 'fight', 'tapping HUD drag in fight must not interrupt the fight');
assert.equal(h.fightDist, 3, 'tapping HUD drag must not move line distance');
assert.equal(h.hudFight.value, 2, 'HUD drag goes 偏松 → 适中 (2)');
assert.ok(h.hudFight.text.includes('适中 62%'), 'HUD drag text in fight: ' + h.hudFight.text);
assert.equal(h.hudFight.pe, 'auto', 'HUD drag is tappable during fight');
assert.equal(h.hudFight.saved, 2, 'HUD drag change in fight should save');

assert.equal(r.rodOpen.hidden, false, 'clicking the rod should open its workbench popup');
assert.equal(r.rodOpen.hasBtn, true, 'rod workbench should expose a drag button');
assert.equal(r.rodOpen.value, 2, 'default drag should be 适中 (2)');
assert.ok(r.rodOpen.aria.includes('切换卸力档位'), 'drag button aria: ' + r.rodOpen.aria);

assert.equal(r.seq.length, 6, 'clicking drag should cycle levels');
assert.deepEqual(r.seq.map(s => s.value), [3, 1, 2, 3, 1, 2], 'base pad cycles 适中→偏紧→偏松→适中 inside its allowed range');
for (const s of r.seq) assert.equal(s.saved, s.value, 'each drag change should be saved immediately');
assert.equal(r.afterCycle.value, 2);

// Clicking a spare part piece (no rod selected) shows its visual part card (gauge bars, no drag button).
assert.equal(r.partPop.hidden, false, 'clicking a spare part should open its popup');
assert.equal(r.partPop.hasBtn, false, 'part popup must not expose the drag control');
assert.equal(r.partPop.rig, false, 'only the rod opens the four-slot workbench');
assert.ok(r.partPop.text.includes('中号韧钩'), 'part popup shows the part name: ' + r.partPop.text);
assert.ok(r.partPop.bars.length >= 2, 'part popup shows gauge bars, not long text: ' + r.partPop.bars.join('/'));
assert.equal(r.partPop.tip, '点手竿装配', 'part popup points to the rod workbench: ' + r.partPop.tip);

assert.ok(r.audioLog.includes('tick:1'), 'drag clicks play the pad tick at base pad pitch: ' + r.audioLog);

console.log('drag.test.cjs: HUD drag button and workbench drag button follow the pad range (base pad 偏松/适中/偏紧) and save ok');

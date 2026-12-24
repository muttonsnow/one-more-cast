'use strict';
// 卸力调档的浏览器回归：钓鱼界面不再有独立卸力按钮，档位只在装配台的摩擦片卡上点选
// （基础片 偏松/适中/偏紧，碳纤硬片 适中/偏紧/紧，软薄片 松/偏松/适中），点档立即存档。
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
const names = x => x.items.map(i => i.name);
const on = x => x.items.filter(i => i.on).map(i => i.name);
const cur = x => x.items.filter(i => i.cur).map(i => i.name);

// 1) No drag pill on the lake HUD / deck: top bar only keeps shop, map and settings (sound & help live in settings).
assert.equal(r.hud.pill, false, 'bottom drag pill is gone');
assert.equal(r.hud.deckAct, false, 'deck has no drag action');
assert.deepEqual(r.hud.topActs, ['shop', 'map', 'settings'], 'top bar: coins, centred map name, settings only');

// 2) Spare pad in the bag (no rod selected): the level strip is static info, not a control.
assert.equal(r.spare.hidden, false, 'spare pad shows its card');
assert.equal(r.spare.rig, false, 'only the rod opens the workbench');
assert.equal(r.spare.buttons, 0, 'spare pad strip has no drag buttons');
assert.equal(r.spare.range.live, false, 'spare pad strip is display-only');
assert.deepEqual(on(r.spare.range), ['松', '偏松', '适中'], 'spare soft pad strip lights its three levels: ' + on(r.spare.range).join('/'));
assert.deepEqual(cur(r.spare.range), [], 'spare strip has no current marker');

// 3) Base pad card in the workbench: five buttons, only 偏松/适中/偏紧 enabled, current 适中.
const b0 = r.base0;
assert.equal(b0.live, true, 'installed/base pad card strip is interactive');
assert.deepEqual(names(b0), ['松', '偏松', '适中', '偏紧', '紧'], 'all five levels are shown');
assert.deepEqual(on(b0), ['偏松', '适中', '偏紧'], 'base pad covers 偏松/适中/偏紧');
assert.deepEqual(cur(b0), ['适中'], 'default level is 适中');
assert.ok(b0.items.every(i => i.tag === 'button' && i.op === 'dragset'), 'levels are drag buttons');
assert.deepEqual(b0.items.filter(i => i.disabled).map(i => i.name), ['松', '紧'], 'out-of-range levels are disabled');
assert.equal(r.baseOff, true, 'tapping 松 (disabled) is refused');
assert.equal(r.base0b.value, 2, 'disabled tap keeps drag at 适中');

// 4) Tapping enabled levels switches and saves immediately.
assert.deepEqual(r.base3.value, 3, '偏紧 sets drag 3');
assert.equal(r.base3.saved, 3, '偏紧 saved at once');
assert.deepEqual(cur(r.base3), ['偏紧'], 'strip marks 偏紧');
assert.deepEqual(r.base1.value, 1, '偏松 sets drag 1');
assert.equal(r.base1.saved, 1, '偏松 saved at once');
assert.deepEqual(cur(r.base1), ['偏松'], 'strip marks 偏松');

// 5) Carbon pad: strip moves to 适中/偏紧/紧, 紧 → 4, 松 refused, 适中 → 2.
assert.deepEqual(on(r.hard0), ['适中', '偏紧', '紧'], 'carbon pad covers 适中/偏紧/紧');
assert.deepEqual(r.hard0.items.filter(i => i.disabled).map(i => i.name), ['松', '偏松'], 'carbon pad disables 松/偏松');
assert.equal(r.hard0.value, 2, 'switching pads snaps drag into the new pad range');
assert.equal(r.hardOff, true, 'carbon pad 偏松 button is disabled');
assert.equal(r.hard0b.value, 2, 'refused 偏松 tap keeps drag at 适中');
assert.equal(r.hard4.value, 4, '紧 sets drag 4 (86%)');
assert.equal(r.hard4.saved, 4, '紧 saved at once');
assert.deepEqual(cur(r.hard4), ['紧'], 'strip marks 紧');
assert.equal(r.hard2.value, 2, '适中 sets drag 2');
assert.deepEqual(cur(r.hard2), ['适中'], 'strip marks 适中');

// 6) Soft pad: strip gains 松, tapping it sets drag 0 (42%).
assert.deepEqual(on(r.soft0), ['松', '偏松', '适中'], 'soft pad covers 松/偏松/适中');
assert.deepEqual(r.soft0.items.filter(i => i.disabled).map(i => i.name), ['偏紧', '紧'], 'soft pad disables 偏紧/紧');
assert.equal(r.soft.value, 0, '松 sets drag 0 (42%)');
assert.equal(r.soft.saved, 0, '松 saved at once');
assert.deepEqual(cur(r.soft), ['松'], 'strip marks 松');

// 7) Drag ticks use the pad's own ratchet pitch.
assert.ok(r.audio.includes('tick:1'), 'base pad click pitch: ' + r.audio);
assert.ok(r.audio.includes('tick:1.18'), 'carbon pad click pitch: ' + r.audio);
assert.ok(r.audio.includes('tick:0.86'), 'soft pad click pitch: ' + r.audio);

console.log('drag.test.cjs: no HUD drag pill; pad-card level strip covers 松/偏松/适中/偏紧/紧 per pad, switches, saves and ticks ok');

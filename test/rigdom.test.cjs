'use strict';
// Headless check for the four-slot rod workbench inside the bag popup: picking a spare part then
// tapping the right slot installs it, tapping the installed slot unloads it, dragging a part into a
// slot installs it, the visual part card uses gauge bars / source badge and the friction pad card's
// level strip is the only drag control (no bottom drag row, no HUD drag pill), looks and the pre-cast
// hint follow the installed parts, and a full bag rolls the change back.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'rig', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;
const SLOTS = ['float', 'hook', 'spool', 'pad'];
const gearOf = s => JSON.parse(s.gear);
const pick = (o, k) => SLOTS.map(s => o.slots[s][k]);
const texts = o => SLOTS.map(s => o.slots[s].text);
const range = o => (o && (o.range || (o.card && o.card.range))) || [];
const rangeOn = o => range(o).filter(i => i.on).map(i => i.name);
const rangeCur = o => range(o).filter(i => i.cur).map(i => i.name);
const rangeOff = o => range(o).filter(i => i.disabled).map(i => i.name);

// 1) Opening the rod: four base slots, a tip line, no part card and no separate drag controls.
assert.equal(r.open.hidden, false);
assert.equal(r.open.rig, true, 'the rod opens the workbench-style popup');
assert.deepEqual(pick(r.open, 'base'), [true, true, true, true], 'empty slots fall back to base parts');
assert.ok(r.open.slots.float.text.includes('基础漂') && r.open.slots.hook.text.includes('普通钩') && r.open.slots.spool.text.includes('基础线杯') && r.open.slots.pad.text.includes('基础摩擦片'), 'base slot names: ' + texts(r.open).join(' | '));
assert.equal(r.open.card, null, 'no part card until a slot or part is picked');
assert.equal(r.open.tip, '选配件，再点槽位或拖入', 'tip line guides the player: ' + r.open.tip);
assert.equal(r.open.hasSteps, false, 'workbench has no bottom drag row or cycle button');
assert.equal(r.open.slots.float.sw, true, 'each slot shows a visual swatch');
assert.equal(r.open.hint, '', 'no conflict hint for the base rig');
assert.equal(gearOf(r.open).float, '', 'no upgrade part installed yet');

// 2) Picking a spare part: its card shows gauge bars + source badge and the matching slot highlights.
assert.equal(r.pending.slots.float.on, true, 'picking a float highlights the float slot');
assert.equal(r.pending.slots.float.want, true, 'float slot is marked as the drop target');
assert.deepEqual(pick(r.pending, 'want'), [true, false, false, false], 'only the matching slot wants this part');
assert.ok(r.pending.card && r.pending.card.base === false, 'card shows the picked part');
assert.ok(r.pending.card.text.includes('细尾灵敏漂'), 'picked card names the part: ' + r.pending.card.text);
assert.deepEqual(r.pending.card.bars.map(b => b.k), ['读口', '入口', '醒目'], 'float card shows 读口/入口/醒目 gauges');
assert.ok(r.pending.card.bars.every(b => b.n >= 1 && b.n <= 5), 'gauge bars stay in 1..5');
assert.equal(r.pending.card.src, '制作台', 'source badge shows 制作台: ' + r.pending.card.src);
assert.equal(r.pending.card.tier, 1, 'craft part is tier 1');
assert.ok(r.pending.card.aria.includes('提竿窗口 +0.35 秒') && r.pending.card.aria.includes('咬钩率 −4%'), 'full gain/cost kept in aria-label: ' + r.pending.card.aria);
assert.equal(r.pending.card.hasUnload, false, 'a bag part cannot be unloaded');
assert.equal(gearOf(r.pending).float, '', 'picking alone must not install');

// 3) Tapping the wrong slot: refused with a hint, pending part stays selected.
assert.equal(r.wrongSlot.toast, '只能装进 漂座', 'wrong slot explains where the part belongs: ' + r.wrongSlot.toast);
assert.equal(gearOf(r.wrongSlot).float, '', 'wrong slot must not install');
assert.equal(r.wrongSlot.slots.float.want, true, 'pending part stays armed after a wrong tap');

// 4) Tapping the right slot installs the part: slot label, card, look and toast all change.
assert.equal(gearOf(r.installed).float, 'floatA', 'float part lands in the float socket');
assert.equal(r.installed.slots.float.base, false, 'upgraded slot no longer counts as base');
assert.ok(r.installed.slots.float.text.includes('细尾灵敏漂'), 'slot shows the installed part: ' + r.installed.slots.float.text);
assert.equal(r.installed.card.hasUnload, true, 'installed part card offers unload');
assert.ok(r.installed.card.unloadText.includes('卸下'), 'unload button text: ' + r.installed.card.unloadText);
assert.ok(r.installed.toast.includes('已装上 细尾灵敏漂'), 'install toast: ' + r.installed.toast);
assert.notEqual(r.installed.art, r.open.art, 'the rod drawing changes once the float is installed');
assert.notEqual(r.installed.rodArt, r.open.rodArt, 'the bag rod piece redraws with the installed parts');
assert.ok(!r.installed.parts.split(',').includes('floatA'), 'installed part leaves the bag: ' + r.installed.parts);

// 5) Tapping the installed slot again unloads it back to the bag; the base part takes over.
assert.equal(gearOf(r.unloaded).float, '', 'unload returns the socket to base gear');
assert.equal(r.unloaded.slots.float.base, true, 'float slot is base again');
assert.ok(r.unloaded.card.base && r.unloaded.card.text.includes('基础漂'), 'card shows the base part: ' + r.unloaded.card.text);
assert.equal(r.unloaded.card.src, '基础件', 'base part source badge: ' + r.unloaded.card.src);
assert.equal(r.unloaded.card.hasUnload, false, 'base part cannot be unloaded');
assert.equal(r.unloaded.toast, '已卸下 细尾灵敏漂，放回背包', 'unload toast: ' + r.unloaded.toast);
assert.equal(r.unloaded.art, r.open.art, 'the rod drawing returns to the base look');
assert.ok(r.unloaded.parts.split(',').includes('floatA'), 'unloaded part goes back to the bag: ' + r.unloaded.parts);

// 6) Dragging a spare part from the bag onto its slot installs it.
const ds = r.dragState;
assert.equal(ds.dropHl, true, 'slot highlights while a part hovers over it');
assert.equal(gearOf(ds.after).hook, 'hookB', 'dropping a hook on the hook slot installs it');
assert.equal(gearOf(ds.after).float, '', 'drop only touches the hovered slot');
assert.ok(ds.after.slots.hook.text.includes('中号韧钩') && !ds.after.slots.hook.base, 'dropped part shows in the slot: ' + ds.after.slots.hook.text);
assert.ok(ds.after.toast.includes('已装上 中号韧钩'), 'drop toast: ' + ds.after.toast);
assert.ok(!ds.after.parts.split(',').includes('hookB'), 'dropped part leaves the bag: ' + ds.after.parts);

// 7) Base pad card: its level strip turns into the drag control (偏松/适中/偏紧 enabled, 松/紧 disabled).
assert.equal(r.padBase.slots.pad.base, true, 'pad slot starts base');
assert.ok(r.padBase.card.base && r.padBase.card.hasUnload === false, 'base pad card cannot be unloaded');
assert.equal(r.padBase.card.rangeLive, true, 'base pad strip is interactive');
assert.deepEqual(range(r.padBase).map(i => i.name), ['松', '偏松', '适中', '偏紧', '紧'], 'strip lists all five levels');
assert.ok(range(r.padBase).every(i => i.tag === 'button' && i.op === 'dragset'), 'levels are drag buttons');
assert.deepEqual(rangeOn(r.padBase), ['偏松', '适中', '偏紧'], 'base pad strip: ' + rangeOn(r.padBase).join('/'));
assert.deepEqual(rangeOff(r.padBase), ['松', '紧'], 'base pad disables 松/紧');
assert.deepEqual(rangeCur(r.padBase), ['适中'], '适中 is the current level');
assert.equal(r.baseTo3, 'clicked', 'tapping 偏紧 works');
assert.equal(r.base3.drag, 3, 'tapping 偏紧 sets drag 3');
assert.equal(r.base3.saved, 3, 'new level saved immediately');
assert.deepEqual(rangeCur(r.base3), ['偏紧'], 'strip moves to 偏紧');

// 8) Carbon hard pad: gauge bars go 顺滑↓ / 耐热↑, strip moves to 适中/偏紧/紧, source = 大鱼掉落.
assert.equal(gearOf(r.padHard).pad, 'padC', 'carbon pad installs in the pad socket');
assert.equal(r.padHard.slots.pad.base, false, 'pad slot upgraded');
assert.ok(r.padHard.slots.pad.text.includes('碳纤硬片'), 'slot shows the carbon pad: ' + r.padHard.slots.pad.text);
assert.deepEqual(r.padHard.card.bars.map(b => [b.k, b.d]), [['顺滑', -1], ['耐热', 1]], 'carbon pad trades slip for heat-resistance');
assert.deepEqual(rangeOn(r.padHard), ['适中', '偏紧', '紧'], 'carbon pad strip: ' + rangeOn(r.padHard).join('/'));
assert.deepEqual(rangeOff(r.padHard), ['松', '偏松'], 'carbon pad disables 松/偏松');
assert.equal(r.padHard.card.src, '大鱼掉落', 'carbon pad comes from a big-fish drop');
assert.equal(r.padHard.card.tier, 2, 'carbon pad is tier 2');
assert.equal(r.padHard.drag, 3, 'changing pads keeps the level when the new pad still covers it');
assert.equal(r.hardTo4, 'clicked', 'tapping 紧 works');
assert.equal(r.hard4.drag, 4, 'tapping 紧 sets drag to 86%');
assert.equal(r.hard4.saved, 4, 'the new level is saved');
assert.deepEqual(rangeCur(r.hard4.card), ['紧'], 'strip marks 紧');
assert.equal(r.hardOff, 'disabled', '松 is disabled on the carbon pad');
assert.equal(r.hard0.drag, 4, 'tapping the disabled 松 level does nothing');
assert.equal(r.hardTo2, 'clicked', 'tapping 适中 works');
assert.equal(r.hard2.drag, 2, '适中 sets drag 2');
assert.deepEqual(rangeCur(r.hard2.card), ['适中'], 'strip marks 适中');

// 9) Unloading the carbon pad returns to the base pad and its three-level range.
assert.equal(gearOf(r.unloadPad).pad, '', 'unloaded pad falls back to base');
assert.ok(r.unloadPad.card.base && !r.unloadPad.card.hasUnload, 'base pad card cannot be unloaded');
assert.ok(r.unloadPad.toast.includes('已卸下 碳纤硬片'), 'pad unload toast: ' + r.unloadPad.toast);
assert.deepEqual(rangeOn(r.unloadPad), ['偏松', '适中', '偏紧'], 'base pad narrows the drag range: ' + rangeOn(r.unloadPad).join('/'));
assert.equal(r.unloadPad.drag, 2, 'drag snaps back into the base pad range');

// 10) Soft pad: gauge bars go 顺滑↑ / 耐热↓, strip gains the 松 level and tapping it sets 42%.
assert.equal(gearOf(r.padSoft).pad, 'padA', 'soft pad installs');
assert.deepEqual(r.padSoft.card.bars.map(b => [b.k, b.d]), [['顺滑', 1], ['耐热', -1]], 'soft pad trades heat for smooth slip');
assert.deepEqual(rangeOn(r.padSoft), ['松', '偏松', '适中'], 'soft pad strip: ' + rangeOn(r.padSoft).join('/'));
assert.deepEqual(rangeOff(r.padSoft), ['偏紧', '紧'], 'soft pad disables 偏紧/紧');
assert.equal(r.padSoft.card.src, '制作台', 'soft pad is crafted');
assert.equal(r.softTo0, 'clicked', 'tapping 松 works');
assert.equal(r.soft0.drag, 0, 'soft pad offers the 松 level the base pad lacks');
assert.equal(r.soft0.saved, 0, '松 saved immediately');
assert.deepEqual(rangeCur(r.soft0.card), ['松'], 'strip marks 松');

// 11) A conflicting rig (细线浅杯 + 碳纤硬片) shows the same one-line hint in the bench and on the lake.
assert.equal(gearOf(r.conflict).spool, 'spoolA', 'conflict rig: shallow spool');
assert.equal(gearOf(r.conflict).pad, 'padC', 'conflict rig: carbon pad');
assert.ok(r.conflict.hint.includes('细线配硬片'), 'bench hint names the conflict: ' + r.conflict.hint);
assert.deepEqual(r.hintConflict, { hidden: false, text: '细线配硬片，大鱼猛冲易断线' }, 'lake hint shows the conflict');
assert.deepEqual(r.hintBlank, { hidden: true, text: '' }, 'empty rig keeps the lake hint hidden');

// 12) Spool + pad looks: wound line colour/thickness and the washer colour follow the installed parts.
assert.equal(r.spoolC.line, '#dbe8b3', 'deep spool line colour');
assert.equal(r.spoolC.coil, '#6f6a3d', 'deep spool coil colour');
assert.equal(r.spoolC.width, '26.00', 'deep spool shows a thick full wound line');
assert.equal(r.spoolA.width, '21.50', 'shallow spool shows a thinner wound line');
assert.notEqual(r.spoolA.line, r.spoolC.line, 'shallow and deep spools use different line colours');

// 13) Bag full: unloading is rolled back (gear, bag and save untouched) and tells the player to free a slot.
assert.equal(r.fullRollback.gear, r.fullRollback.before.split(' | ')[0], 'failed unload restores the gear');
assert.equal(r.fullRollback.parts, r.fullRollback.before.split(' | ')[1], 'failed unload restores the bag');
assert.equal(r.fullRollback.toast, '背包没空位，先腾出格子', 'full bag toast: ' + r.fullRollback.toast);
assert.equal(r.fullRollback.savedGear, 'floatC', 'failed unload does not save the change');
assert.equal(r.rollbackRecovered.gear, '{"float":"","hook":"","spool":"","pad":""}', 'unload succeeds once the bag has room');
assert.equal(r.rollbackRecovered.parts, 'floatB,floatC', 'unloaded part lands in the bag');
assert.equal(r.rollbackRecovered.toast, '已卸下 粗尾夜光漂，放回背包', 'successful unload toast: ' + r.rollbackRecovered.toast);

// 14) Drag clicks use the pad's own ratchet pitch.
assert.ok(r.audio.includes('tick:1'), 'base pad click pitch: ' + r.audio);
assert.ok(r.audio.includes('tick:0.86'), 'soft pad click is softer: ' + r.audio);
assert.ok(r.audio.includes('tick:1.18'), 'carbon pad click is crisper: ' + r.audio);

console.log('rigdom.test.cjs: workbench tap-to-install/unload, drag drop, gauge-bar card, pad-card drag strip, look/hint updates and full-bag rollback ok');

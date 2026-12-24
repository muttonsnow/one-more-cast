'use strict';
// Headless check for the four-slot rod workbench inside the bag popup: picking a spare part then
// tapping the right slot installs it, tapping the installed slot unloads it, dragging a part into a
// slot installs it, the three presets swap the whole set (missing parts fall back to base gear),
// looks and the HUD drag range follow the installed parts, the pre-cast hint shows on the lake, and
// a full bag rolls the change back.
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

// 1) Opening the rod: four base slots, the three presets, the inline drag row and the pre-cast hint.
assert.equal(r.open.hidden, false);
assert.equal(r.open.rig, true, 'the rod opens the workbench-style popup');
assert.deepEqual(pick(r.open, 'base'), [true, true, true, true], 'empty slots fall back to base parts');
assert.ok(r.open.slots.float.text.includes('基础漂') && r.open.slots.hook.text.includes('普通钩') && r.open.slots.spool.text.includes('基础线杯') && r.open.slots.pad.text.includes('基础摩擦片'), 'base slot names: ' + texts(r.open).join(' | '));
assert.deepEqual(r.open.presets, ['小物套', '综合套', '大物套'], 'three presets: ' + r.open.presets.join(','));
assert.ok(r.open.card.text.includes('四槽装配台') && r.open.card.base, 'card explains the workbench before a part is picked: ' + r.open.card.text);
assert.ok(r.open.dragText.includes('卸力 适中 62%'), 'inline drag row shows the current level: ' + r.open.dragText);
assert.ok(r.open.dragText.includes('可切 偏松 / 适中 / 偏紧'), 'base pad covers 偏松/适中/偏紧: ' + r.open.dragText);
assert.equal(r.open.hudDrag, '卸力 适中 62%', 'bottom button mirrors the pad level');
assert.ok(r.open.hint.includes('综合套'), 'default rig is recognised as the all-round set: ' + r.open.hint);
assert.equal(gearOf(r.open).float, '', 'no upgrade part installed yet');

// 2) Picking a spare part: its card shows one gain + one cost and the matching slot is highlighted.
assert.equal(r.pending.hidden, false);
assert.equal(r.pending.slots.float.on, true, 'picking a float highlights the float slot');
assert.equal(r.pending.slots.float.want, true, 'float slot is marked as the drop target');
assert.deepEqual(pick(r.pending, 'want'), [true, false, false, false], 'only the matching slot wants this part');
assert.ok(r.pending.card && r.pending.card.base === false, 'card shows the picked part');
assert.ok(r.pending.card.text.includes('细尾灵敏漂'), 'picked card names the part: ' + r.pending.card.text);
assert.ok(r.pending.card.gain.startsWith('＋') && r.pending.card.cost.startsWith('－'), 'card has one gain and one cost: ' + r.pending.card.gain + ' / ' + r.pending.card.cost);
assert.equal(r.pending.card.hasUnload, false, 'a bag part cannot be unloaded');
assert.ok(r.pending.card.text.includes('点「漂座」或拖进槽位装上'), 'card explains how to install: ' + r.pending.card.text);
assert.equal(gearOf(r.pending).float, '', 'picking alone must not install');

// 3) Tapping the wrong slot: refused with a hint, pending part stays selected.
assert.equal(r.wrongSlot.toast, '只能装进 漂座', 'wrong slot explains where the part belongs: ' + r.wrongSlot.toast);
assert.equal(gearOf(r.wrongSlot).float, '', 'wrong slot must not install');
assert.equal(gearOf(r.wrongSlot).hook, '', 'wrong slot must not fill the other socket');
assert.equal(r.wrongSlot.slots.float.want, true, 'pending part stays armed after a wrong tap');
assert.equal(r.wrongSlot.slots.float.on, true, 'selection stays on the float slot');

// 4) Tapping the right slot installs the part: slot label, card, look and toast all change.
assert.equal(gearOf(r.installed).float, 'floatA', 'float part lands in the float socket');
assert.equal(r.installed.slots.float.base, false, 'upgraded slot no longer counts as base');
assert.ok(r.installed.slots.float.text.includes('细尾灵敏漂'), 'slot shows the installed part: ' + r.installed.slots.float.text);
assert.equal(r.installed.card.hasUnload, true, 'installed part card offers unload');
assert.ok(r.installed.card.text.includes('卸下 · 放回背包'), 'unload button text: ' + r.installed.card.text);
assert.equal(r.installed.toast, '已装上 细尾灵敏漂', 'install toast: ' + r.installed.toast);
assert.notEqual(r.installed.art, r.open.art, 'the rod drawing changes once the float is installed');
assert.notEqual(r.installed.rodArt, r.open.rodArt, 'the bag rod piece redraws with the installed parts');
assert.ok(!r.installed.parts.split(',').includes('floatA'), 'installed part leaves the bag: ' + r.installed.parts);

// 5) Tapping the installed slot again unloads it back to the bag; the base part takes over.
assert.equal(gearOf(r.unloaded).float, '', 'unload returns the socket to base gear');
assert.equal(r.unloaded.slots.float.base, true, 'float slot is base again');
assert.ok(r.unloaded.slots.float.text.includes('基础漂'), 'slot falls back to the base float: ' + r.unloaded.slots.float.text);
assert.ok(r.unloaded.card.text.includes('基础漂') && r.unloaded.card.text.includes('基础件'), 'card describes the base part: ' + r.unloaded.card.text);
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
assert.equal(ds.after.toast, '已装上 中号韧钩', 'drop toast: ' + ds.after.toast);
assert.ok(!ds.after.parts.split(',').includes('hookB'), 'dropped part leaves the bag: ' + ds.after.parts);

// 7) Presets: one tap swaps the whole set, marks the preset, rewrites the hint and the drag range.
assert.ok(r.presetSmall.presets.includes('小物套*'), 'small preset is marked current: ' + r.presetSmall.presets.join(','));
assert.deepEqual(gearOf(r.presetSmall), { float: 'floatA', hook: 'hookA', spool: 'spoolA', pad: 'padA' }, 'small preset installs the four light parts');
assert.deepEqual(pick(r.presetSmall, 'base'), [false, false, false, false], 'preset fills every socket');
assert.ok(r.presetSmall.hint.startsWith('小物灵敏套'), 'small preset hint: ' + r.presetSmall.hint);
assert.ok(r.presetSmall.dragText.includes('可切 松 / 偏松 / 适中'), 'soft pad allows 松/偏松/适中: ' + r.presetSmall.dragText);
assert.equal(r.presetSmall.toast, '已换 小物套', 'preset toast: ' + r.presetSmall.toast);

assert.ok(r.presetBig.presets.includes('大物套*'), 'big preset is marked current: ' + r.presetBig.presets.join(','));
assert.deepEqual(gearOf(r.presetBig), { float: 'floatC', hook: 'hookC', spool: 'spoolC', pad: 'padC' }, 'big preset installs the four heavy parts');
assert.ok(r.presetBig.hint.startsWith('大物硬扛套'), 'big preset hint: ' + r.presetBig.hint);
assert.ok(r.presetBig.dragText.includes('可切 适中 / 偏紧 / 紧'), 'carbon pad allows 适中/偏紧/紧: ' + r.presetBig.dragText);
assert.notEqual(r.presetBig.art, r.presetSmall.art, 'small and big sets draw different rods');
assert.equal(r.presetBig.toast, '已换 大物套', 'big preset toast: ' + r.presetBig.toast);

// 8) Unloading a part puts it back in the bag; a preset missing a part falls back to base gear.
assert.equal(gearOf(r.unloadPad).pad, '', 'unloaded pad falls back to base');
assert.equal(r.unloadPad.slots.pad.base, true);
assert.ok(r.unloadPad.slots.pad.text.includes('基础摩擦片'), 'pad slot shows the base pad: ' + r.unloadPad.slots.pad.text);
assert.ok(r.unloadPad.card.base && !r.unloadPad.card.hasUnload, 'base pad card cannot be unloaded');
assert.ok(r.unloadPad.toast.includes('已卸下 碳纤硬片'), 'pad unload toast: ' + r.unloadPad.toast);
assert.ok(r.unloadPad.dragText.includes('可切 偏松 / 适中 / 偏紧'), 'base pad narrows the drag range: ' + r.unloadPad.dragText);
assert.ok(r.unloadPad.hint.includes('大钩配钝漂'), 'warning about a heavy hook with a dull float: ' + r.unloadPad.hint);

assert.ok(r.presetBigLack.presets.includes('大物套缺1*'), 'missing preset shows the lacking count: ' + r.presetBigLack.presets.join(','));
assert.equal(gearOf(r.presetBigLack).pad, '', 'missing pad falls back to the base pad');
assert.ok(r.presetBigLack.slots.pad.base && r.presetBigLack.slots.pad.text.includes('基础摩擦片'), 'pad slot shows base fallback: ' + r.presetBigLack.slots.pad.text);
assert.equal(gearOf(r.presetBigLack).float, 'floatC', 'owned parts of the preset still install');
assert.ok(r.presetBigLack.toast.includes('缺 1 件') && r.presetBigLack.toast.includes('基础件兜底'), 'preset toast warns about missing parts: ' + r.presetBigLack.toast);
assert.ok(r.presetBigLack.dragText.includes('可切 偏松 / 适中 / 偏紧'), 'fallback pad drag range: ' + r.presetBigLack.dragText);

// 9) The bottom HUD drag button follows the installed pad's levels (base pad: 偏松/适中/偏紧 only).
assert.deepEqual(r.hudBase0, { drag: 3, text: '卸力 偏紧 74%' }, 'base pad advances 适中→偏紧');
assert.deepEqual(r.hudBase1, { drag: 1, text: '卸力 偏松 52%' }, 'base pad has no 紧 level: 偏紧 wraps back to 偏松');
assert.ok(r.presetSmall2.presets.includes('小物套*'));
assert.ok(r.presetSmall2.dragText.includes('可切 松 / 偏松 / 适中'), 'soft pad drag range after preset: ' + r.presetSmall2.dragText);
assert.deepEqual(r.hudSoft1, { drag: 2, text: '卸力 适中 62%' }, 'soft pad advances 偏松→适中');
assert.deepEqual(r.hudSoft, { drag: 0, text: '卸力 松 42%' }, 'soft pad offers the 松 level the base pad lacks');
assert.ok(r.presetSmall2.hint.startsWith('小物灵敏套'), 'small preset hint after re-applying: ' + r.presetSmall2.hint);

// 10) Pre-cast one-line hint on the lake follows the rig and is hidden only while empty rig is default.
assert.deepEqual(r.hintSmall, { hidden: false, text: '小物灵敏套：轻口也清晰，碰到大鱼别恋战' }, 'lake hint shows the small-set advice');
assert.deepEqual(r.hintBlank, { hidden: false, text: '综合套：不偏科，大小鱼都能周旋' }, 'default rig hint on the lake');

// 11) Spool + pad looks: wound line colour/thickness and the washer colour follow the installed parts.
assert.equal(r.spoolC.line, '#dbe8b3', 'deep spool line colour');
assert.equal(r.spoolC.coil, '#6f6a3d', 'deep spool coil colour');
assert.equal(r.spoolC.width, '26.00', 'deep spool shows a thick full wound line');
assert.equal(r.spoolA.width, '21.50', 'shallow spool shows a thinner wound line');
assert.notEqual(r.spoolA.line, r.spoolC.line, 'shallow and deep spools use different line colours');
assert.equal(r.spoolC.padFill, '#d0855e', 'soft pad recolours the washer on the reel');

// 12) Bag full: unloading is rolled back (gear, bag and save untouched) and tells the player to free a slot.
assert.equal(r.fullRollback.gear, r.fullRollback.before.split(' | ')[0], 'failed unload restores the gear');
assert.equal(r.fullRollback.parts, r.fullRollback.before.split(' | ')[1], 'failed unload restores the bag');
assert.equal(r.fullRollback.toast, '背包没空位，先腾出格子', 'full bag toast: ' + r.fullRollback.toast);
assert.equal(r.fullRollback.savedGear, 'floatC', 'failed unload does not save the change');
assert.equal(r.rollbackRecovered.gear, '{"float":"","hook":"","spool":"","pad":""}', 'unload succeeds once the bag has room');
assert.equal(r.rollbackRecovered.parts, 'floatB,floatC', 'unloaded part lands in the bag');
assert.equal(r.rollbackRecovered.toast, '已卸下 粗尾夜光漂，放回背包', 'successful unload toast: ' + r.rollbackRecovered.toast);

// 13) Drag clicks use the pad's own ratchet pitch.
assert.ok(r.audio.includes('tick:1'), 'base pad click pitch: ' + r.audio);
assert.ok(r.audio.includes('tick:0.86'), 'soft pad click is softer: ' + r.audio);
assert.ok(r.audio.includes('tick:1.18'), 'carbon pad click is crisper: ' + r.audio);

console.log('rigdom.test.cjs: workbench tap-to-install/unload, drag drop, presets with base fallback, HUD drag range, look/hint updates and full-bag rollback ok');

'use strict';
// 抛竿后点摩擦片切档，背包装配台也能点选档位，点档立即存档。
// 基础片 偏松/适中/偏紧，龙鳞片 适中/偏紧/紧，软饼片 松/偏松/适中。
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

// 1) The HUD drag control is a friction-pad icon button in the deck.
assert.equal(r.hud.pill, true, 'friction-pad button sits on the lake HUD');
assert.equal(r.hud.inDeck, true, 'button lives in the bottom deck');
assert.equal(r.hud.deckAct, true, 'button triggers the drag action');
assert.equal(r.hud.text, '', 'button is an icon only, no text pill');
assert.deepEqual(r.hud.topActs, ['bag','map','shop','settings']);

// 1b) Tapping the pad icon cycles through the levels the installed pad covers and saves at once.
assert.equal(r.padHud0.svg, true, 'button draws the pad as an icon');
assert.equal(r.padHud0.fill, '#b98a4e', 'icon tinted with the base pad colour: ' + r.padHud0.fill);
assert.equal(r.padHud0.pips, '110', '3 pips, 适中 is the 2nd level of the base pad');
assert.ok(r.padHud0.label.includes('适中 62%') && r.padHud0.label.includes('偏紧 74%'), 'aria-label names current and next level: ' + r.padHud0.label);
assert.equal(r.padHud1.drag, 3, 'tap switches 适中 → 偏紧');
assert.equal(r.padHud1.saved, 3, 'tap saves 偏紧 at once');
assert.equal(r.padHud1.pips, '111', 'pips move to the last level');
assert.ok(r.padHud1.label.includes('偏紧 74%') && r.padHud1.label.includes('偏松 52%'), 'next wraps inside the pad range: ' + r.padHud1.label);
assert.equal(r.padHud2.drag, 1, 'tap wraps to 偏松');
assert.equal(r.padHud2.saved, 1, 'wrap saves 偏松 at once');
assert.equal(r.padHud2.pips, '100', 'pips move to the first level');
assert.equal(r.padHud3.drag, 2, 'tap wraps back to 适中');
assert.equal(r.padHud3.pips, '110', 'pips back on 适中');
assert.ok(r.audio.includes('tick:1'), 'pad tap uses the pad ratchet pitch: ' + r.audio);

// 1c) Heat shows on the pad icon; phases keep it tappable while waiting/fighting, dimmed during the strike QTE.
assert.equal(r.heatWarm, 'warm', 'warming pad turns the icon border warm: ' + r.heatWarm);
assert.equal(r.heatHot, 'hot', 'overheating pad turns the icon border hot: ' + r.heatHot);
assert.equal(r.heatCool, '', 'cool pad clears the heat mark: ' + r.heatCool);
assert.equal(r.hud.hiddenAtRest,true,'ready: drag hidden until casting');
assert.ok(r.hudStyle.waiting.startsWith('auto|1|50%'), 'waiting: tappable: ' + r.hudStyle.waiting);
assert.ok(r.hudStyle.fight.startsWith('auto|1|50%'), 'fight: tappable while playing a fish: ' + r.hudStyle.fight);
assert.ok(r.hudStyle.submerged.startsWith('auto|1|50%'), 'submerged: tappable while waiting for the hook: ' + r.hudStyle.submerged);
assert.ok(r.hudStyle.bite.startsWith('none|0.45'), 'bite QTE: dimmed and not tappable: ' + r.hudStyle.bite);

// 2) Spare pad in the bag (no rod selected): the level strip is static info, not a control.
assert.equal(r.spare.hidden, false, 'spare pad shows its card');
assert.equal(r.spare.rig, false, 'only the rod opens the workbench');
assert.equal(r.spare.buttons, 0, 'spare pad strip has no drag buttons');
assert.equal(r.spare.range.live, false, 'spare pad strip is display-only');
assert.deepEqual(on(r.spare.range), ['松', '偏松', '适中'], 'spare soft pad strip lights its three levels: ' + on(r.spare.range).join('/'));
assert.deepEqual(cur(r.spare.range), [], 'spare strip has no current marker');

// 3) Base pad card in the workbench: five buttons, only 偏松/适中/偏紧 enabled, current 适中.
const b0 = r.base0;
assert.ok(r.compact && r.refolded, 'rod starts with six slots and folds on tapping the current slot');
assert.ok(r.noteHidden && r.noteShown, 'component name reveals the hidden usage note');
assert.ok(r.oneTap,'tapping a spare installs it immediately on the selected rod');
assert.ok(r.swapped,'the previous part returns to the bag exactly once');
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

// 8) 姜太公之杆 (bamboo) has no reel or friction pad: both HUD controls hide and the drag action is ignored.
assert.deepEqual(r.handWait, { dragHidden: false, wheelHidden: false }, 'hand rod shows reel + pad while waiting');
assert.equal(r.bamboo.dragHidden, true, 'bamboo hides the friction-pad button');
assert.equal(r.bamboo.wheelHidden, true, 'bamboo hides the reel wheel');
assert.equal(r.bamboo.rod, 'bamboo', 'hud records the bamboo rod');
assert.equal(r.bamboo.dragAfter, r.bamboo.dragBefore, 'drag action is ignored on bamboo');

console.log('drag.test.cjs: no HUD drag pill; pad-card level strip covers 松/偏松/适中/偏紧/紧 per pad, switches, saves and ticks ok; bamboo hides reel/pad UI');

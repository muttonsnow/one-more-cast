'use strict';
// Headless check for 姜太公之杆 (default bamboo rod) vs 手竿: bag pieces, popups (bamboo card without
// slots vs hand-rod workbench with switch strip), switching + persistence, and lake HUD / drawing.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'rod', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;

// 1) fresh profile: bamboo rod is the default and the only held rod in the bag
assert.equal(r.initial.rod, 'bamboo', 'default rod should be 姜太公之杆');
assert.equal(r.initial.bambooHeld, true, 'bamboo piece is marked held');
assert.equal(r.initial.handHeld, false, 'hand rod piece is not held');
assert.ok(r.initial.bambooAria.includes('姜太公之杆') && r.initial.bambooAria.includes('当前使用'), r.initial.bambooAria);
assert.ok(r.initial.bambooArt.includes('stored-rod') && r.initial.bambooArt.includes('#3f9151'), 'bamboo piece draws a green bamboo stalk');
for (const svg of [r.initial.bambooArt, r.bambooPop.fig]) {
  assert.doesNotMatch(svg, /<ellipse|#ff5a2a/, 'no float on a bamboo pole');
  assert.match(svg, /class="bamboo-hook"/, 'a single hook hangs from the tip');
}
assert.ok(r.initial.handArt.includes('#e79d3c'), 'hand rod keeps its golden rod drawing');
assert.notEqual(r.initial.bambooArt, r.initial.handArt);

// 2) bamboo popup: bamboo tag, bamboo illustration, average-12-minutes/probabilistic description, no workbench slots, disabled current button
assert.equal(r.bambooPop.hidden, false);
assert.equal(r.bambooPop.rig, false, 'bamboo popup is not a workbench');
assert.equal(r.bambooPop.title, '姜太公之杆');
assert.equal(r.bambooPop.tag, '竹竿');
assert.equal(r.bambooPop.slots, 0, 'bamboo has no part slots');
assert.ok(r.bambooPop.text.includes('不能装配件') && r.bambooPop.text.includes('没有线轮'), r.bambooPop.text);
assert.ok(r.bambooPop.text.includes('12 分钟') && r.bambooPop.text.includes('一口') && r.bambooPop.text.includes('愿者上钩'), r.bambooPop.text);
assert.ok(r.bambooPop.text.includes('不是到点必咬'), 'bamboo card should say the bite is probabilistic, not guaranteed at 12 minutes: ' + r.bambooPop.text);
assert.ok(r.bambooPop.text.includes('直接钓到') && r.bambooPop.text.includes('不用遛鱼'), r.bambooPop.text);
assert.ok(r.bambooPop.fig.includes('#1d4f34') && r.bambooPop.fig.includes('#a6d874'), 'popup shows the bamboo drawing');
assert.equal(r.bambooPop.btn, null, 'current bamboo has no switch button');
assert.ok(r.bambooPop.onText.includes('当前使用'), r.bambooPop.onText);

// 3) hand rod popup: four-slot workbench + switch strip offering 换上手竿
assert.equal(r.handPop.rig, true, 'hand rod opens the workbench');
assert.equal(r.handPop.slots, 4, 'hand rod has four slots');
assert.ok(r.handPop.rodSwitch.includes('当前拿着姜太公之杆'), r.handPop.rodSwitch);
assert.equal(r.handPop.switchV, 'hand');
assert.ok(r.handPop.art.includes('rigArt') && r.handPop.art.includes('<svg'), 'workbench rod art is drawn');

// 4) switching to hand: persisted at once, bag redraws held marks, workbench shows 当前使用手竿
assert.equal(r.toHand.rod, 'hand');
assert.equal(r.toHand.saved, 'hand', 'rod choice is saved immediately');
assert.equal(r.toHand.toastHidden, false);
assert.ok(r.toHand.toast.includes('手竿'), r.toHand.toast);
assert.equal(r.toHand.handHeld, true);
assert.equal(r.toHand.bambooHeld, false);
assert.ok(r.toHand.bambooAria.includes('姜太公之杆') && !r.toHand.bambooAria.includes('当前使用'), r.toHand.bambooAria);
assert.equal(r.handPopOn.hasBtn, false, 'no switch button once hand rod is active');
assert.equal(r.handPopOn.on, true);
assert.ok(r.handPopOn.rodSwitch.includes('当前使用手竿'), r.handPopOn.rodSwitch);

// 5) bamboo popup while hand rod is active offers 设为默认; switching back persists
assert.deepEqual(r.bambooPopOff.btn, { v: 'bamboo', disabled: false });
assert.equal(r.bambooPopOff.on, false);
assert.equal(r.toBamboo.rod, 'bamboo');
assert.equal(r.toBamboo.saved, 'bamboo');
assert.ok(r.toBamboo.toast.includes('姜太公之杆'), r.toBamboo.toast);
assert.equal(r.toBamboo.bambooHeld, true);
assert.equal(r.toBamboo.handHeld, false);

// 6) lake HUD: bamboo hides reel wheel + pad button and shows the 愿者上钩 hint; hand shows both
assert.equal(r.lakeBamboo.rod, 'bamboo');
assert.equal(r.lakeBamboo.wheelHidden, true);
assert.equal(r.lakeBamboo.dragHidden, true);
assert.equal(r.lakeHand.rod, 'hand');
assert.equal(r.lakeHand.wheelHidden, false);
assert.equal(r.lakeHand.dragHidden, false);
assert.notEqual(r.lakeBamboo.shot, r.lakeHand.shot, 'bamboo and hand rod paint different lake scenes');
assert.equal(r.hintBamboo.hidden, false);
assert.ok(r.hintBamboo.text.includes('姜太公之杆愿者上钩'), r.hintBamboo.text);
assert.equal(r.hintHand.hidden, true, 'balanced base hand rig shows no hint: ' + r.hintHand.text);

console.log('rod.test.cjs: 姜太公之杆 is the default held bamboo rod, has no slots/reel/pad UI, switches with 手竿 and persists, lake scenes differ ok');

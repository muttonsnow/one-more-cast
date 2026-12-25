'use strict';
// Headless check for the reworked bite flow (new build only):
// observe the float → swipe up to lift the rod (hook animation) → only a real bite enters the
// tap-based QTE; an empty lift just raises the rod and returns to ready; tapping outside the
// green zone is a miss, tapping near the centre of the zone deals more opening damage; a big
// fish (≥5 kg) needs two in-zone taps.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'qte', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;

// 1) empty lift: swiping up while waiting raises the rod with animation, no QTE, then back to ready
assert.equal(r.emptyLift.phase, 'hook', 'swiping up should start the rod-lift animation');
assert.equal(r.emptyLift.hookFish, false, 'lifting during the wait is an empty strike');
assert.equal(r.emptyLift.qteHidden, true, 'no QTE during the lift animation');
assert.equal(r.emptyEnd.phase, 'ready', 'empty lift returns to ready after the animation');
assert.equal(r.emptyEnd.page, '');
assert.ok(r.emptyEnd.toast.includes('空竿'), 'empty lift should say 空竿: ' + r.emptyEnd.toast);
assert.equal(r.emptyEnd.toastHidden, false);
assert.equal(r.emptyEnd.qteHidden, true, 'empty lift never opens the QTE');

// 2) real bite: float fully submerged → swipe up → hook animation → QTE appears
assert.equal(r.hookLift.phase, 'hook');
assert.equal(r.hookLift.hookFish, true, 'lifting when the float is fully submerged hooks a fish');
assert.equal(r.hookLift.qteHidden, true, 'QTE waits for the lift animation');
assert.equal(r.info.phase, 'bite', 'a real bite enters the QTE after the lift animation');
assert.equal(r.info.hasArrow, false, '#qArrow should be removed from the QTE UI');
assert.equal(r.info.qteHidden, false, 'QTE should be visible during bite');
assert.equal(r.info.caption, '滑块经过绿区时点击屏幕提竿');
assert.ok(r.info.aria.includes('点击屏幕'), 'QTE aria-label should describe tapping the screen: ' + r.info.aria);

// 3) tapping outside the green zone is a miss with feedback, phase unchanged
assert.equal(r.off.hits, 0);
assert.equal(r.off.miss, 1);
assert.equal(r.off.phase, 'bite');
assert.equal(r.off.caption, '没点在绿区，等滑块再过绿区再点');
assert.equal(r.off.state, 'miss');

// 4) tapping near the edge still hooks the fish, but with less opening damage than a centre tap
assert.equal(r.weak.ok, true);
assert.ok(r.weak.edge >= .79, 'weak tap should be near the zone edge: ' + r.weak.edge);
assert.equal(r.weak.phase, 'fight', 'an in-zone tap hooks the fish');
assert.ok(r.weak.stamina > 0 && r.weak.stamina < 100, 'opening stamina damage applied: ' + r.weak.stamina);
assert.ok(r.weak.kick > 0, 'tap records rod flick power');
assert.ok(r.weak.notice.includes('提竿') && !/\d/.test(r.weak.notice) && !r.weak.notice.includes('体力'), 'strike notice should be a qualitative cue: ' + r.weak.notice);

assert.equal(r.strong.ok, true);
assert.equal(r.strong.phase, 'fight');
assert.ok(r.strong.stamina < r.weak.stamina, 'centre tap should deal more opening damage than an edge tap');
assert.ok(r.strong.kick > r.weak.kick, 'centre tap should flick the rod harder');
assert.ok(r.strong.notice.includes('完美提竿') && !/\d/.test(r.strong.notice) && !r.strong.notice.includes('暴击'), r.strong.notice);
assert.equal(r.qteHiddenAfter, true);

// 5) big fish (≥5 kg): one in-zone tap only lands the first hit; a second tap hooks it
assert.equal(r.big.info.need, 2, 'a 8 kg fish should need two strikes');
assert.equal(r.big.info.pips, 2, 'big fish QTE should show two strike pips');
assert.equal(r.big.first.ok, true);
assert.equal(r.big.first.phase, 'bite', 'one strike must not hook a big fish yet');
assert.equal(r.big.first.hits, 1);
assert.ok(r.big.first.damage > 0, 'first strike should deal damage: ' + r.big.first.damage);
assert.equal(r.big.first.lit, 1, 'first pip should light after the first strike');
assert.ok(r.big.first.caption.includes('再点一下'), 'feedback after first strike: ' + r.big.first.caption);
assert.equal(r.big.second.ok, true);
assert.equal(r.big.second.phase, 'fight', 'second in-zone strike hooks the big fish');
assert.equal(r.big.second.hits, 2);
assert.equal(r.big.second.stamina, 100 - r.big.second.damage, 'opening stamina should subtract both strikes');
assert.ok(r.big.second.notice.includes('补竿') && !/\d/.test(r.big.second.notice) && !r.big.second.notice.includes('暴击'), r.big.second.notice);
assert.equal(r.qteHidden, true);

console.log('qte.test.cjs: empty lift raises rod and returns to ready; submerged lift enters tap QTE; off-zone tap is a miss; centre tap deals ' + (100 - r.strong.stamina) + ' vs edge ' + (100 - r.weak.stamina) + ' opening damage; 8 kg fish needs 2 taps (' + r.big.second.damage + ' total damage)');

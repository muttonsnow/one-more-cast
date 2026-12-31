'use strict';
// Headless check for the ring QTE → two-handed power lift → fight/land flow (new build only):
// tapping the lake while waiting just reels in; tapping when the float is fully submerged goes
// straight into the ring QTE (no pre-QTE float-lift). Final in-zone tap plays the two-handed lift
// animation (hook, ring hidden) before hand rods enter the reel fight and bamboo lands the fish.
// Zone count follows weight (small 1 / medium 2 / large 3); a hand-rod big fish needs two taps.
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

// 1) waiting: tapping the lake only reels in — no lift, no QTE
assert.equal(r.waitTap.phase, 'ready', 'tapping while waiting should reel the line in');
assert.equal(r.waitTap.hookFish, false, 'tapping during the wait is not a strike');
assert.equal(r.waitTap.qteHidden, true, 'no QTE while waiting');

// 2) real bite: float fully submerged → finger down → ring QTE appears on press (not on release), float stays down
assert.equal(r.pressLift.phase, 'bite', 'pressing the lake at submerged enters QTE on the press instant');
assert.equal(r.pressLift.hookFish, true, 'pressing when the float is fully submerged hooks a fish');
assert.equal(r.pressLift.qteHidden, false, 'QTE ring is visible on the press instant, before the finger lifts');
assert.equal(r.hookLift.phase, 'bite', 'tapping at submerged enters QTE immediately without a pre-QTE lift');
assert.equal(r.hookLift.hookFish, true, 'tapping when the float is fully submerged hooks a fish');
assert.equal(r.hookLift.qteHidden, false, 'QTE ring is visible right after lifting at submerged');
assert.equal(r.hookLift.sameDip, true, 'float dip does not jump/pop up between submerged and QTE');
assert.equal(r.hookLift.hasLiftPoint, true, 'water contact point is recorded for seamless handoff');
// holding the finger down after the press keeps the QTE alive and does not fire a second tap on release
assert.equal(r.heldLift.phase, 'bite', 'holding the finger keeps the QTE running');
assert.equal(r.heldLift.miss, 0, 'holding the finger does not count as an off-zone miss');
assert.equal(r.heldLift.qteHidden, false, 'QTE stays visible while the finger is held');
assert.equal(r.hookLift.missAfterUp, 0, 'releasing the finger does not fire a second tap');
assert.equal(r.info.phase, 'bite', 'still in QTE while pointer is running');
assert.equal(r.info.hasArrow, false, '#qArrow should be removed from the QTE UI');
assert.equal(r.info.qteHidden, false, 'QTE should be visible during bite');
assert.ok(r.info.aria.includes('点击屏幕') && r.info.aria.includes('绿区'), 'QTE aria-label should describe the ring tap: ' + r.info.aria);
assert.equal(r.info.ring, true, 'ring QTE should render its ring svg');
assert.equal(r.info.needle, true, 'ring QTE should render the golden needle');
assert.equal(r.info.count, 2, 'a 3 kg fish should have two green zones');
assert.equal(r.info.zones, 2);
assert.equal(r.info.els, 2, 'two green arcs should be drawn on the ring');

// 3) tapping outside the green zone is a miss with feedback, phase unchanged
assert.equal(r.off.hits, 0);
assert.equal(r.off.miss, 1);
assert.equal(r.off.phase, 'bite');
assert.equal(r.off.state, 'miss');

// 4) tapping near the edge still hooks the fish, but with less opening damage than a centre tap
assert.equal(r.weak.ok, true, 'needle inside the zone should highlight as in-zone');
assert.equal(r.weak.state, 'in');
assert.ok(r.weak.edge >= .79 && r.weak.edge <= .9, 'weak tap should be near the zone edge: ' + r.weak.edge);
assert.equal(r.weak.liftPhase, 'hook', 'an in-zone QTE hit plays the power-lift animation on the press instant');
assert.equal(r.weak.liftQteHidden, true, 'QTE ring closes as soon as the power lift starts');
assert.equal(r.weak.phase, 'fight', 'power lift completes into the reel fight');
assert.ok(r.weak.stamina > 0 && r.weak.stamina < 100, 'opening stamina damage applied: ' + r.weak.stamina);
assert.ok(r.weak.kick > 0, 'tap records rod flick power');
assert.ok(!r.weak.notice, 'successful strikes use sound and water feedback, no text notice: ' + r.weak.notice);

assert.equal(r.strong.ok, true);
assert.equal(r.strong.state, 'in');
assert.equal(r.strong.liftPhase, 'hook');
assert.equal(r.strong.phase, 'fight');
assert.ok(r.strong.stamina < r.weak.stamina, 'centre tap should deal more opening damage than an edge tap');
assert.ok(r.strong.kick > r.weak.kick, 'centre tap should flick the rod harder');
assert.ok(!r.strong.notice, 'no text notice on a centre strike either: ' + r.strong.notice);
assert.equal(r.qteHiddenAfter, true);

// 5) big fish (≥5 kg): one in-zone tap only lands the first hit; a second tap hooks it
assert.equal(r.big.info.need, 2, 'an 8 kg fish should need two strikes on the hand rod');
assert.equal(r.big.info.count, 3, 'an 8 kg fish should have three green zones');
assert.equal(r.big.info.zones, 3);
assert.equal(r.big.info.els, 3);
assert.equal(r.big.info.pips, 2, 'big fish QTE should show two strike pips');
assert.equal(r.big.first.phase, 'bite', 'one strike must not hook a big fish yet');
assert.equal(r.big.first.hits, 1);
assert.ok(r.big.first.damage > 0, 'first strike should deal damage: ' + r.big.first.damage);
assert.equal(r.big.first.lit, 1, 'first pip should light after the first strike');
assert.equal(r.big.first.zones, 3, 'three green zones stay after the first hit');
assert.equal(r.big.second.liftPhase, 'hook', 'second QTE hit also runs the power lift before the fight');
assert.equal(r.big.second.phase, 'fight', 'second in-zone strike hooks the big fish after the power lift');
assert.equal(r.big.second.wheelShown, true, 'reel wheel转盘 appears once fight begins');
assert.equal(r.big.second.hits, 2);
assert.equal(r.big.second.stamina, 100 - r.big.second.damage, 'opening stamina should subtract both strikes');
assert.ok(!r.big.second.notice, 'no text notice after the second strike: ' + r.big.second.notice);
assert.equal(r.qteHidden, true);

// 6) green zone count depends only on weight: small (<1 kg) 1, medium (1–5 kg) 2, large (≥5 kg) 3
assert.equal(r.small.count, 1, 'a 0.5 kg fish has one green zone');
assert.equal(r.small.zones, 1);
assert.equal(r.small.els, 1);
assert.equal(r.mid.count, 2, 'a 3 kg fish has two green zones');
assert.equal(r.mid.zones, 2);
assert.equal(r.mid.els, 2);
assert.equal(r.large.count, 3, 'an 8 kg fish has three green zones');
assert.equal(r.large.zones, 3);
assert.equal(r.large.els, 3);
assert.ok(r.small.half > r.mid.half && r.mid.half > r.large.half, 'each zone narrows as more zones share the ring: ' + [r.small.half, r.mid.half, r.large.half].map(v => v.toFixed(4)).join(' > '));
assert.equal(r.small.need, 1);
assert.equal(r.mid.need, 1);
assert.equal(r.large.need, 2);

// 7) only the hand rod has reel + friction-pad UI; 姜太公之杆 hides both everywhere
assert.equal(r.bambooWait.rod, 'bamboo');
assert.equal(r.bambooWait.wheelHidden, true, 'bamboo has no reel wheel');
assert.equal(r.bambooWait.dragHidden, true, 'bamboo has no friction-pad button');
assert.equal(r.bambooWait.hudHidden, false, 'HUD itself stays visible on bamboo');
assert.equal(r.handWait.rod, 'hand');
assert.equal(r.handWait.wheelHidden, false, 'hand rod shows the reel wheel');
assert.equal(r.handWait.dragHidden, false, 'hand rod shows the friction-pad button');

// 8) 姜太公之杆 (bamboo): miss counts, first in-zone tap lands the fish directly (no fight/reel)
assert.equal(r.bamboo.q.need, 1, 'bamboo needs a single strike even for a big fish');
assert.equal(r.bamboo.q.count, 3, 'bamboo still uses three zones for an 8 kg fish');
assert.equal(r.bamboo.q.zones, 3);
assert.equal(r.bamboo.q.els, 3);
assert.equal(r.bamboo.seek, 'seek', 'off-zone needle should not highlight');
assert.equal(r.bamboo.miss.phase, 'bite', 'off-zone tap on bamboo does not land the fish');
assert.equal(r.bamboo.miss.miss, 1);
assert.equal(r.bamboo.miss.state, 'miss');
assert.equal(r.bamboo.in, 'in');
assert.equal(r.bamboo.end.liftPhase, 'hook', 'bamboo in-zone tap also plays the two-handed lift animation');
assert.equal(r.bamboo.end.liftQteHidden, true, 'bamboo QTE ring hides during the lift animation');
assert.equal(r.bamboo.end.phase, 'landed', 'bamboo lands the fish after the lift animation (no fight)');
assert.equal(r.bamboo.end.qGone, true, 'QTE closes on landing');
assert.equal(r.bamboo.end.landedHidden, false, 'landed panel is shown');
assert.equal(r.bamboo.end.hudHidden, true, 'lake HUD hides while holding the fish');
assert.equal(r.bamboo.end.wheelHidden, true, 'no reel wheel on bamboo landing');
assert.equal(r.bamboo.end.dragHidden, true, 'no friction-pad button on bamboo landing');
assert.ok(r.bamboo.end.landedText.includes(r.bamboo.end.landedName), 'landed panel names the fish: ' + r.bamboo.end.landedText);
assert.equal(r.phase, 'landed');
assert.equal(r.qteHidden, true);

console.log('qte.test.cjs: lake tap reels in during wait, lifts at submerged; ring QTE zones 1/2/3 by weight; off-zone miss feedback ok; centre tap deals ' + (100 - r.strong.stamina) + ' vs edge ' + (100 - r.weak.stamina) + ' opening damage; 8 kg hand-rod fish needs 2 taps (' + r.big.second.damage + ' total); bamboo hides reel/pad UI and lands directly on one hit');

'use strict';
// Headless check for the swipe-based bite QTE (new build only): no up/down arrow,
// tapping or a tiny nudge does not hook the fish, a swipe that misses the green
// zone gives feedback, and a longer/faster in-zone upward swipe sets the hook with
// more opening stamina damage than a weak swipe.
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

assert.equal(r.info.hasArrow, false, '#qArrow should be removed from the QTE UI');
assert.equal(r.info.qteHidden, false, 'QTE should be visible during bite');
assert.equal(r.info.caption, '滑块经过绿区时向上滑动提竿');
assert.ok(r.info.aria.includes('向上滑动'), 'QTE aria-label should describe swiping up: ' + r.info.aria);

assert.equal(r.tap.hits, 0);
assert.equal(r.tap.miss, 0, 'a plain tap should not count as a swipe attempt');
assert.equal(r.tap.phase, 'bite');
assert.equal(r.tap.caption, '向上滑得更远更快些');

assert.equal(r.off.hits, 0);
assert.equal(r.off.miss, 1);
assert.equal(r.off.phase, 'bite');
assert.equal(r.off.caption, '滑块没经过绿区，再滑一次');
assert.equal(r.off.state, 'miss');

assert.equal(r.weak.ok, true);
assert.equal(r.weak.phase, 'fight', 'weak in-zone swipe should still hook the fish');
assert.ok(r.weak.live.caption.startsWith('继续上滑'), 'live caption during swipe: ' + r.weak.live.caption);
assert.ok(r.weak.live.power.includes('scaleX('), 'power bar should update during swipe: ' + r.weak.live.power);
assert.ok(r.weak.notice.includes('提竿') && r.weak.notice.endsWith('！') && !/\d/.test(r.weak.notice) && !r.weak.notice.includes('体力'), 'strike notice should be a qualitative cue: ' + r.weak.notice);

assert.equal(r.strong.ok, true);
assert.equal(r.strong.phase, 'fight');
assert.ok(r.strong.stamina < r.weak.stamina, 'longer/faster swipe should deal more opening damage');
assert.ok(r.strong.notice.includes('完美提竿') && !/\d/.test(r.strong.notice) && !r.strong.notice.includes('暴击'), r.strong.notice);
assert.equal(r.qteHidden, true);

// Big fish (≥5 kg): one in-zone swipe only lands the first hit; a second swipe hooks it.
assert.equal(r.big.info.need, 2, 'a 8 kg fish should need two strikes');
assert.equal(r.big.info.pips, 2, 'big fish QTE should show two strike pips');
assert.equal(r.big.first.ok, true);
assert.equal(r.big.first.phase, 'bite', 'one strike must not hook a big fish yet');
assert.equal(r.big.first.hits, 1);
assert.ok(r.big.first.damage > 0, 'first strike should deal damage: ' + r.big.first.damage);
assert.equal(r.big.first.lit, 1, 'first pip should light after the first strike');
assert.ok(r.big.first.caption.includes('补一竿'), 'feedback after first strike: ' + r.big.first.caption);
assert.equal(r.big.second.ok, true);
assert.equal(r.big.second.phase, 'fight', 'second in-zone strike hooks the big fish');
assert.equal(r.big.second.hits, 2);
assert.equal(r.big.second.stamina, 100 - r.big.second.damage, 'opening stamina should subtract both strikes');
assert.ok(r.big.second.notice.includes('补竿') && !/\d/.test(r.big.second.notice) && !r.big.second.notice.includes('暴击'), r.big.second.notice);
assert.equal(r.qteHidden, true);

console.log('qte.test.cjs: swipe up sets the hook, taps are ignored, off-zone gives feedback, strong swipe deals ' + (100 - r.strong.stamina) + ' vs weak ' + (100 - r.weak.stamina) + ' opening damage; 8 kg fish needs 2 strikes (' + r.big.second.damage + ' total damage)');

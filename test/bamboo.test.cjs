'use strict';
// Headless check for 姜太公之杆 (bamboo rod) quiet-wait and single real-bite flow:
// 1) no fake bites before the sampled biteAt (rod/line stays still, phase stays casting/waiting);
// 2) when biteAt arrives, a real bite enters approach (willBite=true) and submerged with the fixed window;
// 3) not lifting the rod on time lets the fish leave and resamples a fresh biteAt (never chains bites);
// 4) failing/expiring the QTE likewise returns to a fresh quiet wait.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'bamboo',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;

// 1) 12 分钟采样到 499s 这一竿，前 300 秒只处于 casting/waiting，没有任何假口动作（maxDip = 0）
assert.deepEqual(r.quiet.phases, ['casting', 'waiting'], 'no approach/fake-bite phase before biteAt: ' + r.quiet.phases);
assert.equal(r.quiet.maxDip, 0, 'line/float dip stays zero during quiet bamboo wait');
assert.equal(r.quiet.phase, 'waiting');
assert.equal(r.quiet.willBite, false);
assert.ok(r.quiet.firstBiteAt > 480 && r.quiet.firstBiteAt < 520, 'first biteAt sampled around 499s: ' + r.quiet.firstBiteAt);

// 2) 到点进入唯一真口：approach(willBite=true) -> submerged 固定 2.4 秒窗口
assert.equal(r.reachedApproach, true, 'reaches approach once biteAt arrives');
assert.equal(r.approachPhase, 'approach');
assert.equal(r.realBite, true);
assert.equal(r.sub.phase, 'submerged');
assert.ok(Math.abs(r.sub.limit - 2.4) < 1e-6, 'bamboo submerged window is 2.4s, got ' + r.sub.limit);

// 3) 不提竿超时：鱼跑掉，回到 waiting 并重新采样 biteAt（roll=.25 -> 约 998.13s），60 秒内绝不连环咬钩
assert.equal(r.afterMiss.returned, true, 'timeout without lifting returns to waiting');
assert.equal(r.afterMiss.phase, 'waiting');
assert.ok(Math.abs(r.afterMiss.biteAt - 998.13) < .1, 'next biteAt resampled from scratch: ' + r.afterMiss.biteAt);
assert.ok(r.afterMiss.toast.includes('鱼跑了'), 'miss toast tells the fish escaped: ' + r.afterMiss.toast);
assert.equal(r.after60s.phase, 'waiting', 'still quietly waiting 60s after missing the bite');
assert.ok(r.after60s.biteWait >= 59 && r.after60s.biteWait < 62, 'biteWait accumulates from zero: ' + r.after60s.biteWait);
assert.equal(r.after60s.willBite, false);

// 4) 提竿进 QTE 后超时不点：也回到安静的重新等鱼状态
assert.equal(r.afterQteMiss.reached, true, 'liftRod from submerged reaches QTE');
assert.equal(r.afterQteMiss.returned, true, 'QTE timeout returns to waiting');
assert.equal(r.afterQteMiss.phase, 'waiting');
assert.equal(r.afterQteMiss.biteWait, 0, 'QTE timeout resets biteWait');
assert.ok(Math.abs(r.afterQteMiss.biteAt - 998.13) < .1, 'QTE timeout also resamples biteAt');

// 5) 鱼篮上方的数量角标不再显示（DOM 隐藏且无内容），无障碍 aria-label 仍报数量
assert.equal(r.basketBadge.text, '', 'basket badge text is empty');
assert.equal(r.basketBadge.hidden, true, 'basket badge element stays hidden');
assert.equal(r.basketBadge.display, 'none', 'basket badge computed display is none');
assert.equal(r.basketBadge.aria, '鱼篮，2 条鱼', 'basket button aria-label still announces fish count');

console.log('bamboo.test.cjs: no fake bites before biteAt; real bite gets a 2.4s window; missed submerged/QTE bite releases the fish and waits for a freshly sampled biteAt ok');

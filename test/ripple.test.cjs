'use strict';
// 统一湖面透视的浏览器回归：水面上的水纹圈、下潜漩涡都走同一套 "y = 地平线 + 纵深 × 缩放" 投影。
// 圈往远处跑时必须跟着缩：半径 ∝ 纵深、竖向多压扁一层（∝ 纵深²）、线宽 ∝ 纵深；下潜不再把圈撑大。
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'ripple', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;
assert.deepEqual(r.quietRings, [0,0,0,0], 'no idle, aiming or false-bite ripple rings');
// 走漂后提竿和最后收鱼均只抬线，不移动水纹；取 Canvas 实际绘制中心。
for (const [x, y] of r.hookCenters) {
 assert.ok(Math.abs(x - .57 * 390) < .01 && Math.abs(y - (.52 * 844 + 1)) < .01, 'hook wake stays at strike point');
}
for (const [x, y] of r.liftCenters) {
 assert.ok(Math.abs(x - r.liftCenters[0][0]) < .01 && Math.abs(y - r.liftCenters[0][1]) < .01, 'landing wake stays on the lake');
}
const q = 1 / 1.72; // 最远处的纵深缩放（distance 18 → far=1）
const close = (a, b, eps = 0.03) => Math.abs(a - b) <= eps;
const ratio = (a, b) => a / b;

// 1) 水纹圈：近处 vs 远处（同一张力、同一下潜 0，只改线长/纵深）。
assert.ok(r.near.nRing >= 3 && r.far.nRing >= 3, `rings must be drawn at both depths: ${r.near.nRing} / ${r.far.nRing}`);
assert.ok(r.near.ringRx > 30, 'near rings should be a visible size: ' + r.near.ringRx);
assert.ok(close(ratio(r.far.ringRx, r.near.ringRx), q), 'ring radius must scale with depth: far/near = ' + ratio(r.far.ringRx, r.near.ringRx).toFixed(3) + ', expected ' + q.toFixed(3));
assert.ok(close(ratio(r.far.ringRy, r.near.ringRy), q * q, 0.03), 'ring height must flatten one extra depth step (∝ depth²): far/near = ' + ratio(r.far.ringRy, r.near.ringRy).toFixed(3) + ', expected ' + (q * q).toFixed(3));
assert.ok(close(ratio(r.far.ringLw, r.near.ringLw), q), 'ring stroke must thin with depth: far/near = ' + ratio(r.far.ringLw, r.near.ringLw).toFixed(3));
assert.ok(r.mid.ringRx < r.near.ringRx && r.mid.ringRx > r.far.ringRx, 'mid-depth ring sits between near and far: ' + r.mid.ringRx);
assert.ok(r.mid.ringLw < r.near.ringLw && r.mid.ringLw > r.far.ringLw, 'mid-depth stroke sits between near and far');

// 2) 下潜漩涡：下潜只让漩涡向里收一点（不再 +40% 撑大），往远处跑时按纵深正常缩小。
assert.equal(r.nearDiveTip.nSwirl, 1, 'a faint dive draws one swirl shadow');
assert.equal(r.nearDive.nSwirl, 1, 'a full dive draws one swirl shadow');
assert.equal(r.farDive.nSwirl, 1, 'a far dive still draws the swirl');
assert.ok(r.nearDive.swirlRx < r.nearDiveTip.swirlRx * 0.9, 'diving must tighten the swirl, not inflate it: ' + r.nearDive.swirlRx + ' vs ' + r.nearDiveTip.swirlRx);
assert.ok(close(ratio(r.farDive.swirlRx, r.nearDive.swirlRx), q), 'dive swirl radius must scale with depth: far/near = ' + ratio(r.farDive.swirlRx, r.nearDive.swirlRx).toFixed(3));
assert.ok(close(ratio(r.farDive.swirlRy, r.nearDive.swirlRy), q * q, 0.04), 'dive swirl height flattens one extra step: far/near = ' + ratio(r.farDive.swirlRy, r.nearDive.swirlRy).toFixed(3));
assert.ok(r.farDive.swirlRx < r.nearDiveTip.swirlRx * 0.55, 'far dive swirl must be clearly smaller than a near one, not the same size: ' + r.farDive.swirlRx + ' vs ' + r.nearDiveTip.swirlRx);

// 3) 旧 bug 的守卫：若下潜还按 +40% 撑大半径，far/near 会是 (1.06×.58)/.64 ≈ .96，这里必须明显小于 0.55。
assert.ok(ratio(r.farDive.swirlRx, r.nearDiveTip.swirlRx) < 0.55, 'diving at range must read as receding: ' + ratio(r.farDive.swirlRx, r.nearDiveTip.swirlRx).toFixed(3));

// 4) 下潜时外圈水纹比同深度的平静水面略收（1 - .14·dive = .86），不会比平静时还大。
assert.ok(r.nearDive.ringRx < r.near.ringRx && r.farDive.ringRx < r.far.ringRx, 'diving rings stay tighter than calm rings at the same depth');
assert.ok(close(ratio(r.nearDive.ringRx, r.near.ringRx), 0.86, 0.03), 'dive tightens calm rings by ~14%: ' + ratio(r.nearDive.ringRx, r.near.ringRx).toFixed(3));

// 5) 方案三：下潜读作"往下沉、向内收"——漩涡内圈从外沿向中心收（像拔塞子），不是往外荡开。
assert.equal(r.swirl0.inner.length, 3, 'three whirl rings at dive time 0: ' + JSON.stringify(r.swirl0.inner));
assert.equal(r.swirl1.inner.length, 3, 'three whirl rings a moment later: ' + JSON.stringify(r.swirl1.inner));
const maxI = a => Math.max(...a);
assert.ok(maxI(r.swirl1.inner) < maxI(r.swirl0.inner) * 0.95, 'whirl rings must contract inward over time: ' + maxI(r.swirl0.inner) + ' -> ' + maxI(r.swirl1.inner));
const desc = a => [...a].sort((x, y) => y - x);
const w0 = desc(r.swirl0.inner), w1 = desc(r.swirl1.inner);
for (let i = 0; i < 3; i++) assert.ok(w1[i] < w0[i] * 0.96, `ring ${i} must move toward the centre: ${w0[i]} -> ${w1[i]}`);

// 6) 猛冲尾迹：方向感交给拖在鱼儿身后的人字水痕——dir=+1 拖在左侧、dir=-1 拖在右侧；不猛冲不画。
assert.equal(r.calm.wakeN, 0, 'calm dive draws no trailing wake');
assert.ok(r.rushR.wakeN >= 2 && r.rushL.wakeN >= 2, 'a rushing fish leaves a V wake behind it: ' + r.rushR.wakeN + ' / ' + r.rushL.wakeN);
assert.ok(r.rushR.wakeDx < -40, 'rushing right drags the wake behind on the left: ' + r.rushR.wakeDx);
assert.ok(r.rushL.wakeDx > 40, 'rushing left drags the wake behind on the right: ' + r.rushL.wakeDx);
assert.ok(Math.abs(r.rushR.wakeDx + r.rushL.wakeDx) < 0.01, 'left/right wakes mirror each other');

console.log('ripple.test.cjs: all assertions passed');

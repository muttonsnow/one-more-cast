'use strict';
// Headless check for the rod-tip trend forecast, fish charge pre-swing and hidden-HUD linkage.
// 1) Motion.guideTrend is a pure function (vm loaded with utils + motion).
// 2) Browser scenario paints warn/rush/return fights and verifies directional/hot renders.
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src');
const sandbox = { console };
vm.createContext(sandbox);
for (const f of ['utils.js', 'motion.js']) vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8'), sandbox, { filename: f });
const Motion = vm.runInContext('Motion', sandbox);
const base = { stamina: 62, dir: 1, fx: .5, swim: 'pull', rushing: false, paceAge: 0, runLength: 1, runWarning: .8, age: 1, turnAt: 99, nextRun: 99 };
const g = o => Motion.guideTrend(Object.assign({}, base, o));
const t = o => { const r = g(o); return r && [r.kind, r.side, +r.urgency.toFixed(2)]; };

// Charge: normal warns the opposite side of the fish's facing; near an edge it flips first (same rule as advanceFish).
assert.deepEqual(t({ swim: 'warn', dir: 1, fx: .5, paceAge: .2 }), ['charge', -1, 0.25]);
assert.deepEqual(t({ swim: 'warn', dir: 1, fx: .8, paceAge: .2 }), ['charge', 1, 0.25]);
assert.deepEqual(t({ swim: 'warn', dir: -1, fx: .2, paceAge: .2 }), ['charge', -1, 0.25]);
assert.equal(g({ swim: 'warn', dir: -1, fx: .5 }).side, 1);

// Rush pulls the zone to one side; in its last .32 s the upcoming return will flip side to s.dir.
assert.deepEqual(t({ rushing: true, paceAge: .5 }), ['run', -1, 0.5]);
assert.deepEqual(t({ rushing: true, paceAge: .9 }), ['turn', 1, 0.69]);

// Return already has dir flipped, so the zone is heading to -dir.
assert.deepEqual(t({ swim: 'return', dir: -1 }), ['turn', 1, 0.75]);

// Pull: upcoming turn within .45 s previews its side; a closer run preempts the turn cue.
assert.deepEqual(t({ turnAt: 1.3, nextRun: 99 }), ['turn', 1, 0.33]);
assert.deepEqual(t({ turnAt: 1.3, nextRun: 1.2 }), ['drift', -1, 0]);
assert.deepEqual(t({ turnAt: 5 }), ['drift', -1, 0]);

// No forecast when tired, following a bigger fish, or finished.
assert.equal(g({ stamina: 0 }), null);
assert.equal(g({ follow: 1 }), null);
assert.equal(g({ finished: true }), null);
assert.equal(g({ swim: 'warn', stamina: 0 }), null);

// Browser: painted charge frames still differ by side (water/rod-tip pre-swing), rush frames
// differ by aim side, and hiding the HUD no longer adds any forecast arrow to the rod tip.
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'trend', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;
assert.equal(r.hasGuide, true, 'Motion.guideTrend should be available in the page');
assert.deepEqual(r.unit.chargeNormal, ['charge', -1, 0.25]);
assert.deepEqual(r.unit.chargeFlip, ['charge', 1, 0.25]);
assert.deepEqual(r.unit.run, ['run', -1, 0.5]);
assert.deepEqual(r.unit.runEnd, ['turn', 1, 0.69]);
assert.deepEqual(r.unit.back, ['turn', 1, 0.75]);
assert.equal(r.unit.tired, null);
assert.equal(r.chargeDiffers, true, 'charge frame should differ between left/right pre-swing');
assert.equal(r.rushDiffers, true, 'rush frame should differ between left/right aim');
assert.equal(r.hiddenSame, true, 'hiding the top HUD must not draw a forecast arrow at the rod tip');
assert.ok(r.rushLen > 100000 && r.backLen > 100000 && r.chargeLen > 100000, 'fight frames should paint');
// Rod line itself is the tension gauge: green when steady, yellow near the edges, red too tight or too slack.
assert.ok(r.tensionLine.green > 20, 'steady tension should paint a green rod line: ' + r.tensionLine.green);
assert.ok(r.tensionLine.red > 20, 'too-tight tension should paint a red rod line: ' + r.tensionLine.red);
assert.ok(r.tensionLine.slackRed > 20, 'too-slack tension should paint a red rod line: ' + r.tensionLine.slackRed);
assert.ok(r.tensionLine.yellow > 20, 'near-edge tension should paint a yellow rod line: ' + r.tensionLine.yellow);
assert.equal(r.tensionLine.differs, true, 'rod line should change colour with tension');
console.log('trend.test.cjs: guideTrend forecasts, charge pre-swing, rod-line tension colours and no rod-tip forecast arrow ok');

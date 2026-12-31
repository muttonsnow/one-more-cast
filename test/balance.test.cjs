'use strict';
// 平衡兜底单测（2026-12-30）：针对全组合审计里“人类操作不了”的三处放宽。
// 1) 大型鱼 QTE 绿区半宽下限 .045（螺纹钢钩等重惩罚钩不再出现 <70ms 的窗口）；
// 2) 遛鱼对带（左右控竿绿区）在旧公式上放大 1.35 倍、封顶 .55；鱼回头（return）阶段不再额外放宽；
// 3) 手竿提竿最低反应时间 0.7 秒：任何漂相、漂座与鱼重下读口窗口都不短于 0.7 秒。
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const src = path.join(__dirname, '..', 'src');
const ctx = { console, Date, localStorage: { getItem: () => null, setItem() {} } };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['utils', 'data', 'tackle', 'icons', 'motion', 'species', 'state', 'rules', 'fight']) {
  vm.runInContext(fs.readFileSync(path.join(src, f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
}
vm.runInContext('const has=State.has,current=State.current;', ctx);
vm.runInContext('DayNight.setHour(12)', ctx);
const { State } = vm.runInContext('({ State })', ctx);
const { createRules, createFight, species } = ctx;
const fishLoad = kg => Math.min(1, Math.max(0, Math.log1p(kg) / Math.log(19)));

const fx = {
  inPage: () => false, clearControls: () => {}, sync: () => {}, hideToast: () => {}, audio: () => {}, buzz: () => {}, toast: () => {},
  releaseLine: () => {}, phase: (p, l) => { State.S.phase = p; State.S.limit = l; }, showLanded: () => {}, qteHUD: () => {},
  battleHUD: () => {}, land: () => {}, landDirect: () => {}, handsOff: () => false, fishPool: () => [], makeFish: () => null, now: () => 0,
  showEscape: () => {}, offerTraits: () => {}, refreshBack: () => {}, showCue: () => {}, showClimate: () => {}, openPage: () => {},
  fight: () => fight,
};
const fight = createFight(fx);
const rules = createRules(fx);

function freshP() {
  const P = State.blank();
  P.total = 10; P.rod = 'hand'; P.handKey = 'rod';
  P.gear = { float: '', hook: '', spool: '', pad: '' };
  P.rigs = { rod: { fit: {}, gear: {}, drag: 2 } };
  State.P = P;
  State.E = { region: -1, perks: [], season: '夏', kind: 0, caught: 0 };
  State.targetFish = null;
  for (const k of Object.keys(State.S)) delete State.S[k];
  return P;
}
const whale = species.findIndex(s => s.name === '鲸鲨');
assert.ok(whale >= 0, 'species 鲸鲨 exists');

// --- 1. QTE 绿区半宽下限 -------------------------------------------------------------
{
  for (const [hook, label] of [[5, '螺纹钢钩'], [3, '深海倒牙'], [0, '普通钩']]) {
    freshP();
    State.P.rigs.rod.fit = { hook };
    Object.assign(State.S, { phase: 'submerged', hookFish: true, fish: { id: whale, kg: 180 }, age: 1, limit: 1, distance: 10, initial: 10, fx: .5, target: .2, tries: 0 });
    fight.beginBite();
    assert.equal(State.S.phase, 'bite', label + ' enters QTE');
    const q = State.S.q;
    assert.equal(q.count, 3, 'large fish has 3 zones');
    assert.ok(q.half >= .045 - 1e-9, label + ' large-fish QTE half >= .045, got ' + q.half);
    const ms = 2 * q.half / q.speed * 1000;
    assert.ok(ms >= 85, label + ' large-fish zone crossing >= 85ms, got ' + ms.toFixed(1));
  }
  // 绣花针（绿区 +15%）仍比下限宽：下限不会削掉好钩的优势。
  freshP();
  State.P.rigs.rod.fit = { hook: 2 };
  Object.assign(State.S, { phase: 'submerged', hookFish: true, fish: { id: whale, kg: 180 }, age: 1, limit: 1, distance: 10, initial: 10, fx: .5, target: .2, tries: 0 });
  fight.beginBite();
  assert.ok(State.S.q.half > .0455, '绣花针 keeps a wider zone than the floor: ' + State.S.q.half);
  // 好钩的优势在未触发下限的小鱼上同样保留（0.5 kg，1 段绿区）。
  const smallHalf = (hook) => {
    freshP();
    if (hook !== undefined) State.P.rigs.rod.fit = { hook };
    const id = species.findIndex(s => s.name === '鲫鱼') >= 0 ? species.findIndex(s => s.name === '鲫鱼') : 0;
    Object.assign(State.S, { phase: 'submerged', hookFish: true, fish: { id, kg: 0.5 }, age: 1, limit: 1, distance: 10, initial: 10, fx: .5, target: .2, tries: 0 });
    fight.beginBite();
    return State.S.q.half;
  };
  const plain = smallHalf(undefined), fancy = smallHalf(2);
  assert.ok(fancy > plain, 'small fish: 绣花针 (' + fancy + ') keeps a wider zone than plain hook (' + plain + ')');
}

// --- 2. 遛鱼对带（左右控竿绿区）整体放大 1.35 倍、封顶 .55 ----------------------------
{
  for (const kg of [0.5, 5, 68, 180]) {
    freshP();
    fight.setFish({ id: 2, kg }, 0);
    const S = State.S;
    const old = (.94 * (.416 - .20 * S.load - .028 * S.tier) - .012 * S.heavy) * S.pole.track;
    assert.ok(Math.abs(S.band - Math.min(.55, 1.35 * old)) < 1e-9, kg + 'kg fight band ' + S.band + ' != min(.55, 1.35*' + old + ')');
    assert.ok(S.band > old, kg + 'kg fight band should be wider than the old formula');
  }
}

// --- 2b. 回头阶段不再放宽对带（全程固定宽度，避免鱼回头时绿区突然变大） -----------------
{
  freshP();
  Object.assign(State.S, { swim: 'pull', aimCenter: .5, aim: .3, band: .12, heavy: 1 });
  assert.equal(fight.braced(), false, 'pull phase keeps its band');
  State.S.swim = 'return';
  assert.equal(fight.braced(), false, 'return phase no longer widens the band for heavy fish');
  State.S.aim = .5 - .12;
  assert.equal(fight.braced(), true, 'return accepts the exact band edge, same as pull');
  State.S.aim = .5 - .121;
  assert.equal(fight.braced(), false, 'just outside the band is rejected in return as well');
  State.S.heavy = 0; State.S.band = .3; State.S.aim = .5 - .25;
  assert.equal(fight.braced(), true, 'light fish return uses the plain band (.25 <= .3)');
  State.S.aim = .5 - .31;
  assert.equal(fight.braced(), false, 'plain band .3 rejects .31 offset in return');
}

// --- 3. 提竿最低反应时间 0.7 秒 -------------------------------------------------------
{
  const flip = (opts) => {
    const P = freshP();
    P.total = opts.total ?? 10;
    if (opts.float) P.gear.float = opts.float;
    if (opts.rod) P.rod = opts.rod;
    State.E.perks = opts.perks || [];
    const f = { id: whale, kg: opts.kg ?? 180 };
    Object.assign(State.S, { phase: 'approach', fish: f, biteKind: opts.kind || 'dun', age: 0, limit: 1 });
    rules.takeFloat();
    assert.equal(State.S.phase, 'submerged');
    return State.S.limit;
  };
  const load = fishLoad(180);
  assert.ok(Math.abs(load - 1) < 1e-9, '180 kg is full load');
  // 四种漂相 × 各种漂座 × 满负荷大鱼：读口窗口一律不短于 0.7 秒。
  for (const kind of ['dun', 'hei', 'song', 'xie']) {
    for (const float of [undefined, 'floatA', 'floatB', 'floatC', 'floatD', 'floatE']) {
      const w = flip({ kind, float });
      assert.ok(w >= .7 - 1e-9, kind + ' / ' + (float || '基础漂') + ' window must be >= 0.7s, got ' + w);
    }
  }
  // 原始窗口低于 0.7 秒时抬到最低反应时间。
  assert.ok(Math.abs(flip({}) - .7) < 1e-9, '180kg dun base float clamps to 0.7, got ' + flip({}));
  assert.ok(Math.abs(flip({ float: 'floatC' }) - .7) < 1e-9, '180kg dun 夜猫眼 clamps to 0.7');
  assert.ok(Math.abs(flip({ kind: 'hei', float: 'floatC' }) - .7) < 1e-9, '180kg hei 夜猫眼 clamps to 0.7');
  assert.ok(Math.abs(flip({ kg: 6 }) - .7) < 1e-9, '6kg dun clamps to 0.7, got ' + flip({ kg: 6 }));
  // 原始窗口比 0.7 秒宽时不被压低：3 kg 顿口配芦苇梢仍是 (1.07−.36·load+.45)×.55 ≈ 0.743 秒。
  const reed = flip({ kg: 3, float: 'floatD' });
  const reedRaw = (1.07 - .36 * fishLoad(3) + .45) * .55;
  assert.ok(reedRaw > .7, 'sanity: reed 3kg raw window > 0.7');
  assert.ok(Math.abs(reed - reedRaw) < 1e-9, 'floatD keeps its raw window above the floor: ' + reed);
  // 新手顿口 1.4 × 0.55 = 0.77 秒，高于最低反应时间。
  const starter = flip({ total: 0 });
  assert.ok(Math.abs(starter - 1.4 * .55) < 1e-9, 'starter dun window unchanged: ' + starter);
  // 竹竿仍走固定窗口，不受最低反应时间影响。
  assert.equal(flip({ rod: 'bamboo' }), 2.4);
}

console.log('balance.test.cjs: QTE half floor .045 (rebar 88ms), fight band x1.35 cap .55 fixed in all phases, hand-rod bite window minimum 0.7s for every float/kind/weight ok');

'use strict';
// Unit tests for the fight engine (src/fight.js) running in plain Node.
// The engine is loaded into a bare vm context: no DOM, no localStorage, no audio.
// This is only possible because fight.js talks to the rest of the game through `fx`.
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const src = path.join(__dirname, '..', 'src');
const sandbox = { console, window: {} };
vm.createContext(sandbox);
for (const f of ['utils.js', 'data.js', 'icons.js', 'species.js', 'tackle.js', 'fight.js']) {
  vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8'), sandbox, { filename: f });
}
// species.js attaches to `window`, which is the global object in the browser.
sandbox.species = sandbox.window.species;
sandbox.bodyTier = sandbox.window.bodyTier;
const { createFight, species } = sandbox;
// top-level `const` in a vm script lives in the context's lexical scope, not on the sandbox object
const SIZE_CUTS = vm.runInContext('SIZE_CUTS', sandbox);
assert.equal(typeof createFight, 'function');
assert.equal(typeof sandbox.document, 'undefined');
assert.equal(typeof sandbox.localStorage, 'undefined');

const DT = 1 / 60;
// 环形 QTE：指针到最近绿区中心的圈距（0–0.5）
function zoneDist(q, t) {
  let best = .5;
  for (const c of q.zones) { const d = Math.abs(t - c); if (d < best) best = d; if (1 - d < best) best = 1 - d; }
  return best;
}
// 环上离所有绿区最远的位置（用来模拟点在绿区外）
function farTurn(q) {
  let best = 0, bd = -1;
  for (let i = 0; i < 200; i++) { const t = i / 200, d = zoneDist(q, t); if (d > bd) { bd = d; best = t; } }
  return best;
}
function freshGame({ total = 5, gear = {}, parts = [], drag, perks = [], rod = 'hand' } = {}) {
  const store = { P: { total, rod, handKey: 'rod', rigs: { rod: { fit: {} } }, gear: { ...gear }, parts: [...parts], drag }, E: { perks, season: '夏', kind: 0, caught: 0 }, S: {} };
  const state = {
    get P() { return store.P }, get E() { return store.E }, get S() { return store.S },
    has(i) { return store.E.perks.includes(i) },
    current() { return store.S.phase },
  };
  return state;
}
function makeFx(state, log) {
  const S = state.S;
  return {
    inPage: () => false,
    handsOff: () => true,
    clearControls: () => log.push('clear'),
    audio: n => log.push('audio:' + n),
    buzz: () => log.push('buzz'),
    phase: (p, limit = 0) => { log.push('phase:' + p); S.phase = p; S.age = 0; S.limit = limit; },
    releaseLine: () => { S.q = null; S.phase = 'ready'; log.push('release'); },
    toast: html => log.push('toast:' + html.replace(/<[^>]+>/g, '')),
    land: () => log.push('land'),
    landDirect: () => { log.push('landDirect'); S.q = null; S.phase = 'landed'; S.age = 0; },
    waitFish: () => log.push('waitFish'),
    fishPool: () => [0, 1, 2, 3, 5, 6, 7],
    makeFish: (id, min = 0) => ({ id, kg: Math.max(min, 2), price: 20 }),
    qteHUD: () => {},
    battleHUD: () => {},
    hideToast: () => {},
  };
}
function setup(opts) {
  const state = freshGame(opts);
  sandbox.State = state;
  sandbox.has = state.has;
  sandbox.current = state.current;
  const log = [];
  return { state, log, engine: createFight(makeFx(state, log)) };
}
function startFight(engine, state, fish) {
  const S = state.S;
  S.phase = 'fight'; S.age = 0; S.initial = 10; S.distance = 10; S.fx = .5; S.dir = 1; S.limit = 0; S.aim = 0; S.target = 0; S.tries = 1;
  engine.setFish(fish);
}

// --- 1. fishLoad & bodyTier: purely absolute weight, monotonic, continuous ---------
{
  const { engine, state } = setup();
  assert.equal(state.S.phase, undefined);
  const tierAt = kg => sandbox.bodyTier({ id: 0, kg });
  assert.deepEqual(Array.from(SIZE_CUTS), [1, 5]);
  assert.equal(tierAt(0.99), 0);
  assert.equal(tierAt(1), 1);
  assert.equal(tierAt(4.99), 1);
  assert.equal(tierAt(5), 2);
  // Same weight gets the same tier regardless of species id; small species never reach large.
  for (const id of [0, 1, 2, 7]) for (const kg of [0.5, 1.2, 5]) assert.equal(sandbox.bodyTier({ id, kg }), tierAt(kg));
  assert.equal(sandbox.bodyTier({ id: 0, kg: species[0].max }), 1, 'crucian max 1.5 kg has no large tier');
  assert.equal(sandbox.bodyTier({ id: 7, kg: species[7].min }), 1, 'golden koi min 1.2 kg has no small tier');
  for (let id = 0; id < species.length; id++) {
    const sp = species[id];
    const cuts = SIZE_CUTS.filter(c => c > sp.min && c < sp.max);
    const weights = [sp.min, ...cuts.flatMap(c => [c - 1e-6, c]), sp.max].sort((a, b) => a - b);
    let prev = -1;
    for (const kg of weights) {
      const load = engine.fishLoad({ id, kg });
      assert.ok(load > 0 && load <= 1 + 1e-12, `load ${load} out of range for species ${id} @ ${kg}`);
      assert.ok(load >= prev - 1e-12, `load not monotonic for species ${id} @ ${kg}`);
      prev = load;
    }
    for (const c of cuts) {
      const jump = Math.abs(engine.fishLoad({ id, kg: c }) - engine.fishLoad({ id, kg: c - 1e-6 }));
      assert.ok(jump < 1e-4, `load jumps at weight cutoff for species ${id}: ${jump}`);
    }
  }
  for (const kg of [0.08, 0.99, 1, 4.99, 5, 18]) {
    assert.equal(engine.fishLoad({ id: 0, kg }), engine.fishLoad({ id: 2, kg }), 'fishLoad depends only on weight');
  }
}

// --- 2. waterRead: one shared reading for line, spool and safety cues ----------
{
  const { engine } = setup();
  const base = { finished: false, follow: 0, stamina: 50, tension: 50, rushing: false, swim: 'pull' };
  const read = o => engine.waterRead({ ...base, ...o });
  assert.equal(read({ finished: true }), 'idle');
  assert.equal(read({ follow: 1 }), 'idle');
  assert.equal(read({ stamina: 0 }), 'land');
  assert.equal(read({ tension: 90 }), 'tight');
  assert.equal(read({ tension: 10 }), 'slack');
  assert.equal(read({ rushing: true, tension: 25 }), 'hold');
  assert.equal(read({ rushing: true, tension: 40 }), 'run');
  assert.equal(read({ swim: 'warn', tension: 50 }), 'charge');
  assert.equal(read({ tension: 70 }), 'hold');
  assert.equal(read({ tension: 50 }), 'wind');
  assert.equal(read({ tension: 40, swim: 'return' }), 'wind');
}

// --- 3. 环形提竿 QTE：指针转进绿区时点击，点在正中起手最有力，点偏记失误 ---
{
  const { engine, state, log } = setup();
  const S = state.S;
  // 新流程：浮漂沉没（submerged）直接调 beginBite 立即进 QTE，不再等浮漂上浮动画
  Object.assign(S, { phase: 'submerged', hookFish: true, age: .1, limit: 1.2, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  engine.beginBite();
  assert.equal(S.phase, 'bite', 'lifting from submerged enters QTE immediately');
  // 兼容旧的 hook 抬竿入口：hook 未结束时不进入 QTE；空竿也不会进入 QTE
  Object.assign(S, { phase: 'hook', hookFish: true, age: .1, limit: .46, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  engine.beginBite();
  assert.equal(S.phase, 'hook', 'legacy hook beginBite still waits until age >= limit');
  Object.assign(S, { phase: 'hook', hookFish: false, age: .5 });
  engine.beginBite();
  assert.equal(S.phase, 'hook', 'an empty lift never enters the QTE');
  Object.assign(S, { phase: 'hook', hookFish: true, age: .5 });
  engine.beginBite();
  assert.equal(S.phase, 'bite');
  assert.ok(S.q && S.q.hits === 0);
  // 环形：3 kg 中型鱼 2 个绿区；指针从绿区外开始绕圈
  assert.equal(S.q.count, 2);
  assert.equal(S.q.zones.length, 2);
  assert.ok(zoneDist(S.q, S.q.turn) > S.q.half + .008, 'pointer should start outside the green zones');
  let taps = 0;
  for (let i = 0; i < 600 && S.phase === 'bite'; i++) {
    S.age += DT; engine.moveQTE(DT);
    const q = S.q;
    if (S.age >= q.armed && S.age >= q.blocked && zoneDist(q, q.turn) <= q.half * .55) { engine.tapQTE(); taps++; }
  }
  // QTE 命中后先进双手用力提竿动画（hook），动画结束前不进遛鱼
  assert.equal(S.phase, 'hook', 'QTE final hit plays the two-handed power lift before fight');
  assert.ok(S.limit > .4, 'power lift has a visible duration: ' + S.limit);
  engine.finishLift();
  assert.equal(S.phase, 'hook', 'finishLift does nothing before the lift animation finishes');
  assert.ok(!log.includes('audio:strike'), 'strike sound waits for the lift animation');
  S.age = S.limit;
  engine.finishLift();
  assert.equal(S.phase, 'fight');
  assert.equal(taps, 1);
  assert.ok(S.stamina > 0 && S.stamina < 100);
  assert.ok(log.includes('audio:strike'));
  assert.equal(S.notice, '', 'successful strikes use sound and water feedback');
  // 点击精度决定起手伤害：正中 14、绿区边缘 4
  {
    const strikeWith = frac => {
      const g = setup(), sg = g.state.S;
      Object.assign(sg, { phase: 'submerged', hookFish: true, age: .2, limit: 1, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
      g.engine.beginBite();
      assert.equal(sg.phase, 'bite');
      assert.ok(1/sg.q.speed >= .96 && 1/sg.q.speed <= 1.21, 'QTE revolution time in seconds');
      // 直接把指针摆到绿区中心 ± frac 的位置，避免帧步长随机跨过阈值。
      sg.q.turn = ((sg.q.zones[0] + sg.q.half * frac) % 1 + 1) % 1;
      sg.age += .2; // 过了 armed / blocked
      g.engine.tapQTE();
      assert.equal(sg.phase, 'hook', 'in-zone QTE hit starts power lift');
      sg.age = sg.limit;
      g.engine.finishLift();
      assert.equal(sg.phase, 'fight');
      return { stamina: sg.stamina, notice: sg.notice, engine: g.engine, pulse: sg.pulse, spark: sg.spark, kick: sg.q ? sg.q.kickPower : null };
    };
    const weak = strikeWith(.9), strong = strikeWith(.02);
    assert.ok(strong.stamina < weak.stamina, 'center hit should deal more opening damage than an edge hit');
    assert.ok(weak.stamina <= 100 - 4 && strong.stamina >= 100 - 14);
    assert.equal(strong.engine.hookDamage(1), 14);
    assert.equal(strong.engine.hookDamage(0), 4);
    assert.equal(strong.engine.hookDamage(.5), 9);
    // 每次点击都记录力度与时刻，竿梢据此小颤（点偏力度为 .35）
    assert.ok(weak.kick > 0 && strong.kick > weak.kick, 'center tap should record a stronger rod kick: ' + strong.kick + ' vs ' + weak.kick);
    assert.equal(strong.notice, '');
    assert.equal(weak.notice, '');
    assert.ok(strong.pulse > weak.pulse && strong.spark > weak.spark, 'center tap should drive stronger visual feedback');
  }
  // 指针在绿区外时点击：记一次失误、不改变阶段
  const { engine: e2, state: st2, log: log2 } = setup();
  const S2 = st2.S;
  Object.assign(S2, { phase: 'hook', hookFish: true, age: .5, limit: .46, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: 0, tries: 1 });
  e2.beginBite();
  S2.q.turn = farTurn(S2.q);
  S2.age += .2;
  e2.tapQTE();
  assert.equal(S2.q.hits, 0);
  assert.equal(S2.q.miss, 1);
  assert.equal(S2.phase, 'bite');
  assert.equal(S2.q.feedback, '');
  assert.ok(log2.includes('audio:tap'));
  // 三次点偏鱼跑掉
  const { engine: e3, state: st3, log: log3 } = setup();
  const S3 = st3.S;
  Object.assign(S3, { phase: 'hook', hookFish: true, age: .5, limit: .46, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: 0, tries: 1 });
  e3.beginBite();
  for (let k = 0; k < 3; k++) {
    S3.age += .3;
    S3.q.turn = farTurn(S3.q);
    if (k < 2) e3.tapQTE(); else { const q = S3.q; e3.tapQTE(); assert.equal(q.hits, 0); assert.equal(q.miss, 3); }
  }
  assert.equal(S3.q, null, 'missBite clears the QTE state');
  assert.ok(log3.includes('release'));
  assert.ok(log3.includes('audio:eddy'));
  assert.equal(S3.phase, 'ready');
}

// --- 3b. 绿区数量随体重增加；手竿大型鱼（≥5 kg）要连续点中两次；竹竿命中一次直接钓到 ---
{
  const needFor = kg => {
    const { engine, state } = setup();
    Object.assign(state.S, { phase: 'hook', hookFish: true, age: .5, limit: .46, fish: { id: 2, kg }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
    engine.beginBite();
    return state.S.q.need;
  };
  assert.equal(needFor(0.5), 1);
  assert.equal(needFor(4.99), 1);
  assert.equal(needFor(5), 2);
  assert.equal(needFor(18), 2);
  // 绿区数量只由体重决定：小型（<1 kg）1 个、中型（1–5 kg）2 个、大型（≥5 kg）3 个；互不重叠
  const zonesFor = (kg, rod = 'hand') => {
    const { engine, state } = setup({ rod });
    Object.assign(state.S, { phase: 'hook', hookFish: true, age: .5, limit: .46, fish: { id: 2, kg }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
    engine.beginBite();
    const q = state.S.q;
    const zs = [...q.zones].sort((a, b) => a - b);
    for (let i = 0; i < zs.length; i++) {
      const next = i + 1 < zs.length ? zs[i + 1] : zs[0] + 1;
      assert.ok(next - zs[i] > 2 * q.half, `zones overlap at ${kg} kg`);
    }
    return { count: q.count, len: q.zones.length, half: q.half };
  };
  assert.deepEqual([zonesFor(0.5).count, zonesFor(0.5).len], [1, 1]);
  assert.deepEqual([zonesFor(3).count, zonesFor(3).len], [2, 2]);
  assert.deepEqual([zonesFor(8).count, zonesFor(8).len], [3, 3]);
  assert.ok(zonesFor(3).half < zonesFor(0.5).half && zonesFor(8).half < zonesFor(3).half, 'more zones should be narrower each');

  const { engine, state, log } = setup();
  const S = state.S;
  Object.assign(S, { phase: 'hook', hookFish: true, age: .5, limit: .46, fish: { id: 2, kg: 8 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  engine.beginBite();
  assert.equal(S.phase, 'bite');
  assert.equal(S.q.need, 2);
  assert.ok(S.limit > 3.9, 'big-fish QTE should allow extra time for the second strike: ' + S.limit);
  const waitZone = () => {
    for (let i = 0; i < 600; i++) {
      const q = S.q;
      if (S.age >= q.armed && S.age >= q.blocked && zoneDist(q, q.turn) <= q.half * .35) return;
      S.age += DT; engine.moveQTE(DT);
    }
    throw new Error('never reached green zone');
  };
  waitZone();
  engine.tapQTE();
  assert.equal(S.phase, 'bite', 'one tap should not hook a big fish');
  assert.equal(S.q.hits, 1);
  assert.ok(S.q.damage >= 9, 'in-zone tap should deal opening damage: ' + S.q.damage);
  const firstDamage = S.q.damage;
  assert.ok(S.q.kickPower > .5, 'tap should record its precision for the rod flick');
  assert.ok(S.q.kickAt <= S.age, 'tap time should be recorded');
  assert.equal(S.q.feedback, '');
  assert.ok(log.includes('audio:dip'));
  assert.ok(!log.includes('phase:fight'), 'fight should not start after the first hit');
  waitZone();
  engine.tapQTE();
  assert.equal(S.phase, 'hook', 'second QTE hit starts the power lift animation');
  assert.ok(!log.includes('audio:strike'), 'strike sound not played before the power lift finishes');
  S.age = S.limit;
  engine.finishLift();
  assert.equal(S.phase, 'fight');
  assert.equal(S.q.hits, 2);
  assert.ok(S.q.damage > firstDamage, 'second hit adds damage');
  assert.equal(S.stamina, 100 - S.q.damage, 'big fish opening stamina should subtract both hits');
  assert.equal(S.notice, '');
  assert.equal(log.filter(x => x === 'audio:strike').length, 1, 'strike sound only on the final hit');

  // 竹竿（姜太公之杆）：命中一次经双手提竿动画后直接钓到，不进入遛鱼；吃不到钩位配件加成
  {
    // zonesFor 内部会另起 setup() 并改写沙箱全局 State，必须先算好参照半宽再创建本组引擎。
    const refHalf = zonesFor(8, 'bamboo').half;
    const g = setup({ rod: 'bamboo', gear: { hook: 'hookB' } });
    const B = g.state.S;
    Object.assign(B, { phase: 'submerged', hookFish: true, age: .2, limit: 2.4, fish: { id: 2, kg: 8 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
    g.engine.beginBite();
    assert.equal(B.phase, 'bite');
    assert.equal(B.q.need, 1, 'bamboo rod lands any fish with one hit');
    assert.equal(B.q.count, 3, 'big fish still shows three green zones on the bamboo rod');
    assert.ok(Math.abs(B.q.half - refHalf) < 1e-12, 'bamboo rod ignores hook upgrades');
    let hit = false;
    for (let i = 0; i < 600 && !hit; i++) {
      const q = B.q;
      if (B.age >= q.armed && B.age >= q.blocked && zoneDist(q, q.turn) <= q.half * .35) { g.engine.tapQTE(); hit = true; }
      else { B.age += DT; g.engine.moveQTE(DT); }
    }
    assert.ok(hit, 'pointer should reach a green zone');
    assert.equal(B.phase, 'hook', 'bamboo hit also shows the two-handed power lift before landing');
    assert.ok(!g.log.includes('landDirect'), 'bamboo lands only after the power lift animation');
    B.age = B.limit;
    g.engine.finishLift();
    assert.ok(g.log.includes('landDirect'), 'bamboo hit lands the fish after power lift');
    assert.ok(!g.log.includes('phase:fight'), 'bamboo never enters the reel fight');
    assert.equal(B.phase, 'landed');
    assert.equal(B.q, null);
    assert.ok(!g.log.includes('audio:strike'), 'no strike/fight sound on the bamboo rod');
    assert.equal(g.engine.zoneCount({ id: 2, kg: 8 }), 3);
    assert.equal(g.engine.zoneCount({ id: 0, kg: 0.5 }), 1);
  }
}

// --- 4. a competent angler lands a fish; invariants hold every tick -------------
{
  const { engine, state, log } = setup();
  startFight(engine, state, { id: 1, kg: 2.5 });
  const S = state.S;
  let ticks = 0, landed = false;
  for (; ticks < 60 * 120; ticks++) {
    if (S.stamina === 0) {
      if (!S.finished) { if (S.distance > .6) engine.pushLine(1); else engine.beginLift(); }
    } else if (S.follow) {
      engine.pushLine(0);
    } else {
      engine.moveRod(S.aimCenter);
      let drive = 0;
      if (S.tension < 48) drive = 1; else if (S.tension > 70) drive = -1;
      if (S.swim === 'warn' && S.tension > 58) drive = -0.6;
      if (S.swim === 'rush' && S.tension > 52) drive = -1;
      if (S.swim === 'return') drive = S.distance > 4 ? 1 : .5;
      engine.pushLine(drive);
    }
    S.age += DT;
    engine.tickFight(DT);
    assert.ok(Number.isFinite(S.tension) && S.tension >= 0 && S.tension <= 100 + 1e-9, `tension invariant broken: ${S.tension}`);
    assert.ok(Number.isFinite(S.stamina) && S.stamina >= 0, `stamina invariant broken: ${S.stamina}`);
    assert.ok(Number.isFinite(S.distance) && S.distance >= 0, `distance invariant broken: ${S.distance}`);
    if (log.includes('land')) { landed = true; break; }
  }
  assert.ok(landed, 'bot should land a 2.5 kg carp');
  assert.ok(ticks < 60 * 120);
  // 节奏回归锁：2.5 kg 鲤鱼在熟练操作下约 28 秒，明显短于 20 秒说明体力掉得过快。
  const secs = ticks * DT;
  assert.ok(secs >= 20 && secs <= 70, `2.5 kg carp landed in ${secs.toFixed(1)}s, expected 20–70s`);
  assert.equal(S.stamina, 0);
  assert.ok(S.finished);
}

// --- 5. failure paths: slack line, high tension, too far ------------------------
{
  const { engine, state, log } = setup();
  const S = state.S;
  startFight(engine, state, { id: 2, kg: 6 });
  S.maxDistance = 20; S.distance = 20;
  assert.equal(engine.checkLine(DT), false);
  assert.ok(log.includes('release'));
  assert.ok(log.some(x => x.includes('线杯见底')));
}
{
  const { engine, state, log } = setup();
  const S = state.S;
  startFight(engine, state, { id: 2, kg: 6 });
  S.tension = 98; S.power = 0; S.command = 1; S.aim = 1; S.aimCenter = -1; S.danger = 1.19;
  assert.equal(engine.checkLine(DT), false);
  assert.ok(log.some(x => x.includes('断线了')));
}
{
  const { engine, state, log } = setup();
  const S = state.S;
  startFight(engine, state, { id: 2, kg: 6 });
  S.tension = 2; S.slack = 1.1;
  assert.equal(engine.checkLine(DT), false);
  assert.ok(log.some(x => x.includes('脱钩了')));
}
// Holding the green marker drains stamina even without winding.
{
  function stamina(aligned,power,start=100){
    const {engine,state}=setup();
    startFight(engine,state,{id:2,kg:6});
    const s=state.S;
    Object.assign(s,{aimCenter:-.5,aim:aligned?-.5:1,stamina:start,power,command:power});
    for(let i=0;i<30&&s.stamina;i++)engine.pullFish(DT);
    return s.stamina
  }
  assert.equal(stamina(false,0),100);
  const steady=stamina(true,0);
  assert(steady<100&&stamina(true,.6)<steady);
  assert.equal(stamina(true,0,.01),0);
}
// letting the fish run without touching the rod ends in a lost fish
{
  const { engine, state, log } = setup();
  startFight(engine, state, { id: 2, kg: 6 });
  const S = state.S;
  for (let i = 0; i < 60 * 60 && !log.includes('release'); i++) { S.age += DT; engine.tickFight(DT); }
  assert.ok(log.includes('release'), 'idle angler should lose the fish');
}

// --- 6. gear perks change the numbers, not the flow ------------------------------
{
  const a = setup(); startFight(a.engine, a.state, { id: 1, kg: 5 });
  const b = setup({ perks: [2, 4] }); startFight(b.engine, b.state, { id: 1, kg: 5 });
  assert.equal(a.state.S.maxDistance, b.state.S.maxDistance);
  assert.equal(a.state.S.stamina, b.state.S.stamina);
  assert.ok(b.state.S.rodWork === 0 && a.state.S.rodWork === 0);
}

// --- 7. drag (卸力): fish runs above the setting slip line out and cap tension ----
// 卸力档位只覆盖当前摩擦片允许的范围：基础片 [1,2,3]，软薄片 [0,1,2]，石墨/基础 [1,2,3]，碳纤硬片 [2,3,4]。
{
  const run = (drag, { pad, command = 0, power = 0, seconds = 1.4, fish = { id: 2, kg: 6 } } = {}) => {
    const { engine, state, log } = setup(pad ? { gear: { pad } } : {});
    if (drag !== undefined) state.P.drag = drag;
    startFight(engine, state, fish);
    const S = state.S, d0 = S.distance;
    Object.assign(S, { swim: 'rush', rushing: true, paceAge: 0, runLength: 4, runForce: 1.15, runFeed: .4, aim: 1, aimCenter: -1, command, power });
    for (let i = 0; i < Math.round(seconds / DT); i++) { S.age += DT; S.paceAge += DT; engine.pullFish(DT); }
    return { S, log, d0, engine };
  };
  // fallbacks: tests without P.drag default to 适中 62; values outside the pad's range snap to the nearest allowed level
  {
    const { engine } = setup();
    assert.equal(engine.dragCap(), 62, 'missing P.drag should fall back to 适中 62');
  }
  {
    const capOf = (pad, v) => { const { engine, state } = setup(pad ? { gear: { pad } } : {}); state.P.drag = v; return engine.dragCap(); };
    for (const [v, cap] of [[0, 52], [1, 52], [2, 62], [3, 74], [4, 74], [-3, 52], [99, 74]]) {
      assert.equal(capOf(undefined, v), cap, `base pad drag ${v} should map to ${cap}`);
    }
    for (const [v, cap] of [[0, 42], [1, 52], [2, 62], [3, 62], [4, 62]]) {
      assert.equal(capOf('padA', v), cap, `soft pad drag ${v} should map to ${cap}`);
    }
    for (const [v, cap] of [[0, 62], [1, 62], [2, 62], [3, 74], [4, 86], [99, 86]]) {
      assert.equal(capOf('padC', v), cap, `carbon pad drag ${v} should map to ${cap}`);
    }
  }
  // 摩擦片热衰减：发烫时实际卸力上限按 fade 比例下降
  {
    const capHot = (pad, v) => {
      const { engine, state } = setup(pad ? { gear: { pad } } : {});
      state.P.drag = v; startFight(engine, state, { id: 2, kg: 6 }); state.S.padHeat = 1;
      return engine.dragCap();
    };
    assert.ok(Math.abs(capHot(undefined, 2) - 62 * .94) < 1e-9, 'base pad fades 6% when fully hot');
    assert.ok(Math.abs(capHot('padC', 4) - 86 * .97) < 1e-9, 'carbon pad fades only 3%');
  }
  // idle angler during a run: tension stops at the drag cap and line pays out; no break
  {
    const cap62 = run(undefined);
    assert.ok(cap62.S.tension <= 62 + 1e-6, 'default drag should cap tension at 62: ' + cap62.S.tension);
    assert.ok(cap62.S.tension >= 60, 'tension should reach the drag cap during a run: ' + cap62.S.tension);
    assert.ok(cap62.S.distance > cap62.d0 + .3, 'drag slip should pay out line: ' + (cap62.S.distance - cap62.d0));
    assert.ok(!cap62.log.includes('release'), 'drag should prevent tension breakage');
  }
  // loose drag (soft pad) pays out more line than tight drag (carbon pad); both cap tension at their own setting
  {
    const loose = run(0, { pad: 'padA' }), tight = run(4, { pad: 'padC' });
    assert.ok(loose.S.tension <= 42 + 1e-6 && loose.S.tension >= 38, 'loose drag cap: ' + loose.S.tension);
    assert.ok(tight.S.tension <= 86 + 1e-6, 'tight drag cap: ' + tight.S.tension);
    assert.ok(loose.S.distance - loose.d0 > (tight.S.distance - tight.d0) + .35,
      `loose drag should pay out more than tight: ${loose.S.distance - loose.d0} vs ${tight.S.distance - tight.d0}`);
  }
  // 软薄片长时间打滑发热会过热断线；碳纤硬片同样跑一段猛冲不过热
  {
    const soft = run(0, { pad: 'padA', seconds: 6 });
    assert.ok(soft.log.some(x => x.includes('摩擦片过热')), 'soft pad on a loose drag should overheat during a long run');
    const hard = run(3, { pad: 'padC', seconds: 2.5 });
    assert.ok(!hard.log.some(x => x.includes('过热')), 'carbon pad should not overheat on the same run');
    assert.ok(hard.S.padHeat > .2 && hard.S.padHeat < .8, 'carbon pad heat builds slowly: ' + hard.S.padHeat);
    // 同一条鱼、同一档更紧的设定让基础片更热；松一档后升温更慢
    const tightBase = run(3, { seconds: 2 }), looseBase = run(1, { seconds: 2 });
    assert.ok(tightBase.S.padHeat > looseBase.S.padHeat, `tighter drag should heat the pad faster: ${tightBase.S.padHeat} vs ${looseBase.S.padHeat}`);
  }
  // winding in while the fish runs bypasses the slip: tension climbs past the drag cap
  {
    const wind = run(0, { pad: 'padA', command: 1, power: 1, seconds: 1.2 });
    assert.ok(wind.S.tension > 42 + 10, 'winding against a run should push tension past the drag cap: ' + wind.S.tension);
  }
  // hard winding against a run can still snap the line
  {
    const snap = run(0, { pad: 'padA', command: 1, power: 1, seconds: 4 });
    assert.ok(snap.log.some(x => x.includes('断线了')), 'hard winding against a run should still be able to break the line');
  }
}

// --- 8. dive on a run + smooth tension when the angler lets go -------------------
{
  // a run drives the float under quickly (dive → 1) and eases back up once the run ends
  const { engine, state } = setup();
  startFight(engine, state, { id: 2, kg: 6 });
  const S = state.S;
  Object.assign(S, { swim: 'rush', rushing: true, paceAge: 0, runLength: 4, runForce: 1.15, runFeed: .4, aim: 1, aimCenter: -1, tension: 50 });
  for (let i = 0; i < 12; i++) { S.age += DT; engine.tickFight(DT); }
  assert.ok(S.dive > .8, 'rush should pull the float under quickly: ' + S.dive);
  assert.ok(S.pitch < 0, 'fish should pitch downward while diving: ' + S.pitch);
  Object.assign(S, { swim: 'return', rushing: false, paceAge: 0, restTime: 2 });
  const d0 = S.dive;
  for (let i = 0; i < 6; i++) { S.age += DT; engine.tickFight(DT); }
  assert.ok(S.dive < d0 && S.dive > .12, 'dive should ease back instead of snapping to 0: ' + d0 + ' -> ' + S.dive);
  for (let i = 0; i < 60; i++) { S.age += DT; engine.tickFight(DT); }
  assert.ok(S.dive < .05, 'float should be back on the surface after the run: ' + S.dive);
}
{
  // rush → return with no input: tension falls gently, never a cliff in one frame
  const { engine, state } = setup();
  startFight(engine, state, { id: 2, kg: 6 });
  const S = state.S;
  Object.assign(S, { swim: 'rush', rushing: true, paceAge: 0, runLength: 1.0, runForce: 1.15, runFeed: .4, aim: 1, aimCenter: -1, tension: 58, power: 0, command: 0 });
  let prev = S.tension, worst = 0, worstAt = '';
  for (let i = 0; i < 60 * 6 && S.phase === 'fight'; i++) {
    S.age += DT; engine.tickFight(DT);
    const drop = prev - S.tension;
    if (drop > worst) { worst = drop; worstAt = 't=' + (i * DT).toFixed(2) + ' swim=' + S.swim + ' tension=' + S.tension.toFixed(1); }
    prev = S.tension;
  }
  assert.ok(worst < .5, `tension dropped ${worst.toFixed(2)} in one frame without input (${worstAt})`);
}
{
  // letting go after winding tension above the drag cap: it eases back to the cap, not a cliff
  const { engine, state } = setup();
  startFight(engine, state, { id: 1, kg: 2.5 });
  const S = state.S;
  Object.assign(S, { swim: 'pull', rushing: false, tension: 82, power: 0, command: 0, aim: 1, aimCenter: -1, turnAt: 999, nextRun: 999, distance: 10 });
  let prev = S.tension, worst = 0;
  for (let i = 0; i < 60; i++) {
    S.age += DT; S.turnAt += DT; S.nextRun += DT;
    engine.tickFight(DT);
    worst = Math.max(worst, prev - S.tension); prev = S.tension;
  }
  assert.ok(worst < .85, 'releasing at high tension should ease down, worst frame drop ' + worst.toFixed(2));
  assert.ok(S.tension > 50 && S.tension < 70, 'after 1 s of easing from 82 tension should be near the cap: ' + S.tension.toFixed(1));
  assert.ok(S.distance < 10.6, 'easing tension from above the cap should not dump line: ' + S.distance.toFixed(2));
}
{
  // exhausting the fish no longer snaps tension to the safe zone; it eases down smoothly
  const { engine, state } = setup();
  startFight(engine, state, { id: 1, kg: 2.5 });
  const S = state.S;
  Object.assign(S, { stamina: .001, tension: 88, power: 0, command: 0, aim: 0, aimCenter: 0, swim: 'pull', rushing: false });
  S.age += DT; engine.pullFish(DT);
  assert.equal(S.stamina, 0);
  assert.ok(S.tension > 84, 'tension must not snap to the safe zone on exhaustion: ' + S.tension);
  let prev = S.tension, worst = 0;
  for (let i = 0; i < 60; i++) { S.age += DT; engine.tickFight(DT); worst = Math.max(worst, prev - S.tension); prev = S.tension; }
  assert.ok(worst < 1.3, 'tired fish tension should ease down smoothly, worst frame drop ' + worst.toFixed(2));
  assert.ok(S.tension > 42 && S.tension < 62, 'after 1 s of a tired fish tension should still be easing: ' + S.tension.toFixed(1));
}

// --- 9. 四件套对遛鱼的各自影响：钩、线杯、摩擦片（漂的读口窗口见 rules.test） ----------
{
  // 9a 线杯线强：断线阈值 = 1.20 × line（细线 0.85 / 韧线 1.10 / 粗线 1.25）
  const trial = gear => {
    const { engine, state, log } = setup({ gear });
    startFight(engine, state, { id: 2, kg: 6 });
    const S = state.S; S.tension = 98; S.rushing = false; S.command = 0; S.slack = 0;
    let n = 0; while (!log.includes('release') && n < 400) { engine.checkLine(DT); n++; }
    return { n, reason: log.find(x => x.startsWith('toast:')) || '' };
  };
  const base = trial({}), thin = trial({ spool: 'spoolA' }), thick = trial({ spool: 'spoolC' });
  assert.ok(thin.n < base.n && base.n < thick.n, `line strength should order thin < base < thick: ${thin.n}/${base.n}/${thick.n}`);
  assert.ok(thin.reason.includes('断线了') && base.reason.includes('断线了') && thick.reason.includes('断线了'));
  // 9b 钩条承受极限：鱼比钩的标称重量大且张力长期顶在 88 以上，钩被慢慢拉直；粗条大钩 12 kg 内拉不直
  const bendTest = hook => {
    const { engine, state, log } = setup(hook ? { gear: { hook } } : {});
    startFight(engine, state, { id: 2, kg: 10 });
    const S = state.S; S.tension = 92; S.rushing = false; S.command = 0; S.slack = 0; S.danger = 0;
    for (let i = 0; i < 60 * 3 && !log.includes('release'); i++) engine.checkLine(DT);
    return { released: log.includes('release'), reason: log.find(x => x.startsWith('toast:')) || '', bend: S.bend || 0 };
  };
  const small = bendTest('hook0'), mid = bendTest('hookB'), big = bendTest('hookC');
  assert.ok(small.released && small.reason.includes('钩被拉直了'), '普通钩 (4 kg) bends on a 10 kg fish at 92 tension');
  assert.ok(mid.released && mid.reason.includes('钩被拉直了'), '中号韧钩 (7 kg) bends on a 10 kg fish at 92 tension');
  assert.ok(!big.released && big.bend === 0, '粗条大钩 (12 kg) holds a 10 kg fish at 92 tension');
  // 低张力时钩不会被拉直（bend 还会回退）
  {
    const { engine, state, log } = setup();
    startFight(engine, state, { id: 2, kg: 10 });
    const S = state.S; S.tension = 60; S.rushing = false; S.slack = 0; S.bend = .6;
    for (let i = 0; i < 60; i++) engine.checkLine(DT);
    assert.ok(!log.includes('release') && S.bend === 0, 'slack-ish tension lets the hook recover');
  }
  // 9c 线杯容量：按普通鱼线实装米数比较；收线速度 1.12 / 0.96 / 0.90
  {
    const cap = spool => { const { engine, state } = setup(spool ? { gear: { spool } } : {}); startFight(engine, state, { id: 0, kg: 0.5 }); return state.S.maxDistance; };
    assert.equal(cap(undefined), 120);
    assert.equal(cap('spoolA'), 90);
    assert.equal(cap('spoolB'), 135);
    assert.equal(cap('spoolC'), 150);
    const wind = spool => {
      const { engine, state } = setup({ gear: { spool } });
      startFight(engine, state, { id: 0, kg: 0.5 });
      const S = state.S; Object.assign(S, { swim: 'pull', rushing: false, tension: 40, aim: 0, aimCenter: 0, command: 1, power: 1, turnAt: 999, nextRun: 999 });
      const d0 = S.distance; for (let i = 0; i < 20; i++) { S.age += DT; engine.pullFish(DT); } return d0 - S.distance;
    };
    const fast = wind('spoolA'), normal = wind(undefined), slow = wind('spoolC');
    assert.ok(fast > normal && normal > slow, `reel speed should order thin < base < deep: ${fast} / ${normal} / ${slow}`);
  }
  // 9d 钩位：绿区半宽 qte 与起手优势 dmg（半宽按 √绿区数 摊薄，配件加成同样摊薄；竹竿不吃配件）
  {
    const halfFor = (hook, rod = 'hand') => {
      const { engine, state } = setup({ rod, ...(hook ? { gear: { hook } } : {}) });
      Object.assign(state.S, { phase: 'hook', hookFish: true, age: .5, limit: .46, fish: { id: 2, kg: 6 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
      engine.beginBite();
      return state.S.q.half;
    };
    // 先计入钩位加成，再对大型鱼的三个绿区分别应用半宽下限。
    const base = .082 - .012 * Math.log(7) / Math.log(19);
    for (const [hook, bonus] of [[undefined, 0], ['hookB', .0099], ['hookA', .0033], ['hookC', -.0033]]) {
      const expected = Math.max(.045, (base + bonus) / Math.sqrt(3));
      assert.ok(Math.abs(halfFor(hook) - expected) < 1e-9, hook);
    }
    assert.equal(halfFor('hookB', 'bamboo'), halfFor(undefined, 'bamboo'), 'bamboo rod ignores hook upgrades');
    const dmgFor = (hook, rod = 'hand') => {
      const { engine } = setup({ rod, ...(hook ? { gear: { hook } } : {}) });
      return [engine.hookDamage(0), engine.hookDamage(.5), engine.hookDamage(1)];
    };
    assert.deepEqual(dmgFor(undefined), [4, 9, 14]);
    assert.deepEqual(dmgFor('hookB'), [5, 10, 15]);
    assert.deepEqual(dmgFor('hookC'), [6, 11, 16]);
    assert.deepEqual(dmgFor('hookB', 'bamboo'), [4, 9, 14], 'bamboo rod keeps base hook damage');
  }
  // 9e 摩擦片：setFish 重置 padHeat 与 bend；薄片比硬片更容易发热
  {
    const { engine, state } = setup();
    startFight(engine, state, { id: 1, kg: 2.5 });
    state.S.padHeat = .8; state.S.bend = .7;
    engine.setFish({ id: 1, kg: 2.5 });
    assert.equal(state.S.padHeat, 0);
    assert.equal(state.S.bend, 0);
  }
}

// --- 10. 鱼体力只减不增：没挡住猛冲、松手/线太松都不回复体力 ---------------------
{
  // 10a 猛冲没挡下：只拉远距离，体力不回到鱼身上。
  {
    const { engine, state } = setup();
    startFight(engine, state, { id: 2, kg: 6 });
    const S = state.S;
    Object.assign(S, { swim: 'rush', rushing: true, paceAge: .5, runLength: .5, dashSolved: false, requiredRuns: 1, heldRuns: 0, given: 0, runFeed: 1, stamina: 50, distance: 8 });
    const d0 = S.distance;
    S.age += DT; engine.advanceFish(DT);
    assert.equal(S.stamina, 50, 'missed rush must not restore stamina: ' + S.stamina);
    assert.ok(S.distance > d0, 'missed rush still drags the fish farther');
    assert.equal(S.swim, 'return', 'missed rush still ends in the return stage');
  }
  // 10b 松手 / 线太松：保持未压住状态多帧，体力不回升（旧版每帧 +dt*(1+3.2*load)*.6）。
  {
    const { engine, state } = setup();
    startFight(engine, state, { id: 2, kg: 6 });
    const S = state.S;
    Object.assign(S, { swim: 'pull', rushing: false, tension: 50, aim: 1, aimCenter: -.8, band: .1, command: 0, power: 0, noControl: 2, lastPull: 0, age: 5, stamina: 40 });
    for (let i = 0; i < 30; i++) { S.age += DT; engine.pullFish(DT); }
    assert.ok(Math.abs(S.stamina - 40) < 1e-9, 'slack/untended rod must not restore stamina: ' + S.stamina);
  }
}

// --- 11. 遛鱼对带（左右控竿绿区）放大 1.35 倍、封顶 .55 --------------------------
{
  const bandFor = (kg) => {
    const { engine, state } = setup();
    startFight(engine, state, { id: 2, kg });
    return state.S;
  };
  for (const kg of [0.5, 5, 68, 180]) {
    const S = bandFor(kg);
    const old = (.94 * (.416 - .20 * S.load - .028 * S.tier) - .012 * S.heavy) * S.pole.track;
    assert.ok(Math.abs(S.band - Math.min(.55, 1.35 * old)) < 1e-9, kg + 'kg band ' + S.band + ' != min(.55, 1.35*' + old + ')');
    assert.ok(S.band > old, kg + 'kg band should be wider than the old narrow band');
  }
  // 新手（total<3）额外 +.035 仍保留；带宽上限 .55 + .035 = .585 不越过 .6。
  const S3 = bandFor(0.5);
  const { engine: e0, state: s0 } = setup({ total: 0 });
  startFight(e0, s0, { id: 2, kg: 0.5 });
  assert.ok(Math.abs(s0.S.band - S3.band - .035) < 1e-9, 'starter band bonus .035 kept: ' + s0.S.band + ' vs ' + S3.band);
  assert.ok(s0.S.band < .6, 'band ceiling stays under .6: ' + s0.S.band);
}

// --- 12. 力竭前后的收线博弈：D 低体力回游/最后挣扎、A 按距离加速收线、B 惯性收线 --------
{
  // 12a D 回游：同样松手/顺势控线，鱼体力越低越主动往岸边游（0.4 秒后离船更近）。
  const endDist = (stamina) => {
    const { engine, state } = setup();
    startFight(engine, state, { id: 2, kg: 6 });
    const S = state.S;
    Object.assign(S, { swim: 'pull', rushing: false, tension: 50, aim: 0, aimCenter: 0, command: 0, power: 0, noControl: 2, lastPull: 0, age: 5, stamina, nextRun: 999, turnAt: 999, restTime: 9 });
    for (let i = 0; i < 24; i++) { S.age += DT; engine.pullFish(DT); }
    return S.distance;
  };
  const d40 = endDist(40), d15 = endDist(15), d5 = endDist(5);
  assert.ok(d15 < d40 - .05, 'weary fish (15%) should swim toward the angler faster than a fresh one (40%): ' + d40.toFixed(3) + ' vs ' + d15.toFixed(3));
  assert.ok(d5 < d15 - .15, 'the less stamina left, the stronger the return swim: 15% ' + d15.toFixed(3) + ' vs 5% ' + d5.toFixed(3));
}
{
  // 12b 最后挣扎：体力<20% 先提示“往回游”并排定第一次挣扎；约 1 秒多后开始一次 0.55 秒的挣扎（不占随机序列的固定节拍）。
  const { engine, state } = setup();
  startFight(engine, state, { id: 2, kg: 6 });
  const S = state.S;
  Object.assign(S, { swim: 'pull', rushing: false, age: 3, nextRun: 999, turnAt: 999, restTime: 9, stamina: 15, gaspAt: 0, gasp: 0, wearyNote: false });
  S.age += DT; engine.advanceFish(DT);
  assert.ok(S.wearyNote, 'first frame under 20% sets the weary flag');
  assert.ok(S.notice.includes('往回游'), 'weary notice tells the player the fish is swimming back: ' + S.notice);
  assert.ok(S.gasp === 0 && S.gaspAt > S.age + 1, 'first gasp is scheduled a moment later, not instantly');
  let firstAt = -1, gaspFrames = 0;
  for (let i = 0; i < 120; i++) {
    S.age += DT; engine.advanceFish(DT);
    if (S.gasp > 0) { gaspFrames++; if (firstAt < 0) firstAt = S.age; }
  }
  assert.ok(firstAt > 4.0 && firstAt < 4.4, 'first gasp should start about 1.15 s after dropping under 20%: ' + firstAt.toFixed(3));
  assert.ok(gaspFrames >= 30 && gaspFrames <= 36, 'a gasp lasts about 0.55 s and is not retriggered while active: ' + gaspFrames);
  assert.equal(S.pulse, 1, 'gasp triggers the fish pulse cue on the first frame');
  // 挣扎期间：张力被顶高、鱼短暂往外顶一下（同样条件下对比无挣扎）。
  const struggle = (gasp) => {
    const o = setup();
    startFight(o.engine, o.state, { id: 2, kg: 6 });
    const T = o.state.S;
    Object.assign(T, { swim: 'pull', rushing: false, tension: 40, aim: 0, aimCenter: 0, command: 0, power: 0, stamina: 15, gasp, age: 5, nextRun: 999, turnAt: 999, restTime: 9 });
    const d0 = T.distance;
    for (let i = 0; i < 6; i++) { T.age += DT; T.nextRun = 999; T.turnAt = 999; o.engine.pullFish(DT); }
    return { tension: T.tension, dd: T.distance - d0 };
  };
  const calm = struggle(0), jerk = struggle(.55);
  assert.ok(jerk.tension > calm.tension + 1.5, 'gasp pushes tension up for a moment: ' + calm.tension.toFixed(1) + ' vs ' + jerk.tension.toFixed(1));
  assert.ok(jerk.dd > calm.dd + .08, 'gasp briefly drags the fish outward: ' + calm.dd.toFixed(3) + ' vs ' + jerk.dd.toFixed(3));
}
{
  // 12c A 加速收线：力竭后同样满转 3 帧，越远收得越快（30m+ ×6、10m+ ×4、3m+ ×2、3m 内 ×1）。
  const drop = (d) => {
    const { engine, state } = setup();
    startFight(engine, state, { id: 2, kg: 6 });
    const S = state.S;
    Object.assign(S, { stamina: 0, distance: d, finished: false, power: 1, command: 1, coast: 0 });
    for (let i = 0; i < 3; i++) engine.tickFight(DT);
    return d - S.distance;
  };
  const r45 = drop(45), r25 = drop(25), r8 = drop(8), r2 = drop(2.5);
  assert.ok(Math.abs(r45 / r2 - 6) < .25, '30m+ reels 6x: ratio ' + (r45 / r2).toFixed(2));
  assert.ok(Math.abs(r25 / r2 - 4) < .2, '10-30m reels 4x: ratio ' + (r25 / r2).toFixed(2));
  assert.ok(Math.abs(r8 / r2 - 2) < .15, '3-10m reels 2x: ratio ' + (r8 / r2).toFixed(2));
}
{
  // 12d B 惯性收线：满转把惯性充满，松手后渔轮靠惯性继续收线，距离继续缩短；不蓄惯性则松手即停。
  const run = (charge, brake) => {
    const { engine, state } = setup();
    startFight(engine, state, { id: 2, kg: 6 });
    const S = state.S;
    Object.assign(S, { stamina: 0, distance: 20, finished: false, power: 1, command: 1, coast: 0 });
    for (let i = 0; i < 18; i++) engine.tickFight(DT);
    const charged = S.coast, dPeak = S.distance;
    S.command = brake ? -1 : 0;
    if (!charge) { S.coast = 0; S.power = 0; }
    const d0 = S.distance;
    for (let i = 0; i < 30; i++) engine.tickFight(DT);
    return { charged, dPeak, coast: S.coast, drop: d0 - S.distance, fromPeak: dPeak - S.distance };
  };
  const coasting = run(true, false), idle = run(false, false), braking = run(true, true);
  assert.ok(coasting.charged > .9, 'full winding charges the coast: ' + coasting.charged.toFixed(3));
  assert.ok(coasting.drop > 3, 'after letting go the reel keeps paying in line: ' + coasting.drop.toFixed(2));
  assert.ok(idle.drop === 0 && idle.coast === 0, 'without charged inertia the reel stops when released: ' + idle.drop);
  assert.ok(coasting.coast > .2 && coasting.coast < coasting.charged, 'coast decays gradually: ' + coasting.coast.toFixed(3));
  assert.ok(braking.coast < coasting.coast - .25, 'counter-clockwise winding acts as a brake: free ' + coasting.coast.toFixed(3) + ' vs brake ' + braking.coast.toFixed(3));
  assert.ok(braking.drop < coasting.drop, 'braking shortens the coasting roll: ' + braking.drop.toFixed(2) + ' vs ' + coasting.drop.toFixed(2));
  // 靠惯性把鱼收到 .6 米内也能直接提鱼出水（不用一直按住）。
  const { engine, state } = setup();
  startFight(engine, state, { id: 2, kg: 6 });
  const S = state.S;
  Object.assign(S, { stamina: 0, distance: .62, finished: false, power: 0, command: 0, coast: .8 });
  engine.tickFight(DT);
  assert.equal(S.finished, true, 'coasting into .6 m starts the lift without holding the reel');
  assert.ok(S.distance <= .6001, 'lift starts at the close-in distance: ' + S.distance);
}

// --- 13. 鱼种行为分化：style 8 跃水洗鳃 / 9 打桩钻底 / 10 直线暴冲 / 11 横走吸附 ---------
{
  const idOf = n => species.findIndex(s => s.name === n);
  const bass = idOf('大口黑鲈'), carp = idOf('鲤鱼'), grass = idOf('草鱼'), crab = idOf('帝王蟹'), koi = idOf('金色鲤鱼'), crucian = idOf('鲫鱼');
  assert.ok(bass >= 0 && carp >= 0 && grass >= 0 && crab >= 0 && koi >= 0 && crucian >= 0, 'anchor species exist');
  assert.equal(species[bass].style, 8, '大口黑鲈 is a leaper');
  assert.equal(species[carp].style, 9, '鲤鱼 is a digger');
  assert.equal(species[grass].style, 10, '草鱼 is a sprinter');
  assert.equal(species[crab].style, 11, '帝王蟹 is a sculler');
  assert.equal(species[crucian].style, 0, '鲫鱼 keeps the old style');
  const counts = [0, 0, 0, 0];
  for (const sp of species) {
    const st = sp.style ?? 0;
    assert.ok(st >= 0 && st <= 11, sp.name + ' style in 0..11: ' + st);
    if (st >= 8) counts[st - 8]++;
  }
  assert.ok(counts.every(c => c >= 30), 'every new style has a broad roster: ' + counts.join('/'));
  // 13a 各性情的基础参数：耐力倍率、体型力量系数写进 S（同重量对比金色鲤鱼 style 7 的旧系数 1）。
  const stat = (id, kg) => { const { engine, state } = setup(); startFight(engine, state, { id, kg }); return state.S; };
  const sGrass = stat(grass, 6), sKoi = stat(koi, 6);
  assert.ok(Math.abs(sGrass.endurance / sKoi.endurance - .78) < 1e-9, '草鱼 sprinter endurance x0.78: ' + (sGrass.endurance / sKoi.endurance).toFixed(3));
  assert.ok(Math.abs(sGrass.effort / sKoi.effort - 1.08 / 1.12) < 1e-9, '草鱼 sprinter effort x1.08 (vs 金色鲤鱼 style 7 x1.12): ' + (sGrass.effort / sKoi.effort).toFixed(3));
  const sCrab = stat(crab, 12), sKoi12 = stat(koi, 12);
  assert.ok(Math.abs(sCrab.endurance / sKoi12.endurance - 1.09) < 1e-9, '帝王蟹 sculler endurance x1.09: ' + (sCrab.endurance / sKoi12.endurance).toFixed(3));
  assert.ok(sCrab.profile[5] > .4 && sCrab.profile[4] === 0, 'sculler digs, never leaps');
}
{
  // 13b 洗鳃：冲刺中段跃水一次，跃水瞬间顶高张力；落水时竿尖没压住方向带会被甩松线并带走一截。
  const id = species.findIndex(s => s.name === '大口黑鲈');
  const run = (brace) => {
    const { engine, state } = setup();
    // 固定随机序列：有/没压住竿尖两条时间线必须完全一致，才可只比较跃水惩罚。
    sandbox.__rand = vm.runInContext('Math.random', sandbox);
    vm.runInContext('Math.random=()=>0.5', sandbox);
    try {
      startFight(engine, state, { id, kg: 3 });
      const S = state.S;
      Object.assign(S, { swim: 'warn', paceAge: 9, runWarning: .5, fake: false, runs: 0, stamina: 60 });
      engine.advanceFish(DT); // warn -> rush
      assert.equal(S.swim, 'rush');
      assert.equal(S.leapDone, false, 'every rush schedules one leap for a leaper');
      let frames = 0;
      while (S.leap <= 0 && frames++ < 200) { S.age += DT; engine.advanceFish(DT); }
      assert.ok(S.leap > 0, 'leap triggers during the run');
      assert.ok(S.notice.includes('洗鳃'), 'leap cues the player: ' + S.notice);
      const d0 = S.distance, slack0 = S.slack;
      for (let i = 0; i < 60 && S.leap > 0; i++) {
        S.aim = brace ? S.aimCenter : S.aimCenter + (S.aimCenter <= 0 ? .9 : -.9);
        S.age += DT; engine.advanceFish(DT);
      }
      return { dd: S.distance - d0, dslack: S.slack - slack0 };
    } finally { vm.runInContext('Math.random=__rand', sandbox); }
  };
  const held = run(true), loose = run(false);
  assert.ok(held.dslack <= 0, 'holding the rod on the band rides out the leap: ' + held.dslack.toFixed(2));
  assert.ok(loose.dslack >= .45, 'an unbraced leap shakes the line loose: slack +' + loose.dslack.toFixed(2));
  assert.ok(loose.dd - held.dd > .3, 'an unbraced leap lets the fish take extra line: +' + (loose.dd - held.dd).toFixed(2) + 'm');
  // 跃水瞬间的张力顶升：同样条件下带 S.leap 的 pullFish 张力更高。
  const tensionAfter = (leap) => {
    const { engine, state } = setup();
    startFight(engine, state, { id, kg: 3 });
    const S = state.S;
    Object.assign(S, { swim: 'rush', rushing: true, paceAge: .1, runLength: 4, runForce: 1, runFeed: .4, tension: 45, aim: 0, aimCenter: 0, command: 0, power: 0, stamina: 60, nextRun: 999, turnAt: 999, dashSolved: false, given: 0, braceTime: 0, leap, leapDone: true, drift: 0 });
    for (let i = 0; i < 6; i++) { S.age += DT; engine.pullFish(DT); }
    return S.tension;
  };
  const t0 = tensionAfter(0), t1 = tensionAfter(.5);
  assert.ok(t1 > t0 + 2, 'leap pushes tension up for a moment: ' + t0.toFixed(1) + ' vs ' + t1.toFixed(1));
  // 旧 8 类鱼不洗鳃：profile 第 5 列为 0。
  const g = setup(); startFight(g.engine, g.state, { id: species.findIndex(s => s.name === '鲫鱼'), kg: .5 });
  assert.equal(g.state.S.profile[4] || 0, 0, 'legacy fish never leap');
}
{
  // 13c 打桩：9/11 类鱼首次冲刺后可能贴底不动——计时暂停、张力持续被顶高、收线几乎收不动。
  const id = species.findIndex(s => s.name === '鲤鱼');
  const { engine, state } = setup();
  startFight(engine, state, { id, kg: 5 });
  const S = state.S;
  assert.ok(S.profile[5] >= .4, 'carp is a digger');
  Object.assign(S, { swim: 'return', paceAge: 9, restTime: 0, runs: 1, dig: 0, nextRun: S.age + .2, turnAt: S.age + .2 });
  sandbox.__rand = vm.runInContext('Math.random', sandbox);
  vm.runInContext('Math.random=()=>0.01', sandbox);
  S.age += DT; engine.advanceFish(DT); // return -> pull triggers dig
  vm.runInContext('Math.random=__rand', sandbox);
  assert.equal(S.swim, 'pull');
  assert.ok(S.dig > .8, 'dig starts on the pull stage: ' + S.dig.toFixed(2));
  assert.ok(S.notice.includes('打桩'), 'dig cues the player: ' + S.notice);
  const nextRun0 = S.nextRun, turnAt0 = S.turnAt, dig0 = S.dig;
  S.age += DT; engine.advanceFish(DT);
  assert.ok(S.nextRun > nextRun0 && S.turnAt > turnAt0 && S.dig < dig0, 'dig pauses the run/turn clock and counts down');
  // 打桩 vs 正常：同样不控竿 0.2 秒，打桩时张力更高。
  const drift = (dig) => {
    const o = setup(); startFight(o.engine, o.state, { id, kg: 5 });
    const T = o.state.S;
    Object.assign(T, { swim: 'pull', rushing: false, tension: 48, aim: 0, aimCenter: 0, command: 0, power: 0, stamina: 60, nextRun: 999, turnAt: 999, restTime: 9, dig, leap: 0, drift: 0 });
    for (let i = 0; i < 12; i++) { T.age += DT; T.nextRun = 999; T.turnAt = 999; o.engine.pullFish(DT); }
    return T.tension - 48;
  };
  const free = drift(0), dug = drift(.8);
  assert.ok(dug > free + 1.5, 'digging adds steady tension: ' + free.toFixed(1) + ' vs ' + dug.toFixed(1));
  // 打桩时按住收线：鱼几乎不被收近（正常状态明显靠近）。
  const reelIn = (dig) => {
    const o = setup(); startFight(o.engine, o.state, { id, kg: 5 });
    const T = o.state.S;
    Object.assign(T, { swim: 'pull', rushing: false, tension: 40, aim: 0, aimCenter: 0, command: 1, power: 1, stamina: 60, nextRun: 999, turnAt: 999, restTime: 9, dig, leap: 0, drift: 0 });
    const d0 = T.distance;
    for (let i = 0; i < 8; i++) { T.age += DT; T.nextRun = 999; T.turnAt = 999; o.engine.pullFish(DT); }
    return d0 - T.distance;
  };
  const pullFree = reelIn(0), pullDug = reelIn(.8);
  assert.ok(pullFree > .05, 'control: reeling without dig gains line: ' + pullFree.toFixed(3));
  assert.ok(pullDug < pullFree * .35, 'digging nearly stops line gain: ' + pullFree.toFixed(3) + 'm vs ' + pullDug.toFixed(3) + 'm');
}
{
  // 13d 直线暴冲：冲刺更长更猛（时长×1.45、力量×1.24 档），耐力更短（×0.78），不洗鳃不打桩。
  const grass = species.findIndex(s => s.name === '草鱼'), char = species.findIndex(s => s.name === '虹鳟');
  const rushOf = (id) => {
    const { engine, state } = setup();
    startFight(engine, state, { id, kg: 6 });
    const S = state.S;
    Object.assign(S, { swim: 'warn', paceAge: 9, runWarning: .5, fake: false, runs: 0, stamina: 60 });
    sandbox.__rand = vm.runInContext('Math.random', sandbox);
    vm.runInContext('Math.random=()=>0.5', sandbox);
    engine.advanceFish(DT);
    vm.runInContext('Math.random=__rand', sandbox);
    assert.equal(S.swim, 'rush');
    return { len: S.runLength, force: S.runForce, S };
  };
  const a = rushOf(grass), b = rushOf(char);
  assert.ok(Math.abs(a.len / b.len - 1.45 / .92) < .01, 'sprinter run is stretched x1.45 vs leaper x0.92: ' + (a.len / b.len).toFixed(3));
  assert.ok(a.force > b.force * 1.1, 'sprinter run is stronger: ' + a.force.toFixed(2) + ' vs ' + b.force.toFixed(2));
  assert.equal(a.S.dig, 0, 'sprinter never digs');
  assert.equal(a.S.profile[4] || 0, 0, 'sprinter never leaps');
  assert.ok(a.S.runStretch > 1.4 && b.S.runStretch < 1, 'run stretch stored on S');
}
{
  // 13e 横走吸附：11 类横向摆幅大（tempo 高）、冲刺间隔长、靠打桩与耐力消耗人。
  const id = species.findIndex(s => s.name === '帝王蟹');
  const { engine, state } = setup();
  startFight(engine, state, { id, kg: 12 });
  const S = state.S;
  const base = setup(); startFight(base.engine, base.state, { id: species.findIndex(s => s.name === '金色鲤鱼'), kg: 12 });
  assert.ok(S.tempo > base.state.S.tempo * 1.1, 'sculler swings sideways faster than legacy: ' + S.tempo.toFixed(2) + ' vs ' + base.state.S.tempo.toFixed(2));
  assert.ok(S.profile[0] > base.state.S.profile[0] * 1.15, 'sculler runs less often (longer gap between runs)');
  for (const n of ['大王酸浆鱿', '大章鱼', '澳洲斑点鳐', '太平洋庸鲽', '带鱼']) {
    assert.equal(species.find(s => s.name === n).style, 11, n + ' is a sculler');
  }
  for (const n of ['褐鳟', '大西洋鲑', '西伯利亚鲟', '虹鳟']) assert.equal(species.find(s => s.name === n).style, 8, n + ' is a leaper');
  for (const n of ['青鱼', '鞍带石斑鱼', '鲶鱼', '真鲷']) assert.equal(species.find(s => s.name === n).style, 9, n + ' is a digger');
  for (const n of ['鲢鱼', '黄鳍金枪鱼', '剑鱼', '大白鲨', '翘嘴鲌']) assert.equal(species.find(s => s.name === n).style, 10, n + ' is a sprinter');
}
{
  // 13f 全鱼库 300 种：每条鱼都能进入遛鱼并带齐新字段（新鱼用新性情不会崩）。
  for (let id = 0; id < species.length; id++) {
    const { engine, state } = setup();
    startFight(engine, state, { id, kg: species[id].max });
    const S = state.S;
    assert.ok(S.profile && S.profile.length >= 4, species[id].name + ' profile');
    assert.ok(S.runStretch > .8 && S.runStretch < 1.6, species[id].name + ' runStretch ' + S.runStretch);
    assert.ok(isFinite(S.effort) && S.effort > 0 && isFinite(S.endurance) && S.endurance > 0, species[id].name + ' effort/endurance');
    assert.equal(S.leap, 0); assert.equal(S.dig, 0);
  }
}

console.log('fight.test.cjs: all assertions passed');

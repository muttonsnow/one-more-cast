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
for (const f of ['utils.js', 'data.js', 'icons.js', 'species.js', 'fight.js']) {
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
function freshGame({ total = 5, gear = {}, parts = [], drag, perks = [] } = {}) {
  const store = { P: { total, gear: { ...gear }, parts: [...parts], drag }, E: { perks, season: '夏', kind: 0, caught: 0 }, S: {} };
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
    releaseLine: () => log.push('release'),
    toast: html => log.push('toast:' + html.replace(/<[^>]+>/g, '')),
    land: () => log.push('land'),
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

// --- 3. QTE: one upward swipe through the green zone hooks the fish; power sets initial damage ---
{
  const { engine, state, log } = setup();
  const S = state.S;
  Object.assign(S, { phase: 'submerged', age: .1, limit: 1, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  engine.beginBite();
  assert.equal(S.phase, 'bite');
  assert.ok(S.q && S.q.hits === 0);
  let swipes = 0;
  for (let i = 0; i < 600 && S.phase === 'bite'; i++) {
    S.age += DT; engine.moveQTE(DT);
    const q = S.q;
    if (S.age >= q.armed && S.age >= q.blocked && Math.abs(q.point - q.center) <= q.half * .55) { engine.beginSwipe(); engine.swipeMove(.6); engine.releaseSwipe(.6); swipes++; }
  }
  assert.equal(S.phase, 'fight');
  assert.equal(swipes, 1);
  assert.ok(S.stamina > 0 && S.stamina < 100);
  assert.ok(log.includes('audio:strike'));
  assert.ok(S.notice.includes('提竿') && S.notice.endsWith('！'), 'strike notice should be a qualitative cue: ' + S.notice);
  assert.ok(!/\d/.test(S.notice) && !S.notice.includes('暴击') && !S.notice.includes('体力'), 'strike notice must not show numbers or crit wording: ' + S.notice);
  // timing also counts when the marker sweeps through the zone while finger is already down
  {
    const { engine: e4, state: st4 } = setup();
    const S4 = st4.S;
    Object.assign(S4, { phase: 'submerged', age: .1, limit: 1, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
    e4.beginBite();
    S4.age += .3; e4.moveQTE(.3);
    for (let i = 0; i < 240 && Math.abs(S4.q.point - S4.q.center) <= S4.q.half + .08; i++) { S4.age += DT; e4.moveQTE(DT); }
    assert.ok(Math.abs(S4.q.point - S4.q.center) > S4.q.half + .08);
    e4.beginSwipe();
    assert.equal(S4.q.swipe.wasInZone, false);
    for (let i = 0; i < 240 && !S4.q.swipe.wasInZone; i++) { S4.age += DT; e4.moveQTE(DT); }
    assert.equal(S4.q.swipe.wasInZone, true, 'marker passing through the green zone counts during a swipe');
    e4.releaseSwipe(.5);
    assert.equal(S4.phase, 'fight');
  }
  // swipe power scales initial stamina damage: stronger swipe -> lower starting stamina
  {
    const strikeWith = power => {
      const g = setup(), sg = g.state.S;
      Object.assign(sg, { phase: 'submerged', age: .1, limit: 1, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
      g.engine.beginBite();
      for (let i = 0; i < 600 && Math.abs(sg.q.point - sg.q.center) > sg.q.half * .55; i++) { sg.age += DT; g.engine.moveQTE(DT); }
      assert.ok(Math.abs(sg.q.point - sg.q.center) <= sg.q.half * .55);
      g.engine.beginSwipe(); g.engine.releaseSwipe(power);
      assert.equal(sg.phase, 'fight');
      return { stamina: sg.stamina, notice: sg.notice, engine: g.engine, pulse: sg.pulse, spark: sg.spark, kick: sg.q ? sg.q.kickPower : null };
    };
    const weak = strikeWith(0), strong = strikeWith(1);
    assert.equal(weak.stamina, 100 - 4);
    assert.equal(strong.stamina, 100 - 14);
    assert.equal(strong.engine.hookDamage(1), 14);
    assert.equal(strong.engine.hookDamage(0), 4);
    assert.equal(strong.engine.hookDamage(.5), 9);
    // 每次上滑松手都会记录该次力度，竿梢据此上拉（0 力度也会落一次记录）
    assert.equal(weak.kick, 0);
    assert.equal(strong.kick, 1);
    assert.ok(weak.notice.includes('提竿成功') && !/\d/.test(weak.notice), weak.notice);
    assert.ok(strong.notice.includes('完美提竿') && !/\d/.test(strong.notice), strong.notice);
    assert.ok(strong.pulse > weak.pulse && strong.spark > weak.spark, 'stronger swipe should drive stronger visual feedback');
  }
  // a swipe that never crosses the green zone is rejected without changing phase
  const { engine: e2, state: st2, log: log2 } = setup();
  const S2 = st2.S;
  Object.assign(S2, { phase: 'submerged', age: .1, limit: 1, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: 0, tries: 1 });
  e2.beginBite();
  S2.age += .5; e2.moveQTE(.5);
  for (let i = 0; i < 120 && Math.abs(S2.q.point - S2.q.center) <= S2.q.half + .015; i++) { S2.age += DT; e2.moveQTE(DT); }
  e2.beginSwipe(); e2.releaseSwipe(.7);
  assert.equal(S2.q.hits, 0);
  assert.equal(S2.q.miss, 1);
  assert.equal(S2.phase, 'bite');
  assert.equal(S2.q.feedback, '滑块没经过绿区，再滑一次');
  assert.ok(log2.includes('audio:tap'));
  // three wild swipes lose the bite
  const { engine: e3, state: st3, log: log3 } = setup();
  const S3 = st3.S;
  Object.assign(S3, { phase: 'submerged', age: .1, limit: 1, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: 0, tries: 1 });
  e3.beginBite();
  for (let k = 0; k < 3; k++) {
    S3.age += .5; e3.moveQTE(.5);
    for (let i = 0; i < 120 && Math.abs(S3.q.point - S3.q.center) <= S3.q.half + .015; i++) { S3.age += DT; e3.moveQTE(DT); }
    e3.beginSwipe(); e3.releaseSwipe(.7);
  }
  assert.equal(S3.q.hits, 0);
  assert.equal(S3.q.miss, 3);
  assert.ok(log3.includes('waitFish'));
  assert.ok(log3.some(x => x.includes('提竿没抓准')));
}

// --- 3b. big fish (≥5 kg) needs two successful in-zone strikes; small/medium one ---
{
  const needFor = kg => {
    const { engine, state } = setup();
    Object.assign(state.S, { phase: 'submerged', age: .1, limit: 1, fish: { id: 2, kg }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
    engine.beginBite();
    return state.S.q.need;
  };
  assert.equal(needFor(0.5), 1);
  assert.equal(needFor(4.99), 1);
  assert.equal(needFor(5), 2);
  assert.equal(needFor(18), 2);

  const { engine, state, log } = setup();
  const S = state.S;
  Object.assign(S, { phase: 'submerged', age: .1, limit: 1, fish: { id: 2, kg: 8 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  engine.beginBite();
  assert.equal(S.phase, 'bite');
  assert.equal(S.q.need, 2);
  assert.ok(S.limit > 3.9, 'big-fish QTE should allow extra time for the second strike: ' + S.limit);
  const waitZone = () => {
    for (let i = 0; i < 600; i++) {
      const q = S.q;
      if (S.age >= q.armed && S.age >= q.blocked && Math.abs(q.point - q.center) <= q.half * .55) return;
      S.age += DT; engine.moveQTE(DT);
    }
    throw new Error('never reached green zone');
  };
  waitZone();
  engine.beginSwipe(); engine.swipeMove(.5); engine.releaseSwipe(.5);
  assert.equal(S.phase, 'bite', 'one strike should not hook a big fish');
  assert.equal(S.q.hits, 1);
  assert.equal(S.q.damage, 9);
  assert.equal(S.q.kickPower, .5, 'each swipe release should record its power for the rod pull animation');
  assert.ok(S.q.kickAt <= S.age, 'swipe release time should be recorded');
  assert.ok(S.q.feedback.includes('补一竿'), S.q.feedback);
  assert.ok(!log.includes('phase:fight'), 'fight should not start after the first strike');
  waitZone();
  engine.beginSwipe(); engine.swipeMove(1); engine.releaseSwipe(1);
  assert.equal(S.phase, 'fight');
  assert.equal(S.q.hits, 2);
  assert.equal(S.q.damage, 23);
  assert.equal(S.stamina, 100 - 23, 'big fish opening stamina should subtract both strikes');
  assert.ok(S.notice.includes('补竿') && !/\d/.test(S.notice) && !S.notice.includes('暴击'), S.notice);
  assert.equal(log.filter(x => x === 'audio:strike').length, 1, 'strike sound only on the final strike');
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
  // 9c 线杯容量：细线浅杯 −3 米、韧线中杯 +2 米、粗线深杯 +5 米；收线速度 1.12 / 0.96 / 0.90
  {
    const cap = spool => { const { engine, state } = setup(spool ? { gear: { spool } } : {}); startFight(engine, state, { id: 0, kg: 0.5 }); return state.S.maxDistance; };
    const c0 = cap(undefined);
    assert.equal(cap('spoolA'), c0 - 3);
    assert.equal(cap('spoolB'), c0 + 2);
    assert.equal(cap('spoolC'), c0 + 5);
    const wind = spool => {
      const { engine, state } = setup({ gear: { spool } });
      startFight(engine, state, { id: 0, kg: 0.5 });
      const S = state.S; Object.assign(S, { swim: 'pull', rushing: false, tension: 40, aim: 0, aimCenter: 0, command: 1, power: 1, turnAt: 999, nextRun: 999 });
      const d0 = S.distance; for (let i = 0; i < 20; i++) { S.age += DT; engine.pullFish(DT); } return d0 - S.distance;
    };
    const fast = wind('spoolA'), normal = wind(undefined), slow = wind('spoolC');
    assert.ok(fast > normal && normal > slow, `reel speed should order thin < base < deep: ${fast} / ${normal} / ${slow}`);
  }
  // 9d 钩位：绿区半宽 qte 与起手优势 dmg
  {
    const halfFor = hook => {
      const { engine, state } = setup(hook ? { gear: { hook } } : {});
      Object.assign(state.S, { phase: 'submerged', age: .1, limit: 1, fish: { id: 2, kg: 6 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
      engine.beginBite();
      return state.S.q.half;
    };
    const base = halfFor(undefined);
    assert.ok(Math.abs(halfFor('hookB') - (base + .018)) < 1e-9, '中号韧钩 widens the green zone');
    assert.ok(Math.abs(halfFor('hookA') - (base + .006)) < 1e-9, '细刃小钩 slightly widens the green zone');
    assert.ok(Math.abs(halfFor('hookC') - (base - .006)) < 1e-9, '粗条大钩 narrows the green zone');
    const dmgFor = hook => {
      const { engine } = setup({ gear: { hook } });
      return [engine.hookDamage(0), engine.hookDamage(.5), engine.hookDamage(1)];
    };
    assert.deepEqual(dmgFor(undefined), [4, 9, 14]);
    assert.deepEqual(dmgFor('hookB'), [5, 10, 15]);
    assert.deepEqual(dmgFor('hookC'), [6, 11, 16]);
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

console.log('fight.test.cjs: all assertions passed');

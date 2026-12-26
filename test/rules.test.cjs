'use strict';
// Unit tests for the flow rules (src/rules.js) in plain Node.
// createRules(fx) only touches State.* and Math.random, so a stubbed State and fx let us
// drive every branch (cast, wait, approach, submerged, bite, fight, landed, escape,
// patrol encounter, paid pond fees) without a browser.
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const src = path.join(__dirname, '..', 'src');
const sandbox = { console, window: {}, setTimeout, clearTimeout, Date };
vm.createContext(sandbox);
for (const f of ['utils.js', 'data.js', 'icons.js', 'motion.js', 'species.js', 'rules.js']) {
  vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8'), sandbox, { filename: f });
}
sandbox.species = sandbox.window.species;
sandbox.bodyTier = sandbox.window.bodyTier;
const { createRules, species } = sandbox;
// 固定白天（中国时间 12:00），让夜晚/晨昏的鱼口修正不影响既有断言。
vm.runInContext('DayNight.setHour(12)', sandbox);
const { spots, traits, SIZE_CUTS } = vm.runInContext('({ spots, traits, SIZE_CUTS })', sandbox);
const vmMath = vm.runInContext('Math', sandbox);
const realRandom = vmMath.random;
let queue = [];
function setRandom(...values) { queue = values.slice() }
function restoreRandom() { vmMath.random = realRandom }
// Before each test: draw from `queue` in order, then repeat its last value.
function useQueue() { vmMath.random = () => queue.length > 1 ? queue.shift() : queue[0] }
assert.equal(typeof sandbox.document, 'undefined');
assert.equal(typeof sandbox.localStorage, 'undefined');

function blankP() {
  return {
    coins: 100, stock: [0, 4, 2, 1], bait: 0,
    bag: { '麦粉': 3, '玉米粉': 2, '虾粉': 1, '秘制香料': 0, '韧线纤维': 0, '润滑油': 0, '鱼骨': 0, '羽毛': 0, '软木': 0 },
    gear: { float: '', hook: '', spool: '', pad: '' }, parts: [], drag: 2, rod: 'hand',
    basket: [], records: {}, total: 0, muted: false,
  };
}
function setup(opts = {}) {
  const log = [];
  const store = { P: opts.P || blankP(), S: {}, E: null };
  const state = {
    get P() { return store.P }, set P(v) { store.P = v },
    get S() { return store.S },
    get E() { return store.E }, set E(v) { store.E = v },
    save() { log.push('save') },
    has(i) { return store.E.perks.includes(i) },
    current() { return store.S.phase },
  };
  const fight = {
    fishLoad: () => opts.load === undefined ? 0.5 : opts.load,
    tickFight: dt => log.push('tickFight:' + dt.toFixed(3)),
    moveQTE: dt => log.push('moveQTE:' + dt.toFixed(3)),
    beginBite: () => { log.push('beginBite'); if (store.S.hookFish) { store.S.phase = 'bite'; store.S.age = 0; } },
    finishLift: () => log.push('finishLift'),
    missBite: r => log.push('missBite:' + r),
  };
  const ui = { page: false, now: 0 };
  const fx = {
    inPage: () => ui.page,
    now: () => ui.now,
    clearControls: () => log.push('clear'),
    sync: () => log.push('sync'),
    showClimate: () => log.push('showClimate'),
    showCue: (k, v, l) => { log.push('showCue:' + k); if (k === 'lift') log.push('cue:' + v) },
    showEscape: () => log.push('showEscape'),
    showLanded: (f, record, flee) => log.push('showLanded:' + f.id + ':' + record + ':' + flee),
    toast: html => log.push('toast:' + html.replace(/<[^>]+>/g, '')),
    hideToast: () => log.push('hideToast'),
    audio: n => log.push('audio:' + n),
    buzz: () => log.push('buzz'),
    openPage: (k, arg) => { log.push('openPage:' + k); ui.lastPage = [k, arg] },
    offerTraits: () => log.push('offerTraits'),
    refreshBack: () => log.push('refreshBack'),
    fight: () => fight,
  };
  sandbox.State = state;
  return { state, store, log, fx, ui, rules: createRules(fx) };
}
function startGame(opts) {
  const g = setup(opts);
  setRandom(0.5);
  g.rules.enter(opts && opts.kind || 0, opts && opts.seed || 4242);
  return g;
}

// 同一尾鲫鱼、同一次随机抽样，核对四款漂和鱼钩叠加后的入口率。
{
  const bite = (float, roll, hook = '') => {
    const P = blankP();
    P.total = 2; P.gear.float = float; P.gear.hook = hook;
    const g = startGame({P});
    g.state.S.castingBait = 1;
    setRandom(0, roll, .4); useQueue();
    g.rules.approach();
    assert.equal(g.state.S.fish.id, 0);
    return g.state.S.willBite;
  };
  assert.equal(bite('', .925), true);
  assert.equal(bite('floatA', .90), false);
  assert.equal(bite('floatB', .925), false);
  assert.equal(bite('floatC', .97), true);
  assert.equal(bite('floatA', .97, 'hookA'), true);
  restoreRandom();
}

// --- 1. enter / resetState keep State.S identity and fill the new site -----------------
{
  const { state, log, rules } = setup();
  const S0 = state.S;
  setRandom(0.5);
  rules.enter(1, 123456);
  assert.equal(state.S, S0, 'State.S must keep its object identity');
  assert.equal(S0.phase, 'ready');
  assert.equal(S0.age, 0);
  assert.equal(S0.initial, 9);
  assert.equal(state.E.seed, 123456);
  assert.equal(state.E.kind, 1);
  assert.equal(state.E.site, spots[1][123456 % 5]);
  assert.equal(state.E.weather, '晴');
  assert.equal(state.E.nextCheck, 15);
  assert.equal(state.E.nextFee, 60);
  assert.equal(state.E.poor, false);
  assert.deepEqual(Array.from(log), ['clear', 'refreshBack', 'sync']);
  // paid pond may roll a poor (slow bite) pond from seeded(seed + 11)
  let poorSeen = false, normalSeen = false;
  for (let seed = 1; seed < 400 && !(poorSeen && normalSeen); seed++) {
    rules.enter(2, seed);
    if (state.E.poor) poorSeen = true; else normalSeen = true;
  }
  assert.ok(poorSeen && normalSeen, 'paid pond should have both poor and normal ponds');
  // resetState wipes leftovers in place
  state.S.extra = 1;
  rules.resetState(0.25);
  assert.equal(state.S.extra, undefined);
  assert.equal(state.S.aim, 0.25);
  assert.equal(state.S.target, 0.25);
}

// --- 2. cast: bait consumption, guards, save, pickup sound ----------------------------
{
  const { state, log, rules, ui } = startGame();
  rules.cast();
  assert.equal(state.S.phase, 'casting');
  assert.equal(state.S.limit, 0.82);
  assert.equal(rules.didCast, true);
  assert.equal(state.S.distance, 7 + Number(state.E.depth) * 0.54);
  assert.equal(state.S.initial, state.S.distance);
  assert.ok(log.includes('audio:pickup') && log.includes('save') && log.includes('hideToast'));
  // second cast is rejected while not ready
  const before = log.length;
  rules.cast();
  assert.equal(log.length, before);
  // open menu blocks casting
  const g2 = startGame(); g2.state.P.bait = 1; g2.state.P.stock[1] = 4;
  g2.ui.page = true;
  g2.rules.cast();
  assert.equal(g2.state.S.phase, 'ready');
  assert.equal(g2.state.P.stock[1], 4);
  // with bait selected one unit is taken from stock and carried into the cast
  g2.ui.page = false;
  g2.rules.cast();
  assert.equal(g2.state.P.stock[1], 3);
  assert.equal(g2.state.S.castingBait, 1);
  // full basket opens the basket page instead of casting
  const g3 = startGame();
  g3.state.P.basket = Array.from({ length: 32 }, () => ({ id: 0, kg: 0.2, price: 2 }));
  g3.rules.cast();
  assert.equal(g3.state.S.phase, 'ready');
  assert.equal(g3.ui.lastPage[0], 'basket');
  assert.ok(g3.log.some(x => x.startsWith('toast:') && x.includes('32 / 32')));
  // stale bait selection (empty stock) is cleared before casting
  const g4 = startGame();
  g4.state.P.bait = 2; g4.state.P.stock[2] = 0;
  g4.rules.cast();
  assert.equal(g4.state.P.bait, 0);
  assert.equal(g4.state.S.castingBait, 0);
}

// --- 3. waitFish: first-cast tutorial timing, bait/gear modifiers ----------------------
{
  const { state, log, rules } = startGame();
  rules.cast();
  assert.equal(state.S.biteLeft, 7, 'normal cast plans a 7 s wait until the float goes under');
  setRandom(0.5); useQueue();
  rules.waitFish();
  assert.equal(state.S.phase, 'waiting');
  assert.ok(Math.abs(state.S.limit - (7 - 1.75)) < 1e-9);
  assert.equal(state.S.landing, true);
  assert.ok(log.includes('showCue:watch'));
  // completed casts keep the same ~7 s target (the wait phase leaves 1.75 s for the last approach)
  state.P.total = 3; state.S.tries = 1; state.S.biteLeft = 0;
  rules.waitFish();
  assert.ok(Math.abs(state.S.limit - (7 - 1.75)) < 1e-9);
  // live bait is 0.56x faster, perk 0 is 0.65x faster
  state.S.biteLeft = 0; state.S.castingBait = 3;
  rules.waitFish();
  assert.ok(Math.abs(state.S.limit - (7 * 0.56 - 1.75)) < 1e-9);
  // 7 * 0.56 * 0.65 = 2.548 仍高于 2 秒下限
  state.S.biteLeft = 0; state.E.perks = [0];
  rules.waitFish();
  assert.ok(Math.abs(state.S.limit - (7 * 0.56 * 0.65 - 1.75)) < 1e-9);
  // poor pond is 3.7x slower
  state.S.biteLeft = 0; state.E.poor = true;
  rules.waitFish();
  assert.ok(Math.abs(state.S.limit - (7 * 0.56 * 0.65 * 3.7 - 1.75)) < 1e-9);
  state.S.biteLeft = 0; state.S.castingBait = 0; state.E.perks = [];
  rules.waitFish();
  assert.ok(Math.abs(state.S.limit - (7 * 3.7 - 1.75)) < 1e-9);
  restoreRandom();
}

// --- 4. approach: first bite is guaranteed, later ones are rolled ---------------------
{
  // starter account: first approach always bites
  const g = startGame();
  setRandom(0.999); useQueue();
  g.rules.approach();
  assert.equal(g.state.S.phase, 'approach');
  assert.equal(g.state.S.tries, 1);
  assert.equal(g.state.S.willBite, true);
  assert.ok(g.state.S.fish && g.state.S.fish.id >= 0 && g.state.S.fish.kg >= species[g.state.S.fish.id].min);
  const expected = 1.87 + 0.999 * 0.34 - 0.35 * 0.5;
  assert.ok(Math.abs(g.state.S.limit - expected) < 1e-9, 'limit ' + g.state.S.limit);
  // experienced account: bites only on the roll until the third approach
  const g2 = startGame({ P: Object.assign(blankP(), { total: 10 }) });
  setRandom(0.999); useQueue();
  g2.rules.approach();
  assert.equal(g2.state.S.tries, 1);
  assert.equal(g2.state.S.willBite, false);
  assert.equal(g2.state.S.limit, 0.73);
  g2.rules.approach();
  assert.equal(g2.state.S.tries, 2);
  assert.equal(g2.state.S.willBite, false);
  g2.rules.approach();
  assert.equal(g2.state.S.tries, 3);
  assert.equal(g2.state.S.willBite, true);
  assert.ok(g2.state.S.limit > 1.4);
  // a low roll succeeds immediately (细刃小钩 +9%, bait match adds +13%)
  const g3 = startGame({ P: Object.assign(blankP(), { total: 10, gear: { hook: 'hookA' } }) });
  g3.state.S.castingBait = 1;
  setRandom(0, 0.5);
  g3.rules.approach();
  let snapped = g3.state.S;
  assert.equal(snapped.willBite, true);
  // 粗条大钩 −6%：roll 0.93 时玉米饵配鲤鱼（84+13−6 = 91%）咬不住，基础钩（97%）咬得住
  const g4 = startGame({ P: Object.assign(blankP(), { total: 10, gear: { hook: 'hookC' } }) });
  g4.state.S.castingBait = 1;
  setRandom(0.5, 0.93);
  g4.rules.approach();
  assert.equal(g4.state.S.fish.id, 1, 'roll 0.5 should pick carp');
  assert.equal(g4.state.S.willBite, false, '粗条大钩 −6% should fail a 0.93 bite roll');
  const g5 = startGame({ P: Object.assign(blankP(), { total: 10 }) });
  g5.state.S.castingBait = 1;
  setRandom(0.5, 0.93);
  g5.rules.approach();
  assert.equal(g5.state.S.willBite, true, '基础钩 with matching bait should pass the same 0.93 roll');
  restoreRandom();
}

// --- 6. chooseFish / fishPool / makeFish ------------------------------------------------
{
  const g = startGame();
  g.state.E.season = '夏'; g.state.E.kind = 0;
  assert.deepEqual(Array.from(g.rules.fishPool()), [0, 1, 2, 3, 5, 6, 7]);
  g.state.E.kind = 1;
  assert.ok(g.rules.fishPool().includes(4));
  g.state.E.season = '冬'; g.state.E.kind = 0;
  assert.deepEqual(Array.from(g.rules.fishPool()), [0, 1, 3, 5, 7]);
  // Math.random() = 0 picks the first candidate, ~1 picks the last positive weight
  g.state.E.season = '夏'; g.state.E.kind = 0;
  setRandom(0); useQueue();
  assert.equal(g.rules.chooseFish(0), 0);
  setRandom(0.99999999); useQueue();
  assert.equal(g.rules.chooseFish(0), 7);
  // golden koi weight is 6x with perk 3; matching bait doubles its species weight
  let golden = 0, goldenPerk = 0, carpBait = 0, carpPlain = 0;
  const rnd = (() => { let a = 12345; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } })();
  vmMath.random = rnd;
  for (let i = 0; i < 4000; i++) { if (g.rules.chooseFish(0) === 7) golden++; if (g.rules.chooseFish(1) === 1) carpBait++; if (g.rules.chooseFish(0) === 1) carpPlain++; }
  g.state.E.perks = [3];
  for (let i = 0; i < 4000; i++) if (g.rules.chooseFish(0) === 7) goldenPerk++;
  assert.ok(goldenPerk > golden * 2, `perk 3 should make golden koi much more common (${golden} -> ${goldenPerk})`);
  assert.ok(carpBait > carpPlain * 1.3, `corn bait should boost carp (${carpPlain} -> ${carpBait})`);
  g.state.E.perks = [];
  // makeFish: bounds, rounding, bite-size perk and paid pond skew
  setRandom(0); useQueue();
  let f = g.rules.makeFish(1);
  assert.equal(f.kg, 0.35);
  assert.equal(f.price, Math.round(0.35 * 8));
  setRandom(1); useQueue();
  f = g.rules.makeFish(1);
  assert.equal(f.kg, 12);
  assert.equal(f.price, Math.round(12 * 8));
  f = g.rules.makeFish(1, 5);
  assert.ok(f.kg >= 5 && f.kg <= 12);
  setRandom(0.5);
  const mid = g.rules.makeFish(1).kg;
  g.state.E.kind = 2;
  const paid = g.rules.makeFish(1).kg;
  g.state.E.kind = 0; g.state.E.perks = [7];
  const deep = g.rules.makeFish(1).kg;
  g.state.E.perks = [6];
  const rich = g.rules.makeFish(1).price;
  g.state.E.perks = [];
  // smaller exponent => heavier fish: paid pond 2.25 and deep-water perk 1.5 both beat the 3.0 baseline
  assert.ok(paid > mid && deep > paid, `exponents: mid ${mid} < paid ${paid} < deep ${deep}`);
  assert.ok(rich > Math.round(g.rules.makeFish(1).kg * 8), 'perk 6 should raise the price by 30%');
  restoreRandom();
}

// --- 7. land / keep / escaped -----------------------------------------------------------
{
  // normal landing, no slip
  const g = startGame({ P: Object.assign(blankP(), { total: 2 }) });
  Object.assign(g.state.S, { phase: 'fight', age: 1, stamina: 0, finished: true, finishTime: 0.7, fish: { id: 1, kg: 3.2, price: 26 } });
  setRandom(0.9); useQueue();
  g.rules.land();
  assert.equal(g.state.S.phase, 'landed');
  assert.equal(g.state.S.slip, false);
  assert.equal(g.state.S.distance, 0);
  assert.ok(g.log.includes('audio:land') && g.log.includes('buzz'));
  assert.ok(g.log.includes('showLanded:1:true:false'), 'first catch of a species is a record');
  // guards: wrong phase / not tired / not finished / too early
  for (const broken of [{ phase: 'ready' }, { phase: 'landed' }, { stamina: 10 }, { finished: false }, { finishTime: 0.5 }]) {
    const g2 = startGame({ P: Object.assign(blankP(), { total: 2 }) });
    const s = { phase: 'fight', age: 1, stamina: 0, finished: true, finishTime: 0.7, fish: { id: 1, kg: 3.2, price: 26 }, ...broken };
    Object.assign(g2.state.S, s);
    const n = g2.log.length;
    g2.rules.land();
    assert.equal(g2.log.slice(n).some(x => x.startsWith('showLanded')), false, JSON.stringify(broken));
  }
  // slip: tiny random roll makes the fish thrash free on the bank
  const gs = startGame({ P: Object.assign(blankP(), { total: 2, records: { 1: 2 } }) });
  Object.assign(gs.state.S, { phase: 'fight', age: 1, stamina: 0, finished: true, finishTime: 0.7, fish: { id: 1, kg: 3.2, price: 26 } });
  setRandom(0); useQueue();
  gs.rules.land();
  assert.equal(gs.state.S.slip, true);
  assert.ok(gs.log.includes('showLanded:1:true:true'), 'slip is reported to the panel');
  // 提前脱手只有千分之一的概率：0.2% 的随机数不再脱手
  const gs2 = startGame({ P: Object.assign(blankP(), { total: 2, records: { 1: 2 } }) });
  Object.assign(gs2.state.S, { phase: 'fight', age: 1, stamina: 0, finished: true, finishTime: 0.7, fish: { id: 1, kg: 3.2, price: 26 } });
  setRandom(0.002); useQueue();
  gs2.rules.land();
  assert.equal(gs2.state.S.slip, false, 'early slip is a 1/1000 roll');
  // let the slipped fish go: after 1.4 s it becomes escaped and the escape art is shown
  const ge = startGame({ P: Object.assign(blankP(), { total: 2 }) });
  Object.assign(ge.state.S, { phase: 'fight', age: 1, stamina: 0, finished: true, finishTime: 0.7, fish: { id: 1, kg: 3.2, price: 26 } });
  setRandom(0); useQueue();
  ge.rules.land();
  setRandom(0.5); useQueue();
  for (let i = 0; i < 90; i++) ge.rules.tick(1 / 60);
  assert.equal(ge.state.S.phase, 'escaped');
  assert.ok(ge.log.includes('audio:splash') && ge.log.includes('showEscape'));
  // hold timeout: a fish kept in hand too long struggles and escapes;
  // putting it in the basket before the timeout still works.
  {
    const gh = startGame({ P: Object.assign(blankP(), { total: 2 }) });
    Object.assign(gh.state.S, { phase: 'fight', age: 1, stamina: 0, finished: true, finishTime: 0.7, fish: { id: 1, kg: 3.2, price: 26 } });
    setRandom(0.9); useQueue();
    gh.rules.land();
    const S = gh.state.S;
    assert.equal(S.slip, false, 'normal landing should not start as a random slip');
    assert.equal(S.escapeAt, 60, 'a fish kept in hand escapes exactly after 1 minute');
    assert.ok(S.struggleAt === S.escapeAt - 1.5, 'hold timeout timeline');
    const dt = 1 / 60;
    // still held after the warning, and the struggle cue has fired
    while (S.age < S.struggleAt + 0.1) gh.rules.tick(dt);
    assert.equal(S.phase, 'landed');
    assert.ok(S.struggled && gh.log.includes('audio:flop'), 'struggle cue should fire before the fish escapes');
    // the catch remains available until escapeAt
    while (S.age < S.escapeAt - 0.02) gh.rules.tick(dt);
    assert.equal(S.phase, 'landed');
    while (S.age < S.escapeAt + 0.05) gh.rules.tick(dt);
    assert.equal(S.phase, 'escaped');
    assert.ok(gh.log.includes('audio:splash') && gh.log.includes('showEscape'));
    assert.ok(!gh.log.some(x => x.startsWith('showLanded') && x.endsWith(':true')), 'hold timeout is not a random slip at landing');
    // keeping during the struggle (before the timeout) still saves the fish
    const gk2 = startGame({ P: Object.assign(blankP(), { total: 2 }) });
    Object.assign(gk2.state.S, { phase: 'fight', age: 1, stamina: 0, finished: true, finishTime: 0.7, fish: { id: 1, kg: 3.2, price: 26 } });
    setRandom(0.9); useQueue();
    gk2.rules.land();
    const S2 = gk2.state.S;
    while (S2.age < S2.struggleAt + 0.3) gk2.rules.tick(dt);
    assert.equal(S2.phase, 'landed');
    gk2.rules.keep();
    assert.equal(S2.phase, 'ready');
    assert.equal(gk2.state.P.basket.length, 1);
  }
  // keep: while slipped nothing happens; otherwise records, basket, totals, milestone offer
  const gk = startGame({ P: Object.assign(blankP(), { total: 2 }) });
  Object.assign(gk.state.S, { phase: 'landed', age: 0.3, slip: true, fish: { id: 1, kg: 3.2, price: 26 }, aim: 0 });
  gk.rules.keep();
  assert.equal(gk.state.P.total, 2);
  gk.state.S.slip = false;
  gk.rules.keep();
  assert.equal(gk.state.P.total, 3);
  assert.equal(gk.state.P.records[1], 3.2);
  assert.equal(gk.state.P.basket[0].kg, 3.2);
  assert.equal(gk.state.E.caught, 1);
  assert.equal(gk.state.S.phase, 'ready', 'keeping the fish stows the line');
  assert.ok(gk.log.includes('save'));
  // third fish of the trip offers a trait choice when perks remain
  gk.state.E.caught = 2;
  Object.assign(gk.state.S, { phase: 'landed', slip: false, fish: { id: 0, kg: 0.4, price: 4 }, aim: 0 });
  gk.rules.keep();
  assert.equal(gk.state.E.caught, 3);
  assert.ok(gk.log.includes('offerTraits'));
  // ...but not once all traits are owned
  gk.state.E.caught = 5;
  gk.state.E.perks = traits.map((_, i) => i);
  Object.assign(gk.state.S, { phase: 'landed', slip: false, fish: { id: 0, kg: 0.4, price: 4 }, aim: 0 });
  const n = gk.log.length;
  gk.rules.keep();
  assert.ok(!gk.log.slice(n).includes('offerTraits'));
  restoreRandom();
}

// --- 8. tick: timeouts, fight delegation, pause while a page is open -------------------
{
  // submerged timeout -> missBite('提竿晚了')
  const g = startGame();
  g.rules.cast();
  setRandom(0.5); useQueue();
  g.rules.tick(0.83); // pass casting limit
  assert.equal(g.state.S.phase, 'waiting');
  assert.ok(g.state.S.limit > 4, 'normal cast should wait ~7 s before the approach: ' + g.state.S.limit);
  g.rules.tick(50);
  assert.equal(g.state.S.phase, 'approach');
  const approachLimit = g.state.S.limit;
  g.rules.tick(approachLimit + 0.01);
  assert.equal(g.state.S.phase, 'submerged');
  g.rules.tick(g.state.S.limit + 0.01);
  assert.ok(g.log.includes('missBite:提竿晚了，等下一口'));
  // 粗尾夜光漂窗口短：超时提示直接指出漂太钝
  {
    const gp = startGame({ P: Object.assign(blankP(), { total: 5, gear: { float: 'floatC' } }) });
    gp.rules.cast(); setRandom(0.01); useQueue();
    gp.rules.tick(0.83); gp.rules.tick(50); gp.rules.tick(gp.state.S.limit + 0.01);
    assert.equal(gp.state.S.phase, 'submerged');
    gp.rules.tick(gp.state.S.limit + 0.01);
    assert.ok(gp.log.some(x => x.includes('missBite:漂太钝，错过一口')), 'dull float miss should name the float');
  }
  // bite timeout -> missBite('没钩稳，等下一口'); fight and bite ticks are delegated
  const g2 = startGame();
  g2.rules.cast();
  Object.assign(g2.state.S, { phase: 'fight', age: 0, limit: 0 });
  g2.rules.tick(0.05);
  assert.ok(g2.log.includes('tickFight:0.050'));
  Object.assign(g2.state.S, { phase: 'bite', age: 0, limit: 0.2 });
  g2.rules.tick(0.05);
  assert.ok(g2.log.includes('moveQTE:0.050'));
  g2.rules.tick(0.2);
  assert.ok(g2.log.includes('missBite:没钩稳，等下一口'));
  // casting sound fires once at 0.34 s, then plop when the cast settles
  const g3 = startGame();
  g3.rules.cast();
  setRandom(0.5); useQueue();
  g3.log.length = 0;
  for (let i = 0; i < 30; i++) g3.rules.tick(1 / 30);
  assert.equal(g3.log.filter(x => x === 'audio:cast').length, 1);
  assert.ok(g3.log.includes('audio:plop'));
  assert.equal(g3.state.S.phase, 'waiting');
  // an open menu pauses the clock completely
  const g4 = startGame();
  g4.rules.cast();
  const snapshot = JSON.stringify(g4.state.S);
  g4.ui.page = true;
  g4.rules.tick(1);
  assert.equal(JSON.stringify(g4.state.S), snapshot);
  // dip sound at every dipBeats crossing during a biting approach
  const g5 = startGame();
  Object.assign(g5.state.S, { phase: 'approach', age: 0, limit: 1, willBite: true });
  g5.log.length = 0;
  setRandom(0.5); useQueue();
  for (let i = 0; i < 60; i++) g5.rules.tick(1 / 60);
  assert.equal(g5.log.filter(x => x === 'audio:dip').length, 2);
  // crankGrip follows the UI clock: builds while cranking, decays afterwards
  const g6 = startGame();
  g6.ui.now = 0; g6.state.S.crankUntil = 1; g6.state.S.crankGrip = 0;
  g6.rules.tick(0.1);
  assert.ok(g6.state.S.crankGrip > 0);
  g6.ui.now = 2;
  g6.state.S.crankGrip = 1;
  g6.rules.tick(0.1);
  assert.ok(g6.state.S.crankGrip < 1);
  restoreRandom();
}

// --- 9. weather: deterministic, bounded, changes announce themselves -------------------
{
  const g = startGame();
  g.state.E.seed = 4242;
  g.state.E.season = '夏';
  g.state.E.played = 0;
  let prev = g.state.E.weather, changes = 0;
  for (let i = 0; i < 1200; i++) {
    g.state.E.played += 0.5;
    g.rules.weather(0.5);
    assert.ok(g.state.E.cloud >= 0 && g.state.E.cloud <= 1);
    assert.ok(g.state.E.rain >= 0 && g.state.E.rain <= 1);
    assert.ok(['晴', '多云', '小雨'].includes(g.state.E.weather), g.state.E.weather);
    if (g.state.E.weather !== prev) { changes++; prev = g.state.E.weather }
  }
  assert.equal(g.log.filter(x => x === 'showClimate').length, changes, 'climate icon updates exactly on weather changes');
  assert.ok(changes >= 2, 'weather should change over 10 minutes');
  // winter rain is snow
  const w = startGame();
  w.state.E.seed = 4242; w.state.E.season = '冬'; w.state.E.played = 0;
  let snow = false;
  for (let i = 0; i < 2400; i++) { w.state.E.played += 0.5; w.rules.weather(0.5); if (w.state.E.weather === '小雪') snow = true; assert.ok(w.state.E.weather !== '小雨') }
  assert.ok(snow, 'winter rain should show as snow');
}

// --- 10. patrol encounter: fines, confiscation, live-bait case -------------------------
{
  const g = startGame({ kind: 1, seed: 47, P: Object.assign(blankP(), { coins: 100, gear: { float: 'floatB', hook: 'hookA', spool: 'spoolB', pad: 'padB' }, bait: 1, stock: [1, 3, 2, 1], basket: [{ id: 1, kg: 2, price: 16 }] }) });
  g.state.E.played = 20;
  g.state.P.bag['润滑油'] = 2; g.state.P.bag['韧线纤维'] = 2;
  setRandom(0); useQueue();
  g.rules.encounter();
  assert.equal(g.state.P.coins, 65);
  assert.equal(g.state.P.gear.spool, '', '巡查没收线杯');
  assert.equal(g.state.P.gear.hook, '', '巡查没收钓钩');
  assert.equal(g.state.P.gear.float, 'floatB', '浮漂留在竿上');
  assert.equal(g.state.P.gear.pad, 'padB', '摩擦片留在竿上');
  assert.equal(g.state.P.bag['润滑油'], 0);
  assert.equal(g.state.P.bag['韧线纤维'], 0);
  assert.equal(g.state.P.basket.length, 0);
  assert.equal(g.state.P.bait, 0);
  assert.equal(g.state.E.kind, 0, 'patrol sends the angler back to the free site');
  assert.ok(g.log.includes('audio:snap'));
  assert.equal(g.ui.lastPage[0], 'notice');
  assert.ok(g.ui.lastPage[1].includes('巡查') && g.ui.lastPage[1].includes('已没收') && g.ui.lastPage[1].includes('× 1'));
  // 没收后只剩浮漂与摩擦片，卸力档位仍落在摩擦片覆盖范围内
  assert.equal(g.state.P.drag, 2, 'base pad keeps 适中 after confiscation');
  // a high roll is ignored; landed / escaped fish are safe
  const g2 = startGame({ kind: 1, seed: 47 });
  g2.state.E.played = 20;
  setRandom(0.99); useQueue();
  g2.rules.encounter();
  assert.equal(g2.state.P.coins, 100);
  g2.state.S.phase = 'landed';
  setRandom(0); useQueue();
  g2.rules.encounter();
  assert.equal(g2.state.P.coins, 100);
  // live bait on the free site: 55 fine (capped by coins), stock[3] cleared, basket kept
  const g3 = startGame({ P: Object.assign(blankP(), { coins: 60, stock: [0, 4, 2, 3], basket: [{ id: 0, kg: 0.3, price: 3 }] }) });
  Object.assign(g3.state.S, { phase: 'waiting', castingBait: 3, age: 0.5, aim: 0 });
  g3.state.E.played = 20;
  setRandom(0.05); useQueue();
  g3.rules.encounter();
  assert.equal(g3.state.P.coins, 5);
  assert.equal(g3.state.P.stock[3], 0);
  assert.equal(g3.state.P.basket.length, 1);
  assert.equal(g3.state.E.kind, 0);
  assert.ok(g3.ui.lastPage[1].includes('巡查') && g3.ui.lastPage[1].includes('已没收'));
  // ...but not when the account cannot pay the cap: cost is limited to the purse
  const g4 = startGame({ P: Object.assign(blankP(), { coins: 12 }) });
  Object.assign(g4.state.S, { phase: 'waiting', castingBait: 3, age: 0.5 });
  g4.state.E.played = 20;
  setRandom(0); useQueue();
  g4.rules.encounter();
  assert.equal(g4.state.P.coins, 0);
  // encounter fires from tick() when nextCheck passes and then pauses on the notice page
  const g5 = startGame({ kind: 1, seed: 47 });
  g5.state.E.played = 14.4; g5.state.E.nextCheck = 15;
  g5.state.P.coins = 100;
  setRandom(0); useQueue();
  g5.rules.tick(1 / 60);
  // played only reached 14.416 here, so nothing happened yet
  assert.equal(g5.state.E.kind, 1);
  g5.state.E.played = 14.99;
  g5.rules.tick(1 / 60);
  assert.equal(g5.state.E.kind, 0);
  assert.equal(g5.ui.lastPage[0], 'notice');
  const frozen = JSON.stringify(g5.state.S);
  g5.ui.page = true;
  g5.rules.tick(1);
  assert.equal(JSON.stringify(g5.state.S), frozen);
  restoreRandom();
}

// --- 11. paid pond fees -----------------------------------------------------------------
{
  const g = startGame({ kind: 2, seed: 5, P: Object.assign(blankP(), { coins: 100 }) });
  setRandom(0.5); useQueue();
  for (let i = 0; i < 60 * 61 && g.state.P.coins === 100; i++) g.rules.tick(1 / 60);
  assert.equal(g.state.P.coins, 95);
  assert.equal(g.state.E.nextFee, 120);
  assert.ok(g.log.some(x => x.startsWith('toast:') && x.includes('−5')));
  for (let i = 0; i < 60 * 61 && g.state.P.coins === 95; i++) g.rules.tick(1 / 60);
  assert.equal(g.state.P.coins, 90);
  assert.equal(g.state.E.nextFee, 180);
  // too poor to pay: back to the free site with a notice
  const g2 = startGame({ kind: 2, seed: 5, P: Object.assign(blankP(), { coins: 4 }) });
  for (let i = 0; i < 60 * 62 && !g2.ui.lastPage; i++) g2.rules.tick(1 / 60);
  assert.equal(g2.state.P.coins, 4);
  assert.equal(g2.state.E.kind, 0);
  assert.equal(g2.ui.lastPage[0], 'notice');
  assert.equal(g2.ui.lastPage[1], '余额不足，已返回野钓区。');
  restoreRandom();
}

// --- 12. big-fish test scene (kind 3): only large fish, free, no patrol --------------
{
  // 大型只按绝对重量（≥5 kg）判定：最大体重不足 5 kg 的鲫鱼不会出现在大鱼试钓场。
  const all = Array.from({ length: species.length }, (_, i) => i).filter(i => species[i].max >= SIZE_CUTS[1]);
  assert.equal(all.includes(0), false, 'crucian cannot reach the 5 kg large tier');
  for (let seed = 1; seed <= 5; seed++) {
    const g = startGame({ kind: 3, seed });
    assert.equal(g.state.E.kind, 3);
    assert.equal(g.state.E.site, spots[3][seed % 5]);
    assert.equal(g.state.E.poor, false);
    assert.deepEqual(Array.from(g.rules.fishPool()), all, 'test scene offers every species that can reach 5 kg');
  }
  const g = startGame({ kind: 3, seed: 77, P: Object.assign(blankP(), { coins: 50, stock: [0, 4, 2, 3], bait: 3, basket: [{ id: 1, kg: 4, price: 10 }] }) });
  setRandom(0.5); useQueue();
  for (const id of all) {
    for (let k = 0; k < 40; k++) {
      const f = g.rules.makeFish(id);
      assert.ok(f.kg >= Math.max(species[id].min, SIZE_CUTS[1]) && f.kg <= species[id].max, `id ${id} kg ${f.kg}`);
      assert.equal(sandbox.bodyTier(f), 2, `id ${id} must be large`);
      assert.ok(f.price >= 1);
    }
  }
  for (let k = 0; k < 100; k++) {
    const id = g.rules.chooseFish(3);
    assert.ok(id >= 0 && id < species.length);
    assert.equal(sandbox.bodyTier({ id, kg: Math.max(species[id].min, SIZE_CUTS[1]) }), 2);
  }
  // explicit min (follow-fish prize) is respected and clamped to the species max
  const prize = g.rules.makeFish(0, 1.3);
  assert.ok(prize.kg >= 1.3 && prize.kg <= 1.5);
  assert.equal(g.rules.makeFish(0, 99).kg, 1.5);
  // live bait + long play never triggers a patrol or fee
  g.state.S.phase = 'waiting'; g.state.S.castingBait = 3; g.state.E.played = 999;
  const coins = g.state.P.coins;
  setRandom(0); useQueue();
  g.rules.encounter();
  assert.equal(g.state.E.kind, 3);
  assert.equal(g.state.P.coins, coins);
  assert.equal(g.state.P.basket.length, 1);
  assert.equal(g.state.P.stock[3], 3);
  assert.equal(g.ui.lastPage, undefined);
  // tick keeps the player in the test scene without charging over 90 s
  const f = startGame({ kind: 3, seed: 5, P: Object.assign(blankP(), { coins: 100 }) });
  setRandom(0.5); useQueue();
  for (let i = 0; i < 60 * 90; i++) f.rules.tick(1 / 60);
  assert.equal(f.state.E.kind, 3);
  assert.equal(f.state.P.coins, 100);
  assert.equal(f.state.E.nextFee, 60);
  restoreRandom();
}

// --- 13. 遛鱼透视：放线越多，画面上的鱼/浮漂越高、越小（更远） --------------------
{
  const layout = vm.runInContext('Motion.fightLayout', sandbox);
  const at = d => layout({ distance: d, maxDistance: 20 }, 800);
  const near = at(2), mid = at(10), far = at(18);
  assert.ok(near.far < mid.far && mid.far < far.far, 'distance must grow monotonically with line out');
  assert.ok(near.y > mid.y && mid.y > far.y, 'paying out line should move the float up/away');
  assert.ok(near.scale > mid.scale && mid.scale > far.scale, 'paying out line should shrink the float');
  assert.ok(at(12).y < at(8).y, 'feeding from 8 to 12 m moves farther, never closer');
  assert.ok(at(1).far === 0 && at(20).far === 1, 'distance maps onto the 0..1 far range');
  assert.ok(at(2).scale - at(10).scale > .3, 'fights in the common 2–10 m range should visibly shrink/grow: ' + at(2).scale + ' vs ' + at(10).scale);
  assert.ok(at(12).scale === at(18).scale, 'beyond 11 m the scale stays at its smallest');
  // 统一湖面透视：屏幕高度与纵深缩放出自同一条公式 y = 地平线 + (近端 - 地平线) × 缩放。
  for (const d of [1, 2, 5, 10, 18]) {
    const l = at(d);
    const implied = (l.y / 800 - .318) / (.56 - .318);
    assert.ok(Math.abs(l.scale - implied) < 1e-9, `d=${d}: scale ${l.scale} must equal the height projection ${implied}`);
  }
  // 纵深按 1/(1+.72·far) 收：越靠地平线，同样线长在屏幕上挪得越少，不会匀速平移像贴图层。
  const rise = (a, b) => at(a).y - at(b).y;
  assert.ok(rise(2, 4) > rise(8, 10) && rise(8, 10) > rise(10, 12), 'far movement must slow down toward the horizon: ' + [rise(2, 4), rise(8, 10), rise(10, 12)].map(v => v.toFixed(2)).join(' / '));
  // 近端 y=.56h、远端缩放 0.58：和改动前同一档大小，只是远端高度改由投影公式给出（.459h 而不是 .40h）。
  assert.ok(Math.abs(at(1).y / 800 - .56) < 1e-9 && Math.abs(at(18).scale - 1 / 1.72) < 1e-9, 'near stays at .56h with scale 1, far lands on 1/1.72');
}

// --- 14. 上钩前节奏：抛竿到浮漂完全沉没约 7 秒，活饵缩短 ---------------
{
  const timeToSubmerged = extra => {
    const g = startGame(extra);
    g.rules.cast();
    let t = 0;
    while (g.state.S.phase !== 'submerged' && t < 120) { g.rules.tick(1 / 60); t += 1 / 60; }
    assert.equal(g.state.S.phase, 'submerged');
    return t;
  };
  const normal = timeToSubmerged();
  assert.ok(normal >= 6.5 && normal <= 7.7, `normal cast should bite around 7 s, got ${normal.toFixed(2)} s`);
  const live = timeToSubmerged({ P: Object.assign(blankP(), { bait: 3, stock: [0, 4, 2, 1] }) });
  assert.ok(live >= 3.5 && live <= 4.5, `live bait should bite around 3.9 s, got ${live.toFixed(2)} s`);
}

// --- 15. 四件套：漂座读口窗口、大物掉落 ----------------------------------------------
{
  const windowFor = (gear, perks = []) => {
    const g = startGame({ P: Object.assign(blankP(), { total: 5, gear }) });
    g.state.E.perks = perks;
    Object.assign(g.state.S, { phase: 'approach', age: 0, limit: 1, willBite: true, fish: { id: 2, kg: 6 }, tries: 1 });
    g.rules.takeFloat();
    return g.state.S.limit;
  };
  // 鱼体负荷 0.5：基础 1.07 − .18 = 0.89 秒
  const base = windowFor({});
  assert.ok(Math.abs(base - 0.89) < 1e-9, 'base float window: ' + base);
  assert.ok(Math.abs(windowFor({ float: 'floatA' }) - (0.89 + .35)) < 1e-9, '细尾漂 +0.35 s');
  assert.ok(Math.abs(windowFor({ float: 'floatB' }) - (0.89 + .18)) < 1e-9, '中尾漂 +0.18 s');
  assert.ok(Math.abs(windowFor({ float: 'floatC' }) - (0.89 - .18)) < 1e-9, '粗尾夜光漂 −0.18 s');
  // 观漂心得 (perk 5) 叠加在浮漂窗口之上
  assert.ok(Math.abs(windowFor({ float: 'floatA' }, [5]) - (0.89 + .35 + 1.2)) < 1e-9, 'perk 5 stacks with 细尾漂');
}
{
  const drop = (kind, fish, ownedGear = {}, caught = 1) => {
    const g = startGame({ kind, seed: 77, P: Object.assign(blankP(), { total: 2, gear: ownedGear }) });
    g.state.E.caught = caught;
    Object.assign(g.state.S, { phase: 'landed', age: .3, slip: false, fish, aim: 0 });
    g.rules.keep();
    return g;
  };
  const big = { id: 2, kg: 6, price: 50 };
  const g = drop(3, big);
  assert.deepEqual(Array.from(g.state.P.parts), ['floatC'], '大鱼试钓场的大型草鱼先掉粗尾夜光漂');
  assert.ok(g.log.some(x => x.includes('新配件 粗尾夜光漂')), 'drop should toast the new part: ' + g.log.join('|'));
  for (let k = 0; k < 3; k++) drop(3, big);
  // 连续掉落按 漂→钩→线杯→摩擦片 顺序补齐，集齐后不再掉
  const all = startGame({ kind: 3, seed: 77, P: Object.assign(blankP(), { total: 2 }) });
  for (let k = 0; k < 6; k++) {
    all.state.E.caught = 1;
    Object.assign(all.state.S, { phase: 'landed', age: .3, slip: false, fish: big, aim: 0 });
    all.rules.keep();
  }
  assert.deepEqual(Array.from(all.state.P.parts), ['floatC', 'hookC', 'spoolC', 'padC']);
  all.log.length = 0;
  all.state.E.caught = 1;
  Object.assign(all.state.S, { phase: 'landed', age: .3, slip: false, fish: big, aim: 0 });
  all.rules.keep();
  assert.equal(all.state.P.parts.length, 4, 'once all four big-fish parts are owned no more drop');
  assert.ok(!all.log.some(x => x.includes('新配件')));
  // 不到 5 kg 的中型鱼不掉；野钓区的常见大型鱼也不掉；稀有鱼（翘嘴鲌 rarity 2）在野钓区能掉
  assert.equal(drop(3, { id: 2, kg: 3, price: 30 }).state.P.parts.length, 0, 'medium fish never drops a big-fish part');
  assert.equal(drop(0, { id: 2, kg: 9, price: 80 }).state.P.parts.length, 0, 'wild common fish does not drop even when large');
  assert.deepEqual(Array.from(drop(0, { id: 5, kg: 6, price: 150 }).state.P.parts), ['floatC'], 'rare large fish in the wild drops a part');
  // 已装在上面的部件算已拥有，不会重复掉
  assert.deepEqual(Array.from(drop(3, big, { float: 'floatC' }).state.P.parts), ['hookC'], 'equipped floatC counts as owned');
  // 第 3 条鱼的强化与掉落同时触发时：强化面板照常弹出，掉落提示也不丢
  const both = drop(3, big, {}, 2);
  assert.deepEqual(Array.from(both.state.P.parts), ['floatC']);
  assert.ok(both.log.includes('offerTraits'), 'third fish still offers a trait');
  assert.ok(both.log.some(x => x.includes('新配件 粗尾夜光漂')), 'drop toast still fires alongside the trait offer');
}

// --- 16. 漂相（真口四种 + 假口三种）与白天/黑夜鱼口 --------------------------------
{
  const setHour = h => vm.runInContext(`DayNight.setHour(${h})`, sandbox);
  // 16a 每种真口漂相的读口窗口与提示
  const kindWindow = kind => {
    const g = startGame({ P: Object.assign(blankP(), { total: 5 }) });
    Object.assign(g.state.S, { phase: 'approach', age: 0, limit: 1, willBite: true, fish: { id: 2, kg: 6 }, tries: 1, biteKind: kind });
    g.rules.takeFloat();
    return { limit: g.state.S.limit, cue: g.log.find(x => x.startsWith('cue:')) || '' };
  };
  const hei = kindWindow('hei'), xie = kindWindow('xie'), song = kindWindow('song'), dun = kindWindow('dun');
  assert.ok(hei.limit > xie.limit && xie.limit > song.limit && song.limit > dun.limit, `window order hei>xie>song>dun: ${hei.limit}/${xie.limit}/${song.limit}/${dun.limit}`);
  assert.ok(dun.limit >= .28, '顿口 window keeps a minimum of .28 s: ' + dun.limit);
  assert.ok(hei.cue.includes('黑漂') && dun.cue.includes('顿口') && song.cue.includes('送漂') && xie.cue.includes('走漂'), 'each bite kind shows its own cue: ' + [hei.cue, dun.cue, song.cue, xie.cue].join('|'));
  // 16b approach 会随机出真口 4 种与假口 3 种
  const seen = { bite: new Set(), fake: new Set() };
  for (let i = 0; i < 80; i++) {
    const g = startGame({ P: Object.assign(blankP(), { total: 5 }) });
    g.state.S.castingBait = 0;
    setRandom((i % 20 + .5) / 20, (i % 7 + .5) / 7, (i % 11 + .5) / 11, (i % 5 + .5) / 5, (i % 3 + .5) / 3, (i % 9 + .5) / 9);
    useQueue();
    g.rules.approach();
    seen.bite.add(g.state.S.biteKind); seen.fake.add(g.state.S.falseKind);
  }
  restoreRandom();
  assert.deepEqual([...seen.bite].sort(), ['dun', 'hei', 'song', 'xie'], 'all four true-bite kinds appear: ' + [...seen.bite]);
  assert.deepEqual([...seen.fake].sort(), ['jitter', 'nibble', 'scratch'], 'all three false-bite kinds appear: ' + [...seen.fake]);
  // 16c 白天/黑夜/晨昏对鱼口的影响
  const delayAt = h => { setHour(h); const g = startGame(); g.state.S.castingBait = 0; return g.rules.biteDelay(); };
  const day = delayAt(12), night = delayAt(22), dusk = delayAt(18.75);
  assert.ok(night > day * 1.2, `night wait should be longer than day: ${night.toFixed(2)} vs ${day.toFixed(2)}`);
  assert.ok(dusk < day * .98, `dusk wait should be shorter than day: ${dusk.toFixed(2)} vs ${day.toFixed(2)}`);
  // 夜晚轻口：金色鲤鱼（chance 35%）同一随机数 .3，白天咬钩、夜里（×.82≈28.7%）不咬
  const bitesAt = h => {
    setHour(h);
    const g = startGame({ P: Object.assign(blankP(), { total: 5 }) });
    g.state.E.season = '冬'; g.state.S.castingBait = 2;
    setRandom(.999, .3, .5, .5, .5, .5, .5, .5); useQueue();
    g.rules.approach();
    assert.equal(g.state.S.fish.id, 7, 'roll .999 picks 金色鲤鱼 from the winter pool');
    return g.state.S.willBite;
  };
  assert.equal(bitesAt(12), true, 'daytime chance .35 accepts roll .3');
  assert.equal(bitesAt(22), false, 'night lowers bite chance (.35×.82) so roll .3 fails');
  restoreRandom();
  // 夜晚稀有鱼权重上升：同样多次抽取，“少见及以上”占比明显更高
  const rareRatio = h => {
    setHour(h);
    const g = startGame({ P: Object.assign(blankP(), { total: 5 }) });
    g.state.E.kind = 0; g.state.E.season = '冬';
    let s = 12345; vmMath.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 };
    let rare = 0;
    for (let i = 0; i < 900; i++) if (species[g.rules.chooseFish(0)].rarity > 0) rare++;
    restoreRandom();
    return rare;
  };
  const dayRare = rareRatio(12), nightRare = rareRatio(22);
  assert.ok(nightRare > dayRare * 1.15, `night should favour rarer fish: day ${dayRare} vs night ${nightRare} of 900`);
  setHour(12);
}

// --- 17. 姜太公之杆（默认竹竿）：平均约 12 分钟一口（概率触发、非到点必咬）、无保底、不吃配件；点击提竿只在浮漂沉没时生效 ---
{
  // 概率模型：bamboo.bite = { every: 720 }，按指数分布采样等待时长：rate = 1 / every，
  // 平均等待 12 分钟一口（12 分钟内咬钩概率 1 - e^-1 ≈ 63%）；不是每次试探 roll 1%，也不是到点必咬。
  {
    const cfg = JSON.parse(JSON.stringify(vm.runInContext('rods.bamboo.bite', sandbox)));
    assert.deepEqual(cfg, { every: 720 });
    const rate = 1 / cfg.every;
    assert.ok(Math.abs(1 / rate - 720) < 1e-9, 'average wait should be 12 minutes (720 s)');
    assert.ok(Math.abs((1 - Math.exp(-rate * 720)) - (1 - Math.exp(-1))) < 1e-12, '12 minutes carries a 1 - e^-1 bite probability');
  }
  // 每一竿独立采样咬钩时刻：roll .999 几乎立刻咬，roll .5 约 8.3 分钟，roll .001 约 83 分钟，极小 roll 更久
  const sampleAt = roll => {
    const P = Object.assign(blankP(), { rod: 'bamboo' });
    const g = startGame({ P });
    setRandom(roll); useQueue();
    g.rules.cast();
    return { at: g.state.S.biteAt, wait: g.state.S.biteWait, phase: g.state.S.phase };
  };
  const quick = sampleAt(.999), mid = sampleAt(.5), slow = sampleAt(.001), early = sampleAt(1e-9);
  assert.equal(quick.phase, 'casting');
  assert.ok(quick.at > 0 && quick.at < 1, 'roll .999 bites almost at once (lucky 0.1%): ' + quick.at);
  assert.ok(mid.at > 480 && mid.at < 520, 'roll .5 waits about 8.3 minutes: ' + mid.at);
  assert.ok(Math.abs(slow.at - (-Math.log(.001) * 720)) < 1e-6, 'roll .001 waits about 83 minutes: ' + slow.at);
  assert.ok(early.at > 4 * 3600, 'an unlucky roll waits over 4 hours: ' + early.at);
  assert.equal(quick.wait, 0, 'a fresh cast starts the wait at zero');
  // 概率触发而非固定 12 分钟：大量采样下等待时长有长有短，12 分钟内咬钩约占 1-e^-1≈63%
  {
    const P = Object.assign(blankP(), { rod: 'bamboo' });
    const g = startGame({ P });
    let s = 987654321;
    const saved = vmMath.random;
    vmMath.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 };
    let within = 0, fastest = Infinity, slowest = 0;
    const N = 4000;
    for (let i = 0; i < N; i++) {
      g.state.S.phase = 'ready';
      g.rules.cast();
      const at = g.state.S.biteAt;
      if (at <= 720) within++;
      if (at < fastest) fastest = at;
      if (at > slowest) slowest = at;
    }
    vmMath.random = saved;
    const frac = within / N, expect = 1 - Math.exp(-1);
    assert.ok(Math.abs(frac - expect) < .04, `about 63% should bite within 12 minutes, got ${(frac * 100).toFixed(1)}%`);
    assert.ok(fastest < 120, 'some casts bite within a couple of minutes: ' + fastest.toFixed(1));
    assert.ok(slowest > 1800, 'some casts wait well past 12 minutes: ' + slowest.toFixed(1));
  }
  // 咬钩判定：等待累计没到 biteAt 之前试探永不咬钩；首竿与第 3 次都没有保底，也不吃配件加成
  const bite = (waitFrac, tries = 1, total = 5) => {
    const P = Object.assign(blankP(), { rod: 'bamboo', total });
    P.gear = { float: 'floatA', hook: 'hookB', spool: 'spoolC', pad: 'padC' };
    const g = startGame({ P });
    g.state.S.castingBait = 1; g.state.S.tries = tries - 1;
    g.state.S.biteAt = 720; g.state.S.biteWait = 720 * waitFrac;
    setRandom(0, .4, .3, .2, .1, .5); useQueue();
    g.rules.approach();
    return g.state.S.willBite;
  };
  assert.equal(bite(0), false, 'no bite before the sampled wait has elapsed');
  assert.equal(bite(.9999), false, 'still no bite just before the sampled time');
  assert.equal(bite(1), true, 'a bite lands once the wait reaches the sampled time');
  assert.equal(bite(0, 1, 0), false, 'even the first cast has no pity bite on the bamboo rod');
  assert.equal(bite(0, 5, 5), false, 'third and later attempts still have no pity bite');
  // 等待计时：竹竿 tick 在 casting/waiting/approach 里累计 biteWait；到点后把 waiting 压到 0.05 秒内结束
  {
    const P = Object.assign(blankP(), { rod: 'bamboo', total: 5 });
    const g = startGame({ P });
    setRandom(.5); useQueue();
    g.rules.cast();
    g.state.S.biteAt = 10;
    g.rules.tick(1);
    assert.ok(Math.abs(g.state.S.biteWait - 1) < 1e-9, 'tick accumulates biteWait: ' + g.state.S.biteWait);
    Object.assign(g.state.S, { phase: 'waiting', age: 0, limit: 5, biteWait: 9.99 });
    g.rules.tick(.02);
    assert.ok(g.state.S.biteWait >= 10, 'wait reaches the bite time');
    assert.ok(g.state.S.limit <= .07, 'waiting is cut short once the bite time arrives: ' + g.state.S.limit);
    g.rules.tick(.06);
    assert.equal(g.state.S.phase, 'approach');
    assert.equal(g.state.S.willBite, true, 'the next approach after the bite time is a real bite');
  }
  // 手竿不采样竹竿的等待时长，也不受 biteAt 影响
  {
    const g = startGame({ P: Object.assign(blankP(), { total: 5 }) });
    g.rules.cast();
    assert.equal(g.state.S.biteAt, 0);
    assert.equal(g.state.S.biteWait, 0);
  }
  {
    const g = startGame({ P: Object.assign(blankP(), { total: 0 }) });
    g.state.S.castingBait = 1; setRandom(0, .011, .4, .3, .2, .1, .5); useQueue();
    g.rules.approach();
    assert.equal(g.state.S.willBite, true, 'hand rod keeps the first-cast tutorial bite');
  }
  // liftRod 只在 submerged（浮漂完全沉没）时生效；等鱼/试探时点水面不算提竿
  {
    const g = startGame();
    for (const ph of ['ready', 'waiting', 'approach', 'hook', 'bite', 'fight']) {
      Object.assign(g.state.S, { phase: ph, age: .1, limit: 1 });
      g.log.length = 0;
      g.rules.liftRod();
      assert.equal(g.state.S.phase, ph, 'liftRod must be ignored during ' + ph);
      assert.ok(!g.log.includes('audio:cast'));
    }
    Object.assign(g.state.S, { phase: 'submerged', age: .1, limit: 1, fish: { id: 1, kg: 3 } });
    g.rules.liftRod();
    assert.equal(g.state.S.phase, 'bite', 'liftRod goes straight to the ring QTE without a pre-QTE float-lift animation');
    assert.equal(g.state.S.hookFish, true);
    assert.ok(g.state.S.liftPoint && typeof g.state.S.liftPoint.x === 'number', 'liftRod records the water contact point');
    assert.ok(g.log.includes('beginBite'), 'liftRod triggers beginBite directly');
  }
  // 双手提竿动画结束：有鱼交给 finishLift（手竿进遛鱼、竹竿上岸由 fight 层决定）；空竿只是把竿收回来
  {
    const g = startGame();
    Object.assign(g.state.S, { phase: 'hook', age: .1, limit: .72, hookFish: true });
    g.rules.tick(.8);
    assert.ok(g.log.includes('finishLift'), 'power-lift animation with a fish calls finishLift');
    assert.ok(!g.log.includes('beginBite'), 'power lift does not re-open the QTE');
    const g2 = startGame();
    Object.assign(g2.state.S, { phase: 'hook', age: .1, limit: .46, hookFish: false });
    g2.rules.tick(.5);
    assert.equal(g2.state.S.phase, 'ready');
    assert.ok(g2.log.some(x => x.includes('空竿')));
  }
  // 竹竿命中并提竿后直接钓到：landDirect 在 bite 或 hook 且有鱼时展示鱼获，不走遛鱼
  {
    for (const fromPhase of ['bite', 'hook']) {
      const g = startGame();
      Object.assign(g.state.S, { phase: fromPhase, age: .3, fish: { id: 1, kg: 2.5, price: 20 }, q: { hits: 1 } });
      g.log.length = 0;
      g.rules.landDirect();
      assert.equal(g.state.S.phase, 'landed');
      assert.equal(g.state.S.q, null);
      assert.ok(g.log.some(x => x.startsWith('showLanded:1:')), 'landDirect shows the landed panel from ' + fromPhase);
      assert.ok(g.log.includes('audio:land'));
      assert.ok(!g.log.includes('tickFight:0.050'));
    }
    const g2 = startGame();
    Object.assign(g2.state.S, { phase: 'waiting', age: .3, fish: { id: 1, kg: 2.5, price: 20 } });
    g2.log.length = 0;
    g2.rules.landDirect();
    assert.equal(g2.state.S.phase, 'waiting');
    assert.ok(!g2.log.some(x => x.startsWith('showLanded')));
  }
  // 竹竿没有假口：biteAt 之前即使模拟等待 10 分钟，也只停留在 casting/waiting，不进入任何 approach 假口。
  {
    const P = Object.assign(blankP(), { rod: 'bamboo', total: 5 });
    const g = startGame({ P });
    setRandom(.5, .2, .8, .4, .6); useQueue();
    g.rules.cast();
    g.state.S.biteAt = 900; // 这一竿 15 分钟后才咬
    const seen = new Set();
    for (let t = 0; t < 600; t += .5) {
      g.rules.tick(.5);
      seen.add(g.state.S.phase);
    }
    assert.deepEqual([...seen].sort(), ['casting', 'waiting'], 'bamboo stays in casting/waiting with zero fake-bite approaches: ' + [...seen]);
    assert.ok(g.state.S.biteWait > 590 && g.state.S.biteWait < 601, 'biteWait keeps accumulating: ' + g.state.S.biteWait);
  }
  // 提前调用 approach 也不产生假口阶段：直接回 waiting 安静等鱼，保留原 biteAt 与已累计的 biteWait。
  {
    const P = Object.assign(blankP(), { rod: 'bamboo', total: 5 });
    const g = startGame({ P });
    setRandom(.5); useQueue();
    g.rules.cast();
    g.state.S.biteAt = 700; g.state.S.biteWait = 120;
    Object.assign(g.state.S, { phase: 'approach', age: 0, limit: .73 });
    g.rules.approach();
    assert.equal(g.state.S.phase, 'waiting', 'premature bamboo approach returns straight to waiting');
    assert.equal(g.state.S.willBite, false);
    assert.equal(g.state.S.biteAt, 700, 'premature approach does not resample biteAt');
    assert.equal(g.state.S.biteWait, 120, 'already waited time is kept');
    assert.ok(Math.abs(g.state.S.limit - 580) < 1e-6, 'waiting limit targets the remaining time to biteAt');
  }
  // 到点只有真口：submerged 固定窗口 2.4s；超时没提竿（missBite 调 waitFish）后重新采样 biteAt，
  // 不再出现“十二分钟之后不拉杆就一直有鱼上钩”的连环咬钩循环。
  {
    const P = Object.assign(blankP(), { rod: 'bamboo', total: 5 });
    const g = startGame({ P });
    setRandom(.5); useQueue();
    g.rules.cast();
    Object.assign(g.state.S, { phase: 'waiting', age: 0, limit: 100, biteAt: 20, biteWait: 20 });
    g.rules.tick(.05); // 到点压缩 waiting
    g.rules.tick(.06); // waiting 结束进入真口 approach
    assert.equal(g.state.S.phase, 'approach');
    assert.equal(g.state.S.willBite, true, 'only a real bite enters bamboo approach');
    g.rules.tick(g.state.S.limit + .01);
    assert.equal(g.state.S.phase, 'submerged', 'real bamboo bite pulls line taut into submerged');
    assert.ok(Math.abs(g.state.S.limit - 2.4) < 1e-9, 'bamboo submerged uses the fixed 2.4s window: ' + g.state.S.limit);
    setRandom(.5); useQueue(); // 重采样 roll=.5 -> 新 biteAt ≈ 499.1s
    g.rules.tick(g.state.S.limit + .01);
    assert.ok(g.log.includes('missBite:提竿晚了，鱼跑了，继续等下一口'), 'bamboo timeout names the escaped fish');
    g.rules.waitFish(); // 真实 Fight.missBite 内部会调用 fx.waitFish()
    assert.equal(g.state.S.phase, 'waiting');
    assert.equal(g.state.S.biteWait, 0, 'biteWait resets to 0 after missing a bite');
    assert.ok(g.state.S.biteAt > 490 && g.state.S.biteAt < 510, 'next bite time is freshly sampled: ' + g.state.S.biteAt);
    for (let i = 0; i < 60; i++) g.rules.tick(.5);
    assert.equal(g.state.S.phase, 'waiting', 'after missing a bite, bamboo quietly waits instead of biting repeatedly');
    assert.ok(Math.abs(g.state.S.biteWait - 30) < 1e-6, 'biteWait accumulates from zero toward the next bite');
    // QTE 阶段错过（bite 调 waitFish）同样重采样，不原地立刻再咬
    Object.assign(g.state.S, { phase: 'bite', biteAt: 499, biteWait: 500 });
    setRandom(.25); useQueue();
    g.rules.waitFish();
    assert.equal(g.state.S.phase, 'waiting');
    assert.equal(g.state.S.biteWait, 0, 'QTE miss on bamboo also resets biteWait');
    assert.ok(Math.abs(g.state.S.biteAt - (-Math.log(.25) * 720)) < 1e-6, 'QTE miss resamples a fresh exponential wait');
  }
  restoreRandom();
}


// 航图清单、老存档、区域鱼池与活跃时间
{
 const {waters,activityWeight}=vm.runInContext('({waters,activityWeight})',sandbox);
 assert.deepEqual(Array.from(waters,z=>z.ids.length),[9,9,8,8,8,7,8,7,8,9,7,7]);
 assert.equal(new Set(waters.map(z=>z.site)).size,12);
 assert.deepEqual(Array.from(species.slice(0,8),s=>s.name),['鲫鱼','鲤鱼','草鱼','大口黑鲈','鳜鱼','翘嘴鲌','黑鱼','金色鲤鱼']);
 const seen=new Set(),names=new Set(),g=setup();
 for(let i=0;i<waters.length;i++){
  const z=waters[i];
  assert.equal(z.site.length,3);
  for(const kind of [0,1,2]){
   g.rules.enter(kind,3881,i);
   assert.equal(g.state.E.site,z.site);
   for(const season of '春夏秋冬'){
    g.state.E.season=season;
    assert.deepEqual(Array.from(g.rules.fishPool()),Array.from(z.ids));
    for(let bait=0;bait<4;bait++)assert.ok(z.ids.includes(g.rules.chooseFish(bait)));
   }
  }
  for(const id of z.ids){
   const f=species[id],fish=g.rules.makeFish(id);
   assert.equal(f.zone,i);
   assert.ok(fish.kg>=f.min&&fish.kg<=f.max&&fish.price>0);
   assert.ok(f.style>=0&&f.style<=7&&f.bait>=0&&f.bait<=3);
   assert.ok(f.note&&f.seasonLabel&&f.period);
   const env={season:'夏',rain:0},h={日间:12,晨昏:6,夜行:23}[f.period];
   assert.ok(activityWeight(f,env,h)>activityWeight(f,env,h===12?23:12));
   seen.add(f.no);names.add(f.name);
  }
 }
 assert.equal(names.size,95);
 assert.deepEqual([...seen],Array.from({length:95},(_,i)=>i+1));
}

console.log('rules.test.cjs: all assertions passed');

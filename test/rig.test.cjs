'use strict';
// Unit tests for the four-slot rod rig (钓竿四部件): part table, gear queries, presets,
// drag coverage per pad, pre-cast hints, sound parameters and old-save migration.
// Runs data.js + state.js in a bare vm with a stub localStorage.
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const src = path.join(__dirname, '..', 'src');
function boot(save) {
  const store = { lake: save ? JSON.stringify(save) : null };
  const sandbox = {
    console, window: {},
    localStorage: {
      getItem: k => k === 'lake-v3' ? store.lake : null,
      setItem: (k, v) => { if (k === 'lake-v3') store.lake = v },
    },
  };
  vm.createContext(sandbox);
  for (const f of ['utils.js', 'data.js', 'icons.js', 'species.js', 'state.js']) {
    vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8'), sandbox, { filename: f });
  }
  const run = code => JSON.parse(JSON.stringify(vm.runInContext(code, sandbox)));
  return { sandbox, store, run };
}

// --- 1. part table: 4 slots × 4 parts, every card has one gain + one cost + a look ----
{
  const { run } = boot(null);
  const info = run(`(() => {
    const slots = partSlots.map(s => s.key);
    const out = { slots, icons: partSlots.map(s => !!icons[s.icon]), bySlot: {}, bars: {}, recipes: {} };
    for (const s of slots) out.bySlot[s] = Object.keys(parts).filter(id => parts[id].slot === s);
    for (const id of Object.keys(parts)) out.bars[id] = partBars(parts[id]);
    for (const [k, r] of Object.entries(partRecipes)) out.recipes[k] = { mats: r.mats };
    out.parts = Object.fromEntries(Object.entries(parts).map(([id, p]) => [id, { slot: p.slot, tier: p.tier, source: p.source, gain: p.gain, cost: p.cost, look: p.look, name: p.name }]));
    out.mats = Object.keys(parts).length;
    return out;
  })()`);
  assert.deepEqual(Array.from(info.slots), ['float', 'hook', 'spool', 'pad']);
  assert.ok(info.icons.every(Boolean), 'each slot has an icon');
  for (const s of info.slots) assert.equal(info.bySlot[s].length, 4, `${s} should have 4 parts`);
  assert.equal(info.mats, 16);
  // tiers: one base (tier 0) fallback per slot, two mid tiers (shop/craft) and one big-fish drop
  for (const s of info.slots) {
    const list = info.bySlot[s].map(id => info.parts[id]);
    assert.equal(list.filter(p => p.tier === 0).length, 1, `${s} has one base part`);
    assert.equal(list.filter(p => p.tier === 2).length, 1, `${s} has one big-fish drop`);
    assert.deepEqual(list.filter(p => p.tier === 1).map(p => p.source).sort(), ['制作台', '商店'].sort(), `${s} mid tier comes from shop + craft`);
    for (const id of info.bySlot[s]) {
      const p = info.parts[id];
      assert.ok(p.name && p.gain && p.cost && p.source && p.look, `${id} card fields`);
      assert.ok(!/[。；]$/.test(p.gain) && !p.gain.includes('\n'), `${id} gain is one short line: ${p.gain}`);
      assert.ok(!p.cost.includes('\n'), `${id} cost is one short line`);
    }
  }
  // look parameters drive the visuals & sound
  assert.ok(info.parts.floatA.look.tip > info.parts.float0.look.tip && info.parts.floatC.look.tip < info.parts.float0.look.tip, 'float tail lengths differ');
  assert.ok(info.parts.floatC.look.glow, '粗尾夜光漂 glows');
  assert.ok(info.parts.floatA.look.tailW < info.parts.float0.look.tailW && info.parts.floatC.look.tailW > info.parts.float0.look.tailW);
  assert.ok(info.parts.hookA.look.scale < 1 && info.parts.hookC.look.scale > 1, 'hook sizes differ');
  assert.ok(info.parts.spoolA.look.full < info.parts.spool0.look.full && info.parts.spoolC.look.full > info.parts.spool0.look.full, 'spool wound thickness differs');
  assert.notEqual(info.parts.padA.look.color, info.parts.padC.look.color, 'pad colours differ');
  assert.ok(info.parts.spoolC.look.snd < info.parts.spoolA.look.snd, 'deep spool sounds lower');
  assert.ok(info.parts.padC.look.snd > info.parts.padA.look.snd, 'hard pad clicks crisper');
  // recipes: craft parts consume the new fish materials
  assert.equal(Object.keys(info.recipes).length, 4);
  for (const [id, r] of Object.entries(info.recipes)) {
    assert.equal(info.parts[id].source, '制作台');
    assert.ok(r.mats.length >= 1 && r.mats.every(([m, n]) => typeof m === 'string' && n > 0), `${id} recipe mats`);
  }
  // partBars: every part renders the same metric keys in 1–5 cells; the base part is all-neutral
  for (const id of Object.keys(info.parts)) {
    const bars = info.bars[id];
    assert.ok(bars.length >= 2, `${id} has metric bars`);
    for (const b of bars) assert.ok(b.k && b.n >= 1 && b.n <= 5 && Number.isInteger(b.n), `${id} bar ${b.k} in 1..5`);
  }
  for (const s of info.slots) {
    assert.ok(info.bars[s + '0'].every(b => b.d === 0), `${s} base part bars are neutral`);
  }
}

// --- 2. gearNow fallback, ownsPart, drag coverage and sound params ---------------------
{
  const { run } = boot(null);
  const res = run(`(() => {
    const out = {};
    // 默认钓竿是姜太公之杆（竹竿）：没有线轮、不能装配件，gearNow 一律回退基础件
    out.rod0 = { key: rodNow().key, name: rodNow().name, reel: rodNow().reel, rig: rodNow().rig, bite: rodNow().bite };
    out.bambooGear = ['float', 'hook', 'spool', 'pad'].map(s => gearNow()[s].name);
    State.P.rod = 'hand';
    out.handRod = { key: rodNow().key, name: rodNow().name, reel: rodNow().reel, rig: rodNow().rig };
    const g = () => ['float', 'hook', 'spool', 'pad'].map(s => gearNow()[s].name);
    out.blank = g();
    State.P.gear = { float: 'hookA', hook: 'nope', spool: 'spoolC', pad: undefined };
    out.bad = g();
    // 竹竿拿着时手竿四件仍保留在存档里：handGear() 能看到，gearNow() 忽略
    State.P.gear = { float: 'floatA', hook: 'hookB', spool: 'spoolC', pad: 'padC' };
    State.P.rod = 'bamboo';
    out.bambooIgnore = { now: g(), hand: ['float', 'hook', 'spool', 'pad'].map(s => handGear()[s].name), hint: rigHint(), handHint: rigHintFor(handGear()) };
    out.unknownRod = (State.P.rod = 'nope', rodNow().key);
    State.P.rod = 'hand';
    State.P.gear = { float: '', hook: '', spool: '', pad: '' };
    State.P.parts = ['hookA', 'padC'];
    out.owns = [ownsPart('hookA'), ownsPart('padC'), ownsPart('floatA'), ownsPart('hookB')];
    State.P.gear.hook = 'hookB';
    out.ownsEquipped = ownsPart('hookB');
    const drags = {};
    for (const pad of ['', 'padA', 'padB', 'padC']) {
      State.P.gear.pad = pad;
      const seen = [];
      for (const v of [0, 1, 2, 3, 4]) { State.P.drag = v; seen.push(dragIndex()); }
      State.P.drag = 2;
      const cyc = [];
      for (let i = 0; i < 5; i++) { cyc.push(nextDragIndex()); State.P.drag = nextDragIndex(); }
      drags[pad || 'pad0'] = { seen, cyc, levels: dragLevelsFor() };
    }
    out.drags = drags;
    State.P.gear.pad = 'padC'; State.P.drag = 4;
    out.sndC = gearSound();
    State.P.gear.pad = 'padA'; State.P.gear.spool = 'spoolA'; State.P.drag = 0;
    out.sndA = gearSound();
    State.P.gear.pad = ''; State.P.gear.spool = '';
    out.sndBase = gearSound();
    return out;
  })()`);
  assert.deepEqual(res.rod0, { key: 'bamboo', name: '姜太公之杆', reel: false, rig: false, bite: { window: 1800, chance: .001 } });
  assert.deepEqual(res.handRod, { key: 'hand', name: '手竿', reel: true, rig: true });
  assert.deepEqual(res.bambooGear, ['基础漂', '普通钩', '基础线杯', '基础摩擦片']);
  assert.equal(res.unknownRod, 'bamboo', 'unknown rod ids fall back to the default bamboo rod');
  assert.deepEqual(res.bambooIgnore.now, ['基础漂', '普通钩', '基础线杯', '基础摩擦片'], 'bamboo rod ignores mounted parts');
  assert.deepEqual(res.bambooIgnore.hand, ['细尾灵敏漂', '中号韧钩', '粗线深杯', '碳纤硬片'], 'hand rod keeps its mounted parts');
  assert.equal(res.bambooIgnore.hint, '姜太公之杆愿者上钩，想正常钓鱼换上手竿');
  assert.ok(res.bambooIgnore.handHint !== res.bambooIgnore.hint);
  assert.deepEqual(res.blank, ['基础漂', '普通钩', '基础线杯', '基础摩擦片']);
  assert.deepEqual(res.bad, ['基础漂', '普通钩', '粗线深杯', '基础摩擦片']);
  assert.deepEqual(res.owns, [true, true, false, false]);
  assert.equal(res.ownsEquipped, true, 'a part mounted on the rod still counts as owned');
  assert.deepEqual(res.drags.pad0.levels, [1, 2, 3]);
  assert.deepEqual(res.drags.pad0.seen, [1, 1, 2, 3, 3], 'base pad snaps 0/4 to 偏松/偏紧');
  assert.deepEqual(res.drags.pad0.cyc, [3, 1, 2, 3, 1], 'base pad cycles 1→2→3');
  assert.deepEqual(res.drags.padA.levels, [0, 1, 2]);
  assert.deepEqual(res.drags.padA.seen, [0, 1, 2, 2, 2]);
  assert.deepEqual(res.drags.padA.cyc, [0, 1, 2, 0, 1]);
  assert.deepEqual(res.drags.padB.levels, [1, 2, 3]);
  assert.deepEqual(res.drags.padC.levels, [2, 3, 4]);
  assert.deepEqual(res.drags.padC.seen, [2, 2, 2, 3, 4]);
  assert.deepEqual(res.drags.padC.cyc, [3, 4, 2, 3, 4]);
  assert.deepEqual(res.sndC, { reel: 1, click: 1.18 });
  assert.deepEqual(res.sndA, { reel: 1.12, click: .86 });
  assert.deepEqual(res.sndBase, { reel: 1, click: 1 });
}

// --- 3. pre-cast hint: only warning/conflict combos speak; balanced rigs stay silent ---
{
  const { run } = boot(null);
  const hint = (gear) => run(`(() => { State.P.rod = 'hand'; State.P.gear = Object.assign({ float: '', hook: '', spool: '', pad: '' }, ${JSON.stringify(gear)}); return rigHint(); })()`);
  // 默认竹竿只给一句愿者上钩的说明，不读手竿配件
  assert.equal(run("(() => { State.P.rod = 'bamboo'; State.P.gear = { float: 'floatC', hook: 'hookC', spool: 'spoolA', pad: 'padC' }; return rigHint(); })()"), '姜太公之杆愿者上钩，想正常钓鱼换上手竿');
  // 均衡或基础搭配保持安静，不打扰玩家
  assert.equal(hint({}), '');
  assert.equal(hint({ float: 'floatB', hook: 'hookB', spool: 'spoolB', pad: 'padB' }), '');
  assert.equal(hint({ float: 'floatA', hook: 'hookA', spool: 'spoolA', pad: 'padA' }), '细线小钩，轻口清晰，碰到大鱼别恋战');
  assert.equal(hint({ float: 'floatC', hook: 'hookC', spool: 'spoolC', pad: 'padC' }), '深杯大钩很稳，拉不直也难断线，收线会慢些');
  assert.equal(hint({ spool: 'spoolA', pad: 'padC' }), '细线配硬片，大鱼猛冲易断线');
  assert.equal(hint({ spool: 'spoolC', hook: 'hookA' }), '粗线配小钩，线还结实钩先被拉直');
  assert.equal(hint({ spool: 'spoolA', hook: 'hookA' }), '细线小钩，轻口清晰，碰到大鱼别恋战');
  assert.equal(hint({ hook: 'hookA', float: 'floatC' }), '漂钝钩小，轻口鱼容易错过一口');
  assert.equal(hint({ hook: 'hookC', float: 'floatC' }), '大钩配钝漂，入口慢还容易错过一口');
  assert.equal(hint({ spool: 'spoolA' }), '浅杯细线，大鱼一冲线杯先见底');
  assert.equal(hint({ spool: 'spoolC', hook: 'hookC', pad: 'padC' }), '深杯大钩很稳，拉不直也难断线，收线会慢些');
  assert.equal(hint({ spool: 'spoolC', hook: 'hookC', pad: 'padA' }), '深杯大钩很稳，最低卸力仍偏松，小鱼也能出线');
  assert.equal(hint({ float: 'floatC' }), '粗尾漂醒目但偏钝，提竿要更快');
  assert.equal(hint({ float: 'floatB', hook: 'hookB' }), '');
  assert.equal(hint({ float: 'floatB' }), '');
  // 非空提示都不超一行
  const allHints = [{ float: 'floatA', hook: 'hookA', spool: 'spoolA', pad: 'padA' }, { float: 'floatC', hook: 'hookC', spool: 'spoolC', pad: 'padC' }, { spool: 'spoolA', pad: 'padC' }, { spool: 'spoolC', hook: 'hookA' }, { hook: 'hookA', float: 'floatC' }, { hook: 'hookC', float: 'floatC' }, { spool: 'spoolA' }, { spool: 'spoolC', hook: 'hookC', pad: 'padA' }, { float: 'floatC' }].map(hint);
  for (const h of allHints) assert.ok(h.length >= 8 && h.length <= 26 && !h.includes('\n'), h);
}

// --- 4. save migration: old rod/hook upgrades become mid-tier parts; bad parts dropped ----
{
  // old save: rod=1 (bamboo) and hook=1 (thin hook) with no gear field
  const { run, store } = boot({ coins: 321, stock: [0, 4, 2, 1], bag: { '麦粉': 2 }, rod: 1, hook: 1, parts: ['fake', 'float0', 'floatA'], basket: [], records: {}, total: 7, drag: 4 });
  const p = run('JSON.parse(JSON.stringify(State.P))');
  assert.equal(p.coins, 321);
  assert.equal(p.total, 7);
  assert.deepEqual(p.gear, { float: '', hook: 'hookA', spool: 'spoolB', pad: '' }, 'old rod→韧线中杯, old hook→细刃小钩');
  assert.equal(p.rod, 'bamboo', 'old numeric rod field falls back to the default bamboo rod');
  assert.equal('hook' in p, false);
  assert.deepEqual(Array.from(p.parts), ['floatA'], 'unknown ids and base parts (tier 0) are not kept as spare parts');
  assert.equal(p.bag['麦粉'], 2);
  assert.equal(p.bag['鱼骨'], 0, 'new material keys are merged with default 0');
  assert.equal(p.bag['软木'], 0);
  assert.ok(p.drag === 4, 'drag value kept; dragIndex snaps it to the base pad range at use time');
  // second boot of the migrated save must not re-apply the legacy mapping
  const b2 = boot(JSON.parse(store.lake));
  const p2 = b2.run('JSON.parse(JSON.stringify(State.P))');
  assert.deepEqual(p2.gear, p.gear);
  // fresh save starts on the default bamboo rod with empty hand-rod gear
  const b3 = boot(null);
  const p3 = b3.run('JSON.parse(JSON.stringify(State.P))');
  assert.deepEqual(p3.gear, { float: '', hook: '', spool: '', pad: '' });
  assert.equal(p3.parts.length, 0);
  assert.equal(p3.drag, 2);
  assert.equal(p3.rod, 'bamboo');
  // 新存档里把竿换成手竿并写入有效钓竿 id 时保留
  const b5 = boot({ coins: 50, bag: {}, stock: [0, 4, 2, 1], basket: [], rod: 'hand', gear: { float: '', hook: '', spool: '', pad: '' }, parts: [], drag: 2, gridV: 2 });
  assert.equal(b5.run('State.P.rod'), 'hand');
  const b6 = boot({ coins: 50, bag: {}, stock: [0, 4, 2, 1], basket: [], rod: 'bogus', gear: {}, parts: [], drag: 2, gridV: 2 });
  assert.equal(b6.run('State.P.rod'), 'bamboo', 'invalid rod id falls back to bamboo');
  // new-format save keeps equipped parts even if a part id is unknown for its slot
  const b4 = boot({ coins: 50, bag: {}, stock: [0, 4, 2, 1], basket: [], gear: { float: 'floatC', hook: 'spoolA', spool: 'spoolB' }, parts: ['padB'], drag: 2, gridV: 2 });
  const g4 = b4.run('State.P.rod = "hand"; ["float", "hook", "spool", "pad"].map(s => gearNow()[s].name)');
  assert.deepEqual(Array.from(g4), ['粗尾夜光漂', '普通钩', '韧线中杯', '基础摩擦片'], 'wrong-slot ids fall back to the base part');
  assert.equal(b4.run("State.P.gear.float"), 'floatC');
  // 竹竿拿着时 gearNow 忽略这些部件
  assert.deepEqual(Array.from(b4.run('State.P.rod = "bamboo"; ["float", "hook", "spool", "pad"].map(s => gearNow()[s].name)')), ['基础漂', '普通钩', '基础线杯', '基础摩擦片']);
}

// --- 5. material sources: every species yields a crafting material from its body -------
{
  const { run } = boot(null);
  const list = run('window.species.map(sp => [sp.name, sp.tool])');
  const valid = new Set(['软木', '鱼骨', '羽毛']);
  for (const [name, tool] of list) {
    assert.ok(valid.has(tool), `${name} tool material should be one of 软木/鱼骨/羽毛: ${tool}`);
  }
  const used = [...new Set(list.map(([, tool]) => tool))].sort();
  assert.deepEqual(used, ['羽毛', '软木', '鱼骨'], 'all three hook/float materials come from fish');
}

console.log('rig.test.cjs: all assertions passed');

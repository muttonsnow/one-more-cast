'use strict';
// 运行商店、存档、实际提竿和遛鱼引擎。仅替换画面、声音和设备输入。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const saves = new Map();
function boot() {
  const noop = () => {};
  const ctx = vm.createContext({
    localStorage: {getItem: k => saves.get(k), setItem: (k,v) => saves.set(k,v)},
    document: {getElementById: () => ({})}, audio: {play: noop},
    page: '', finger: null, reelFinger: null, T: 0, refreshBack: false,
    sync: noop, clearControls: noop, buzz: noop, toast: noop, qteHUD: noop, battleHUD: noop,
    showClimate: noop, showCue: noop, showEscape: noop, showLanded: noop, openPage: noop,
    offerTraits: noop, keeperTalk: noop, updateShop: noop
  });
  ctx.window = ctx;
  for (const file of ['utils','data','tackle','icons','motion','species','state','rules','fight','shops','views','actions','game']) {
    const name = file + '.js';
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',name),'utf8'),ctx,{filename:name});
  }
  const api = vm.runInContext(`
    const has = State.has, current = State.current;
    let seed = 45;
    Math.random = () => seeded(seed++);
    DayNight.setHour(12);
    enter(0, 4242);
    ({State, Rules, Fight, rodModels, shopGoods, shelves, equipmentIndex, hasRod, equippedKey, waters})
  `,ctx);
  return Object.assign(ctx, api);
}

const keys = ['kite','nod','spring','surf'];
const shop = boot();
const stock = shop.shelves().flatMap(([,rows])=>rows.flatMap(([,ids])=>ids));
assert.equal(stock.length, new Set(stock).size, '商品编号重复');
shop.page = 'shop';
shop.State.P.coins = 100000;
for (const key of keys) {
  const rod = shop.rodModels[key];
  assert.ok(rod && stock.includes(rod.sku), key + ' 未上架');
  assert.equal(shop.equipmentIndex[key], rod.sku);
  assert.equal(shop.shopGoods[rod.sku][4], key);
  assert.ok(!shop.hasRod(key));
  const coins = shop.State.P.coins;
  shop.act('buy', rod.sku);
  shop.act('buy', rod.sku);
  assert.equal(shop.State.P.coins, coins - rod.cost, '重复购买不得再次扣款');
  assert.ok(shop.hasRod(key));
}
shop.takeHandRod('kite');
shop.act('buy', shop.equipmentIndex.reel1);
shop.editFit('kite','reel',1);
const g = boot();
const {S,P} = g.State;
assert.equal(g.gearNow().key,'kite');
for (const key of keys) assert.ok(g.hasRod(key));
assert.equal(P.rigs.kite.fit.reel,1);
assert.equal(P.rigs.nod.fit.reel,undefined);

// 逐水域使用实际鱼池，覆盖抽鱼、体重抽样及一次生成跨过 1 kg 的边界。
let large = 0;
for(let region=-1;region<g.waters.length;region++){
  g.enter(0,4242,region);
  g.takeHandRod('rod');
  const pool = g.fishPool();
  for (const id of pool) {
    if(g.species[id].min>=1){
      assert.ok(g.makeFish(id)?.kg>=1);
      large++;
    }
  }
  g.takeHandRod('kite');
  for(const id of pool){
    if(g.species[id].min>=1)assert.equal(g.makeFish(id),null,g.species[id].name);
  }
  for(let i=0;i<50;i++){
    const bait=i%4, id=g.chooseFish(bait);
    if(id===null){
      assert.ok(pool.every(id=>g.species[id].min>=1));
      break;
    }
    const fish=g.makeFish(id,0,bait);
    assert.ok(pool.includes(id) && fish && fish.kg>=g.species[id].min && fish.kg<1,g.species[id].name);
  }
}
assert.ok(large>0);
g.enter(0,4242);
assert.equal(g.makeFish(0,.99).kg,.99);
assert.equal(g.makeFish(0,1),null);
P.bait=1;
const stockBefore=P.stock[1];
g.State.targetFish=g.species.findIndex(sp => sp.name==='金色鲤鱼');
assert.equal(g.chooseFish(1),null);
g.cast();
assert.equal(S.phase,'ready','指定大型鱼也不能越过飞鱼竿上限');
assert.equal(P.stock[1],stockBefore);
g.State.targetFish=null;
P.unlocks.hook4=true;
g.editFit('kite','all');
assert.equal(g.gearNow().hook.minKg||0,0,'自动装配保留能钓小鱼的基础钩');
P.unlocks.hook2=true;
g.editFit('kite','all');
assert.equal(g.gearNow().hook.name,'绣花针','有细钩时优先装配细钩');
g.editFit('kite','hook',4);
assert.equal(g.gearNow().hook.minKg,1);
g.cast();
assert.equal(S.phase,'ready','1 kg 起钓的大钩与飞鱼竿不兼容');
assert.equal(P.stock[1],stockBefore);
g.editFit('kite','hook',0);
P.bait=0;
g.takeHandRod('rod');
assert.ok(g.makeFish(0,1).kg>=1);

const dt = 1/60;
function until(check, seconds, control) {
  for (let i = 0; i < seconds*60; i++) {
    if (check()) return;
    if (control) control();
    g.T += dt;
    g.tick(dt);
  }
  assert.fail(g.equippedKey() + ' 超时，阶段 ' + S.phase + '，体力 ' + S.stamina);
}
// 固定鱼重以测试分界值，照常经过抛竿、试探、真口、圆环和提竿动画。
function hook(key, kg, taps, result) {
  g.enter(0,4242);
  if (key === 'bamboo') g.act('rod','bamboo');
  else g.takeHandRod(key);
  assert.equal(g.rodNow().reel,key!=='bamboo');
  g.State.targetFish = kg <= 1 ? 0 : g.species.findIndex(sp => sp.name==='鲢鱼');
  g.cast();
  until(()=>S.phase==='approach', 6);
  // 防御性回归用例在咬钩后才改重量，正常大鱼不能进入飞鱼竿的咬钩流程。
  if(key!=='kite'||kg<1)S.fish.kg=kg;
  g.liftRod();
  assert.equal(S.phase,'approach',key+' 不能提前提竿');
  until(()=>S.phase==='submerged', 4);
  if(key==='kite'&&kg>=1)S.fish.kg=kg;
  g.liftRod();
  for(let i=0;i<taps;i++){
    assert.equal(S.phase,'bite',key+' '+kg+' kg 第 '+(i+1)+' 次判定');
    until(()=>g.Fight.inZone(),3);
    g.tapQTE();
  }
  assert.equal(S.phase,'hook');
  until(()=>S.phase!=='hook',2);
  assert.equal(S.phase,result,key+' '+kg+' kg');
  if(result==='landed'){
    assert.equal(P.inHand.fish.kg,kg);
    g.Rules.releaseFish();
  }
}
hook('kite',.99,1,'landed');
hook('kite',1,1,'fight');
hook('bamboo',20,1,'landed');
hook('rod',20,2,'fight');
hook('nod',5,0,'fight');
assert.ok(S.stamina>0);

// 只控竿，不转轮，确保收线不是由先前摇轮时的惯性造成。
const steer = ()=>g.moveRod(S.aimCenter);
for(const key of ['rod','spring']){
  hook(key,.45,1,'fight');
  until(()=>S.stamina===0,75,steer);
  assert.equal(S.phase,'fight');
  if(key==='spring'){
    const distance=S.distance;
    g.pushLine(-1);
    for(let i=0;i<60;i++)g.tick(dt);
    assert.ok(S.distance>=distance,'反转时暂停自动收线');
    g.pushLine(0);
    until(()=>S.phase==='landed',12);
  }else{
    for(let i=0;i<12*60;i++)g.tick(dt);
    assert.equal(S.phase,'fight');
  }
}

// 比较两根竿化解同一次猛冲、鱼刚回头时的变化量，排除基础耗力差异。
function counter(key){
  hook(key,12,2,'fight');
  until(()=>S.swim==='rush',12,steer);
  let energy, distance;
  until(()=>S.swim==='return',5,()=>{
    steer();
    energy = S.stamina;
    distance = S.distance;
  });
  assert.ok(S.dashSolved);
  return {spent:energy-S.stamina, pulled:distance-S.distance};
}
const ordinary=counter('rod'), surf=counter('surf');
assert.ok(Math.abs(surf.spent-ordinary.spent-8)<.2,'借潮竿额外消耗 8 点体力');
assert.ok(Math.abs(surf.pulled-ordinary.pulled-2)<.1,'借潮竿额外拉回 2 米');
console.log('special-rods.test.cjs: OK');

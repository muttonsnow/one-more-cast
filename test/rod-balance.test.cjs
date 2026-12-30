'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ctx = vm.createContext({localStorage:{getItem:()=>null,setItem(){}},console});
ctx.window=ctx;
const src=path.join(__dirname,'../src');
for(const name of ['utils','data','tackle','icons','motion','species','state','fight','shops','views']){
  vm.runInContext(fs.readFileSync(path.join(src,name+'.js'),'utf8'),ctx,{filename:name+'.js'});
}
// 运行实际的遛鱼逻辑，单独替换声音、震动和页面回调。固定起始线长与随机序列。
const api=vm.runInContext(`
 const has=State.has,current=State.current;
 const {S,P}=State;
 State.E={region:-1,perks:[]};P.total=10;
 const noop=()=>{};
 const fight=createFight({handsOff:()=>false,audio:noop,buzz:noop,battleHUD:noop,clearControls:noop,releaseLine:()=>S.phase='lost',toast:msg=>S.loss=msg.split('>').pop(),land:()=>S.phase='landed'});
 function start(key,id,kg,seed=7,fit={}){
  Math.random=()=>seeded(seed++);
  P.rigs[key]=profile();P.handKey=key;P.rigs[key].fit=fit;
  Object.assign(S,{phase:'fight',targeted:true,age:0,fx:.5,initial:11,distance:11,loss:''});
  fight.setFish({id,kg},16);
 }
 function simulate(key,name,kg,seed,fit){
  const id=species.findIndex(f=>f.name===name);
  if(id<0)throw Error(name);
  start(key,id,kg,seed,fit);
  const dt=1/30;
  for(let i=0;i<4200&&S.phase==='fight'&&!S.finished;i++){
    S.age+=dt;
    fight.moveRod(S.aimCenter);
    // 对准鱼的反向，猛冲时放线，力竭后持续收线。
    const command=!S.stamina?1:S.rushing?(S.tension>30?-.95:0):S.swim==='warn'?0:S.tension<60?1:0;
    fight.pushLine(command);
    fight.tickFight(dt);
  }
  return {time:+S.age.toFixed(1),loss:S.loss,runs:S.heldRuns,landed:S.finished};
 }
 ;({fight,start,simulate,rodModels,poleResponse,S,species,gearNow,shopGoods,shelves,equipmentIndex,readRigs,profile})
`,ctx);
const {fight,start,simulate,rodModels,poleResponse,S,species,gearNow,shopGoods,shelves,equipmentIndex,readRigs,profile}=api;

// 原有商品编号、配件和已购钓竿保留，旧存档不凭空解锁新竿。
for(const [key,id] of Object.entries({stream:30,mist:31,abyss:32,rod:33})){
  assert.equal(equipmentIndex[key],id);
}
for(const id of [34,35,36])assert.equal(shopGoods[id][3],'bait');
const stock=shelves().flatMap(([,rows])=>rows.flatMap(([,ids])=>ids));
assert.equal(stock.length,new Set(stock).size);
const save={gear:{},rod:'hand'};
readRigs(save,{rigs:{rod:profile(),mist:{...profile(),fit:{hook:3}}},handKey:'mist',unlocks:{hook3:true}});
assert.deepEqual(Object.keys(save.rigs),['rod','mist']);
assert.equal(save.handKey,'mist');
assert.equal(save.rigs.mist.fit.hook,3);

for(const [key,r] of Object.entries(rodModels)){
  assert.equal(shopGoods[r.sku][4],key);
  assert.ok(stock.includes(r.sku));
  for(const [id,sp] of species.entries()){
    for(const kg of [sp.min,sp.max]){
      start(key,id,kg);
      assert.ok(S.band>0 && S.band<.6,sp.name);
      assert.ok(S.pole.work>0 && S.pole.shock>0 && S.pole.haul>0,sp.name);
      assert.equal(gearNow().key,key);
    }
  }
}
const common=poleResponse(rodModels.rod,4,1);
assert.ok(poleResponse(rodModels.stream,4,1).shock<common.shock);
assert.ok(poleResponse(rodModels.mist,4,1).track>common.track);
assert.ok(poleResponse(rodModels.rapids,8,1.28).track>poleResponse(rodModels.rapids,8,.89).track);
const whale=species.findIndex(f=>f.name==='鲸鲨');
let last=0;
for(const kg of [18,40,75,120,180]){
  start('leviathan',whale,kg);
  assert.equal(fight.fishLoad(S.fish),1);
  assert.ok(S.endurance>last);
  last=S.endurance;
}
assert.equal(S.requiredRuns,3);
// 最重的竿也不应支持无脑硬收。
for(let i=0;i<300 && S.phase==='fight';i++){
  S.age+=1/30;fight.pushLine(1);fight.tickFight(1/30);
}
assert.equal(S.phase,'lost');

for(const [name,kg,favored,other] of [
  ['鲫鱼',.5,'reed','rod'],['大口黑鲈',3,'mist','rod'],
  ['翘嘴鲌',8,'rapids','stream'],['青鱼',20,'abyss','reed'],
  ['鲸鲨',180,'leviathan','abyss']
]){
  for(const seed of [7,472]){
    const a=simulate(favored,name,kg,seed),b=simulate(other,name,kg,seed);
    assert.ok(a.landed&&b.landed,name+' '+(a.loss||b.loss));
    assert.ok(a.time<b.time,name+' '+favored+' '+a.time+' / '+other+' '+b.time);
  }
}
console.log('rod-balance.test.cjs: OK ('+Object.keys(rodModels).length+' rods, '+species.length+' species)');

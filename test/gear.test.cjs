'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ctx = vm.createContext({localStorage:{getItem:()=>null,setItem(){}}});
ctx.window=ctx;
for(const name of ['utils','data','tackle','icons','motion','species','state','fight','rules','shops','views']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8'),ctx,{filename:name+'.js'});
}
const {State,gearNow,models,rodSlots,equipmentIndex,shopGoods,waters,rules,DayNight}=vm.runInContext(`
 const noop=()=>{};
 let seed=123;
 Math.random=()=>seeded(++seed);
 const fight=createFight({});
 const rules=createRules({fight:()=>fight,inPage:()=>false,clearControls:noop,sync:noop,now:()=>0,
  hideToast:noop,refreshBack:noop,showClimate:noop,toast:noop,buzz:noop,audio:noop});
 ({State,gearNow,models,rodSlots,equipmentIndex,shopGoods,waters,rules,DayNight})
`,ctx);
const {P,S}=State,fit=P.rigs.rod.fit;
// 散件、钓竿装配和实战均用同一组轮廓。只换色不能通过。
const hooks=vm.runInContext(`[parts.hook0,parts.hookA,parts.hookB,parts.hookC,...models.hook.slice(1)]`,ctx);
const outlines=new Set();
for(const hook of hooks){
 const {form}=ctx.hookDrawing(hook);
 outlines.add(form.bend);
 const index=models.hook.indexOf(hook);
 const icon=index>0?ctx.gearIcon('hook',index):ctx.spareArt(hook);
 assert.ok(icon.includes(form.bend)&&icon.includes(form.tip),hook.name);
}
assert.equal(outlines.size,hooks.length);
assert.equal(shopGoods[39][0],'螺纹钢');
assert.equal(shopGoods[equipmentIndex.hook5][0],'螺纹钢钩');
DayNight.setHour(12);
for(const slot of rodSlots){
 for(let i=1;i<models[slot].length;i++){
  const model=slot+i;
  assert.equal(shopGoods[equipmentIndex[model]][4],model);
 }
}
const seen=new Set();
let casts=0;
for(let region=-1;region<waters.length;region++){
 for(const [hook,minimum] of [[0,0],[4,1],[3,5],[5,15]]){
  fit.hook=hook;
  assert.equal(gearNow().hook.minKg||0,minimum);
  for(const bait of [0,1,2,4,5,6]){
   for(const hour of [0,12]){
    DayNight.setHour(hour);
    rules.enter(0,3456,region);
    P.bait=bait;P.stock[bait]=3;P.total=hour;P.smallReleased=hour;
    if(hour)State.E.perks=[7];
    const available=rules.fishPool().some(id=>ctx.species[id].max>=minimum);
    rules.cast();
    if(!available){
     assert.equal(S.phase,'ready');assert.equal(P.stock[bait],3);continue;
    }
    for(let i=0;i<490&&S.phase!=='submerged';i++){
     rules.tick(.1);
     if(S.phase==='approach'&&S.fish.kg<minimum){
      assert.equal(S.willBite,false);seen.add(hook);
     }
    }
    assert.equal(S.phase,'submerged',JSON.stringify([region,hook,bait,hour]));
    assert.ok(S.fish.kg>=minimum);
    const sp=ctx.species[S.fish.id];
    assert.ok(S.fish.kg>=sp.min&&S.fish.kg<=sp.max);
    casts++;
   }
  }
 }
}
// 原来的散件大钩也受门槛限制，且保底不能把试口变为吞钩。
rules.enter(0,555);
fit.hook=0;P.gear.hook='hookC';
assert.equal(gearNow().hook.minKg,5);
S.encounterFish={id:0,kg:.5};S.sinceBite=44.99;
rules.approach();assert.equal(S.willBite,false);rules.tick(.2);
assert.equal(S.phase,'waiting');assert.ok(S.encounterFish.kg>=5);
assert.ok(seen.has(5));
// 指定不兼容的小鱼时，不能扣饵或凭空增重。
rules.resetState();State.targetFish=0;P.stock[1]=5;P.bait=1;
rules.cast();assert.equal(S.phase,'ready');assert.equal(P.stock[1],5);
assert.equal(rules.makeFish(0),null);
State.targetFish=1;
const weights=new Set();
for(let i=0;i<200;i++){
 const f=rules.makeFish(1);
 assert.ok(f.kg>=5&&f.kg<=12);
 weights.add(f.kg);
}
assert.ok(weights.size>100);
P.rod='bamboo';State.targetFish=0;
assert.equal(rules.makeFish(0).id,0);
P.rod='hand';P.gear.hook='';P.gear.float='floatE';
const windowFor=h=>{
 DayNight.setHour(h);S.fish={id:0,kg:.5};S.biteKind='hei';rules.takeFloat();return S.limit;
};
assert.ok(windowFor(23)>windowFor(12));
console.log('gear.test.cjs: OK',casts,'casts,',waters.length+1,'waters');

'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ctx = vm.createContext({localStorage:{getItem:()=>null,setItem(){}},console});
ctx.window=ctx;
for(const name of ['utils','data','tackle','icons','motion','species','state','fight','shops','views']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8'),ctx,{filename:name+'.js'});
}
const {P,S,fight,gearNow,parts,models,profile,lineSpec,whale,reset}=vm.runInContext(`
 const {P,S,has,current}=State;
 State.E={perks:[1],region:0};P.total=10;
 const whale=species.findIndex(f=>f.name==='鲸鲨');
 const noop=()=>{};
 const fight=createFight({
   inPage:()=>false,phase:p=>S.phase=p,audio:noop,buzz:noop,clearControls:noop,battleHUD:noop,
   releaseLine:()=>S.phase='lost',toast:msg=>S.loss=msg,handsOff:()=>true,
   fishPool:()=>[3],makeFish:id=>({id,kg:14})
 });
 function reset(fit={},legacy='',distance=8){
   Math.random=()=>.5;
   P.rod='hand';P.handKey='leviathan';P.gear={spool:legacy};P.rigs.leviathan=profile();P.rigs.leviathan.fit=fit;
   Object.assign(S,{phase:'hook',fish:{id:0,kg:.5},distance,initial:8,target:0,fx:.5,age:0,q:{damage:12},targeted:true,loss:''});
   fight.strike(1);
 }
 ;({P,S,fight,gearNow,parts,models,profile,lineSpec,whale,reset})
`,ctx);

// 四只可拆线杯和五只新款线杯都用同一套线径换算。
const cups=[['spool0',120],['spoolA',90],['spoolB',135],['spoolC',150],[1,100],[2,70],[3,240],[4,140],[5,300]];
const diameters=[.20,.22,.16,.28,.24,.34];
for(const [cup,metres] of cups){
  const legacy=typeof cup==='string';
  for(const [index,mm] of diameters.entries()){
    const capacity=Math.round(metres*(.20/mm)**2);
    assert.ok(capacity>19);
    for(const out of [3,8,19]){
      reset({spool:legacy?0:cup,line:index},legacy?cup:'',out);
      assert.equal(S.phase,'fight');
      assert.equal(S.distance,out);
      assert.equal(S.maxDistance,capacity);
      assert.equal(gearNow().spool.capacity,capacity);
      const spec=mm.toFixed(2)+' mm · 容线 '+capacity+' m';
      assert.equal(lineSpec('line',models.line[index]),spec);
      assert.equal(lineSpec('spool',legacy?parts[cup]:models.spool[cup]),spec);
      fight.setFish({id:whale,kg:180});
      assert.equal(S.maxDistance,capacity);
      assert.equal(S.distance,out);
    }
  }
}

// 试装未上手的竿不能串用手中钓竿的线杯和鱼线。
reset({spool:2,line:5});
P.rigs.rod=profile();P.rigs.rod.fit={line:2,spool:5};
assert.equal(lineSpec('line',models.line[2],'rod'),'0.16 mm · 容线 469 m');
assert.equal(lineSpec('spool',models.spool[5],'rod'),'0.16 mm · 容线 469 m');
assert.equal(gearNow().spool.capacity,24);
S.distance=23.99;assert.equal(fight.checkLine(1/60),true);
S.distance=24;assert.equal(fight.checkLine(1/60),false);
assert.equal(S.phase,'lost');assert.match(S.loss,/线杯见底/);

// 执行真正的抢钩分支，保持已放出的线。
reset({spool:3,line:3});
const total=S.maxDistance;
Object.assign(S,{targeted:false,chased:false,distance:13.4,stamina:50});
for(let frame=0;frame<65&&S.fish.id===0;frame++)fight.tickFight(1/60);
assert.equal(S.fish.id,3);
assert.equal(S.distance,13.4);
assert.equal(S.maxDistance,total);

// 超深线杯也保留无人控竿时的脱钩保护，重新操作应重置计时。
reset({spool:5,line:2});
Object.assign(S,{untended:59.99,targeted:false});
fight.moveRod(.25);
fight.tickFight(1/30);
assert.equal(S.phase,'fight');
assert.ok(S.untended<.1);
S.untended=59.99;
fight.tickFight(1/30);
assert.equal(S.phase,'lost');
assert.match(S.loss,/脱钩/);

// 同类鱼在同样的操控与随机序列下，大鱼的第一次猛冲更有力、出线更远。
function burst(kg){
  reset({spool:5,line:5,hook:5});
  fight.setFish({id:whale,kg});
  S.nextRun=0;
  for(let frame=0;frame<200&&S.swim!=='return'&&S.phase==='fight';frame++){
    S.age+=1/60;
    fight.tickFight(1/60);
  }
  assert.equal(S.swim,'return');
  return {out:S.distance,force:S.runForce};
}
const small=burst(3),large=burst(18),giant=burst(180);
assert.ok(small.out<large.out && large.out<giant.out);
assert.ok(small.force<large.force && large.force<giant.force);
console.log('line-capacity.test.cjs: OK (54 combinations, strikes, chase, runs, spool limit)');

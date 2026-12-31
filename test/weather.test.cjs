'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx=vm.createContext({localStorage:{getItem:()=>null,setItem(){}}});
ctx.window=ctx;
for(const name of ['utils','data','tackle','icons','motion','species','state','fight','rules']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8'),ctx,{filename:name+'.js'})
}
const {State,Weather,Motion,Feeding,FishTrade,rules}=vm.runInContext(`
 const noop=()=>{};
 let seed=123;
 Math.random=()=>seeded(++seed);
 const fight=createFight({});
 const rules=createRules({fight:()=>fight,inPage:()=>false,clearControls:noop,sync:noop,now:()=>0,
  hideToast:noop,refreshBack:noop,showClimate:noop,toast:noop,buzz:noop,audio:noop});
 ({State,Weather,Motion,Feeding,FishTrade,rules})
`,ctx);
const w=Weather.settings;
const labels=new Set();
for(let region=-1;region<12;region++)for(const season of ['春','夏','秋','冬']){
 const e={region,season,seed:43211};
 for(let t=0;t<1600;t++){
  const {rain=0,cloud=0}=e;
  e.played=t;Weather.step(e,1);
  assert.ok(Math.abs(e.rain-rain)<.05&&Math.abs(e.cloud-cloud)<.05);
  assert.ok(e.wind<=1&&Math.abs(Math.hypot(e.windX,e.windZ)-e.wind)<1e-6);
  assert.ok(!e.flash);
  labels.add(e.weather)
 }
}
assert.equal(labels.size,6);
rules.enter(0,123,-1);
State.E.season='冬';
for(const [mode,wait,bonus] of [['clear',1,0],['cloud',.9,5],['drizzle',.8,10],['storm',1.1,-5]]){
 w.mode=mode;rules.weather(0);
 const a=Feeding.conditions(State.E,{dark:0,twilight:0});
 assert.equal(a.wait,wait);assert.equal(a.bonus,bonus);assert.equal(State.E.snow,false)
}
function throwRod(dir,float=''){
 w.mode='wind';w.direction=dir;rules.enter(0,123,-1);
 State.P.gear.float=float;rules.cast();
 const s=State.S;
 s.phase='waiting';s.age=2;
 for(let i=0;i<100;i++){State.E.played+=.05;rules.weather(.05)}
 const p=Motion.lineContact(s,5);
 assert.equal(p.dip,0);
 assert.ok(Math.abs(p.bob)<4);
 return {x:p.x,d:s.distance}
}
assert.ok(throwRod('left').x<.46);
assert.ok(throwRod('right').x>throwRod('right','floatC').x);
assert.ok(throwRod('head').d<throwRod('tail').d);
function sample(mode){
 w.mode=mode;rules.enter(0,45321,-1);
 const grades=[0,0,0,0,0];
 for(let i=0;i<24000;i++){
  const f=rules.makeFish(1,0,0,1);
  assert.ok(f.kg>=1);
  grades[FishTrade.gradeOf(f)]++
 }
 return grades
}
const ordinary=sample('clear'),wet=sample('storm');
for(const i of [2,3])assert.ok(wet[i]/wet[0]>ordinary[i]/ordinary[0]*1.08);
w.mode='auto';rules.weather(0);
assert.equal(State.E.weather,'晴');
console.log('weather.test.cjs: 13 waters, 4 seasons, wind, bite conditions, hook floor & storm size weighting OK')

// node --test test/travel.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8');
const ctx=vm.createContext({window:{species:[]}});
const {airport,quote}=vm.runInContext([src('species'),src('travel'),'Travel'].join('\n;\n'),ctx);
const fares=[0,1400,7300,1500,7000,13800,5000,2900,3900,6200,3800,5500,4800];
assert.equal(vm.runInContext('waters.length',ctx),fares.length-1);
assert.equal(airport(-1).site,'旧日湖');
for(let from=-1;from<12;from++){
 assert.equal(airport(from).fare,fares[from+1]);
 for(let to=-1;to<12;to++){
  const fare=from===to?0:fares[from+1]+fares[to+1];
  const trip=quote(from,to,fare);
  assert.equal(trip.fare,fare);
  assert.equal(trip.flight,from!==to);
  assert.equal(trip.transfer,from!==to&&from>=0&&to>=0);
  assert.equal(trip.after,0);
  assert.equal(trip.short,0);
  assert.equal(quote(to,from,fare).fare,fare);
  if(fare)assert.equal(quote(from,to,fare-1).short,1);
  const enough=quote(from,to,fare+fares[to+1]);
  assert.equal(enough.reserve,fares[to+1]);
  assert.equal(enough.after,enough.reserve);
  assert.equal(enough.missing,0);
  if(to>=0)assert.equal(quote(from,to,enough.coins-1).missing,1);
 }
}
for(const bad of [12,-2,0.5,'0',NaN,null])assert.equal(quote(-1,bad,100),null);
for(const bad of [-1,0.5,'100',NaN,null])assert.equal(quote(-1,9,bad),null);
assert.equal(quote(-1,9,4500).missing,3100);

// 同一地图只收起航图，不重置本次钓鱼的强化和天气。
const start={region:-1,perks:[1]};
const State={P:{region:-1,coins:100},E:start,save(){this.saved={...this.P}}};
Object.assign(ctx,{State,page:'map',matchMedia:()=>({matches:true}),
 openPage:(name,arg)=>{ctx.page=name;ctx.pageArg=arg},closePage:()=>ctx.page='',
 enter:(kind,seed,region)=>{State.E={kind,region}},toast(){},icon(){},sync(){},cash(){}});
const act=vm.runInContext(src('actions')+'\n;act',ctx);
act('zone',12);assert.equal(ctx.page,'map');
act('zone',-1);assert.equal(ctx.page,'');assert.equal(State.E,start);assert.equal(State.saved,undefined);

// 直接点击地图出机票，取消和余额不足都不扣款。余额改变后需要重新确认。
ctx.openPage('map');act('zone',9);
assert.equal(ctx.page,'ticket');assert.equal(ctx.pageArg.to,9);assert.equal(ctx.pageArg.short,3700);
act('board');assert.equal(ctx.page,'ticket');assert.equal(State.saved,undefined);
act('itinerary');assert.equal(ctx.page,'map');assert.equal(State.E,start);assert.equal(State.P.coins,100);
State.P.coins=8000;
act('zone',9);State.P.coins=4500;act('board');
assert.equal(ctx.page,'ticket');assert.equal(ctx.pageArg.missing,3100);assert.equal(State.saved,undefined);
act('board');act('board');assert.deepEqual(State.saved,{region:9,coins:700});
assert.deepEqual(State.E,{kind:0,region:9});

// 返程单独付费，旧存档里的试钓鱼不计入可售金额。
ctx.openPage('map');act('zone',-1);act('board');assert.equal(State.E.region,9);
assert.equal(ctx.pageArg.short,3100);act('itinerary');ctx.openPage('basket');
State.P.basket=[{trial:true,price:5000},{id:66,kg:16.48,price:313,premium:false}];
act('sell',0);assert.equal(State.P.coins,700);
act('sellAll');assert.equal(State.P.coins,3800);assert.equal(State.P.basket.length,1);assert.ok(State.P.basket[0].trial);
ctx.openPage('map');act('zone',-1);act('board');
assert.equal(State.saved.coins,0);assert.equal(State.saved.region,-1);
assert.deepEqual(State.E,{kind:0,region:-1});

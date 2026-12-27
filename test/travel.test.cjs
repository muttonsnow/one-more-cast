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
  const trip=quote(from,to,0,fare);
  assert.equal(trip.fare,fare);
  assert.equal(trip.transfer,from!==to&&from>=0&&to>=0);
  assert.equal(trip.after,0);
  assert.equal(quote(to,from,1,fare).total,fare);
  assert.equal(quote(from,to,2,fare).short,15);
  assert.equal(quote(from,to,3,fare)===null,from!==to);
  const enough=quote(from,to,2,fare+15+fares[to+1]);
  assert.equal(enough.reserve,fares[to+1]);
  assert.equal(enough.after,enough.reserve);
  assert.equal(enough.missing,0);
  if(to>=0)assert.equal(quote(from,to,2,enough.coins-1).missing,1);
 }
}
for(const bad of [12,-2,0.5,'0',NaN,null])assert.equal(quote(-1,bad,0,100),null);
assert.equal(quote(-1,9,0,4500).missing,3100);
assert.equal(quote(-1,9,9,5000),null);

// 预览和取消免费，余额变化需重新确认。购买不能重复扣款，回程单独付费。
const State={P:{region:-1,coins:100},E:{region:-1},save(){this.saved={...this.P}}};
Object.assign(ctx,{State,page:'map',pageArg:9,matchMedia:()=>({matches:true}),
 openPage:(name,arg)=>{ctx.page=name;ctx.pageArg=arg},closePage:()=>ctx.page='',
 enter:(kind,seed,region)=>{State.E={kind,region}},toast(){},icon(){},sync(){},cash(){}});
const act=vm.runInContext(src('actions')+'\n;act',ctx);
act('travel',0);act('board');assert.equal(ctx.page,'ticket');assert.equal(State.saved,undefined);
act('itinerary');assert.equal(ctx.page,'map');assert.equal(ctx.pageArg,9);
State.P.coins=8000;
act('travel',0);State.P.coins=4500;act('board');
assert.equal(ctx.page,'ticket');assert.equal(ctx.pageArg.missing,3100);assert.equal(State.saved,undefined);
act('board');act('board');assert.deepEqual(State.saved,{region:9,coins:700});
ctx.openPage('map',-1);act('travel',0);act('board');assert.equal(State.E.region,9);
State.P.basket=[{trial:true,price:5000},{price:3100}];
act('sell',0);assert.equal(State.P.coins,700);
act('sellAll');assert.equal(State.P.coins,3800);assert.equal(State.P.basket.length,1);assert.ok(State.P.basket[0].trial);
ctx.openPage('map',-1);act('travel',0);act('board');
assert.equal(State.saved.coins,0);assert.equal(State.saved.region,-1);

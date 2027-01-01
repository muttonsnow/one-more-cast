const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const ctx=vm.createContext({window:{},State:{E:{region:-1}}});
const trade=vm.runInContext(fs.readFileSync(__dirname+'/../src/species.js','utf8')+'\n;FishTrade',ctx);
const fish=ctx.window.species;
assert.equal(fish.length,300);
for(const [id,sp] of fish.entries()){
 const amounts=new Set();
 for(let r=-1;r<12;r++){
  const rate=trade.rate(id,r),f={id,kg:sp.min,premium:false};
  amounts.add(rate);
  assert.ok(rate>0&&Number.isFinite(rate));
  const amount=trade.quote(f,r);
  assert.equal(amount,Math.max(1,Math.round(rate*(sp.reward?(ctx.sizeTierRange(id,0)[1]===sp.min?.5:.45):f.kg))));
  assert.equal(trade.total([f,f,{...f,trial:true}],r),2*amount);
  if(sp.reward){
   let last=0;
   for(const [tier,mult] of [.5,1,2,4,8].entries()){
    const range=ctx.sizeTierRange(id,tier);
    if(!range)continue;
    assert.equal(trade.factor(id,tier),mult);
    for(const kg of range){
     const q=trade.quote({...f,kg},r);
     assert(q>=last,sp.name+' '+kg);
     last=q
    }
   }
   assert(last>amount,sp.name)
  }
 }
 assert.equal(amounts.size,13,sp.name)
}
const carp={id:1,kg:10,price:80};
assert.equal(trade.quote(carp),360);
assert.equal(trade.quote(carp,0),311);
assert.equal(trade.quote(carp,11),454);
assert.equal(trade.quote({...carp,price:104}),468);
assert.equal(trade.quote({...carp,price:104,premium:false}),360);
assert.equal(trade.quote({...carp,trial:true}),0);
assert.equal(trade.quote({id:58,kg:88}),3162);
const squid=fish.findIndex(s=>s.kind==='colossal');
assert.equal(trade.quote({id:squid,kg:220},11),30986);
assert.equal(trade.quote({id:squid,kg:260},11),68640);
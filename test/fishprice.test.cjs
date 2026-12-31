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
  assert.equal(amount,Math.max(1,Math.round(rate*(sp.reward?1:f.kg))));
  assert.equal(trade.total([f,f,{...f,trial:true}],r),2*amount);
  if(sp.reward)assert.equal(trade.quote({...f,kg:sp.max},r),amount)
 }
 assert.equal(amounts.size,13,sp.name)
}
const carp={id:1,kg:10,price:80};
assert.equal(trade.quote(carp),120);
assert.equal(trade.quote(carp,0),104);
assert.equal(trade.quote(carp,11),151);
assert.equal(trade.quote({...carp,price:104}),156);
assert.equal(trade.quote({...carp,price:104,premium:false}),120);
assert.equal(trade.quote({...carp,trial:true}),0);
assert.equal(trade.quote({id:58,kg:88}),3000);
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx=vm.createContext({});
for(const name of ['utils','data','motion']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8'),ctx)
}
const motion=vm.runInContext('Motion',ctx);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b);
for(const [w,h] of [[390,844],[365,568],[430,932]]){
 for(const aim of [-1,0,1])for(const wind of [-1,0,1]){
  const s={aim,target:aim,windDrift:wind*.026,windY:-.018,initial:8,distance:8,age:0,phase:'waiting'};
  const depth=motion.floatScale(motion.waterRow(s));
  const pose=k=>motion.castPose(w,h,s,3+k*motion.castTime,k,wind,wind*6,depth);
  let prev=pose(0);
  for(let i=1;i<=Math.ceil(60*motion.castTime);i++){
   const p=pose(Math.min(1,i/(60*motion.castTime)));
   assert.ok(p.fx>0&&p.fx<w&&p.fy>0&&p.fy<h);
   assert.ok(Math.hypot(p.tx-prev.tx,p.ty-prev.ty)<h*.065);
   assert.ok(Math.hypot(p.fx-prev.fx,p.fy-prev.fy)<h*.065);
   near(p.z,motion.rodScale(w));
   assert.ok(p.zoom<=prev.zoom+1e-8&&p.zoom>0);
   for(const length of [151,167,188]){
    const by=p.by-42*p.z;
    const r=motion.projectRod(w,h,length,p.bx,by,p.cx,p.cy,p.tx,p.ty,1);
    let arc=0;
    for(let n=0;n<24;n++){
     const u=(n+.5)/24;
     arc+=Math.hypot((r.cx-p.bx)*(1-u)+(r.tx-r.cx)*u,(r.cy-by)*(1-u)+(r.ty-r.cy)*u)/12
    }
    assert.ok(Math.abs(arc-motion.rodLength(w,h,length))<1)
   }
   prev=p
  }
  const t=3+motion.castTime,water=motion.lineContact(s,t);
  near(prev.zoom,w/396*motion.floatScale(water.y));
  near(prev.fx,w*water.x);near(prev.fy,h*water.y+water.bob);
  near(prev.tx,w*(.65+aim*.29+.016*Math.sin(t*1.2))+wind*6);
  near(prev.cx,prev.bx+(prev.tx-prev.bx)*.38);
  near(prev.cy,h*.60);near(prev.drop,0);near(prev.left,1)
 }
}
console.log('casting: 27 trajectories and landing positions OK')

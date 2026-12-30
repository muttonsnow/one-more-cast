// 船边钓具。场景由 Canvas 合成；背包小图和不支持 WebGL 的设备保留旧绘制。
const Rig3D=(()=>{
 let batch,scene,failed=false;
 const ink='#102331',silver='#c5dcda',brass='#efae55';
 function fail(error){
  failed=true;
  if(batch)batch.dispose();
  console.warn('已切换到二维钓具',error)
 }
 function begin(w,h,ratio,s,t){
  if(failed||typeof THREE==='undefined')return null;
  if(!batch){
   batch=makeRigBatch(THREE);
   if(!batch){failed=true;return null}
   scene=create(batch)
  }
  if(batch.lost)return null;
  batch.begin(w,h,ratio,DayNight.night());
  scene.start(w,h,s,t);return scene
 }
 // 船体模型与前景共用 WebGL 上下文。网口只需低频更新，水面位移每帧由船舷层处理。
 function deck(ctx,w,h,ratio,t){
  const k=w/390;
  ctx.save();
  try{
   if(!begin(w,h,ratio,State.S,t))return false;
   batch.place(0,h-6*k,0,0,k);
   bowMesh3D(batch,t);netMesh3D(batch,t,State.P.basket.length);
   ctx.translate(0,6-h/k);ctx.scale(1/k,1/k);
   batch.render(ctx);
   return true
  }catch(error){fail(error);return false}
  finally{ctx.restore()}
 }
 const fishMeshes={1:carpFishMesh3D,2:carpFishMesh3D,37:longFishMesh3D,57:oceanFishMesh3D,63:oceanFishMesh3D,76:longFishMesh3D};
 function catchModel(ctx,no,profile,x,y,len,angle,t,shape,flop,yaw){
  if(!fishMeshes[no])return false;
  try{
   if(!begin(W,H,R,State.S,t))return false;
   batch.place(x,y,0,angle,len/100,yaw+.044*Math.sin(t*1.8));
   fishMeshes[no](batch,no,t,shape,flop,profile);
   batch.render(ctx);return true
  }catch(err){fail(err);return false}
 }
 // 网口最多两条鱼。转身和游动用原来的轨迹，鱼鳍与摆尾按每秒 12 帧缓存。
 const swimmers=[];
 function penFish(ctx,no,profile,len,t,flip,body,lane){
  if(!fishMeshes[no]||!batch||batch.lost||failed)return false;
  let slot=swimmers[lane];
  if(!slot){
   const cv=document.createElement('canvas');
   cv.width=cv.height=240;
   swimmers[lane]=slot={cv,c:cv.getContext('2d')}
  }
  const key=[no,body,Math.floor(t*12),Math.round(DayNight.night()*8)].join('/');
  if(key!==slot.key){
   const c=slot.c;
   c.setTransform(2,0,0,2,120-W,120-H);c.clearRect(0,0,W,H);
   if(!catchModel(c,no,profile,W/2,H/2,100,0,t,body,0,.16*Math.cos(t*2)))return false;
   slot.key=key
  }
  ctx.save();if(flip)ctx.scale(-1,1);
  ctx.drawImage(slot.cv,-.6*len,-.6*len,len*1.2,len*1.2);ctx.restore();
  return true
 }
 function create(m){
  const curve=new THREE.CubicBezierCurve3(),thread=new THREE.QuadraticBezierCurve3();
  const temp=new THREE.Vector3();
  let H,s,t,tip,cacheKey,cacheY,tipV=0,rebound=0,lastTime=0,lastY=0,lastPhase='',lastSkin;
  function start(w,h,state,time){H=h;s=state;t=time;cacheKey=null}
  // 托架上的整套装备只随船上下移动，静止时复用局部透明图。
  function idle(ctx,g,p){
   if(s.phase!=='ready'||p.clip!==1||p.hand||s.swept)return false;
   cacheKey=[g.key,g.reel?.name,g.cup?.name,g.spool.name,g.hook.name,g.pad.name,g.float.name,g.line?.name,
    State.P.bait,rotorAngle,s.aim,Math.round(DayNight.night()*30),p.z,p.bx].join('|');
   cacheY=p.by;
   return m.reuse(ctx,cacheKey,cacheY)
  }
  // 受竿尖运动激励的阻尼弹簧。用解析衰减，切换标签页后不累积位移。
  function spring(y,skin){
   const dt=t-lastTime;
   if(lastSkin!==skin||dt>.14||!lastPhase||s.phase==='ready'){rebound=tipV=0}
   else if(dt>0){
    const soft=skin.handle==='bamboo'||skin.handle==='shell'||skin.handle==='reed';
    const omega=soft?17:skin.handle==='steel'?31:23;
    const decay=Math.exp(-dt*(soft?7:11)),u=Math.cos(dt*omega),v=Math.sin(dt*omega);
    const old=rebound-clamp((y-lastY)*.26,-7,7);
    rebound=clamp(decay*(old*u+tipV*v/omega),-11,11);
    tipV=decay*(tipV*u-old*omega*v)
   }
   lastTime=t;lastY=y;lastPhase=s.phase;lastSkin=skin;
   return rebound
  }
  // 三次空间曲线；近端沿握把轴出发，最后一段承担更大弯曲。
  function pole({bx,by,cx,cy,tx,ty,z,skin,gear,angle,frame,spin,load,pose}){
   const bamboo=!frame,kind=skin.handle,steel=kind==='steel',fine=kind==='reed';
   const clip=pose?.clip||0,l=Math.max(1,Math.hypot(tx-bx,ty-by));
   const d=l*(.72-.3*clip),sway=clamp(s.aim||0,-1,1);
   const flex=bamboo?.32:steel?-.19:kind==='shell'?.28:fine?.18:kind==='braid'?-.1:.05;
   const k=(2+flex)/3,whip=spring(ty,skin)*z;
   curve.v0.set(bx,by,0);
   curve.v1.set(lerp(bx,cx,k),lerp(by,cy,k),-d*.15);
   curve.v2.set(lerp(tx,cx,k),lerp(ty,cy,k)+whip,-d*.58);
   curve.v3.set(tx,ty+whip,-d);
   function at(u){return curve.getPoint(u,temp).toArray()}
   function radius(u){
    const end=bamboo?1.58:steel?1.6:fine?.98:1.22;
    return z*lerp(skin.r,end,Math.pow(u,steel?.91:.76))
   }
   m.place();
   const shaft=skin.shaft,facets=[shaft[1],shaft[4],shaft[2],shaft[3],shaft[2],shaft[1],shaft[0],shaft[1],shaft[2],shaft[1]];
   const heat=load>=.81?'#ff542b':load>=.66?'#ffc555':null;
   let prev;
   for(let i=0;i<=24;i++){
    const u=i/24,center=at(u),dir=m.axis(at(Math.max(0,u-.003)),at(Math.min(1,u+.003)));
    const ring=m.section(center,dir,radius(u),10);
    if(i)m.join(prev,ring,heat&&i>17?heat:facets);
    prev=ring
   }
   function collar(u,wide,add,col){
    const len=wide*z/(l*2),a=Math.max(0,u-len),b=Math.min(1,u+len);
    m.tube(at(a),at(b),radius(a)+add*z,radius(b)+add*z,col,10,false)
   }
   const knots=bamboo?[.115,.29,.46,.61,.745,.862,.954]:kind==='shell'?[.43,.49,.55]:fine?[.44,.61,.79]:kind==='braid'?[.34,.605]:[.383,.685];
   for(const u of knots){
    collar(u,bamboo?4.2:4,bamboo?1.15:.68,bamboo?'#685735':ink);
    collar(u,bamboo?2.4:1.65,bamboo?1.4:.91,bamboo?'#ebce77':skin.wrap)
   }
   if(bamboo){
    collar(.986,5,.96,'#ce451d');
    tip=at(1);m.ball(tip,1.8*z,1.8*z,1.8*z,'#ffe69c')
   }else{
    const rings=skin.eyes;
    for(let i=0;i<(fine||steel?4:2);i++){
     const u=(24+i*5)*z/l;
     if(u<rings[0]-.03)collar(u,steel?2.5:1.6,.65,i%2?skin.wrap:ink)
    }
    // 每只导环位于竿身切线法平面上。使用同一个三维中心穿线，不从屏幕坐标猜线头。
    const guides=[];
    for(let j=0;j<rings.length;j++){
     const u=rings[j],p=at(u),r=radius(u),a=m.axis(at(u-.002),at(Math.min(1,u+.002)));
     const g=z*(2.35+4.7*(1-j/(rings.length-1))**1.5*skin.r/6.65);
     const L=Math.hypot(a[0],a[1])||1,nx=-a[1]/L,ny=a[0]/L;
     const twist=.16+sway*.35+.18*(pose?.fly||0);
     const co=Math.cos(twist),si=Math.sin(twist);
     function on(x,y,q=0){
      const v=x*co-y*si,b=y*co+x*si;
      return [p[0]+nx*v-ny*a[2]*b+q*a[0],p[1]+ny*v+nx*a[2]*b+q*a[1],p[2]+L*b+q*a[2]]
     }
     const dist=r+g*1.78;
     collar(u,(2*g/z+3),.9,ink);
     collar(u-(g+.15*z)/l,1.6,1.2,skin.wrap);
     const w=g*.98;
     for(const sign of [-1,1])m.tube(on(-r,0,sign*w),on(-dist+g*.75,0,sign*.3*w),1.15*z,.83*z,silver,5,false);
     const eye=(R)=>Array.from({length:13},(_,i)=>on(-dist+R*Math.cos(i*TAU/12),R*Math.sin(i*TAU/12)));
     m.wire(eye(g-.42*z),.99*z,ink,5);
     m.wire(eye(g+.38*z),.63*z,kind==='leather'||steel?skin.wrap:silver,5);
     guides.push(on(-dist,0))
    }
    tip=guides[guides.length-1];
    // 摇柄跟手，转子还随自动出线、鱼口和力竭惯性转动。
    const out=s.phase==='ready'?0:s.phase==='casting'?(s.distance||0)*clamp((s.age/s.limit-.55)/.45):s.distance||0;
    const fill=clamp(1-out/gear.spool.capacity);
    m.place(bx,by,0,angle,z);
    const bail=reelMesh3D(m,gear,frame,spin,skin,s,fill,2*rotorAngle);
    const from=m.point(bail);
    m.place();
    m.strand([from,...guides],Math.max(.84,1.06*z),gear.line.color||'#e2f1de')
   }
   m.place(bx,by,0,angle,z);
   handle(skin,Math.max(130,Math.min(310,(H-by+20)/(z*Math.max(.32,Math.cos(angle))))));
   m.place();
   return {bx,by,angle,z,tipX:tip[0],tipY:tip[1]}
  }
  // 和真实摇柄共用握点。换手中途先向玩家方向抬手，再合拢手指。
  function hands(r,hand,left,tight,reach,spin,frame){
   const {bx,by,angle,z}=r,cs=Math.cos(angle),sn=Math.sin(angle);
   function handAt(side,x,y,depth,twist,crank){
    m.place(bx+z*(x*cs-y*sn),by+z*(x*sn+y*cs),z*depth,angle+twist,z);
    gripMesh3D(m,side,angle+twist,tight,crank,t)
   }
   if(hand>0)handAt(1,53*(1-hand),194*(1-hand),0,0,0);
   if(left>0){
    const twist=(.18+.08*Math.sin(spin))*reach;
    const x=-48*(1-left)+(frame?.gripX||0)*reach+13*Math.sin(twist);
    const y=194*(1-left)+lerp(83,(frame?.gripY||0)-13*Math.cos(twist),reach);
    const depth=(frame?.size||1)*(13+8*Math.cos(spin))*reach+30*Math.sin(Math.PI*reach);
    handAt(-1,x,y,depth,twist,reach)
   }
   m.place()
  }
  function handle(skin,end){
   const kind=skin.handle,trim=skin.wrap;
   const grip={cork:'#da9953',reed:'#d7c57a',shell:'#a83621',pearl:'#a9cddd',braid:'#152a46',leather:'#594032',steel:'#495865',bamboo:'#cbb858'}[kind];
   const band=(y,Y,r,R,col)=>m.tube([0,y,0],[0,Y,0],r,R,col,10,false);
   if(kind==='bamboo'){
    band(-17,end,6.4,10,grip);
    for(const y of [-12,46,106])if(y<end){
     const r=7.4+3*(y+15)/(end+17);
     band(y-3,y+2,r,r,'#796137');band(y-1,y+1,r+.3,r+.3,'#ffdd84')
    }
    band(0,36,7.55,8.1,'#703b2d');
    for(let i=0;i<9;i++)band(i*4,i*4+2,8.2,8.2,'#bc5b32');
    return
   }
   const r=kind==='reed'?8.2:kind==='steel'?11:9.8,seat=skin.seat[2];
   band(-23,-19,skin.r,7.6,silver);
   band(-19,-3,7.6,r,seat);
   band(-16,-9,8.7,9.2,ink);
   band(-8,-6,9.7,9.7,silver);
   band(-4,-1,r+.45,r+.55,trim);
   band(-1,29,r,r+.85,grip);band(29,36,r+1,r+1,ink);
   band(30,32,r+1.45,r+1.45,trim);
   band(36,end,r+.91,r+2.75,grip);
   band(36,39,r+1.6,r+1.35,silver);
   for(const start of [0,40]){
    const limit=start?Math.min(end,145):27;
    const width=y=>r+(start?.91+1.84*(y-36)/(end-36):.85*y/30);
    if(kind==='cork'){
     for(let y=start+3;y<limit;y+=4.35){
      const x=Math.sin(19*y)*5,a=Math.sqrt(width(y)**2-x*x);
      m.tube([x-1.5,y,a],[x+1.5,y-.48,a],.68,.44,'#75432a',4,false)
     }
    }else if(kind==='shell'||kind==='reed'){
     for(let y=start+2;y<limit;y+=kind==='reed'?6:9){
      const R=width(y)+1;
      band(y,y+3,R,R-.22,kind==='reed'?'#63532f':'#461f20');band(y,y+1.05,R+.15,R+.15,trim)
     }
    }else{
     const steel=kind==='steel',braid=kind==='braid';
     for(let y=start+4;y<limit;y+=steel?9:12){
      for(const dir of braid?[-1,1]:[1]){
       const knots=[];
       for(let i=0;i<=7;i++){
        const a=-1.57+3.14*i/7,h=y+dir*a*2.55,R=width(h)+.27;
        knots.push([Math.sin(a)*R,h,Math.cos(a)*R])
       }
       m.wire(knots,steel?1.42:1,steel?'#8e9da2':braid&&dir>0?trim:skin.seat[1],4)
      }
     }
     if(steel)m.tube([0,start,width(start)+.86],[0,limit,width(limit)+.86],1.14,1.14,'#a3b1b6',5)
    }
   }
  }
  function freeLine(end,bendX,bendY,width,color,outline=0){
   thread.v0.fromArray(tip);thread.v2.fromArray(end);
   thread.v1.lerpVectors(thread.v0,thread.v2,.5);
   const fight=s.phase==='fight',wind=fight?.4:1.6;
   thread.v1.x+=bendX+wind*Math.sin(t*2.3);
   thread.v1.y+=bendY;
   const path=[];
   for(let i=0;i<=20;i++){
    const u=i/20,point=thread.getPoint(u,temp);
    if(fight&&s.rushing)point.x+=Math.sin(u*Math.PI)*Math.sin(14*u+28*t)*1.25;
    path.push(point.toArray())
   }
   if(outline)m.strand(path,outline,'#1d4650',-.6);
   m.strand(path,Math.max(.88,width),color)
  }
  function float(x,y,angle,size,F,tipY,water=1e4,depth=-830,roll=0){
   m.place(x,y,depth,angle,size,roll,water);
   floatMesh3D(m,F,tipY,t);
   m.place()
  }
  function air(r,p,gear,{x,y,rot,body,qx,qy,clip,drop,k,px,py,eye,endX,endY}){
   const {bx,by,angle,z}=r,fl=gear.float.look,bamboo=!gear.reel;
   const depth=lerp(-830,11,clip),bend=(bamboo?6:14)*clip*z;
   freeLine([endX,endY,depth],Math.cos(angle)*bend-p.fly*40*z-10*(1-drop),
    Math.sin(angle)*bend-p.fly*108*z+9*(1-drop),z,gear.line?.color||'#e7f7e6');
   if(clip>.04){
    m.place(bx,by,0,angle,z);
    m.tube([3,-40,1],[eye,-40,9],1.6*clip,clip,ink);
    const loop=[];
    for(let i=0;i<=10;i++){
     const a=TAU*i/10;
     loop.push([eye+Math.cos(a)*2.45*clip,-40+Math.sin(a)*3.55*clip,11])
    }
    m.wire(loop,.86*clip,brass);
    if(!bamboo)m.tube([3,py+4,0],[px+2,py+4,9],1.45*clip,clip,brass);
    m.place()
   }
   if(!bamboo){
    if(drop>.19||clip>.1)m.strand([[x-10*body*Math.sin(rot),y+10*body*Math.cos(rot),depth],[qx,qy,depth]],.99*z,'#e7f6eb');
    float(x,y,rot,body,fl,fl.tip||27,1e4,depth,.45*p.fly)
   }
   if(drop>.05){
    const size=k*lerp(body,z,clip)*clamp((drop-.05)/.25);
    m.place(qx,qy,depth,rot,size,.62*p.fly);
    hookMesh3D(m,gear,t);
    m.place()
   }
  }
  function wet(endX,endY,bendX,bendY,scale,strain,slack){
   const fight=s.phase==='fight';
   const col=strain>=.875?'#ff6643':strain>.23?'#ffcb68':slack>.6?'#cbf6ff':gearNow().line?.color||'#fffde7';
   freeLine([endX,endY,-830],bendX,bendY,(fight?1.7+strain:1.21)*scale,col,fight?scale*(2.55+strain):0)
  }
  return {start,pole,hands,air,float,wet,idle,render:ctx=>m.render(ctx,cacheKey,cacheY)}
 }
 return {begin,fail,deck,catchModel,penFish,invalidate:()=>batch?.invalidate(),get active(){return !!batch&&!failed&&!batch.lost},get triangles(){return batch?.triangles||0}}
})();

// motion.js — 浮漂下沉曲线与提竿节奏的纯数学，不依赖任何状态容器。
// 规则层（game.js 的等鱼/咬钩计时）与表现层（art.js 的漂尾）共用同一组关键点。
const Motion = (() => {
 // Share the two low points between the antenna, its wake and the sound.
 const dipBeats = [.17, .535];
 // 试探之间浮漂完全回稳，末次真口才持续受力。
 function probe(s){
  const beats=s.visit.beats;
  for(let i=beats.length-1;i>=0;i--)if(s.age>=beats[i].start)return beats[i];
  return beats[0]
 }
 function progress(s,b){return clamp((s.age-b.start)/b.duration)}
 function offset(s){
  if(s.phase==='waiting')return (s.returnX||0)*clamp(1-s.age/.32)**2;
  if(!s.visit)return 0;
  const side=s.visit.side;
  if(s.phase==='submerged'&&s.visit.person==='strange')return -.032*side;
  if(s.phase!=='approach')return 0;
  const beat=probe(s),u=progress(s,beat);
  const trail=Math.sin(Math.PI*u)**2;
  if(beat.style==='glide')return side*.022*trail;
  if(beat.style==='reverse')return -side*.038*trail;
  if(beat.style==='strike'&&s.visit.person==='strange')return -side*.032*u*u*(3-2*u);
  return 0
 }
 function probeDip(s,target){
  const b=probe(s),u=progress(s,b),pulse=Math.sin(Math.PI*u)**2;
  switch(b.style){
   case 'strike':return target*(s.visit.person==='fierce'?u**2.65:u*u*(3-2*u));
   case 'jitter':return b.amplitude*pulse*(.15+.16*Math.sin(u*5*Math.PI)**2);
   case 'scratch':return .66*b.amplitude*pulse**2;
   case 'pause':return b.amplitude*.25*pulse**.6;
   case 'glide':return .22*b.amplitude*pulse;
   case 'reverse':return -.34*b.amplitude*pulse;
   default:return .30*b.amplitude*pulse
  }
 }
 function floatDip(s) {
  const kind = biteKinds[s.biteKind];
  if (s.phase === 'submerged' || s.phase === 'bite') return kind ? kind.dip : 1;
  if (s.phase === 'waiting') return (s.resurface || 0) * clamp(1 - s.age / .26) ** 2;
  if (s.phase !== 'approach') return 0;
  // 真口判定生效前保留一小截漂尖，避免已经黑漂却被算成提前收竿。
  const target=Math.min(.84,kind?.dip??1);
  if(s.visit)return probeDip(s,target);
  const u = clamp(s.age / s.limit);
  const dip = (center, width) => Math.sin(Math.PI * clamp((u - center) / width + .5)) ** 2;
  if (!s.willBite) {
   // 假口：试饵轻顿（慢小顿）/ 蹭线（急沉一下马上弹回）/ 小杂鱼急点（快速细碎点动）
   if (s.falseKind === 'scratch') return .78 * Math.pow(dip(.46, .22), 1.4);
   if (s.falseKind === 'jitter') return .12 * (Math.sin(u * Math.PI * 11) * .5 + .5) * (.35 + .65 * dip(.5, 1));
   return .21 * dip(.47, .82)
  }
  // 真口：先轻顿两次（试探），末尾转成对应漂相——顿口半沉 / 黑漂全没 / 送漂上浮 / 走漂下沉并横移。
  return .38 * dip(dipBeats[0], .30) + .61 * dip(dipBeats[1], .33) + target * clamp((u - .79) / .21) ** 1.65
 }
// 湖面统一透视（方案一）：远岸水线（地平线）在画面 .318 处，画面 .56 处作为近端基准（缩放 1）。
// 水面上的点只有一条规律——屏幕高度与纵深缩放出自同一条公式：
//   y = 地平线 + (近端 - 地平线) × 缩放
// 半径/线宽/竖扁/亮度都由这个缩放派生，所以浮漂和水纹往远处走时必然一起收小。
const HORIZON=.318,NEAR=.56;
function lakeRow(k){return HORIZON+(NEAR-HORIZON)*k}
function lakeScale(y){return clamp((y-HORIZON)/(NEAR-HORIZON),0,1.8)}
// 遛鱼画面透视：distance 是已放出的线长（鱼离岸距离），放线越多画面位置越高、越小（更远），
// 收线越多位置越低、越大（更近）。纵深按 1/(1+.72·far) 衰减：越远屏幕移动越慢（贴向地平线），
// 1→11 米把缩放从 1 收到 0.58；高度直接由 lakeRow(缩放) 给出，不再各自线性凑数。
function fightLayout(s,h){
 const span=Math.min(11,Math.max(8,(s.maxDistance||20)-1)),far=clamp((s.distance-1)/span,0,1);
 const k=1/(1+.72*far);
 return {far,y:h*lakeRow(k),scale:k};
}
 // 竿尖趋势预告：预判绿框下一步会往哪一侧移动（+1 右 / -1 左），只读遛鱼状态、不改规则。
 // kind: 'charge' 鱼蓄力即将猛冲（贴边掉头已计入）、'run' 猛冲中定向拉扯、
 //       'turn' 掉头/回游换边、'drift' 平时缓慢漂移（不单独提示）。urgency 0–1 表示临近程度。
 function guideTrend(s){
  if(!s||!(s.stamina>0)||s.follow||s.finished)return null;
  if(s.swim==='warn'){
   // 与 advanceFish 的猛冲起点一致：鱼贴近所在侧边界时会先掉头再冲，方向随之反转。
   const flip=(s.fx>.72&&s.dir>0)||(s.fx<.28&&s.dir<0);
   const total=Math.max(.12,s.runWarning||.75),left=Math.max(0,total-(s.paceAge||0));
   return { kind:'charge', side:(flip?1:-1)*s.dir, urgency:clamp(1-left/total) };
  }
  if(s.rushing){
   const total=Math.max(.12,s.runLength||1),left=Math.max(0,total-(s.paceAge||0));
   if(left<=.32)return { kind:'turn', side:s.dir, urgency:clamp(1-left/.32) };
   return { kind:'run', side:-s.dir, urgency:clamp((s.paceAge||0)/total) };
  }
  if(s.swim==='return')return { kind:'turn', side:-s.dir, urgency:.75 };
  const until=s.turnAt===undefined?Infinity:s.turnAt-(s.age||0);
  const runIn=s.nextRun===undefined?Infinity:s.nextRun-(s.age||0);
  if(until>0&&until<.45&&runIn>.45)return { kind:'turn', side:s.dir, urgency:clamp(1-until/.45) };
  return { kind:'drift', side:-s.dir, urgency:0 };
 }
 // 记录水面接触点。横向走漂只算到提竿那一帧，不能用重置后的阶段计时重播。
 // 竿型决定握点至竿尖的长度。骨架关键点只控制方向与弯曲，不能随屏幕高度伸长。
 function rodScale(w){return .89*w/390}
 function rodLength(w,h,length){
  const sx=w/390;
  return (length-20)*Math.min(sx,h/760+.04*sx)+20*sx
 }
 function projectRod(w,h,length,bx,by,cx,cy,tx,ty,free){
  // 由托架转向水面时展开横向挥动，再按二次曲线的弧长整体归一。
  const spread=1+.58*free;
  const x=(tx-bx)*spread,y=ty-by,u=(cx-bx)*spread,v=cy-by;
  let arc=0;
  for(let i=0;i<4;i++){
   const t=(i+.5)*.25;
   arc+=.5*Math.hypot(u+(x-2*u)*t,v+(y-2*v)*t)
  }
  const k=rodLength(w,h,length)/Math.max(1,arc);
  return {tx:bx+x*k,ty:by+y*k,cx:bx+u*k,cy:by+v*k}
 }
 function waterRow(s){
  return .49+(s.windY||0)+clamp((s.initial-s.distance)*.011,-.072,.082)
 }
 function floatScale(row){return clamp(lakeScale(row),.58,.87)}
 function lineContact(s,t){
  const kind=biteKinds[s.biteKind];
  const u=clamp(s.age/Math.max(.15,s.limit||1));
  const drift=s.phase==='submerged'&&kind?.drift?kind.drift*u*u*(3-2*u)*(s.visit?.person==='strange'?-s.visit.side:(s.visit?.side||1)):0;
  return {x:.46+s.target*.28+(s.windDrift||0)+drift+offset(s),y:waterRow(s),bob:2*Math.sin(t*2.6)+(s.windBob||0),dip:floatDip(s)}
 }
 // 抛投统一用秒计时，甩线声对准前送。每列依次为进度、握点、竿尖、
 // 相对竿身中点的弯曲量、空中浮漂与倾角。反向点切线归零，不越过极值。
 const castTime=1.08,castSound=castTime*.52;
 const keys=[
  [0,  .37,.994,.18,.77,   0,    0,   .18,.84,  0],
  [.19,.45,.944,.235,.64, -.010,.006,.23,.72, .10],
  [.31,.528,.854,.338,.425,.027,.006,.27,.548,.32],
  [.42,.572,.802,.617,.258,.068,.013,.46,.422,.53],
  [.53,.579,.796,.905,.208,-.008,.012,.80,.321,.26],
  [.59,.55,.803,.86,.222,-.081,.006,.913,.251,-.20],
  [.76,.478,.852,.534,.403,-.024,-.022,.785,.193,-.97],
  [.895,.503,.86,.668,.355,-.014,.007,.592,.303,-.57],
  [1,  .50,.858,.65,.364, 0,    0,   .46,.49, 0]
 ];
 const tangent=keys.map((a,i)=>a.map((v,j)=>{
  const p=keys[i-1],q=keys[i+1];
  if(!p||!q)return i===keys.length-1&&j===8?2.18:0;
  const left=(v-p[j])/(a[0]-p[0]),right=(q[j]-v)/(q[0]-a[0]);
  return left*right<=0?0:2*left*right/(left+right)
 }));
 function castPose(w,h,s,t,k,wind,shift,depth){
  let i=0;
  while(i<keys.length-2&&keys[i+1][0]<k)i++;
  const a=keys[i],b=keys[i+1],d=b[0]-a[0],u=clamp((k-a[0])/d);
  const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
  const f=smooth(u),at=j=>lerp(a[j],b[j],f)+u*(1-u)*d*((1-u)*tangent[i][j]-u*tangent[i+1][j]);
  const settle=smooth((k-.71)/.29),forward=smooth((k-.54)/.31),arc=clamp((k-.59)/.41);
  const z=rodScale(w),bx=w*at(1),by=h*at(2);
  const tx=w*(at(3)+.29*s.aim*forward)+settle*(shift+w*.016*Math.sin(t*1.2));
  const ty=h*at(4)+2*Math.sin(t*2)*settle;
  const cx=lerp((bx+tx)*.5+w*at(5),bx+(tx-bx)*.38,settle);
  const cy=lerp((by-42*z+ty)*.5+h*at(6),h*.60,settle);
  // 横向按剩余航程缩放，顺逆风只改变终点。钩先入水，漂保留向下的速度。
  const travel=clamp((.913-at(7))/.453);
  const fx=w*(at(7)+(k>.59?travel*(.28*(s.target??s.aim)+(s.windDrift||0)):0));
  const fy=h*(at(8)+(s.windY||0)*smooth(arc))+2*Math.sin(t*2.6)*settle;
  return {bx,by,cx,cy,tx,ty,fx,fy,z,hand:1,left:smooth((k-.32)/.41),clip:0,
   drop:1-smooth((k-.89)/.11),zoom:lerp(z,w/396*depth,smooth(arc)),fly:Math.sin(Math.PI*arc)**2,
   tilt:at(9)+settle*(.065*Math.sin(t*2.8)+.18*wind)}
 }
 return { rodScale,rodLength,projectRod,waterRow,floatScale,castPose,castTime,castSound,lineContact, dipBeats, floatDip, fightLayout, guideTrend, lakeRow, lakeScale };
})();

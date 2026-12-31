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
 function lineContact(s,t){
  const kind=biteKinds[s.biteKind];
  const u=clamp(s.age/Math.max(.15,s.limit||1));
  const drift=s.phase==='submerged'&&kind?.drift?kind.drift*u*u*(3-2*u)*(s.visit?.person==='strange'?-s.visit.side:(s.visit?.side||1)):0;
  return {x:.46+s.target*.28+(s.windDrift||0)+drift+offset(s),y:.49+(s.windY||0)+clamp((s.initial-s.distance)*.011,-.072,.082),bob:2*Math.sin(t*2.6)+(s.windBob||0),dip:floatDip(s)}
 }
 return { lineContact, dipBeats, floatDip, fightLayout, guideTrend, lakeRow, lakeScale };
})();

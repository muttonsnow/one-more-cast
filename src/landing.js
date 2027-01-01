// 上岸与图鉴仅改变鱼的尺寸和取景，托鱼动作统一由原版 drawTrophy 绘制。
const Landing=(()=>{
 const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)');
 function layout(f,w,h){
  const n=species[f.id].no,cm=fishCm(f),kg=f.kg,aspect=h/w;
  const snow=species[f.id].kind==='snowCrab',king=species[f.id].kind==='kingCrab',spider=species[f.id].kind==='spiderCrab',squid=species[f.id].kind==="colossal",wing=n===63,coil=n===23||n===37,ribbon=n===76;
  // 保留原版小鱼的双掌间距。长鱼看体长，重鱼超过 18 kg 后继续放大。
  const reach=cm<=100?.38+.008*cm:1.18+(cm-100)*.0031;
  const bulk=bodyLength(f)+.05*Math.max(0,Math.sqrt(kg)-Math.sqrt(18));
  let scale=clamp(.58*reach+.42*bulk, .62,1.88);
  if(kg>=5)scale=Math.max(scale,1.04);
  if(wing)scale=Math.min(1.84,.9+cm*.003,aspect*.775);
  if(n===23)scale=Math.min(1.8,reach*1.12,aspect*.94);
  if(ribbon||n===37)scale=Math.min(1.54,reach*1.025,aspect*.94);
  if(n===72||n===52)scale=Math.min(scale,aspect*(n===72?.76:.81));
  if(n===57)scale=Math.min(scale,1.23+kg*.0016);
  if(spider||king||snow){
   const {min,max}=species[f.id];
   scale=Math.min(.97+(snow?.39:king?.61:.82)*Math.sqrt(clamp((kg-min)/(max-min))),aspect*.96)
  }
  if(squid)scale=Math.min(.96+1.33*Math.sqrt(clamp((kg-species[f.id].min)/(species[f.id].max-species[f.id].min))),Math.max(1.42,aspect*1.48));
  const left=scale*(ribbon?.293:coil?.417:.511),right=scale*.5;
  const wide=left+right>1;
  let center=.5+(left-right)/2;
  const lo=wide?.955-right:center,hi=wide?left+.045:center;
  if(wide){
   // 首屏尽量露出眼睛，玩家可左右移动整个画面查看尾鳍和长吻。
   if(wing||squid||spider||king||snow)center=.5;
   else if(n===57||n===37||ribbon)center=.972-scale*.5;
   else if(coil)center=.07+scale*.137;
   else if(n===47)center=.60;
   else if(n===16)center=.56;
   else if(species[f.id].name==='巨型淡水魟')center=.5-scale*.25;
   else if([59,72].includes(n))center=.9-scale*.34;
   else center=Math.max(.025+scale*.137,.956-scale*.416);
   center=clamp(center,lo,hi)
  }
  const cy=h*(n===57?.47:n===88?.484:wing?.44:n===52||n===72?.474:.428+Math.max(0,w/h-.49)*.16);
  return {length:w*scale,lo,hi,center,cy}
 }
 function move(s,w,h,dx){
  const q=layout(s.fish,w,h);
  s.trophyPan=clamp((s.trophyPan??q.center)+dx/w,q.lo,q.hi)
 }
 function paint(c,w,h,s,t){
  const f=s.fish,q=layout(f,w,h),age=reduce.matches?1:s.age;
  const heavy=clamp(Math.sqrt(f.kg/70)),rise=handRise(f.kg);
  const u=clamp(age/rise),v=clamp((age-rise)/(.22+.20*heavy));
  const cy=q.cy+(1-u)**3*h*.79-.012*h*(1-v)**2*(1+2*v)*u;
  const cx=w*clamp(s.trophyPan??q.center,q.lo,q.hi);
  const flop=clamp((s.age-(s.struggleAt??Infinity))/.9);
  drawTrophy(c,f.id,cx,cy,q.length,t,bodyShape(f),w,flop)
 }
 return {layout,move,paint}
})();

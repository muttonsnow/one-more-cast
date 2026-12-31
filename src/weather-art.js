// 逻辑宽度与湖景一致。水上效果先于岸边遮挡，空气透视、雨丝最后绘制。
// 两层共享同一组落点与时钟，不跟随屏幕上的钓竿或浮漂。
const SkyPaint=(()=>{
 const low=typeof navigator!=='undefined'&&(navigator.hardwareConcurrency<=4||navigator.deviceMemory<=3);
 const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const wrap=(v,w)=>v-w*Math.floor(v/w);
 function prepare(W,H,Z,rand){
  const drops=[];
  for(let i=0;i<360;i++){
   const z=(i%3+rand())/3;
   drops.push({x:rand()*W,y:Z+(H-Z)*(.085+.915*z),v:.72+.38*z+rand()*.11,t:rand(),z})
  }
  // 预制连续的折面云底，首尾相接。
  const banks=[];
  for(let layer=0;layer<3;layer++){
   const shape=new Path2D();
   shape.moveTo(0,-Z);
   for(let i=0;i<=36;i++){
    const x=i*W/18;
    const y=.25+.085*layer+.064*Math.sin(i*Math.PI/6)+.08*Math.cos(i*Math.PI/9);
    shape.lineTo(x,Z*(y+(i&&i<36?rand()*.05:0)))
   }
   shape.lineTo(W*2,-Z);shape.closePath();banks.push(shape)
  }
  return {drops,banks}
 }
 function opacity(x,y,hx,hy){
  // 漂尾上方也留出可读区，不产生整圈空洞。
  const d=(x-hx)**2+((y-hy+15)*.74)**2;
  return .08+.92*clamp((d-340)/1900)
 }
 function rain(c,m,e,t,hit,water){
  if(e.rain<.005||water&&e.snow)return;
  const {W,H,skyFX}=m,hx=hit?hit.x*W:-300,hy=hit?hit.y*H:-300;
  const light=low?60:120,total=low?150:360;
  const count=Math.min(1,e.rain/.45)*light+(total-light)*clamp((e.rain-.45)/.55);
  const ringLimit=low?20:48,rings=ringLimit*e.rain;
  const n=water?rings:count;
  const slant=.36*e.windX,level=(1-m.night*.47)*(.52+.48*e.rain);
  c.fillStyle='#e5f7ff';c.strokeStyle='#d6f6ff';
  if(e.snow){
   c.beginPath();c.globalAlpha=level*.78;
   for(let i=0;i<Math.min(count,112);i++){
    const d=skyFX.drops[i],x=wrap(d.x+e.travel*37+Math.sin(t*d.v+i)*12,W),y=wrap(d.y+t*42*d.v,H);
    if(opacity(x,y,hx,hy)<.45)continue;
    c.moveTo(x+1.6*d.v,y);c.arc(x,y,1.6*d.v,0,TAU)
   }
   c.fill();return
  }
  for(let i=0;i<n;i++){
   const d=skyFX.drops[i],speed=H*d.v*1.56;
   const period=d.y/speed+(i<ringLimit?.44:.065),age=wrap(t+d.t*period,period)-d.y/speed;
   // 每次落下都换位置，整次下落与随后水圈保持同一横坐标。
   const pass=Math.floor(t/period+d.t);
   const x0=wrap(d.x+pass*(97+103*d.v),W),y0=d.y;
   if(water){
    if(age<0)continue;
    const u=age/.44,r=(4+12*d.z)*(.18+.82*Math.sqrt(u));
    c.globalAlpha=level*.93*(1-u*u)*opacity(x0,y0,hx,hy)*Math.min(1,rings-i);
    c.lineWidth=.91+d.z*.72;
    c.beginPath();c.ellipse(x0,y0,r,r*(.13+.13*d.z),0,0,TAU);c.stroke();
    if(u<.24)c.fillRect(x0-1,y0-1-13*u,1.6,2.1);
   }else{
    if(age>=0)continue;
    const y=y0+speed*age,x=wrap(x0+(y-y0)*slant,W),len=(7+14*d.z)*(.74+.45*e.rain);
    const a=level*(.30+.31*d.z)*opacity(x,y,hx,hy)*Math.min(1,count-i);
    c.globalAlpha=a;c.beginPath();c.moveTo(x,y);c.lineTo(x-len*slant,y-len);c.lineTo(x+(1+d.z*.91),y);c.fill()
   }
  }
 }
 function surface(c,m,e,t,hit){
  const {W,H,Z,skyFX}=m;
  c.save();
  if(e.cloud>.01){
   // 云影穿过反光带，掠过水面。
   for(let i=0;i<3;i++){
    const x=wrap(W*(.76*i+.25)+t*5+e.travel*27,W*2)-W*.5;
    c.save();c.translate(x,Z+(H-Z)*(.2+.24*i));c.scale(1,.19+.07*i);
    const g=c.createRadialGradient(0,0,0,0,0,W*.5);
    g.addColorStop(0,'#072540');g.addColorStop(1,'#07254000');
    c.fillStyle=g;c.globalAlpha=e.cloud*.26;c.fillRect(-W*.5,-W*.5,W,W);c.restore()
   }
  }
  if(e.wind>.2){
   const hx=hit?hit.x*W:-300,hy=hit?hit.y*H:-300;
   for(let j=0;j<58;j++){
    const d=skyFX.drops[j],x=wrap(d.x+e.travel*(63+49*d.z),W+90)-45;
    const y=Z+wrap(d.y-Z-e.fetchZ*24,H-Z);
    const life=Math.max(0,Math.sin(t*2.8+j*32.46));
    if(life<.03)continue;
    const l=(10+26*d.z)*life;
    c.globalAlpha=Math.min(1,(e.wind-.2)*1.5)*life*(1-m.night*.6)*opacity(x,y,hx,hy);
    c.fillStyle='#c7eeee';
    c.beginPath();c.moveTo(x-l,y);c.lineTo(x-1,y-1-3*d.z);c.lineTo(x+l*.4,y-.65);c.lineTo(x+l,y);
    c.lineTo(x-3,y+1);c.fill();
    c.fillRect(x+l+3,y-.5,3+d.z*4,1.25)
   }
  }
  rain(c,m,e,t,hit,true);c.restore()
 }
 function trees(c,m,e,t){
  if(!e.wind||!m.crowns.length)return;
  c.save();c.globalAlpha=clamp(e.wind*1.6);
  const side=(m.flip?-1:1)*e.windX;
  for(const [x,y,r,color,palm] of m.crowns){
   const sway=side*(.37+.11*Math.sin(3*t+x));
   c.fillStyle=color;c.beginPath();c.moveTo(x-r*.35,y+1);
   c.lineTo(x+r*sway,y-r*.6);
   c.lineTo(x+r*(sway+.75),y-r*(palm?.45:.02));
   c.lineTo(x,y+r*.22);c.fill()
  }
  c.restore()
 }
 function air(c,m,e,t,hit){
  const {W,H,Z,skyFX,night}=m;
  if(!e.cloud&&!e.rain&&!e.wind)return;
  c.save();
  const shade=e.cloud*(.88+.12*e.rain),storm=e.storm;
  c.globalAlpha=shade;
  c.fillStyle=m.tint;c.fillRect(0,0,W,H);
  if(storm>0){
   c.globalAlpha=storm*.31;c.fillStyle='#0a2036';c.fillRect(0,0,W,H)
  }
  for(let i=2;i>=0;i--){
   c.save();const u=wrap(t*(2.4+i)+e.travel*(22+i*12),W*2);
   c.translate(u,Z*(.1*storm-.065));
   c.fillStyle=night>.5?'#091b34':i===2?'#a8baca':i===1?'#5d788c':'#2a475e';
   c.globalAlpha=shade*(.54+.12*storm);
   c.fill(skyFX.banks[i]);c.translate(-W*2,0);c.fill(skyFX.banks[i]);c.restore()
  }
  const haze=c.createLinearGradient(0,0,0,H*.53);
  const col=night>.5?'#6882ab':'#c0d3d9';
  haze.addColorStop(0,col+'00');haze.addColorStop(.47,col+'96');haze.addColorStop(.59,col);haze.addColorStop(1,col+'00');
  c.globalAlpha=(.075*e.cloud+.26*e.rain)*(1-night*.48);c.fillStyle=haze;c.fillRect(0,0,W,H*.53);
  if(storm>.01){
   c.save();c.transform(1,0,.36*e.windX,1,-.36*e.windX*Z,0);
   c.fillStyle=haze;
   for(let j=0;j<13;j++){
    const x=wrap(j*111+e.travel*55,W*2)-W*.5;
    c.globalAlpha=(.03+.04*Math.sin(j*56)**2)*storm;
    c.fillRect(x,0,36+22*Math.sin(j*14),H*.53)
   }
   c.restore()
  }
  // 淡水岸边的芦苇随阵风倒伏，海面只保留飞沫。
  if(e.wind>.24&&!m.winter&&e.region<6){
   const a=clamp((e.wind-.24)*4)*(1-night*.55);
   for(let i=0;i<11;i++){
    const side=i%2?1:-1,x=side===1?-4:W+4,y=H*(.665+i*.013);
    const dx=side*(17+11*Math.sin(i*37))+e.windX*20,dy=25+18*Math.cos(i*5)+e.wind*8;
    c.globalAlpha=a*.83;c.fillStyle=i%3?'#50745a':'#adc188';
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.7,y-dy*.86,x+dx,y-dy);
    c.lineTo(x+dx*.63,y-dy*.41);c.lineTo(x+side*4,y);c.fill()
   }
   for(let i=0;i<5;i++){
    const x=wrap(i*191+e.travel*134,W+30)-15,y=Z*(.6+i*.41)+19*Math.sin(t*2+i*31);
    if(hit&&opacity(x,y,hit.x*W,hit.y*H)<.95)continue;
    c.globalAlpha=a*.87;c.fillStyle=i%2?'#c5994f':'#869448';
    c.beginPath();c.moveTo(x-6,y);c.lineTo(x,y-2);c.lineTo(x+6,y+3*Math.sin(t*6+i));c.lineTo(x,y+1);c.fill()
   }
  }
  rain(c,m,e,t,hit,false);
  if(e.flash&&!reduce){c.globalAlpha=e.flash;c.fillStyle=haze;c.fillRect(0,0,W,H*.53)}
  c.restore()
 }
 return {prepare,surface,trees,air}
})();

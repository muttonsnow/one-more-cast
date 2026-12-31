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
  return {drops}
 }
 // 两张首尾相接的云图只生成一次。三角插值保留插画的切面，远处的云被透视压扁。
 let tiles
 const period=768
 function tile(layer){
  const tile=document.createElement('canvas'),w=period,h=tile.height=160
  tile.width=w+480
  const ctx=tile.getContext('2d'),img=ctx.createImageData(w,h),p=img.data
  let seed=83289+layer*929
  const field=Float32Array.from({length:64*64},()=>{
   seed=Math.imul(seed,1664525)+1013904223|0
   return seed/2147483648
  })
  function noise(x,y,n){
   const u=x*n,v=y*n,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
   const row=(j&63)*64,next=((j+1)&63)*64,k=i&(n-1),l=(i+1)&(n-1)
   const A=field[row+k],B=field[row+l],C=field[next+k],D=field[next+l]
   return a+b<1?A+(B-A)*a+(C-A)*b:D+(C-D)*(1-a)+(B-D)*(1-b)
  }
  for(let y=0;y<h;y++){
   const v=y/h,z=.245*v+.34*v*v
   for(let x=0;x<w;x++){
    const u=x/w+.013*z
    const drift=noise(u,z,4)*.032
    const a=noise(u,z+drift,8),b=noise(u,z+drift,16),d=noise(u,z,32)
    const mass=.66*a+.36*b+.16*d+.06*noise(u,z,64)
    const depth=mass+(layer?.56:.9)-v*(layer?1.18:.94)
    const dense=clamp(.31+depth*3.8)
    let light=clamp(.78+.24*v-.76*depth+.1*d+.08*b)
    light=.38*light+.62*Math.round(light*6)/6
    const k=4*(y*w+x)
    p[k]=(layer?56:84)+light*146
    p[k+1]=(layer?81:108)+light*128
    p[k+2]=(layer?105:132)+light*106
    p[k+3]=255*(layer?dense:(.72+.28*dense))*clamp((1-v)*6)
   }
  }
  ctx.putImageData(img,0,0);ctx.putImageData(img,w,0)
  tile.addEventListener('contextlost',()=>{tiles=null})
  return tile
 }
 function buffer(w,h){
  const cv=document.createElement('canvas')
  cv.width=w;cv.height=h
  cv.addEventListener('contextlost',()=>drawLake.invalidate())
  return cv
 }
 // 从已对齐的远景小图提取一次遮挡，柳叶、树冠、屋顶和雪山始终在云前面。
 function cloudMask(m,region,h){
  const {W,Z,night,img}=m,cv=buffer(W,h),ctx=cv.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(img,0,0,img.width,h*img.width/W,0,0,W,h)
  const pixels=ctx.getImageData(0,0,W,h),p=pixels.data,k=1-.4*night
  // 各原画的最高岸景到水线的距离，均以 480 宽计。旧日湖雪线按山脊逐段插值。
  const base=Z-([155,128,149,130,119,106,157,114,157,132,147,146,151][region+1]||120)
  const ridge=[[0,174],[25,145],[42,146],[81,173],[119,129],[135,161],[163,132],[200,173],[216,154],[263,189],[302,217],[324,191],[373,156],[397,154],[438,184],[480,148]]
  let segment=1
  for(let x=0;x<W;x++){
   let edge=base
   if(region===-1){
    while(segment<ridge.length-1&&x>ridge[segment][0])segment++
    const [a,b]=ridge[segment-1],[d,f]=ridge[segment]
    edge=Z-b-(x-a)*(f-b)/(d-a)+5
   }
   if(region===0)edge=Z-137+Math.abs(x-231)*.16
   if(region===5)edge=Z-202+Math.min(45,Math.max(0,Math.abs(x-175)-55)*.77)
   if(region===3)edge=Z-111-Math.max(0,64-Math.abs(x-124)*.56)
   if(region===10)edge=Z-175+Math.min(40,Math.abs(x-335)*1.5)
   if(region===9)edge=Math.min(edge,Z-166+Math.abs(x-196)*1.07)
   for(let y=0;y<h;y++){
    const i=(y*W+x)*4
    const r=(p[i]-14*night)/k,g=(p[i+1]-19*night)/k,b=(p[i+2]-30*night)/k
    let sky=clamp((edge-y)/(region===-1?10:41))
    if(region===-1)sky*=.32+.68*clamp((Z-129-y)/56)
    if(region===0)sky*=clamp((r-170)/58)*clamp((r-g+6)/20)
    if(region===2||region===4||region===6)sky*=clamp((g-89)/55)
    if(region===4&&y>Z-176)sky*=1-clamp((y-Z+176)/12)*clamp((r-186)/36)*clamp((g-b-8)/32)
    if(region===7)sky*=clamp((r-103)/36)
    p[i+3]=255*sky
   }
  }
  ctx.putImageData(pixels,0,0)
  return cv
 }
 function clouds(c,m,e,t){
  if(!m.art||!(e.cloud>.003))return
  const {W,Z,skyFX,night,sunX,sunY}=m
  const h=Math.ceil(Z*.83)
  if(!tiles)tiles=[tile(0),tile(1)]
  if(!skyFX.mask){
   skyFX.mask=cloudMask(m,e.region,h)
   skyFX.layer=buffer(W,h)
  }
  // 缓慢飘动时复用上次合成结果，阵风和降雨渐变按实际位移更新。
  const offset=reduce?0:(e.travel||0)*26+t*.59
  const frame=skyFX.frame
  if(!frame||Math.abs(offset-frame.offset)>(low?.4:.18)||Math.abs(e.rain-frame.rain)>.004){
   skyFX.frame={offset,rain:e.rain}
   paintClouds(skyFX,W,Z,h,e,t,sunX,sunY,night)
  }
  c.save();c.globalAlpha=clamp(e.cloud*1.39);c.drawImage(skyFX.layer,0,0);c.restore()
 }
 function paintClouds(skyFX,W,Z,h,e,t,sunX,sunY,night){
  const g=skyFX.layer.getContext('2d')
  g.clearRect(0,0,W,h)
  // 低云比高云快；使用累计风程，阵风或风向变化时云层不会突然跳位。
  for(let j=0;j<2;j++){
   const x=wrap((reduce?0:(e.travel||0)*(13+j*13)+t*(.34+j*.25))+(((e.seed||0)+e.region*181)%619)*.83,period)
   const size=Z*(j?.65:.8)
   g.globalAlpha=j?.89:1
   g.drawImage(tiles[j],period-x,0,W,tiles[j].height,0,0,W,size)
  }
  g.globalCompositeOperation='source-atop'
  const glow=g.createRadialGradient(sunX,sunY,3,sunX,sunY,112)
  glow.addColorStop(0,'#fff4dc');glow.addColorStop(1,'#fff4dc00')
  g.globalAlpha=.57*(1-night)*(1-(e.rain||0));g.fillStyle=glow;g.fillRect(0,0,W,h)
  g.globalAlpha=.66*night+.26*(e.storm||0);g.fillStyle='#0c1e38';g.fillRect(0,0,W,h)
  g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.drawImage(skyFX.mask,0,0)
  g.globalCompositeOperation='source-over'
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
  const {W,H,Z,night}=m;
  if(!e.cloud&&!e.rain&&!e.wind)return;
  c.save();
  const shade=e.cloud*(.88+.12*e.rain),storm=e.storm;
  c.globalAlpha=shade;
  c.fillStyle=m.tint;c.fillRect(0,0,W,H);
  if(storm>0){
   c.globalAlpha=storm*.31;c.fillStyle='#0a2036';c.fillRect(0,0,W,H)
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
 return {prepare,surface,trees,air,clouds}
})();

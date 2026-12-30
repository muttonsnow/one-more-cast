// 主页实物与格子外框共用款式。新款注册在对应类别，存档只保存款式名。
const carryLooks={
 bag:{moss:{material:'canvas',base:'#4b694e',light:'#93a66a',shade:'#304140',trim:'#ba6c36',edge:'#e2a354',metal:'#ffda8d'}},
 basket:{reed:{material:'net',base:'#31555a',light:'#79a69a',shade:'#0e3039',trim:'#9c482d',edge:'#f28147',metal:'#fff1c6'}}
};
function carryStyle(kind){
 const key=State.P.carry?.[kind],options=carryLooks[kind];
 return Object.hasOwn(options,key)?options[key]:options[kind==='bag'?'moss':'reed']
}
function styleTray(el,kind){
 const look=carryStyle(kind);
 el.dataset.material=look.material;
 for(const name of ['base','light','shade','trim','edge','metal'])el.style.setProperty('--case-'+name,look[name])
}
const art=(()=>{
let c,deck,deckKey='';
function poly(fill,...p){c.fillStyle=fill;c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fill()}
function line(col,w,...p){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.stroke()}
function oval(x,y,a,b,col,edge,width=1,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);if(col){c.fillStyle=col;c.fill()}if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}}
// 船头和系在右舷的围网共用 390 宽的局部坐标，水面仍透过网眼。
function bow(){
 // 船身在水中的投影和亮水线。
 poly('#041f2d59',21,6,78,-48,132,-77,173,-86,218,-74,270,-46,323,6);
 line('#acede594',1.5,29,2,82,-45,127,-71,164,-82,186,-81,218,-70,270,-42,312,2);
 poly('#102f3a',31,7,82,-42,133,-72,166,-81,183,-81,217,-71,266,-42,314,7);
 poly('#42656b',31,7,82,-42,133,-72,166,-81,183,-81,217,-71,266,-42,314,7,279,7,247,-32,199,-53,155,-53,105,-30,70,7);
 // 象牙白玻璃钢舷边，斜面收进深色防滑舱。
 poly('#eff0d6',34,4,84,-42,134,-71,167,-80,182,-80,216,-70,264,-42,310,4);
 poly('#a6c1bd',34,4,84,-42,134,-71,166,-79,143,-65,100,-36,67,5);
 poly('#cedeCF',134,-71,167,-80,183,-80,217,-70,205,-56,142,-57);
 poly('#becdc4',216,-70,264,-42,310,4,290,4,251,-35,208,-59);
 poly('#718e93',55,5,100,-36,144,-60,203,-60,251,-35,294,5);
 poly('#2f5360',67,5,110,-30,149,-50,197,-50,242,-31,282,5);
 poly('#173340',74,5,119,-25,150,-39,196,-39,239,-22,275,5);
 poly('#385561',84,4,121,-21,155,-35,194,-35,228,-21,263,4);
 poly('#294453',174,-35,194,-35,228,-21,263,4,186,5);
 line('#fff9dc',2.6,39,2,86,-41,136,-70,167,-79,181,-79,215,-69,263,-41,305,1);
 line('#faffee',1.6,56,4,101,-35,144,-59,203,-59,251,-34,292,4);
 line('#adc5bb',1.6,69,3,111,-30,149,-49,197,-49,242,-30,280,3);
 for(const [x,y] of [[89,-37],[137,-64],[211,-64],[259,-37],[55,-6],[292,-7]]){
  oval(x,y,3,1.95,'#46616a','#fcf5dc',.8);line('#afbfbb',1,x-1.2,y,x+1.2,y)
 }
 // 船首短缆桩。
 oval(173,-66,16,4,'#56727b');
 oval(172,-68,15.5,3,'#91aeb1','#fff9d8',1);
 poly('#1e3942',165,-68,164,-75,181,-75,180,-68,177,-68,176,-72,170,-72,169,-68);
 poly('#92afb2',157,-77,188,-77,185,-73,160,-73);
 line('#feffec',1.8,158,-77,187,-77);
 for(let j=0;j<3;j++){
  oval(120,7-j*2,25,10,null,'#152c34',5);
  oval(120,6-j*2,25,10,null,'#b19769',3.5);
  oval(120,5-j*2,25,10,null,'#ebcd90',1)
 }
}
const pen={x:398,y:-74,rx:126,ry:54};
function enclosure(){
 const {x,y,rx,ry}=pen;
 const arc=(dx,dy,tint,thick)=>{
  c.beginPath();c.ellipse(x+dx,y+dy,rx,ry,0,Math.PI*.5,Math.PI*1.5);
  c.strokeStyle=tint;c.lineWidth=thick;c.stroke()
 };
 // 网衣贴着水面垂下。两组斜线随弧长和远近收紧。
 const pt=(i,j)=>{
  const a=Math.PI*(.5+i/30),d=j/5;
  return [x+(rx-9*d)*Math.cos(a),y+(ry-4*d)*Math.sin(a)+j*7]
 };
 c.save();c.lineJoin='round';c.lineCap='round';
 for(const start of [15,0]){
  for(let j=0;j<5;j++){
   c.save();c.globalAlpha=(1-j*.18)*(start?.64:1);
   for(let i=start;i<start+15;i++){
    const a=pt(i,j),b=pt(i+1,j),e=pt(i+1,j+1),d=pt(i,j+1);
    poly('#061f304f',...a,...b,...e,...d);
    line('#051f2b',1.65,...a,...e);
    line('#051f2b',1.65,...b,...d);
    line('#7fc4ba',.75,a[0],a[1]-.6,e[0],e[1]-.6);
    line('#7fc4ba',.75,b[0],b[1]-.6,d[0],d[1]-.6)
   }
   c.restore()
  }
 }
 arc(0,4,'#001e2877',6);
 arc(-.6,0,'#062632',6);
 arc(0,-.6,'#629585',3.7);
 arc(0,-1.85,'#dde1bb',1);
 c.setLineDash([1.5,4]);arc(0,-.5,'#143d43',3);c.setLineDash([]);
 // 珊瑚红和米白的浮子，暗面略浸入水，网口在屏幕右边继续延伸。
 for(let j=0;j<7;j++){
  const a=Math.PI*(.54+j*.153),px=x+rx*Math.cos(a),py=y+ry*Math.sin(a);
  const sun=j%2===0,near=1+Math.sin(a)*.14;
  oval(px,py+4,12*near,3,'#07283d82');
  c.save();c.translate(px,py-1.8);c.rotate(Math.atan2(-ry*Math.cos(a),rx*Math.sin(a)));c.scale(near,near);
  poly('#122e37',-12,-2,-7,-6,7,-6,12,-2,12,3,7,6,-7,6,-12,3);
  poly(sun?'#ac3d29':'#829389',-11,-2,-7,-5,7,-5,11,-2,11,2,7,5,-7,5,-11,2);
  poly(sun?'#ff7232':'#fff1c6',-10,-2,-7,-5,7,-5,10,-2,7,2,-7,2);
  line(sun?'#ffd294':'#fffef0',1.7,-6,-3.7,5,-3.7);
  for(const s of [-1,1])line('#213f40',1.35,s*8,-3,s*9,2);
  c.restore()
 }
 c.restore()
}
function tether(){
 c.save();c.lineCap='round';
 for(const [paint,dy,width] of [['#132f33',2,5],['#c19257',0,3.6],['#ffe4a3',-1,1.2]]){
  c.beginPath();c.moveTo(240,-49+dy);c.quadraticCurveTo(264,-40+dy,283,-52+dy);c.strokeStyle=paint;c.lineWidth=width;c.stroke()
 }
 oval(240,-49,8,4,'#36525d','#eef7e3',1);
 oval(240,-51,4,3,'#b6c8bc','#29434b',1);
 line('#ffdf9a',2,238,-51,242,-47,246,-49,246,-52);
 c.restore()
}
let lastCatch=null,arrival=0;
function heldFish(t,n){
 const stock=State.P.basket,count=stock.length;
 if(stock[0]!==lastCatch){lastCatch=stock[0];arrival=t}
 if(!count)return;
 const {x,y,rx,ry}=pen;
 c.save();c.beginPath();c.ellipse(x,y,rx-3,ry-3,0,0,TAU);c.clip();
 // 只画游近船舷的鱼。每轮从右边入画，向下转身，再回到网的深处。
 const time=Math.max(0,t-arrival)+1.65;
 const interval=count===1?10.8:8.6,pass=Math.floor(time/interval);
 // 偶尔有第二条跟在后面；鱼多时也保留水面平静的间隔。
 const pair=count>2&&pass%3===1;
 for(let lane=Number(pair);lane>=0;lane--){
  const j=pass+lane,age=time-pass*interval-lane*1.55,duration=6.1+.75*Math.sin(j*3.76);
  if(age<0||age>=duration)continue;
  const f=stock[(pass+lane*2)%count],p=age/duration,near=Math.sin(p*Math.PI);
  const size=bodyLoad(f),len=43+size*53;
  const turn=Math.tanh((p-.5)*17),toward=1-Math.abs(turn);
  const px=x+len*.55+5-(85+len*.36+9*Math.cos(j*4.2))*near;
  const path=pair?(lane?-17:15)+(p-.5)*12:(-20+40*p)*(j%2?-1:1);
  const py=y+path+3*Math.sin(t*2+j)+3*Math.cos(j*7);
  if(px-len*.55>390)continue;
  c.save();c.translate(px,py);c.rotate(.085*Math.sin(t*2.1+j)+toward*(j%2?-.3:.3));
  c.scale(.23+.77*Math.abs(turn),.75-.12*toward);
  c.globalAlpha=(.27+.56*near)*(1-.48*n)*(1-.5*toward)*(lane?.66:1);
  drawFish(c,f.id,0,0,len,t*1.18+j,p<.5,false,bodyShape(f));c.restore()
 }
 c.fillStyle='#167a881e';c.fillRect(x-rx,y-ry,rx,ry*2);
 c.restore()
}
function foredeck(w,h,ratio,n,t){
 const sx=w/390,sy=Math.min(sx,h/760),night=Math.round(n*8)/8;
 const key=[w,h,ratio,night,Rig3D.active?Math.floor(t*8):-1,State.P.basket.length].join('-');
 c.save();c.translate(0,h);c.scale(sx,sy);
 c.translate(0,1.18*Math.sin(t*1.72));
 if(!deck||deckKey!==key){
  deckKey=key;
  if(!deck){
   const cv=deck=document.createElement('canvas');
   cv.addEventListener('contextlost',()=>{if(deck===cv)reset()})
  }
  const dw=Math.round(w*ratio),dh=Math.ceil(144*sy*ratio);
  if(deck.width!==dw||deck.height!==dh){deck.width=dw;deck.height=dh}
  const prev=c,ctx=deck.getContext('2d');c=night?nightCtx(ctx,night):ctx;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,dw,dh);
  ctx.scale(dw/390,dh/144);ctx.translate(0,138);
  if(!Rig3D.deck(ctx,w,h,ratio,t)){enclosure();bow();tether()}
  c=prev
 }
 oval(pen.x,pen.y,pen.rx,pen.ry,'#052c3940');
 // 几道短水光跨过鱼背。只缓存不随时间变化的船体和网衣。
 for(let i=0;i<7;i++){
  const px=301+(i*47)%92+4*Math.sin(t+i),py=-95+((i*19)%48)+1.8*Math.sin(t*1.5+i);
  line('#b4f2e74a',.85,px,py,px+6+i,py-.2)
 }
 c.drawImage(deck,0,-138,390,144);
 // 鱼获画在网衣之上：从网口能看到游动的鱼身，而不是被网衣压在下面。
 heldFish(t,n);
 for(let i=0;i<3;i++){
  const a=t*.38+i*.34,k=a%1;
  c.save();c.globalAlpha=.35*Math.sin(k*Math.PI)*(1-.6*n);
  oval([272,336,325][i],[-70,-25,-118][i],9+15*k,1.6+3.1*k,null,'#dbf8ea',1);
  c.restore()
 }
 c.restore()
}
// 夜色下把钓竿/鱼线/浮漂的颜色按同一套 RGB 公式压暗（代理 ctx 的 fillStyle/strokeStyle），
// 避免对主画布逐帧使用 canvas filter（软件渲染会掉到几帧）。
function nightColor(s,n){
 if(typeof s!=='string'||s[0]!=='#')return s
 let h=s.slice(1)
 if(h.length===3||h.length===4)h=h.split('').map(x=>x+x).join('')
 if(h.length!==6&&h.length!==8)return s
 const a=h.length===8?parseInt(h.slice(6,8),16)/255:1,v=parseInt(h.slice(0,6),16)
 const k=1-.30*n,r=v>>16&255,g=v>>8&255,b=v&255
 return 'rgba('+Math.min(255,Math.round(r*k*(1-.06*n)+10*n))+','+Math.min(255,Math.round(g*k*(1-.02*n)+14*n))+','+Math.min(255,Math.round(b*k*(1+.06*n)+22*n))+','+a+')'
}
function nightCtx(ctx,n){
 return new Proxy(ctx,{
  get(t,p){if(p==='fillStyle'||p==='strokeStyle')return t[p];const v=t[p];return typeof v==='function'?v.bind(t):v},
  set(t,p,v){t[p]=(p==='fillStyle'||p==='strokeStyle')?nightColor(v,n):v;return true}
 })
}
// A lit rim over a darker trough. Break the rim where it meets a wave.
function ripple(x,y,rx,ry,life,z,angle){
 c.save();c.translate(x,y);c.globalAlpha*=life;
 oval(0,1.25*z,rx,ry,null,'#07405175',2*z);
 oval(0,0,rx,ry,null,'#b5fff36e',1.15*z);
 for(let j=0;j<3;j++){
  const start=angle+j*2.11;
  c.beginPath();c.ellipse(0,-.48*z,rx,ry,0,start,start+(j===0?1.5:.86));
  c.strokeStyle=j===2?'#a6e7efaa':'#fffde1eb';c.lineWidth=(j===0?1.55:1.05)*z;c.stroke()
 }
 c.restore()
}
// 湖面透视：y 是接触点的画面高度比例。竖向压扁与纵深缩放成正比（lakeScale 同为线性），
// 所以椭圆的横向半径 ∝ k、竖向半径 ∝ k²：越靠远岸（y 越小）越扁，也越小。
const LAKE_SQUASH=.274; // y=.56 近端基准处的压扁比（surfaceSquash(.56)）
function surfaceSquash(y){return LAKE_SQUASH*Motion.lakeScale(y)}
// 远岸水线（画面高度比例）：中间是 Z，左右两角被岸坡抬高（与 lake.js 的 land 高度一致）。
function shoreTop(x){
 const info=drawLake.shore&&drawLake.shore();
 if(!info)return .318;
 const lx=x*480;
 return info.Z/info.H+(lx<info.spanL?.019:lx>480-info.spanR?.044:0);
}
// 湖面涟漪：strength 只是"水面被搅动的幅度"（张力、点水），depth 是统一的纵深缩放。
// 半径和线宽都乘 depth，越远越窄、越扁、越细，和浮漂用的是同一个比例。
function rings(x,y,w,h,t,strength=1,z=w/396,depth=1){
 const squash=surfaceSquash(y/h);
 const max=.135*w*strength*depth,top=y-(shoreTop(x/w)*h+5),bottom=h*.75-y-5;
 // 不越过湖面：横向留出到左右边缘的余量，纵向不顶到远岸与船头。
 const fit=clamp(Math.min((x-5)/max,(w-x-5)/max,top/(max*squash),bottom/(max*squash)),0,1);
 for(let i=0;i<3;i++){
  const k=(t*.52+i/3)%1;
  const rx=(.017+.118*k)*w*strength*depth*fit,ry=rx*squash;
  ripple(x,y,rx,ry,.86*(1-k)*Math.min(1,k*12),z,i*2.7+.65*Math.sin(t*1.45+i))
 }
}
// 鱼钩形状与实际装备一致。钩尖位置用于收线时对准扣环。
function hookEnd(gear,scale){
 const hook=gear.hook,{form,paths}=hookDrawing(hook);
 c.save();c.scale(scale,scale);
 c.lineJoin=c.lineCap='round';
 for(const layer of paths){
  const shape=layer.path??=new Path2D(layer.d);
  if(layer.width){
   c.strokeStyle=layer.color;c.lineWidth=layer.width;c.stroke(shape)
  }else{c.fillStyle=layer.color;c.fill(shape)}
 }
 if(gear.reel&&State.P.bait>=4){
  const [x,y]=form.bait;
  c.translate(x,y);c.scale(2.45,2.45);
  poly(State.P.bait===6?'#631435':'#a86431',-4,1,-2,-4,3,-5,6,-1,3,3,-2,4);
  poly(State.P.bait===6?'#ec7044':State.P.bait===5?'#eba83c':'#f3cb84',-4,0,-2,-4,2,-5,5,-1,1,2,-2,3);
  oval(0,-2,1.6,1,'#fff1ba')
 }
 c.restore()
}
// 漂身和竿身共用墨绿、黄铜和象牙白。入水前后保持同样大小。
// 漂座配件决定漂尾长度 tip 与颈环配色/粗细（c1/c2/tailW）。
function floatBody(tip,F){
 const cap=9.6,tw=F.tailW||2.3;
 const neck=cap-tip;
 if(F.slim||F.round||F.glow){
  const r=F.slim?4.2:F.round?8.5:7.2;
  line('#0e2930',tw+1,0,-tip+1,0,12);
  line(F.c1,tw,0,-tip+1,0,-7);
  for(let y=-tip+6;y<-9;y+=5)line(F.c2,tw+.4,0,y,0,y+2);
  oval(0,-tip+3,F.slim?1.9:3,3.4,F.c1,'#19343c',.8);
  if(F.round){
   oval(0,-1,r,9,F.c1,'#583023',1.5);
   poly('#ffca47',-7,-3,-4,-8,1,-9,-3,1,-7,3);
   line('#fff5c0',2,-8,-1,8,-1);
   line('#46744d',2.4,0,-9,4,-12,6,-11)
  }else{
   poly('#102d37',0,-13,r+1,-3,r*.84,5,0,12,-r*.84,5,-r-1,-3);
   poly(F.c1,0,-11,r,-3,0,10,-r,-3);
   poly(F.c2,0,-11,r,-3,0,10);
   line('#fff3bd',1.6,-r,-3,r,-3);
   if(F.glow){oval(0,-4,4.4,3,'#24463e');oval(0,-4,1.1,2.6,'#e9ff72')}
  }
  line('#ffd77c',2,-1.7,10,1.7,10);return
 }
 line('#102d37',3.1,0,neck-1,0,-9);
 line(F.c1,tw,0,neck,0,neck+3);
 line(F.c2,tw,0,neck+3,0,neck+5.6);
 c.save();c.translate(0,-tip);c.scale(1,cap/10);
 poly('#502721',0,0,1.7,1.6,2.25,4.8,1.8,8.1,.9,10,-.9,10,-1.8,8.1,-2.25,4.8,-1.7,1.6);
 poly('#ff4421',0,.6,1.3,2.1,1.6,5.7,.6,9.4,-1,8,-1.65,4,-1.2,2);
 poly('#ffefa3',-.7,1.6,-.2,1.1,-.6,6.5,-1.3,4.2);
 c.restore();
 c.save();
 poly('#102936',-1.8,-10.8,1.8,-10.8,5.6,-5.7,6.6,-2,5.7,2.2,1.5,10.8,1,13,-1,13,-1.5,10.8,-5.7,2.2,-6.6,-2,-5.6,-5.7);
 poly('#ea4a20',-1.4,-10,1.4,-10,5,-5.4,5.8,-3,-5.8,-3,-5,-5.4);
 poly('#ff9936',-1.4,-10,-.4,-10,-2.3,-3,-5.8,-3);
 poly('#fff4bb',-1.2,-9.8,-.5,-9.8,-2.8,-4.3,-4,-4.3);
 poly('#ac361f',1.4,-10,5,-5.4,5.8,-3,3.4,-3);
 line('#ffdc79',1.35,-5.8,-3.6,5.8,-3.6);
 poly('#ffe4a4',-5.7,-1.75,5.7,-1.75,4.7,2.3,1,10,-1,10,-4.7,2.3);
 poly('#fffcda',-2.8,-1.75,1.7,-1.75,.2,10,-1,10);
 poly('#86aaa9',2.5,-1.75,5.7,-1.75,4.7,2.3,1,10);
 line('#183c45',1.9,-4.8,3.65,4.8,3.65);
 line('#d99d4c',1.1,-3.8,5.1,3.8,5.1);
 line('#efb954',1.25,-1.4,11.2,1.4,11.2);
 c.restore()
}
function bobber(x,y,surface,z,t,tilt,tip,model){
 const F=gearNow().float.look;
 c.save();c.translate(x,surface);c.scale(z,z);
 const dip=(y-surface)/z;
 c.save();c.globalAlpha=clamp(1-dip/tip)*clamp((dip+24)/12);
 oval(0,1,13,2.8,'#103d5169');
 for(let i=0;i<7;i++){
  const x=Math.sin(t*3.1+i*1.76)*(1+i*.36),y=4+i*3.3;
  const r=i<3?6-i:1.6+Math.sin(t*4+i)*.9;
  poly(i<2?'#fffae090':i===3?'#573e3260':F.c1+'99',x-r,y,x+r,y-.6,x+r*.45,y+1.25,x-r*.5,y+1.55)
 }
 c.restore();
 // 出水的漂身与湖面分离，倒影留在接触点，子线从漂脚延续到水面。
 const top=Math.min(-70,dip-tip-4);
 c.beginPath();c.rect(-28,top,56,2-top);c.clip();
 if(dip < -12)line('#e6fbebbf',1.2,-12*Math.sin(tilt),dip+12*Math.cos(tilt),0,0)
 c.save();c.translate(0,dip);c.rotate(tilt);
 // 粗尾夜光漂：漂身周围一圈随水波轻轻呼吸的荧光晕。
 if(F.glow){c.save();c.globalAlpha=.5+.22*Math.sin(t*3.4);oval(0,-tip*.62,11.5,12.5,F.c1+'38');oval(0,-tip*.62,5.5,6.5,F.c1+'4d');c.restore()}
 if(model)model.float(x,y,tilt,z,F,tip,surface+.95*z);else floatBody(tip,F);
 c.restore();
 if(dip<tip&&dip>-13){oval(0,1,10-dip*.25,.95,'#effff0cf');oval(-13,.4,2,.6,'#fffada')}
 c.restore()
}
// Hand in the handle's local frame. Draw palm behind the cork, then
// wrap the fingers across it. The sleeve follows only part of the rod angle.
function grip(front,angle,tight){
 const shade='#98482e',mid='#cf7042',skin='#ec945c',sun='#ffc187',light='#ffdbab';
 if(!front){
  c.save();c.translate(15,61);c.rotate(-angle*.75-.44);
  poly('#0d303d',-26,3,24,-4,38,35,55,210,-37,210,-30,48);
  poly('#286268',-23,7,12,6,32,132,-32,195,-27,42);
  poly('#408580',-25,34,7,16,-13,46,-29,77);
  poly('#173e4a',-17,52,27,25,34,73,8,46);
  poly('#0c303d',-32,2,24,-6,30,15,-30,27);
  poly('#376763',-29,4,21,-3,25,12,-28,21);
  line('#edb768',2,-28,17,25,8);
  for(let j=-23;j<23;j+=6)line('#1a4446',1.6,j,6-j*.14,j+1,13-j*.14);
  c.restore();
  poly(shade,-20,5,-9,-6,13,-8,27,7,36,29,34,48,40,65,0,72,-12,54,-24,38);
  poly(skin,6,-5,23,4,33,27,31,46,37,62,5,69,-9,51);
  poly(mid,4,58,31,39,35,62,5,69);
  return
 }
 // Fingers curl around the left edge; the lower two sit in the palm shadow.
 c.save();c.translate(tight*1.8,0);
 for(let j=3;j>=0;j--){
  c.save();c.translate(-20+(j===3?4:0),j*14-3);c.rotate(-.15+j*.055);
  const end=14-j*1.9;
  poly(shade,-5,3,0,-1,end,-2,end+5,3,end+5,11,end,16,-1,17,-6,11);
  poly(j>1?mid:skin,-4,4,1,0,end,-1,end+4,4,end+3,11,end-2,14,-2,13);
  poly(j<2?sun:skin,-4,4,1,0,end,-1,end+3,4,4,5,-3,10);
  poly(j<2?light:sun,end-3,2,end+1,2,end+3,5,end+2,9,end-3,9,end-5,6);
  line('#b56743',.85,1,6,2,11);c.restore()
 }
 c.restore();
 // Thumb crosses the front of the handle. Keep the nail on the lit plane.
 c.save();c.translate(-tight*2,1+tight*2);
 poly(shade,-6,1,-7,-9,-2,-15,7,-15,15,-8,19,4,31,17,34,32,27,47,11,49,3,39,3,22);
 poly(skin,-4,0,-5,-8,0,-13,7,-13,13,-7,18,6,30,19,34,31,25,44,12,42,5,30,6,20);
 poly(sun,-4,0,-5,-8,0,-13,7,-13,12,-7,16,5,12,14,5,17);
 poly('#f5a568',6,18,16,7,29,20,23,28,9,31);
 poly(mid,9,32,23,28,34,24,34,34,25,45,12,43);
 poly('#ffe2bd',-3,-7,0,-11,6,-11,10,-7,10,0,2,3,-2,1);
 line('#fff1cf',1.2,-2,-7,1,-10,6,-10);
 line('#bc6845',1,6,17,11,15,14,12);c.restore()
}
const ink='#081d29',iron=['#101e29','#233e4e','#708590','#aabec2','#3f5661','#182b36'];
const black=['#091923','#132e38','#294650','#45616b','#253e49','#0d2532'];
const steel=['#164054','#6d929a','#b9d4cf','#fff8dd','#a9c1bb','#365866'];
const copper=['#48271d','#ad5926','#ffac4b','#ffdf90','#cc6928','#78351c'];
function tube(a,b,r,q,p){
 const u=[-1,-.82,-.57,-.34,-.18,.52,1];
 poly(p[0],-r-.45,a,r+.45,a,q+.45,b,-q-.45,b);
 for(let j=1;j<6;j++)poly(p[j],u[j]*r-.23,a,u[j+1]*r,a,u[j+1]*q,b,u[j]*q-.23,b)
}
function band(y,r,thick,mat=steel){
 tube(y-.65,y+thick+.7,r+.5,r+.5,black);
 tube(y,y+thick,r,r,mat)
}

const cork=['#493220','#966239','#d59758','#ffda92','#bf8250','#6f412e'];
const straw=['#5c4b31','#a58954','#e3ce8a','#fff1cd','#ceb57c','#86704d'];
const pearl=['#526778','#91acb8','#ccdad7','#fff7e6','#bdcfd0','#78949f'];
function reelFrame(gear,spin){
 const style=gear.reel.drag;
 const size=style===22?1.09:style===18?1.06:style<10?.90:1;
 const off=style===22?-39:style<10?-33:-36;
 return {size,off,gripX:off+size*(-39+9*Math.sin(spin)),gripY:12+size*(18+13*Math.cos(spin))}
}
// 卷线轮的导线口、摇臂和左手统一使用轮座局部坐标。
function spinner(gear,frame,spin,skin){
 const {size,off,gripX,gripY}=frame;
 const rim=gear.cup?.color||gear.reel.color,thread=gear.line.color||gear.spool.look.line;
 const cup=gear.cup?.metres>=200?1.11:gear.cup?.metres<parts.spool0.metres ? .90 : 1;
 c.save();c.translate(off,12);c.scale(size,size);c.rotate(-.08);
 poly(ink,32,12,31,26,10,39,-5,35,-14,17,1,13,15,20,19,22);
 poly('#506771',30,15,29,21,15,31,1,25,16,25);
 line('#b9ccc7',1.3,30,15,17,24,12,22);
 poly('#162935',-10,10,13,9,15,29,9,39,-4,38,-14,29);
 poly('#38505e',-11,16,12,21,10,32,4,35,-5,34,-10,29);
 poly('#779196',7,36,12,29,13,19,15,29,9,37);
 c.save();c.scale(cup,1);tube(-18,-15,5,9,iron);tube(-15,-10,10,12,black);
 tube(-10,10,13,13,black);tube(-9,4,11.4,12,['#132836','#6b867e','#a7c6ae','#fff1b9','#cdd29b','#667f75']);
 for(let i=-8;i<=3;i+=2)line(thread,1.25,-11,i,11,i+.9);
 band(-13,14.6,2.2,copper);band(-10.1,14,1.1,steel);
 band(3,14.8,2.7,copper);line(rim,1.5,-13,-12,13,-12);line(rim,1.8,-13,4,13,4);
 tube(6,13,15,12,skin.seat);
 for(let i=-2;i<3;i++)oval(i*5,9,1.25,1.65,ink);
 band(12.6,12,1.6,steel);c.restore();
 for(const [tint,d] of [[ink,3.8],['#d4e2d5',1.65]]){
  c.beginPath();c.moveTo(-13,14);
  c.bezierCurveTo(-26,4,-27,-20,-3,-21);
  c.bezierCurveTo(15,-21,23,-12,15,5);c.strokeStyle=tint;c.lineWidth=d;c.stroke()
 }
 poly('#13232e',-16,-1,-11,2,-8,15,-12,23,-17,17);
 line('#6d9298',2.3,-16,0,-13,12,-8,19);oval(-16,0,3.3,3.1,'#c07736',ink,1);
 oval(14,5,3.3,5.6,iron[2],ink,1);
 oval(-4,25,10,9,ink,'#98b4b3',1);
 oval(-4,25,7.6,6.9,gear.pad.look.color,gear.reel.color,1.8);
 const x=(gripX-off)/size,y=(gripY-12)/size;
 const xx=x*Math.cos(.08)-y*Math.sin(.08),yy=y*Math.cos(.08)+x*Math.sin(.08);
 line(ink,6.9,-5,25,-18,26,xx+7,yy,xx,yy);
 line('#516a74',4.2,-5,25,-18,26,xx+7,yy,xx,yy);
 line('#d4dfd8',1.2,-5,23,-18,24,xx+7,yy-2,xx,yy-2);
 oval(-4,25,4.1,4.1,iron[1],steel[2],1.1);
 oval(-4,25,1.4,1.4,'#d38b42');
 c.restore();
 c.save();c.translate(gripX,gripY);c.scale(size,size);c.rotate(.21+.15*Math.sin(spin));
 tube(-9,9,5,6,black);band(-10,5.6,1.35,copper);band(9.5,6.3,1.6,iron);
 c.restore()
}

// 以小段包边、材质和握把轮廓识别钓竿，所有装饰都留在竿身内。
function handleSkin(skin,end){
 const {handle:type,seat,wrap}=skin;
 if(type==='bamboo'){
  tube(-18,end,6.7,10,skin.shaft);
  for(const y of [-12,48,106]){
   if(y+6>end)break;
   const r=7+3*(y+15)/(end+18);
   band(y,r,3,skin.shaft);line('#dad891',1.2,-r*.8,y,0,y)
  }
  for(let y=4;y<Math.min(42,end);y+=3)line('#633e2f',2,-7,y,7,y-2);
  return
 }
 const mat=type==='cork'?cork:type==='reed'?straw:type==='pearl'?pearl:type==='leather'?seat:black;
 const r=type==='reed'?8.3:type==='leather'?11.3:10;
 tube(-19,end,7.1,10,seat);
 band(-20,7.6,2,steel);
 tube(-17,-7,7.5,r,seat);
 for(let i=-15;i<-8;i+=3)line('#172a388c',1.1,-7.8,i,8,i-.75);
 band(-7,r,1.5,steel);band(-4,r,2,seat);
 line(wrap,1.65,-r,-3,r,-3);
 tube(-1,29,r,r+.6,mat);
 band(28,r+1,3.5,iron);band(32,r+1,2,copper);
 tube(35,end,r+1,r+3,mat);
 for(const start of [1,37]){
  const limit=start===1?28:Math.min(end,145);
  if(type==='cork'){
   for(let y=start;y<limit;y+=3.7){
    const x=Math.cos(y*8)*6;
    line('#633c2e9c',1.2,x-2,y,x+2,y-.4)
   }
  }else if(type==='pearl'){
   for(let y=start+3;y<limit;y+=13){
    line('#507e9a',2,-r,y+3,0,y+1,r,y-4);line('#fff7e1',1,-r,y+4,0,y+2,r,y-3)
   }
  }else if(type==='shell'){
   for(let y=start+2;y<limit;y+=8){
    tube(y,y+4,r+1,r,seat);line('#fbad70',1.3,-r,y,r*.18,y)
   }
  }else if(type==='reed'){
   for(let y=start+2;y<limit;y+=4)line('#997443',1.1,-r,y+2,r,y-1)
  }else if(type==='braid'||type==='leather'){
   for(let y=start+3;y<limit;y+=9){
    line(type==='braid'?'#457fbc':'#170f22',2.4,-r,y+3,r,y-3);
    line(type==='braid'?'#ec8944':'#b18152',1.2,-r,y-3,r,y+3)
   }
  }else for(let y=start+3;y<limit;y+=7)line('#0a192487',1.2,-r,y+1.7,r,y-3)
 }
 if(type==='steel')poly('#091c27',-4,0,6,0,6,27,-5,27);
 if(end<120)band(end-2,r+3,2,seat)
}
function ferrule(skin,r){
 const kind=skin.handle;
 if(kind==='bamboo'){
  band(-1,r+.58,2.8,skin.shaft);
  line('#eaf2ad',1,-r*.8,-1.4,r*.54,-1.4);return
 }
 if(kind==='shell'){
  tube(-5,1,r-.4,r+1,skin.seat);band(.8,r+1.2,1.45,copper)
 }else{
  band(-1,r+.44,2.3,skin.seat);
  line(skin.wrap,1,-r,1.7,r,1.7);
  if(kind==='pearl')line('#d7f0ff',1.2,-r,-3,r,-3)
 }
}
function lowerTrim(skin,r){
 const type=skin.handle;
 if(type==='steel'){
  line('#101e29',2.9,-r,1.3,-.08*r,-1.7,r*.91,.85);
  line('#82969a',1.55,-r,.4,-.08*r,-2.8,r*.91,-.25);
  line('#d6e3df',.86,-r*.86,0,-r*.43,-1.6)
 }else if(type==='shell'){
  line('#662c24',3.4,-r,1,0,2,r,-.8);
  line('#ffd594',1.2,-r,.35,0,1,r,-1.8)
 }else if(type==='braid'){
  line('#092145',3,-r,1.5,r,-2);
  line(skin.wrap,1.5,-r,.5,r,-3)
 }else if(type==='reed'){
  line('#3c5431',2.2,-r,0,r,-1);line('#ebe6a6',1,-r,-1,r,-2)
 }else if(type==='leather'){
  line('#181226',3.4,-r,-2,0,1,r,-2);
  line('#d7a869',1.3,-r,-3,0,0,r,-3)
 }else{
  line(skin.wrap,1.35,-r,0,r,0);
  line('#fffae3',.7,-r*.8,-.5,0,-.5)
 }
}
// 静置、抛投、遛鱼和缩略图共用的竿身。所有尺寸在竿柄的局部坐标下定义。
function drawPole(w,h,z,tx,ty,load,side,pose,s,hand,gear=gearNow(),model=null){
 const fight=s.phase==='fight',tight=clamp(load+.18*Math.abs(s.power||0));
 const bamboo=!gear.reel,skin=poleLooks[bamboo?'bamboo':gear.key],tipR=bamboo?1.45:1.17;
 const bx=pose?.bx??w*.50,by=(pose?.by??h*.858)-hand*42*z;
 // Bow the middle away from the pull, keeping the grip anchored.
 const bend=load*(.34+.66*load)+(fight&&s.rushing?.14*s.heavy:0);
 const heat=load>=.81?'#ff5434':load>=.66?'#ffc259':'';
 const cx=pose?pose.cx:side?clamp((bx+tx)*.5-side*w*.34*bend,.07*w,.93*w):bx+(tx-bx)*.38;
 const cy=pose?pose.cy:side?(by+ty)*.5-h*.171*bend:h*.60;
 const angle=Math.atan2(cx-bx,by-cy);
 const reach=bamboo?0:ease(s.crankGrip||0),spin=bamboo?0:(s.crankAngle||0);
 const frame=bamboo?null:reelFrame(gear,spin);
 if(model){
  const r=model.pole({bx,by,cx,cy,tx,ty,z,skin,gear,angle,frame,spin,load,pose});
  model.hands(r,hand,pose?.left??hand,tight,reach,spin,frame);
  r.model=model;
  r.finish=()=>model.render(c);
  return r
 }
 const point=k=>{
  let f=1-k,dx=(cx-bx)*f+(tx-cx)*k,dy=(cy-by)*f+(ty-cy)*k;
  let norm=Math.hypot(dx,dy)||1;
  return {x:bx*f*f+2*cx*f*k+tx*k*k,y:by*f*f+2*cy*f*k+ty*k*k,
          nx:-dy/norm,ny:dx/norm,r:z*(skin.r-(skin.r-tipR)*Math.pow(k,.76)+(pose?.end!=null?1.45:0))}
 };
 let spine=[];
 for(let j=0;j<=24;j++)spine.push(point(j/24));
 function facet(color,l,r){
  c.beginPath();
  for(let p of spine)c.lineTo(p.x+p.nx*p.r*l,p.y+p.ny*p.r*l);
  for(let i=spine.length-1;i>=0;i--){let p=spine[i];c.lineTo(p.x+p.nx*p.r*r,p.y+p.ny*p.r*r)}
  c.closePath();c.fillStyle=color;c.fill()
 }

 const {shaft,handle,wrap}=skin;
 c.save();c.lineJoin='round';c.lineCap='round';
 facet(shaft[0],-1,1);facet(shaft[1],-.82,.95);facet(shaft[2],-.59,.52);
 facet(shaft[3],-.35,-.18);facet(shaft[4],-.18,.52);facet(shaft[5],.52,1);
 const dist=Math.max(1,Math.hypot(tx-bx,ty-by)/z);
 function at(p,paint){
  c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.ny,p.nx));c.scale(z,z);
  paint(skin,p.r/z);c.restore()
 }
 let tipX=tx,tipY=ty;
 if(bamboo){
  for(const p of [.115,.29,.46,.61,.745,.862,.954])at(point(p),ferrule);
  c.save();c.translate(tx,ty);c.rotate(Math.atan2(spine[24].ny,spine[24].nx));c.scale(z,z);
  for(let y=1;y<10;y+=2)line('#d65629',1.7,-2,y,2,y-.6);
  oval(0,0,1.55,1.5,'#ffe3a8','#713921',.8);c.restore()
 }else{
  const rings=skin.eyes;
  const wraps=handle==='steel'||handle==='reed'?5:handle==='braid'||handle==='shell'?3:2;
  for(let i=0;i<wraps;i++){
   const d=24+i*6.25;
   if(d/dist<rings[0]-.028)at(point(d/dist),lowerTrim)
  }
  if(handle==='shell')for(const p of [.43,.49,.55])at(point(p),ferrule);
  else for(const p of handle==='reed'?[.44,.61,.79]:handle==='braid'?[.34,.605]:[.383,.685])at(point(p),ferrule);
  // 导线轮与竿梢之间的线逐环穿过，不随竿弯而离开导环。
  const guides=rings.map((u,j)=>{
   const p=point(u),r=p.r/z,g=2.15+4.35*(1-j/(rings.length-1))**1.5*skin.r/6.65,d=r+g*1.73;
   return {p,r,g,x:p.x-p.nx*d*z,y:p.y-p.ny*d*z,d}
  });
  const ax=frame.off-16*frame.size,ay=12+1.3*frame.size;
  c.beginPath();c.moveTo(bx+z*(ax*Math.cos(angle)-ay*Math.sin(angle)),by+z*(ay*Math.cos(angle)+ax*Math.sin(angle)));
  for(const a of guides)c.lineTo(a.x,a.y);
  c.strokeStyle='#092d3d59';c.lineWidth=2*z;c.stroke();
  c.strokeStyle=gear.line.color||'#eaf9e2cb';c.lineWidth=.91*z;c.stroke();
  for(const {p,r,g,d,x,y} of guides){
   tipX=x;tipY=y;
   c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.ny,p.nx));c.scale(z,z);
   const sh=g*1.08;
   tube(-sh,sh,r+.85,r+1.05,black);
   line(wrap,1.4,-r-.7,sh-1,r+.7,sh-1);
   if(g>4)line(wrap,1.15,-r-.7,-sh,r+.7,-sh);
   for(const [color,size] of [[ink,2.45],['#91adb1',.96]]){
    line(color,size,-r,sh,-d+g*.62,g*.36,-d+g*.62,-g*.36,-r,-sh)
   }
   oval(-d,0,g,g*.59,'#1036434d',ink,2.4);
   oval(-d,0,g,g*.59,null,handle==='leather'?'#f2c678':'#bfcec8',.96);
   c.restore()
  }
 }
 if(heat){
  c.beginPath();
  for(let i=17;i<spine.length;i++)c.lineTo(spine[i].x,spine[i].y);
  c.strokeStyle=heat;c.lineWidth=2.5*z;c.stroke()
 }
 c.translate(bx,by);c.rotate(angle);c.scale(z,z);
 function hands(front,crank=false){
  const left=pose?.left??hand;
  if(hand>0&&!crank){
   c.save();c.translate(53*(1-hand),194*(1-hand));grip(front,angle,tight);c.restore()
  }
  if(left>0&&crank===(front&&reach>.25)){
   const twist=(.21-angle*.65+.15*Math.sin(spin))*reach;
   c.save();c.translate(-48*(1-left)+(frame?.gripX||0)*reach,194*(1-left)+lerp(83,(frame?.gripY||0)-13,reach));
   c.rotate(twist);c.scale(-1,1);grip(front,-angle-twist,tight);c.restore()
  }
 }
 hands(false);
 handleSkin(skin,pose?.end??Math.max(125,Math.min(310,(h-by+16)/(z*Math.max(.32,Math.cos(angle))))));
 hands(true);
 if(frame)spinner(gear,frame,spin,skin);
 if(reach>.25)hands(true,true);
 c.restore();
 return {bx,by,angle,z,tipX,tipY}
}
// 从竿尖到扣环的出线、摘钩后的悬垂和抛投飞线连续过渡。
function airRig(r,p,gear){
 const {bx,by,angle,z,tipX,tipY}=r;
 const bamboo=!gear.reel,fl=gear.float.look,tip=fl.tip||27;
 const hook=gear.hook.look,clip=p.clip,free=1-clip;
 const co=Math.cos(angle),si=Math.sin(angle);
 const skin=poleLooks[bamboo?'bamboo':gear.key];
 const eye=skin.r+3.6;
 const [dx,dy]=hookDrawing(gear.hook).form.pin;
 const k=.145*hook.scale+.02;
 const hx=eye+dx*k,hy=-40-dy*k;
 const px=eye+(fl.round?5:3.3),py=hy-26;
 const rot=clip*angle+free*p.tilt;
 const body=lerp(p.zoom,.84*z,clip);
 const x=lerp(p.fx,bx+(px*co-py*si)*z,clip);
 const y=lerp(p.fy,by+(px*si+py*co)*z,clip);
 // 钩先入水。无漂竹竿的线端沿轨迹收敛到水面接触点。
 const drop=p.drop??1;
 const length=51*body*drop;
 const qx=lerp(p.fx-Math.sin(p.tilt)*length,bx+(hx*co-hy*si)*z,clip);
 const qy=lerp(p.fy+Math.cos(p.tilt)*length,by+(hx*si+hy*co)*z,clip);
 const endX=bamboo?qx:x+Math.sin(rot)*tip*body,endY=bamboo?qy:y-Math.cos(rot)*tip*body;
 if(r.model){
  r.model.air(r,p,gear,{x,y,rot,body,qx,qy,clip,drop,k,px,py,eye,endX,endY});
  r.finish();return
 }
 c.save();c.lineJoin=c.lineCap='round';
 if(clip>0){
  c.save();c.translate(bx,by);c.rotate(angle);c.scale(z,z);c.globalAlpha*=clip;
  line('#122a32',3.3,3,-40,eye,-40);
  oval(eye,-40,2.45,3.55,null,'#d1a15c',1.45);c.restore()
 }
 c.beginPath();c.moveTo(tipX,tipY);
 const bend=(bamboo?6:14)*clip*z;
 c.quadraticCurveTo((tipX+endX)*.5+co*bend-p.fly*40*z-10*(1-drop),(tipY+endY)*.5+si*bend-p.fly*108*z+9*(1-drop),endX,endY);
 c.strokeStyle=gear.line?.color||'#e7f7e6dc';c.lineWidth=.94*z;c.stroke();
 if(!bamboo){
  if(length>10*body||clip>.1)line('#deeee4e6',.93*z,x-10*body*Math.sin(rot),y+10*body*Math.cos(rot),qx,qy);
  c.save();c.translate(x,y);c.rotate(rot);c.scale(body*(.74+.26*p.fly),body);
  floatBody(tip,fl);c.restore();
  if(clip>0){
   c.save();c.translate(bx,by);c.rotate(angle);c.scale(z,z);c.globalAlpha*=clip;
   line('#132c34',2.9,3,py+4,px+2,py+4);line(skin.wrap,1,px-2,py+3.55,px+2,py+3.55);c.restore()
  }
 }
 if(drop>.05){
  c.globalAlpha*=ease((drop-.05)/.52);
  c.translate(qx,qy);c.rotate(rot);hookEnd(gear,k*lerp(body,z,clip))
 }
 c.restore()
}
function cradle(w,h,t,front){
 const sx=w/390,sy=Math.min(h/760,sx);
 c.save();c.translate(0,h);c.scale(sx,sy);c.translate(0,1.18*Math.sin(t*1.72));
 if(!front){
  oval(114,-44,18,5,'#09212a77');oval(112,-47,16,5,iron[1],steel[3],1.1);
  line(ink,12,112,-46,112,-61,116,-63);
  line('#95b6b7',5,110,-46,110,-60,112,-64);
  line('#d2dccd',1.4,108,-47,108,-60,113,-66);
  oval(117,-62,13,7,ink,'#849da1',1.8)
 }else{
  c.translate(122,-51);c.scale(1,sx/sy);c.rotate(-.355);c.scale(.94,.94);
  tube(-18,-3.5,12,13,black);
  band(-16,12.4,1.45,steel);band(-5,13.25,1.3,steel);
  poly('#102735',-18,-15,-10,-15,-9,-4,-17,-4);
  oval(-14,-9.5,3,3,'#b5915f',ink,1.2);line('#ffe7a9',1.25,-15,-11,-13,-9)
 }
 c.restore()
}
// 背包按持有的配件绘制。商店固定展示基础轮，图标只在首次打开时生成。
function miniature(canvas,key,shop,vertical){
 const prev=c,bamboo=key==='bamboo';
 const gear=bamboo?{hook:parts.hook0,float:parts.float0}:shop?
  {...handGear({}),key,line:models.line[0],reel:models.reel[0]}:
  fittedGear(handGear(rodGear(key)),key);
 try{
  c=canvas.getContext('2d');c.scale(3,3);
  if(shop){c.translate(19,46);c.rotate(.81)}
  else if(vertical){c.translate(30,111)}
  else{c.translate(39,19);c.rotate(-.078);c.transform(0,-1,-1,0,0,0)}
  const z=shop?.221:.346,len=shop?55:103;
  const p={bx:0,by:0,cx:0,cy:-len*.5,end:shop?85:91,clip:1,fx:0,fy:0,tilt:0,zoom:z,fly:0};
  const r=drawPole(0,0,z,0,-len,0,0,p,{},0,gear);
  airRig(r,p,gear)
 }finally{c=prev}
}
function storedRod(canvas,key,vertical){
 canvas.width=vertical?150:450;canvas.height=vertical?450:150;
 miniature(canvas,key,false,vertical)
}
const icons=new Map();
function shopRod(key){
 if(!icons.has(key)){
  const cv=document.createElement('canvas');cv.width=cv.height=192;
  miniature(cv,key,true,false);
  icons.set(key,'<svg viewBox="0 0 64 64" aria-hidden="true"><image width="64" height="64" href="'+cv.toDataURL()+'"/></svg>')
 }
 return icons.get(key)
}
// 遛鱼时湖面只画浮漂、水花与波纹，不再常驻整条鱼影。
// 只有用力拉（鱼猛冲 / 竿线绷紧 / 持续收线）时才偶尔把一小截鱼背拉出水面。
function fightingWater(s,x,y,w,h,t,persp){
 const active=s.stamina>0&&!s.follow,run=active&&s.rushing,charge=active&&s.swim==='warn';
 const returning=active&&s.swim==='return',dive=active?clamp(s.dive||0):0,z=(w/396)*persp;
 const size=w*(.19+.15*s.load)*persp,heading=s.facing<0?-1:1;
 const u=charge?clamp(s.paceAge/s.runWarning):0;
 // 画面透视：flat 就是统一的 lakeScale（y=.56h 时为 1），越远越扁；size 里的 persp 同源，
 // 所以横半径 ∝ k、竖半径 ∝ k²。横向按到湖面左右边缘的余量收拢，不越过湖面。
 const flat=Motion.lakeScale(y/h),room=Math.max(0,Math.min(x-6,w-x-6));
 const roomL=Math.max(0,x-6),roomR=Math.max(0,w-x-6);
 const place=(cx,rx)=>{let f=1;if(cx-rx<-roomL)f=Math.min(f,roomL/(rx-cx));if(cx+rx>roomR)f=Math.min(f,roomR/(rx+cx));return Math.max(0,f)};
 const ell=(cx,cy,rx,ry,col,edge,wd=1,rot=0)=>{const f=place(cx,rx);oval(cx*f,cy*f,rx*f,ry*f*flat,col,edge,wd,rot)};
 // 蓄力前摇方向：与竿尖趋势预告同一套预判（绿框下一步被带向哪侧）。
 const trend=charge?Motion.guideTrend(s):null,leak=trend?trend.side:0;
 c.save();c.translate(x,y);
 if(charge)ell(leak*size*.34*u,0,size*(.95-.5*u),size*(.34-.17*u),null,'rgba(255,225,142,'+(.34+.62*u)+')',(1+u)*z);
 // 蓄力前摇：水纹先向预告侧荡开、水珠先朝同一侧溅起，鱼真正猛冲前就能看出方向。
 if(charge&&leak){
  for(let i=0;i<2;i++){
   const k=clamp(u*1.2-i*.34);
   if(k>0)ell(leak*size*(.34+.42*k),0,size*(.34+.34*k),size*(.10+.075*k),null,'rgba(236,255,248,'+(.64*k)+')',1.7*z);
  }
  for(let i=0;i<5;i++){
   const k=(s.paceAge*2.1+i/5)%1,px=leak*size*(.28+.98*u*k),rr=(1.5+2*k)*z,fr=place(px,rr);
   oval(px*fr,-size*(.04+.34*u*Math.sin(Math.PI*k)),rr*fr,(2.2+2.4*k)*z,'#eeffff',null,1,-.35*leak*k)
  }
 }
 if(s.pulse>0)ell(0,0,w*(.13-.06*s.pulse)*persp,w*(.04-.02*s.pulse)*persp,null,'rgba(171,255,224,'+s.pulse+')',1.8*z);
 if(s.follow){
  const k=clamp(1-s.follow/2.05);
  ell(-heading*size*(.35+.3*k),2*z,size*(.34+.2*k),size*(.12+.05*k),'#0b2b3566',null,1);
  ell(-heading*size*(.35+.3*k),2*z,size*(.30+.2*k),size*(.09+.045*k),null,'rgba(214,255,243,'+(.25+.35*k)+')',1.6*z);
 }
 if(charge||returning){
  for(let side of [-1,1])for(let i=0;i<3;i++){
   const k=(s.paceAge*(run?2.4:charge?2:1.2)+i/3)%1;
   const span=run?1.05:.62,lead=.34-.55*k,lo=lead-span;
   let f=1;if(lo<0)f=Math.min(f,roomL/(-lo*size));if(lead>0)f=Math.min(f,roomR/(lead*size));
   const S=size*f,j=side*S*.9,ld=lead*S;
   // 蓄力时水花明显偏向预告侧，另一侧只留一点余波。
   const wgt=charge&&leak?(side===leak?1.15:.38):1;
   c.globalAlpha=(1-k)*(run?.85:charge?.55:.42)*wgt;
   poly('#eafff5',ld,j*.09,ld-S*(run?.42:.3),j*.28,ld-S*span,j*(run?.48:.34),ld-S*.36,j*(run?.22:.24));
  }
  c.globalAlpha=1
 }
 if(charge){
  for(let i=0;i<6;i++){
   const k=(i/6+s.paceAge*1.55)%1;
   const dx=size*(-.24-k*.18+Math.cos(i*14.3)*.18);
   const dy=-.2*size*3.4*k*(1-k)*(.6+.4*Math.sin(i*11));
   const rr=(1.25+2.3*k)*z,fr=place(dx,rr);
   c.globalAlpha=(1-k*k)*.95;
   oval(dx*fr,dy,rr*fr,(2.6+2*k)*z,'#eeffff',null,1,-.5)
  }
  c.globalAlpha=1
 }
 // 猛冲尾迹（方案三）：鱼朝 s.dir 窜，身后拖出人字水痕与逐渐散开的白沫；方向感交给尾迹表达。
 if(run){
  const u=clamp(s.paceAge/Math.max(.12,s.runLength)),env=Math.sin(Math.PI*clamp(u,0,1)),dir=s.dir>=0?1:-1;
  const room=Math.max(0,Math.min(dir>0?x-6:w-x-6,size*1.7)),len=Math.min(size*(1.02+.34*env),room);
  if(env>.02&&len>size*.3){
   c.save();c.globalAlpha=env;
   const col='rgba(234,255,248,.82)',w1=1.7*z;
   line(col,w1,-dir*len*.12,-size*.11*flat,-dir*len*.55,-size*.23*flat,-dir*len,-size*.36*flat);
   line(col,w1,-dir*len*.12, size*.11*flat,-dir*len*.55, size*.23*flat,-dir*len, size*.36*flat);
   line('rgba(234,255,248,.5)',1.2*z,-dir*len*.2,-size*.05*flat,-dir*len*.7,-size*.11*flat,-dir*len*.96,-size*.18*flat);
   line('rgba(234,255,248,.5)',1.2*z,-dir*len*.2, size*.05*flat,-dir*len*.7, size*.11*flat,-dir*len*.96, size*.18*flat);
   for(let i=0;i<4;i++){
    const k=(s.paceAge*1.55+i/4)%1;
    for(const side of [-1,1]){
     const px=-dir*len*(.18+.64*k),py=side*size*(.09+.27*k)*flat,rr=(1.3+1.7*k)*z,fr=place(px,rr);
     c.globalAlpha=env*(1-k)*.7;
     oval(px*fr,py,rr*fr,rr*.72,'#eafff5',null,1);
    }
   }
   c.restore();
  }
 }
 // 猛冲下潜：鱼把浮漂和线一起拽进水里——水面只剩向下沉的暗影、向内收的漩涡与上浮的气泡，不再向天空方向窜。
 // 漩涡半径不被下潜撑大（反而略收），往远处跑时按 persp 正常缩小，不会"跑远了还一样大"；
 // 内圈不是往外荡开，而是从外沿向中心收（像拔塞子），越收越细、越淡，最后被中心的暗影吞掉。
 if(dive>.02){
  const r=size*(.64-.12*dive);
  ell(0,0,r,r*.36,'rgba(8,38,52,'+(.46*dive).toFixed(3)+')',null,1);
  ell(0,0,r*.42,r*.15,'rgba(4,22,32,'+(.5*dive).toFixed(3)+')',null,1);
  ell(0,0,r*.7,r*.23,null,'rgba(226,255,247,'+(.62*dive).toFixed(3)+')',1.9*z);
  for(let i=0;i<3;i++){
   const u=(s.paceAge*.95+i/3)%1,rr=r*(1.02-.74*u);
   ell(0,0,rr,rr*.34,null,'rgba(224,255,246,'+((1-u)*.6*dive).toFixed(3)+')',(1.8-.6*u)*z);
  }
  const spin=(s.dir>=0?1:-1)*s.paceAge*2.4;
  for(let j=0;j<2;j++){
   c.beginPath();c.ellipse(0,0,r*(.6+.1*j),r*(.21+.035*j),0,spin+j*2.7,spin+j*2.7+.85);
   c.strokeStyle='rgba(234,255,248,'+(.5*dive*(1-.2*j)).toFixed(3)+')';c.lineWidth=(1.6-.25*j)*z;c.stroke();
  }
  for(let i=0;i<8;i++){
   const u=(s.paceAge*1.45+i/8)%1,bx=Math.sin(i*9.1+s.paceAge*4.6)*r*.52,by=-u*size*.52;
   const rr=(1.1+1.9*u)*z,fr=place(bx,rr);
   oval(bx*fr,by,rr*fr,rr*.9,'rgba(234,255,255,'+((1-u)*.85).toFixed(3)+')',null,.8)
  }
 }
 // 偶尔破水：用力拉时，用正弦脉冲间歇露出一小截鱼背/背鳍剪影。下潜时鱼在水下，不再露背。
 const strain=active?clamp((s.tension-62)/24):0;
 const haul=s.power>.4?clamp((s.power-.3)/.5)*clamp((s.tension-38)/22):0;
 const effort=Math.max(strain,haul)*(1-dive);
 const pulse=Math.sin(s.age*3.3+s.drift*2.4)*2.6-1.55;
 const peek=effort>0?clamp(pulse)*(effort*effort*(3-2*effort)):0;
 if(peek>.02){
  const len=Math.min(size*(.98+.72*peek),room*1.6);
  const cut=len*.015,top=-len*(.12+.05*peek);
  c.save();
  c.beginPath();c.rect(-len*.6,top,len*1.2,cut-top);c.clip();
  c.globalAlpha=.62*peek;
  drawFish(c,s.fish.id,-heading*len*.05,len*(.10+.01*peek),len,s.tailTime,heading<0,true);
  c.restore();
  c.save();c.globalAlpha=.85*peek;
  ell(0,cut,len*.24,len*.052,null,'rgba(232,255,244,.9)',1.5*z);
  for(let i=0;i<5;i++){
   const a=(i/5-.5)*2.6,r=len*(.16+.12*peek);
   oval(Math.sin(a)*r,cut-Math.abs(Math.cos(a))*len*.05*peek,1.6*z,2.6*z,'#efffff',null,1,-.4)
  }
  c.restore()
 }
 c.restore()
}
// 竿尖提示：靠近竿尖的实心金箭头 = 现在该把竿往哪推（进当前绿框），不再画外侧预告箭头以免与它混淆。
function rodGuide(s,tx,ty,z,t){
 if(!s.stamina||s.follow)return;
 const diff=s.aimCenter-s.aim,band=braceBand(s),steady=Math.abs(diff)<=band;
 c.save();c.translate(tx,ty);c.scale(z,z);
 if(s.tension>=81){
  const r=9+1.6*Math.sin(t*16);
  oval(0,0,r,r,'#f34122');
  line('#fff8e4',2.2,0,-4,0,1);oval(0,4,1.25,1.25,'#fff8e4')
 }else if(s.tension<=16){
  const r=8+1.7*Math.sin(t*12);
  oval(0,0,r,r,'#168edb');
  line('#eaffff',2,-4,-2,0,3,4,-2)
 }else if(steady){
  oval(0,0,9,9,'#6effce40');
  oval(0,0,4.8,4.8,'#65ffbc');
  oval(-1,-1,1.6,1.6,'#f7ffdf')
 }
 if(!steady){
  c.save();c.scale(Math.sign(diff),1);c.lineCap='round';c.lineJoin='round';
  const x=16+3*Math.sin(t*7);
  for(let i=0;i<(Math.abs(diff)>band+.24?2:1);i++){
   const a=x+i*10;
   line('#12383bd9',6,a-5,-7,a+2,0,a-5,7);
   line('#ffdb73',3.2,a-5,-7,a+2,0,a-5,7)
  }
  c.restore()
 }
 c.restore()
}
function stillWater(w,h,t,alpha){
 c.save();
 for(let i=0;i<3;i++){
  let k=(t*.04+i*.064)%1,flip=Math.floor(t*.04+i*.064)%2===1;
  let ax=w*(flip?1.2-1.4*k:1.4*k-.2);
  let ay=h*(.65+.027*Math.sin(k*7)+.022*Math.cos(i*2.76));
  c.globalAlpha=alpha*.15*Math.min(1,Math.sin(Math.PI*k)*2);
  drawFish(c,waters[State.E.region]?.ids[i]??0,ax,ay,w*(.088+.02*i),t*1.1+i,flip,true)
 }
 c.restore()
}
const ease=u=>{u=clamp(u);return u*u*(3-2*u)};
// 左舷托架 → 右手斜持 → 甩竿。几何坐标、两手和钓线共用同一进度。
function pickUp(w,h,t,gear,stage,hand){
 const sx=w/390,sy=Math.min(h/760,sx),skin=poleLooks[gear.key||'bamboo'];
 const z=lerp(.94,1.09,stage)*sx;
 const bob=1.18*Math.sin(t*1.72)*sy;
 const rot=lerp(-.355,-.445+.013*Math.cos(t*1.18),stage);
 const length=(lerp(skin.length,skin.length+63,stage)-20)*Math.min(sx,sy+.04*sx)+20*sx;
 // 托架卡在后握把上，短屏也留出整个摇臂的空间。
 const slide=(1-stage)*(31*sx+44*(sx-sy));
 const bx=lerp(122,217,stage)*sx+Math.sin(rot)*slide;
 const root=h+bob-lerp(51,78,stage)*sy-24*sy*Math.sin(stage*Math.PI)-Math.cos(rot)*slide;
 const tx=bx+Math.sin(rot)*length,ty=root-Math.cos(rot)*length;
 const tilt=.034*Math.sin(t*1.76);
 return {bx,by:root+hand*42*z,cx:(bx+tx)*.5,cy:(root+ty)*.5,tx,ty,z,hand,left:0,
  clip:1-ease((stage-.08)/.85),tilt,zoom:.88*z,fly:0,drop:1,
  fx:tx-(5+53*Math.sin(tilt))*z,fy:ty+53*z}
}
function mixPose(p,q,u){
 for(const key of Object.keys(p))p[key]=lerp(p[key],q[key],u);
 return p
}
// Keyed grip and tip positions: pick up, load behind the shoulder, snap, recover.
// Values are fractions of the viewport. Interpolate with continuous velocity.
const castPoses=[
 [0,.55,.93,.46,.76,.32,.66],
 [.18,.506,.833,.41,.608,.254,.437],
 [.36,.593,.786,.871,.506,.95,.155],
 [.44,.59,.792,.863,.515,1.142,.18],
 [.55,.491,.809,.446,.518,.804,.22],
 [.67,.471,.855,.529,.56,.508,.449],
 [.81,.511,.867,.621,.62,.692,.358],
 [1,.50,.858,.557,.60,.65,.364]
];
function castingPose(w,h,s,t,k){
 let i=0;while(i<castPoses.length-2&&castPoses[i+1][0]<k)i++;
 const a=castPoses[i],b=castPoses[i+1],p=castPoses[i-1],q=castPoses[i+2];
 const d=b[0]-a[0],u=(k-a[0])/d;
 const at=j=>lerp(a[j],b[j],ease(u))+u*(1-u)*d*(
  (p?(1-u)*(b[j]-p[j])/(b[0]-p[0]):0)-(q?u*(q[j]-a[j])/(q[0]-a[0]):0));
 const forward=ease((k-.44)/.26),settle=ease((k-.72)/.28);
 const offset=s.aim*.29*forward+.016*Math.sin(t*1.2)*settle;
 const pose={bx:w*at(1),by:h*at(2),cx:w*(at(3)+offset*.38),cy:h*at(4),
  tx:w*(at(5)+offset),ty:h*at(6)+Math.sin(t*2)*2*settle};
 const lift=ease(k/.45),arc=clamp((k-.45)/.55);
 // 弧线起点从画面内右侧（.90）甩出，不再贴 .998 右边缘：抛竿全程浮标都在屏幕里可见。
 const arcX=lerp(.90,.46+s.aim*.28,arc*(1.5-.5*arc));
 pose.fx=lerp(w*.32,w*arcX,lift);
 pose.fy=lerp(h*.66,h*(.306-.50*arc+.684*arc*arc)+Math.sin(t*2.6)*2*arc,lift);
 return {...pose,z:w/396,drop:1-ease((arc-.82)/.18),hand:1,left:ease((k-.21)/.52),clip:0,
  zoom:w/396*lerp(.94,floatDepth(s),settle),fly:Math.sin(Math.PI*arc),
  tilt:.065*Math.sin(t*2.8)-1.24*Math.sin(Math.PI*arc)+.65*Math.sin(Math.PI*clamp(k/.42))}
}
// 收线中的第二次点击从当时的竿位继续，避免先跳回托架。
function dryPose(w,h,t,s,gear,k,stow){
 const p=pickUp(w,h,t,gear,ease((k-.085)/.225),ease(k/.13));
 if(k>.36){
  const u=(k-.36)/.64;
  mixPose(p,castingPose(w,h,s,t,u),ease(u/.19))
 }
 if(stow<1){
  const wait=castingPose(w,h,s,t,1);
  wait.fx=w*(.46+s.stow.target*.28);
  wait.fy=h*s.stow.depth+Math.sin(t*2.6)*2;
  wait.ty-=Math.sin(Math.PI*stow)*.11*h;
  wait.cy-=Math.sin(Math.PI*stow)*.06*h;
  wait.fy-=Math.sin(Math.PI*stow)*.18*h;
  const back=pickUp(w,h,t,gear,1-ease((stow-.47)/.38),1-ease((stow-.78)/.22));
  mixPose(back,wait,1-ease(stow/.51));
  mixPose(p,back,1-ease(k/.35))
 }
 return p
}
function splashAt(x,y,z,k,squash=.22){
 c.save();c.translate(x,y);c.scale(z,z);c.globalAlpha=1-k;
 const rx=6+56*k;
 ripple(0,1,rx,rx*Math.max(.03,squash),1,1.45,k*1.2);
 for(let j=0;j<12;j++){
  const a=j*2.4,r=5+38*k;
  oval(Math.cos(a)*r,Math.sin(a)*r*.21-(.5+.45*Math.sin(j*4))*110*k*(1-k),1.5,3,'#edffff',null,1,Math.cos(a)*k)
 }
 c.restore()
}
// 浮漂的镜头纵深：待机时漂在手上最近（1.14）；抛竿沿弧线从近收到落点大小；等鱼时按距岸
// 距离（3–19 m，转轮可调）缩放；遛鱼沿用 fightLayout 的透视（0.58–1）。浮漂、涟漪与水花共用。
function floatDepth(s){
 const near=1.14,land=1-.22*clamp((s.distance-3)/16,0,1),age=s.age;
 if(s.phase==='ready')return lerp(land,near,ease(s.stow?clamp(age/.42):1));
 if(s.phase==='casting')return lerp(near,land,ease(clamp(clamp(age/s.limit)/.92)));
 return land;
}
// 水纹和水花共用湖面坐标。出水后，只在 rod() 里移动空中的线组。
function waterContact(h,s,t){
 const age=s.age,point=s.liftPoint;
 if(s.phase==='ready'||s.phase==='casting'){
  const power=0;
  return {x:.46+s.aim*.28,y:.49,power,phase:t*8,depth:floatDepth(s)}
 }
 if(s.phase==='fight'){
  const view=Motion.fightLayout(s,h),dive=clamp(s.dive||0);
  const bob=2*Math.sin((t-(s.finished?s.finishTime:0))*2.6)/h;
  let x=s.fx,y=view.y/h+s.surge+bob,depth=view.scale;
  // 刚刺中时浮漂从提竿阶段的位置与大小平滑过渡到遛鱼视角（与竿梢过渡同一时长）。
  const enter=1-ease(clamp(age/.42,0,1));
  if(enter>0){
   x=lerp(point?point.x:.46+s.target*.28,x,1-enter);
   y=lerp(point?point.y+point.bob/h:.49+bob,y,1-enter);
   depth=lerp(floatDepth(s),depth,1-enter)
  }
  if(s.stamina===0){
   x=lerp(x,.445,s.home||0);y=lerp(y,.60,s.home||0)
  }
  // 猛冲时鱼向下潜，浮漂被拖进水里（rod() 里按 dive 把漂身沉到水面以下），
  // 涟漪仍留在湖面内：不能越过对岸水线（左右岸角比中间高）。
  const top=shoreTop(x)+.014;
  if(y<top)y=top;
  const fade=s.finished?1-ease(s.finishTime/.66):1;
  const power=(dive>.15?1.1+.8*dive:s.swim==='warn'?1.15:.55+.004*s.tension)*view.scale*fade;
  return {x,y,power,phase:t*10,depth,dive,fade}
 }
 const lifting=s.phase==='hook'||s.phase==='bite';
 if(lifting){
  // QTE（bite）期间浮漂保持点提竿那一帧的位置与沉没深度，绝不再先上浮一截；
  // 双手用力提竿（hook）时水面接触点仍留在原处（水纹不跟人跑），只让浸没的漂尾随起竿逐渐回位。
  const base=point||Motion.lineContact(s,t),bob=point?point.bob||0:base.bob||0;
  const x=base.x,y=base.y+bob/h;
  const dip=s.phase==='bite'?Motion.floatDip(s):(point?point.dip||0:base.dip||0)*(1-ease(clamp(age/.22)));
  const u=s.phase==='hook'?ease(clamp(age/Math.max(.2,s.limit||.72))):0;
  return {x,y,power:.32+.5*Math.abs(dip)+.9*u,dip,phase:t*10,depth:floatDepth(s)}
 }
 const contact=Motion.lineContact(s,t),x=contact.x,y=contact.y+contact.bob/h,dip=contact.dip;
 const splash=s.phase==='submerged'||(s.phase==='waiting'&&s.landing);
 // 静水和假口不产生持续波纹。落水只保留短促的冲击波。
 const power=(s.phase==='submerged'?.32+.5*Math.abs(dip):
  s.phase==='approach'&&s.willBite&&!s.visit?.5*Math.abs(dip):0)+(splash?1.6*clamp(1-age/.53):0);
 return {x,y,power,dip,phase:t*10,depth:floatDepth(s)}
}
// 湖面涟漪与水花：在湖面层绘制（前景水草/小船/围网在它们之上），全部走同一套湖面透视——
// depth 是浮漂的纵深缩放（hit.depth），半径、线宽、水花、竖向压扁都由它和湖面高度算出。
// 鱼群动静放在浮漂之外的远岸，既不提示鱼种，也不冒充提竿水花。
function shoalWater(w,h,t,env){
 const strength=Math.max(env.shoal||0,env.odd||0);
 if(strength<.08)return;
 const odd=env.odd>.15,z=w/396;
 for(let j=0;j<3;j++){
  const u=((t+j*.29)%(odd?6.3:3.7))/1.24;
  if(u>=1)continue;
  const x=w*(.51+.23*Math.sin(Math.floor((t+j*.29)/(odd?6.3:3.7))*2.3+env.seed)+.04*j);
  const y=h*(.385+j*.008);
  const r=(5+18*(odd?1-u:u))*z;
  ripple(x,y,r,.18*r,strength*Math.sin(Math.PI*u)*.72,z*.83,j+u)
 }
}
function waterFx(w,h,s,t,hit){
 if(s.phase==='waiting'||s.phase==='ready')shoalWater(w,h,t,State.E);
 const fx=w*hit.x,fy=h*hit.y,fight=s.phase==='fight',age=s.age,scale=w/396,depth=hit.depth||1,dive=clamp(s.dive||0),squash=surfaceSquash(fy/h);
 if(s.finished){c.save();c.globalAlpha*=hit.fade}
 if(fight||s.phase==='submerged'||s.phase==='hook'||s.phase==='bite')
  rings(fx,fy,w,h,t,fight?(.95+.55*clamp(s.tension/100))*(1-.14*dive):1+.55*(hit.dip||0),scale*depth,depth);
 if(s.phase==='submerged'&&age<.52)splashAt(fx,fy,scale*depth*.63,age/.52,squash);
 // 双手用力提竿把线拽紧、鱼被拉离水面时炸开一团水花（跟着起竿发力点稍滞后半拍）。
 const sk=(age-.06)/.44;
 if(s.phase==='hook'&&sk>0&&sk<1)splashAt(fx,fy,scale*depth*.88,sk,squash);
 if(s.phase==='approach'&&s.willBite&&!s.visit){
  for(const at of Motion.dipBeats){
   const k=(age/s.limit-at)/.29;
   if(k>=0&&k<1){const rx=(9+38*k)*scale*depth;ripple(fx,fy,rx,rx*squash,1-k,1.25*scale*depth,k*1.5)}
  }
 }
 if(s.finished)c.restore();
 else if(fight)fightingWater(s,fx,fy,w,h,t,depth);
 if(s.phase==='waiting'&&s.landing&&age<.43)splashAt(fx,fy,scale*depth,age/.43,squash);
}
function rod(w,h,s,t,hit,model){
 let fight=s.phase==='fight',ready=s.phase==='ready',cast=s.phase==='casting',age=s.age,scale=w/396;
 let tension=s.tension/100,k=cast?clamp(age/s.limit):0;
 const dive=fight?clamp(s.dive||0):0;
 let fx=w*hit.x,fy=h*hit.y;
 let tx=w*(.65+s.aim*.29+.016*Math.sin(t*1.2)),ty=h*.364+Math.sin(t*2)*2;
 const stow=s.stow?clamp(((cast?s.stow.start:0)+age)/.42):1;
 let pose=null;
 if(ready||cast){
  const gear=gearNow();
  pose=dryPose(w,h,t,s,gear,k,stow);
  if(k<.35)stillWater(w,h,t,stow*(1-ease(k/.35)));
  if(!model?.idle(c,gear,pose)){
   const r=drawPole(w,h,pose.z,pose.tx,pose.ty,0,0,pose,s,pose.hand,gear,model);
   airRig(r,pose,gear)
  }
  if(pose.clip>.92&&pose.hand<.95)cradle(w,h,t,true);
  return
 }
 if(fight){
  const stress=clamp((s.tension-67)/30);
  const run=s.rushing&&s.stamina>0;
  tx=w*(.5+s.aim*.33)+scale*stress*Math.sin(t*46)*3;
  ty=h*(.301+.148*tension)+Math.sin(t*33)*stress*scale*4;
  if(s.stamina===0){
   const home=s.home||0;
   tx=lerp(tx,w*.645,home);
  }
  ty+=Math.sin(t*15)*tension*3;tx=lerp(tx,fx,tension*.42);
  if(run){
   const drag=s.heavy*Math.sin(Math.PI*clamp(s.paceAge/s.runLength));
   ty+=Math.sin(t*19)*7+h*.046*drag+h*.03*dive;
   tx=lerp(tx,fx,drag*.25)
  }
  // 蓄力前摇：鱼摆尾蓄力时竿尖先向绿框将要滑去的一侧微偏并轻颤，提前半拍给方向。
  if(s.swim==='warn'&&s.stamina>0){
   const tr=Motion.guideTrend(s),u=clamp(s.paceAge/Math.max(.12,s.runWarning));
   if(tr){tx+=tr.side*w*.021*u*u;ty-=h*.007*u+Math.sin(t*23)*1.15*u}
  }
  if(s.counterFlash>0)ty-=h*.051*Math.sin(s.counterFlash*Math.PI)*s.heavy;
  if(s.finished){
   const lift=clamp(s.finishTime/.66);
   ty-=h*.15*lift
  }
  // 提竿命中到遛鱼开头：先接住提竿时的抬竿姿态（按该次点击的力度），约 0.42 秒内平滑落回遛鱼姿态。
  const enter=1-ease(clamp(age/.42,0,1));
  if(enter>0){
   const p0=clamp((s.q&&s.q.kickPower)||0,0,1),base=w*(.65+s.aim*.29+.016*Math.sin(t*1.2));
   tx=lerp(tx,base+(w*.5-base)*(.52+.3*p0),enter);
   ty=lerp(ty,h*(.318-.095*p0)+Math.sin(t*2)*2,enter);
   tension=lerp(tension,.29+.2*p0,enter);
  }
 }
 if(!cast&&!ready&&s.feedAge<.4&&!s.finished){
  const a=s.feedAge/.4,whip=Math.sin(a*Math.PI*2)*(1-a)*s.feedForce;
  tx+=(fx-tx)*whip*.20;
  ty+=whip*h*(fight?.038:.069);
  if(!fight)pose={bx:.50*w,by:h*(.858+.019*whip),cx:w*.5+(tx-.5*w)*.38+w*.085*whip,cy:h*(.60-.026*whip)}
 }
 const waterline=fy,dip=hit.dip||0,bamboo=!rodNow().reel;
 // 真口漂相由 dip 决定浮漂露多少：顿口半沉、送漂上浮、走漂斜沉横移、黑漂 dip=1 整支没入（不画）。
 const depth=hit.depth,tip=bamboo?0:gearNow().float.look.tip||27,z=scale*depth;
 // 触漂幅度随水面距离缩放。
 const liftU=s.phase==='hook'?clamp(age/Math.max(.2,s.limit||.72),0,1):0;
 const tug=s.phase==='hook'?1-ease(clamp((liftU-.52)/.48)):s.phase==='submerged'||s.phase==='bite'?1:
  s.phase==='approach'?Math.min(.55,Math.abs(dip)):0;
 if(bamboo){
  tx+=(fx-tx)*.15*tug;
  ty+=scale*tug*(16+2.8*Math.sin(t*34))
 }else fy+=z*(tip+2)*dip;
 if(s.phase==='hook'){
  // QTE 命中后的双手用力提竿（约 0.72 秒）：
  //   0~.12 沉肩压腕蓄力（竿柄微沉、手腕压紧）→ .12~.37 双臂猛力把竿柄举到胸前、竿梢高挑、竿身大弯绷紧
  //   → .37~.55 在高点绷住发力（带肌肉细颤）→ 后半程用 smoothstep 平滑收敛到 fight 的 enter=1 起始姿态。
  // 末帧的 tx/ty/tension/pose 与 fight 第 0 帧完全一致，且两端导数都为 0，进入遛鱼不跳帧。
  const u=liftU,p0=clamp(s.liftPower??((s.q&&s.q.kickPower)||0),0,1);
  const side=s.bendSide||1,baseTx=w*(.65+s.aim*.29+.016*Math.sin(t*1.2)),baseTy=h*.364+Math.sin(t*2)*2;
  const endTx=baseTx+(w*.5-baseTx)*(.52+.3*p0),endTy=h*(.318-.095*p0)+Math.sin(t*2)*2,endLoad=.29+.2*p0;
  const mk=(byF,tx0,ty0,load)=>{
   const bx=w*(.5+(.858-byF)*.16),by=h*byF,hb=by-42*scale,bend=load*(.34+.66*load);
   return [bx,by,clamp((bx+tx0)*.5-side*w*.34*bend,.07*w,.93*w),(hb+ty0)*.5-h*.171*bend,tx0,ty0,load];
  };
  const keys=[
   [0,mk(.858,baseTx,baseTy,.14)],
   [.12,mk(.878,baseTx+w*.016,baseTy+h*.018,.28)],
   [.37,mk(.700,baseTx-w*.11,h*.192,.74)],
   [.55,mk(.708,baseTx-w*.10,h*.202,.69)],
   [1,mk(.858,endTx,endTy,endLoad)]
  ];
  let i=0;while(i<keys.length-2&&keys[i+1][0]<u)i++;
  const a=keys[i],b=keys[i+1],f=ease((u-a[0])/(b[0]-a[0])),v=a[1].map((x,k)=>lerp(x,b[1][k],f));
  const kick=clamp((s.q&&s.q.kickPower)||0,0,1)*(1-ease(clamp(age/.28)));
  const effort=Math.sin(Math.PI*clamp((u-.2)/.65));
  tx=v[4]+scale*Math.sin(t*53)*2.2*effort;
  ty=v[5]-h*.022*kick+scale*Math.cos(t*47)*2.4*effort;
  tension=v[6]+.08*kick;
  pose={bx:v[0],by:v[1],cx:v[2],cy:v[3]};
 }
 if(s.phase==='bite'){
  // QTE 圆环阶段：保持平时的持竿姿态，不再把竿和浮漂提前抬起来；每次点击只让竿梢轻颤一下。
  const q=s.q||{},kick=clamp(q.kickPower||0,0,1)*(1-ease(clamp((age-(q.kickAt??-9))/.3,0,1)));
  ty-=h*.014*kick;
  tension=.10*kick;
  pose=null;
 }
 const slack=fight?clamp((40-s.tension)/26):0;
 const strain=fight?clamp((s.tension-60)/24):0;
 const tilt=.065*Math.sin(t*2.8)+(fight?s.surge*1.6:0);
 const drag=fight&&s.rushing&&s.stamina>0?7*Math.sin(Math.PI*clamp(s.paceAge/s.runLength)):0;
 // 猛冲下潜：浮漂被拖入水下，dip 超过漂身长度即被水面裁掉（看不见浮标），回游后再浮起。
 const sink=dive*(tip+20);
 // 仅抬起漂身，水面裁剪、波纹与反光始终使用原来的 waterline。
 const raised=s.finished?.10*clamp(s.finishTime/.66)**2:
  s.phase==='hook'?.045*ease(clamp((liftU-.5)/.5)):fight?.045*(1-ease(age/.42)):0;
 const floatY=fy+(drag+sink)*z-raised*h;
 // 浮标露出水面时，主线末端精确落在旋转后的漂尖上；浮标完全没入水下时线止于水面（不画进水里）。
 const floatShown=dive<.98&&dip<.95;
 const endX=bamboo?fx:fx+tip*z*Math.sin(tilt);
 const endY=bamboo?fy:floatShown?floatY-tip*z*Math.cos(tilt):Math.min(waterline,floatY-tip*z*Math.cos(tilt));
 const taut=bamboo?tug:0;
 const bendX=fight?scale*slack*32:-10*(1-taut);
 const bendY=fight?scale*(4+slack*124):9*(1-taut);
 // 水面上的浮标先于竿绘制：与竿身/手重叠时由近景的竿挡住，不再压在竿前面。
 if(bamboo)oval(fx,fy,3.2*z,.8*z,'#effff0cc');
 else if(floatShown)bobber(fx,floatY,waterline,z,t,tilt,tip,model);
 const head=drawPole(w,h,scale,tx,ty,tension,fight?s.bendSide:0,pose,s,1,gearNow(),model);
 if(model){
  model.wet(endX,endY,bendX,bendY,scale,strain,slack);
  head.finish();
  if(fight)rodGuide(s,head.tipX,head.tipY,scale,t);
  return
 }
 c.beginPath();c.moveTo(head.tipX,head.tipY);
 c.quadraticCurveTo((head.tipX+endX)*.5+bendX,(head.tipY+endY)*.5+bendY,endX,endY);
 if(fight){
  c.strokeStyle=strain>=.875?'#722a266b':'#06354259';c.lineWidth=scale*(3.1+strain);c.stroke()
 }
 c.strokeStyle=strain>=.875?'#ff6643':strain>.23?'#ffcb68':slack>.6?'#cbf6ff':demoOn(3)?gearNow().line.color:'#fffde7f2';
 c.lineWidth=(fight?1.7+strain:1.2)*scale;c.stroke();
 if(fight)rodGuide(s,tx,ty,scale,t)
}
function paint(ctx,w,h,ratio,s,t,env){
 c=ctx;ctx.setTransform(ratio,0,0,ratio,0,0);
 const over=s.phase==='landed'||s.phase==='escaped';
 const hit=over?null:waterContact(h,s,t);
 drawLake(c,w,h,t,env,hit,over?null:()=>waterFx(w,h,s,t,hit));
 if(over){
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#082b40ab');g.addColorStop(.5,'#12364432');g.addColorStop(1,'#051f2b99');c.fillStyle=g;c.fillRect(0,0,w,h);
 if(s.phase==='landed')Landing.paint(c,w,h,s,t);
 else rings(w*.5,h*.51,w,h,t,2)
 }else{
  // 船头、围网和钓竿随昼夜变色。
  const n=DayNight.night();
  foredeck(w,h,ratio,n,t);
  cradle(w,h,t,false);
  if(s.swept){
   const k=clamp(s.swept/.65)**2;
   c.save();c.translate(w*hit.x*k,h*hit.y*k);c.scale(1-.94*k,1-.94*k);c.globalAlpha=1-k
  }
  if(n>.02)c=nightCtx(ctx,n);
  let model;
  try{model=Rig3D.begin(w,h,ratio,s,t)}catch(err){Rig3D.fail(err)}
  if(model){
   try{rod(w,h,s,t,hit,model)}
   catch(err){Rig3D.fail(err);rod(w,h,s,t,hit,null)}
  }else rod(w,h,s,t,hit,null);
  c=ctx;
  if(s.swept){c.restore();if(s.swept>.42)splashAt(w*hit.x,h*hit.y,w/396,clamp((s.swept-.42)/.9),.42)}
 }
}
// 切后台后重建船头和网衣。
function reset(){deck=null;deckKey='';Rig3D.invalidate()}
return {paint,reset,storedRod,shopRod};
})();

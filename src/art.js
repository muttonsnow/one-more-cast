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
// 船头和系在右舷的鱼护共用 390 宽的局部坐标，水面仍透过网眼。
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
const pen={x:337,y:-90,rx:78,ry:36};
// 网筒、网口和系绳随船头一起缓存。网眼越深越暗，远端隐入水色。
function keepnet(){
 const {x,y,rx,ry}=pen;
 c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
 const pt=(a,h)=>[(rx-h*.135)*Math.cos(a)+h*.04,(ry-h*.05)*Math.sin(a)+h];
 const hoop=(h,col,w)=>{
  c.beginPath();c.ellipse(h*.04,h,rx-h*.135,ry-.05*h,0,0,Math.PI);
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 };
 c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI,true);
 c.lineTo(-58,112);c.lineTo(67,112);c.fillStyle='#03212b89';c.fill();
 c.save();
 c.beginPath();c.moveTo(-rx,0);c.lineTo(-60,110);c.lineTo(68,110);c.lineTo(rx,0);c.clip();
 for(let j=0;j<10;j++){
  c.globalAlpha=.62-j*.056;
  for(let i=0;i<26;i++){
   const k=Math.PI/26,a=i*k,h=j*11;
   for(const dir of [-1,1]){
    const u=pt(a+(dir<0?k:0),h),v=pt(a+(dir>0?k:0),h+11);
    line('#021e26',1.8,...u,...v);
    line('#589387',.78,u[0],u[1]-.5,v[0],v[1]-.5)
   }
  }
 }
 c.restore();
 for(const h of [29,59,88]){
  c.globalAlpha=.59-h*.005;
  hoop(h,'#001b25',4.5);hoop(h-1,'#629180',2);hoop(h-1.9,'#a6a678',.75)
 }
 c.globalAlpha=1;
 // 水面开口有一层映光，内侧过渡到近乎黑色。
 c.save();c.scale(1,ry/rx);
 const g=c.createRadialGradient(7,15,4,0,0,rx);
 g.addColorStop(0,'#021b25');g.addColorStop(.72,'#05343cec');g.addColorStop(1,'#176064dc');
 oval(0,0,rx,rx,g);c.restore();
 oval(0,3,rx-3,ry-1,null,'#05202dc9',5);
 oval(0,0,rx,ry,null,'#041c26',7.5);
 oval(0,0,rx,ry,null,'#836341',5.8);
 oval(0,-1,rx,ry,null,'#efc379',4.5);
 oval(0,-.35,rx,ry,null,'#20444a',3.8);
 oval(0,-1.1,rx,ry,null,'#56837a',1.7);
 c.beginPath();c.ellipse(0,-2,rx,ry,0,2.4,4.85);c.strokeStyle='#ffe3a1';c.lineWidth=1.3;c.stroke();
 // 局部绳结与单个朱红木浮子。
 for(const a of [-2.63,-1.77,-.98,.99,1.78,2.66,Math.PI]){
  const [u,v]=pt(a,0);
  c.save();c.translate(u,v-.7);c.rotate(Math.atan2(ry*Math.cos(a),-rx*Math.sin(a)));
  for(let i=-3;i<=3;i+=3){
   line('#433c2a',3.8,i-1,-4,i+1,4);
   line('#c49252',2.7,i-1,-4,i+1,4);
   line('#ffe3a4',1.25,i-1,-3.5,i,1.6)
  }
  c.restore()
 }
 c.translate(14,35);c.rotate(-.11);
 poly('#492b24',-13,-3,-10,-6,9,-6,13,-3,13,3,10,6,-10,6,-13,3);
 poly('#ad4126',-12,-3,-9,-5,9,-5,12,-2,12,3,9,5,-10,5,-12,2);
 poly('#ec6937',-11,-3,-9,-5,9,-5,11,-2,9,1,-10,1);
 line('#ffb663',1.7,-8,-3,6,-3);
 c.restore()
}
function tether(){
 c.save();c.lineCap='round';
 const x=pen.x-pen.rx*Math.cos(.48),y=pen.y+pen.ry*Math.sin(.48);
 for(const [paint,dy,width] of [['#12242d',1,5.8],['#b27a43',0,4.5],['#f5ce89',-1,2]]){
  c.beginPath();c.moveTo(230,-55+dy);c.quadraticCurveTo(249,-50+dy,x,y+dy);
  c.strokeStyle=paint;c.lineWidth=width;c.stroke()
 }
 for(let i=1;i<9;i++){
  const f=i/9,u=230+38*f+(x-268)*f*f,v=-55+10*f+(y+45)*f*f;
  line('#714d3599',1,u-1.6,v-1,u+1.5,v+1)
 }
 oval(230,-54,10,4,'#415a61','#ffefd1',1);
 poly('#152934',224,-54,224,-62,236,-62,236,-54);
 line('#90a3a1',2,226,-55,226,-61);
 oval(230,-62,7.8,3.7,'#203b43','#b0c8bc',1.6);
 line('#ebb773',2.5,223,-57,231,-55,238,-58);
 oval(x,y,4,3,'#b78444','#f2d599',1);
 c.restore()
}
function heave(t){
 const w=State.E?.wind||0;
 return 1.18*Math.sin(t*1.72)+w*(3.5*Math.sin(t*2.45)+1.4*Math.sin(t*4.9+.4))
}
function foredeck(w,h,ratio,n,t,s){
 const sx=w/390,sy=Math.min(sx,h/760),night=Math.round(n*8)/8;
 const key=[w,h,ratio,night].join('-');
 c.save();c.translate(0,h);c.scale(sx,sy);
 c.translate(0,heave(t));
 if(!deck||deckKey!==key){
  deckKey=key;
  const cv=deck=document.createElement('canvas');
  cv.width=Math.round(w*ratio);cv.height=Math.ceil(144*sy*ratio);
  cv.addEventListener('contextlost',()=>{if(deck===cv)reset()});
  const prev=c,ctx=cv.getContext('2d');c=night?nightCtx(ctx,night):ctx;
  c.scale(cv.width/390,cv.height/144);c.translate(0,138);
  keepnet();bow();tether();c=prev
 }
 c.drawImage(deck,0,-138,390,144);
 NetSwim.draw(c,pen,State.P.basket,t,n,!page&&(s.phase==='ready'||s.phase==='waiting'));
 if(State.E?.rain&&!State.E.snow){
  for(let j=0;j<13;j++){
   const f=(t*1.42+j*.61)%1;
   c.save();c.globalAlpha=State.E.rain*(1-f)*.7;
   oval(120+j*11,-29-(j*17)%23,1+5*f,.75,'#e0f9ff');c.restore()
  }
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
 if(gear.reel&&!State.S.lesson&&State.P.bait>=4){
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
  // 每款漂从同一漂尖画到漂脚，抛投、入水和真口共用读漂的基准。
  const ink='#12313b',r=F.slim?2:F.round?2.6:3.1;
  line(ink,tw+1.15,0,-tip+2,0,12);
  for(let y=-tip+7;y<-12;y+=6){
   line(F.c2,tw,0,y,0,y+2.8);
   line(F.c1,tw,0,y+3.7,0,y+5.1)
  }
  // 漂尾亮色刻度在小屏仍保留暗色间隔，日光下也能辨认入水深度。
  poly(ink,0,-tip,r,-tip+1.6,r,-tip+5.3,0,-tip+7,-r,-tip+5.3,-r,-tip+1.6);
  poly(F.c1,0,-tip+.6,r-.45,-tip+1.9,r-.45,-tip+5,-r+.45,-tip+5,-r+.45,-tip+1.9);
  poly('#ffffce',-.6,-tip+1.35,-.5,-tip+4.6,-r+.55,-tip+3.9,-r+.55,-tip+2);
  if(F.round){
   // 近圆的橘皮壳与上肩的叶片。
   poly('#713322',-3,-9,3,-9,7,-6,9,-2,8,3,4,7,0,9,-4,7,-8,3,-9,-2,-7,-6);
   poly('#d75d29',-3,-8.4,3,-8.4,6.8,-5.2,8,-1,5,5,0,8,-5,5,-8,-1,-6.8,-5.2);
   poly(F.c1,-2,-8.4,4,-7,5,0,2,6,-4,5,-8,-1,-6.6,-5);
   poly('#ffca47',-7.4,-2,-6,-5.7,-2,-8,1,-8,-3,-1);
   line('#fff8c6',1.35,-5,-4,-3.3,-6);
   line('#8c3922',1.8,-8,.3,8,.3);
   line('#fff6c1',1.6,-8,-1,8,-1);
   poly('#234b35',0,-8,3,-12,7,-12,5,-9);
   poly('#abc158',0,-8,3,-12,7,-12);
  }else if(F.slim){
   // 细身长尾。芦苇梢是细腰木胎，听风漂是上宽下窄的纺锤。
   const reed=tip>36,w=reed?3.35:4.4,y=reed?1:-4;
   poly(ink,-1.3,-14,1.3,-14,w+1,y,3,6,1,11,-1,11,-3,6,-w-1,y);
   poly(F.c1,-.8,-13,.8,-13,w,y,1.8,6,0,10,-w,y);
   poly(reed?'#ad563e':'#21888a',.7,-13,w,y,1.8,6,0,10,.4,y);
   poly('#fff9d5',-.8,-11,-.6,y+2,-w+.4,y);
   poly(F.c2,-w,-1,w,-1,1.7,6,-.4,9,-2.7,4);
   poly('#9f7752',w,-1,1.7,6,0,8,1.4,0);
   line(ink,1.45,-w,-1.6,w,-1.6);
   line('#ffd779',1,-w+.4,-3,w-.4,-3);
  }else if(tip>25){
   // 灯笼漂的浅色灯芯与两侧罩条。
   poly(ink,-3,-12,3,-12,7.3,-7,6,4,2,10,-2,10,-6,4,-7.3,-7);
   poly(F.c2,-2,-11,2,-11,6.4,-6,5,4,0,9,-5,4,-6.4,-6);
   poly(F.c1,-5.6,-6,5.6,-6,4.6,.1,0,4,-4.6,.1);
   poly('#eaffff',-2,-6,1,-6,.9,.6,-1,1.7,-2.6,0);
   poly('#2897ad',3,-6,5.6,-6,4.6,.1,2,2);
   line('#fed486',1.45,-4,-9,4,-9);line('#e7ac64',1.1,-5,4,5,4)
  }else{
   poly(ink,0,-12,7.9,-6,7.5,1,3,6,0,11,-3,6,-7.5,1,-7.9,-6);
   poly(F.c1,0,-11,7,-5.5,6,.3,0,9,-6,.3,-7,-5.5);
   poly('#6eac4c',0,-11,7,-5.5,6,.3,0,9,2,-4);
   poly('#fffbc4',-6,-5,-2,-9,0,-9,-3,-4);
   poly(F.c2,-5.2,-4,-2.7,-6.5,2.7,-6.5,5.2,-4,2.7,-1.5,-2.7,-1.5);
   poly('#f6ff89',0,-7,1.2,-4,0,-1,-1.2,-4);
   line(ink,1.4,-4,3,4,3)
  }
  line('#ffd77c',1.5,-1.5,10,1.5,10);return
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
 line('#f8c05c',1.2,-1.5,-10,1.5,-10);
 line('#ffdc79',1.35,-5.8,-3.6,5.8,-3.6);
 poly('#ffe4a4',-5.7,-1.75,5.7,-1.75,4.7,2.3,1,10,-1,10,-4.7,2.3);
 poly('#fffcda',-2.8,-1.75,1.7,-1.75,.2,10,-1,10);
 poly('#86aaa9',2.5,-1.75,5.7,-1.75,4.7,2.3,1,10);
 poly('#fffced',-5.5,-1.7,-3.8,-1.7,-2.7,2.6,-4.4,1.4);
 poly('#506f72',5.6,-1.75,4.7,2.3,1,10,3,3.2);
 line('#183c45',1.9,-4.8,3.65,4.8,3.65);
 line('#d99d4c',1.1,-3.8,5.1,3.8,5.1);
 line('#efb954',1.25,-1.4,11.2,1.4,11.2);
 c.restore()
}
function bobber(x,y,surface,z,t,tilt,tip){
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
 floatBody(tip,F);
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
function reelFrame(gear,spin,scale=1){
 const style=gear.reel.drag;
 const size=scale*(style===22?1.09:style===18?1.06:style<10?.90:1);
 const off=scale*(style===22?-39:style<10?-33:-36);
 return {size,off,gripX:off+size*(-40+11*Math.sin(spin)),gripY:12+size*(17-14*Math.sin(spin*.5)**2)}
}
// 卷线轮的导线口、摇臂和左手统一使用轮座局部坐标。
function spinner(gear,frame,spin,skin){
 const {size,off,gripX,gripY}=frame;
 const model=models.reel.indexOf(gear.reel),tone=gear.reel.color;
 const heavy=model===3||model===5,fast=model===2||model===4;
 const rim=gear.cup?.color||gear.reel.color,thread=gear.line.color||gear.spool.look.line;
 const cup=gear.cup?.metres>=200?1.11:gear.cup?.metres<parts.spool0.metres ? .90 : 1;
 c.save();c.translate(off,12);c.scale(size,size);c.rotate(-.08);
 poly(ink,32,12,31,26,10,39,-5,35,-14,17,1,13,15,20,19,22);
 poly('#506771',30,15,29,21,15,31,1,25,16,25);
 line('#b9ccc7',1.3,30,15,17,24,12,22);
 poly('#162935',-10,10,13,9,15,29,9,39,-4,38,-14,29);
 poly('#38505e',-11,16,12,21,10,32,4,35,-5,34,-10,29);
 poly('#779196',7,36,12,29,13,19,15,29,9,37);
 if(heavy){
  tube(21,35,15,13,iron);band(35,13,2.4,model===3?copper:steel);
  for(const side of [-1,1]){
   line(tone,2,side*13,19,side*11,32,side*8,35);
   oval(side*11,32,1.65,1.65,ink,tone,.85)
  }
 }else if(model===1){
  for(const side of [-1,1]){
   poly(tone,side*8,27,side*12,24,side*15,14,side*16,25,side*11,32);
   line('#fff6dc',1,side*15,19,side*14,25,side*11,29)
  }
 }else if(fast){
  poly(tone,1,34,11,22,15,20,10,34,-3,38);
  poly(ink,4,34,12,25,9,32)
 }
 c.save();c.scale(cup,1);tube(-18,-15,5,9,iron);tube(-15,-10,10,12,black);
 tube(-10,10,13,13,black);tube(-9,4,11.4,12,['#132836','#6b867e','#a7c6ae','#fff1b9','#cdd29b','#667f75']);
 for(let i=-8;i<=3;i+=2)line(thread,1.25,-11,i,11,i+.9);
 line('#fffce38c',.9,-11,1,10,-7);line('#12394750',1,-11,-6,11,2);
 band(-13,14.6,2.2,copper);band(-10.1,14,1.1,steel);
 band(3,14.8,2.7,copper);line(rim,1.5,-13,-12,13,-12);line(rim,1.8,-13,4,13,4);
 tube(6,13,15,12,skin.seat);
 if(model===0)for(let i=-2;i<3;i++)oval(i*5,9,1.25,1.65,ink);
 else if(fast){
  for(let i=-12;i<11;i+=5){
   poly(ink,i,11,i+2,7,i+5,7,i+3,11);line(tone,1,i+3,11,i+5,7)
  }
 }else{
  for(let i=-10;i<=10;i+=5){
   line(ink,3,i,7,i,11);line(tone,1.5,i-1,7,i-1,10)
  }
  line(tone,1.6,-14,6,14,6)
 }
 band(12.6,12,1.6,steel);c.restore();
 for(const [tint,d] of [[ink,3.8],['#d4e2d5',1.65]]){
  c.beginPath();c.moveTo(-13,14);
  c.bezierCurveTo(-26,4,-27,-20,-3,-21);
  c.bezierCurveTo(15,-21,23,-12,15,5);c.strokeStyle=tint;c.lineWidth=d;c.stroke()
 }
 poly('#13232e',-16,-1,-11,2,-8,15,-12,23,-17,17);
 line('#6d9298',2.3,-16,0,-13,12,-8,19);oval(-16,0,3.3,3.1,'#c07736',ink,1);
 oval(-16,0,1.5,1.5,ink);line('#fff0cd',.75,-17,-1,-15,1);
 oval(14,5,3.3,5.6,iron[2],ink,1);
 oval(14,4,2.4,2.4,ink,tone,1);line(steel[2],.9,13,5,15,3);
 oval(-4,25,10,9,ink,'#98b4b3',1);
 oval(-4,25,7.6,6.9,gear.pad.look.color,gear.reel.color,1.8);
 const x=(gripX-off)/size,y=(gripY-12)/size;
 const xx=x*Math.cos(.08)-y*Math.sin(.08),yy=y*Math.cos(.08)+x*Math.sin(.08);
 if(model===4){
  const q=25+(25-yy)*.52;
  line(ink,6,-4,25,10,24,18,q);line(steel[1],3,-4,25,10,24,18,q);
  oval(18,q,4.5,7,black[1],ink,1.5);line(tone,1.65,16,q-5,16,q+4)
 }
 line(ink,6.9,-5,25,-18,26,xx+7,yy,xx,yy);
 line('#516a74',4.2,-5,25,-18,26,xx+7,yy,xx,yy);
 line('#d4dfd8',1.2,-5,23,-18,24,xx+7,yy-2,xx,yy-2);
 oval(-4,25,4.1,4.1,iron[1],steel[2],1.1);
 oval(-4,25,1.4,1.4,'#d38b42');
 c.restore();
 c.save();c.translate(gripX,gripY);c.scale(size,size);c.rotate(.21+.15*Math.sin(spin));
 if(heavy){
  oval(0,0,8,10,black[2],ink,1.6);
  band(-4,7.5,6,model===3?copper:iron);line(tone,1.7,-7,3,7,3);
  line('#c5dad6',1.2,-4,-7,-6,-5)
 }else if(fast){
  tube(-9,0,5,3.6,black);tube(0,9,3.6,5,black);
  line(tone,1.45,-4,-8,-2.5,0,-4,8);oval(0,0,1.5,4.8,ink);
  band(-10,5,1.4,steel);band(9,5,1.4,steel)
 }else{
  tube(-9,9,5,6,black);band(-10,5.6,1.35,model===1?steel:copper);band(9.5,6.3,1.6,iron);
  if(model===1)for(let y=-7;y<8;y+=4)line(tone,1.1,-5,y,5,y+1)
 }
 c.restore()
}

// 轮脚固定在局部 y=12…38，长短把从轮座的两端伸出。端帽和露出的竿芯共用实物的轮廓。
const wood=['#2b1c18','#64331e','#af642a','#f7bf68','#944628','#552a21'];
const foam=['#091419','#192831','#394751','#52626b','#283740','#141d29'];
const bronze=['#3b3022','#936811','#dab364','#fff1c1','#b78943','#553822'];
function corkMarks(a,b,r){
 for(let y=a+3;y<b-1;y+=3.8){
  const x=Math.sin(y*2.63)*(r-2.4);
  line('#653a2387',1.2,x-1,y,x+1.7,y-.6)
 }
}
function handleSkin(skin,end,fore){
 const {handle:type,seat,wrap,shaft}=skin;
 if(type==='bamboo'){
  tube(-18,end,6.7,9.2,shaft);
  for(const y of [-12,48,106]){
   if(y+6>end)break;
   const r=7+2.4*(y+15)/(end+18);
   band(y,r,3,shaft);line('#dad891',1.2,-r*.8,y,0,y)
  }
  for(let y=4;y<Math.min(42,end);y+=3)line('#633e2f',2,-7,y,7,y-2);
  return
 }
 const heavy=type==='steel'||type==='leather',light=type==='reed'||type==='feather';
 const r=heavy?11.6:light?8.2:type==='pearl'?8.9:9.7;
 const metal=type==='leather'||type==='coil'||type==='willow'?bronze:steel;
 const insert=type==='reed'||type==='shell'?wood:type==='steel'?iron:seat;
 // 分体轮座留出竿芯，短前把收在锁紧环下，深海竿的前把则承托手掌。
 tube(-fore,end,Math.max(4,skin.r),r*.65,shaft);
 tube(-7,36,r-.8,r,insert);
 if(heavy){
  tube(-fore,-fore+5,r-4,r+1,foam);tube(-fore+5,-9,r+1,r,foam);
  for(let y=-fore+9;y<-11;y+=7)line('#0f1c23',1.6,-r+.5,y,r-.5,y-2);
  band(-fore+4,r+1,1.5,metal);
  if(type==='steel')band(-16,r+.5,4.2,copper)
 }else if(type==='feather'||type==='pearl'){
  tube(-fore,-3,skin.r+1.3,r,insert);
  band(-fore,skin.r+1.7,1.5,metal)
 }else if(type==='coil'){
  tube(-fore,-7,7.1,r,black);
  for(let y=-fore+4;y<-7;y+=4.5){
   line('#733f1d',4,-7.8,y+2,7.8,y-2);line('#ffb544',2.6,-7.8,y,7.8,y-4);
   line('#fff4b6',1.7,-4,y-1,1,y-2)
  }
  band(-fore,8,2,seat)
 }else{
  const front=type==='reed'?straw:type==='cork'||type==='shell'?cork:foam;
  tube(-fore,-fore+4,skin.r+1.6,r,front);
  tube(-fore+4,-6,r,r-.4,front);
  if(front!==foam)corkMarks(-fore+4,-6,r-1);
  band(-fore,skin.r+1.6,1.5,insert);
  if(type==='shell')band(-21,r+.2,2,seat)
 }
 band(-8,r+.4,2.4,metal);
 tube(-4,4,r+.1,r-.4,black);
 for(let y=-3;y<4;y+=2.5)line('#8ea3a7',.85,-r+1,y,r-1,y-.75);
 band(4,r,2.5,insert);line(wrap,1.35,-r,7,r,7);
 if(type==='feather'||type==='braid'||type==='pearl'){
  tube(9,26,r-.35,skin.r+.2,black);
  poly(shaft[2],-r+1,10,-1,10,r-1,22,r-1,30,-3,29,-r+1,21);
  line(shaft[3],1,-r+2,12,-1,12,r-2,23);
  tube(26,33,skin.r+.3,r,insert)
 }else if(insert===wood){
  line('#623522',1.25,2,9,-2,18,3,31);line('#edb76b',1,-4,10,-1,20,-3,29)
 }else if(heavy){
  line('#0c1720',3.6,2,10,2,30);line(wrap,1,4,10,4,30)
 }
 band(30,r+.65,3,metal);
 // 柄尾的收腰、分把和护尾随竿型改变。实钓后把保持足够长，托竿手不会抓空。
 const tail=end-6, mid=34+(tail-34)*.54;
 let cap=r+1.3,capMetal=metal;
 if(type==='cork'||type==='willow'||type==='reed'){
  const body=type==='reed'?straw:cork;
  const waist=type==='reed'?r-2:r-.5;
  tube(34,mid,r+.5,waist,body);tube(mid,tail,waist,cap,body);
  corkMarks(34,tail,waist);
  if(type==='reed'){
   band(36,r+.5,2.3,wood);band(tail-6,r+.8,2.2,wood)
  }else if(type==='willow'){
   band(35,r+.4,7,foam);band(mid,r+.1,2.2,shaft);tube(tail-12,tail,cap-1,cap,foam);
   line(wrap,1.6,-r,tail-10,r,tail-10)
  }else band(tail-9,cap-.2,2.2,wood)
 }else if(type==='feather'||type==='pearl'||type==='braid'||type==='wave'){
  const gap=type==='wave'?15:type==='feather'?11:type==='pearl'?20:24;
  const rear=type==='wave'?tail-22:tail-15;
  const rubber=type==='feather'?pearl:type==='pearl'?seat:foam;
  tube(34,34+gap,r+1,r-2,rubber);tube(34+gap,38+gap,r-2,skin.r+.7,rubber);
  band(37+gap,skin.r+1.4,2,seat);
  if(type==='feather'){
   cap=r+2.5;band(36,r+1,3,seat);band(rear-3,skin.r+2,2.4,seat)
  }else if(type==='wave'){
   for(let y=42+gap;y<Math.min(103,rear-6);y+=10){
    line('#1b5161',2,-5,y+4,5,y-2);line('#739aa8',.9,-5,y-2,5,y+4)
   }
  }else if(type==='braid'){
   for(let y=37;y<34+gap;y+=7)line('#557183',1.5,-r+1,y+1,r-1,y-2);
   capMetal=copper
  }else line('#d1f4ff',1,-2,42+gap,-2,rear-2);
  tube(rear,rear+7,skin.r+.7,cap,rubber);
  tube(rear+7,tail,cap,cap-.25,rubber);
  band(rear,skin.r+1.2,1.7,seat);
  if(type==='wave')band(tail-6,cap,2.8,seat)
 }else if(type==='shell'){
  tube(34,tail,r-.4,cap,seat);
  for(let y=36;y<Math.min(tail-2,140);y+=8){
   tube(y,y+4,r+1,r,wood);line('#f2b572',1,-r,y,-2,y)
  }
  capMetal=bronze
 }else if(type==='coil'){
  tube(34,mid,r+.6,r-2,seat);tube(mid,tail,r-2,cap,wood);
  for(let y=38;y<Math.min(mid,86);y+=5)line(wrap,1.8,-r+1,y+2,r-1,y-2);
  band(mid,r,3,bronze)
 }else{
  cap=r+1.8;
  tube(34,tail,r+.15,cap,foam);
  if(type==='leather'){
   for(let y=40;y<Math.min(tail-4,150);y+=10){
    line('#171523',3.8,-r,y+3,r,y-3);line('#82555a',1.1,-r,y+1.4,r,y-4.6)
   }
   band(tail-11,cap,3,bronze)
  }else{
   for(let y=40;y<Math.min(tail-6,150);y+=9)tube(y,y+4,r+1,r,iron);
   band(36,r+1,3.5,copper);band(tail-7,cap,3.5,copper)
  }
 }
 band(tail,cap,2.1,capMetal);
 tube(tail+2,end,cap,cap-2,heavy?iron:foam);
 oval(0,end,cap-1.6,2.3,ink,capMetal[1],1.2);
 if(heavy){
  for(const k of [-1,1]){
   poly(iron[2],k*(cap-2),end-3,k*3,end-1,k*3,end+2,k*(cap-2),end+1)
  }
 }
}
function ferrule(skin,r){
 const kind=skin.handle;
 if(kind==='bamboo'){
  band(-1,r+.58,2.8,skin.shaft);
  line('#eaf2ad',1,-r*.8,-1.4,r*.54,-1.4);return
 }
 if(kind==='coil'){
  tube(-4,4,r+.2,r+.2,skin.seat);
  for(let y=-2;y<=4;y+=3)line(skin.wrap,1.3,-r,y,r,y-1.5)
 }else if(kind==='wave'){
  tube(-5,2,r,r+.5,skin.seat);
  line('#b3eaff',1.4,-r,1,r,-3);line(skin.wrap,1,-r,-2,r,-5)
 }else if(kind==='feather'){
  tube(-4,2,r,r+.5,skin.seat);line('#ffedbf',1,-r,-1,r,-2)
 }else if(kind==='shell'){
  tube(-5,1,r-.4,r+1,skin.seat);band(.8,r+1.2,1.45,copper)
 }else{
  band(-1,r+.44,2.3,skin.seat);
  line(skin.wrap,1,-r,1.7,r,1.7);
  if(kind==='pearl')line('#d7f0ff',1.2,-r,-3,r,-3)
 }
}
// 环心同时用作过线点。小竿采用单脚环，海竿用双脚支撑，重竿的线压在滚轴外缘。
function rodEye(skin,r,g,d,tip){
 const {guide,wrap}=skin,low=guide==='fly',roller=guide==='roller'&&!tip;
 const double=guide==='bridge'||roller||guide==='surf'&&g>4.4;
 const silver=guide==='bridge'?'#e7be71':low?'#c4b89c':'#bccdd0';
 const h=tip?2.1:Math.min(7.3,g*1.05);
 function bind(a,b){
  tube(a,b,r+.51,r+.73,black);line(wrap,1,-r-.5,b-.55,r+.5,b-.55);
  if(b-a>4)line(skin.seat[2],1.35,-r-.3,a+1,r+.45,a+1)
 }
 if(tip)bind(0,4.3);
 else if(double){
  bind(-h-2,-h+2.3);bind(h-2,h+2.2)
 }else bind(h*.1,h+2);
 for(const [tint,size] of [[ink,low?1.75:double?3:2.25],[silver,low?.66:double?1.4:.96]]){
  if(double){
   line(tint,size,-r,-h,-d+g*.48,-g*.4,-d+g*.48,g*.4,-r,h)
  }else if(guide==='sweep'||guide==='surf'){
   line(tint,size,-r,h,-r-2,h*.95,-d+g*.45,-g*.28);
   if(g>4)line(tint,size,-r,h*.18,-d+g*.66,-g*.18)
  }else line(tint,size,-r,h,-r-1.8,h*.49,-d+g*.65,0)
 }
 if(roller){
  oval(-d+g*.41,0,g*.78,g*.76,iron[1],ink,2);
  oval(-d+g*.41,0,g*.61,g*.61,copper[2],steel[1],1.3);
  oval(-d+g*.41,0,g*.26,g*.26,ink);
  line('#d5e1df',1,-d+g*.28,-1,-d+g*.54,1)
 }else{
  const ratio=low?.45:double?.66:.54;
  oval(-d,0,g,g*ratio,'#0f233546',ink,g>4.5?2.7:1.95);
  oval(-d,0,g,g*ratio,null,silver,g>4.5?1.1:.78)
 }
}
// 静置、抛投、遛鱼和缩略图共用的竿身。所有尺寸在竿柄的局部坐标下定义。
function drawPole(w,h,z,tx,ty,load,side,pose,s,hand,gear=gearNow()){
 const fight=s.phase==='fight',tight=clamp(load+.18*Math.abs(s.power||0));
 const bamboo=!gear.reel,skin=poleLooks[bamboo?'bamboo':gear.key];
 const bx=pose?.bx??w*.50,by=(pose?.by??h*.858)-hand*42*z;
 // Bow the middle away from the pull, keeping the grip anchored.
 const bend=load*(.34+.66*load)+(fight&&s.rushing?.14*s.heavy:0);
 const heat=load>=.81?'#ff5434':load>=.66?'#ffc259':'';
 const cx=pose?pose.cx:side?clamp((bx+tx)*.5-side*w*.34*bend,.07*w,.93*w):bx+(tx-bx)*.38;
 // 甩出后逐渐展开，收回时沿原轨迹缩短。只偏移竿梢和曲线中点，水面落点与手腕不变。
 const extension=bamboo?0:h*(skin.span-poleLooks.rod.span)*.00089*(pose?.extended??1);
 const cy=(pose?pose.cy:side?(by+ty)*.5-h*.171*bend:h*.60)-extension*.5;
 ty-=extension;
 const angle=Math.atan2(cx-bx,by-cy);
 const point=k=>{
  let f=1-k,dx=(cx-bx)*f+(tx-cx)*k,dy=(cy-by)*f+(ty-cy)*k;
  let norm=Math.hypot(dx,dy)||1;
  return {x:bx*f*f+2*cx*f*k+tx*k*k,y:by*f*f+2*cy*f*k+ty*k*k,
          nx:-dy/norm,ny:dx/norm,r:z*(skin.r-(skin.r-skin.tip)*Math.pow(k,skin.taper)+(pose?.end!=null?.58:0))}
 };
 let spine=[];
 for(let j=0;j<=24;j++)spine.push(point(j/24));
 function facet(color,l,r,start=0,end=24){
  c.beginPath();
  for(let i=start;i<=end;i++){const p=spine[i];c.lineTo(p.x+p.nx*p.r*l,p.y+p.ny*p.r*l)}
  for(let i=end;i>=start;i--){const p=spine[i];c.lineTo(p.x+p.nx*p.r*r,p.y+p.ny*p.r*r)}
  c.closePath();c.fillStyle=color;c.fill()
 }

 const {shaft,handle,seat}=skin;
 c.save();c.lineJoin='round';c.lineCap='round';
 facet(shaft[0],-1,1);facet(shaft[1],-.82,.95);facet(shaft[2],-.59,.52);
 facet(shaft[3],-.35,-.18);facet(shaft[4],-.18,.52);facet(shaft[5],.52,1);
 // 分色沿弯曲后的竿身走。受力警示最后画，始终能盖住竿梢涂装。
 if(handle==='pearl'){
  facet('#70a2b9',-.8,.73,8);facet('#e7f6ff',-.58,.22,8)
 }else if(handle==='shell'){
  facet('#fddeb1',-.78,.63,15);facet('#fff3da',-.56,-.18,15)
 }else if(handle==='feather'){
  facet('#dd4b30',-.92,.78,16);facet('#ffd78d',-.63,-.3,16)
 }else if(handle==='coil'){
  facet(seat[2],-.8,.65,10,15);facet(seat[3],-.58,-.23,10,15)
 }
 if(s===State.S&&State.E?.rain&&!State.E.snow){
  c.save();c.globalAlpha=.44*State.E.rain;
  facet('#c1edf4',-.54,-.32);
  for(let j=0;j<3;j++){
   const f=(State.E.played*.28+j*.357)%1,p=point(.84-.58*f);
   c.globalAlpha=State.E.rain*Math.sin(f*Math.PI);
   oval(p.x-.2*p.r,p.y,1.1*z,2.2*z,'#d6faff')
  }
  c.restore()
 }
 const dist=Math.max(1,Math.hypot(tx-bx,ty-by)/z);
 function at(p,paint){
  c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.ny,p.nx));c.scale(z,z);
  paint(skin,p.r/z);c.restore()
 }
 const fore=Math.min(skin.fore,Math.max(9,(skin.eyes[0]||1)*dist-10));
 const reach=bamboo?0:ease(s.crankGrip||0),spin=bamboo?0:(s.crankAngle||0);
 const frame=bamboo?null:reelFrame(gear,spin,skin.guide==='fly'?.81:handle==='shell'?.88:1);
 let tipX=tx,tipY=ty;
 if(bamboo){
  for(const p of [.115,.29,.46,.61,.745,.862,.954])at(point(p),ferrule);
  c.save();c.translate(tx,ty);c.rotate(Math.atan2(spine[24].ny,spine[24].nx));c.scale(z,z);
  for(let y=1;y<10;y+=2)line('#d65629',1.7,-2,y,2,y-.6);
  oval(0,0,1.55,1.5,'#ffe3a8','#713921',.8);c.restore()
 }else{
  const rings=skin.eyes;
  for(const u of skin.joints)at(point(u),ferrule);
  if(handle==='steel'){
   // 肋纹沿着弯曲的竿身变窄，留出导环的绑脚。
   const n=Math.min(24,Math.round(dist/8));
   for(let j=1;j<n*.79;j++){
    const u=j/n;
    if(u*dist<fore+4||rings.some(v=>Math.abs(u-v)*dist<9))continue;
    at(point(u),(_,r)=>{
     line('#152534',3.2,-r,1,0,-1.7,r,1.2);
     line('#a7bdc1',1.3,-r,.3,0,-2.4,r,.6)
    })
   }
  }
  if(handle==='willow'){
   // 轻口竿的高可视实心梢。涂色贴合弧线，受力提示仍然绘在最上层。
   for(let j=17;j<24;j++){
    const a=spine[j],b=spine[j+1];
    line(j===19||j===22?'#f66b2a':j>19?'#fff2a8':'#e3fc75',a.r*1.65,a.x,a.y,b.x,b.y)
   }
  }
  const lift=skin.guide==='surf'?2.22:skin.guide==='sweep'?2.04:skin.guide==='fly'?1.44:1.69;
  const guides=rings.map((u,j)=>{
   const p=point(u),r=p.r/z,tipRing=skin.guide==='fly'?1.65:2.1;
   const g=tipRing+(skin.ring-tipRing)*(1-j/(rings.length-1))**1.53,d=r+g*lift;
   return {p,r,g,x:p.x-p.nx*d*z,y:p.y-p.ny*d*z,d,tip:u===1}
  });
  const ax=frame.off-16*frame.size,ay=12+1.3*frame.size;
  c.beginPath();c.moveTo(bx+z*(ax*Math.cos(angle)-ay*Math.sin(angle)),by+z*(ay*Math.cos(angle)+ax*Math.sin(angle)));
  for(const a of guides)c.lineTo(a.x,a.y);
  c.strokeStyle='#092d3d59';c.lineWidth=2*z;c.stroke();
  c.strokeStyle=gear.line.color||'#eaf9e2cb';c.lineWidth=.91*z;c.stroke();
  for(const {p,r,g,d,x,y,tip} of guides){
   tipX=x;tipY=y;
   c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.ny,p.nx));c.scale(z,z);
   rodEye(skin,r,g,d,tip);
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
 handleSkin(skin,pose?.end??Math.max(125,Math.min(310,(h-by+16)/(z*Math.max(.32,Math.cos(angle))))),fore);
 hands(true);
 if(frame)spinner(gear,frame,spin,skin);
 if(reach>.25)hands(true,true);
 c.restore();
 return {bx,by,angle,z,tipX,tipY}
}
// 从竿尖到扣环的出线、摘钩后的悬垂和抛投飞线连续过渡。
function airRig(r,p,gear,scale=r.z){
 const {bx,by,angle,z,tipX,tipY}=r;
 const bamboo=!gear.reel,fl=gear.float.look,tip=fl.tip||27;
 const hook=gear.hook.look,clip=p.clip,free=1-clip;
 const co=Math.cos(angle),si=Math.sin(angle);
 const skin=poleLooks[bamboo?'bamboo':gear.key];
 const eye=skin.fore>34?15:skin.r+3.6;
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
 const tie=tip*body*clamp((y-tipY)/(30*z));
 const endX=bamboo?qx:x+Math.sin(rot)*tie,endY=bamboo?qy:y-Math.cos(rot)*tie;
 c.save();c.lineJoin=c.lineCap='round';
 if(clip>0){
  c.save();c.translate(bx,by);c.rotate(angle);c.scale(z,z);c.globalAlpha*=clip;
  line('#122a32',3.3,3,-40,eye,-40);
  oval(eye,-40,2.45,3.55,null,'#d1a15c',1.45);c.restore()
 }
 c.beginPath();c.moveTo(tipX,tipY);
 const bend=(bamboo?6:14)*clip*z;
 const drift=scale*38*(State.E?.windX||0)*(State.S.sail||1);
 c.quadraticCurveTo((tipX+endX)*.5+co*bend-p.fly*31*z+(drift-10)*(1-drop),(tipY+endY)*.5+si*bend+6*free*drop*z-p.fly*76*z+9*(1-drop),endX,endY);
 c.strokeStyle=gear.line?.color||'#e7f7e6dc';c.lineWidth=lerp(1.2*scale,.94*z,drop);c.stroke();
 if(!bamboo){
  if(length>10*body||clip>.1)line('#deeee4e6',.93*z,x-10*body*Math.sin(rot),y+10*body*Math.cos(rot),qx,qy);
  c.save();c.translate(x,y);c.rotate(rot);c.scale(body,body);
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
 c.save();c.translate(0,h);c.scale(sx,sy);c.translate(0,heave(t));
 if(!front){
  oval(114,-44,18,5,'#09212a77');oval(112,-47,16,5,iron[1],steel[3],1.1);
  line(ink,12,112,-46,112,-61,116,-63);
  line('#95b6b7',5,110,-46,110,-60,112,-64);
  line('#d2dccd',1.4,108,-47,108,-60,113,-66);
  oval(117,-62,13,7,ink,'#849da1',1.8)
 }else{
  c.translate(122,-51);c.rotate(-.355);c.scale(.89,.89);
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
  const {span,butt}=poleLooks[key],z=shop?.221:.346;
  const width=span*(shop?.23:.45),base=((shop?72:150)-width)/2+butt*z,len=width-butt*z;
  if(shop){c.translate(32+(base-36)*.724,32-(base-36)*.69);c.rotate(.81)}
  else if(vertical){c.translate(34,150-base)}
  else{c.translate(base,16);c.rotate(-.078);c.transform(0,-1,-1,0,0,0)}
  const p={bx:0,by:0,cx:0,cy:-len*.5,end:butt,clip:1,fx:0,fy:0,tilt:0,zoom:.84*z,fly:0};
  const r=drawPole(0,0,z,0,-len,0,0,p,{},0,gear);
  airRig(r,p,gear)
 }finally{c=prev}
}
// 用实际竿身、导环和基础渔轮绘制横向展品，不放大背包小图。
function displayRod(canvas,key){
 const prev=c,gear={...handGear({}),key,line:models.line[0],reel:key==='bamboo'?null:models.reel[0]};
 try{
  c=canvas.getContext('2d');c.save();
  const {span,butt}=poleLooks[key],z=.83,length=span-butt*z;
  c.scale(3,3);c.translate(160,61);c.rotate(-.305);c.translate(butt*z-span/2,0);c.transform(0,-1,-1,0,0,0);
  drawPole(0,0,z,0,-length,0,0,{bx:0,by:0,cx:0,cy:-length*.5,end:butt},{},0,gear);
 }finally{c.restore();c=prev}
}
// 陈列时沿用游戏中的轮座、摇臂、线杯和金属件。颜色和尺寸按轮型变化。
function displayReel(canvas,index){
 const prev=c,reel=models.reel[index],color=reel.color;
 const gear={...handGear({}),reel,line:models.line[0]};
 const frame=reelFrame(gear,.6);
 try{
  c=canvas.getContext('2d');c.save();c.scale(3,3);
  c.translate(67,11);
  if(frame.size>1)c.scale(.92,.92);
  c.rotate(-.18);c.transform(0,-1,-1,0,0,0);
  poly(ink,4,-21,4,41,0,45,-5,40,-4,12,-19,26,-22,17,-5,0,-5,-17);
  poly(color,2,-19,2,40,-2,40,-2,-15);
  line('#ffedc3',1.4,2,-13,2,32);
  c.save();c.translate(frame.off,12);c.scale(frame.size,frame.size);
  oval(-5,22,19,21,'#12212a',color,1.7);
  for(let k=0;k<7;k++){
   const a=k*.56+.4;
   oval(-5+15*Math.cos(a),22+17*Math.sin(a),1.6,1.5,color)
  }
  c.restore();
  spinner(gear,frame,.6,{seat:[ink,'#344653',color,'#ffeeb9',color,'#1b3441']})
 }finally{c.restore();c=prev}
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
 const z=lerp(.89,1.09,stage)*sx;
 const bob=heave(t)*sy;
 const rot=lerp(-.355,-.445+.013*Math.cos(t*1.18),stage);
 const length=(lerp(skin.rest,skin.length+63,stage)-20)*Math.min(sx,sy+.04*sx)+20*sx;
 const bx=lerp(122,217,stage)*sx;
 const root=h+ bob-lerp(51,78,stage)*sy-24*sy*Math.sin(stage*Math.PI);
 const tx=bx+Math.sin(rot)*length,ty=root-Math.cos(rot)*length;
 const tilt=.034*Math.sin(t*1.76);
 return {bx,by:root+hand*42*z,cx:(bx+tx)*.5,cy:(root+ty)*.5,tx,ty,z,hand,left:0,
  clip:1-ease((stage-.08)/.85),tilt,zoom:.88*z,fly:0,drop:1,extended:0,
  fx:tx-(5+53*Math.sin(tilt))*z,fy:ty+53*z}
}
function mixPose(p,q,u){
 for(const key of Object.keys(p))p[key]=lerp(p[key],q[key],u);
 return p
}
function rodSway(scale,key,wind,t){
 return scale*wind*(poleLooks[key].length/165)**2*(5+1.4*Math.sin(t*5))
}
function castingPose(w,h,s,t,k,gear,row=Motion.waterRow(s)){
 const wind=(State.E.windX||0)*(s.sail||1);
 const depth=Motion.floatScale(row);
 const pose=Motion.castPose(w,h,s,t,k,wind,rodSway(w/396,gear.key||'bamboo',wind,t),depth);
 pose.extended=ease((k-.48)/.46);
 return pose;
}
// 手还在提竿时就带动竿梢，手腕不在托架和后摆之间停顿。
function dryPose(w,h,t,s,gear,k,stow){
 const p=pickUp(w,h,t,gear,ease((k-.035)/.34),ease(k/.19));
 if(k>.115)mixPose(p,castingPose(w,h,s,t,k,gear),ease((k-.115)/.24));
 if(stow<1||s.stow?.start<.42&&k<.35){
  const wait=castingPose(w,h,s,t,1,gear,s.stow.depth);
  wait.fx=w*(.46+s.stow.target*.28+(s.stow.drift||0));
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
// 在水面上只读落点纵深，飞行时从竿边尺寸平滑过渡到同一值。
function floatDepth(s){
 return Motion.floatScale(Motion.waterRow(s))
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
// 湖面涟漪与水花：在湖面层绘制（前景水草/小船/鱼护在它们之上），全部走同一套湖面透视——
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
function rod(w,h,s,t,hit){
 let fight=s.phase==='fight',ready=s.phase==='ready',cast=s.phase==='casting',age=s.age,scale=w/396;
 let tension=s.tension/100,k=cast?clamp(age/s.limit):0;
 const dive=fight?clamp(s.dive||0):0;
 let fx=w*hit.x,fy=h*hit.y;
 let tx=w*(.65+s.aim*.29+.016*Math.sin(t*1.2)),ty=h*.364+Math.sin(t*2)*2;
 const stow=s.stow?clamp(((cast?s.stow.start:0)+age)/.42):1;
 let pose=null;
 if(ready||cast){
  const gear=s.lesson?.gear||gearNow();
  pose=dryPose(w,h,t,s,gear,k,stow);
  if(k<.35)stillWater(w,h,t,stow*(1-ease(k/.35)));
  const r=drawPole(w,h,pose.z,pose.tx,pose.ty,0,0,pose,s,pose.hand,gear);
  airRig(r,pose,gear,scale);
  if(pose.clip>.92){c.save();c.globalAlpha*=ease((pose.clip-.92)/.08)*(1-ease((pose.hand-.54)/.41));cradle(w,h,t,true);c.restore()}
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
 const wind=(State.E.windX||0)*(s.sail||1),free=fight?slack*.5:1-tug;
 const tilt=.065*Math.sin(t*2.8)+(fight?s.surge*1.6:0)+.18*wind*free;
 tx+=rodSway(scale,equippedKey(),wind*free,t);
 const drag=fight&&s.rushing&&s.stamina>0?7*Math.sin(Math.PI*clamp(s.paceAge/s.runLength)):0;
 // 猛冲下潜：浮漂被拖入水下，dip 超过漂身长度即被水面裁掉（看不见浮标），回游后再浮起。
 const sink=dive*(tip+20);
 // 仅抬起漂身，水面裁剪、波纹与反光始终使用原来的 waterline。
 const raised=s.finished?.10*clamp(s.finishTime/.66)**2:
  s.phase==='hook'?.045*ease(clamp((liftU-.5)/.5)):fight?.045*(1-ease(age/.42)):0;
 const floatY=fy+(drag+sink)*z-raised*h;
 const floatShown=dive<.98&&dip<.95;
 const taut=bamboo?tug:0;
 const bendX=(fight?scale*slack*32:-10*(1-taut))+scale*wind*free*38;
 const bendY=fight?scale*(4+slack*124):9*(1-taut);
 // 水面上的浮标先于竿绘制：与竿身/手重叠时由近景的竿挡住，不再压在竿前面。
 if(bamboo)oval(fx,fy,3.2*z,.8*z,'#effff0cc');
 else if(floatShown)bobber(fx,floatY,waterline,z,t,tilt,tip);
 const head=drawPole(w,h,scale,tx,ty,tension,fight?s.bendSide:0,pose,s,1);
 // 从低处出线时接漂身水线，抬竿后过渡到漂尖，避免主线盖住漂尾。
 const tie=tip*z*clamp((floatY-head.tipY)/(30*scale));
 const endX=fx+tie*Math.sin(tilt);
 const endY=bamboo?fy:Math.min(waterline,floatY-tie*Math.cos(tilt));
 c.beginPath();c.moveTo(head.tipX,head.tipY);
 c.quadraticCurveTo((head.tipX+endX)*.5+bendX,(head.tipY+endY)*.5+bendY,endX,endY);
 if(fight){
  c.strokeStyle=strain>=.875?'#722a266b':'#06354259';c.lineWidth=scale*(3.1+strain);c.stroke()
 }
 c.strokeStyle=strain>=.875?'#ff6643':strain>.23?'#ffcb68':slack>.6?'#cbf6ff':demoOn(3)?gearNow().line.color:'#fffde7f2';
 c.lineWidth=(fight?1.7+strain:1.2)*scale;c.stroke();
 if(fight)rodGuide(s,head.tipX,head.tipY,scale,t)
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
  // 船头、鱼护和钓竿随昼夜变色。
  const n=DayNight.night(),shade=Math.min(1,n+(env.storm||0)*.24+(env.cloud||0)*.095);
  foredeck(w,h,ratio,shade,t,s);
  cradle(w,h,t,false);
  if(s.swept){
   const k=clamp(s.swept/.65)**2;
   c.save();c.translate(w*hit.x*k,h*hit.y*k);c.scale(1-.94*k,1-.94*k);c.globalAlpha=1-k
  }
  if(shade>.02){const prev=c;c=nightCtx(ctx,shade);rod(w,h,s,t,hit);c=prev}
  else rod(w,h,s,t,hit);
  if(s.swept){c.restore();if(s.swept>.42)splashAt(w*hit.x,h*hit.y,w/396,clamp((s.swept-.42)/.9),.42)}
 }
}
// 切后台后重建船头和网衣。
function reset(){deck=null;deckKey=''}
return {paint,reset,storedRod,shopRod,displayRod,displayReel};
})();

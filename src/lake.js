/* Static banks and reeds frame a separate moving water surface. */
;(()=>{
"use strict"
const W=480, TAU=Math.PI*2, {cos,sin,abs,pow}=Math;
let cached
const clampN=(v,a,b)=>v<a?a:v>b?b:v
// 夜晚色调：N=0 原样返回；N>0 时把场景里每种颜色压暗、降饱和并向蓝偏移，
// 让夜空/山/水/树/岸整体变成夜色，而不是最后罩一层蒙版。暖色灯光（窗、灯）用 lit() 保留发光。
function parseHex(s){
 if(typeof s!=='string'||s[0]!=='#')return null
 let h=s.slice(1)
 if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]
 if(h.length===4)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]
 if(h.length!==6&&h.length!==8)return null
 const v=parseInt(h.slice(0,6),16)
 return [v>>16&255,v>>8&255,v&255,h.length===8?parseInt(h.slice(6,8),16)/255:1]
}
// 原画夜景：与程序化场景的 nc() 同一套压暗＋冷蓝月光底亮，作用在完全不透明的图片区域上。
function tintCtx(ctx,x,y,w,h,N){
 if(N<=.001)return
 const k=1-.40*N
 ctx.save()
 ctx.globalCompositeOperation='multiply'
 ctx.fillStyle='rgb('+Math.round(255*k*(1-.05*N))+','+Math.round(255*k*(1-.01*N))+','+Math.round(255*k*(1+.08*N))+')'
 ctx.fillRect(x,y,w,h)
 ctx.globalCompositeOperation='lighter'
 ctx.fillStyle='rgb('+Math.round(14*N)+','+Math.round(19*N)+','+Math.round(30*N)+')'
 ctx.fillRect(x,y,w,h)
 ctx.restore()
}
function hexA(s,a){
 const p=parseHex(s)||[255,196,106,1]
 return 'rgba('+p[0]+','+p[1]+','+p[2]+','+Math.max(0,Math.min(1,a)).toFixed(3)+')'
}
// 单色夜色换算：与 nc()/tintCtx 同一套公式，给航图缩略图的渐变用。
function nightCol(s,N){
 if(N<=.001)return s
 const p=parseHex(s);if(!p)return s
 const k=1-.40*N
 return 'rgb('+Math.min(255,Math.round(p[0]*k*(1-.05*N)+14*N))+','+Math.min(255,Math.round(p[1]*k*(1-.01*N)+19*N))+','+Math.min(255,Math.round(p[2]*k*(1+.08*N)+30*N))+')'
}
function makeScene(H,pixel,env,token,N,card){
  N=clampN(N||0,0,1)
  const nc=s=>{
    if(N<=.001)return s
    const p=parseHex(s);if(!p)return s
    // 月光下的夜色：不再压成死黑，而是保留约六成明度并叠一层冷银蓝月光底亮，
    // 让山、雪、树、岸和水面在夜里依然清晰透亮，同时偏冷蓝有夜晚氛围。
    const k=1-.40*N
    const r=Math.min(255,Math.round(p[0]*k*(1-.05*N)+14*N)),g=Math.min(255,Math.round(p[1]*k*(1-.01*N)+19*N)),b=Math.min(255,Math.round(p[2]*k*(1+.08*N)+30*N))
    return 'rgba('+r+','+g+','+b+','+p[3]+')'
  }
  // 夜晚发光的暖色（窗灯、灯笼）：保留原色并略提亮，不参与压暗
  const lit=s=>{
    if(N<=.001)return s
    const p=parseHex(s);if(!p)return s
    return 'rgba('+Math.min(255,Math.round(p[0]*1.03))+','+Math.min(255,Math.round(p[1]*1.0))+','+Math.round(p[2]*.92)+','+p[3]+')'
  }
  let state=(env.seed|0)^((env.kind+4)*16127)
  function rand(){state=state+0x6d2b79f5|0;let x=Math.imul(state^(state>>>15),state|1);x^=x+Math.imul(x^(x>>>7),61|x);return ((x^(x>>>14))>>>0)/4294967296}
  const range=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
  const sheet=(height)=>{const im=document.createElement('canvas');im.width=Math.ceil(pixel*W); im.height=Math.ceil(pixel*height);return im}
  const zone=waters[env.region],region=env.region,sea=region>=6,custom=!!zone&&region!==0;
  const winter=region===11||(!custom||region===1||region===9)&&env.season==='冬',fall=env.season==='秋',spring=env.season==='春'
  const Z=Math.round(H*.318), sy=Z/322
  // 有原画的钓点：上半部分直接用原画图片层，程序化绘制只作为图片未就绪/缺失时的兜底。
  const mi=region+1,meta=MapArt.META[mi],artImg=MapArt.get(mi),wImg=MapArt.getWater(mi),artMode=!!(artImg&&wImg)
  // 原画上层要画到 cut 行（旧日湖的岸坡伸到水线以下），section 至少要这么高。
  const artK=artMode?W/meta.w:0, artH=artMode?Z+(meta.cut-meta.line)*artK:0
  const section=sheet(artMode?Math.max(Z+Math.ceil(H*.09),artH+1):Z+Math.ceil(H*.09)),a=section.getContext('2d')
  a.scale(pixel,pixel)
  let c=a
  function shape(color,...p){
    c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=nc(color);c.fill()
  }
  function rect(col,x,y,w,h){c.fillStyle=nc(col);c.fillRect(x,y,w,h)}
  function grad(y,b,...cols){const g=c.createLinearGradient(0,y,0,b);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),nc(v)));return g}
  function disk(x,y,r,col){c.fillStyle=nc(col);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
  // 夜间元素（月亮、星星）直接上色，不参与压暗。
  function raw(col,x,y,r){a.fillStyle=col;a.beginPath();a.arc(x,y,r,0,TAU);a.fill()}
  // 夜间灯光（窗、灯笼）：保留暖色发光。
  function lrect(col,x,y,w,h){c.fillStyle=lit(col);c.fillRect(x,y,w,h)}
  function ldisk(x,y,r,col){c.fillStyle=lit(col);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
  const crowns=[]
  const night=N>=.5
  let flip=false,warm=false,jade=false,sunX=0,sunY=0,cutH=0
  if(artMode){
   // 原画按远岸水线对齐到 Z：上下统一按 k=W/w 缩放保持原画比例；水线以上放进上层，
   // 顶部若不够高就把天空那一段（0..SKY 行）纵向拉满，水线以下整段留给水面贴图。
   // 两层在 line 行处用同一行原画像素相接（各多盖半像素），拼接处没有接缝也没有渐隐带。
   const k=artK,top=Z-meta.line*k,SKY=180
   cutH=artH
   if(top>0){
    const skyH=top+SKY*k
    a.drawImage(artImg,0,0,meta.w,SKY,0,0,W,skyH+.5)
    a.drawImage(artImg,0,SKY,meta.w,meta.cut-SKY,0,skyH,W,(meta.cut-SKY)*k+.5)
   }else a.drawImage(artImg,0,0,meta.w,meta.cut,0,top,W,meta.cut*k)
   tintCtx(a,0,0,W,cutH,N)
   const sr=meta.sun[1]
   sunX=meta.sun[0]*k
   sunY=top>0&&sr<SKY?sr*(top+SKY*k)/SKY:Z+(sr-meta.line)*k
  }else{
  flip=rand()<.5; warm=env.seed%4===1; jade=env.seed%3===1
  const lowSun=region===3&&N<.5;
  sunX=lowSun?301:range(97,169);sunY=(lowSun?221:range(91,112))*sy
  a.save();a.scale(1,sy)
  if(night){
    // 月光夜空：明亮的蓝调渐变（深蓝天顶到银蓝地平线），不用死黑，也不直接用白天的艳蓝天
    const skyG=a.createLinearGradient(0,-35,0,317)
    skyG.addColorStop(0,'#12264b');skyG.addColorStop(.42,'#1e3d6e');skyG.addColorStop(.76,'#355d8d');skyG.addColorStop(1,'#527da6')
    rect(skyG,0,0,W,328)
    // 月亮周围的整片大气柔光：椭圆径向渐变＋圆形边界填充，外沿在画布边缘之前就降到 0 透明度，
    // 不会在天顶或地平线处裁出硬边/方框，光是自然散开的。
    const my=sunY/sy,rx=210,ry=Math.max(36,Math.min(my-6,314-my))
    a.save();a.translate(sunX,my);a.scale(rx/ry,1)
    const gl=a.createRadialGradient(0,0,8,0,0,ry)
    gl.addColorStop(0,'rgba(198,224,255,.34)');gl.addColorStop(.26,'rgba(158,198,248,.18)');gl.addColorStop(.58,'rgba(128,176,236,.06)');gl.addColorStop(1,'rgba(110,155,230,0)')
    a.fillStyle=gl;a.beginPath();a.arc(0,0,ry,0,TAU);a.fill()
    a.restore()
    // 晨昏：地平线附近留一条暖色余晖，夜色越深越淡
    const tw=sin(Math.PI*N)
    if(tw>.03){
      const hg=a.createLinearGradient(0,180,0,326)
      hg.addColorStop(0,'rgba(255,120,60,0)');hg.addColorStop(.68,'rgba(255,128,72,'+(.34*tw).toFixed(3)+')');hg.addColorStop(1,'rgba(255,162,98,'+(.48*tw).toFixed(3)+')')
      rect(hg,0,0,W,328)
    }
  }else{
    rect(custom?grad(-35,320,zone.sky,zone.horizon):warm?grad(-35,300,'#568ec5','#a9cde8','#ffddb9','#ffb678'):grad(-35,317,'#398ec9','#82cee7','#c5e9eb','#fff4c4'),0,0,W,328)
    let glow=a.createRadialGradient(sunX,sunY/sy,0,sunX,sunY/sy,147)
    glow.addColorStop(0,nc('#fffcdb'));glow.addColorStop(.37,nc('#fff8c572'));glow.addColorStop(1,nc('#ffedb900'))
    rect(glow,0,0,W,324)
  }
  a.restore()
  if(night){
    // 月亮（明亮月面＋柔和环形山）与贴身自然光晕：径向渐变向外淡到 0，替代原先硬边灰圆
    const halo=a.createRadialGradient(sunX,sunY,11,sunX,sunY,60)
    halo.addColorStop(0,'rgba(236,245,255,.56)');halo.addColorStop(.32,'rgba(210,230,255,.27)');halo.addColorStop(.65,'rgba(184,214,255,.08)');halo.addColorStop(1,'rgba(170,205,255,0)')
    a.fillStyle=halo;a.beginPath();a.arc(sunX,sunY,60,0,TAU);a.fill()
    raw('#fbf8e8',sunX,sunY,16.5)
    raw('#e4e0c7',sunX-5,sunY-3.4,3.6);raw('#e7e3cc',sunX+5.2,sunY+4.6,2.5);raw('#ebe7d3',sunX+3,sunY-7,1.8);raw('#e8e4ce',sunX-2.4,sunY+6.8,1.4)
    const skyBot=sunY>0?Math.min(326,sunY*3.4):230
    for(let i=0;i<78;i++){
      const x=range(2,W-2),y=range(3,Math.min(Z*.9,skyBot)),r=range(.4,1.35)
      a.save();a.globalAlpha=range(.35,.95);raw(pick(['#f6f9ff','#e9f1ff','#fff6d8','#dfe8ff']),x,y,r);a.restore()
    }
  }else{
    if(!lowSun){disk(sunX,sunY,22,'#fffef12b');disk(sunX,sunY,17,'#ffffed')}
  }
  a.save();a.scale(1,sy)
  function cloud(x,y,s){
    a.save();a.translate(x,y);a.scale(s,s)
    shape('#fffef2d8',-75,6,-60,1,-37,-1,-32,-11,-24,-16,-14,-16,-8,-26,5,-31,22,-29,41,-7,57,-6,63,-2,97,3,50,6)
    shape('#c6e5edb5',-54,6,-23,2,-16,-8,7,-9,21,-22,37,-8,37,-3,69,4,0,8)
    shape('#fffff0bf',-91,10,-30,8,11,11,-25,12)
    a.restore()
  }
  cloud(12,115,.94);cloud(211,137,.47);cloud(443,108,1.19);cloud(498,127,.89)
  for(let i=0;i<18;i++){let x=range(-50,W),y=range(131,192),w=range(10,100);shape('#fffce681',x,y,x+w*.72,y-range(.5,3),x+w,y+1)}
  function ridge(base,amp,n,col){
    let p=[-2,326,-2,base]
    for(let i=0;i<=n;i++)p.push(i*W/n,base-amp*(rand()*.5+.45*abs(sin(2.9*i/n+.7))))
    shape(col,...p,W+2,base,W+2,326)
  }
  if(custom){
    // 远景、奇观及倒影在换地图时一次性烘焙。
    const dark=zone.deep,mid=zone.water,foam='#edf5de',gold='#ffe091';
    function isle(x,y,r,h){
      shape(dark,x-r,y,x-r*.7,y-h*.55,x-r*.27,y-h,x+r*.15,y-h*.93,x+r*.64,y-h*.43,x+r,y);
      shape(mid,x-r*.68,y-h*.53,x-r*.27,y-h,x+r*.15,y-h*.93,x+r*.06,y-h*.8,x-r*.16,y-h*.73);
      shape('#ffffff26',x-r*.22,y-h*.78,x+r*.05,y-h*.8,x+r*.46,y-h*.33)
    }
    function palm(x,y,h){
      const b=x+h*.23,u=y-h;
      crowns.push([b,u*sy,h*.43,nc('#216052'),true]);
      shape('#443d37',x-4,y,x+3,y,b-1,u,b-5,u+4);
      for(const k of [-1,1])for(let i=0;i<3;i++){
        const end=b+k*(.27+i*.11)*h;
        shape(i===1?'#347560':'#19544d',b-4,u+2,(end+b)*.5,u+h*(-.25+i*.13),end,u+h*(-.13+i*.16),end-k*6,u+h*(-.15+i*.13),b,u+6)
      }
    }
    function tower(x,y,h){
      const t=y-h;
      shape(foam,x-13,y,x+13,y,x+7,t,x-7,t);
      shape('#aa4632',x-10,t+h*.44,x+10,t+h*.44,x+8,t+h*.23,x-8,t+h*.23);
      shape('#0b38544a',x,y,x+13,y,x+7,t,x+1,t);
      rect(dark,x-11,t-3,22,5);rect('#b94837',x-8,t-17,16,14);rect(gold,x-5,t-15,10,11);
      shape(dark,x-12,t-17,x,t-28,x+12,t-17);
      shape('#fff4b04d',x-5,t-13,x-165,t+18,x-165,t-34)
    }
    function eye(x,y,r){
      shape(gold,x-r,y,x-r*.43,y-r*.46,x+r*.32,y-r*.5,x+r,y,x+r*.34,y+r*.44,x-r*.3,y+r*.4);
      disk(x,y,r*.43,dark);disk(x-2,y-2,1.6,foam)
    }
    if(!sea){ridge(285,107,13,zone.sky);ridge(316,69,19,mid)}
    else{rect('#ffedc238',0,302,W,22);rect(foam,0,319,W,3)}
    switch(region){
     case 1:
      for(let i=0;i<80;i++){
       const x=i*6,h=range(12,46)+35*Math.cos(x/96)**2;
       shape('#2a455d',x-10,322,x+2,318-h,x+11,322)
      }
      isle(363,323,100,42);tower(358,290,90);eye(358,190,12);break;
     case 2:
      for(let x of [17,91,169,355,435]){
       let h=range(95,172);shape(dark,x-52,324,x-29,325-h,x-9,292-h,x+17,302-h,x+47,324);
       shape(mid,x-29,325-h,x-9,292-h,x+5,297-h,x-12,334-h,x-26,303);
       for(let i=0;i<7;i++)disk(x+range(-16,16),304-h,range(8,16),'#276055')
      }
      shape('#633a35',202,309,298,309,277,321,218,321);
      shape('#c95237',235,304,235,220,278,247,287,302);rect(dark,232,216,3,95);
      for(let i=0;i<3;i++)rect('#f6b957',236,252+i*17,34+i*6,2);break;
     case 3:
      if(!night){disk(301,221,62,'#ffe19c');for(let i=0;i<4;i++)rect('#eab07180',240,234+i*8,120,2)}isle(75,323,240,63);
      for(const x of [51,132,382]){
       const t=x===132?174:228;
       shape('#432e34',x-11,316,x,t,x+4,t,x+9,316);
       for(let i=-3;i<=3;i++){
        const b=x+i*21;shape('#432e34',x-3,t+63,b,t+3,b+4,t,x+4,t+54);
        disk(b,t+Math.abs(i)*5,range(17,28),'#3c4841')
       }
      }break;
     case 4:
      for(let i=0;i<41;i++)disk(i*13,307,range(30,60),dark);
      for(let i=0;i<9;i++)palm(i*62,310,range(49,140));
      for(let i=0;i<13;i++){
       let x=i*42;shape('#16383d',x-42,0,x+36,0,x+4,range(40,120));
       if(i%2===0){rect(dark,x,0,2,162);disk(x,163,6,gold)}
      }
      eye(237,297,23);break;
     case 5:
      for(let x of [39,182,413]){
       const y=range(130,206);
       shape('#924337',x-67,y,x+62,y-7,x+44,y+30,x-13,y+81);
       shape('#d47847',x-67,y,x-15,y+9,x-13,y+81);
       shape('#e0b969',x-67,y,x-31,y-9,x+62,y-7,x-16,y+9)
      }
      isle(338,324,163,59);break;
     case 6:
      for(let x of [68,383,470]){isle(x,323,92,43);palm(x,291,range(57,109));palm(x+27,300,56)}
      for(let i=0;i<8;i++){let x=130+i*29,y=range(280,308);shape('#ce595c',x,324,x-3,y,x+2,y+11,x+9,y-6,x+6,324);shape('#ff8473',x,321,x-11,y+8,x-4,y+12,x+10,317,x+14,y+5,x+18,y+12,x+13,323)}
      break;
     case 7:
      shape('#353664',29,322,155,263,231,165,284,168,385,287,474,323);
      shape('#54518f',29,322,155,263,231,165,201,242,209,264,124,312);
      shape('#ff7651',231,165,285,168,317,207,277,183,259,215,252,175,175,256);
      for(let i=0;i<8;i++)disk(253+i*8,154-i*10,10+2*i,'#695678c5');
      isle(42,324,123,38);palm(48,295,106);break;
     case 8:
      isle(395,323,131,65);tower(363,280,78);
      for(let i=0;i<11;i++){const x=i*24,y=range(248,298);
       rect(i%2?foam:'#e49a67',x,y,25,324-y);shape('#903947',x-4,y,x+12,y-16,x+27,y);
       for(let j=0;j<2;j++)rect(dark,x+5+j*10,y+8,5,10)}
      break;
     case 9:
      shape('#7c91b0',12,322,126,257,214,159,237,158,306,238,463,322);
      shape('#52759a',12,322,126,257,214,159,178,236,196,220,121,322);
      shape('#b4c2c7',234,180,288,220,374,290,290,247);
      shape('#657d9b',185,322,207,233,219,196,209,291,248,258,225,322);
      shape(foam,146,235,214,159,237,158,290,220,239,193,240,215,209,188);
      isle(37,323,95,49);isle(410,323,112,36);
      for(let x of [307,385])rect('#aa402b',x,218,10,106);
      rect('#ae3826',291,236,119,7);rect('#c34729',279,213,142,9);
      shape('#392937',271,201,339,207,429,201,418,214,282,214);break;
     case 10:
      for(let x of [35,129,337,421]){
       let y=x===337?200:range(162,247);
       shape(dark,x-49,324,x-40,y,x+17,y-14,x+33,y+9,x+49,324);
       shape('#9c8b73',x-40,y,x+17,y-14,x+13,y+5,x-24,y+22,x-41,292);
       shape('#765643',x-20,y+22,x+13,y+5,x+30,324,x+6,308)
      }
      tower(338,200,54);break;
     case 11:
      for(let i=0;i<9;i++){
       let x=i*67,h=range(44,151);
       shape('#9cd6ec',x-80,324,x-18,333-h,x+32,318-h,x+63,324);
       shape('#568fc5',x-18,333-h,x+32,318-h,x+63,324,x+8,324);
       shape('#f3ffff',x-18,333-h,x+32,318-h,x+35,339-h,x+3,352-h,x-42,385-h)
      }
      for(let i=0;i<34;i++){const x=100+i*8,y=110+28*sin(i/6);shape('#72ffcf55',x,y,x+9,y+5,x+19,y-85)}
      break
    }
    // 近岸碎礁、苔岩与细浪，会和地标一起倒映到水里。
    for(const x0 of [0,W]){
      const sign=x0===0?1:-1;
      for(let j=0;j<14;j++){
        const x=x0+sign*(j*6+range(-5,5)),y=322-j*.13,r=range(4,22)*(1-j/19);
        shape(dark,x-r,y,x-r*.56,y-r*.83,x+r*.29,y-r,x+r,y);
        shape(region===11?foam:sea?'#779493':'#90ae65',x-r*.66,y-r*.67,x-r*.56,y-r*.83,x+r*.29,y-r,x+r*.58,y-r*.6,x,y-r*.78)
      }
    }
    rect(dark,0,321,W,4)
    for(let i=0;i<13;i++){const x=range(0,W);rect('#fffdcf96',x,range(317,322),range(4,41),1)}
  }else{
  ridge(237,77,26,'#a0c9db')
  // Snow and rock faces meet at the summit and along a broken ridge.
  function peak(x,y,s,tone,ice){
    a.save();a.translate(x,y);a.scale(s*range(.82,1.47),s)
    const [d,mid,lite,ink]=tone
    shape(mid,-169,142,-93,77,-77,66,-69,54,-52,49,-36,34,-27,32,-12,12,-7,10,0,0,10,6,22,27,37,31,53,56,67,61,79,71,94,75,136,117,190,181,-186,181)
    shape(lite,-148,136,-70,55,-52,49,-37,35,-27,32,-12,12,-7,10,0,0,-23,50,-59,98,-60,78)
    shape(d,0,0,9,7,22,27,36,31,53,56,67,61,79,71,93,75,148,137,116,152,45,109,8,55,-20,82,-8,38)
    shape(ink,-8,37,0,0,3,30,19,51,13,59,44,112,-1,76,-24,102)
    shape(mid,11,12,23,28,35,31,48,53,74,90,34,58,29,59)
    shape(lite,-29,42,-81,121,-56,73,-68,74)
    shape(d,-34,58,-57,126,-69,143,-65,111,-55,99)
    shape(ink,50,63,69,80,84,107,61,93)
    shape(mid,0,36,-22,109,-4,74,-14,113,3,81,20,101,6,65)
    shape(lite,-5,45,-37,93,-34,80)
    if(ice){
      shape('#f9faeb',-80,69,-69,54,-52,49,-37,34,-27,32,-12,12,-7,10,0,0,9,6,22,27,37,31,53,56,45,50,29,40,41,64,12,35,9,42,1,23,-10,57,-8,36,-24,57,-15,33,-40,62,-32,43,-51,56,-54,55)
      shape('#b3d7ed',0,0,10,6,22,27,37,31,53,56,31,40,42,64,12,35,9,42,1,23,-10,57,-6,24,-1,15)
      shape('#e4f3f0',5,7,23,28,37,31,46,46,26,34,30,42,13,24)
      shape('#e5f0ed',-30,56,-52,84,-48,73)
    }
    a.restore()
  }
  const far=['#78a9c7','#94bfd6','#c5dce3','#77abc9'],near=['#5387ab','#6ba0bd','#9bbed2','#447899']
  peak(235,range(145,170),1.03,far,true)
  peak(439,range(108,154),1.04,far,true)
  peak(79,range(140,160),1.2,['#749ebf','#82b4cd','#a8cdd5','#689ec3'],winter)
  peak(range(263,364),range(90,121),1.4,near,true)
  peak(-12,141,1.13,near,true)
  rect(warm?grad(95,290,'#ffe9bb00','#fedac987','#fff5c6'):grad(168,290,'#d9eef000','#d9eff3ce','#fff6de'),0,92,W,232)
  for(let k=0;k<3;k++){
    let b=239+k*30,ang=range(0,6),n=19
    let p=[-3,324]
    const sh=['#7aa9b9','#568d9c','#467e84'][k]
    let ys=[]
    for(let i=0;i<=n;i++){
      const y=b+sin(ang+i*.47)*12+cos(ang+i*.97)*3 - Math.pow(abs(2*i/n-1),1.3)*range(43,54)+range(-5,4)
      p.push(i*W/n,y);ys.push(y)
    }
    shape(grad(b-36,b+52,sh,k===2?'#8cb5ab':'#b6d7cf'),...p,W+2,324)
    for(let i=0;i<n;i++){
      let x=i*W/n,y=ys[i]
      shape(i%3?'#3157850b':'#def0ce17',x,y,x+W/n,ys[i+1],x+range(-60,40),b+38)
      if(k>0)for(let j=0;j<13;j++){
        let v=j/13,xx=x+W/n*v,yy=y+(ys[i+1]-y)*v,h=range(1,4)*k
        shape(sh,xx-1.6,yy+1.5,xx,yy-h,xx+1.6,yy+1.5)
      }
    }
  }
  }
  a.restore()
  }
  // 航图只需远景和一小段倒影。不要创建游戏水面或改写当前钓点的缓存。
  if(card){
    const w=card.width,h=card.height,line=Math.round(h*.62),cut=Math.round(Z*pixel);
    const pen=card.getContext('2d');
    pen.save();
    if(flip){pen.translate(w,0);pen.scale(-1,1)}
    pen.drawImage(section,0,cut-line,w,line,0,0,w,line);
    // 原画里的太阳已剥离：航图缩略图也按昼夜在原位补画太阳/月亮圆盘。
    if(artMode){
      const sx=meta.sun[0]*artK*pixel,cy=(Z+(meta.sun[1]-meta.line)*artK)*pixel-(cut-line),sr=meta.sun[2]*artK*pixel,mn=clamp((N-.42)/.3,0,1)
      if(cy>-sr&&cy<line+sr){
        const g=pen.createRadialGradient(sx,cy,0,sx,cy,sr*1.15)
        g.addColorStop(0,mn>.5?'rgba(244,248,255,.95)':'rgba(255,251,233,.96)')
        g.addColorStop(.8,mn>.5?'rgba(232,240,255,.9)':'rgba(255,247,222,.9)')
        g.addColorStop(1,mn>.5?'rgba(220,232,252,0)':'rgba(255,240,200,0)')
        pen.fillStyle=g;pen.beginPath();pen.arc(sx,cy,sr*1.15,0,TAU);pen.fill()
      }
    }
    const tint=pen.createLinearGradient(0,line,0,h);
    tint.addColorStop(0,artMode?nightCol(meta.water[1],N):custom?zone.horizon:'#9adee1');
    tint.addColorStop(1,artMode?nightCol(meta.water[3],N):custom?zone.deep:'#175968');
    pen.fillStyle=tint;pen.fillRect(0,line,w,h-line);
    pen.save();pen.translate(0,line);pen.scale(1,-1);
    for(let d=0;d<h-line;d+=2){
      const off=(1+d*.06)*sin(d*2);
      pen.globalAlpha=.64*(1-d/(h-line));
      pen.drawImage(section,0,cut-d*1.36-3,w,3,off-4,-d-2,w+8,2)
    }
    pen.restore();
    pen.fillStyle='#fff7d888';
    for(let i=0;i<21;i++)pen.fillRect(range(0,w),line+range(1,h*.17),range(2,w*.08),1);
    pen.restore();
    section.width=section.height=1;
    return
  }
  // One opaque sheet on the software path. On GPU, keep a separate low-res
  // reflection map so the sky, shoreline and plants remain sharp and fixed.
  // img only carries the foreground overlay (sky, banks, pads, reeds) so water
  // effects can be painted between the water sheet and the shore.
  const img=sheet(H), pond=WaterSurface.available()?document.createElement('canvas'):null
  const base=pond?null:document.createElement('canvas')
  const m=img.getContext('2d',{alpha:true})
  let water
  if(pond){
    pond.width=W;pond.height=Math.ceil(H-Z)
    water=pond.getContext('2d',{alpha:false})
    water.translate(0,-Z)
    pond.addEventListener('contextlost',()=>{if(cached&&cached.pond===pond)cached=null})
  }else{
    base.width=Math.ceil(pixel*W);base.height=Math.ceil(pixel*(H-Z))
    water=base.getContext('2d',{alpha:false})
    water.scale(pixel,pixel);water.translate(0,-Z)
    base.addEventListener('contextlost',()=>{if(cached&&cached.base===base)cached=null})
  }
  // 手机浏览器回收后台画布的显存时缓存会变空白：收到 contextlost 就丢掉缓存，下一帧重建。
  img.addEventListener('contextlost',()=>{if(cached&&cached.img===img)cached=null})
  m.scale(pixel,pixel)
  // Draw each bank at its own waterline. Bake fine breaks into the reflection
  // with the original seeded steps so vegetation stays put across versions.
  function merge(y,factor,opaque){
    const bottom=Math.min(section.height,Math.ceil(y*pixel))
    m.drawImage(section,0,0,section.width,bottom,0,0,W,y)
    water.save()
    water.translate(0,y);water.scale(1,-1)
    for(let d=0;d<factor*y;){
      let v=d/(factor*y),h=range(.6,1.6)+v*range(1.5,4)
      let dx=(.5+v*5)*range(-1,1)
      let srch=Math.min(h/factor,y-d/factor)
      water.globalAlpha=opaque*pow(1-v,1.24)
      water.drawImage(section,0,Math.max(0,(y-d/factor-srch)*pixel),section.width,srch*pixel,dx-2,-d-h,W+4,h+.45)
      d+=h
    }
    water.restore()
    a.clearRect(0,0,W,section.height/pixel)
  }
  c=water
  if(artMode){
   // 水面贴图直接取自原画水线以下（line 行到画底）：保留原画的倒影、水色与阳光光路，
   // 由 WaterSurface 的波浪、菲涅尔与高光着色器逐帧做实时扭曲和反光；纵向铺满 Z..H。
   const wc=meta.water
   const wg=water.createLinearGradient(0,Z,0,H)
   wc.forEach((v,i)=>wg.addColorStop(i/(wc.length-1),v))
   water.fillStyle=wg;water.fillRect(0,Z,W,H-Z)
   water.drawImage(wImg,0,0,wImg.naturalWidth,wImg.naturalHeight,0,Z,W,H-Z+1)
   tintCtx(water,0,Z,W,H-Z,N)
  }else{
  rect(custom?grad(Z,Z+H*.59,zone.horizon,zone.water,zone.deep):jade?grad(Z,Z+H*.6,'#afdccc','#65c8b9','#29a7a0','#168a84','#096767','#124953','#123543'):grad(Z,Z+H*.6,'#b1dbdc','#59b7ca','#299db5','#097896','#095e76','#0c4359','#102e45'),0,0,W,H)
  merge(Z,.68,.8)
  }
  if(N>.05){
    // 月光洒在水面上的大片银色漫射光：扁椭圆径向渐变从月亮下方水面散开，两条渲染路径共用
    const mg=water.createRadialGradient(0,0,6,0,0,175)
    mg.addColorStop(0,'rgba(214,234,255,'+(.24*N).toFixed(3)+')');mg.addColorStop(.32,'rgba(176,212,250,'+(.13*N).toFixed(3)+')');mg.addColorStop(.68,'rgba(150,196,240,'+(.05*N).toFixed(3)+')');mg.addColorStop(1,'rgba(140,186,235,0)')
    water.save();water.translate(sunX,Z+26);water.scale(.55,1)
    water.fillStyle=mg;water.fillRect(-180,-70,360,H*.95)
    water.restore()
  }
  if(!artMode)for(let i=0;i<380;i++){
    let v=rand(),x=range(-130,480),y=Z+v*(H-Z),w=range(22,230),h=range(3,34)*(v+.1)
    shape(pick(['#c4fff00c','#cef9f506','#0067980b','#06366108','#ffffe80b']),x,y,x+w,y+h*.1,x+w*range(.1,1.1),y+h)
  }
  c=a
  function pine(x,y,h,depth,snow){
    const w=h*range(.14,.205)
    const tones=[['#437d7d','#598f80','#709e85'],['#225f63','#367974','#609979'],['#134f55','#22655c','#468256']][depth]
    rect(tones[0],x-.016*h,y-h*.72,.032*h,h*.72)
    for(let i=0;i<3;i++){
      let l=w*(1-.21*i),t=y-h*(.11+i*.225),u=y-h*(.61+i*.195)
      shape(tones[0],x-l,t,x,u,x+l,t-h*.03,x+.27*l,t-.04*h,x+l*.44,t+h*.04,x-.47*l,t+.077*h,x-.29*l,t-.01*h)
      shape(tones[1],x-l,t,x,u,x+l*.03,t-.04*h,x-.5*l,t+.035*h,x-.28*l,t-.038*h)
      shape(tones[2],x-.5*l,t-.18*h,x,u,x-.03*l,t-.16*h)
      if(snow) {
        shape('#eff7f2',x-.76*l,t-h*.12,x,u,x+.6*l,t-.175*h,x+.15*l,t-.201*h,x-.21*l,t-.131*h,x-.25*l,t-.183*h)
        shape('#aacfd6',x,u,x+.65*l,t-.16*h,x+.13*l,t-.19*h,x-.06*l,t-.16*h)
      }
    }
  }
  function tree(x,y,h){
    const [shade,lt,top]=winter?['#9e5739','#cf7342','#f5bd60']:spring?['#cc7582','#f1a29a','#ffe4cb']:fall?['#ba532c','#eb9131','#ffcf54']:['#437847','#8cae3e','#c4d668']
    let w=h*.41
    shape('#65492f',x-1,y,x-2,y-h*.75,x+2,y)
    shape(shade,x-w,y-h*.48,x-.8*w,y-h*.87,x,y-h,x+w,y-h*.75,x+.8*w,y-h*.4,x-.3*w,y-h*.26)
    shape(lt,x-w,y-h*.48,x-.8*w,y-h*.87,x,y-h,x+w,y-h*.75,x+.45*w,y-h*.55,x,y-h*.68,x-.48*w,y-h*.43)
    shape(top,x-.8*w,y-h*.86,x,y-h,x+w,y-h*.75,x-.28*w,y-h*.74)
    if(winter)shape('#cde2de',x-.85*w,y-h*.82,x,y-h,x+.72*w,y-h*.81,x-.12*w,y-h*.83)
  }
  function cabin(x,y,s){
    a.save();a.translate(x,y);a.scale(s,s)
    rect('#684636',-22,-20,44,19)
    rect('#c9834d',-19,-18,31,17)
    rect('#ebc592',-18,-18,29,7)
    rect('#573833',-5,-14,9,13)
    for(let j of [-16,6,14]){
      rect('#714431',j-1,-15,6.6,6.6)
      lrect('#ffe5a1',j,-14,5,5)
      rect('#945230',j+2,-14,.9,5)
    }
    shape('#563d37',-30,-19,-16,-31,16,-31,30,-19,23,-15,-23,-15)
    shape('#a74731',-31,-19,-21,-23,-16,-31,12,-31,18,-22,23,-18,-23,-17)
    shape('#e67743',-29,-19,-20,-23,-16,-31,11,-31,-5,-28,-11,-22)
    shape('#703732',10,-31,17,-32,21,-24,31,-19,21,-17)
    shape(winter?'#fbf8e7':'#f29b59',-31,-20,-21,-24,-17,-32,17,-32,22,-24,30,-20,17,-23,12,-28,-15,-27,-20,-22)
    rect('#513f37',-19,-34,39,2)
    for(let j of [-20,11,20])rect('#563837',j,-16,2,16)
    for(let j of [-21,22]){rect('#442f27',j,-16,1,3);ldisk(j,-11,2.35,'#f74819');lrect('#ffd977',j-1,-9,2,1)}
    rect('#674532',-25,-3,50,3)
    if(N>.05){
      // 夜里窗灯在屋身周围晕开一圈暖光
      const g=a.createRadialGradient(0,-11,0,0,-11,36)
      g.addColorStop(0,'rgba(255,208,120,'+(.32*N).toFixed(3)+')');g.addColorStop(1,'rgba(255,208,120,0)')
      a.fillStyle=g;a.fillRect(-42,-50,84,70)
    }
    a.restore()
  }
  function land(side,span,high,dep,house){
    const y=Z+high
    a.save();if(side){a.translate(W,0);a.scale(-1,1)}
    const slope=x=>y-(5+Math.max(0,span-x)*.17+3*cos(x*.04))*(dep===2?1:.83)
    let base=[-1,y,-1,slope(0)]
    for(let x=0;x<span-10;x+=9)base.push(x,slope(x)-rand()*4)
    shape(dep===2?'#365e4c':'#5b8067',...base,span,y-1,span,y)
    for(let j=0;j<2;j++){
      for(let x=-12;x<span-19;x+=range(3,9)){
        let h=(1-x/span)*range(20,67)+range(5,19)
        if(dep===1)h*=.72
        pine(x,slope(x)+j*4,h,Math.max(0,dep-1+j),winter&&rand()>.54)
      }
    }
    for(let i=0;i<(dep===2?10:6);i++){
      let x=range(0,span-20)
      const h=range(10,29),y=slope(x)+5
      tree(x,y,h)
      if(!winter)crowns.push([side?W-x:x,y-h*.82,h*.33,nc(spring?'#ffe4cb':fall?'#ffcf54':'#c4d668'),false])
    }
    shape(winter?'#87aab1':'#8ea256',-1,y-14,span*.43,y-9,span*.62,y-12,span-9,y-5,span,y,-1,y)
    shape(winter?'#e0f2ec':'#bdd759',-1,y-14,span*.43,y-9,span*.62,y-12,span-9,y-5,span*.48,y-6,-1,y-6)
    if(house){
      let x=span*.67
      cabin(x,y-7,1)
      pine(x-30,y-4,36,2,winter)
      for(let j=0;j<4;j++)rect('#554133',span-26+j*12,y-7,1.9,7)
      rect('#755441',span-28,y-4,44,2.7)
      rect('#e5b26d',span-28,y-4,44,1.1)
    }
    for(let x=-8;x<span-3;){
      let w=range(4,15),h=range(1,9)
      shape('#34585d',x,y,x+2,y-h*.7,x+w*.5,y-h,x+w,y,x+w*.7,y)
      shape(winter?'#cbe2e1':'#929d83',x+1,y-h*.25,x+2,y-h*.7,x+w*.5,y-h,x+w*.68,y-h*.46)
      x+=w*.76
    }
    a.restore();merge(y,dep===2?.91:.72,.81)
    c=water;let x=side?W-span-18:0
    rect('#d3ffea9a',x,y,span+24,.86)
    for(let i=0;i<46;i++)rect(pick(['#c5ede948','#e1ffed52','#01383e43']),x+rand()*span,y+rand()**2*25,range(3,24),range(.3,1.4))
    c=a
  }
  const spanL=artMode?meta.spans[0]:range(82,221),spanR=artMode?meta.spans[1]:range(127,212)
  if(!custom&&!artMode){
  land(true,spanL,H*.019,1,false)
  land(false,spanR,H*.044,2,true)
  }
  c=water
  if(!artMode)for(let i=0;i<390;i++){
    let x=range(-40,W),v=rand()**1.7,y=Z+v*(H-Z),w=range(3,22)*(1+v*2),h=range(.28,1.05)+v*.6
    shape(pick(['#deffff2d','#d9fffb32','#abdedd33','#145e7425','#1c6c8420']),x,y,x+w,y+h*.2,x+w*.4,y+h)
  }
  // Lily pads hug the banks, leaving a clear window for the float.
  function leaf(x,y,s,flower){
    m.save();m.translate(x,y);m.scale(s,s)
    shape('#155751b5',-17,2,-6,-4,16,0,12,5,-5,6)
    shape('#438644',-17,0,-10,-5,5,-5,16,-2,17,1,11,4,1,0,5,5,-8,4)
    shape('#87b44c',-17,0,-10,-5,5,-5,15,-2,0,0,-8,4)
    shape('#c2d363',-17,0,-10,-5,5,-5,-5,-3)
    if(flower){
      shape('#f9778c',-11,-6,-3,-4,1,-15,5,-6,12,-7,5,0,-4,0)
      shape('#ffded1',-9,-11,-2,-7,1,-14,2,-5,10,-10,6,-3,0,-1,-5,-3)
      shape('#fdadbc',-7,-4,0,-8,5,-3,1,0)
      shape('#fff7be',-4,-3,0,-5,5,-3,0,-2)
    }
    m.restore()
  }
  if(warm){
    const g=water.createRadialGradient(sunX,Z+60,0,sunX,Z+60,122)
    g.addColorStop(0,nc('#ffe7a877'));g.addColorStop(1,nc('#ffe3ab00'))
    rect(g,0,Z,W,H*.3)
  }
  c=m
  // 船在开阔水面。岸边的芦苇和礁石不随船移动。
  if(!artMode&&!sea&&!winter)for(let i=0;i<6;i++)leaf(range(0,44),H*(.56+i*.02),.38+i*.085,i===4)
  // 原画上层：天空、远山、岸景（以及旧日湖伸到水线以下的近岸小屋/雪岸）盖在实时水面之上。
  // 切分处与水面贴图来自同一行原画像素，不做渐隐——渐隐会透出底下的渐变水色，在远处拉出亮带/黑边。
  if(artMode)m.drawImage(section,0,0,section.width,Math.min(section.height,Math.ceil(cutH*pixel)),0,0,W,cutH)
  section.width=section.height=1
  let spark=[],waves=[]
  for(let i=0;i<70;i++){
    const y=rand()**1.35,x=sunX+(rand()-.5)*(44+140*y)
    spark.push([x,Z+H*(.055+y*.27),range(.28,2.3),rand()*TAU])
  }
  for(let i=0;i<87;i++)waves.push([rand()*W,Z+rand()**1.3*(H-Z),range(4,26),rand()*TAU])
  const stars=[]
  if(artMode)for(let i=0;i<44;i++)stars.push([range(4,W-4),range(4,Z*.8),range(.45,1.25),rand()])
  const skyFX=SkyPaint.prepare(W,H,Z,rand)
  const tint=m.createLinearGradient(0,0,0,H)
  tint.addColorStop(0,'#4a627dda');tint.addColorStop(.31,'#adc2cf63');tint.addColorStop(.63,'#1933525e')
  return {img,base,pond,H,W,tint,spark,waves,flip,Z,sunX,sunY,sunR:artMode?meta.sun[2]*artK:0,token,skyFX,crowns,winter,spanL,spanR,night:N,art:artMode,meta:artMode?meta:null,cutH,stars,lights:artMode?meta.lights:[]}
}
// 原画上层（天空、远山、岸景）盖在实时水面上。大风时按高度分层轻微横摆，让岸边的树梢、
// 柳条和灯笼随风摇动：越靠水线（树根与岸）摆幅越大，天空不动，避免整张图像贴纸一样平移。
function overlayArt(c,m,t,e){
 const wind=e.wind||0
 if(wind>.15&&m.Z>60){
  const amp=clamp((wind-.15)*1.6,0,1)*3.2,sx=e.windX||0,bands=14,pr=m.img.width/m.W,h=m.Z/bands
  for(let i=0;i<bands;i++){
   const v=(i+.5)/bands,y0=i*h,y1=(i+1)*h
   const dx=sx*amp*v*v*(Math.sin(t*1.9+v*3.4)+.35*Math.sin(t*4.1+v*7.3))
   c.drawImage(m.img,0,y0*pr,m.W*pr,(y1-y0)*pr,dx-3,y0,m.W+6,y1-y0+.6)
  }
  const yb=Math.ceil(m.Z)
  c.drawImage(m.img,0,yb*pr,m.W*pr,(m.H-yb)*pr,0,yb,m.W,m.H-yb)
 }else c.drawImage(m.img,0,0,m.W,m.H)
}
// 原画里的太阳圆盘已从资源中剥离：这里按昼夜在原位实时重画天体——白天/晨昏是暖白太阳，
// 入夜换成冷白月亮（圆盘＋光晕＋淡淡环形山），厚云时变淡；夜里再叠加星星与灯笼/窗灯等暖光。
function drawLights(c,m,t,e){
 const N=m.night,W=m.W,Z=m.Z,x=m.sunX,y=m.sunY,R=m.sunR||16
 const cloud=clamp(e.cloud||0,0,1)
 const sunA=clamp(1-(N-.12)/.38,0,1)*(1-cloud*.5),moonA=clamp((N-.42)/.3,0,1)*(1-cloud*.42)
 c.save()
 if(sunA>.01){
  const g=c.createRadialGradient(x,y,0,x,y,R*3.4)
  g.addColorStop(0,'rgba(255,246,214,'+(.5*sunA).toFixed(3)+')')
  g.addColorStop(.3,'rgba(255,238,196,'+(.22*sunA).toFixed(3)+')')
  g.addColorStop(1,'rgba(255,232,180,0)')
  c.fillStyle=g;c.beginPath();c.arc(x,y,R*3.4,0,TAU);c.fill()
  const d=c.createRadialGradient(x,y,0,x,y,R*1.12)
  d.addColorStop(0,'rgba(255,251,233,'+sunA.toFixed(3)+')')
  d.addColorStop(.78,'rgba(255,247,222,'+sunA.toFixed(3)+')')
  d.addColorStop(.92,'rgba(255,243,210,'+(.5*sunA).toFixed(3)+')')
  d.addColorStop(1,'rgba(255,240,200,0)')
  c.fillStyle=d;c.beginPath();c.arc(x,y,R*1.12,0,TAU);c.fill()
 }
 if(moonA>.01){
  c.globalCompositeOperation='lighter'
  const halo=c.createRadialGradient(x,y,1,x,y,R*2.3)
  halo.addColorStop(0,'rgba(222,236,255,'+(.42*moonA).toFixed(3)+')')
  halo.addColorStop(.34,'rgba(190,214,255,'+(.17*moonA).toFixed(3)+')')
  halo.addColorStop(1,'rgba(170,200,255,0)')
  c.fillStyle=halo;c.beginPath();c.arc(x,y,R*2.3,0,TAU);c.fill()
  c.globalCompositeOperation='source-over'
  const d=c.createRadialGradient(x,y,0,x,y,R*1.08)
  d.addColorStop(0,'rgba(244,248,255,'+moonA.toFixed(3)+')')
  d.addColorStop(.8,'rgba(232,240,255,'+moonA.toFixed(3)+')')
  d.addColorStop(.93,'rgba(220,232,252,'+(.5*moonA).toFixed(3)+')')
  d.addColorStop(1,'rgba(214,228,250,0)')
  c.fillStyle=d;c.beginPath();c.arc(x,y,R*1.08,0,TAU);c.fill()
  c.globalAlpha=moonA*.3;c.fillStyle='#b9c8e2'
  c.beginPath();c.arc(x-R*.3,y-R*.18,R*.24,0,TAU);c.fill()
  c.beginPath();c.arc(x+R*.28,y+R*.24,R*.17,0,TAU);c.fill()
  c.beginPath();c.arc(x+R*.12,y-R*.4,R*.11,0,TAU);c.fill()
  c.globalAlpha=1
 }
 if(N<=.02){c.restore();return}
 const lit=clamp((N-.12)/.5,0,1),calm=1-clamp((e.rain||0)*.55,0,.45)
 c.globalCompositeOperation='lighter'
 c.fillStyle='#eef5ff'
 for(const s of m.stars){
  const tw=.4+.6*Math.abs(Math.sin(t*(.6+s[3]*.9)+s[3]*19))
  c.globalAlpha=(N-.22)*tw*calm
  if(c.globalAlpha<=0)continue
  c.fillRect(s[0],s[1],s[2],s[2]*1.15)
 }
 c.globalAlpha=1
 for(let i=0;i<m.lights.length;i++){
  const L=m.lights[i],k=W/m.meta.w,x=L[0]*k,y=Z+(L[1]-m.meta.line)*k,r=L[2],col=L[3]||'#ffc46a'
  const fl=.82+.18*Math.sin(t*(2.1+i*.63)+i*1.9)+.07*Math.sin(t*6.7+i*2.3)
  const a=lit*fl
  if(a<=.01)continue
  const R=r*4.8,g=c.createRadialGradient(x,y,0,x,y,R)
  g.addColorStop(0,'rgba(255,238,196,'+(.9*a).toFixed(3)+')')
  g.addColorStop(.2,hexA(col,.52*a));g.addColorStop(.52,hexA(col,.17*a));g.addColorStop(1,hexA(col,0))
  c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,TAU);c.fill()
  if(y<Z-2){
   // 灯光在水面上的竖向倒影光斑（随夜色出现，随灯闪烁）
   c.save();c.translate(x,Z+(Z-y)*.9);c.scale(r*1.3,r*2.8)
   const g2=c.createRadialGradient(0,0,0,0,0,1)
   g2.addColorStop(0,hexA(col,.3*a));g2.addColorStop(.55,hexA(col,.1*a));g2.addColorStop(1,hexA(col,0))
   c.fillStyle=g2;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore()
  }
 }
 c.restore()
}
window.drawLake=function(c,w,h,t,e,hit,mid){
  const scale=w/W,H=h/scale,pixel=Math.max(1,Math.min(2.35,(c.canvas.width||w)/W))
  // 昼夜按 1/8 档位缓存：夜色直接画进场景，不叠蒙版；白天仍是 N=0 的原场景。
  const N=DayNight.night(),nb=Math.round(N*8)/8
  const token=[w,h,pixel,e.seed,e.season,e.kind,e.region,nb].join('/')
  if(!cached||cached.token!==token)cached=makeScene(H,pixel,e,token,nb)
  const {flip,spark,waves,Z,night}=cached
  const sky=e.cloud||0,r=e.rain||0
  c.save()
  c.scale(scale,scale)
  if(flip){c.translate(W,0);c.scale(-1,1)}
  const gpu=WaterSurface.draw(c,cached,t,sky,e,hit)
  c.fillStyle=night>=.5?'#cfe3ff':'#ddffff';c.beginPath()
  for(let [x,y,l,k] of waves){
    x+=sin(k+t*.85)*7;y+=sin(k+t*1.8)*1.5;l*=.64+.35*sin(k+t*1.5)
    c.moveTo(x-l,y);c.lineTo(x+l,y-.4);c.lineTo(x+3,y+.89);c.closePath()
  }
  c.globalAlpha=(gpu ? .09:.19)*(1+.25*night);c.fill()
  c.fillStyle=night>=.5?'#eef5ff':'#ffffe8'
  for(let [x,y,l,k] of spark){
    let glow=sin(k+t*2.3)
    if(glow<0)continue
    const calm=hit ? .12+.88*clamp((Math.hypot((flip?W-x:x)-hit.x*W,y-hit.y*H+15)-15)/32) : 1
    c.globalAlpha=calm*glow*(1-sky*.85)*(gpu ? .53:.88)*(1+.3*night)
    x+=sin(t+k)*6;y+=sin(t*2+k)*1.5
    c.fillRect(x-l*2*glow,y,l*4*glow,1.4)
    if(glow>.94&&l>1.7)c.fillRect(x-.8,y-l*1.45,1.6,l*3.2)
  }
  c.restore()
  c.save();c.scale(scale,scale)
  SkyPaint.surface(c,cached,e,t,hit)
  c.restore()
  // Water-surface effects (ripples, splashes) are painted in screen space on
  // top of the water sheet, then the shore overlay covers anything that would
  // spill onto land, pads or reeds.
  if(mid){c.save();mid();c.restore()}
  c.save()
  c.scale(scale,scale)
  if(flip){c.translate(W,0);c.scale(-1,1)}
  if(cached.art)overlayArt(c,cached,t,e);else WaterSurface.overlay(c,cached)
  SkyPaint.trees(c,cached,e,t)
  if(night<.5&&r<.65){
    c.globalAlpha=.85*(1-clamp(r/.65));c.fillStyle='#234e60'
    for(let i=0;i<4;i++){
      let x=((t*9.2+200+16*i)%610)-60,y=Z*(.413+.052*sin(t*.4+i*.46))+[4,-8,3,10][i]
      let l=4+i*.89,b=-1.4+sin(t*5+i)*2.3
      c.beginPath();c.moveTo(x,y);c.lineTo(x+l*.42,y+b-.8);c.lineTo(x+l,y+b);c.lineTo(x+2,y+.52);c.lineTo(x,y+2);c.lineTo(x-2,y+.52);c.lineTo(x-l,y+b);c.lineTo(x-l*.45,y+b-.9);c.fill()
    }
  }
  c.restore()
  c.save();c.scale(scale,scale)
  SkyPaint.air(c,cached,e,t,hit)
  c.restore()
  if(cached.art){
   c.save();c.scale(scale,scale)
   if(flip){c.translate(W,0);c.scale(-1,1)}
   drawLights(c,cached,t,e)
   c.restore()
  }
}
window.drawLake.postcard=function(canvas,env){
  const pixel=canvas.width/W;
  makeScene(canvas.height/(pixel*.39),pixel,env,null,env.region===-1 ? .82 : 0,canvas)
}
// 湖面边界（逻辑坐标）：远岸水线 Z 与左右岸占用的横向跨度，供表现层把涟漪限制在湖面内。
window.drawLake.shore=function(){return cached?{Z:cached.Z,H:cached.H,spanL:cached.spanL,spanR:cached.spanR}:null}
// 切后台/切窗口回来时由界面层调用：丢掉缓存的湖景插画，下一帧 drawLake 会按 token 重建。
window.drawLake.invalidate=function(){cached=null}
})()

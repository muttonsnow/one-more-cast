(function(root){
// 无脊椎渔获使用同一套 400 单位坐标，图鉴、上岸、渔网与剪影共用。
// 甲壳色依次为深部、暗面、底色、亮面、棱边、腹面、末端。
const shells={
 crab:'22221b 393929 575c37 838451 b7af72 e0c992 302419',
 swimmer:'252139 3e4645 67715a 92946f b5b492 f9eac7 9f3c37',
 blueCrab:'182c39 244349 436353 758566 a8aa75 e7e9c5 26374a',
 crayfish:'29121b 581922 8d2422 ba4126 f07642 deb380 271421',
 yabby:'13263a 223d54 386178 548b9e 9abeca e4d7b8 203243',
 american:'191e20 353327 4e5132 727245 aa945d e59a46 252323',
 riverGiant:'101d2b 1a2d33 284139 47635a 7b9276 c39a5c 111824',
 spiny:'122739 175263 258082 6eaaa0 f3c557 fce6a3 283454',
 mantis:'352332 574441 897d62 b9ab88 e3d4af fceac7 753e54',
 prawn:'192e43 38515e 597e83 87a69a d0d2a2 f6deb0 243d57'
}
for(const key in shells)shells[key]=shells[key].split(' ')
const seaBlue='12243b 1b456c 246998 50a8c4 93d5dc eaf2cf a33331'.split(' ')
const lilac='2d2333 5a3949 85616b b58e8d ddb9ac fff1cc 963b31'.split(' ')
const ochre='382332 743521 b05928 e18d42 f9bf59 f6daa0 2a2637'.split(' ')
function invertebrate(ctx,kind,width,shadow,t){
 const {sin,cos,PI,hypot,atan2}=Math,ink='#163843',fine=!shadow&&width>=155
 const wave=sin(t*1.85),K=shells[kind]
 ctx.save();ctx.scale(width/400,width/400)
 function paint(c){return shadow?ink:'#'+c}
 function p(c,...v){
  ctx.beginPath();ctx.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)ctx.lineTo(v[i],v[i+1])
  ctx.closePath();ctx.fillStyle=paint(c);ctx.fill()
 }
 function dot(c,x,y,r,h=r,a=0){
  ctx.beginPath();ctx.ellipse(x,y,r,h,a,0,PI*2);ctx.fillStyle=paint(c);ctx.fill()
 }
 function line(c,w,...v){
  ctx.beginPath();ctx.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)ctx.lineTo(v[i],v[i+1])
  ctx.strokeStyle=paint(c);ctx.lineWidth=w;ctx.stroke()
 }
 function both(f){for(const s of [-1,1]){ctx.save();ctx.scale(s,1);f(s);ctx.restore()}}
 function local(x,y,a,f){ctx.save();ctx.translate(x,y);ctx.rotate(a);f();ctx.restore()}
 function bead(x,y,r){
  dot('1d1720',x,y,r);if(shadow)return
  dot('59413a',x-r*.21,y-r*.35,r*.73,r*.42,-.35)
  dot('fff3d2',x-r*.38,y-r*.41,r*.23)
 }
 // 关节涉及的宽度均为半宽；近景显示刺列和节间斑纹。
 function limb(path,pal,pattern=''){
  const [d,b,m,l,h,f]=pal
  for(let j=1;j<path.length;j++){
   const [x,y,r]=path[j-1],[u,v,z]=path[j],len=hypot(u-x,v-y)
   local(x,y,atan2(v-y,u-x),()=>{
    const a=len*.21,g=len*.72
    p(d,-1,-r*.55,a,-r,g,-z*1.23,len,-z*.65,len,z*.8,g,z*1.22,a,r,-1,r*.55)
    p(m,0,-r*.55,a,-r,g,-z*1.23,len,-z*.65,len,z*.35,a,r*.52)
    p(l,0,-r*.55,a,-r,g,-z*1.23,len,-z*.65,g,-z*.12,a,-r*.24)
    p(f,0,r*.58,a,r*.38,len,z*.28,len,z*.64,a,r*.85)
    if(shadow)return
    p(h,0,-r*.35,a,-r,g,-z*1.2,a,-r*.65)
    if(pattern==='thorn'||pattern==='horn'){
     const n=Math.floor(len/(pattern==='horn'?9:16))
     for(let i=1;i<=n;i++){
      const q=i/(n+1),k=r+(z-r)*q,X=len*q,Y=-k*.68
      p(b,X-3,Y+2,X+k*.79,Y-k*.91-3,X+3,Y+1)
      p(h,X-3,Y+1,X+k*.79,Y-k*.91-3,X,Y+1)
     }
    }
    if(pattern==='reef')for(let i=0;i<4;i++)dot(d,len*(.12+.23*i),r*.19*sin(i*4),r*.51,r*.85,.7)
    if(pattern==='tiger')line(d,1.5,2,-r*.35,g,-z*.53)
    if(j>1||pattern==='horn'){
     p(b,-r*.75,-r*.4,0,-r*.83,r*.53,-r*.3,r*.31,r*.65,-r*.46,r*.66)
     p(l,-r*.65,-r*.41,0,-r*.72,r*.42,-r*.26,-r*.25,r*.34);line(h,1,-r*.74,-r*.38,0,-r*.71)
    }
   })
  }
 }
 // 大螯的掌节、固定指和可动指分别绘制，压碎螯比剪切螯厚。
 function chela(x,y,a,L,H,pal,style,side){
  const [d,b,m,l,h,f,tip]=pal,crusher=style==='crusher',mitten=style==='hair',thin=style==='thin'
  const gap=(thin?.4:crusher?.16:.42)+.14*sin(2*t+side)
  local(x,y,a,()=>{
   ctx.scale(L/100,H/20)
   const neck=crusher?55:thin?43:50
   p(d,-6,-6,8,-17,26,-21,neck,-16,neck+4,-7,88,-8,100,-2,94,2,65,-1,neck-3,13,22,20,5,16,-6,7)
   p(m,-6,-6,9,-17,27,-21,neck,-16,neck+4,-7,47,8,20,16,1,11)
   p(l,1,-9,25,-19,neck,-16,neck*.8,-5,13,4)
   p(h,1,-9,9,-17,26,-21,neck,-16,24,-16)
   p(b,-3,7,17,14,neck-3,7,neck-3,13,22,19,5,15)
   p(f,neck-3,13,22,19,40,12,59,1,65,0)
   p(tip,neck,-11,85,-10,95,-6,100,-2,95,2,86,-2,68,-1,neck,4)
   p(l,neck-4,-15,76,-11,93,-7,79,-7,neck,-4)
   p(h,neck-3,-15,neck+18,-12,neck+9,-10,neck-7,-8)
   p(b,0,7,7,13,-13,9,-11,-6,1,-10)
   for(let i=0;i<4;i++){let X=neck+4+i*7;p(tip,X,-2,X+6,-2,X+4,crusher?5:2)}
   local(neck-6,8,-.07+gap*.25,()=>{
    p(tip,0,-6,22,-2,46,1,55,-5,50,5,35,9,12,9,0,5)
    p(m,0,-6,15,-5,46,2,16,4,2,8)
    p(h,0,-6,16,-5,44,3,17,-2)
    for(let i=0;i<4;i++)p(tip,11+i*8,2,15+i*8,-4,19+i*8,2)
   })
   if(mitten){
    for(let i=0;i<30;i++){
     let v=i*.21,X=22+25*cos(v),Y=20*sin(v)
     p('30281c',22,0,X,Y,X+4*sin(v*13),Y*1.23,X+4,Y+2)
    }
    dot('493b26',23,-2,24,18);dot('292017',26,5,23,11)
    for(let i=0;i<22;i++)line('9d7753',1.2,7+i*1.45,11*sin(i*2),10+i*1.45,11*sin(i*2)-5)
    p(f,82,-7,100,-2,94,2,89,-2)
   }else if(fine){
    for(let i=0;i<13;i++){
     let X=9+i*3,Y=-11+sin(i*4.2)*5
     dot(style==='red'?'ff6a39':i%3?b:h,X,Y,style==='red'?1.85:1.1)
    }
   }
  })
 }
 function crab(){
  const [d,b,m,l,h,f,tip]=K
  const mitten=kind==='crab',blue=kind==='blueCrab',swim=blue||kind==='swimmer'
  // 步足由后向前，游泳蟹最后一对变成扁平划桨。帝王蟹第四对藏在鳃室内。
  const [W,H,legs]=({
   crab:[77,63,[[82,-48,109,-81,104,-111,91,-128,10],[100,-35,141,-65,155,-91,145,-114,12],[117,-18,170,-33,185,-18,190,5,12],[119,9,164,16,183,44,182,70,11]]],
   swimmer:[83,51,[[91,-57,114,-79,143,-77,151,-70,9],[110,-40,146,-71,165,-77,185,-65,9],[117,-21,153,-38,176,-40,192,-26,10],[123,3,161,0,179,13,191,32,9]]],
   blueCrab:[86,48,[[90,-55,117,-72,148,-74,154,-62,10],[117,-37,147,-59,169,-60,188,-48,9],[120,-17,158,-28,180,-23,195,-7,10],[118,6,155,5,179,22,188,48,10]]],
  })[kind]
  ctx.scale(1,.94)
  const pal=blue?seaBlue:swim?lilac:K
  both(s=>{
   for(let j=0;j<legs.length;j++){
    let [x,y,u,v,X,Y,U,V,r]=legs[j],q=sin(t*2+j*1.5+s)*3.6+s*j*.95
    const paddle=swim&&j===0
    const path=[[W*.45,H*(-.54+j*.24),r*.9],[x,y,r],[u,v+q,r*.76],[X,Y+q,r*.57]]
    if(!paddle)path.push([U+q,V+q*2,.3])
    limb(path,pal,'')
    if(paddle)local(X,Y+q,-.95+.08*wave,()=>{
     p(pal[1],-11,-5,6,-15,29,-14,42,-6,32,6,14,9,-8,4)
     p(pal[3],-11,-5,9,-14,30,-13,42,-6,14,-4)
     p(pal[4],-7,3,34,-5,19,6,8,7)
     line(f,1.5,1,2,22,1,39,-6)
    })
   }
   const lift=sin(t*2+s*2)*3
   const [x,y,u,v,a,L,R]=swim?[146,48,blue?133:126,blue?81:88,blue?3.32:3.08,blue?115:98,blue?16:19]:[97,59,88,86,2.99,76,20]
   limb([[W*.54,H*.42,R*.75],[x,y,R*.84],[u,v+lift,R*.74]],pal,'')
   chela(u,v+lift,a+lift*.018,L,R,pal,mitten?'hair':'thin',s)
  })
  // 不同甲壳的侧齿、额缘和胃区。
  const edge=swim?[0,-1,.57,-.94,.88,-.49,1.38,-.08,1,.02,.83,.39,.59,.72,.32,.86,0,.94]:
   [0,-1,.62,-.97,.9,-.64,1,-.04,.89,.59,.64,.85,.22,.85,0,.93]
  p(d,-2,-H*.96,2,-H*.96,2,H*.9,-2,H*.9)
  both(s=>{
   ctx.scale(W,H)
   p(d,...edge)
   p(m,0,-.96,.51,-.9,.86,-.58,.96,-.1,.76,.45,.36,.68,0,.89)
   p(l,0,-.96,.51,-.9,.86,-.58,.43,-.39,0,-.52)
   p(b,0,-.51,.47,-.37,.25,.16,.4,.55,0,.82)
   p(l,0,-.44,.31,-.31,.19,.12,0,.32)
   p(h,0,-.44,.31,-.31,.19,-.24,0,-.28)
   p(l,.38,.15,.62,-.44,.94,-.07,.75,.19,.51,.39)
   p(h,.62,-.44,.9,-.16,.65,-.27,.44,-.03)
   p(b,.28,.24,.53,.42,.81,.18,.6,.57,.42,.62)
   p(h,0,-.96,.52,-.92,.37,-.86,0,-.9)
   if(swim){p(l,.63,-.36,1.38,-.08,.88,-.05);p(h,.72,-.31,1.38,-.08,.88,-.18)}
   if(mitten){
    line(d,.034,.16,.46,.3,.23,.4,-.08,.7,-.25)
    line(h,.021,.19,.45,.35,.22,.44,-.04,.72,-.22)
   }
   const n=swim?8:mitten?4:6
   for(let j=0;j<n;j++){
    let a=(j+.4)/n*1.16,X=.96*cos(a),Y=.84*sin(a),k=.1
    p(m,X-.15,Y-.11,X+k,Y+.04,X-.12,Y+.1)
    p(h,X-.15,Y-.11,X+k,Y+.04,X-.09,Y)
   }
   for(let j=0;j<3;j++)p(l,j*.08,.73,j*.08+.07,1.01-j*.06,j*.08+.13,.72)
  })
  if(!shadow){
   if(fine)for(let i=1;i<=155;i++){
    const x=sin(13.034*i)*.86,y=cos(31.573*i)*.83
    if(x*x+y*y<.76)dot(i%3?d+'77':f+'99',x*W,y*H,.55+(i%4)*.4)
   }
   if(mitten||swim)both(()=>{
    p(b,0,H*.24,W*.16,H*.34,W*.24,H*.21,W*.16,H*.47,0,H*.56)
    p(l,0,H*.33,W*.2,H*.36,0,H*.44)
    p(h,W*.33,H*.44,W*.47,H*.61,W*.3,H*.57)
    p(d,0,H*.83,W*.22,H*.76,W*.12,H*.94)
    if(mitten){
     line(d,2,0,-19,12,-15,25,-17,38,-24)
     for(let j=0;j<4;j++)line(h,1.5,30+j*6,7-j*2,35+j*6,7-j*2)
    }
   })
   if(kind==='swimmer')for(const x of [-1,0,1]){dot(d,x*44,x?-23:-9,5,4);dot(b,x*44,x?-24:-10,3,2.6)}
  }
  both(()=>{
   const X=W*(swim?.57:.56),Y=H*(swim?.79:.84)
   p(d,X-6,Y-9,X+5,Y-6,X+5,Y+4,X-5,Y+4)
   p(l,X-5,Y-10,X+2,Y-8,X-3,Y+4,X-6,Y+3)
   bead(X,Y+3,4.3)
   line(h,1.4,4,H*.79,9,H*1.08,15,H*1.12+wave)
  })
 }
 function lobster(){
  const [d,b,m,l,h,f,tip]=K,red=kind==='crayfish',blue=kind==='yabby',reef=kind==='spiny',us=kind==='american',giant=kind==='riverGiant'
  // 俯看背甲，额剑向右。步足从胸部发出，腹部六节和尾扇随躯干摆动。
  ctx.rotate(PI/2-(reef?.05:.13))
  ctx.translate(0,reef?37:0)
  const R=reef?39:us?35:giant?45:blue?33:27,tail=us?1.05:giant?.88:1
  const flex=i=>(sin(t*2.2-i*.26)*.25+(blue?-.35:giant?.4:0))*i*i
  both(s=>{
   for(let j=3;j>=0;j--){
    let start=R-8,Y=-51+19*j,q=sin(t*2.8+s*4+j)*5
    let path=[[start*.68,Y,6],[R+12,Y+4,5],[R+34+j*2,Y+12*j-13,5],[R+48+q,Y+16*j+1,3.2],[R+44+q,Y+17*j+18,2.6],[R+33+q,Y+17*j+29,.38]]
    if(reef)path=[[start*.6,Y,6],[R+21,Y+4,5.2],[R+47+q,Y+19*j-38,5.4],[R+59,Y+29*j-26,3.8],[R+55+q,Y+32*j-24,.5]]
    limb(path,reef?ochre:K,reef?'reef':'tiger')
   }
   if(reef)limb([[15,-58,9],[43,-64,7],[71,-85,6],[83,-104+wave*2,4],[92,-127+wave*4,.5]],ochre,'reef')
   else{
    const [X,Y,L,H,A]=red?[79,-86,104,15,-1.95]:blue?[82,-80,96,25,-2.03]:us?s===1?[78,-64,118,32,-1.94]:[84,-71,108,21,-1.98]:[104,-58,132,26,-2.20]
    const q=sin(t*1.68+s)*.052+s*(blue?.16:us?.085:.05)
    limb([[20,-54,14],[X-11,-33,14],[X+8,-48,H*.64],[X,Y,H*.64]],K,red?'thorn':'')
    chela(X,Y,A+q,L,H,K,red?'red':us&&s===1||blue?'crusher':giant?'':'thin',s)
    if(red||giant)for(let j=0;j<7;j++)dot(red?h:d,X+4+3*cos(j*2),Y+5+j*5,1.8)
   }
  })
  local(flex(6),141*tail,-wave*.11,()=>{
   for(const i of [-2,-1,0,1,2])local(i*7,-4,i*-.38,()=>{
    const z=i===0?43:38
    p(d,-10,0,-14,24,-11,z-5,2,z,11,z-4,14,21,9,1)
    p(m,-10,2,-13,26,1,z-3,12,25,8,0)
    p(l,-9,0,-10,z-12,-2,z-6,1,2)
    p(reef?h:us||red?f:l,-12,z-12,0,z-5,12,z-12,9,z-4,0,z-1,-10,z-6)
    if(fine)for(let j=-2;j<=2;j++)line(d,1,j*2,6,j*4,z-8)
   })
  })
  for(let i=5;i>=0;i--){
   local(flex(i),tail*(22+i*20),-.012*i*wave,()=>{
    const r=R*((giant?.86:.97)-.057*i),z=tail*23
    p(d,-r,-3,r,-3,r+1,z+9,r*.58,z,r*.22,z+1,-r*.72,z,-r-1,z+9)
    both(()=>{
     p(m,0,-3,r,-1,r,z+4,r*.58,z-3,0,z-1)
     p(l,0,-2,.63*r,0,.71*r,z-10,.48*r,z-5,0,z-4)
     p(b,.75*r,0,r,4,r,z+5,.74*r,z-4)
     p(reef?h:us?f:l,r*.8,11,r,z+4,r*.59,z-3)
     p(reef?'152c36':b,0,z-5,r*.62,z-6,r*.76,z-1,0,z+1)
     if(reef){p('195061',0,3,r*.47,3,0,z-9);line(f,2,0,z-5,r*.72,z-5);dot(d,r*.66,7,5);dot(h,r*.69,6,2.7)}
     if(red){p(d,0,2,7,0,13,10,9,17,0,10);dot(h,r*.68,9,1.6)}
     if(us||giant)for(let j=0;j<5;j++)dot(j%2?d:h,4+j*4,5+3*sin(j*4+i),.95)
     if(blue)line(h,1,0,3,r*.51,2)
    })
   })
  }
  both(s=>{
   ctx.scale(R/35,1)
   p(d,0,23,26,28,36,13,37,-24,30,-66,20,-79,11,-72,0,-90)
   p(m,0,19,26,22,33,11,34,-22,28,-62,14,-69,0,-80)
   p(s===1?l:m,0,18,17,9,20,-28,12,-59,0,-79)
   p(b,27,19,34,6,35,-30,25,-49,21,-17)
   p(l,31,12,35,-27,28,-42,28,-19)
   p(h,27,19,30,13,30,-17,33,4)
   p(d,0,-10,17,-18,30,-33,18,-14,0,-7)
   p(l,0,-5,17,-13,7,8,0,15)
   p(b,0,-27,8,-46,5,-73,0,-91)
   p(l,0,-29,3,-58,0,-91)
   if(giant){line(h,2.5,0,-22,0,-76);p(l,21,-2,26,-18,27,6,17,17)}
   if(reef){
    p(b,9,-50,19,-98,28,-66,19,-43);p(h,11,-50,19,-98,18,-64)
    for(let i=0;i<6;i++){
     let y=9-i*12,x=i%2?23:16
     dot(d,x,y,6);dot(f,x,y-1,3)
     p(b,31,y,39,y-11,33,y+6);p(h,31,y,39,y-11,34,y)
    }
   }
   if(fine)for(let i=1;i<54;i++){
    let x=4+(i*37)%24,y=sin(i*4)*34-19
    dot(red?i%2?h:b:us?i%4?d:f:i%3?b:l,x,y,.6+(.5+.5*cos(i*9))*(red?1.4:1))
   }
   p(b,14,-59,17,-77,27,-84,23,-66)
   bead(23,-77,5.6)
  })
  both(s=>{
   const a=wave*6*s
   if(reef){
    limb([[10,-72,9],[32,-105,8.5],[46,-132,7],[52,-174,4],[60+a,-205,2.4],[74+a,-233,.42]],ochre,'horn')
   }else{
    limb([[9,-70,4.6],[14,-95,3.4],[20,-109,1]],K)
    line(red?h:us?f:l,1.6,19,-103,27,-136,42+a,-160,64+a,-174,89+a,-175,111+a,-164,127+a,-141)
   }
   line(reef?f:h,1.1,6,-80,8,-114,4+a,-146,13+a,-178)
   line(l,.8,7,-92,2,-132,8+a,-170)
  })
 }
 function shrimp(){
  const [d,b,m,l,h,f,tip]=K
  if(kind==='prawn'){
   // 罗氏沼虾：长额剑、细长的蓝色第二对螯足和弯腹。
   for(let j=0;j<2;j++){
    let y=44+j*34+wave*5
    limb([[-9,6,5],[-48,38+j*8,4],[19,y,3.7],[107,y-3-j*9,4.2],[145+j*9,y-10-j*10,4.7]],seaBlue)
    chela(145+j*9,y-10-j*10,-.22-.13*j,42,4,seaBlue,'thin',j)
   }
   for(let i=0;i<5;i++){
    let x=-44-i*17,y=6+i*i*.91
    p(m,x,y,x-7,y+21,x-22+wave*3,y+30,x-12,y+9)
    line(h,1.4,x,y,x-9,y+19,x-22+wave*3,y+30)
   }
   for(let i=0;i<4;i++){
    let x=-30+i*13
    limb([[x,3,3],[x+9,30,2],[x+34,39+wave*3,1.6],[x+44,35,.3]],K)
   }
   const tail=[[-32,-49],[-66,-50],[-93,-39],[-115,-18],[-125,6],[-137,26],[-161,44+wave*4]]
   local(...tail[6],-.47+.09*wave,()=>{
    for(let i=-2;i<=2;i++)local(2,0,i*.33,()=>{
     p(b,2,-3,-24,-6,-36,-1,-30,7,-16,6,1,2)
     p(l,2,-3,-26,-4,-34,-1,-26,3);p(h,-20,3,-34,0,-28,6)
    })
   })
   p(b,-48,-26,-91,-12,-131,20,-160,46,-137,40,-90,20,-57,5)
   for(let i=5;i>=0;i--){
    let [x,y]=tail[i],[u,v]=tail[i+1],H=[56,52,43,31,24,18][i]
    p(b,x+7,y+3,u,v,u-4,v+H*.57,u+12,v+H,x+11,y+H)
    p(m,x+6,y+3,u,v,u,v+H*.53,u+15,v+H-5,x+9,y+H*.77)
    p(l,x+6,y+3,u,v,u+9,v+H*.37,x+9,y+H*.31)
    p(h,x+4,y+3,u,v,u+8,v+H*.25,u+7,v+4)
    p(f,u+1,v+H*.6,u+16,v+H-6,x+9,y+H*.7,u+14,v+H-2)
    line(d,1.7,u,v+1,u+5,v+H*.32)
   }
   p(d,-47,-49,-3,-54,42,-45,58,-28,50,1,10,18,-30,12,-40,-11)
   p(m,-45,-49,0,-54,49,-42,55,-24,32,6,-25,10,-37,-9)
   p(l,-45,-49,-1,-54,49,-42,20,-32,-38,-27)
   p(h,-36,-47,-3,-53,35,-45,-2,-45)
   p(b,-30,-21,9,-35,31,-19,-11,-10,-24,6)
   if(fine)for(let i=0;i<40;i++)dot(i%3?d+'88':h,-28+(i*17)%57,-21+17*sin(i*24),1)
   p(h,-29,3,11,5,46,-13,19,10)
   p(f,38,-13,95,-20,80,-11,49,-5)
   p(m,0,-52,69,-46,130,-77,109,-57,75,-41,42,-36)
   line(h,2,13,-51,72,-45,121,-71)
   for(let j=0;j<11;j++){
    let x=29+j*8,Y=x<70?-49+(x-29)*.09:-45-(x-70)*.51
    p(l,x,Y,x+6,Y-6,x+7,Y+2)
   }
   for(let i=0;i<4;i++)line(i%2?l:h,1.1,49,-11,102,-27+i*8,150,-35+i*13+wave*6,197,-35+i*16+wave*9)
   line(h,1.1,49,-12,100,-48,60,-85+wave*3,-21,-95,-123,-73)
   dot(l,54,-32,10,7,-.44);bead(60,-35,7)
  }else{
   // 口虾蛄。宽尾节和成对尾肢，胸节短，前方两只带齿的掠肢折在头下。
   const Y=sin(t*2.2)*4
   local(-143,9,Y*.025,()=>{
    p(b,5,-19,-27,-30,-42,-28,-40,-11,-55,-7,-42,4,-55,13,-36,15,-42,28,-24,30,-10,17,9,14)
    p(l,5,-19,-41,-28,-22,-9,-48,-6,-34,4,-49,12,-19,9,-35,26,-8,14)
    p('e9b451',1,-14,-19,-25,-38,-27,-27,-20)
    p('48759b',0,6,-30,9,-43,23,-29,24,-5,16)
    line(h,2,6,-6,-27,-10,-44,-5)
   })
   for(let j=0;j<5;j++){
    let X=-6-j*26
    p(b,X,20,X-6,38,X-32+Y,47,X-23,36,X-22,20)
    p(l,X-6,20,X-10,39,X-32+Y,47,X-16,36)
   }
   for(let i=0;i<3;i++)limb([[67-i*20,15,5],[74-i*23,46,3.6],[47-i*21,60+Y,2],[30-i*22,60+Y,.35]],K)
   p(b,-144,-16,-22,-33,84,-15,77,22,0,20,-144,33)
   for(let i=0;i<10;i++){
    const x=i<6?-148+25*i:2+17*(i-6),w=i<6?25:17,y=(i-4)**2*.73-38,H=i<6?66:53
    p(b,x,y+3,x+w*.48,y,x+w+4,y,x+w+9,y+H-12,x+w,y+H,x-6,y+H+4,x+4,y+30)
    p(l,x+2,y+4,x+w+3,y,x+w-1,y+24,x+3,y+28)
    p(m,x+3,y+26,x+w,y+16,x+w,y+H-10,x-3,y+H)
    p(h,x+3,y+5,x+w+2,y,x+w,y+7,x+12,y+9)
    p(f,x-4,y+H,x+w,y+H-14,x+w,y+H-5)
    p(tip,x-5,y+H+3,x+w,y+H-3,x+w,y+H+1)
    line(b,1.8,x+5,y+15,x+w,y+12)
    line(h,2,x+5,y+32,x+w,y+26)
    p(b,x+5,y+30,x+14,y+22,x+8,y+H-16,x+1,y+H-5)
    if(fine)for(let j=0;j<8;j++)dot(j%2?d:f,x+5+(j*13)%(w-4),y+9+(j*7)%34,1.1)
   }
   for(let i=0;i<2;i++)local(95+i*22,7,-.23+Y*.017+i*.63,()=>{
    limb([[0,0,6],[-23,27,8],[0,54,10],[49,41,6]],K)
    p(h,51,45,33,36,-5,30,28,29,51,34)
    for(let j=0;j<6;j++)p(f,j*6,32,j*6-5,21+j,j*6+5,33)
   })
   p(b,64,-29,110,-34,146,-20,138,9,90,27,62,17)
   p(m,64,-30,110,-34,145,-20,112,7,64,16)
   p(l,64,-30,110,-34,142,-21,91,-15,74,0)
   p(h,67,-28,110,-34,135,-24,91,-23)
   p(f,67,15,131,-11,103,12,91,19)
   for(let j=0;j<2;j++){
    const x=146+19*j,y=-55+j*19+Y
    limb([[126,-14,5],[x,y,5]],K)
    local(x,y,.5-.4*j,()=>{
     dot(h,0,0,10,7);dot('49534b',1,-1,9,6)
     line(d,3,-8,-1,9,0);dot(f,4,-3,2)
    })
    line(h,1.4,130,-7,165,-12+j*10,194,-23+j*30+Y)
   }
   p(l,123,1,164,-5,184,9,157,16,130,10);line(f,2,130,4,178,8)
  }
 }
 function cephalopod(){
  const oct=kind==='octopus',cut=kind==='cuttlefish'
  const [d,b,m,l,h,f]=(oct?'351927 75242a b7432e dd6b3e f6935b ffc999':cut?'30202b 5b3a35 906146 b78c62 d4b480 f2e4bc':'352234 793d4a b86761 d98d76 f3bd91 f9e9cc').split(' ')
  // 三次插值连接腕上的控制点。摆幅由腕根向腕尖增加，吸盘附着在同一条边上。
  function tentacle(path,r,index,side,club=false){
   const pts=[],n=fine?7:3,last=path.length/2-1
   for(let k=0;k<=last*n;k++){
    const i=Math.min(last-1,Math.floor(k/n)),u=k/n-i,v=k/(last*n)
    function coord(j){
     const A=path[Math.max(i-1,0)*2+j],B=path[i*2+j],C=path[i*2+2+j],D=path[Math.min(last,i+2)*2+j]
     return B+.5*u*(C-A+u*(2*A-5*B+4*C-D+u*(3*(B-C)+D-A)))
    }
    const w=r*(club?(.46+.9*Math.max(0,1-((v-.83)*7)**2))*(1-v**21):Math.pow(1-v,1.17))+.35
    const phase=2.15*t+index*2.2-v*5
    pts.push([coord(0)+4*v*v*cos(phase),coord(1)+(oct?8:6)*v*sin(phase),w])
   }
   let prev
   for(let i=0;i<pts.length;i++){
    let [x,y,w]=pts[i],a=pts[i-1]||pts[i],z=pts[i+1]||pts[i]
    const angle=atan2(z[1]-a[1],z[0]-a[0]),X=side*sin(angle)*w,Y=-side*cos(angle)*w
    const top=[x+X,y+Y],bottom=[x-X,y-Y],mid=[x-X*.32,y-Y*.32]
    if(prev){
     const [A,B,C]=prev
     p(b,...A,...top,...bottom,...C)
     if(!shadow){
      p(index%3===1?b:m,...A,...top,...mid,...B)
      p(index%3===1?l:h,...A,...top,x+X*.64,y+Y*.64)
      p(f,...A,...top,x+X*.86,y+Y*.86)
      if(side&&w>2&&(!club||i>pts.length*.68)){
       const R=Math.min(w*.32,oct?4:1.5)
       if((fine||oct)&&i%2===1){
        dot(f,x+.73*X,y+.73*Y,R,R*.72,angle)
        if(fine)dot(b,x+.73*X,y+.73*Y,R*.46,R*.36,angle)
       }
      }
     }
    }
    prev=[top,mid,bottom]
   }
  }
  function iris(x,y,r){
   dot(d,x,y,r*1.21,r*(cut?.76:oct?.83:1.06));dot(cut?'a4c1ad':oct?'e59c48':'a5cdd3',x,y,r,r*(cut?.68:oct?.64:.89))
   dot(cut?'e5c677':oct?'fcc572':'17202a',x,y,r*.86,r*(cut?.58:oct?.55:.72))
   if(cut)line('1c1920',r*.15,x-r*.82,y-r*.25,x-r*.36,y+r*.16,x,y-r*.1,x+r*.38,y+r*.18,x+r*.81,y-r*.35)
   else if(oct)dot('180f18',x,y,r*.9,r*.21,-.14)
   else dot('111421',x+1,y,r*.72)
   dot('fff4d7',x+r*.36,y-r*.42,r*.18,r*.1)
  }
  if(oct){
   // 八条腕分别转向，腕间由宽的腕膜连接。背部外套膜偏向一侧。
   const arms=[
    [-16,3,-65,17,-108,-4,-157,-13,-176,7,-166,21,-151,16],
    [10,6,71,-11,95,-52,127,-64,149,-45,144,-23,131,-25],
    [0,13,59,30,96,8,144,13,169,-3,183,-4,191,10],
    [-14,19,-100,35,-133,22,-171,41,-193,38],
    [5,23,51,59,109,58,143,82,164,64,153,52,144,59],
    [2,13,-38,62,-83,57,-109,90,-150,94,-160,73,-143,65,-135,79],
    [-5,17,-11,64,19,105,55,110,68,91,58,80,46,86],
    [24,12,68,38,47,68,2,74,-47,107,-78,110,-89,98,-80,92]]
   for(let i=0;i<6;i++)tentacle(arms[i],i<3?16:21,i,i%2?1:-1)
   p(b,-44,-20,34,-16,79,-26,64,9,106,7,68,28,87,54,33,43,3,58,-46,48,-86,55,-71,29,-100,12,-58,7)
   p(m,-37,-29,39,-20,76,-22,53,5,88,11,47,28,5,46,-47,37,-72,21,-40,7)
   p(l,14,-6,45,-9,30,6,63,23,33,18,8,33,-27,16)
   p(l,-34,-11,-17,17,-69,28,-49,15,-68,6)
   const y=wave*2
   p(d,-45,-8,-75,-29,-100,-65,-94,-94+y,-70,-117+y,-28,-122+y,10,-106,31,-78,33,-52,54,-26,23,0)
   p(b,-45,-10,-75,-33,-99,-70,-87,-95+y,-61,-116+y,-18,-115,18,-90,32,-45,53,-26,23,0)
   p(m,-97,-81,-73,-111+y,-36,-120+y,7,-105,23,-75,8,-50,-27,-47,-74,-57)
   p(l,-97,-81,-72,-112+y,-33,-120+y,-6,-105,-29,-83,-69,-78)
   p(h,-81,-100,-65,-112+y,-29,-117+y,-51,-104)
   p(l,-32,-85,1,-104,18,-77,3,-63)
   p(m,-53,-40,-22,-56,30,-62,55,-34,31,-15,46,1,8,17,-36,-2)
   p(l,-27,-52,1,-66,31,-62,53,-36,15,-44,-23,-27)
   p(b,-44,-23,-14,-29,3,-20,-12,-13,-23,7,-33,-6)
   dot(b,-19,-5,9,5,-1.1);dot(d,-18,-5,5,4,-1.1)
   for(let i=0;i<6;i++){
    const x=1+i*7
    p(m,x,-47,x+2,-66+sin(i*3)*7,x+9,-44)
   }
   if(fine)for(let j=0;j<160;j++){
    let x=sin(39*j),u=sin(13.7*j)
    if(x*x+u*u<.96)dot(j%4?'7a251e88':f+'bb',-39+x*52,-82+u*33,1+sin(j)*.63)
   }
   iris(23,-37,11)
   p(l,2,-37,6,-54,25,-60,44,-42,25,-51,10,-46)
   tentacle(arms[6],22,6,-1);tentacle(arms[7],18,7,1)
   return
  }
  // 鱿鱼两条可伸缩的触腕带腕穗，墨鱼的触腕平时收在囊中。
  if(!cut){
   tentacle([53,-7,87,-35,132,-49,169,-47,184,-39,195,-42],7,9,1,true)
   tentacle([53,10,87,37,124,55,171,55,184,46,196,40],7,10,-1,true)
  }
  const base=cut?93:49
  for(let i=0;i<8;i++){
   const s=i%2?1:-1,j=Math.floor(i/2),v=sin(i*47)
   tentacle([base,4*s,base+33,s*(19-j*5),base+61,s*(33-j*8)+v*6,base+77+v*6,s*(29-j*8),base+91+v*7,s*(42-12*j)+6*v],cut?9:6.5,i,s)
  }
  if(cut){
   // 墨鱼的鳍裙沿外套膜延伸，背上是折线状迷彩。
   for(let s of [-1,1]){
    let prev
    for(let i=0;i<=32;i++){
     let a=PI*i/32,x=-71-124*cos(a),y=s*(15+56*sin(a)**.64+4*sin(a*12+t*3))
     if(prev){
      let [u,v]=prev
      p(l,u,v,x,y,x*.87,-1*s,u*.87,-1*s);p(h,u,v,x,y,x*.93,y*.74)
      line(f,1.4,u,v,x,y)
     }
     prev=[x,y]
    }
   }
   p(b,-194,-3,-172,-34,-124,-53,-47,-58,8,-51,56,-36,65,-16,53,30,17,47,-37,55,-127,48,-166,27)
   p(m,-192,-4,-158,-35,-107,-49,-46,-54,13,-46,56,-28,38,13,-80,29,-161,22)
   p(l,-186,-7,-136,-37,-43,-49,33,-34,-20,-19,-142,4)
   for(let i=0;i<13;i++){
    let X=-158+i*16+3*sin(i*32),Y=-(45-.0013*(X+62)**2)+5*sin(i*5)
    const dir=sin(i*13)*9-5
    p(b,X,Y,X+5,Y-4,X+dir+6,Y*.61,X+11,Y*.37,X+6,3,X+13,10,X+3,7,X+1,-4,X+4,Y*.31,X+dir,Y*.62)
    line(f,2,X+6,Y,X+dir+7,Y*.65,X+12,Y*.38,X+8,2)
    p(h,X,15,X+13,18,X+5,26,X+19,30,X+1,32,X+2,25,X-4,24)
   }
   p(d,29,-45,67,-37,89,-23,113,-13,122,8,97,26,56,32,32,17,47,0)
   p(l,36,-42,80,-30,114,-7,81,11,54,25,32,17,52,1)
   p(h,51,17,92,8,119,-4,101,18,59,28)
   p(m,47,-35,74,-27,83,-10,49,-5)
   iris(67,-12,13)
  }else{
   for(const s of [-1,1]){
    const y=s*(63+wave*4)
    p(b,-196,0,-162,y*.77,-133,y,-91,y*.83,-53,y*.49,-33,0)
    p(l,-196,0,-161,y*.7,-135,y*.96,-98,y*.81,-49,y*.38)
    p(m,-174,y*.21,-135,y*.96,-138,y*.51,-104,y*.56,-62,y*.32)
    p(h,-137,y*.95,-101,y*.82,-81,y*.67,-133,y*.89)
   }
   p(d,-197,0,-131,-22,-75,-32,8,-32,26,-41,13,-10,29,33,-53,32,-142,19)
   p(m,-197,0,-131,-21,-75,-31,8,-31,24,-39,9,-5,17,25,-63,26,-142,16)
   p(l,-193,0,-89,-20,-3,-23,21,-34,9,-6,-97,8)
   p(f,-179,0,-75,-9,8,-10,-18,2,-119,5)
   p(h,-163,3,-71,2,10,8,21,28,-68,24)
   p(b,11,-22,31,-28,61,-20,79,-8,70,15,41,21,18,15)
   p(l,13,-24,34,-28,68,-15,79,-4,45,10,18,3)
   p(f,22,16,53,11,70,4,57,18,27,25)
   iris(41,-3,11)
  }
  if(fine)for(let i=0;i<134;i++){
   let x=(i*37)%174-156,y=sin(i*91)*Math.min((x+195)*.18,cut?42:22)
   dot(i%4?d+'ab':f,x,y,1.05+.62*cos(i*63))
  }
 }
 if(K){
  if(kind==='prawn'||kind==='mantis')shrimp()
  else if(['crayfish','yabby','american','riverGiant','spiny'].includes(kind))lobster()
  else crab()
 }else cephalopod()
 ctx.restore()
}
const species=[{"kind":"extra_01_01","name":"白条鱼","map":"旧日湖","png":"art/extra_01_01.png","type":"鱼类","order":1,"shape":"slim","base":"59969b","fin":"e7ac49","pattern":"line"},{"kind":"extra_01_02","name":"麦穗鱼","map":"旧日湖","png":"art/extra_01_02.png","type":"鱼类","order":2,"shape":"minnow","base":"948955","fin":"cfa057","pattern":"band"},{"kind":"extra_01_03","name":"泥鳅","map":"旧日湖","png":"art/extra_01_03.png","type":"鱼类","order":3,"shape":"eel","base":"85653c","fin":"ce9249","pattern":"speck+barb"},{"kind":"extra_01_04","name":"黄颡鱼","map":"旧日湖","png":"art/extra_01_04.png","type":"鱼类","order":4,"shape":"cat","base":"987430","fin":"e8af39","pattern":"cloud"},{"kind":"extra_01_05","name":"鳑鲏","map":"旧日湖","png":"art/extra_01_05.png","type":"鱼类","order":5,"shape":"disk","base":"579b95","fin":"e15442","pattern":"neon"},{"kind":"extra_01_06","name":"鲢鱼","map":"旧日湖","png":"art/extra_01_06.png","type":"鱼类","order":6,"shape":"carp","base":"698d95","fin":"97ac9c","pattern":"plain"},{"kind":"extra_01_07","name":"鳙鱼","map":"旧日湖","png":"art/extra_01_07.png","type":"鱼类","order":7,"shape":"big","base":"5a6874","fin":"a38979","pattern":"cloud"},{"kind":"extra_01_08","name":"团头鲂","map":"旧日湖","png":"art/extra_01_08.png","type":"鱼类","order":8,"shape":"deep","base":"778578","fin":"b79968","pattern":"scale"},{"kind":"extra_01_09","name":"鲶鱼","map":"旧日湖","png":"art/extra_01_09.png","type":"鱼类","order":9,"shape":"cat","base":"495953","fin":"a48360","pattern":"spot"},{"kind":"extra_01_10","name":"巨型青鱼","map":"旧日湖","png":"art/extra_01_10.png","type":"鱼类","order":10,"shape":"carp","base":"394f55","fin":"627478","pattern":"scale"},{"kind":"crayfish","name":"小龙虾","map":"旧日湖","png":"art/crayfish.png","type":"非鱼类","order":11},{"kind":"crab","name":"大闸蟹","map":"旧日湖","png":"art/crab.png","type":"非鱼类","order":12},{"kind":"extra_01_13","name":"花䱻","map":"旧日湖","png":"art/extra_01_13.png","type":"鱼类","order":13,"shape":"slim","base":"a39268","fin":"e79347","pattern":"saddles"},{"kind":"extra_01_14","name":"赤眼鳟","map":"旧日湖","png":"art/extra_01_14.png","type":"鱼类","order":14,"shape":"trout","base":"698978","fin":"e55232","pattern":"redeye"},{"kind":"extra_01_15","name":"黄尾鲴","map":"旧日湖","png":"art/extra_01_15.png","type":"鱼类","order":15,"shape":"bream","base":"758e95","fin":"f6b52e","pattern":"line"},{"kind":"extra_02_01","name":"欧鲈","map":"欠饵湖","png":"art/extra_02_01.png","type":"鱼类","order":1,"shape":"bass","base":"7d9844","fin":"f0752d","pattern":"bars"},{"kind":"extra_02_02","name":"欧洲雅罗鱼","map":"欠饵湖","png":"art/extra_02_02.png","type":"鱼类","order":2,"shape":"slim","base":"74958f","fin":"e59a57","pattern":"scale"},{"kind":"extra_02_03","name":"丁鱥","map":"欠饵湖","png":"art/extra_02_03.png","type":"鱼类","order":3,"shape":"carp","base":"797531","fin":"a67b3e","pattern":"redeye+barb"},{"kind":"extra_02_04","name":"欧鳊","map":"欠饵湖","png":"art/extra_02_04.png","type":"鱼类","order":4,"shape":"deep","base":"998446","fin":"655c4e","pattern":"scale"},{"kind":"extra_02_05","name":"拟鲤","map":"欠饵湖","png":"art/extra_02_05.png","type":"鱼类","order":5,"shape":"bream","base":"718c89","fin":"ec4731","pattern":"redeye"},{"kind":"extra_02_06","name":"褐鳟","map":"欠饵湖","png":"art/extra_02_06.png","type":"鱼类","order":6,"shape":"trout","base":"9a763d","fin":"e47f39","pattern":"redspot"},{"kind":"extra_02_07","name":"北极茴鱼","map":"欠饵湖","png":"art/extra_02_07.png","type":"鱼类","order":7,"shape":"sail","base":"567984","fin":"945688","pattern":"lines"},{"kind":"extra_02_08","name":"湖白鲑","map":"欠饵湖","png":"art/extra_02_08.png","type":"鱼类","order":8,"shape":"trout","base":"779ca6","fin":"87abb6","pattern":"plain"},{"kind":"extra_02_09","name":"欧洲六须鲶","map":"欠饵湖","png":"art/extra_02_09.png","type":"鱼类","order":9,"shape":"longcat","base":"546149","fin":"917349","pattern":"cloud"},{"kind":"extra_02_10","name":"西伯利亚鲟","map":"欠饵湖","png":"art/extra_02_10.png","type":"鱼类","order":10,"shape":"sturgeon","base":"536670","fin":"887e6d","pattern":"armor"},{"kind":"extra_02_11","name":"梭鲈","map":"欠饵湖","png":"art/extra_02_11.png","type":"鱼类","order":11,"shape":"bass","base":"758558","fin":"b8a76a","pattern":"saddles"},{"kind":"extra_02_12","name":"欧洲鳗鲡","map":"欠饵湖","png":"art/extra_02_12.png","type":"鱼类","order":12,"shape":"eel","base":"5a6338","fin":"b39147","pattern":"plain"},{"kind":"extra_02_13","name":"大理石鳟","map":"欠饵湖","png":"art/extra_02_13.png","type":"鱼类","order":13,"shape":"trout","base":"455c56","fin":"b37f59","pattern":"pearl"},{"kind":"extra_02_14","name":"欧洲胡瓜鱼","map":"欠饵湖","png":"art/extra_02_14.png","type":"鱼类","order":14,"shape":"minnow","base":"81a898","fin":"b9d3b9","pattern":"neon"},{"kind":"extra_02_15","name":"梅花鲈","map":"欠饵湖","png":"art/extra_02_15.png","type":"鱼类","order":15,"shape":"bass","base":"a58955","fin":"b59955","pattern":"speck"},{"kind":"extra_03_01","name":"黄鲈","map":"眨眼湾","png":"art/extra_03_01.png","type":"鱼类","order":1,"shape":"bass","base":"a9a43e","fin":"f48631","pattern":"bars"},{"kind":"extra_03_02","name":"黑斑刺盖太阳鱼","map":"眨眼湾","png":"art/extra_03_02.png","type":"鱼类","order":2,"shape":"disk","base":"789286","fin":"697865","pattern":"cloud"},{"kind":"extra_03_03","name":"南瓜籽太阳鱼","map":"眨眼湾","png":"art/extra_03_03.png","type":"鱼类","order":3,"shape":"disk","base":"3d958b","fin":"f57b32","pattern":"mosaic"},{"kind":"extra_03_04","name":"岩鲈","map":"眨眼湾","png":"art/extra_03_04.png","type":"鱼类","order":4,"shape":"bass","base":"887744","fin":"b17d47","pattern":"redeye+spot"},{"kind":"extra_03_05","name":"白鲈","map":"眨眼湾","png":"art/extra_03_05.png","type":"鱼类","order":5,"shape":"deep","base":"708a92","fin":"99acaa","pattern":"lines"},{"kind":"extra_03_06","name":"斑点叉尾鮰","map":"眨眼湾","png":"art/extra_03_06.png","type":"鱼类","order":6,"shape":"cat","base":"5a8194","fin":"6589a3","pattern":"spot"},{"kind":"extra_03_07","name":"蓝鲶","map":"眨眼湾","png":"art/extra_03_07.png","type":"鱼类","order":7,"shape":"cat","base":"3a6388","fin":"678db2","pattern":"plain"},{"kind":"extra_03_08","name":"湖鳟","map":"眨眼湾","png":"art/extra_03_08.png","type":"鱼类","order":8,"shape":"trout","base":"436c68","fin":"c39252","pattern":"pearl"},{"kind":"extra_03_09","name":"鳄雀鳝","map":"眨眼湾","png":"art/extra_03_09.png","type":"鱼类","order":9,"shape":"gar","base":"616837","fin":"998744","pattern":"speck"},{"kind":"extra_03_10","name":"湖鲟","map":"眨眼湾","png":"art/extra_03_10.png","type":"鱼类","order":10,"shape":"sturgeon","base":"5b5446","fin":"95825a","pattern":"armor"},{"kind":"extra_03_11","name":"北美淡水鼓鱼","map":"眨眼湾","png":"art/extra_03_11.png","type":"鱼类","order":11,"shape":"deep","base":"8e8880","fin":"bba47d","pattern":"plain"},{"kind":"extra_03_12","name":"斑点黑鲈","map":"眨眼湾","png":"art/extra_03_12.png","type":"鱼类","order":12,"shape":"bass","base":"5d794c","fin":"8e9b55","pattern":"band"},{"kind":"extra_03_13","name":"条纹鲈","map":"眨眼湾","png":"art/extra_03_13.png","type":"鱼类","order":13,"shape":"bass","base":"42677b","fin":"758598","pattern":"lines"},{"kind":"extra_03_14","name":"虎纹狗鱼","map":"眨眼湾","png":"art/extra_03_14.png","type":"鱼类","order":14,"shape":"pike","base":"777743","fin":"c48247","pattern":"tiger"},{"kind":"extra_03_15","name":"大口牛胭脂鱼","map":"眨眼湾","png":"art/extra_03_15.png","type":"鱼类","order":15,"shape":"big","base":"887254","fin":"c5a560","pattern":"scale"},{"kind":"extra_04_01","name":"红绿灯鱼","map":"吞舟河","png":"art/extra_04_01.png","type":"鱼类","order":1,"shape":"minnow","base":"2289bb","fin":"f23446","pattern":"neon"},{"kind":"extra_04_02","name":"神仙鱼","map":"吞舟河","png":"art/extra_04_02.png","type":"鱼类","order":2,"shape":"angel","base":"9e9f9a","fin":"e3a747","pattern":"bars"},{"kind":"extra_04_03","name":"鼠鱼","map":"吞舟河","png":"art/extra_04_03.png","type":"鱼类","order":3,"shape":"cat","base":"97837a","fin":"df9756","pattern":"mask"},{"kind":"extra_04_04","name":"铅笔鱼","map":"吞舟河","png":"art/extra_04_04.png","type":"鱼类","order":4,"shape":"slim","base":"928b48","fin":"ed4432","pattern":"band"},{"kind":"extra_04_05","name":"黑食人鱼","map":"吞舟河","png":"art/extra_04_05.png","type":"鱼类","order":5,"shape":"disk","base":"394451","fin":"943439","pattern":"redeye"},{"kind":"extra_04_06","name":"巨型黑食果鱼","map":"吞舟河","png":"art/extra_04_06.png","type":"鱼类","order":6,"shape":"deep","base":"485140","fin":"574844","pattern":"black"},{"kind":"extra_04_07","name":"虎纹鸭嘴","map":"吞舟河","png":"art/extra_04_07.png","type":"鱼类","order":7,"shape":"longcat","base":"737473","fin":"d2a56f","pattern":"tiger"},{"kind":"extra_04_08","name":"吸血鬼鱼","map":"吞舟河","png":"art/extra_04_08.png","type":"鱼类","order":8,"shape":"fang","base":"617e90","fin":"c58049","pattern":"fang"},{"kind":"extra_04_09","name":"金背大鲶","map":"吞舟河","png":"art/extra_04_09.png","type":"鱼类","order":9,"shape":"cat","base":"8c8167","fin":"d2a756","pattern":"plain"},{"kind":"extra_04_10","name":"淡水魔鬼鱼","map":"吞舟河","png":"art/extra_04_10.png","type":"鱼类","order":10,"shape":"ray","base":"614532","fin":"f2bd72","pattern":"pearl"},{"kind":"extra_04_11","name":"斑马异型","map":"吞舟河","png":"art/extra_04_11.png","type":"鱼类","order":11,"shape":"pleco","base":"45445a","fin":"e9dbc4","pattern":"zebra"},{"kind":"extra_04_12","name":"金腹水虎","map":"吞舟河","png":"art/extra_04_12.png","type":"鱼类","order":12,"shape":"disk","base":"918048","fin":"efa62e","pattern":"gold"},{"kind":"extra_04_13","name":"帝王三间","map":"吞舟河","png":"art/extra_04_13.png","type":"鱼类","order":13,"shape":"bass","base":"8c9b32","fin":"ef9527","pattern":"target"},{"kind":"extra_04_14","name":"红尾玻璃鱼","map":"吞舟河","png":"art/extra_04_14.png","type":"鱼类","order":14,"shape":"bream","base":"709999","fin":"e94835","pattern":"goldline"},{"kind":"extra_04_15","name":"亚马逊狼鱼","map":"吞舟河","png":"art/extra_04_15.png","type":"鱼类","order":15,"shape":"pike","base":"615541","fin":"956b43","pattern":"cloud"},{"kind":"extra_05_01","name":"泰国斗鱼","map":"梦游渡","png":"art/extra_05_01.png","type":"鱼类","order":1,"shape":"betta","base":"235cb3","fin":"e32945","pattern":"neon"},{"kind":"extra_05_02","name":"接吻鱼","map":"梦游渡","png":"art/extra_05_02.png","type":"鱼类","order":2,"shape":"disk","base":"d78d88","fin":"f5b5a0","pattern":"plain"},{"kind":"extra_05_03","name":"玻璃猫鱼","map":"梦游渡","png":"art/extra_05_03.png","type":"鱼类","order":3,"shape":"slim","base":"89babc","fin":"bbd5c8","pattern":"ribs+barb"},{"kind":"extra_05_04","name":"珍珠马甲鱼","map":"梦游渡","png":"art/extra_05_04.png","type":"鱼类","order":4,"shape":"deep","base":"9d714a","fin":"e58d42","pattern":"pearl+thread"},{"kind":"extra_05_05","name":"虎皮鱼","map":"梦游渡","png":"art/extra_05_05.png","type":"鱼类","order":5,"shape":"deep","base":"e5a238","fin":"f35227","pattern":"bars"},{"kind":"extra_05_06","name":"暹罗巨鲤","map":"梦游渡","png":"art/extra_05_06.png","type":"鱼类","order":6,"shape":"big","base":"485864","fin":"896564","pattern":"scale"},{"kind":"extra_05_07","name":"巨型丝足鲈","map":"梦游渡","png":"art/extra_05_07.png","type":"鱼类","order":7,"shape":"big","base":"988872","fin":"b5896a","pattern":"thread"},{"kind":"extra_05_08","name":"射水鱼","map":"梦游渡","png":"art/extra_05_08.png","type":"鱼类","order":8,"shape":"archer","base":"778e86","fin":"efb442","pattern":"saddles"},{"kind":"extra_05_09","name":"红龙鱼","map":"梦游渡","png":"art/extra_05_09.png","type":"鱼类","order":9,"shape":"dragon","base":"c9472d","fin":"f88231","pattern":"scale"},{"kind":"extra_05_10","name":"巨型淡水魟","map":"梦游渡","png":"art/extra_05_10.png","type":"鱼类","order":10,"shape":"ray","base":"796449","fin":"bfa57c","pattern":"plain"},{"kind":"prawn","name":"罗氏沼虾","map":"梦游渡","png":"art/prawn.png","type":"非鱼类","order":11},{"kind":"extra_05_12","name":"暹罗鲶","map":"梦游渡","png":"art/extra_05_12.png","type":"鱼类","order":12,"shape":"cat","base":"627b85","fin":"e49248","pattern":"line"},{"kind":"extra_05_13","name":"红尾黑鲨","map":"梦游渡","png":"art/extra_05_13.png","type":"鱼类","order":13,"shape":"slim","base":"323645","fin":"e63932","pattern":"plain"},{"kind":"extra_05_14","name":"小丑刀鱼","map":"梦游渡","png":"art/extra_05_14.png","type":"鱼类","order":14,"shape":"knife","base":"737887","fin":"a49472","pattern":"eyes"},{"kind":"extra_05_15","name":"锡箔鲃","map":"梦游渡","png":"art/extra_05_15.png","type":"鱼类","order":15,"shape":"bream","base":"94b0af","fin":"e2a446","pattern":"target"},{"kind":"extra_06_01","name":"刚果灯鱼","map":"晒鳞潭","png":"art/extra_06_01.png","type":"鱼类","order":1,"shape":"bream","base":"459989","fin":"f0a743","pattern":"neon"},{"kind":"extra_06_02","name":"倒游鲶","map":"晒鳞潭","png":"art/extra_06_02.png","type":"鱼类","order":2,"shape":"cat","base":"84745d","fin":"b39b6a","pattern":"cloud"},{"kind":"extra_06_03","name":"非洲蝴蝶鱼","map":"晒鳞潭","png":"art/extra_06_03.png","type":"鱼类","order":3,"shape":"wing","base":"806448","fin":"d6a655","pattern":"speck"},{"kind":"extra_06_04","name":"五彩凤凰鱼","map":"晒鳞潭","png":"art/extra_06_04.png","type":"鱼类","order":4,"shape":"bass","base":"4c927e","fin":"d43b61","pattern":"belly"},{"kind":"extra_06_05","name":"非洲刀鱼","map":"晒鳞潭","png":"art/extra_06_05.png","type":"鱼类","order":5,"shape":"knife","base":"655849","fin":"997f5e","pattern":"plain"},{"kind":"extra_06_06","name":"非洲龙鱼","map":"晒鳞潭","png":"art/extra_06_06.png","type":"鱼类","order":6,"shape":"dragon","base":"937b52","fin":"b18452","pattern":"scale"},{"kind":"extra_06_07","name":"尼罗河长须鲶","map":"晒鳞潭","png":"art/extra_06_07.png","type":"鱼类","order":7,"shape":"longcat","base":"665744","fin":"a67844","pattern":"spot"},{"kind":"extra_06_08","name":"非洲虎鱼","map":"晒鳞潭","png":"art/extra_06_08.png","type":"鱼类","order":8,"shape":"fang","base":"66888b","fin":"f94b29","pattern":"lines+fang"},{"kind":"extra_06_09","name":"非洲尖齿鲶","map":"晒鳞潭","png":"art/extra_06_09.png","type":"鱼类","order":9,"shape":"cat","base":"394c46","fin":"715646","pattern":"cloud"},{"kind":"extra_06_10","name":"长吻象鼻鱼","map":"晒鳞潭","png":"art/extra_06_10.png","type":"鱼类","order":10,"shape":"nose","base":"58473d","fin":"988257","pattern":"band"},{"kind":"extra_06_11","name":"坦噶尼喀六间鱼","map":"晒鳞潭","png":"art/extra_06_11.png","type":"鱼类","order":11,"shape":"bass","base":"8a9bc3","fin":"5795cf","pattern":"bars"},{"kind":"extra_06_12","name":"马拉维蓝斑马","map":"晒鳞潭","png":"art/extra_06_12.png","type":"鱼类","order":12,"shape":"bass","base":"207bbf","fin":"66b8ef","pattern":"zebra"},{"kind":"extra_06_13","name":"黄金慈鲷","map":"晒鳞潭","png":"art/extra_06_13.png","type":"鱼类","order":13,"shape":"bass","base":"e7a922","fin":"31394c","pattern":"line"},{"kind":"extra_06_14","name":"非洲鲤鲃","map":"晒鳞潭","png":"art/extra_06_14.png","type":"鱼类","order":14,"shape":"carp","base":"7a8e62","fin":"c6974b","pattern":"barb"},{"kind":"extra_06_15","name":"红宝石鱼","map":"晒鳞潭","png":"art/extra_06_15.png","type":"鱼类","order":15,"shape":"bass","base":"c74d37","fin":"e98243","pattern":"mosaic"},{"kind":"extra_07_01","name":"澳洲彩虹鱼","map":"倒悬滩","png":"art/extra_07_01.png","type":"鱼类","order":1,"shape":"bream","base":"419aa5","fin":"f59b37","pattern":"rainbow"},{"kind":"extra_07_02","name":"帝王彩虹鱼","map":"倒悬滩","png":"art/extra_07_02.png","type":"鱼类","order":2,"shape":"deep","base":"5e62ac","fin":"fa7e37","pattern":"neon"},{"kind":"extra_07_03","name":"澳洲鰕虎鱼","map":"倒悬滩","png":"art/extra_07_03.png","type":"鱼类","order":3,"shape":"goby","base":"93794d","fin":"e89b45","pattern":"saddles"},{"kind":"extra_07_04","name":"澳洲塘鳢","map":"倒悬滩","png":"art/extra_07_04.png","type":"鱼类","order":4,"shape":"goby","base":"665947","fin":"a17d43","pattern":"cloud"},{"kind":"extra_07_05","name":"澳洲玻璃鱼","map":"倒悬滩","png":"art/extra_07_05.png","type":"鱼类","order":5,"shape":"disk","base":"97bbbd","fin":"dbb465","pattern":"ribs"},{"kind":"extra_07_06","name":"澳洲尖吻鲈","map":"倒悬滩","png":"art/extra_07_06.png","type":"鱼类","order":6,"shape":"bass","base":"63887e","fin":"a6a18a","pattern":"scale"},{"kind":"extra_07_07","name":"鳗尾鲶","map":"倒悬滩","png":"art/extra_07_07.png","type":"鱼类","order":7,"shape":"longcat","base":"787751","fin":"9b8c5c","pattern":"plain"},{"kind":"extra_07_08","name":"长鳍鳗","map":"倒悬滩","png":"art/extra_07_08.png","type":"鱼类","order":8,"shape":"eel","base":"395447","fin":"b69658","pattern":"cloud"},{"kind":"extra_07_09","name":"墨累河鳟鳕","map":"倒悬滩","png":"art/extra_07_09.png","type":"鱼类","order":9,"shape":"bass","base":"4b7569","fin":"887347","pattern":"speck"},{"kind":"yabby","name":"淡水螯虾","map":"倒悬滩","png":"art/yabby.png","type":"非鱼类","order":10},{"kind":"extra_07_11","name":"澳洲溪鲈","map":"倒悬滩","png":"art/extra_07_11.png","type":"鱼类","order":11,"shape":"bass","base":"63794d","fin":"b3934e","pattern":"stripe"},{"kind":"extra_07_12","name":"澳洲鲱","map":"倒悬滩","png":"art/extra_07_12.png","type":"鱼类","order":12,"shape":"bream","base":"749da4","fin":"dca642","pattern":"target"},{"kind":"extra_07_13","name":"澳洲玉鲈","map":"倒悬滩","png":"art/extra_07_13.png","type":"鱼类","order":13,"shape":"deep","base":"487c62","fin":"8e9d74","pattern":"cloud"},{"kind":"extra_07_14","name":"澳洲沙鮻","map":"倒悬滩","png":"art/extra_07_14.png","type":"鱼类","order":14,"shape":"slim","base":"587b88","fin":"e5c276","pattern":"line"},{"kind":"extra_07_15","name":"斑点叉尾鲈","map":"倒悬滩","png":"art/extra_07_15.png","type":"鱼类","order":15,"shape":"carp","base":"99825a","fin":"e19856","pattern":"spot"},{"kind":"extra_08_01","name":"小黄鱼","map":"招手岬","png":"art/extra_08_01.png","type":"鱼类","order":1,"shape":"bream","base":"c79a42","fin":"f1b638","pattern":"gold"},{"kind":"extra_08_02","name":"鲳鱼","map":"招手岬","png":"art/extra_08_02.png","type":"鱼类","order":2,"shape":"disk","base":"8196a6","fin":"718ca1","pattern":"plain"},{"kind":"extra_08_03","name":"青花鱼","map":"招手岬","png":"art/extra_08_03.png","type":"鱼类","order":3,"shape":"tuna","base":"28638a","fin":"65839a","pattern":"tiger"},{"kind":"extra_08_04","name":"沙丁鱼","map":"招手岬","png":"art/extra_08_04.png","type":"鱼类","order":4,"shape":"minnow","base":"468896","fin":"b5c8ba","pattern":"spot"},{"kind":"extra_08_05","name":"竹荚鱼","map":"招手岬","png":"art/extra_08_05.png","type":"鱼类","order":5,"shape":"slim","base":"318b98","fin":"f2c648","pattern":"goldline"},{"kind":"extra_08_06","name":"石鲷","map":"招手岬","png":"art/extra_08_06.png","type":"鱼类","order":6,"shape":"deep","base":"a0a298","fin":"52606d","pattern":"bars"},{"kind":"extra_08_07","name":"鞍带石斑鱼","map":"招手岬","png":"art/extra_08_07.png","type":"鱼类","order":7,"shape":"grouper","base":"67624b","fin":"a59877","pattern":"saddles"},{"kind":"extra_08_08","name":"海鳗","map":"招手岬","png":"art/extra_08_08.png","type":"鱼类","order":8,"shape":"eel","base":"766e5d","fin":"a8a690","pattern":"fang"},{"kind":"swimmer","name":"梭子蟹","map":"招手岬","png":"art/swimmer.png","type":"非鱼类","order":9},{"kind":"mantis","name":"皮皮虾","map":"招手岬","png":"art/mantis.png","type":"非鱼类","order":10},{"kind":"octopus","name":"大章鱼","map":"招手岬","png":"art/octopus.png","type":"非鱼类","order":11},{"kind":"extra_08_12","name":"黄姑鱼","map":"招手岬","png":"art/extra_08_12.png","type":"鱼类","order":12,"shape":"bream","base":"927850","fin":"df9b41","pattern":"lines"},{"kind":"extra_08_13","name":"绿鳍马面鲀","map":"招手岬","png":"art/extra_08_13.png","type":"鱼类","order":13,"shape":"trigger","base":"598477","fin":"74aa76","pattern":"cloud"},{"kind":"extra_08_14","name":"鬼鲉","map":"招手岬","png":"art/extra_08_14.png","type":"鱼类","order":14,"shape":"goby","base":"9d523b","fin":"eb8341","pattern":"spikes+cloud"},{"kind":"extra_08_15","name":"黑鲪","map":"招手岬","png":"art/extra_08_15.png","type":"鱼类","order":15,"shape":"bass","base":"3d5265","fin":"64798c","pattern":"speck"},{"kind":"extra_09_01","name":"大西洋鲱鱼","map":"多嘴港","png":"art/extra_09_01.png","type":"鱼类","order":1,"shape":"slim","base":"427797","fin":"9faeba","pattern":"scale"},{"kind":"extra_09_02","name":"大西洋鲭鱼","map":"多嘴港","png":"art/extra_09_02.png","type":"鱼类","order":2,"shape":"tuna","base":"12688b","fin":"5797ac","pattern":"tiger"},{"kind":"extra_09_03","name":"黑线鳕","map":"多嘴港","png":"art/extra_09_03.png","type":"鱼类","order":3,"shape":"cod","base":"756f77","fin":"999099","pattern":"target"},{"kind":"extra_09_04","name":"欧洲海鲈","map":"多嘴港","png":"art/extra_09_04.png","type":"鱼类","order":4,"shape":"bass","base":"658799","fin":"9ba6af","pattern":"plain"},{"kind":"extra_09_05","name":"大西洋鲑","map":"多嘴港","png":"art/extra_09_05.png","type":"鱼类","order":5,"shape":"trout","base":"3c6178","fin":"8292a0","pattern":"speck"},{"kind":"extra_09_06","name":"剑鱼","map":"多嘴港","png":"art/extra_09_06.png","type":"鱼类","order":6,"shape":"sword","base":"20446a","fin":"346794","pattern":"plain"},{"kind":"extra_09_07","name":"蓝鲨","map":"多嘴港","png":"art/extra_09_07.png","type":"鱼类","order":7,"shape":"shark","base":"215b99","fin":"457dbd","pattern":"plain"},{"kind":"extra_09_08","name":"大西洋庸鲽","map":"多嘴港","png":"art/extra_09_08.png","type":"鱼类","order":8,"shape":"flat","base":"776851","fin":"b29257","pattern":"speck"},{"kind":"blueCrab","name":"蓝蟹","map":"多嘴港","png":"art/blueCrab.png","type":"非鱼类","order":9},{"kind":"extra_09_10","name":"大西洋狼鱼","map":"多嘴港","png":"art/extra_09_10.png","type":"鱼类","order":10,"shape":"wolf","base":"495269","fin":"7a7892","pattern":"bars+fang"},{"kind":"extra_09_11","name":"大西洋鲣","map":"多嘴港","png":"art/extra_09_11.png","type":"鱼类","order":11,"shape":"tuna","base":"285586","fin":"5a8b9e","pattern":"slash"},{"kind":"extra_09_12","name":"高体鰤","map":"多嘴港","png":"art/extra_09_12.png","type":"鱼类","order":12,"shape":"tuna","base":"347a8e","fin":"ebc344","pattern":"goldline"},{"kind":"extra_09_13","name":"羊头鲷","map":"多嘴港","png":"art/extra_09_13.png","type":"鱼类","order":13,"shape":"deep","base":"8b9ca0","fin":"484b5b","pattern":"bars"},{"kind":"extra_09_14","name":"军曹鱼","map":"多嘴港","png":"art/extra_09_14.png","type":"鱼类","order":14,"shape":"pike","base":"565b4d","fin":"746c5a","pattern":"band"},{"kind":"extra_09_15","name":"大西洋角鲨","map":"多嘴港","png":"art/extra_09_15.png","type":"鱼类","order":15,"shape":"shark","base":"596c77","fin":"7e878b","pattern":"pearl"},{"kind":"extra_10_01","name":"飞鱼","map":"打盹岛","png":"art/extra_10_01.png","type":"鱼类","order":1,"shape":"wing","base":"287896","fin":"70b3db","pattern":"line"},{"kind":"extra_10_02","name":"鲣鱼","map":"打盹岛","png":"art/extra_10_02.png","type":"鱼类","order":2,"shape":"tuna","base":"24557d","fin":"577893","pattern":"lowerlines"},{"kind":"extra_10_03","name":"黄高鳍刺尾鱼","map":"打盹岛","png":"art/extra_10_03.png","type":"鱼类","order":3,"shape":"tang","base":"eaae17","fin":"f9ce2c","pattern":"plain"},{"kind":"extra_10_04","name":"鼻鱼","map":"打盹岛","png":"art/extra_10_04.png","type":"鱼类","order":4,"shape":"horn","base":"438f95","fin":"e69343","pattern":"line"},{"kind":"extra_10_05","name":"蝴蝶鱼","map":"打盹岛","png":"art/extra_10_05.png","type":"鱼类","order":5,"shape":"disk","base":"e9b430","fin":"383e53","pattern":"mask"},{"kind":"extra_10_06","name":"长鳍金枪鱼","map":"打盹岛","png":"art/extra_10_06.png","type":"鱼类","order":6,"shape":"tuna","base":"233f68","fin":"637d98","pattern":"wing"},{"kind":"extra_10_07","name":"巨型牛港鲹","map":"打盹岛","png":"art/extra_10_07.png","type":"鱼类","order":7,"shape":"jack","base":"536879","fin":"718894","pattern":"plain"},{"kind":"extra_10_08","name":"刺鲅","map":"打盹岛","png":"art/extra_10_08.png","type":"鱼类","order":8,"shape":"pike","base":"28658c","fin":"5a8aa8","pattern":"bars"},{"kind":"extra_10_09","name":"双髻鲨","map":"打盹岛","png":"art/extra_10_09.png","type":"鱼类","order":9,"shape":"hammer","base":"546d76","fin":"608793","pattern":"plain"},{"kind":"extra_10_10","name":"虎鲨","map":"打盹岛","png":"art/extra_10_10.png","type":"鱼类","order":10,"shape":"shark","base":"536963","fin":"6e877b","pattern":"tiger"},{"kind":"squid","name":"鱿鱼","map":"打盹岛","png":"art/squid.png","type":"非鱼类","order":11},{"kind":"extra_10_12","name":"月亮鱼","map":"打盹岛","png":"art/extra_10_12.png","type":"鱼类","order":12,"shape":"disk","base":"407897","fin":"e24532","pattern":"pearl"},{"kind":"extra_10_13","name":"彩虹鰤","map":"打盹岛","png":"art/extra_10_13.png","type":"鱼类","order":13,"shape":"jack","base":"526bac","fin":"f9b833","pattern":"rainbow"},{"kind":"extra_10_14","name":"蓝鳍鲹","map":"打盹岛","png":"art/extra_10_14.png","type":"鱼类","order":14,"shape":"jack","base":"4a997e","fin":"1895d2","pattern":"mosaic"},{"kind":"extra_10_15","name":"棘鳞蛇鲭","map":"打盹岛","png":"art/extra_10_15.png","type":"鱼类","order":15,"shape":"fang","base":"424458","fin":"62566d","pattern":"fang"},{"kind":"extra_11_01","name":"蓝倒吊","map":"挠痒礁","png":"art/extra_11_01.png","type":"鱼类","order":1,"shape":"tang","base":"1959cc","fin":"f8c525","pattern":"palette"},{"kind":"extra_11_02","name":"角镰鱼","map":"挠痒礁","png":"art/extra_11_02.png","type":"鱼类","order":2,"shape":"banner","base":"efe4b2","fin":"efb539","pattern":"bars"},{"kind":"extra_11_03","name":"黄箱鲀","map":"挠痒礁","png":"art/extra_11_03.png","type":"鱼类","order":3,"shape":"box","base":"ebab21","fin":"f7c536","pattern":"spot"},{"kind":"extra_11_04","name":"火焰神仙鱼","map":"挠痒礁","png":"art/extra_11_04.png","type":"鱼类","order":4,"shape":"angel","base":"de3b21","fin":"255bc4","pattern":"bars"},{"kind":"extra_11_05","name":"天狗吊","map":"挠痒礁","png":"art/extra_11_05.png","type":"鱼类","order":5,"shape":"horn","base":"63868c","fin":"f4a531","pattern":"mask"},{"kind":"extra_11_06","name":"裸胸鳝","map":"挠痒礁","png":"art/extra_11_06.png","type":"鱼类","order":6,"shape":"eel","base":"725833","fin":"e4af4c","pattern":"pearl+fang"},{"kind":"extra_11_07","name":"石头鱼","map":"挠痒礁","png":"art/extra_11_07.png","type":"鱼类","order":7,"shape":"goby","base":"6e5942","fin":"916945","pattern":"spikes+cloud"},{"kind":"extra_11_08","name":"豹纹鲨","map":"挠痒礁","png":"art/extra_11_08.png","type":"鱼类","order":8,"shape":"shark","base":"9b824e","fin":"d0b178","pattern":"spot"},{"kind":"extra_11_09","name":"隆头鹦哥鱼","map":"挠痒礁","png":"art/extra_11_09.png","type":"鱼类","order":9,"shape":"parrot","base":"269c91","fin":"51bab2","pattern":"scale"},{"kind":"extra_11_10","name":"巨型石斑鱼","map":"挠痒礁","png":"art/extra_11_10.png","type":"鱼类","order":10,"shape":"grouper","base":"565748","fin":"827958","pattern":"cloud"},{"kind":"extra_11_11","name":"蓝点石斑鱼","map":"挠痒礁","png":"art/extra_11_11.png","type":"鱼类","order":11,"shape":"grouper","base":"c34b35","fin":"f58d3b","pattern":"mosaic"},{"kind":"extra_11_12","name":"斜带蝴蝶鱼","map":"挠痒礁","png":"art/extra_11_12.png","type":"鱼类","order":12,"shape":"disk","base":"e3c354","fin":"f09233","pattern":"slash+mask"},{"kind":"extra_11_13","name":"东方甜唇鱼","map":"挠痒礁","png":"art/extra_11_13.png","type":"鱼类","order":13,"shape":"deep","base":"89979d","fin":"f3c62c","pattern":"lines+spot"},{"kind":"extra_11_14","name":"红海骑士吊","map":"挠痒礁","png":"art/extra_11_14.png","type":"鱼类","order":14,"shape":"tang","base":"367899","fin":"f57a28","pattern":"lines"},{"kind":"extra_11_15","name":"孔雀锦鱼","map":"挠痒礁","png":"art/extra_11_15.png","type":"鱼类","order":15,"shape":"wrasse","base":"269b89","fin":"f45174","pattern":"rainbow"},{"kind":"extra_12_01","name":"澳洲黑鲷","map":"退货湾","png":"art/extra_12_01.png","type":"鱼类","order":1,"shape":"deep","base":"c67c70","fin":"db876b","pattern":"mosaic"},{"kind":"extra_12_02","name":"新西兰竹荚鱼","map":"退货湾","png":"art/extra_12_02.png","type":"鱼类","order":2,"shape":"slim","base":"578c8d","fin":"eacf53","pattern":"goldline"},{"kind":"extra_12_03","name":"蓝眼鱼","map":"退货湾","png":"art/extra_12_03.png","type":"鱼类","order":3,"shape":"bass","base":"526d89","fin":"7294bc","pattern":"iris"},{"kind":"extra_12_04","name":"红鲂鮄","map":"退货湾","png":"art/extra_12_04.png","type":"鱼类","order":4,"shape":"goby","base":"be503d","fin":"328eb0","pattern":"wing"},{"kind":"extra_12_05","name":"长尾鳕","map":"退货湾","png":"art/extra_12_05.png","type":"鱼类","order":5,"shape":"knife","base":"50677a","fin":"90aabc","pattern":"line"},{"kind":"extra_12_06","name":"黄尾鰤","map":"退货湾","png":"art/extra_12_06.png","type":"鱼类","order":6,"shape":"jack","base":"367b87","fin":"e7ba38","pattern":"goldline"},{"kind":"extra_12_07","name":"银鲹","map":"退货湾","png":"art/extra_12_07.png","type":"鱼类","order":7,"shape":"jack","base":"74929a","fin":"9fb6b5","pattern":"scale"},{"kind":"extra_12_08","name":"七鳃鲨","map":"退货湾","png":"art/extra_12_08.png","type":"鱼类","order":8,"shape":"shark","base":"756f5d","fin":"978b73","pattern":"speck+seven"},{"kind":"extra_12_09","name":"尖吻鲭鲨","map":"退货湾","png":"art/extra_12_09.png","type":"鱼类","order":9,"shape":"shark","base":"244c74","fin":"47769e","pattern":"plain"},{"kind":"cuttlefish","name":"墨鱼","map":"退货湾","png":"art/cuttlefish.png","type":"非鱼类","order":10},{"kind":"extra_12_11","name":"澳洲斑点鳐","map":"退货湾","png":"art/extra_12_11.png","type":"鱼类","order":11,"shape":"ray","base":"887b62","fin":"b4976c","pattern":"speck"},{"kind":"extra_12_12","name":"澳洲扁头鲬","map":"退货湾","png":"art/extra_12_12.png","type":"鱼类","order":12,"shape":"goby","base":"af7358","fin":"f3ac53","pattern":"pearl"},{"kind":"extra_12_13","name":"南澳长吻鱚","map":"退货湾","png":"art/extra_12_13.png","type":"鱼类","order":13,"shape":"slim","base":"437887","fin":"f4ca42","pattern":"stripe"},{"kind":"extra_12_14","name":"澳洲青衣","map":"退货湾","png":"art/extra_12_14.png","type":"鱼类","order":14,"shape":"wrasse","base":"247f8b","fin":"4476ba","pattern":"belly"},{"kind":"extra_12_15","name":"新西兰海鲈","map":"退货湾","png":"art/extra_12_15.png","type":"鱼类","order":15,"shape":"bass","base":"376783","fin":"659ec2","pattern":"line"},{"kind":"extra_13_01","name":"北极杜父鱼","map":"冻醒洋","png":"art/extra_13_01.png","type":"鱼类","order":1,"shape":"goby","base":"71615d","fin":"b2815a","pattern":"spikes+spot"},{"kind":"extra_13_02","name":"白令狼鱼","map":"冻醒洋","png":"art/extra_13_02.png","type":"鱼类","order":2,"shape":"wolf","base":"4f657b","fin":"6d82a0","pattern":"bars+fang"},{"kind":"extra_13_03","name":"南极银鱼","map":"冻醒洋","png":"art/extra_13_03.png","type":"鱼类","order":3,"shape":"slim","base":"799bb7","fin":"b6d3df","pattern":"plain"},{"kind":"extra_13_04","name":"深海狮子鱼","map":"冻醒洋","png":"art/extra_13_04.png","type":"鱼类","order":4,"shape":"goby","base":"c89699","fin":"edb9aa","pattern":"plain"},{"kind":"extra_13_05","name":"南极鳚鱼","map":"冻醒洋","png":"art/extra_13_05.png","type":"鱼类","order":5,"shape":"eel","base":"736a5b","fin":"b5a274","pattern":"saddles"},{"kind":"extra_13_06","name":"南方睡鲨","map":"冻醒洋","png":"art/extra_13_06.png","type":"鱼类","order":6,"shape":"shark","base":"414854","fin":"667381","pattern":"plain"},{"kind":"extra_13_07","name":"裸盖鱼","map":"冻醒洋","png":"art/extra_13_07.png","type":"鱼类","order":7,"shape":"cod","base":"333f4d","fin":"657482","pattern":"plain"},{"kind":"extra_13_08","name":"太平洋庸鲽","map":"冻醒洋","png":"art/extra_13_08.png","type":"鱼类","order":8,"shape":"flat","base":"596254","fin":"999368","pattern":"cloud"},{"kind":"extra_13_09","name":"斑点狼鱼","map":"冻醒洋","png":"art/extra_13_09.png","type":"鱼类","order":9,"shape":"wolf","base":"79807b","fin":"999489","pattern":"spot+fang"},{"kind":"extra_13_10","name":"北极白鲑","map":"冻醒洋","png":"art/extra_13_10.png","type":"鱼类","order":10,"shape":"sail","base":"5d7a93","fin":"9e6375","pattern":"speck"},{"kind":"extra_13_11","name":"狭鳕","map":"冻醒洋","png":"art/extra_13_11.png","type":"鱼类","order":11,"shape":"cod","base":"647468","fin":"99a58b","pattern":"cloud"},{"kind":"extra_13_12","name":"北极鲽","map":"冻醒洋","png":"art/extra_13_12.png","type":"鱼类","order":12,"shape":"flat","base":"938261","fin":"dbc27b","pattern":"pearl"},{"kind":"extra_13_13","name":"鳄冰鱼","map":"冻醒洋","png":"art/extra_13_13.png","type":"鱼类","order":13,"shape":"pike","base":"667c86","fin":"303e51","pattern":"saddles"},{"kind":"extra_13_14","name":"大理石南极鱼","map":"冻醒洋","png":"art/extra_13_14.png","type":"鱼类","order":14,"shape":"bass","base":"798472","fin":"ba9460","pattern":"cloud"},{"kind":"extra_13_15","name":"北方长尾鳕","map":"冻醒洋","png":"art/extra_13_15.png","type":"鱼类","order":15,"shape":"knife","base":"555865","fin":"797c94","pattern":"speck"},{"kind":"spiderCrab","name":"日本蜘蛛蟹","map":"招手岬","rank":"传说","displayScale":3.5,"giant":true,"type":"非鱼类","order":16,"png":"art/spiderCrab.png"},{"kind":"kingCrab","name":"帝王蟹","map":"冻醒洋","rank":"史诗","displayScale":2.5,"giant":true,"type":"非鱼类","order":16,"png":"art/kingCrab.png"},{"kind":"snowCrab","name":"雪蟹","map":"冻醒洋","rank":"稀有","displayScale":1.9,"giant":true,"type":"非鱼类","order":17,"png":"art/snowCrab.png"},{"kind":"tasCrab","name":"塔斯马尼亚巨蟹","map":"退货湾","rank":"传说","displayScale":3,"giant":true,"type":"非鱼类","order":16,"png":"art/tasCrab.png"},{"kind":"american","name":"美洲大龙虾","map":"多嘴港","rank":"史诗","displayScale":2.4,"giant":true,"type":"非鱼类","order":16,"png":"art/american.png"},{"kind":"spiny","name":"锦绣龙虾","map":"挠痒礁","rank":"史诗","displayScale":2.2,"giant":true,"type":"非鱼类","order":16,"png":"art/spiny.png"},{"kind":"riverGiant","name":"塔斯马尼亚巨型淡水龙虾","map":"倒悬滩","rank":"传说","displayScale":2.8,"giant":true,"type":"非鱼类","order":16,"png":"art/riverGiant.png"},{"kind":"colossal","name":"大王酸浆鱿","map":"冻醒洋","rank":"传说","displayScale":4,"giant":true,"type":"非鱼类","order":18,"png":"art/colossal.png"}];
function giant(ctx,kind,width,shadow=false,t=0){
ctx.save()
const s=width/400
ctx.scale(s,s)
function p(c,...a){ctx.fillStyle=shadow?'#163843': '#'+c;ctx.beginPath();for(let i=0;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);ctx.closePath();ctx.fill()}
function dot(c,x,y,r){ctx.fillStyle=shadow?'#163843':'#'+c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function arm(points,colors){
let edges=points.map(([x,y,w],i)=>{
let [a,b]=points[i-1]||points[i],[c,d]=points[i+1]||points[i],k=w/Math.hypot(c-a,d-b)
return [[x+(d-b)*k,y-(c-a)*k],[x,y],[x-(d-b)*k,y+(c-a)*k]]})
for(let i=1;i<edges.length;i++){
let [a,b,c]=edges[i-1],[d,e,f]=edges[i]
p(colors[0],...a,...d,...f,...c)
p(colors[1],...a,...d,...e,...b)
p(colors[2],...a,...e,...b)
}}

const J=kind==='spiderCrab',K=kind==='kingCrab',S=kind==='snowCrab'
function mirror(f){for(let side of [-1,1]){ctx.save();ctx.scale(side,1);f(side);ctx.restore()}}
if(J){
 // 日本蜘蛛蟹正面略俯视。步足由内向外收细，关节共用端点。
 const shell='9d3926',rust='ce5731',light='eb8650',ivory='f6d7a4',dark='4b2024'
 const detail=!shadow&&width>=170
 function segment(x,y,X,Y,w,W,seed){
  const len=Math.hypot(X-x,Y-y)
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x))
  p(dark,-w*.55,0,0,-w,len*.84,-W,len,-W*1.23,len+W*.6,0,len,W,len*.36,w,0,w)
  p(shell,0,-w,len*.8,-W,len,-W,len,W*.55,len*.55,w*.8,0,w*.6)
  p(rust,0,-w,len*.9,-W,len,W*.15,len*.42,0,0,w*.4)
  p(light,0,-w,len*.75,-W,len*.38,-w*.48,0,1)
  if(!shadow){
   for(let j=0;j<(detail?6:2);j++){
    const u=.1+((seed*13+j*31)%79)/100,a=u*len,b=w+(W-w)*u,r=b*(.39+.26*Math.cos(j*9+seed))
    p(j%3?'f3c592':ivory,a-r*1.7,-b*.6,a,-b,a+2*r,-b*.8,a+r,-b*.32,a-r*.41,r*.23)
   }
   p(ivory,len*.85,-W,len*.97,-W,len*.92,W*.45,len*.84,W*.13)
  }
  ctx.restore()
 }
 function joint(x,y,r){
  dot(dark,x,y,r);dot(rust,x,y-1,r*.86)
  p(ivory,x-r*.78,y,x-r*.36,y-r*.94,x+r*.55,y-r*.66,x+r*.16,y-r*.15)
 }
 // 远侧步足先画，各节随屈伸联动。
 const legs=[[66,-93,103,-15,99,48,85,86],[98,-109,140,-21,137,52,117,100],[134,-92,170,-7,164,64,145,113],[160,-61,192,20,184,79,167,121]]
 mirror(side=>{
  for(let i=0;i<4;i++){
   const phase=t*1.15+side*1.7+i*1.6,sway=Math.sin(phase),bend=Math.cos(phase)
   let [x,y,u,v,e,f,g,k]=legs[i]
   x+=sway*3;y+=side*4+2*bend;u+=sway*4;v+=bend*5;e+=sway*6;f+=bend*5;g+=sway*8;k+=bend*7
   const a=23+i*3,b=-10+i*7,w=4.1+i*.54
   segment(a,b,x,y,w+2,w,i+3)
   segment(x,y,u,v,w,w*.75,i+7)
   segment(u,v,e,f,w*.78,w*.5,i+1)
   joint(x,y,w*1.14);joint(u,v,w*.91);joint(e,f,w*.66)
   const q=(e+g)*.5+3,r=(f+k)*.5
   p(dark,e-2,f,e+3,f,q+1,r,g,k,q-2,r)
   p(light,e-2,f,e+2,f,q,r,g+(q-g)*.42,k-(k-r)*.42,q-2,r)
  }
 })
 // 梨形背甲、两侧鳃区和腹面分节。
 p(dark,-43,-4,-36,-24,-16,-34,12,-35,34,-25,44,-1,37,22,18,37,-14,37,-34,25)
 for(let i=0;i<3;i++){
  let x=35-i*5,y=12+i*7
  p('ac563c',-x,y,x,y,x-4,y+8,0,y+12,-x+4,y+8)
  p('e8b080',-x,y,-5,y+4,x,y,x-3,y+3,2,y+7,-x+3,y+3)
 }
 mirror(side=>{
  p(shell,0,-34,18,-33,33,-24,42,-6,37,12,21,21,0,20)
  p(rust,0,-31,23,-30,38,-13,29,3,15,11,0,9)
  p(light,0,-32,18,-33,32,-23,22,-20,13,-12,0,-17)
  p('b4462a',0,-20,12,-21,18,-8,11,6,0,15)
  p('ee995e',0,-21,11,-17,7,-6,0,-2)
  p('e98246',18,-8,33,-19,40,-5,30,4,16,6)
  p('742729',13,13,21,4,37,2,34,13,23,20)
  for(const [x,y,r] of [[7,-31,3],[18,-27,3],[30,-21,2],[38,-12,2.5],[41,-4,2],[27,-9,4],[20,-3,2],[32,-1,2],[8,-14,3],[4,-4,2],[36,8,2],[12,2,2]]){
   dot(shell,x,y,r);dot('f2b979',x,y-1,r*.74)
   if(detail)dot(ivory,x-.5,y-1.6,r*.42)
  }
  // 短眼柄、额角、口器
  p('7c3429',2,13,17,11,13,24,6,31,0,25)
  p('e8a06a',1,16,13,15,8,20,5,28,2,22)
  p('ecab74',13,9,25,10,25,16,12,14)
  dot(dark,24,12,4.7);dot('191b24',24,12,3.8);dot('ebc295',23,10.5,1.1)
  p('6d2924',1,1,11,4,8,13,5,20,2,12)
  p('f5bc82',1,1,8,4,6,11,5,20,3,10)
 })
 // 长螯足向前折回，掌部狭长，活动指独立开合。
 mirror(side=>{
  const a=t*1.34+side*1.7,x=116+7*Math.sin(a),y=side*8+10*Math.cos(a)
  const u=90+6*Math.sin(a+.6),v=66+side*9+6*Math.cos(a)
  segment(38,19,x,y,8,6.6,side+4);segment(x,y,u,v,7,5,8)
  joint(38,19,6);joint(x,y,7.6);joint(u,v,5.7)
  ctx.save();ctx.translate(u,v);ctx.rotate(.14*side+.11*Math.sin(a))
  p(dark,5,1,-4,16,-24,33,-35,36,-43,27,-29,13,-8,-4)
  p(rust,4,0,-9,16,-29,31,-42,26,-29,14,-7,-4)
  p('ed9862',-2,-2,-27,20,-39,25,-28,13,-8,-4)
  p(ivory,-8,4,-16,9,-20,17,-12,12)
  p('a84730',-22,30,-41,45,-58,49,-66,44,-49,42,-36,29)
  p(ivory,-31,35,-47,46,-61,46,-51,42,-36,29)
  ctx.translate(-37,24);ctx.rotate(.16+.18*Math.sin(a*1.7))
  p(shell,6,-6,-9,-3,-24,4,-32,17,-20,10,1,6,7,3)
  p(ivory,3,-5,-10,-2,-24,4,-32,17,-21,7,-5,4)
  ctx.restore()
 })
 }else if(K){
 // 红帝王蟹，正面稍俯视。三对外露步足，右螯在画面左边。
 const wine='6b2030',red='aa3332',copper='d65a3c',cream='f4c789',ink='321828'
 function thorn(x,y,r,height,lean=0){
  p(wine,x-r,y,x+lean,y-height,x+r,y,x,y+r*.7)
  p(copper,x-r,y,x+lean,y-height,x,y+1)
  p(cream,x+lean,y-height,x+lean*.6-r*.43,y-height*.5,x+lean*.6+r*.26,y-height*.53)
 }
 function shellLeg(x,y,X,Y,w,z){
  const n=Math.hypot(X-x,Y-y)
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x))
  p(ink,-w*.6,0,0,-w,n,-z,n+z*.5,0,n,z,0,w)
  p(wine,0,-w,n,-z,n,z*.72,0,w*.8)
  p(red,0,-w,n*.83,-z,n,0,n*.35,w*.31,0,w*.55)
  p(copper,0,-w,n*.83,-z,n*.42,-w*.36,0,-w*.12)
  p('e89966',n*.06,w*.56,n*.61,w*.29,n*.9,z*.52,n*.36,w*.7)
  p(cream,n*.76,-z,n*.9,-z,n*.82,z*.3,n*.74,0)
  for(let j=1;j<=4;j++)thorn(n*j*.175,-w*.7,w*.27,w*(j%2?.88:.56),w*.3)
  dot(wine,n,0,z*1.08);dot(copper,n,-1,z*.81);dot(cream,n-2,-z*.34,z*.38)
  ctx.restore()
 }
 mirror(side=>{
  const poses=[[94,-91,137,-41,140,34,121,77],[130,-68,166,-10,165,63,147,108],[156,-30,186,25,178,90,153,127]]
  poses.forEach(([x,y,u,v,e,f,g,k],i)=>{
   const phase=t*1.35+i*1.9+side,w=10+i*1.4,sway=Math.sin(phase),lift=Math.cos(phase)
   x+=3*sway;y+=lift*4;u+=3*sway;v+=5*lift;e+=4*sway;f+=lift*6;g+=8*sway;k+=lift*7
   shellLeg(43,16*i-19,x,y,w+3,w)
   shellLeg(x,y,u,v,w,w*.86)
   shellLeg(u,v,e,f,w*.85,w*.49)
   p(ink,e-5,f,e+6,f,e-1,f+17,g,k,e-9,f+15)
   p(copper,e-5,f,e+2,f,e-4,f+16,g,k,e-10,f+16)
   p(cream,e-5,f,e,f,e-8,f+14)
  })
 })
 // 额角、鳃区隆起与分节腹甲
 p(ink,-73,-9,-54,-46,-29,-61,25,-61,58,-44,74,-6,65,31,33,54,0,59,-38,53,-64,27)
 mirror(()=>{
  p(wine,0,-59,39,-54,68,-23,71,8,52,34,0,44)
  p(red,0,-59,35,-53,53,-41,68,-15,40,6,0,16)
  p(copper,0,-59,32,-54,55,-34,27,-41,0,-34)
  p('832330',0,-30,22,-42,39,-23,27,5,0,19)
  p('c84c38',0,-46,22,-37,19,-15,0,8)
  p('d06348',29,-21,48,-35,65,-13,43,2)
  p('a93b32',33,4,65,-11,57,9,43,18)
  p('511b2c',0,27,41,18,68,7,50,31,0,46)
  for(let i=0;i<3;i++){
   const x=50-i*9,y=28+8*i
   p('ac5445',0,y+3,x,y-7,x-4,y,0,y+12)
   p('edb17f',0,y+6,x-2,y-3,x-6,y+1,0,y+10)
  }
  for(const [x,y,r,z,l] of [[10,-53,6,17,1],[27,-49,7,21,4],[45,-41,7,18,6],[57,-28,7,19,10],[66,-13,7,14,11],[69,1,6,9,12],[12,-32,8,17,1],[29,-23,6,13,4],[47,-15,8,19,6],[35,-4,6,13,4],[10,-4,7,15,1],[57,1,5,10,4]])thorn(x,y,r,z,l)
  if(!shadow)for(let i=0;i<27;i++)dot(i%3?'832436':'e99769',5+i*23%45,-41+(i*17%47),1+i%3*.42)
  p(wine,8,14,21,7,48,6,45,19,21,22)
  p('da8051',14,12,38,10,40,16,21,19)
  dot(ink,38,13,5.6);dot('100f1a',38,13,4.3);dot('e6ccb1',36,11,1.4)
  p(wine,0,12,22,24,16,40,0,49)
  p('c85c40',3,21,18,26,15,40,5,44)
  p('f0ba85',7,25,15,26,11,36,4,44)
  p('ab5539',12,19,22,22,34,46,20,27)
  p(wine,0,1,13,8,6,22,0,31)
  p(copper,0,1,8,9,0,26)
 })
 // 螯掌内收，活动指绕掌缘开合。
 mirror(side=>{
  const big=side<0,phase=t*1.5+side*1.6,x=121+4*Math.cos(phase),y=32+6*Math.sin(phase)
  const u=99+5*Math.cos(phase),v=64+8*Math.sin(phase)
  shellLeg(51,22,x,y,16,12);shellLeg(x,y,u,v,13,11)
  ctx.save();ctx.translate(u,v);ctx.rotate(.1*Math.sin(phase));ctx.scale(big?1:.84,big?1:.72)
  p(ink,11,-4,8,21,-13,41,-43,43,-60,27,-54,5,-23,-11)
  p(wine,10,-3,5,19,-18,38,-45,38,-58,22,-42,0,-22,-10)
  p(red,8,-1,-13,26,-46,33,-56,16,-38,-3,-14,-9)
  p(copper,3,-3,-29,12,-55,16,-39,-3,-12,-9)
  p('ed9860',-3,-4,-27,4,-46,4,-18,-9)
  for(let i=0;i<4;i++)thorn(-9-i*11,-4+i*1.5,4,8+i%2*4,-3)
  p('e0a174',-19,32,-50,31,-68,37,-84,29,-75,42,-56,47,-31,42)
  p(ink,-84,29,-75,42,-62,46,-65,37)
  ctx.translate(-47,13);ctx.rotate(.12+.22*Math.sin(phase*1.3))
  p('e8a36c',6,-9,-14,-7,-31,0,-39,13,-18,9,1,13,9,4)
  p(cream,6,-9,-13,-7,-28,0,-8,-1)
  p(ink,-26,-2,-38,6,-39,15,-30,11,-21,8)
  ctx.restore()
 })
}else if(S){
 // 雪蟹：扁长的节肢、短后足和浅色腹甲。两侧分相摆动。
 const shade='53353a',brown='93503e',rust='bd704d',sand='dfa978',milk='f9e0bd'
 function segment(x,y,u,v,w,z){
  const len=Math.hypot(u-x,v-y)
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v-y,u-x))
  p(shade,-w*.4,0,0,-w,len*.67,-z*1.18,len,-z,len+z*.5,0,len,z,len*.38,w,0,w)
  p(rust,0,-w,len*.6,-z*1.16,len,-z,len,0,len*.29,w*.32,0,w*.62)
  p(sand,2,-w,len*.67,-z,len*.45,-z*.28,0,0)
  p(milk,0,w*.28,len*.42,0,len*.92,-z*.32,len,z*.59,len*.34,w*.8,0,w*.7)
  p(brown,len*.76,-z,len*.94,-z,len*.81,z*.24)
  dot(shade,len,0,z*1.09);dot(sand,len,-.6,z*.85)
  p(milk,len-z*.76,0,len,-z*.9,len+z*.63,-z*.29,len,0)
  ctx.restore()
 }
 mirror(side=>{
  const legs=[[67,-85,97,-80,121,-54,130,-24],[110,-79,151,-46,171,-7,176,25],[139,-50,178,-9,187,41,181,80],[147,-13,166,31,158,82,136,118]]
  legs.forEach(([x,y,u,v,e,f,g,k],i)=>{
   const phase=t*1.28+side*1.9+i*1.47,dx=Math.sin(phase),dy=Math.cos(phase),w=5+i*.98
   x+=dx*3;y+=dy*4;u+=4*dx;v+=dy*5;e+=dx*5;f+=dy*6;g+=dx*8;k+=dy*8
   segment(30,-19+i*11,x,y,w+2,w)
   segment(x,y,u,v,w,w*.86)
   segment(u,v,e,f,w*.92,w*.53)
   p(shade,e-3,f,e+4,f,e+2,f+14,g,k,e-4,f+12)
   p(sand,e-3,f,e+2,f,e-1,f+14,g,k,e-4,f+12)
  })
 })
 // 背甲上的浅沟和两排颗粒
 p(shade,-53,1,-46,-25,-28,-39,0,-44,28,-39,46,-25,53,1,43,24,21,40,0,43,-21,40,-43,24)
 mirror(()=>{
  p(brown,0,-42,28,-38,44,-24,53,2,41,21,0,36)
  p(rust,0,-42,26,-38,46,-20,48,4,30,18,0,22)
  p(sand,0,-41,25,-38,38,-24,21,-29,0,-20)
  p('cf865c',0,-25,12,-31,23,-16,13,-2,0,9)
  p('a75e45',17,-29,28,-13,13,6,20,-13)
  p('e4ab77',26,-15,39,-20,49,-3,39,5,17,6)
  p('ac6044',18,8,50,-3,44,11,30,15)
  for(let j=0;j<8;j++){
   const x=4+j*6,y=-40+x*x*.013
   dot(brown,x,y,2.4);dot(milk,x,y-1,1.5)
   if(!shadow)dot('874435',x*.81,y+8+j%3*4,1.3)
  }
  for(let j=0;j<3;j++){
   const x=44-j*8,y=21+j*6
   p(sand,0,y,x,y-8,x-4,y,0,y+9)
   p(milk,0,y+4,x,y-6,x-4,y-2,0,y+7)
  }
  p(brown,0,9,20,14,11,32,0,37)
  p(milk,2,14,14,16,6,29)
  p(sand,14,7,28,7,29,13,12,14)
  dot(shade,26,10,4.4);dot('221f26',26,10,3.5);dot(milk,25,9,1)
  p('ac644b',0,-3,10,2,6,17,0,12)
  p('efbe89',0,-3,5,1,6,17,0,10)
 })
 // 短螯前伸，活动指围绕掌缘转动。
 mirror(side=>{
  const a=t*1.57+side*2.2,x=101+4*Math.cos(a),y=33+6*Math.sin(a)
  const u=83+5*Math.cos(a),v=71+7*Math.sin(a)
  segment(40,20,x,y,11,9);segment(x,y,u,v,9,8)
  ctx.save();ctx.translate(u,v);ctx.rotate(.12*Math.sin(a))
  p(shade,6,0,2,15,-19,28,-41,25,-45,13,-34,0,-14,-7)
  p(rust,5,1,-8,15,-35,24,-44,13,-31,0,-13,-6)
  p(sand,2,-1,-18,8,-43,13,-30,0,-14,-6)
  p(milk,-2,13,-16,25,-39,23,-64,29,-74,24,-53,21,-29,17)
  p(brown,-74,24,-66,30,-58,28,-64,24)
  ctx.translate(-36,11);ctx.rotate(.1+.19*Math.sin(a*1.33))
  p(brown,4,-6,-13,-6,-31,0,-39,9,-15,6,3,7)
  p(milk,2,-5,-15,-4,-32,1,-28,5,-12,4,3,6)
  ctx.restore()
 })
}else if(kind==='tasCrab'){
const [d,b,m,h,l]='361d20 903829 bd5943 e79e7a ffe0ba'.split(' ')
function spike(x,y,w,z,c=h){p(b,x-w,y,x+w,y,x+w*.5,y-z);p(c,x-w,y,x,y+1,x+w*.5,y-z)}
function bone(x,y,X,Y,w,W,c=m){
ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x));let a=Math.hypot(X-x,Y-y)
p(d,-w,0,0,-w,a,-W,a+W,0,a,W,0,w)
p(c,0,-w,a,-W,a,W*.36,0,w*.45)
p(h,0,-w,a*.83,-W,a*.2,-w*.34)
p(b,0,w*.45,a,W*.36,a,W,0,w)
p(l,a*.68,-W,a*.82,-W,a*.73,W*.38,a*.64,W*.4)
ctx.restore()}
let a=89
ctx.translate(0,8)
mirror(side=>{
for(let i=3;i>=0;i--){
let [x,y,u,v,e,f]= ([[146,-18,176,38,168,98],[143,14,156,78,128,121],[127,43,121,101,93,128],[104,58,91,107,58,126]])[i]
let w=11
x+=Math.sin(t*1.8+i+side)*3
bone(a*.57,i*9,x,y,w+3,w)
bone(x,y,u,v,w,w*.59)
bone(u,v,e*.55+u*.45,f*.65+v*.35,w*.68,w*.38)
p(d,u-w*.4,v,u+w*.52,v,e+(u-e)*.45,f*.77+v*.23,e,f)
p(h,u-w*.42,v,u+w*.23,v,e,f)
spike(x,y,w*.81,w*1.85)
}
})
ctx.save();ctx.scale(a/70,69/65)
p(d,-72,-9,-39,-48,0,-59,39,-48,72,-9,60,34,27,56,-27,56,-60,34)
mirror(()=>{
p(b,0,-51,38,-47,74,-8,56,34,0,48)
p(m,0,-57,33,-51,71,-10,38,14,0,26)
p(h,0,-57,33,-51,56,-24,15,-36,0,-27)
p(l,0,-26,18,-34,52,-18,19,-3,0,19)
p(h,0,25,38,12,63,-4,44,23,0,37)
p(l,0,37,46,24,23,43,0,46)
for(let j=0;j<4;j++){let x=7+j*16;spike(x,-48+x*x*.009,4,8+j%2*6)}
p(h,4,1,43,-3,39,8,16,12);dot(d,34,4,5);dot(l,32,3,1.5);if(!shadow)for(let j=0;j<15;j++)dot(l,9+j*19%42,-12+Math.sin(j*8)*13,1.6)
p(b,0,20,19,15,9,42,0,34)
p(d,0,21,13,24,3,51)
})
ctx.restore()
mirror(side=>{
// 塔斯马尼亚巨蟹的粗螯向腹前回收，指尖深黑。
const wave=Math.sin(t*1.36+side)
bone(62,16,135,2,19,20);bone(135,2,138,55,21,18)
ctx.save();ctx.translate(138,55);ctx.rotate(.06*wave);ctx.scale(side<0?1.08:.79,side<0?1.07:.82)
p(d,13,-13,21,18,-9,41,-56,43,-79,24,-69,-7,-26,-22)
p(m,9,-14,11,13,-22,35,-66,28,-76,12,-56,-11,-23,-21)
p(h,6,-15,-34,15,-73,13,-49,-11,-22,-21)
p(l,-4,23,-29,29,-66,24,-82,36,-58,42,-21,39)
p('302428',-57,34,-99,38,-122,25,-108,42,-86,47,-53,42)
ctx.translate(-62,9);ctx.rotate(.1*wave)
p(b,6,-15,-26,-12,-45,-3,-56,11,-21,4,6,13)
p('291f23',-15,-6,-42,-5,-58,9,-60,18,-42,8,-16,4)
ctx.restore()
})
}else{
// 大王酸浆鱿侧面。以外套膜为重心，触腕末端的钩与腕棒共用局部坐标。
const wave=Math.sin(t*1.56),fine=width>=190&&!shadow
for(const side of [-1,1]){
 ctx.save();ctx.scale(1,side)
 const v=69+wave*3*side
 p('532239',-195,0,-183,35,-162,v-7,-134,v,-111,v-5,-76,36,-64,14)
 p('923743',-195,0,-182,35,-162,v-7,-134,v,-103,46,-73,25)
 p('b0504c',-182,35,-162,v-7,-134,v,-149,44)
 p('652336',-193,3,-149,44,-113,v-6,-78,33,-62,17)
 p('db8063',-163,v-9,-134,v-2,-112,v-6,-134,v)
 ctx.restore()
}
// 两条长触腕的末段有宽阔的腕棒。
for(const side of [-1,1]){
 const y=side*(54+8*Math.sin(t*1.35+side)),x=side===1?149:139
 arm([[5,side*15,8],[48,side*36,6],[84,side*46+wave*7,4],[119,y-5*side,3.6],[x+3,y,4]],['471b31','8e343e','d36c58'])
 ctx.save();ctx.translate(x,y);ctx.scale(1,side);ctx.rotate(-.18+.21*Math.sin(t*1.35+side))
 p('5b2030',-3,-3,14,-8,32,-7,45,0,47,7,32,5,15,8,-3,3)
 p('bd5145',-3,0,13,-4,30,-4,45,3,25,6,13,8)
 p('edaa80',-2,-2,10,-9,30,-8,45,0,26,-3,13,-2)
 for(let i=0;i<6;i++){
  const a=6+i*5,b=-6-Math.sin(i*.68)*2
  p('271623',a-1,b+2,a,b-4,a-4,b-7,a+1,b-6,a+3,b+1)
 }
 ctx.restore()
}
const arms=[
 [[9,-18,10],[39,-32,9],[70,-32,6],[94,-20,4],[121,-21,2],[138,-33,0]],
 [[7,12,12],[42,30,9],[64,42,7],[93,48,5],[117,44,3],[129,31,0]],
 [[3,-5,10],[44,-15,8],[80,-9,7],[107,-14,4],[141,-4,2],[156,6,0]],
 [[9,12,12],[46,3,9],[83,7,7],[114,17,4],[143,15,2],[157,7,0]],
 [[-3,-16,11],[37,-24,10],[72,-19,7],[99,-30,5],[119,-34,3],[141,-29,0]],
 [[4,4,12],[39,18,10],[73,20,8],[101,31,5],[136,28,2],[147,17,0]],
 [[0,-4,13],[38,-7,11],[70,-1,8],[97,1,6],[124,-9,3],[137,-20,0]],
 [[-5,14,10],[29,26,11],[58,35,8],[87,30,5],[111,18,3],[130,17,0]]
]
arms.forEach((pts,i)=>{
 const near=i>=4
 const a=pts.map(([x,y,r],j)=>[x+j*.7*Math.sin(t*1.1+i),y+j*j*.36*Math.sin(t*1.6+i*2-j*.71),r])
 arm(a,near?['5e2236','a64042','d46a53']:['33172a','702538','963646'])
 if(!near||!fine)return
 for(let j=1;j<5;j++){
  const [x,y,w]=a[j],[u,v]=a[j+1]
  for(let k=0;k<3;k++){
   const q=k/3,X=x+(u-x)*q,Y=y+(v-y)*q+(i%2?-1:1)*w*.56
   dot('f0af85',X,Y,w*.22);dot('58232d',X,Y,w*.12)
  }
 }
})
// 厚颈、漏斗和侧眼
p('431b2b',-67,-24,-25,-34,7,-29,31,-14,34,16,12,30,-25,33,-52,24)
p('9c3d43',-54,-21,-24,-34,7,-29,26,-18,-4,-20,-20,1,-40,16)
p('812d39',-39,5,-15,14,25,6,13,29,-21,33,-46,24)
p('d18a70',-54,25,-21,24,9,32,-2,36,-42,34)
p('723138',-54,25,-13,31,6,32,-3,36,-43,35)
p('c05b49',-11,18,25,6,48,14,74,12,46,21,19,16)
p('de8566',-38,-13,-23,-27,-5,-26,13,-15,-17,-19)
dot('351421',-10,-3,21);dot('a06453',-10,-3,18.8)
dot('59484a',-9,-3,17);dot('101622',-8,-3,15.6)
p('311b2a',-40,-16,-29,-23,-9,-25,10,-21,23,-12,11,-12,-3,-20,-24,-17,-34,-7)
p('da835e',-30,-7,-27,-16,-16,-22,-5,-22,-16,-20,-25,-15)
p('491b29',-35,6,-24,15,-10,20,5,14,17,6,8,16,-9,24,-25,20)
p('23313c',-22,4,-21,-11,-12,-17,0,-15,-16,-9)
p('32404a',-22,-6,-17,-15,-6,-18,3,-13,-11,-13)
p('9eb2b1',-20,-9,-13,-15,-6,-15,-15,-12)
p('715251',-17,10,-5,13,6,6,0,13,-10,15)
// 外套膜的纵向色面和不规则色素斑
p('672336',-195,0,-170,-22,-132,-34,-85,-40,-48,-36,-30,-30,-37,-8,-30,18,-41,36,-93,39,-137,31,-174,17)
p('983442',-195,0,-168,-21,-123,-35,-79,-38,-36,-29,-42,5,-92,18,-143,17)
p('b74543',-192,-1,-159,-24,-95,-38,-52,-34,-86,-14,-130,-8)
p('d46b55',-165,-20,-126,-34,-82,-40,-51,-35,-112,-28)
p('e59370',-141,-29,-89,-39,-68,-36,-111,-32)
p('ab4142',-166,10,-92,-10,-49,-28,-37,-9,-68,5,-115,16)
p('802936',-183,10,-112,13,-67,5,-33,14,-45,28,-104,33)
p('531d32',-170,17,-98,28,-52,25,-30,17,-42,35,-90,39,-139,31)
p('ce725d',-143,29,-92,36,-42,32,-41,36,-94,39)
p('551c2b',-58,-34,-29,-31,-38,-8,-31,18,-44,30,-47,1,-39,-22)
p('d8775b',-53,-34,-29,-31,-35,-20,-32,-29)
if(fine)for(let j=0;j<86;j++){
 const x=-160+(j*71%111),y=Math.sin(j*32.1)*(x<-129?15:26)
 dot(j%4?'70233688':'ef96787d',x,y,.5+.65*(1+Math.sin(j*14)))
}

}
ctx.restore()
}
// 按物种记录背腹轮廓。半高、背色、鳍色、轮廓、尾型、背鳍、花纹。
const fieldMarks={
 蓝倒吊:[81,'2759c4','ffda21','disc','fork','reef','palette'],
 角镰鱼:[94,'f3efcd','ffcf3a','diamond','round','reef','banner'],
 天狗吊:[67,'9c9e81','78999d','file','fork','low','nose'],
 裸胸鳝:[30,'7c6b3b','796435','eel','point','eel','mottle'],
 豹纹鲨:[35,'867e70','766854','mako','upper','dog','saddle'],
 隆头鹦哥鱼:[77,'468a7a','317771','bulk','notch','low','beak'],
 巨型石斑鱼:[67,'566455','515842','bulk','round','perch','marble'],
 蓝点石斑鱼:[62,'914c32','a35b3c','bulk','round','perch','blueSpot'],
 斜带蝴蝶鱼:[92,'f5e8ae','eac234','disc','round','reef','diagonal'],
 东方甜唇鱼:[60,'bebfa7','ecbd39','deep','round','low','ribbon'],
 红海骑士吊:[74,'98adc4','34518e','disc','fork','low','ribbon'],
 孔雀锦鱼:[45,'248e81','1e72a5','stream','fork','low','wrasse'],
 澳洲彩虹鱼:[46,'94b7af','d2ac53','bream','fork','twin','rainbow'],
 帝王彩虹鱼:[58,'4c7aaf','de9d36','bream','fork','twin','sunset'],
 澳洲鰕虎鱼:[39,'9a8458','8b734c','bull','round','twin','saddle'],
 澳洲塘鳢:[50,'726048','79664e','bull','round','twin','marble'],
 澳洲玻璃鱼:[63,'b3c8c4','98ae95','high','fork','perch','glass'],
 澳洲尖吻鲈:[60,'81958e','635e4f','bulk','round','perch','silver'],
 墨累河鳟鳕:[54,'787b63','686341','bulk','round','perch','speck'],
 澳洲溪鲈:[51,'716f52','504d35','deep','notch','perch','gold'],
 澳洲鲱:[37,'8fa6a4','817956','stream','fork','twin','spotline'],
 澳洲玉鲈:[60,'717956','817c55','high','notch','perch','cloud'],
 澳洲沙鮻:[29,'abb7aa','c7b575','thin','fork','twin','silver'],
 斑点叉尾鲈:[53,'95a699','474e51','deep','fork','perch','speck'],
 红绿灯鱼:[33,'548ba1','b68c89','stream','fork','small','neon'],
 神仙鱼:[107,'c3c0a6','777359','diamond','notch','angel','bars'],
 鼠鱼:[53,'ae9b73','bbb28d','bull','notch','small','armor'],
 铅笔鱼:[22,'a69869','b4493b','thin','notch','small','pencil'],
 黑食人鱼:[91,'677278','434b52','disc','notch','salmon','redeye'],
 巨型黑食果鱼:[93,'75847a','424e40','disc','notch','salmon','black'],
 吸血鬼鱼:[51,'7995a7','ab876b','high','fork','salmon','fang'],
 金背大鲶:[55,'857557','716749','bulk','notch','cat','gold'],
 斑马异型:[39,'f1e7ca','cebe9b','bull','notch','sail','zebra'],
 金腹水虎:[87,'958851','ac843d','disc','notch','salmon','gold'],
 帝王三间:[55,'998146','c18143','bulk','round','perch','peacock'],
 红尾玻璃鱼:[42,'b3c3bc','d94132','stream','fork','small','glass'],
 亚马逊狼鱼:[44,'757049','77614a','bulk','round','small','saddle'],
 接吻鱼:[77,'d19988','dfaca1','deep','notch','low','pink'],
 玻璃猫鱼:[34,'8bb0b3','869e98','thin','fork','glass','ribs'],
 珍珠马甲鱼:[73,'958466','cb7e54','deep','round','gourami','pearl'],
 虎皮鱼:[72,'e9ad56','d75232','bream','fork','small','tigerbarb'],
 暹罗巨鲤:[85,'64706e','4f5c60','high','fork','small','scale'],
 巨型丝足鲈:[80,'7e8771','899078','deep','round','gourami','scale'],
 射水鱼:[57,'b2b291','aa9258','high','notch','archer','saddles'],
 暹罗鲶:[48,'586779','435462','stream','fork','cat','band'],
 红尾黑鲨:[47,'30373c','de4333','stream','fork','sail','coal'],
 锡箔鲃:[65,'aab3a5','dd5941','bream','fork','small','scale'],
 刚果灯鱼:[53,'459bab','978ab2','bream','fork','salmon','rainbow'],
 倒游鲶:[43,'867154','7c6345','bulk','fork','cat','marble'],
 五彩凤凰鱼:[55,'897e47','c18b48','deep','round','low','jewel'],
 非洲虎鱼:[48,'b0ac94','ce5a39','stream','fork','salmon','lines+fang'],
 坦噶尼喀六间鱼:[73,'a6afbc','5b7097','bulk','round','low','bars'],
 马拉维蓝斑马:[58,'4085cb','346db4','deep','round','low','bars'],
 黄金慈鲷:[47,'ca9835','e0ae49','stream','notch','low','pencil'],
 非洲鲤鲃:[54,'9b8b5b','ad854a','bream','fork','small','scale'],
 红宝石鱼:[51,'c25732','ba6936','deep','round','low','blueSpot'],
 黄鲈:[60,'a59a50','cc8436','high','notch','perch','bars'],
 黑斑刺盖太阳鱼:[83,'94a58c','83977c','disc','notch','perch','marble'],
 南瓜籽太阳鱼:[90,'9b9d57','c89940','disc','notch','perch','sun'],
 岩鲈:[66,'8b7657','796343','deep','round','perch','redeye+spot'],
 白鲈:[63,'a1b2b1','778688','high','fork','perch','lines'],
 斑点叉尾鮰:[47,'788e94','516b77','stream','fork','cat','spot'],
 蓝鲶:[52,'537288','456379','high','fork','cat','silver'],
 湖鳟:[42,'637060','7c7063','stream','fork','salmon','pearl'],
 北美淡水鼓鱼:[65,'99958a','918077','high','round','croak','silver'],
 斑点黑鲈:[54,'657953','596746','bulk','notch','perch','broken'],
 条纹鲈:[47,'7f9696','596772','stream','fork','perch','lines'],
 大口牛胭脂鱼:[69,'8e815b','706249','high','notch','carp','scale'],
 欧鲈:[64,'768348','c95d30','high','notch','perch','bars'],
 欧洲雅罗鱼:[40,'95a29b','a98768','stream','fork','small','scale'],
 丁鱥:[58,'777638','504b36','bulk','round','small','redeye'],
 欧鳊:[80,'a09365','746e55','diamond','fork','bream','scale'],
 拟鲤:[53,'a7ac9d','cb4833','bream','fork','small','redeye'],
 褐鳟:[48,'99835d','956b44','stream','notch','salmon','redspot'],
 湖白鲑:[47,'9baea7','657978','stream','fork','salmon','silver'],
 梭鲈:[43,'7b8968','707e66','stream','notch','perch','saddles'],
 大理石鳟:[44,'8c8660','8b7051','bulk','notch','salmon','marble'],
 欧洲胡瓜鱼:[26,'9bb1ae','8c9a99','thin','fork','salmon','silver'],
 梅花鲈:[55,'938356','857552','bull','notch','perch','spot'],
 白条鱼:[30,'95b2b5','718b95','thin','fork','bream','silver'],
 麦穗鱼:[35,'948a70','8c795b','stream','notch','small','band'],
 鳑鲏:[71,'a6ac83','b5864a','disc','notch','bream','bitter'],
 鲢鱼:[58,'a7b8b7','657e81','high','fork','bream','scale'],
 鳙鱼:[63,'798986','66706e','bulk','fork','bream','cloud'],
 团头鲂:[82,'939987','6f7765','diamond','fork','bream','scale'],
 巨型青鱼:[46,'4e6064','38494e','stream','fork','small','scale'],
 花䱻:[36,'9a835f','967858','thin','fork','small','saddles'],
 赤眼鳟:[42,'898e83','83644b','stream','fork','small','redeye'],
 黄尾鲴:[44,'939e91','d0a94f','stream','fork','small','silver'],

 北极杜父鱼:[49,'796646','9e7547','bull','round','spiny','marble'],
 南极银鱼:[25,'8fa8b4','748996','thin','fork','silver','silver'],
 南极鳚鱼:[22,'756776','695766','eel','point','eel','coal'],
 裸盖鱼:[42,'384959','303b45','stream','notch','twin','coal'],
 鳄冰鱼:[37,'9aaaab','8d9393','ice','round','ice','ice'],
 大理石南极鱼:[47,'857864','8a774f','bull','round','twin','marble'],
 澳洲黑鲷:[65,'727673','545457','bream','notch','perch','pin'],
 新西兰竹荚鱼:[35,'66919b','b1a665','thin','fork','jack','scute'],
 蓝眼鱼:[57,'5d6582','414762','bulk','notch','perch','silver'],
 黄尾鰤:[47,'426b7a','d5b849','stream','fork','jack','yellow'],
 银鲹:[64,'92b5bd','6b9087','fore','fork','jack','scute'],
 尖吻鲭鲨:[42,'345374','263c54','mako','moon','mako','silver'],
 澳洲扁头鲬:[28,'948370','98795b','flathead','round','twin','sand'],
 南澳长吻鱚:[27,'b1a889','b5a578','thin','fork','twin','sand'],
 澳洲青衣:[72,'286c87','285577','bulk','round','low','blue'],
 新西兰海鲈:[56,'57717a','43616a','bulk','round','perch','silver'],
 小黄鱼:[39,'bd9c55','d8a549','croak','pointed','croak','gold'],
 鲳鱼:[97,'9caebb','697e8b','diamond','fork','pom','silver'],
 青花鱼:[33,'397b8b','65888c','thin','fork','mackerel','waves'],
 沙丁鱼:[30,'80a5b3','708f99','thin','fork','small','spotline'],
 竹荚鱼:[39,'517f76','ccb95e','stream','fork','jack','scute'],
 石鲷:[75,'8d9391','514f57','bream','notch','perch','bars'],
 鞍带石斑鱼:[65,'93846c','705744','bulk','round','perch','saddle'],
 黄姑鱼:[46,'c4a269','c18f51','croak','pointed','croak','pin'],
 绿鳍马面鲀:[70,'81a096','699789','file','round','file','marble'],
 黑鲪:[62,'525563','3d414a','bull','round','perch','marble'],
 大西洋鲱鱼:[35,'7a9ba8','617e90','stream','fork','small','silver'],
 大西洋鲭鱼:[36,'387c82','526d75','thin','fork','mackerel','waves'],
 欧洲海鲈:[46,'839499','505d67','stream','notch','perch','pin'],
 大西洋鲑:[43,'83969b','747474','stream','notch','salmon','salt'],
 剑鱼:[33,'43557b','273b59','mako','moon','sword','silver'],
 蓝鲨:[32,'235d9d','1d467d','mako','upper','mako','silver'],
 大西洋鲣:[48,'5984a1','526b87','stream','fork','tuna','slash'],
 高体鰤:[61,'698780','bc9045','fore','fork','jack','yellow'],
 羊头鲷:[76,'a6a49a','5a5553','fore','notch','perch','bars'],
 军曹鱼:[33,'61584a','5d5949','thin','fork','cobia','band'],
 大西洋角鲨:[33,'687884','475866','mako','upper','dog','pearl'],
 鲣鱼:[51,'416585','3b5379','fore','moon','tuna','lowerlines'],
 黄高鳍刺尾鱼:[92,'ffc620','f0ad16','disc','notch','reef','yellowfin'],
 鼻鱼:[68,'688d82','536f6f','file','fork','low','nose'],
 蝴蝶鱼:[91,'f4ce67','e5af39','disc','round','reef','mask'],
 长鳍金枪鱼:[52,'3b5774','344d65','fore','moon','tuna','albacore'],
 巨型牛港鲹:[76,'667c86','434e5b','fore','fork','jack','scute'],
 刺鲅:[27,'426c89','334969','thin','fork','mackerel','bars'],
 月亮鱼:[105,'73869f','d64932','disc','fork','opah','opal'],
 彩虹鰤:[39,'368186','e9b342','stream','fork','jack','rainbow'],
 蓝鳍鲹:[60,'5999a0','207abe','fore','fork','jack','blueSpot'],
 棘鳞蛇鲭:[38,'4a514f','393c42','thin','fork','mackerel','fang'],
}
const contours={
 thin:[.23,.49,.84,1,.88,.5,.1],stream:[.23,.49,.86,1,.95,.63,.16],
 fore:[.16,.33,.69,.96,1,.7,.13],bulk:[.39,.58,.91,1,.97,.79,.23],
 bull:[.28,.39,.65,.92,1,.97,.35],flathead:[.31,.5,.74,.99,.92,.58,.2],
 croak:[.29,.54,.83,.99,1,.63,.18],bream:[.24,.44,.78,1,.93,.59,.09],
 disc:[.21,.51,.92,1,.9,.58,.09],diamond:[.21,.54,.87,1,.82,.56,.1],
 file:[.26,.6,.86,1,.86,.52,.1],mako:[.19,.39,.8,1,.81,.44,.04],
 ice:[.24,.39,.65,.86,1,.5,.24],eel:[.04,.55,.85,.99,1,.84,.27],
 high:[.25,.38,.68,.98,1,.64,.12],deep:[.24,.47,.82,.98,1,.76,.16]
}
// 侧视剖面按物种记录，避免拿通用的鱼形替换不同的骨架。单位宽度 400，头向右。
// 每行依次为轮廓函数、背部到腹部的颜色和鳍色；彩色及投影走同一条外缘。
const profiles={
 匙吻鲟:[paddle,'17293a 324a61 5b768a 9dafb6 e4ece4 586e80'],
 湄公河巨鲶:[mekong,'243039 4e5e63 83918d b2bcaf f1edcf 8d8575'],
 淡水锯鳐:[saw,'192f32 3f5247 647761 9d9f7b d9d1a6 56695c'],
 鲶鱼:[catfish,'282629 494234 756549 a59a73 e4dab0 77614a'],
 欧洲六须鲶:[catfish,'152825 31463b 596645 99996b e0d8a5 475441'],
 非洲尖齿鲶:[catfish,'1c2229 33373c 505754 8b887d d6c9ad 45474c'],
 玻璃猫鱼:[glass,'223b4a 42697b 78b9c0 a3d8d7 ecffff 72b0c7'],
 鳄雀鳝:[gar,'202925 47543c 7c8252 b0ae75 e5dcb0 97854c'],
 神仙鱼:[angel,'101929 39435a 899cac c1cfca f5efd1 b7a16c'],
 巨型淡水魟:[stingray,'2f2620 564232 816543 ab9369 e1c493 786042'],
 长吻象鼻鱼:[elephant,'120f20 302539 483644 886d65 f4dca8 674843'],
 海鳗:[eel,'26262f 514944 887556 c2b085 ebe0c6 958668'],
 裸胸鳝:[eel,'201a1a 463923 756038 a99454 dcc480 80633d'],
 大西洋庸鲽:[halibut,'27251e 493e2f 726040 a39161 d7cba6 87734f'],
 太平洋庸鲽:[halibut,'20271d 3b472f 626744 96966a d5cba6 77774d'],
 大西洋狼鱼:[wolf,'202237 37445c 657283 9dabb1 dedad0 535d75'],
 白令狼鱼:[wolf,'261e1d 46332d 684b3c 99745a d2af89 66483d'],
 斑点狼鱼:[wolf,'29262b 544e4d 867867 b49e85 e0cfb0 847966'],
 刺鲅:[wahoo,'0b203a 124773 267899 90c4cd eff5e8 296481'],
 虎鲨:[sharks,'15222b 314349 637671 9baba0 e2e5d0 485b59'],
 豹纹鲨:[zebra,'342321 805738 b58a57 d0ab70 f0dfac a77b47'],
 尖吻鲭鲨:[sharks,'091931 143559 2a6087 7dabc4 eef4ec 183959'],
 石头鱼:[stone,'301f21 583831 885333 b38252 d9b481 995037']
}
for(const value of Object.values(profiles))value[1]=value[1].split(' ')
// 以 400 为标准宽度，给图标留出摆尾与鳍尖的余量。
function profileHeight(name){
 const paint=profiles[name]?.[0]
 if(!paint)return 0
 if(paint===angel)return 324
 if(paint===eel)return 96
 if(paint===mekong||paint===stingray||paint===stone||paint===sharks||paint===halibut)return 184
 return 152
}
function drawProfile(ctx,name,width,shadow=false,t=0){
 const def=profiles[name]
 if(!def)return false
 const [D,B,M,P,L,F]=def[1],{sin,cos}=Math,beat=sin(t*2.7),flex=def[0]===eel?26:def[0]===stingray?33:10
 let seed=374+name.charCodeAt(0)
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 ctx.save();ctx.scale(width/400,width/400);ctx.translate(-200,0)
 ctx.lineCap='round';ctx.lineJoin='round'
 // 身体、鳍条和花纹在同一横坐标使用相同摆幅，头部保持稳定。
 const Y=(x,y)=>x>=245?y:y+flex*(1-x/245)**2*sin(t*3.1-x*.017)
 function path(a,close=true){
  ctx.beginPath();ctx.moveTo(a[0],Y(a[0],a[1]))
  for(let i=2;i<a.length;i+=2)ctx.lineTo(a[i],Y(a[i],a[i+1]))
  if(close)ctx.closePath()
 }
 const color=c=>shadow?'#163843':'#'+c
 function p(c,...a){path(a);ctx.fillStyle=color(c);ctx.fill()}
 function line(c,w,...a){path(a,false);ctx.strokeStyle=color(c);ctx.lineWidth=w;ctx.stroke()}
 function spot(c,x,y,w,h=w,angle=0){
  ctx.beginPath();ctx.ellipse(x,Y(x,y),w,h,angle,0,Math.PI*2);ctx.fillStyle=color(c);ctx.fill()
 }
 function eye(x,y,r,c='edc16e'){
  if(shadow)return
  spot(D,x,y,r+1.6);spot(c,x,y,r);spot('101824',x+r*.09,y,r*.72)
  spot('fffde9',x+r*.35,y-r*.34,r*.21)
 }
 function fin(x,y,a,c=F,edge=P){
  p(c,x,y,...a)
  if(shadow)return
  for(let i=0;i<a.length-2;i+=2){
   const [u,v,j,k]=a.slice(i,i+4)
   p(i%4?D+'6e':edge+'5a',x,y,u,v,j,k)
   line(edge+'92',1.25,x,y,u,v)
  }
  line(edge+'aa',1.2,...a)
 }
 // 各截面为 x、背缘、腹缘。以不等距折面铺色，再将斑纹裁剪于轮廓之内。
 function body(a,mark,clear=false){
  const outline=a.flatMap(([x,u])=>[x,u]).concat(a.slice().reverse().flatMap(([x,,v])=>[x,v]))
  p(clear?M+'38':M,...outline)
  if(shadow)return
  for(let i=1;i<a.length;i++){
   const [x,y,z]=a[i-1],[X,U,V]=a[i]
   const b=y+(z-y)*(.31+.05*cos(i*4)),c=U+(V-U)*(.31+.05*cos((i+1)*4))
   const h=y+(z-y)*(.68+.07*sin(i*9)),k=U+(V-U)*(.68+.07*sin((i+1)*9))
   if(clear){
    p(P+'58',x,y,X,U,x,h);p(L+'48',x,z,X,V,X,k);continue
   }
   p(B,x,y,X,U,X,c,x,b);p(D+'82',x,y,X,U,x,b)
   p(P+'43',x,h,X,c,X,k)
   p(P,x,h,X,k,X,V,x,z);p(L,x,z,X,k+(V-k)*.36,X,V)
   p(L+'75',x,z,x,h,X,V)
  }
  ctx.save();path(outline);ctx.clip()
  if(mark)mark()
  ctx.restore()
  line(P+'ae',1.35,...outline.slice(0,a.length*2))
 }
 function speck(n,x,y,w,h,r,c,squash=.83){
  if(shadow)return
  for(let i=0;i<n;i++){
   const z=r*(.34+random()*.74)
   spot(c,x+random()*w,y+random()*h,z,z*squash,random()*2)
  }
 }
 function round(x,r){
  fin(x+5,0,[x+3,-10,25,-r*.91,11,-r,4,-r*.62,2,-3,5,r*.65,17,r,30,r*.92,x+3,10])
 }
 function ribbon(a,side,c=F){
  // 连续背鳍或臀鳍，各点为 x、鳍根、鳍高。
  for(let i=1;i<a.length;i++){
   let [x,y,r]=a[i-1],[u,v,s]=a[i],h=y+side*r,k=v+side*s
   p(c,x,y-side*4,x,h,u,k,u,v-side*4)
   if(shadow)continue
   p(D+'69',x,y,x,h,u,v)
   for(let j=0;j<u-x;j+=8){
    const q=j/(u-x)
    line(P+'8c',1.1,x+j,y+(v-y)*q,x+j-3,h+(k-h)*q+side*-.8)
   }
   line(P,1.2,x,h,u,k)
  }
 }
 function gill(x,y,h){
  if(shadow)return
  p(B,x,y-h,x-12,y-2,x-6,y+h*.72,x+9,y+h,x-1,y+h*.29)
  p(P,x+1,y-h,x-5,y+2,x+8,y+h,x+1,y+h*.25)
 }
 function barbels(x,y,n,len){
  for(let i=0;i<n;i++){
   const u=x-(i===0?len:len*(.13+i*.105)),h=y+23+i*8
   const a=[x-i*4,y+i*2,x-9-i*5,h-6,(x+u)*.5,h+9+i*1.5,u+14,h+6+beat*3,u,h+sin(t*3+i)*7]
   line(D,2.8,...a);line(i?P:L,1.45,...a)
  }
 }
 function teeth(x,y,n){
  if(shadow)return
  for(let i=0;i<n;i++)p('fff1ce',x+i*5,y,x+i*5+4,y,x+i*5+1,y+(i%2?4:7))
 }
 def[0]({name,t,beat,D,B,M,P,L,F,p,line,spot,eye,fin,body,speck,round,ribbon,gill,barbels,teeth,shadow})
 ctx.restore();return true
}
function paddle({D,B,M,P,L,fin,body,p,eye,line,beat}){
 fin(82,0,[89,-10,45,-34,4,-57,18,-33,46,-3,28,23,16,32,39,35,65,18,89,9])
 fin(91,-15,[72,-43,96,-40,117,-24,131,-14])
 fin(102,16,[87,34,105,37,139,22]);fin(163,17,[139,40,168,31,179,16])
 body([[74,-9,9],[106,-18,17],[158,-27,27],[205,-30,31],[239,-26,25],[264,-16,14],[281,-8,5],[333,-6,3],[378,-10,5],[393,-8,3],[399,-3,-1]])
 p(B,211,-19,234,-10,244,8,278,3,261,15,224,24)
 p(L,212,-18,234,-5,231,14,221,20,226,0)
 p(D,240,8,280,1,262,11,240,13)
 line(P,2,280,-4,359,-2,388,-5)
 line(P,1,110,4,161,6,199,5)
 p(D,226,12,250,4,257,7,239,13)
 eye(258,-9,4)
 fin(204,8,[187,8,152,31+beat*3,185,28,206,18])
}
function mekong({D,M,P,L,fin,body,p,line,eye,gill}){
 fin(74,0,[77,-16,45,-48,7,-73,19,-39,44,0,21,39,9,68,33,59,78,15])
 fin(130,-26,[107,-45,123,-47,151,-33])
 fin(238,-53,[212,-84,235,-81,253,-65,267,-49])
 fin(143,30,[87,40,106,49,164,62,210,61,229,46])
 fin(244,39,[212,74,243,63,262,39])
 body([[64,-13,13],[97,-20,24],[155,-38,41],[214,-57,56],[267,-61,59],[317,-54,55],[361,-36,44],[388,-17,30],[397,1,16]],()=>{
  p('bed1ce5e',73,-2,211,-32,299,-36,370,-20,249,-18)
 })
 gill(305,4,41)
 p(D,347,12,371,5,397,6,390,11,376,9)
 line(L,2,370,13,383,13,394,12)
 eye(356,20,4.4,'c4b986')
 fin(308,22,[289,21,245,56,278,53,309,35])
}
function saw({D,B,M,P,L,p,line,eye,beat}){
 // 背视，锯齿只从吻板两侧生出，胸鳍与头之间留肩线。
 p(B,57,-5,6,-39,18,-13,39,3,21,18,49,11,65,3)
 for(const s of [-1,1]){
  const v=s*(57+beat*3)
  p(B,108,9*s,92,30*s,119,25*s,140,9*s)
  p(B,130,14*s,133,v,153,.91*v,196,19*s,199,8*s)
  p(M,134,v,157,24*s,191,14*s,153,.91*v)
  p(P,135,v,154,.84*v,191,17*s,153,.94*v)
  p(B,39,-s,78,8*s,122,14*s,170,23*s,210,24*s,234,17*s,246,9*s,269,8*s,396,4*s,399,0,240,-s)
  p(M,52,0,141,10*s,211,19*s,246,6*s,387,2*s,390,0)
  p(P,109,4*s,171,9*s,233,7*s,184,14*s)
  for(let i=0;i<18;i++){
   const x=255+i*8,y=s*(8-i*.21)
   p(L,x,y-s,x+1,y+s*(7-i*.15),x+3,y-s)
  }
  spotHead(s)
 }
 function spotHead(s){p(D,194,9*s,201,6*s,206,9*s,200,13*s);eye(218,12*s,3.5)}
 line(P,2,247,0,395,0)
 for(const x of [88,139])p(D,x-21,0,x-36,-7,x-3,-4,x+10,0)
}
function catfish({name,D,B,M,P,L,fin,body,p,spot,line,gill,eye,barbels,speck,ribbon,round}){
 const wels=name==='欧洲六须鲶',african=name==='非洲尖齿鲶',k=wels?1.12:african?.84:1
 round(45,wels?20:26)
 const sections=[[41,-10,10],[75,-17,13],[133,-27,19],[197,-36,26],[253,-42,37],[296,-41,39],[344,-30,33],[379,-21,22],[396,-12,8]]
 if(wels){sections[5]=[296,-44,41];sections[6]=[344,-37,40];sections[7]=[382,-27,32];sections[8]=[398,-13,17]}
 if(african){sections[6]=[344,-34,30];sections[7]=[379,-26,22]}
 const scale=a=>a.map(([x,y,z])=>[x,y*k,z*k])
 if(african)ribbon(scale([[43,-10,3],[58,-13,14],[115,-24,17],[203,-35,16],[282,-39,13],[305,-36,0]]),-1)
 else fin(258,-32*k,[239,-54*k,251,-60*k,267,-53*k,274,-33*k])
 ribbon(scale([[44,9,1],[67,11,11],[126,16,18],[212,25,20],[240,31,18],[252,34,0]]),1)
 fin(258,31*k,[234,47*k,260,45*k,271,33*k])
 body(scale(sections),()=>{
  if(wels||african){
   speck(125,52,-31,300,55,african?4.3:6.5,P+'70',.66)
   speck(91,99,-36,221,61,4,D+'76')
  }else{
   speck(72,100,-23,233,39,2.5,D+'87')
   line(P,1,52,0,138,-4,190,-3,275,0)
  }
 })
 gill(319,0,25*k)
 p(D,344,6,375,african?7:0,396,-6,395,0,375,9)
 p(L,361,12,395,1,392,9,382,14)
 eye(361,-11,african?4:5)
 fin(321,9,[298,8,264,34*k,286,39*k,316,24])
 barbels(385,3,african?4:wels?3:2,wels?126:102)
 if(african)line(P,2,376,-14,356,-33,334,-37)
}
function glass({D,M,P,L,fin,body,p,line,eye,barbels,beat,shadow}){
 fin(76,0,[68,-7,32,-33,5,-37,37,-1,8,40,30,36,68,8],M+'88')
 p(P+'65',68,6,104,25,193,41,277,48,305,28,285,12)
 if(!shadow)for(let x=85;x<283;x+=7)line(L+'90',1,x-8,5+(x-68)*.18,x,5)
 body([[60,-5,6],[136,-14,10],[221,-26,18],[294,-33,29],[336,-29,28],[375,-17,14],[394,-6,4]],null,true)
 line(L,2,64,0,193,-4,307,-7,349,-6)
 for(let x=87;x<300;x+=8){
  let y=(x-53)*.079
  line(P,1.4,x-8,-y,x,-4,x-9,y*.83)
 }
 p(M,269,12,304,-22,345,-27,375,-17,394,-6,369,17,323,24)
 p(L,274,10,307,2,337,12,371,12,331,22)
 p(D,332,-22,319,0,338,14,326,-3)
 p(D,365,2,394,-6,384,1)
 eye(359,-9,8,'c0efed')
 fin(323,2,[288,8,265,23,316,17],P+'b0')
 line(L,1.8,384,-7,365,-37,326,-57,277,-67,214,-60+beat*5)
 line(P,1.5,380,-9,343,-33,310,-40,248,-40+beat*4)
}
function gar({D,B,M,P,L,body,p,fin,round,eye,line,speck,gill}){
 round(60,33)
 fin(106,-16,[65,-42,82,-53,105,-48,140,-25])
 fin(111,18,[74,42,104,46,144,21])
 fin(195,21,[158,49,198,40,212,24])
 body([[48,-10,10],[101,-23,23],[175,-34,32],[231,-36,35],[275,-32,30],[310,-24,22],[332,-13,15],[375,-11,12],[391,-10,8],[398,-4,3]],()=>{
  speck(62,62,-31,248,34,4,D+'ba')
  for(let i=82;i<264;i+=13)for(let j=0;j<3;j++){
   let x=i+j*6,y=j*8
   p(P+'87',x,y,x+6,y+4,x,y+8,x-6,y+4)
  }
 })
 speck(9,14,-19,25,42,4,D)
 speck(9,88,-40,13,9,2.6,D)
 gill(272,0,26)
 p(B,287,-17,328,-13,392,-9,374,-4,320,-4)
 p(D,296,6,314,1,396,-3,391,2,324,6)
 line(L,2,310,8,390,4)
 eye(306,-10,5)
 fin(271,7,[256,9,221,30,244,36,277,20])
}
function angel({D,B,M,P,L,p,line,fin,body,eye,beat}){
 // 高体神仙鱼，以鳍尖限高。两条腹鳍丝从胸腹交界伸出。
 fin(155,0,[100,-45,68,-64,87,-11,89,15,63,62,112,41,151,9])
 fin(216,-39,[137,-28,150,-80,151,-117,133,-153,154,-147,193,-109,232,-80,248,-43])
 fin(210,36,[137,28,148,98,145,127,129,153,160,137,206,94,246,48])
 p(D,146,-131,171,-91,197,-50,174,-32,152,-80)
 p(D,142,120,166,71,186,36,199,59,165,105)
 for(let i=0;i<2;i++)line(L,2.4,249+i*9,35,239+i*12,83,213+i*17,116,169+i*25+beat*6,148-i*8)
 body([[125,-11,11],[150,-37,33],[189,-69,66],[219,-77,72],[249,-57,58],[271,-32,33],[291,-12,14],[307,1,5]],()=>{
  for(const [x,w] of [[132,6],[169,12],[214,13],[263,8]]){
   p(D,x-7,-82,x+w,-70,x+w+7,-25,x+w-4,19,x-7,76,x-w,48,x-w+1,-12)
   p(B,x-7,-65,x+3,-61,x,36,x-w+2,12)
  }
 })
 fin(252,10,[220,16,189,34,237,24],P+'8c')
 eye(269,-11,8,'ff8841');line(D,2,291,5,306,2)
}
function stingray({D,B,M,P,L,p,line,spot,eye,t}){
 for(const s of [-1,1]){
  const y=80+4*Math.sin(t*2+s)
  p(B,223,-s,229,30*s,248,58*s,277,y*s,314,y*s,345,70*s,372,48*s,380,13*s,398,0)
  p(M,227,0,241,39*s,269,63*s,311,74*s,350,61*s,378,16*s,397,0)
  p(P,272,y*s,315,y*s,347,68*s,320,74*s)
  p(B,229,0,261,19*s,327,28*s,361,15*s,393,0)
  p(M,271,0,316,12*s,347,11*s,392,0)
  spot(D,322,14*s,8,4);eye(338,12*s,3.4)
  p(B,225,4*s,204,20*s,233,14*s)
 }
 p(B,252,-10,148,-4,68,8,5,5,64,12,146,3,252,10)
 line(P,1.6,4,5,67,8,148,-4,244,-8)
 for(const s of [-1,1]){
  p(B,266,21*s,250,42*s,272,59*s,307,67*s,351,54*s,313,58*s)
  p(P+'82',274,60*s,307,66*s,348,52*s,312,71*s)
  for(let i=0;i<8;i++)line(P+'59',1,305,32*s,256+i*10,(57+15*Math.sin(i*.39))*s)
  p(M,380,0,382,14*s,398,0)
 }
 p(D,151,-2,105,-9,135,-2)
 for(let i=0;i<14;i++)spot(P,232+i*6,0,1.35)
}
function elephant({D,B,P,L,p,line,body,fin,eye,beat}){
 fin(83,0,[54,-9,17,-31,4,-32,19,-4,8,32,31,24,71,5])
 fin(147,-24,[97,-41,134,-58,171,-60,193,-42])
 fin(149,24,[97,43,140,57,172,55,201,41])
 body([[55,-6,6],[95,-7,7],[120,-21,20],[170,-41,39],[230,-47,46],[281,-44,42],[314,-34,29],[339,-16,16],[350,0,6]],()=>{
  p(L,116,-39,132,-47,143,51,132,38)
  p(P,174,-56,189,-56,188,22,202,58,188,56,179,21)
 })
 p(B,328,8,348,5,358,30,380,53,397,59+beat*5,378,60,352,39,338,22)
 line(P,2,343,9,353,29,376,54,396,59+beat*5)
 line(D,2,334,3,349,0);eye(316,-13,5)
 fin(282,5,[263,3,231,23,258,25,281,13])
}
function eel({name,D,B,M,P,L,p,line,eye,body,speck,teeth,fin,beat}){
 const moray=name==='裸胸鳝'
 const a=[[4,1,2],[26,-4,6],[55,-9,10],[88,-12,13],[119,-15,15],[154,-18,17],[203,-22,20],[260,-26,24],[302,-29,27],[338,-27,26],[356,-25,22]]
 if(!moray)for(const pt of a){pt[1]*=.81;pt[2]*=.81}
 // 背臀鳍在尾端连续，裸胸鳝没有胸鳍。
 body(a.map(([x,u,v])=>[x,u-(x<8?1:x<301?9:4),v+(x<8?0:x<223?6:0)]))
 body(a,()=>{
  speck(moray?162:65,23,-28,329,58,moray?5:1.8,D+'aa')
  if(moray)speck(75,105,-28,232,54,3,L+'85')
 })
 const y=moray?17+beat*3:5+beat
 p(D,323,3,388,-9,387,y,354,22)
 p(M,308,-15,330,-28,356,-26,378,moray?-22:-12,398,moray?-11:-7,389,-4,338,6)
 p(P,325,-21,353,-26,387,-16,357,-19)
 p(D,311,0,354,0,391,-8,389,y,359,23,333,16)
 teeth(352,-3,7)
 p(P,319,18,343,6,383,y,395,y-4,392,y+5,372,y+9,338,28)
 p(L,343,25,378,y+5,392,y,385,y+7,359,27)
 line(B,2,308,6,303,11,305,17)
 eye(moray?363:355,-14,4.6)
 if(!moray)fin(318,6,[287,10,259,26,295,25,318,15])
 else line(B,2,384,-13,387,-22)
}
function halibut({name,D,B,M,P,L,body,fin,ribbon,p,line,eye,speck}){
 const pac=name==='太平洋庸鲽',k=pac?1.05:.89
 fin(82,0,[57,-17,25,-35,7,-41,23,-15,pac?26:31,0,23,13,6,40,36,31,74,11])
 const a=[[61,-9,9],[101,-18,19],[148,-36,36],[215,-55,53],[259,-58,55],[307,-47,48],[343,-33,32],[375,-16,18],[395,-4,5]].map(([x,u,v])=>[x,u*k,v*k])
 for(const side of [-1,1])ribbon(a.slice(1,side<0?8:7).map(([x,u,v],i)=>[x,side<0?u:v,[0,9,14,16,11,6,0][i]]),side)
 body(a,()=>{
  speck(125,101,-53,236,106,5,D+'a3')
  speck(116,109,-53,212,112,3,L+'8d')
  line(P,1.7,66,0,188,0,248,-2,271,-13,290,-15,322,-6)
 })
 p(B,323,-24,313,7,331,26,319,5)
 eye(351,-15,6);eye(343,1,6)
 p(D,351,13,395,-5,379,6,358,15)
 fin(310,5,[284,-6,254,6,279,15,310,14])
}
function wolf({name,D,B,M,P,L,fin,round,ribbon,body,speck,teeth,p,eye,line,gill}){
 const atl=name==='大西洋狼鱼',ber=name==='白令狼鱼',k=ber?.9:atl?1:1.06
 round(43,23)
 const a=[[37,-9,10],[68,-14,14],[113,-20,19],[158,-26,25],[207,-32,32],[258,-37,39],[305,-43,41],[343,-40,38],[372,-30,32],[389,-16,22],[395,2,13]].map(([x,u,v])=>[x,u*k,v*k])
 ribbon(a.slice(0,8).map(([x,u],i)=>[x,u,[1,13,15,16,16,17,14,1][i]]),-1)
 ribbon([[43,8,0],[76,12,11],[156,22,14],[201,26,14],[224,30,0]],1)
 body(a,()=>{
  if(atl)for(let i=0;i<10;i++){
   let x=64+26*i
   p(B,x-6,-45,x+10,-45,x+6,-7,x+14,16,x+9,35,x-3,9)
  }
  else if(ber){
   speck(125,60,-30,295,60,7,P+'8a',.63)
   speck(63,110,-27,228,53,3,L+'85')
  }else speck(84,48,-38,300,70,6.4,D)
 })
 gill(309,0,31*k)
 p(D,338,9,364,5,395,0,389,19,365,19)
 teeth(359,7,6)
 p(P,336,21,365,15,386,15,395,8,391,22,370,32)
 line(L,2,366,19,386,18,394,12)
 eye(355,-13,7,'d7b567')
 fin(306,8,[281,-1,251,2,235,16,244,36,266,43,290,35,303,22])
}
function wahoo({D,B,M,P,L,fin,p,line,eye,body,gill}){
 fin(62,0,[42,-12,7,-53,24,-16,34,0,22,18,6,55,41,15,59,7])
 fin(270,-21,[161,-27,230,-36,271,-49,262,-34,290,-19])
 for(let s of [-1,1]){
  p(B,117,16*s,101,36*s,146,28*s,166,16*s)
  for(let i=0;i<8;i++){
   let x=52+i*8
   p(M,x,s*(6+i),x-4,s*(13+i),x+9,s*(9+i))
  }
 }
 body([[44,-6,6],[89,-11,12],[145,-20,19],[209,-27,25],[267,-28,27],[319,-22,23],[355,-12,14],[397,-2,4]],()=>{
  for(let i=0;i<24;i++){
   let x=87+i*10
   p('154472bc',x,-34,x+5,-34,x+4,6,x,14+6*Math.sin(i))
  }
  line(P,1,63,1,138,6,220,7,246,-6,308,-9)
 })
 gill(305,0,20);eye(335,-8,5)
 p(D,323,8,398,-3,387,2,345,9)
 fin(305,3,[280,3,237,19,286,15])
}
function sharks({name,D,B,M,P,L,p,line,eye,body,beat}){
 const tiger=name==='虎鲨',x=tiger?117:60
 if(tiger){
  p(B,127,0,105,-13,59,-32,7,-65,24,-40,44,-33,41,-28,84,-4,63,36,85,26,114,8)
  p(M,9,-63,72,-29,120,-10,89,-11,44,-33)
  p(P,65,35,90,0,111,7)
 }else{
  p(B,66,-7,21,-66,7,-75,28,-19,38,0,24,34,10,63,24,54,64,7)
  p(M,17,-64,55,-8,41,-10)
  p(P,13,60,44,4,55,9)
 }
 const q=tiger?271:232
 p(B,q-43,-29,q-49,-41,q-33,-46,q-17,-76,q-4,-71,q+17,-33,q+32,-22)
 p(M,q-17,-76,q+12,-31,q-14,-37)
 for(const s of [-1,1])p(B,x+20,14*s,x+11,25*s,x+40,22*s,x+49,14*s)
 p(B,x+55,17,x+40,41,x+75,31,x+93,18)
 body(tiger?[[103,-8,8],[151,-17,16],[211,-31,30],[264,-40,38],[310,-41,40],[351,-31,30],[379,-21,21],[396,-7,6]]:
 [[49,-7,7],[105,-14,14],[167,-26,26],[226,-37,36],[279,-39,38],[323,-28,26],[362,-15,13],[398,-2,1]],()=>{
  p(L,83,5,192,17,294,13,379,3,400,15,253,60,126,36)
  if(tiger)for(let i=0;i<14;i++){
   const x=133+i*14,j=i%3*7
   p(D+'b8',x,-45,x+9,-42,x+4,-14,x+13,-5,x+12,10-j,x+2,-1-j)
  }
 })
 p(B,313,8,278,45,259,(tiger?77:60)+beat*3,tiger?297:284,47,324,15)
 p(M,310,8,259,(tiger?77:62)+beat*3,291,48)
 for(let i=0;i<5;i++){
  const x=309+i*5,y=tiger?10:16
  p(D,x,-y,x-2,1,x+3,15,x+1,0,x+2,-y+3)
 }
 eye(358,tiger?-7:-5,tiger?4:5,'b1c0b9')
 p(D,341,11,359,6,382,7,388,5,373,11,354,9)
 line(P,1,363,13,376,12,384,9)
}
function zebra({D,B,M,P,L,p,body,eye,spot,line,speck,beat}){
 p(B,203,6,172,29,209,18,229,6)
 p(B,164,6,141,17,172,14,188,9)
 p(M,212,-18,200,-26,204,-43,219,-41,241,-17)
 p(M,163,-11,149,-23,150,-31,170,-23,184,-9)
 body([[3,-17,-16],[27,-21,-8],[53,-18,2],[91,-14,7],[131,-11,10],[157,-9,10],[202,-17,14],[254,-30,26],[299,-36,34],[344,-30,29],[379,-19,20],[393,-9,12],[398,0,6]],()=>{
  speck(164,9,-32,375,62,3.1,D)
  for(const k of [-1,0,1])line(P,2.3,137,k*6,223,k*12,298,k*18,344,k*10)
 })
 p(M,341,11,314,39,277,62+beat*2,251,59,246,47,276,24,301,9)
 p(P,341,11,291,41,251,59,280,62,316,40)
 for(let i=0;i<15;i++)spot(D,268+i*3,47-i*1.6+Math.sin(i*11)*9,1.9)
 speck(6,208,-39,9,15,2,D);speck(4,155,-25,6,9,1.5,D)
 for(let i=0;i<5;i++)line(B,1.7,334+i*4,-6,336+i*4,7)
 eye(368,-9,4)
 line(D,2,367,9,377,13,392,9)
 line(P,2,389,6,392,17)
}
function stone({D,B,M,P,L,fin,p,body,gill,eye,spot,speck,line}){
 fin(83,0,[54,-25,26,-38,8,-25,5,9,24,38,70,19])
 fin(159,31,[80,38,101,59,167,62,206,49])
 for(let i=0;i<13;i++){
  const x=81+i*17,y=-23-41*Math.sin(i*.183)
  p(B,x-11,y+31,x+2,y-12,x+11,y-1,x+23,y-6,x+32,y+30)
  p(P,x+2,y-12,x+11,y-1,x+4,y+21)
 }
 body([[58,-15,15],[94,-24,27],[149,-41,43],[202,-52,55],[258,-59,66],[295,-55,60],[316,-72,64],[340,-68,61],[354,-46,52],[377,-43,42],[392,-52,11]],()=>{
  speck(95,67,-55,320,119,15,D+'95')
  speck(125,67,-68,313,120,6,L+'80')
 })
 for(let i=0;i<17;i++){
  let x=135+i*13,y=-36-Math.sin(i*.16)*19-10*Math.sin(i*8)
  p(M,x-7,y+13,x-8,y-6,x+4,y-14,x+12,y,x+24,y+6)
  p(P,x-8,y-6,x+4,y-14,x+8,y-6)
 }
 gill(290,0,52)
 p(D,320,14,349,-2,374,-33,392,-53,393,-18,364,7,339,19)
 p(P,319,22,357,7,386,-24,395,-45,398,-16,388,7,354,34)
 eye(329,-51,9)
 line(B,7,308,-51,321,-65,339,-62,347,-54)
 fin(275,2,[226,-11,171,-8,142,17,151,42,180,68,215,78,253,58,282,22])
 for(let i=0;i<16;i++)spot(D,168+i*4+6*Math.sin(i*22),10+i*3,2+2*Math.cos(i*3))
}

const byKind=new Map(species.map(r=>[r.kind,r]))
function draw(ctx,kind,width,shadow=false,t=0){
 const r=byKind.get(kind)
 if(!r)return false
 if(drawProfile(ctx,r.name,width,shadow,t))return true
 if(['spiderCrab','kingCrab','snowCrab','tasCrab','colossal'].includes(kind)){giant(ctx,kind,width,shadow,t);return true}
 if(r.giant||!r.shape){invertebrate(ctx,kind,width,shadow,t);return true}
 const {order,name}=r
 const mark=fieldMarks[name]
 const [half,base,fin,profile,tailForm,finForm,motif]=mark||[0,r.base,r.fin]
 const pattern=motif||r.pattern
 const whitefish=name==='北极白鲑',rat=name.endsWith('长尾鳕'),sleep=name==='南方睡鲨',seven=name==='七鳃鲨'
 const s=whitefish?'trout':name==='火焰神仙鱼'?'tang':r.shape
 const is=(...a)=>a.includes(s),has=x=>pattern.split('+').includes(x)
 let seed=[...r.name].reduce((a,c)=>(a*33+c.charCodeAt(0))>>>0,77)
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const mix=(a,b,v)=>a.match(/../g).map((c,i)=>Math.round(parseInt(c,16)*(1-v)+parseInt(b.slice(i*2,i*2+2),16)*v).toString(16).padStart(2,'0')).join('')
 const D=mix(base,'0a192d',.59),B=mix(base,'122733',.29),M=base,P=mix(base,'fff6d6',.42),L=mix(base,'ffffef',.76),F=fin,H=mix(fin,'fff8bf',.44),G=mix(fin,'162039',.4)
 ctx.save();ctx.scale(width/400,width/400)
 function path(a){ctx.beginPath();for(let i=0;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);ctx.closePath()}
 function p(c,...a){path(a);ctx.fillStyle='#'+(shadow?'163843':c);ctx.fill()}
 function dot(c,x,y,z){ctx.beginPath();ctx.arc(x,y,z,0,7);ctx.fillStyle='#'+(shadow?'163843':c);ctx.fill()}
 function eye(x,y,z){dot(D,x,y,z+1.6);dot(has('redeye')?'ff5838':has('iris')?'53beff':'ffd17a',x,y,z);dot('101f2c',x+z*.1,y,z*.76);dot('fffdf0',x+z*.33,y-z*.32,z*.24)}
 function fan(x,y,pts,c=F,a=G,b=H){
 p(c,x,y,...pts)
 for(let i=2;i<pts.length;i+=2){let [u,v,j,k]=pts.slice(i-2,i+2);p(i%4?a:c,x,y,u,v,j,k);p(b,x,y,u,v,u*.82+j*.18,v*.82+k*.18)}}
 const shark=is('shark','hammer'),round=is('disk','angel','banner','deep','tang','flat','box','horn','parrot'),cat=is('cat','longcat')
 if(is('ray')){
 const marine=has('speck'),r=marine?122:95,wave=Math.sin(t*2)*9
 p(D,-31,-8,-110,1,-155,wave,-196,12+wave,-166,7+wave,-104,7,-31,11)
 for(const side of [-1,1]){
  ctx.save();ctx.scale(1,side)
  const rim=marine?[-63,16,-42,54,-15,92,32,r,94,79,132,35,165,0]:[-48,22,-27,63,14,90,63,r,113,80,154,42,168,0]
  p(B,-60,-1,...rim,168,-1)
  fan(58,0,rim,M,B,P)
  p(M,-41,0,14,46,95,53,152,21,168,0)
  p(B,-66,0,-8,21,84,25,156,0)
  p(P,62,9,116,13,150,2,112,9)
  if(!shadow&&!has('plain'))for(let i=0;i<54;i++){
   const x=-14+rnd()*129,y=11+rnd()*(60-Math.abs(x-49)*.51)
   dot(has('pearl')?F:D,x,y,1+rnd()*3.4)
  }
  dot(D,87,21,8);eye(110,18,6)
  ctx.restore()
 }
 ctx.restore();return true}
 // 锤头从背面展示，双眼位于头翼外端，尾柄随游动偏转。
 if(name==='深海狮子鱼'){
  const z=Math.sin(t*2)*9
  p('c69293',-193,59+z,-156,24,-89,-6,31,-49,111,-58,146,-42,172,-13,170,13,149,43,88,61,9,45,-77,21,-130,31)
  p('f5d2bc',-185,55+z,-91,5,22,-21,141,-35,170,-9,163,20,137,41,83,53,9,39,-77,17,-126,27)
  p('ad606b',-168,41+z,-76,1,34,-39,97,-46,63,-18,-71,10)
  p('de9887',12,16,73,-4,125,29,71,47)
  fan(83,3,[45,4,-1,28,-6,52,25,72,61,75,86,52,95,22],'d4867b','ab6666','ffdfc4')
  eye(128,-19,9);p(D,119,15,169,4,152,12)
  ctx.restore();return true
 }
 if(is('hammer')){
  const a=Math.sin(t*2)*13
  p(B,-94,0,-150,-12+a,-191,-43+a,-167,a,-184,28+a,-145,9+a)
  for(const d of [-1,1]){
   p(D,-82,0,-119,29*d,-57,10*d,-10,2*d)
   p(B,73,9*d,-12,84*d,8,49*d,12,10*d)
   p(M,73,9*d,-12,84*d,38,20*d)
   p(B,-151,a,0,32*d,71,29*d,113,17*d,137,29*d,159,0)
   p(M,-150,a,0,19*d,67,25*d,147,6*d,158,0)
   p(B,98,0,121,24*d,109,64*d,114,84*d,145,85*d,159,52*d,159,29*d,177,0)
   p(M,118,0,137,32*d,118,76*d,140,82*d,155,51*d,155,28*d,175,0)
   p(P,141,80*d,156,29*d,175,0,163,34*d,146,83*d)
   eye(136,79*d,5)
  }
  p(D,-78,0,42,-5,67,0,39,6)
  p(P,-78,0,30,-2,43,-5,31,0)
  ctx.restore();return true
 }
 const loach=name==='泥鳅',duck=name==='虎纹鸭嘴',broadCat=is('longcat')&&!duck
 const roundTail=loach||name==='非洲尖齿鲶'||name==='鲶鱼'||is('gar','dragon')
 const h=half||({slim:32,minnow:37,eel:23,cat:50,disk:94,carp:62,big:74,deep:78,trout:43,bream:55,bass:60,sail:46,longcat:36,sturgeon:36,gar:24,pike:31,angel:88,fang:52,pleco:39,betta:58,archer:53,dragon:46,knife:39,wing:40,nose:39,goby:43,tuna:49,grouper:64,trigger:79,cod:49,sword:36,shark:37,flat:68,wolf:40,jack:61,tang:88,horn:73,hammer:40,box:62,banner:78,parrot:70,wrasse:51})[s]*(.94+.1*rnd())
 if(!h)throw Error(s)
 let x0=is('betta')?-63:round?-88:is('eel','knife','longcat')?-164:-123
 let end=is('sword')?78:is('gar','nose')?107:is('sturgeon')?122:round?151:178
 if(is('flat')){x0=-129;end=179}
 if(rat)x0=-181
 if(roundTail||duck)x0=-130
 if(duck)end=124
 if(is('nose'))end=138
 if(is('sturgeon'))end=134
 if(is('pike')&&name!=='军曹鱼')end=138
 if(mark){x0=tailForm==='point'?-186:profile==='disc'?-95:-123;end=is('sword')?86:profile==='ice'?128:181}
 let w=end-x0,X=u=>x0+w*u
 let taper=is('eel','knife','longcat')?.04:is('goby','box','wolf')?.49:shark?.32:.22
 let top=[taper,.39,.76,1,.94,.63,.24],bot=[taper,.34,.68,.94,.91,.64,.22]
 if(is('archer','dragon','wing','gar','knife'))top=[taper,.66,.92,.95,.82,.65,.52]
 if(is('goby','grouper','wolf','big','box','cat'))bot=[taper,.4,.65,.88,1,.93,.52]
 if(shark||is('tuna','sword','jack')){top=[taper,.33,.75,1,.87,.49,.07];bot=[taper,.27,.73,.95,.84,.46,.14]}
 if(is('eel','longcat','wolf')){top=[taper,.71,.92,1,1,.81,.48];bot=[taper,.66,.9,1,.94,.8,.34]}
 if(is('disk','angel','tang','banner'))top=[.15,.44,.87,1,.85,.51,.07]
 if(rat){top=[.02,.1,.28,.55,1,.8,.19];bot=[.03,.15,.31,.66,1,.9,.42]}
 if(is('flat')){top=[.23,.47,.86,1,.76,.48,.12];bot=[.24,.44,.78,.96,.79,.47,.14]}
 if(has('spikes')&&is('goby')){top=[.36,.5,.82,1.4,1.55,1.18,.38];bot=[.4,.5,.86,1,1.1,.78,.18]}
 if(is('box')){top=[.21,.32,.83,1,.96,.63,.08];bot=[.21,.43,.92,.96,.94,.61,.2]}
 if(is('wolf')||sleep){top=[.35,.59,.8,.97,1,.83,.39];bot=[.33,.6,.77,.9,.92,.75,.3]}
 if(is('cod')){top=[.22,.46,.78,1,.88,.51,.1];bot=[.2,.34,.68,.99,1,.6,.16]}
 if(is('knife')&&!rat){top=[.025,.21,.62,1.18,1.05,.61,.18];bot=[.04,.29,.55,.79,.81,.57,.18]}
 if(is('cat')||duck){top=[.34,.54,.82,.95,.91,.67,.24];bot=[.29,.49,.76,.92,.9,.53,.21]}
 if(is('gar','pike')){top=[.4,.75,1,.98,.91,.68,.39];bot=[.38,.69,.91,.87,.78,.68,.39]}
 if(is('dragon')){top=[.56,.81,.94,.91,.79,.67,.7];bot=[.57,.87,1,.88,.65,.2,-.5]}
 if(is('eel')&&!loach){top=[.05,.5,.87,1,1,.8,.27];bot=[.04,.48,.77,.9,.95,.69,.32]}
 if(is('sturgeon')){top=[.3,.56,.84,1.06,1,.64,.25];bot=[.28,.55,.88,.94,.85,.51,.38]}
 if(mark){
  top=contours[profile];bot=top.map((z,i)=>i===6?Math.max(.12,z*.83):z*(i<4?.9:.96))
  if(name==='鲢鱼'||name==='鳙鱼')top=[.22,.52,.9,1,.93,.59,.36]
  if(name==='隆头鹦哥鱼'||name==='坦噶尼喀六间鱼')top=[.33,.63,.85,.98,1.08,1.04,.17]
  if(name==='射水鱼')top=[.27,.71,.95,.95,.91,.73,.4]
  if(profile==='bull')bot=[.3,.37,.68,.91,1,.87,.35]
  if(profile==='ice')bot=[.3,.42,.67,.9,1,.57,.31]
 }
 let u=[0,.15,.35,.56,.76,.92,1],at=(v,a)=>{let i=1;while(i<6&&u[i]<v)i++;return a[i-1]+(a[i]-a[i-1])*(v-u[i-1])/(u[i]-u[i-1])}
 let T=v=>-h*at(v,top),U=v=>h*at(v,bot)
 const sw=t?Math.sin(t*3+order)*9:0
 function fringe(from,to,height,side,colour=F){
  const outside=[],inside=[],edge=side<0?T:U
  for(let j=0;j<=14;j++){
   const v=from+(to-from)*j/14,x=X(v),z=Math.sin(j*Math.PI/14)**.65
   outside.push(x-z*10,edge(v)+side*height*z);inside.unshift(x,edge(v)-side*3)
  }
  p(colour,...outside,...inside)
  if(!shadow)for(let j=1;j<14;j++){
   const v=from+(to-from)*j/14,x=X(v)
   p(H,x-1,edge(v),outside[2*j],outside[2*j+1],x+1,edge(v))
  }
 }
 if(mark){
  const z=Math.min(76,26+h*.64)
  if(tailForm==='fork'||tailForm==='moon'||tailForm==='notch'){
   const notch=tailForm==='notch'?19:tailForm==='moon'?45:37
   fan(x0+9,0,[x0,-11,-166,-z*.83,-189,-z,-187+notch*.7,-z*.4+sw,-188+notch,sw,-187+notch*.7,z*.39+sw,-190,z+6,-169,z*.89,x0,12])
  }else if(tailForm==='round')fan(x0+11,0,[x0,-h*.36,-159,-z*.74,-178,-z*.69,-188,-z*.36,-190,sw,-186,z*.52,-169,z*.78,-150,z*.68,x0,h*.37])
  else if(tailForm==='upper')fan(x0+14,0,[x0,-8,-163,-61,-193,-79,-174,-42,-150,-2,-172,37,-155,32,x0,9])
  else if(tailForm==='pointed')fan(x0+7,0,[x0,-12,-169,-25,-191,sw,-163,28,x0,12])
  const blade=(v,z,lean,span=42)=>{
   const x=X(v),y=z<0?T(v):U(v),d=Math.sign(z)
   fan(x,y-8*d,[x-span*.6,y-7*d,x-lean*.93-span*.23,y+z*.4,x-lean,y+z,x+6,y+z*.63,x+span*.51,y-8*d])
  }
  const spines=(a,b,n,z)=>{
   for(let j=0;j<n;j++){
    const v=a+j*(b-a)/n,x=X(v),y=T(v),l=z*(.5+.5*Math.sin(j*3/n))
    p(G,x-10,y+5,x-10,y-l,x+10,y+4);p(F,x-10,y-l,x+8,y-3,x+10,y+5)
   }
  }
  switch(finForm){
   case 'archer':fringe(.12,.57,22,-1);fringe(.1,.45,26,1);break
   case 'sail':blade(.5,-43,26,82);fringe(.1,.32,17,1);break
   case 'glass':fringe(.02,.7,14,1);break
   case 'carp':fringe(.17,.63,24,-1);fringe(.12,.32,14,1);break
   case 'bream':blade(.55,-29,27,58);fringe(.04,.5,23,1);break
   case 'angel':for(let d of [-1,1]){fringe(.14,.65,24,d);blade(.46,55*d,47,81)}break
   case 'gourami':fringe(.1,.53,24,-1);fringe(.04,.72,21,1);break
   case 'cat':blade(.64,-35,14);fringe(.08,.21,11,-1);fringe(.04,.47,21,1);break
   case 'silver':case 'small':blade(.53,-23,17);fringe(.09,.34,10,1);if(finForm==='silver')fringe(.11,.2,6,-1);break
   case 'salmon':blade(.53,-29,14);fringe(.11,.2,9,-1);fringe(.1,.28,17,1);break
   case 'eel':fringe(.01,.81,9,-1);fringe(.01,.58,8,1);break
   case 'spiny':case 'perch':case 'croak':case 'ice':
    fringe(.07,.46,finForm==='croak'?12:20,-1);spines(.46,.77,finForm==='ice'?6:10,finForm==='ice'?39:28);fringe(.1,.35,17,1);break
   case 'twin':fringe(.07,.49,19,-1);fringe(.51,.7,24,-1);fringe(.09,.46,14,1);break
   case 'cobia':fringe(.06,.58,18,-1);spines(.6,.8,7,9);fringe(.08,.5,14,1);break
   case 'jack':fringe(.08,.52,10,-1);fringe(.07,.49,10,1);blade(.47,-29,46);blade(.4,21,35);spines(.56,.69,5,13);break
   case 'mackerel':case 'tuna':
    blade(.64,-30,19);blade(.31,-16,19);blade(.29,16,16)
    for(let j=0;j<6;j++)for(let d of [-1,1]){const v=.025+j*.037,x=X(v),y=d<0?T(v):U(v);p(F,x-5,y+8*d,x+7,y-2*d,x-5,y-3*d)}
    break
   case 'mako':case 'dog':case 'sword':
    blade(.52,finForm==='dog'?-36:-57,23,63);blade(.16,finForm==='dog'?-25:-12,10,26);blade(.3,15,18);break
   case 'pom':case 'opah':
    for(let d of [-1,1]){fringe(.06,.73,13,d);blade(.38,34*d,51,58)}break
   case 'reef':case 'low':case 'file':
    fringe(.04,finForm==='file'?.54:.81,finForm==='reef'?26:16,-1);fringe(.05,.59,finForm==='reef'?26:14,1)
    if(finForm==='file')blade(.61,-45,16,14)
    break
  }
 }else {
 if(is('sturgeon')){
  fan(-105,0,[-125,-13,-166,-59,-192,-66,-154,-9,-149,2,-170,33,-152,31,-118,9],B,D,P)
 }else if(duck||name==='斑点叉尾鮰'||name==='蓝鲶'||name==='黄颡鱼'){
  fan(x0+9,0,[x0,-15,-174,-46,-187,-45,-154,0,-188,49,-169,45,x0,16])
 }else if(roundTail||is('flat','wolf','box')||is('goby')&&has('spikes')){
  fan(x0+7,0,[x0-14,-21,-176,-42,-185,-26,-187,0,-182,29,-174,40,x0-15,20])
 }else if(is('betta')){
  const rim=[]
  for(let i=0;i<=18;i++){
   const a=-1.39+i*.154
   rim.push(-61-125*Math.cos(a)+4*Math.sin(t*2+i),110*Math.sin(a)+sw*.37)
  }
  fan(-49,0,rim,'bb2836','e25a38','ffb27b')
 }
 else if(shark||is('sword','tuna','jack')){
 let z=shark?100:80
 fan(x0+12,0,[-150,-36,-186,-z+sw,-168,-28,-155,sw,-178,z*.83+sw,-149,33],F,G,M)}
 else if(!is('eel','longcat','knife')){
 let z=Math.min(68,h*.69+19),flat=is('grouper','goby','wrasse','box','pleco','wolf','parrot')
 fan(x0+16,0,[x0-16,-z*.61,-178,-z+sw,-186,-z*.35+sw,flat?-186:-156,sw,-185,z*.42+sw,-177,z+sw,x0-17,z*.62])}
 if(rat){
  fringe(.01,.72,12,-1);fringe(.02,.8,13,1)
  fan(77,-32,[46,-37,50,-81,66,-70,88,-35])
 }else if(is('knife')||broadCat||is('eel')&&!loach){
  fringe(.01,.8,is('knife')?19:11,1,B)
 }else if(is('dragon'))fringe(.01,.54,14,1)
 if(is('flat')){
  fringe(.01,.94,22,-1);fringe(.03,.86,21,1)
 }else if(is('box')){
  fringe(.07,.32,25,-1);fringe(.09,.32,23,1)
 }else if(sleep||seven){
  for(const v of (seven?[.28]:[.18,.54])){
   const x=X(v),y=T(v);p(B,x-24,y+9,x-22,y-14,x-13,y-19,x+11,y-9,x+29,y+7)
  }
 }else if(is('knife')){
  if(name==='小丑刀鱼')fringe(.5,.59,10,-1)
 }else if(is('eel')||broadCat||name==='非洲尖齿鲶'){
  if(loach)fringe(.44,.62,15,-1);else if(name==='欧洲六须鲶')fringe(.62,.72,12,-1);else fringe(.01,.73,10,-1)
 }else if(is('cat')||duck){
  fringe(.52,.68,31,-1);fringe(.07,.26,11,-1);if(duck)fringe(.09,.28,14,1)
 }else if(shark||is('sword','tuna','jack')){
 p(B,X(.36),-h*.5,X(.49),-h*1.4,X(.48),shark?-108:-80,X(.62),-h*.8)
 p(M,X(.48),shark?-108:-80,X(.62),-h*.8,X(.55),-h*.86)
 p(B,X(.12),-9,X(.18),-35,X(.23),-19)
 if(!shark)for(let i=0;i<5;i++)for(let a of [-1,1]){let v=.03+i*.045;p(F,X(v),a*(-T(v)-2),X(v),a*(-T(v)+8),X(v+.04),a*(-T(v)))}}
 else if(is('sail')){
  fan(42,-21,[-61,-28,-66,-76,-46,-87,9,-92,42,-83,65,-61,71,-23])
  if(!shadow)for(let j=0;j<8;j++)for(let k=0;k<3;k++)dot(k===2?'c58162':D,-51+j*14,-67+k*10,2.6)
 }
 else if(is('betta')){fringe(.05,.61,45,-1);fringe(.03,.74,66,1)}
 else if(is('angel','banner')){
 p(F,X(.08),0,X(.08),-105,X(.38),-117,X(.64),-88,X(.64),0);fan(X(.61),-h*.32,[X(.08),-h*.29,X(.08),-111,X(.23),-142,X(.45),-132,X(.64),-101,X(.64),-h*.56])
 if(is('banner'))p(L,X(.58),-80,-34,-140,-172,-144,-48,-125,X(.48),-61)}
 else if(is('goby')&&has('spikes')){
  for(let i=0;i<11;i++){
   const v=.15+i*.064,x=X(v),y=T(v)
   p(G,x-10,y+8,x-14,y-11-19*rnd(),x+13,y+9)
   p(H,x-14,y-14,x+4,y,x+9,y+7)
  }
 }else if(is('bass')){
  fringe(.085,.39,21,-1)
  for(let j=0;j<9;j++){
   const v=.41+.037*j,x=X(v),y=T(v)
   p(F,x-12,y+6,x-13,y-12-15*Math.sin(j*.38),x+6,y+5)
  }
 }else if(is('trout')&&name!=='赤眼鳟'){
  fringe(.08,.17,11,-1)
  fan(X(.51),-h*.83,[X(.32),-h*.63,X(.42),-h-24,X(.5),-h-19,X(.59),-h*.78])
 }else if(is('minnow'))fringe(.28,.52,16,-1)
 else if(is('cod','goby')){
  const three=is('cod')&&name!=='裸盖鱼'
  const count=three?3:2
  for(let j=0;j<count;j++)fringe(.06+j*.69/count,.04+(j+1)*.69/count,17+5*j,-1)
  if(three){fringe(.08,.32,14,1);fringe(.36,.62,17,1)}
 }
 else if(!is('box','wing','minnow')){
 let from=is('pike','gar','sturgeon','dragon')?.07:is('trout','slim','bream','carp','cat')?.32:.12
 let to=is('pike','gar','sturgeon','dragon')?.32:is('bass','grouper','tang','flat','parrot','wrasse','wolf','eel')?.82:.62
 let pts=[]
 for(let i=0;i<=12;i++){let v=from+(to-from)*i/12;pts.push(X(v),T(v)-(i===0?0:has('spikes')?i%2?46:9:is('bass','grouper')?i%2?29:14:is('eel','wolf')?10:11+19*i/12))}
 p(F,X(from),0,...pts,X(to),0);fan(X(to-.07),T(to-.07)*.55,pts)}
 if(!is('eel','longcat','knife','shark','hammer','flat','box','cod','dragon','betta')){
 let z=is('angel','betta')?135:is('flat','tang')?110:h*.83+23
 fan(X(.39),h*.47,[X(.1),h*.26,X(.14),z*.82,X(.24),z,X(.36),z*.84,X(.39),h*.29])
 if(!is('flat','box'))fan(X(.68),h*.6,[X(.48),h*.65,X(.46),h+23,X(.61),h+12,X(.65),h*.6])}
 }
 if(is('nose')){
  p(B,117,-9,138,-6,151,15,163,39,185,54,183,62,153,48,131,23,116,10)
  p(P,122,5,154,42,185,58,183,62,153,48,131,23)
 }else if(is('sturgeon')){
  p(B,99,-21,154,-8,191,4,161,9,116,10)
  p(P,125,-6,191,4,154,10,111,11)
 }else if(profile==='ice'||is('gar')||duck||is('pike')&&end===138){
  const z=is('gar')?6:9
  p(M,end-10,-12,end+18,-z,174,-z,187,-z-3,191,-3,185,4,end+20,z,end-12,11)
  p(P,end-4,2,189,-3,183,4,end+20,z,end-4,9)
 }else if(is('sword')){
  p(B,53,-18,94,-12,194,-12,103,-5,74,0)
  p(L,60,4,118,-6,100,1,69,7)
 }
 if(is('horn')){const horn=name==='鼻鱼'?178:157;p(B,81,-48,horn,-57,119,-27);p(P,93,-48,horn,-57,119,-45);dot(F,-106,0,6)}
 if(motif==='banner')p(L,60,-63,37,-144,-38,-149,-152,-117,-32,-139,18,-132,30,-62)

 let outline=u.flatMap((v,i)=>[X(v),-h*top[i]]).concat([...u].reverse().flatMap(v=>[X(v),U(v)]))
 p(M,...outline)
 ctx.save();path(outline);ctx.clip()
 for(let i=0;i<6;i++){
 let v=u[i],q=u[i+1],a=X(v),b=X(q),j=T(v),k=T(q),l=U(v),n=U(q)
 p(B,a,j,b,k,b,k*.56,a,j*.39)
 p(i%2?M:mix(M,B,.38),a,j*.39,b,k*.56,a,l*.27)
 p(P,a,l*.27,b,k*.18,b,n,a,l)
 p(L,a,l*.65,b,n*.43,b,n,a,l)
 p(mix(M,P,.45),a,l*.27,b,k*.18,b,n*.23)}
 if(is('flat')){
  p(B,x0,0,X(.49),-15,end,-7,end,h,x0,h)
  for(let i=0;i<61;i++)dot(i%3?M:P,X(.1+rnd()*.77),h*(rnd()*1.6-.8),1+rnd()*5)
  p(P,x0,0,21,-3,51,-14,95,-14,115,-8,57,-10,25,1)
 }
 if(name==='黄箱鲀')for(let i=0;i<5;i++)for(let j=0;j<7;j++)dot('473129',-31+j*25+i%2*12,-49+i*23,4.2)
 if(name==='虎鲨')for(let i=0;i<10;i++){
  const x=-96+i*18;p(D,x,-44,x+12,-44,x+5,8-6*Math.cos(i),x+3,-15)
 }
 if(mark){
  if(motif==='nose'&&name==='天狗吊'){p('423a37',103,-53,158,-37,151,-14,112,-7);p('d5b34b',100,-47,142,-41,102,-40)}
  if(name==='黄尾鲴')p('ebba4f',-128,0,-91,-10,-90,8)
  if(motif==='glass')p('c2e8e09c',x0,-h,end,-h,end,h,x0,h)
  if(motif==='zebra')for(let j=0;j<6;j++){const x=X(.09+j*.15);p('1d2430',x-12,-h,x+5,-h,x+22,h,x,h)}
  if(motif==='sunset')p('eea83bec',x0,-h,45,-h,0,h,x0,h)
  if(motif==='bitter')p('1b8989',x0,0,20,-7,24,2,x0,6)
  if(motif==='pink')p('f9bda580',x0,-h,end,-h,end,h,x0,h)
  if(motif==='ribbon'||motif==='pencil')for(let i=0;i<(motif==='pencil'?2:6);i++){
   const y=i*h*.26-h*(motif==='pencil'?.16:.72)
   p('202437',x0,y*.32,31,y-5,end,y*.6,31,y+5,x0,y*.32+4)
  }
  if(motif==='diagonal'||motif==='banner')for(let i=0;i<(motif==='banner'?2:10);i++){
   const x=-82+i*(motif==='banner'?105:21),w=motif==='banner'?42:4
   p('283039',x+51,-h,x+51+w,-h,x+w-24,h,x-24,h)
  }
  if(motif==='tigerbarb'||motif==='peacock'){
   for(let v of (motif==='peacock'?[.29,.51,.7]:[.1,.37,.59,.86])){let x=X(v);p(D,x-19,-h,x+16,-h,x+6,h,x-12,h)}
   if(motif==='peacock'){dot(H,-86,0,13);dot(D,-86,0,9)}
  }
  if(motif==='broken')for(let i=0;i<13;i++){const x=X(.05+i*.06);p(D,x-9,-6,x+10,-11,x+12,4,x,10,x-7,3)}
  if(motif==='sun'||motif==='jewel'){
   dot(motif==='sun'?'cc642a':'ba2d57',32,57,49)
   for(let i=0;i<43;i++)dot('70d9cd',X(.16+rnd()*.59),h*(rnd()-.66),3)
   dot(D,92,-10,11)
  }
  if(motif==='wrasse')for(let i=0;i<8;i++)p('e57881',98+i*11,-41,91+i*11,-3,120+i*11,31,84+i*11,-2)
  if(motif==='mottle')for(let i=0;i<128;i++)dot(rnd()<.65?D:H,X(rnd()),h*(rnd()*2-1),1+rnd()*3)
  if(motif==='coal'||motif==='blue'||motif==='yellowfin')p(motif==='coal'?'19233591':motif==='blue'?'0058888a':'ffcd00ab',-200,-120,200,-120,200,120,-200,120)
  if(motif==='opal')p('e045397e',-120,5,70,-8,160,-46,165,119,-120,120)
  if(['gold','silver','scute','yellow','blue'].includes(motif))p(motif==='yellow'?'ffd451':motif==='gold'?'ffc23c':motif==='blue'?'37b8db':'f0ffff91',x0,0,X(.56),-h*.19,end,-h*.1,X(.54),1,x0,4)
  if(motif==='scute')for(let i=0;i<16;i++){const x=x0+i*8;p(L,x,-5,x+6,-1,x,6,x+2,0)}
  if(motif==='waves')for(let i=0;i<17;i++){
   const x=X(.09+i*.04),y=T(.09+i*.04)
   p(D,x-2,y,x+6,y,x-2,y*.55,x+6,-4,x+1,-4,x-7,y*.53)
  }
  if(motif==='pin')for(let i=-3;i<=3;i++)p('32263254',x0,0,X(.54),i*h*.2-2,X(.76),i*h*.18,X(.54),i*h*.2+1)
  if(motif==='spotline')for(let i=0;i<9;i++)dot(D,X(.25+i*.056),-7,2+i*.2)
  if(motif==='saddle'||motif==='ice')for(let i=0;i<5;i++){
   const x=X(.13+i*.14);p(B,x-19,-h,x+17,-h,x+4,7,x-9,-4)
  }
  if(['opal','salt','marble','sand','saddle','blueSpot'].includes(motif))for(let j=0;j<55;j++){
   const v=.08+rnd()*.77,y=T(v)+rnd()*(U(v)-T(v))*(motif==='opal'?.94:.64)
   dot(motif==='opal'?L:motif==='blueSpot'?'07599d':motif==='marble'&&j%3?P:D,X(v),y,1+rnd()*(motif==='marble'?6:2.6))
  }
 }
 if(has('black'))p(D,x0,3,end,0,end,h,x0,h)
 if(has('gold')||has('belly'))p(F,X(.26),h*.48,X(.72),h*.29,end,h*.66,X(.47),h*1.2)
 if(has('palette')){p('142855',x0,-6,22,-68,128,-36,61,-38,11,4,84,31,-32,6);dot(M,19,-25,18)}
 if(has('scale')||has('ribs'))for(let i=0;i<10;i++){let v=.16+i*.06,x=X(v);if(has('ribs'))p(L,x,T(v)*.68,x-10,U(v)*.7,x+2,T(v)*.68);else for(let j=-2;j<3;j++){let y=j*h*.24;p(j<0?B:P,x,y,x+6,y+5,x+14,y,x+7,y+8)}}
 if(has('bars')||has('tiger')||has('saddles')||has('slash')){
 let n=has('tiger')?12:has('zebra')?8:has('slash')?6:5
 for(let i=0;i<n;i++){let v=.1+i*.72/n,x=X(v),z=w*.33/n,y=has('tiger')?h*(rnd()*.55-.27):has('saddles')?h*.14:h,shade=has('zebra')?H:D,dx=has('slash')?52:0
 p(shade,x-z,-h,x+z,-h,x+z*.6-dx*.45,-h*.35,x+z*.25-dx,y,x-z*.55-dx*.6,-h*.08,x-z*1.3-dx*.3,-h*.52)}}
 if(has('stripe')||has('line')||has('band')||has('goldline')||has('neon')||has('rainbow')){
 let c=has('goldline')?F:has('neon')?'48f2e9':has('rainbow')?'f8c53c':has('line')?P:D
 p(c,x0,-2,X(.5),-h*.19,end,-h*.15,X(.52),h*.06,x0,4)
 if(has('neon')||has('rainbow'))p(F,x0,5,X(.67),h*.09,X(.33),h*.46,x0,8)}
 if(has('lines')||has('lowerlines'))for(let i=has('lowerlines')?1:-2;i<=3;i++){let y=h*i*.18;p(D,x0,y*.24,X(.55),y-2,X(.82),y*.7,X(.55),y+1)}
 for(let a of ['cloud','speck','spot','pearl','redspot','mosaic'])if(has(a))for(let i=0;i<(a==='speck'?78:a==='cloud'?17:34);i++){
 let x=X(.09+rnd()*.69),y=h*(rnd()*1.55-.87),z=1+rnd()*(a==='cloud'?14:a==='speck'?1.5:3.3)
 if(a==='redspot'||a==='mosaic')dot(D,x,y,z+1.4)
 dot(({pearl:L,redspot:i%2?'ee4c27':D,mosaic:i%3?'59d7d6':H,cloud:B})[a]||D,x,y,z)}
 if(has('armor'))for(let i=0;i<12;i++){let v=.06+i*.068;for(let y of [T(v)*.85,1])p(L,X(v)-8,y,X(v),y-5,X(v)+8,y,X(v),y+3)}
 if(has('eyes')||has('target'))for(let i=0;i<(has('eyes')?6:1);i++){let x=X(.14+.087*i),y=has('eyes')?12:0;dot(H,x,y,9);dot(D,x,y,6)}
 if(has('mask'))p(D,X(.74),-h,X(.87),-h,X(.94),h,X(.82),h)
 if(shark)for(let i=0;i<(has('seven')?7:5);i++){let x=X(.65)+i*5;p(D,x,-11,x-3,2,x+2,12,x+1,0)}
 else p(B,X(.72),-h*.49,X(.68),h*.2,X(.76),h*.67,X(.7),h*.18)
 ctx.restore()
 if(name==='南极鳚鱼')fan(103,0,[74,2,41,24,62,34,87,29,96,21],F,G,H)
 else if(motif==='albacore')fan(91,2,[61,-1,-59,38,-21,41,46,23,81,14],F,G,H)
 else if(profile==='ice'||profile==='bull')fan(93,1,[62,2,20,24,27,41,50,55,76,52,96,23],F,G,H)
 else if(has('spikes')&&is('goby')){
  fan(X(.71),0,[34,-5,10,13,1,38,14,52,49,47,76,23],F,G,H)
 }else if(is('wing')||has('wing')){
  const fly=name==='飞鱼',lift=Math.sin(t*2)*7
  if(name==='红鲂鮄'){
   fan(93,0,[27,-31,-58,-51,-124,-21,-112,24,-58,55,18,58,63,29],'1b6a83','214053','54cbd2')
   for(let i=0;i<8;i++)dot('6ed2d5',-91+11*i,13+Math.sin(i)*14,3)
  }else fan(X(.74),0,fly?[26,-18,-98,-60+lift,-169,-69+lift,-135,-28,-64,-6,20,12]:[37,-24,-42,-57+lift,-85,-49,-125,-16,-75,3,-118,27,-56,35,18,24],F,G,H)
  if(!fly)for(let i=0;i<3;i++)p(D,58-i*8,16,14-i*20,68+i*4,62-i*8,18)
 }
 else if(shark) p(B,X(.73),5,X(.46),sleep?46:81,X(.54),33,X(.62),6)
 else if(!is('eel','flat'))fan(X(.72),h*.06,[X(.55),h*.12,X(.44),h*.49,X(.58),h*.55,X(.69),h*.31],F,G,H)
 if(has('thread')||is('angel')||finForm==='gourami')for(let i=0;i<2;i++)p(F,X(.66)+i*15,h*.64,10+i*23,144,X(.66)+i*15+4,h*.64)
 if(shark){
  eye(146,-7,5)
  p(D,117,16,129,11,154,9,142,13)
  ctx.restore();return true
 }
 if(profile==='ice'){eye(83,-18,12);p(D,76,10,114,2,189,-4,123,6);ctx.restore();return true}
 if(is('gar','sturgeon','nose','sword')||duck||is('pike')&&end===138){
  eye(end-25,-h*.35,is('gar')?5:7)
  if(is('sturgeon')){
   p(D,94,16,115,8,127,11,110,12)
   for(let i=0;i<4;i++){const x=130+i*5;p(P,x,7,x-7,27-i,x+3,7)}
  }else if(is('nose'))p(D,108,2,135,4,122,7)
  else if(is('sword'))p(D,40,6,118,-6,66,5)
  else{
   p(D,end-34,6,end+11,-1,189,-4,end+9,2)
   if(duck)for(let i=0;i<3;i++)p(L,149+i*9,0,107,35+i*13,9+i*22,49+i*13,109,31+i*13,145+i*9,1)
  }
  ctx.restore();return true
 }
 if(is('dragon')){
  eye(142,-h*.42,9)
  p(D,107,9,142,-4,178,-h*.65,148,-3,126,7)
  for(let d of [-1,1])p(F,173,-h*.54,198,-h*.78+d*5,174,-h*.62)
  ctx.restore();return true
 }
 let ey=name==='鲢鱼'||name==='鳙鱼'?h*.14:is('flat')?-15:-h*.29,ex=X(is('goby','wolf','cat')?.87:.854)
 if(is('flat'))eye(ex-9,6,8)
 eye(ex,ey,Math.min(is("flat")?8:14,5+h*.105)+(is('minnow','goby')?2:0))
 if(motif==='beak'||motif==='pink')p(L,159,3,end+4,-7,end+6,5,end,12,160,13)
 let mouth=h*.09
 p(D,end-1,mouth,X(is('grouper','bass','wolf')?.78:.86),h*.24,end-10,mouth+4)
 if(name==='吸血鬼鱼')for(let j=0;j<2;j++)p(L,145+j*12,12,149+j*12,-9,155+j*12,11);else if(has('fang'))for(let i=0;i<4;i++){let x=end-8-i*7;p('fff6d6',x,mouth+2,x-4,mouth+2,x-4,mouth+(i===1?13:8))}
 if(cat||has('barb')||is('cod')||name==='玻璃猫鱼'){
 let z=cat?98:name==='玻璃猫鱼'?67:25
 for(let i=0;i<(cat?3:1);i++){let x=end-9-i*6,y=h*.13+i*2;p(cat?H:D,x,y,x-3,y+13,x-25,y+24+i*13,x-z+i*16,y+32+i*17+Math.sin(t+i)*4,x-27,y+21+i*13,x-7,y+11,x-4,y)}}
 ctx.restore();return true
}
const api={species,draw,drawProfile,profileHeight}
root.Fishing203=root.Fishing195=api
if(typeof module!=='undefined')module.exports=api


})(globalThis);
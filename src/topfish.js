// Top view of the floating creel. The rim, weave and submerged floor are static.
(()=>{
 const {sin,cos,PI,min,max,hypot}=Math, tau=PI*2;
 const W=680,H=392, cx=340,cy=196;
 const colors=[
  '23444d 467177 8bada3 dce5bd 55694d bfc171',
  '573925 937044 d5a750 ffe6a0 a43c22 ff8539',
  '253f38 56734a 94ab69 e0dfac 405448 b9a657',
  '112f2e 42633c 92ad43 e1dc92 3c6044 bad457',
  '272c29 716542 cab360 f9dea1 534229 d3a53e',
  '1d425f 357c93 7ab9c2 e0f7e7 594d57 f69b65',
  '0c2231 223941 666d59 b0aa77 152d36 819056',
  'ad3913 eb6911 ffbf18 fff691 db460c ff9224'
 ].map(s=>s.split(' ').map(x=>'#'+x));
 const dot=(c,col,x,y,r)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 function drawPoly(c,col,pts){
  c.fillStyle=col;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fill();
 }
 function frame(c,inset){
  let r=122-inset,l=inset,h=H-l,w=W-l;
  c.beginPath();c.moveTo(l+r,l);c.arcTo(w,l,w,h,r);c.arcTo(w,h,l,h,r);c.arcTo(l,h,l,l,r);c.arcTo(l,l,w,l,r);c.closePath();
 }
 function lake(c){
  const grad=c.createLinearGradient(0,0,120,H);
  grad.addColorStop(0,'#8bd7c9');grad.addColorStop(.47,'#468e8b');grad.addColorStop(1,'#254e61');
  c.fillStyle=grad;c.fillRect(0,0,W,H);
  for(let j=0;j<68;j++){
   let x=cx+cx*sin(8.14*j),y=cy+cy*sin(5.35*j+.56);
   drawPoly(c,j%2?'#cfefca17':'#14485c23',[[x,y],[x+105,y-17],[x+177,y-4],[x+45,y+17]]);
  }
  for(let i=0;i<10;i++){
   let x=27+36*cos(i*1.72),y=368+22*sin(i*1.62),a=1.2+i*.35;
   if(i<5){x=W-x;y=H-y}
   let u=cos(a)*47,v=sin(a)*47;
   drawPoly(c,'#3a744d',[[x-u,y-v],[x-v*.19,y+u*.19],[x+u*.86,y+v*.86],[x+v*.2,y-u*.2]]);
   drawPoly(c,'#9bbe50',[[x-u,y-v],[x-v*.19,y+u*.19],[x+u*.86,y+v*.86]]);
  }
  function rim(inset,width,col,dash,offset=0){
   c.strokeStyle=col;c.lineWidth=width;c.lineDashOffset=offset;c.setLineDash(dash||[]);frame(c,inset);c.stroke()
  }
  c.save();c.translate(3,6);rim(23,40,'#0b344560');c.restore();
  c.save();frame(c,24);c.clip();
  let bed=c.createRadialGradient(303,105,36,344,196,330);
  bed.addColorStop(0,'#62b6a8');bed.addColorStop(.5,'#318686');bed.addColorStop(1,'#17535e');
  c.fillStyle=bed;c.fillRect(0,0,W,H);
  c.lineWidth=2;
  for(let side of [-1,1]){
   c.beginPath();for(let i=-18;i<44;i++){c.moveTo(i*23,0);c.lineTo(i*23+side*H*.74,H)}
   c.strokeStyle='#acd4a51c';c.stroke()
  }
  drawPoly(c,'#dafff523',[[44,0],[190,0],[383,H],[344,H]]);
  drawPoly(c,'#dafff513',[[260,0],[354,0],[450,H],[410,H]]);
  drawPoly(c,'#dafff51c',[[465,0],[610,0],[738,H],[679,H]]);
  c.restore();
  rim(29,60,'#11394332');rim(28,46,'#12374155');
  rim(36,16,'#4e5139');rim(36,13,'#918049',[15,6]);rim(39,3,'#d2b469',[14,7]);
  rim(21,36,'#784421');rim(21,30,'#c78236');
  for(let j=0;j<3;j++){
   let inset=12+j*9,gap;
   gap=(2*(W+H)-8*122+tau*(122-inset))/72;
   rim(inset,9,'#995522');rim(inset-1,6,'#c88035');
   rim(inset,8,'#eaad55',[gap*.53,gap*.47],j%2?gap*.5:0);
   rim(inset-2,2.8,'#ffdb85',[gap*.48,gap*.52],j%2?gap*.5:0)
  }
  rim(5,3,'#ffd886');rim(34,3,'#f7c56c');
  const spacing=(2*(W+H)-8*122+tau*102)/20;
  rim(20,34,'#6e3f23',[13,spacing-13],7);
  rim(20,34,'#ae612b',[10,spacing-10],5);
  rim(20,34,'#ffe1a2',[3,spacing-3],3);
  rim(20,34,'#ffd181',[2,spacing-2],-2);
  c.setLineDash([]);c.lineDashOffset=0;
 }
 let cache;
 const circuit={};
 // Sample a closed racetrack by distance, keeping speed steady on bends.
 function path(a,b){
  let key=a*1000+b;
  if(circuit[key])return circuit[key];
  let pts=[],total=0,last;
  for(let i=0;i<=220;i++){
   let angle=tau*i/220,x=cx+a*cos(angle),y=cy+b*sin(angle)*(1+.24*cos(angle)**2);
   if(i)total+=hypot(x-last.x,y-last.y);
   last={x,y,d:total};pts.push(last)
  }
  let xy=[],i=1;
  for(let j=0;j<400;j++){
   let d=total*j/400;
   while(pts[i].d<d)i++;
   let p=pts[i-1],q=pts[i],f=(d-p.d)/(q.d-p.d);
   xy.push([p.x+(q.x-p.x)*f,p.y+(q.y-p.y)*f])
  }
  return circuit[key]={xy,total};
 }
 const widths=[
  [5,14,20,24,25,24,22,17,12,8,6],
  [6,15,21,25,26,24,21,18,14,9,6],
  [7,14,18,19,19,18,17,15,11,7,5],
  [9,16,21,23,22,22,21,18,13,9,6],
  [7,14,20,23,22,21,19,16,13,8,6],
  [4,11,15,16,16,15,14,12,9,6,4],
  [10,16,19,19,18,16,16,15,14,10,7],
  [6,15,21,25,26,24,21,18,14,9,6]
 ];
 // Scale the back and belly more than the head or tail. The whole
 // silhouette, including the paired fins, uses these transverse normals.
 const builds=[-.14,0,.15].map(factor=>
  [.09,.18,.48,.8,1,1,.92,.75,.56,.4,.25,.15,.1,.1].map(v=>1+factor*v)
 );
 const lengths=[0,234,205,196,175,161,146,137,130,125,115];
 const bodyScale=[.73,.94,1.15],tempo=[1.12,1,.92];
 function swimmer(c,model,i,t,route,s,dir,len,tier){
  const id=model.id|0,[edge,deep,mid,side,fin,tip]=colors[id],w=widths[id],carp=id===1||id===7;
  const f=len/250,phase=t*(4.3+.22*(i%4))*tempo[tier]+i*1.73,pts=route.xy;
  const C=[],N=[];
  // Body stations follow the local path tangent, with an undulation traveling toward the tail.
  for(let k=0;k<=13;k++){
   let u=k/12.5,d=((s+(125-k*20)*f*dir)/route.total%1+1)%1*400,j=d|0;
   let x=pts[j],y=pts[(j+1)%400],p=pts[(j+394)%400],q=pts[(j+6)%400];
   let dx=q[0]-p[0],dy=q[1]-p[1],coef=dir*f/hypot(dx,dy);
   let a=-dy*coef,b=dx*coef;
   let kick=sin(phase-u*5.1)*(2.1+u*u*u*24)+5*sin(i+t*.73-u*.48);
   C.push([x[0]+(y[0]-x[0])*(d-j)+a*kick,x[1]+(y[1]-x[1])*(d-j)+b*kick]);N.push([a,b]);
  }
  // Fish turn with a relatively stiff front half. Blend the track with
  // the body chord so the head doesn't curl tightly around a turn.
  const a=C[2],b=C[10],dx=(a[0]-b[0]),dy=(a[1]-b[1]),scale=f/hypot(dx,dy);
  const m=C[6],rigid=route.total<650?.57:.4;
  for(let k=0;k<=13;k++){
   const d=(6-k)*20*scale,r=rigid*(1-.72*max(0,(k-8)/5));
   C[k]=[C[k][0]*(1-r)+(m[0]+d*dx)*r,C[k][1]*(1-r)+(m[1]+d*dy)*r];
   const girth=builds[tier][k];
   N[k]=[(N[k][0]*(1-r)-dy*scale*r)*girth,(N[k][1]*(1-r)+dx*scale*r)*girth];
  }
  function pt(x,y=0){
   let j=x/20|0,h=x/20-j,l=C[j],r=C[j+1],a=N[j],b=N[j+1];
   return [l[0]+(r[0]-l[0])*h+y*(a[0]+(b[0]-a[0])*h),l[1]+(r[1]-l[1])*h+y*(a[1]+(b[1]-a[1])*h)]
  }
  function shape(col,...coords){
   const p=[];for(let k=0;k<coords.length;k+=2)p.push(pt(coords[k],coords[k+1]));
   drawPoly(c,col,p)
  }
  const out=[],top=[],bottom=[];
  for(let j=0;j<w.length;j++){top.push(pt(j*20,-w[j]));bottom.push(pt(j*20,w[j]))}
  const tail=id===6?12:carp?22:16;
  out.push(...top,pt(224,-tail*.68),pt(248,-tail),pt(id===6?250:225,0),pt(248,tail),pt(224,tail*.68),...bottom.reverse());
  c.save();c.translate(6,10);drawPoly(c,'#00283265',out);c.restore();
  drawPoly(c,mid,out);
  let flap=sin(phase*.64)*4;
  for(const k of [-1,1]){
   let g=k*(w[3]+17+flap);
   shape(fin,51,k*15,72,g,96,g*.98,91,g*.71,78,k*11);
   shape(tip,54,k*16,71,g,89,g*.97,72,g*.73);
   shape('#fff2a355',58,k*17,80,g,76,g);
   shape(fin,122,k*10,146,k*(w[7]+7),157,k*(w[7]+6),142,k*9);
   shape(tip,130,k*15,147,k*(w[7]+6),152,k*(w[7]+6));
   let outer=k*tail;
   shape(fin,188,0,206,k*6,249,outer,carp?229:238,0);
   shape(tip,195,k*2,205,k*6,248,outer,232,outer*.49);
   shape('#ffffde57',199,k*3,239,outer*.85,237,outer*.7)
  }
  let body=top.concat(bottom);
  drawPoly(c,deep,body);
  for(let k of [-1,1]){
   const g=k<0?mid:side;
   for(let j=0;j<10;j++){
    let a=j*20,b=a+20,q=k*w[j],r=k*w[j+1];
    shape(g,a,q,b,r,b,r*.38,a,q*.45);
    shape(j%2?'#fefadb26':'#092e3419',a,q,b,r,b-8,r*.25);
   }
   if(id===3||id===4||id===6){
    for(let j=3;j<10;j++){
     let x=j*20,wj=w[j],v=k*wj,l=id===4&&j%2===0?0:v*.53;
     shape(id===6?'#101620ce':'#112d2ac4',x-8,v*.79,x,l,x+9,v*.73,x+4,v*.91);
     if(id===4)dot(c,'#241e1e',...pt(x+6,k*4),f*2.5)
    }
   }
   for(let j=3;j<10;j++){
    let x=j*20,y=k*w[j]*.57;
    shape('#ffffc547',x-10,y,x,y*.44,x+3,y,x-1,y*1.26);
    if(len>170)shape('#1234365d',x+4,y*.6,x+12,y,x+4,y*1.3,x+8,y);
   }
   shape(edge,28,k*5,40,k*w[2],50,k*w[2]*.86,47,k*6);
   shape(mid,24,k*4,39,k*w[2]*.92,46,k*w[2]*.8,42,k*6);
   shape('#f6ffc381',24,k*5,39,k*w[2]*.83,42,k*w[2]*.74);
   if(carp)shape(tip,6,k*7,10,k*17,19,k*22,11,k*16);
   let [x,y]=pt(22,k*(w[1]-1));
   dot(c,edge,x,y,5.2*f);dot(c,'#fed878',x,y,4.3*f);dot(c,'#091923',x,y,3.2*f);dot(c,'#fff',x-1,y-1,1.28*f);
  }
  shape(edge,56,0,89,-3,126,-3,168,-2,191,0,165,2,120,2,82,2);
  shape(mid,65,0,99,-2.8,145,-2.5,111,0);
  shape('#fffff863',8,-2,22,-4,34,1,23,-1);
  if(id===7){
   for(let j of [68,116,158]){let z=(1+sin(phase+j))**4*.65*f;
    if(z<1)continue;
    let [x,y]=pt(j,6);drawPoly(c,'#fffbc7',[[x-z,y],[x-z*.2,y-z*.2],[x,y-z*1.3],[x+z*.2,y-z*.2],[x+z,y],[x+z*.2,y+z*.2],[x,y+z*1.3],[x-z*.2,y+z*.2]])
   }
  }
 }
 function school(c,fish,t){
  // Use a second loop only when the outer shoal fills the basket.
  let n=min(fish.length,10),inside=n<7?0:n===7?1:n===8?2:3,outer=n-inside;
  let A=n<4?path(181,78):n<5?path(215,94):n<7?path(228,99):path(232,107),B=n<8?path(108,30):path(126,35);
  for(let i=0;i<n;i++){
   let inner=i>=outer,j=inner?i-outer:i,num=inner?inside:outer;
   let track=inner?B:A,dir=inner?-1:1;
   const tier=window.bodyTier?.(fish[i])??1;
   const L=lengths[n]*bodyScale[tier]*(inner?.935:1);
   let s=track.total*(j/num+.19)+dir*(t*(inner?39:54)+7*sin(t*1.16+i*2.04)+14*sin(t*.56));
   swimmer(c,fish[i],i,t,track,s,dir,L,tier)
  }
 }
 window.drawTopBasket=function(c,width,height,fish,t){
  c.save();c.scale(width/W,height/H);
  if(!cache){
   cache=typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(W,H);
   cache.width=W;cache.height=H;lake(cache.getContext('2d'));
  }
  c.drawImage(cache,0,0);
  frame(c,43);c.clip();
  school(c,fish,t);
  for(let i=0;i<26;i++){
   let x=cx+cx*sin(i*2.11+t*.04),y=cy+cy*sin(i*2.8)+sin(t*1.11+i)*2,l=8+7*sin(t*1.5+i*9);
   drawPoly(c,'#eafffa57',[[x-l,y],[x,y-1.8],[x+l*1.3,y],[x+2,y+1]]);
   if(i%5===0&&l>10)drawPoly(c,'#fffdd69f',[[x-1.7,y],[x,y-(l-10)*1.5],[x+1.7,y],[x,y+(l-10)*1.5]]);
  }
  for(let i=0;i<6;i++){
   let age=(t*.3+i*.71)%1;
   c.strokeStyle='rgba(220,255,246,'+(.47*(1-age))+')';c.lineWidth=1.7;
   c.beginPath();c.ellipse(340+250*sin(5.18*i),196+130*cos(8.1*i),age*29+.1,age*22+.1,0,0,tau);c.stroke()
  }
  c.restore()
 };
})();

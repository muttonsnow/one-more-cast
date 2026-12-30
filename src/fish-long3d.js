// 原图的纵坐标从尾尖 0 到吻端 500。第四个数为半厚度，带鱼的横截面呈薄刃状。
const longFishProfiles={
 37:[[0,1,2,.43],[27,-2,4,2],[58,-5,6,3.7],[112,-9,10,6.5],[170,-13,13,9.6],
     [230,-16,16,12.9],[304,-19,19,16.2],[368,-20,20,17.8],[415,-21,21,18.6],
     [449,-20,19,18.2],[470,-18,17,17],[485,-14,15,15],[494,-9,12,11.5],[499,-4,8,7],[500,0,5,2]],
 76:[[0,1,1.6,.17],[32,.1,2.3,.42],[71,-2,4,1],[121,-5,7,1.9],[186,-9,11,3.1],
     [259,-12,14,4.2],[337,-14,16,5],[399,-15,16,5.4],[430,-15,15,6.5],[452,-14,11,6.3],
     [469,-10,7,4.7],[480,-9.6,4.6,3.6],[489,-10,1,2.8],[495,-8,-2,2.2],[500,-9,-5,.6]]
};
function longFishMesh3D(m,no,t,shape,flop=0){
 const {sin,cos,sqrt,PI}=Math,eel=no===37,profile=longFishProfiles[no];
 const morph=Math.max(-1,Math.min(1,shape-1)),phase=t*(5.65-1.15*morph);
 const beat=sin(phase),panic=flop*sin(t*18),breath=.5+.5*sin(phase*.63);
 const cut=eel?468:452;
 // 按切线向尾尖积分，不伸缩尾骨。电鳗躯干在两掌之间起伏，带鱼的尾丝自然下垂。
 const bones=[],flex=eel?9+3.5*sin(phase*.55)+2*panic:1.25*beat;
 let X=180,Y=0,Z=0;
 for(let i=30;i>=0;i--){
  bones[i]=[X,Y,Z];
  const u=(30.5-i)/30,prop=phase*.84-4.1*u;
  const bend=eel?-1.16*sin(4.65*u)+.16*flex/10*(1-u)**9:-1.78*u**.56;
  const pitch=bend+u*((eel?.185:.115)*sin(prop)+panic*.3);
  const yaw=u*((eel?.47:.33)*cos(prop)+.22*panic);
  X-=6*cos(pitch)*cos(yaw);Y-=6*sin(pitch)*cos(yaw);Z-=6*sin(yaw)
 }
 function axis(x){
  if(x>=180){
   const a=(x-180)*PI/172;
   return [x,flex*sin(a),sin(a)*sin(.75*phase+.8*a)*(eel?2.5:1.8)]
  }
  const u=Math.max(0,x/6),i=Math.floor(u),f=u-i,a=bones[i],b=bones[i+1];
  return [a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),a[2]+f*(b[2]-a[2])]
 }
 // 每个断面保留局部的法线和副法线，侧线、鳍根和眼睛跟随表皮一起扭转。
 const cache=new Map();
 function section(x){
  if(cache.has(x))return cache.get(x);
  let i=1;while(i<profile.length-1&&profile[i][0]<x)i++;
  const a=profile[i-1],b=profile[i],f=(x-a[0])/(b[0]-a[0]);
  const dim=j=>a[j]+f*(b[j]-a[j]);
  const fat=axisX=>Math.max(0,1-((x-axisX)/(x<axisX?206:192))**2);
  const tail=morph*(morph<0?.06:.08);
  const upper=dim(1)*(1+tail+(morph*(morph<0?.20:.125)-tail)*fat(269));
  const lower=dim(2)*(1+tail+(morph*(morph<0?.24:.182)-tail)*fat(302));
  const width=dim(3)*(1+tail+.11*morph*fat(322)),mid=(upper+lower)/2,r=(lower-upper)/2;
  const [x0,y0,z0]=axis(x),l=axis(x-2.9),h=axis(x+2.9);
  const dx=h[0]-l[0],dy=h[1]-l[1],dz=h[2]-l[2];
  const len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len,dist=Math.hypot(len,dz);
  const tx=-ny*dz/dist,ty=nx*dz/dist,tz=len/dist;
  const pt=(y,z)=>[(x0-250+nx*y+tx*z)*.2,(y0+ny*y+ty*z)*.2,(z0+tz*z)*.2];
  const skin=(u,side,out=0)=>pt(mid+r*u,side*(width*sqrt(Math.max(0,1-u*u))+out));
  const s={pt,skin,mid,r,width,upper,lower};
  cache.set(x,s);return s
 }
 const near=section(cut),line=eel?.08:.47;
 const bands=eel?[-1,-.9,-.72,-.48,-.21,.08,.30,.53,.76,.91,1]:
                  [-1,-.9,-.68,-.43,-.16,.08,.31,.47,.74,.91,1];
 const scales=eel?['#565d55','#61675b','#444d47','#343e39','#303633','#564336','#874932','#b86236','#d77f42','#eb9d53']:
                  ['#3b6178','#70a3b2','#add4e1','#d7eceb','#f6f8ef','#bccfd7','#82a8bb','#deedf0','#fffef4','#85a5b3'];
 const ring=(s,side)=>bands.map(u=>s.skin(u,side));
 const station=[];
 for(let x=0;x<180;x+=6)station.push(x);
 for(let x=180;x<420;x+=12)station.push(x);
 for(let x=420;x<cut;x+=8)station.push(x);
 station.push(cut);
 function body(side){
  let prev;
  for(const x of station){
   const s=section(x),row=ring(s,side);
   if(prev)for(let j=0;j<10;j++){
    let c=scales[j];
    if(eel&&x<180&&j>=6)c=j<8?'#674034':'#965639';
    if(eel&&x>=415&&j===5)c=x>452?'#9e603c':'#855037';
    if(eel&&x>=420&&j===6)c='#b4653a';
    if(eel&&x>=452&&j===7)c='#cd793e';
    if(eel&&j===2&&sin(x*.047+phase*.28)>.58)c='#535d53';
    if(!eel&&j>=2&&j<=6){
     const sheen=sin(.089*x+phase*.31+j*.28);
     if(sheen>.78)c=['#c6e4ed','#f2fbf7','#fffef2','#d2e4e5','#a5c5d4'][j-2]
    }
    m.quad(prev[j],row[j],row[j+1],prev[j+1],c)
   }
   prev=row
  }
  return prev
 }
 // 针状尾尖收口，电鳗和带鱼都没有分叉的尾鳍。
 const left=ring(section(0),1),right=ring(section(0),-1);
 for(let i=0;i<10;i++)m.quad(left[i],right[i],right[i+1],left[i+1],scales[i]);
 // 背鳍或臀鳍由连续薄膜和鳍条组成。波动沿鳍向后传播，鳍条与鱼体错相。
 const end=eel?428:437,sign=eel?1:-1;
 let lastBase,lastRim;
 for(let x=8;x<=end;x=Math.min(end,x+5)){
  const s=section(x),edge=eel?s.lower:s.upper;
  const blend=Math.min(1,(x-6)/30,(end-x)/20),wave=phase*1.16+.088*x;
  const span=blend*(eel?5+3*sin(PI*x/end)+1.3*sin(wave):.65+.021*x);
  const root=s.pt(edge-sign*.45,0),rim=s.pt(edge+sign*span,span*.45*sin(wave));
  if(lastBase){
   m.quad(lastBase,root,rim,lastRim,eel?'#ae6b49':x>403?'#567b8c':'#9ebec8');
   // 细鳍条从脊缘向后斜伸，不在鳍膜上铺满锯齿。
   const tip=s.pt(edge+sign*span*.94,span*.42*sin(wave)+.24);
   const rib=lastBase.map((v,j)=>v*.7+root[j]*.3+(j===2?.04:0));
   m.tri(rib,[lastBase[0],lastBase[1],lastBase[2]+.04],tip,eel?'#754a37':'#567d8f')
  }
  lastBase=root;lastRim=rim;
  if(x===end)break
 }
 const skin=(x,u,side,out=.38)=>section(x).skin(u,side,out);
 const wire=(points,r,color)=>m.wire(points,r*.2,color,5);
 const ball=(p,a,b,d,c,n=7)=>m.ball(p,a*.2,b*.2,d*.2,c,n);
 for(const side of [-1,1]){
  const base=body(side);
  // 吻部由上下两套截面分别收尖，下颌绕口角打开。带鱼下颌伸出上颌。
  const gap=eel?.55+1.28*breath:1.9+1.75*breath;
  const split=bands.indexOf(line),hinge=near.mid+near.r*line;
  const seam=x=>hinge+(eel?.035:-.317)*(x-cut);
  const opening=x=>gap*(x-cut)/(500-cut);
  const slices=eel?[475,482,488,494,498,500]:[461,468,475,483,489,493,497,500];
  let upper=base.slice(0,split+1),lower=base.slice(split);
  for(const x of slices){
   const s=section(x),y=seam(x),d=s.width*.94;
   const btmY=x>493&&!eel?-6.5-(x-493)*.42+gap*.7:y+opening(x);
   const lowerNext=bands.slice(split).map(u=>{
    const v=(u-line)/(1-line);
    return s.pt(btmY+Math.max(.6,s.lower-btmY+opening(x)*.55)*v,side*d*sqrt(1-v*v))
   });
   for(let j=0;j<lowerNext.length-1;j++)m.quad(lower[j],lowerNext[j],lowerNext[j+1],lower[j+1],
     eel?['#d98748','#bb6737','#e98a42','#f3a65c','#f8bf73'][j]:['#83a8b6','#f4f6e3','#7296ab'][j]);
   if(eel||x<=493){
    const next=bands.slice(0,split+1).map(u=>{
     const v=(line-u)/(1+line);
     return s.pt(y-(y-s.upper)*v,side*d*sqrt(1-v*v))
    });
    for(let j=0;j<split;j++)m.quad(upper[j],next[j],next[j+1],upper[j+1],scales[j]);
    m.quad(upper[split],next[split],lowerNext[0],lower[0],eel?'#151f1f':'#182b3e');
    upper=next
   }
   lower=lowerNext
  }
  const cap=(pts,x,col)=>{
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],axisZ=axis(x)[2]*.2;
    m.quad(a,b,[b[0],b[1],axisZ],[a[0],a[1],axisZ],col)
   }
  };
  cap(upper,eel?500:493,eel?'#524435':'#809fae');cap(lower,500,eel?'#da8247':'#c6dfe6');
  if(!eel)for(const x of [466,472,479,485,490]){
   const s=section(x),z=side*(s.width+.14),y=seam(x);
   const fang=x>482?4.2:2.55;
   m.tri(s.pt(y-.55,z),s.pt(y+.06,z+side*.5),section(x-1.35).pt(y+fang,z+side*.8),'#fff5d2');
   m.tri(s.pt(y-.55,z),section(x+1.7).pt(y-.6,z),section(x-1.35).pt(y+fang,z+side*.8),'#fffbe0')
  }
  // 电鳗是小鳃孔，带鱼是薄而宽的鳃盖，开合时露出鳃后暗缝。
  const lift=.75+1.2*breath;
  if(eel){
   const vent=[skin(430,.13,side),skin(434,.24,side,lift),skin(431,.39,side)];
   wire(vent,.78+.69*breath,'#282420');
   wire([skin(433,.1,side),skin(436,.23,side,lift),skin(434,.38,side)],.71,'#be8350');
   for(let j=0;j<43;j++){
    const x=77+j*8.5,u=.13+.09*sin(j*2.4),p=skin(x,u,side,.35);
    const d=.72+.34*cos(j*3.4);
    m.tri([p[0]-.22,p[1],p[2]],[p[0],p[1]-.15*d,p[2]],[p[0]+.16*d,p[1]+.16*d,p[2]],j%3?'#b49a6b':'#30231b')
   }
  }else{
   const gill=(x,u)=>skin(x,u,side,lift);
   const A=gill(427,-.72),B=gill(422,-.09),C=gill(431,.6),D=gill(444,.71);
   const pivot=skin(443,.05,side,1.2);
   wire([A,B,C,D],1.32,'#416779');
   m.tri(A,B,pivot,'#7da2ae');m.tri(B,C,pivot,'#ecf8ed');m.tri(C,D,pivot,'#a7c7ce');
   wire([A,B,C,D],.65,'#cce1e5')
  }
  // 成对胸鳍展开为有折脊的扇面。
  const baseX=eel?428:420,fin=skin(baseX,.13,side,1.1);
  const flap=sin(phase+side*.24);
  let prior;
  for(let j=0;j<=8;j++){
   const v=j/8,u=sin(v*PI),x=baseX-(eel?9+20*u:7+27*u)-v*4;
   const p=skin(x,.05+v*.67+.105*flap*u,side,1+u*(6+3.7*flap)+.6*(j%2));
   if(prior)m.tri(fin,prior,p,eel?(j%2?'#9b5430':'#c87b47'):(j%2?'#7da6b4':'#bfdbdf'));
   prior=p
  }
  // 眼圈、虹膜、瞳孔和两点反光在双侧分别建模。
  const ex=eel?472:448,ey=eel?-6.1:-4,er=(eel?4.15:8.1)*(1-.045*morph);
  const eye=section(ex),ez=eye.width*sqrt(1-((ey-eye.mid)/eye.r)**2);
  const pupil=(x,y,d)=>eye.pt(ey+y*er,side*(ez+d*er)).map((v,i)=>i?v:v+x*er*.2);
  ball(pupil(0,0,.015),er,er,er*.35,eel?'#8e7e59':'#33586a',10);
  ball(pupil(0,0,.21),er*.84,er*.84,er*.28,eel?'#c7b17a':'#ecdca4',9);
  ball(pupil(.055,0,.39),er*.64,er*.63,er*.21,'#0b1720',9);
  ball(pupil(.26,-.25,.58),er*.19,er*.19,er*.1,'#fffff6',6);
  ball(pupil(-.26,.23,.57),er*.085,er*.085,er*.065,'#9bbbc0',5);
  ball(skin(eel?491:474,-.59,side,.6),1.22,1,.8,eel?'#1d2524':'#315064',6)
 }
}

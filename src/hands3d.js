// 握竿坐标系里竿柄沿 +Y，手掌在竿后。四指各有三节，拇指单独对掌。
// 一组指骨同时驱动两侧的皮肤截面，屈指时关节之间不会露出空隙。
function gripMesh3D(m,side,angle,tight,crank,time){
 const sin=Math.sin,cos=Math.cos;
 const skin='#efa269',warm='#f8b57b',tan='#e18a58',shadow='#ab5e3d',nail='#ffd6a8';
 const p=(x,y,z)=>[side*x,y,z];
 const squeeze=Math.min(1,Math.max(0,tight));
 const travel=4*crank*(1-crank),shiver=.045*sin(26*time)*squeeze*squeeze;
 const close=.16*squeeze+shiver-.46*travel;
 const wrist=19+crank*4;
 function join(a,b,color){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   m.quad(a[i],a[j],b[j],b[i],color)
  }
 }
 function cap(r,center,color){
  for(let i=0;i<r.length;i++)m.tri(r[i],r[(i+1)%r.length],center,color)
 }
 // 雨衣袖管朝屏幕外侧折，袖口只跟随部分手腕转角。
 const turn=Math.max(-.18,Math.min(1.1,side*angle*.81+.51+.11*crank));
 const u=sin(turn),v=cos(turn);
 function sleevePoint(l,r,a){
  const x=cos(a)*r;
  return p(wrist+l*u+x*v,60+l*v-x*u,-5+sin(a)*r*.8+.23*l)
 }
 let last;
 function cuff(len,r,col,fold=0){
  const next=Array.from({length:12},(_,i)=>{
   const a=TAU*i/12;
   return sleevePoint(len+fold*cos(a+.5),r+fold*.16*sin(3*a),a)
  });
  if(last)join(last,next,col);
  last=next
 }
 cuff(-2,15);cuff(0,23,'#0f3038');cuff(2,25,'#356465');
 cuff(13,25.7,'#346060');cuff(14,26,'#143540');
 cuff(16.5,26,'#ffd17b');cuff(20,26,'#163c46');
 cuff(24,24,'#112b34');cuff(29,29,'#347372',4);
 cuff(49,34,'#245b62',9);cuff(68,33,'#184557',-5);
 cuff(77,34,'#286069',-4);cuff(178,41,'#1c4957',10);cuff(450,55,'#10333d');
 for(let i=0;i<12;i++){
  const a=.08+i*.27;
  m.quad(sleevePoint(2,25.1,a),sleevePoint(2,25.1,a+.054),
   sleevePoint(13,25.8,a+.054),sleevePoint(13,25.8,a),'#183842')
 }
 // 腕骨延伸到掌缘，指根位于竿柄背面。
 last=null;
 function palm(y,x,z,rx,rz,col){
  const next=Array.from({length:10},(_,i)=>{
   const a=TAU*i/10;
   return p(x+rx*cos(a),y, z+rz*sin(a))
  });
  if(last)join(last,next,col);else cap(next,p(x,y,z),col);
  last=next
 }
 palm(-4,8,-12,11,5,tan);
 palm(4,6,-12,21,10,skin);
 palm(23,8,-9,24,14,skin);
 palm(40,10,-7,23,16,tan);
 palm(49,14,-5,21,16,skin);
 palm(60,wrist,-4,17,14,skin);
 palm(71,wrist+u*10,-3,16,12,shadow);
 // 甲床沿末节指骨布置，指尖保留一圈皮肤。
 function plate(x,y,z,a,length,width,slope){
  const at=(l,w,h)=>p(x+cos(a)*l-sin(a)*w,y+sin(a)*l+cos(a)*w,z+h+l*slope);
  const pts=[[-.5,-.28],[-.24,-.5],[.32,-.46],[.5,-.27],[.5,.29],[.3,.46],[-.28,.47],[-.5,.24]]
   .map(([l,w])=>at(length*l,width*w,-.32));
  cap(pts,at(0,0,.38),nail);
  m.quad(at(length*.25,-width*.38,0),at(length*.45,-width*.3,-.17),
    at(length*.45,width*.29,-.17),at(length*.25,width*.37,0),'#ffe5bf')
 }
 // 每根手指先按指节转角推演骨架，再沿其外侧包裹八面截面。
 for(let j=0;j<4;j++){
  const little=j===3,depth=crank*(j<2?4.7:6.8);
  const radius=[7.6,7.85,7.45,6.68][j];
  const baseY=[4.5,18.1,31,43.3][j]+(j===0?crank*2:0);
  const axis=.17-.061*j+.105*crank;
  const path=[];
  let x=-6+depth*.32,z=-16+depth*.9;
  function bone(y,r){path.push({x,y:baseY-y*axis,z,r:r*radius})}
  function flex(a,length,y,r){
   x+=cos(a)*length;z+=sin(a)*length;bone(y,r)
  }
  bone(-5,1.1);
  const size=(little?.92:1)-depth*.021;
  const joint=2.44-close*.17-(little?.09:0);
  flex(joint,11*size,-3,1.05);
  flex(joint-.51,6.5*size,-1,1.015);
  const middle=1.33-close*.32-.06*j-.04*depth;
  flex(middle+.25,5*size,1,.93);
  flex(middle,5.7*size,4,.99);
  flex(middle-.56,4.5*size,6,.88);
  const distal=.22-close-.06*j-.024*depth;
  flex(distal+.19,3.8*size,8,.925);
  const nx=x,nz=z;
  flex(distal,7.4*size,10,.90);
  flex(distal-.20,(little?2.6:3.6)*size,13,.69);
  flex(distal-.41,1.8*size,14,.34);
  last=null;
  const color=j===0?warm:j===3?'#dd8c5c':skin;
  for(let k=0;k<path.length;k++){
   const b=path[k],l=path[k-1]||b,r=path[k+1]||b;
   const a=Math.atan2(r.z-l.z,r.x-l.x);
   const ring=Array.from({length:8},(_,i)=>{
    const t=TAU*i/8,v=b.r*cos(t);
    return p(b.x-v*sin(a),b.y+b.r*sin(t),b.z+v*cos(a))
   });
   if(last)join(last,ring,k===3||k===6?'#dc8657':color);
   last=ring
  }
  cap(last,p(x+.5,baseY-14*axis,z),tan);
  plate(nx+3.5*size,baseY-axis*10,nz+radius*.92+.56+3.5*size*sin(distal),-.09,7.35*size,8.75*size,sin(distal)-.03);
 }
 // 拇指掌骨从虎口外侧转入食指上方，第一指节和末节有独立屈曲量。
 const swing=.58+.105*squeeze-.32*travel,press=1.7*squeeze-6*travel;
 const dx=sin(swing),dy=cos(swing);
 const tx=4.1-press+crank,ty=-2.6+crank*5+press*.43,tz=24-4.7*crank+2*travel;
 last=null;
 function thumb(x,y,z,width,deep,turn,col){
  const ring=Array.from({length:10},(_,i)=>{
   const t=TAU*i/10;
   return p(x+width*cos(t)*cos(turn),y-width*cos(t)*sin(turn),z+deep*sin(t))
  });
  if(last)join(last,ring,col);
  last=ring
 }
 thumb(wrist,51,-4,12,10,.1,skin);
 thumb(19.5,40,2,12,14,.17,skin);
 thumb(19.2,29,9,13,13,.29,skin);
 thumb(16.5,19,15,11.5,11,.38,warm);
 thumb(tx+dx*12,ty+dy*12,tz-2,9.25,8.5,swing,skin);
 thumb(tx+dx*9,ty+dy*9,tz,10.1,8.8,swing,skin);
 thumb(tx+dx*5,ty+dy*5,tz,9.3,8.2,swing,warm);
 thumb(tx-dx*3,ty-dy*3,tz-.7,8.35,7.8,swing,warm);
 thumb(tx-dx*7,ty-dy*7,tz-1.8,6,5.8,swing,warm);
 thumb(tx-dx*9,ty-dy*9,tz-3,3,3.6,swing,warm);
 cap(last,p(tx-dx*10,ty-dy*10,tz-3),warm);
 plate(tx,ty,tz+8.62,-Math.PI*.5-swing,10.6,10.4,-.14)
}

// 坐标原点是漂身吃水点。漂尖严格停在 -tip，读口时只靠水面裁切。
function floatMesh3D(m,F,tip,t){
 const ink='#102735',ivory='#fff6d5',gold='#ffbe54',red='#ff4621';
 const r=F.tailW*.5,top=-tip,lit=F.glow,reed=F.slim&&tip>36;
 // 轴向相邻锥台共享接缝，省去内部的封盖。
 const turn=(a,b,u,v,c)=>m.tube([0,a,0],[0,b,0],u,v,c,10,false);
 const end=top+(F.slim?6:lit?5:7),cap=F.slim?2.1:F.round?3.1:lit?3.35:2.65;
 const tipPaint=F.round?F.c1:F.slim||lit?F.c1:red;
 turn(top,top+1.6,.08,cap*.91,F.slim||lit?F.c2:'#ffce72');
 turn(top+1.6,end-1.8,cap*.91,cap,tipPaint);
 turn(end-1.8,end,cap,r,tipPaint);
 turn(end,-10,r,r,ink);
 for(let y=end+1.25;y<-11;y+=6){
  turn(y,Math.min(y+2.6,-10),r+.17,r+.17,lit?ivory:F.c2);
  if(y+4<-10)turn(y+2.6,Math.min(y+4.6,-10),r+.17,r+.17,F.c1)
 }
 // 黄铜底脚连到子线。
 turn(8,11,1.5,1.3,ink);
 m.tube([0,10,0],[0,12,0],1.65,1.1,gold);
 if(F.round){
  // 橘瓣般的上盖、横向白漆带和带折脊的一片叶。
  turn(-10,-8,1.6,5,F.c2);turn(-8,-5,5,7.9,F.c1);
  turn(-5,-2,7.9,8.9,F.c1);turn(-2,.1,8.9,8.9,ivory);
  turn(.1,4,8.9,7.4,'#ff7725');turn(4,7,7.4,5,'#e04c1b');
  turn(7,9,5,1,'#753520');
  const root=[0,-9.3,1],rib=[4,-11.4,1.9],leaf=[8,-12.4,.4];
  m.quad(root,[3.7,-13,.2],leaf,rib,'#a5c940');
  m.quad(root,rib,leaf,[5,-9.5,1],'#478543');
 }else if(F.slim){
  const waist=reed?-.5:-3.2,w=reed?3.6:4.7;
  turn(-10,-8.8,r+.3,2,ink);
  turn(-8.8,waist-1,2,w,F.c1);
  turn(waist-1,waist+.5,w,w,ivory);
  turn(waist+.5,waist+2,w,w-.25,ink);
  turn(waist+2,9,w-.25,1.23,F.c2)
 }else if(lit){
  const lantern=tip>25,w=lantern?6:7.6;
  turn(-10,-8.4,r,3.7,ink);
  turn(-8.4,-7,3.7,4.7,gold);
  turn(-7,-3,4.7,w,F.c1);turn(-3,2,w,w-.8,lantern?ivory:F.c1);
  turn(2,7,w-.8,3,F.c2);turn(7,9,3,1.4,gold);
  if(lantern){
   for(const side of [-1,1]){
    m.wire([[side*3.2,-7,3.5],[side*4.5,-3,4],[side*3.9,2,3.9],[side*2,7,2.5]],.75,F.c2)
   }
  }else{
   // 夜猫眼的眼线嵌在外壳上，琉璃眼随光轻微闪动。
   m.ball([0,-3,w-.45],4.7,3.35,1.4,F.c2);
   m.ball([0,-3,w+.55],1.25,3,.65,Math.sin(t*3.4)>.25?'#fffac4':'#dfff78')
  }
 }else{
  // 基础漂的朱红上肩、铜腰、象牙白腹部。
  turn(-10,-9,r,2.65,ink);
  turn(-9,-5,2.65,5.65,red);turn(-5,-3,5.65,6.5,'#e93218');
  turn(-3,-1.8,6.5,6.55,gold);turn(-1.8,-.5,6.55,6.3,ink);
  turn(-.5,4,6.3,4.6,ivory);turn(4,5.6,4.6,3.95,ink);
  turn(5.6,9,3.95,1.25,ivory)
 }
}

// 形状与背包图标共用钩尖扣位。第三维让钩底、钩刃和双钩的两股错开。
const hookBends3D={
 standard:[[0,4,0],[0,33,0],[-2,42,1],[-8,48,2],[-16,50,3],[-24,47,3],[-29,41,2],[-30,33,1]],
 midge:[[0,4,0],[-10,13,-1],[-5,23,-2],[-4,34,0],[-10,43,3],[-19,47,4],[-29,45,4],[-36,36,3]],
 crescent:[[0,4,0],[9,19,-2],[10,31,-2],[5,42,0],[-5,48,3],[-16,48,5],[-26,40,5],[-32,30,3]],
 twin:[[0,4,0],[0,24,0],[-3,37,3],[-9,46,6],[-17,47,6],[-24,41,5],[-25,31,3]],
 fang:[[0,4,0],[-2,20,-3],[-12,38,0],[-22,45,4],[-32,43,6],[-39,35,4],[-40,24,2]],
 needle:[[0,5,0],[0,39,0],[-2,47,2],[-9,51,3],[-16,48,2],[-19,40,1]],
 barbed:[[0,4,0],[5,13,-2],[-3,20,0],[-3,34,1],[-7,44,4],[-19,48,6],[-30,44,5],[-35,32,3]],
 circle:[[0,4,0],[4,18,-1],[4,31,0],[0,42,3],[-10,49,6],[-23,49,7],[-34,42,5],[-38,31,3]],
 rebar:[[0,4,0],[0,34,0],[-10,45,3],[-31,45,3],[-40,36,2]]
};
function hookMesh3D(m,gear,t){
 const hook=gear.hook,{form,wire,tint}=hook.look,steel=hook.color||tint||'#d3e9e2';
 const {pin,bait}=hookForms[form],ribbed=form==='rebar',radius=wire*1.75+.97;
 const brass=ribbed?'#ffa63f':'#ffd585';
 const eye=[];
 for(let i=0;i<=10;i++){
  const a=i*Math.PI/5;
  eye.push([(form==='needle'?3.9:5.7)*Math.sin(a),5.5*Math.cos(a),0])
 }
 m.wire(eye,2.28,brass);
 m.tube([0,5,0],[0,9,0],radius+.8,radius+.8,ribbed?brass:'#385762',7);
 const shape=hookBends3D[form];
 function prong(side){
  const bend=side===1?shape.slice():shape.slice(1).map(([x,y,z])=>[-x,y,-z]);
  const shoulder=[-pin[0]*side,pin[1],0];
  bend.push(shoulder);
  m.wire(bend,radius,steel,7);
  // 尖刃穿过扣环，只有倒钩伸向钩门。
  const x=shoulder[0],y=shoulder[1],turn=form==='circle';
  const point=turn?[x+21,y+3,-3]:[x+side*(form==='fang'?12:form==='crescent'||form==='midge'?6:0),y-10,-2];
  m.tube(shoulder,point,radius*1.15,.15,'#fff6dd',7);
  if(form!=='needle'){
   const barb=turn?[x+12,y+5,2]:[x+side*(radius+5),y+7,2];
   m.tube([x,y-1,0],barb,radius*.88,.22,steel,5)
  }
  if(form==='barbed')m.tube([-36,24,2],[-23,33,3],4.6,.22,steel,5)
 }
 prong(1);
 if(form==='twin')prong(-1);
 if(ribbed){
  for(let i=0;i<4;i++){
   const y=13+i*6.8;
   m.tube([-5,y+2,3.3],[5,y-2,3.3],1.95,1.95,'#5d7488',5)
  }
  for(let x=-27;x<=-11;x+=7)m.tube([x-2,40,6.5],[x+2,50,6.5],2,2,'#536a80',5)
 }
 if(gear.reel&&State.P.bait>=4){
  const [x,y]=bait,b=State.P.bait;
  m.ball([x,y,5],12,10,9,b===6?'#da4c35':b===5?'#e49825':'#f6c675',7);
  m.ball([x-3,y-4,12],3.6,2,1.5,'#fff4ce',5)
 }
}

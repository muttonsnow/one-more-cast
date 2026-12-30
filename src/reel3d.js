// 以轮脚为原点。所有转动件使用同一根斜轴，摇柄末端与握轮手共用锚点。
function reelMesh3D(m,gear,frame,spin,skin,s,fill,rotor){
 const {off,size,gripX,gripY}=frame,{reel,spool,line,pad,cup}=gear;
 const light=reel.drag<10,heavy=reel.drag>=18,crab=reel.drag===22;
 const wide=cup?.smooth===1.24,honey=spool.metres===70,shallow=spool.metres<120,deep=spool.metres>=200;
 const dark='#11222e',black='#091822',slate='#354e5a',silver='#b8d4d4',gold='#e6a652';
 const accent=reel.color,lip=cup?.color||skin.wrap,winding=line.color||spool.look.line;
 const at=(x,y,z)=>[off+size*x,12+size*y,size*z];
 const pin=(a,b,r,q,col,n=8,cap=true)=>m.tube(a,b,size*r,size*q,col,n,cap);
 // 机身的棱线和镂空轮脚。小轮收腰，重轮有加强筋。
 const neck=-off/size,hip=heavy?17:light?11:14;
 const foot=at(neck-5,11,0),heel=at(neck-7,22,-2);
 pin(at(neck-4,1,0),at(neck-4,24,0),3.5,4.6,slate);
 pin(heel,at(7,30,-5),4.2,6.6,dark);
 pin(foot,at(8,28,-4),3.4,4.6,skin.seat[2]);
 pin(at(neck-6,11.5,3.1),at(10,26,.4),1.05,1.4,silver,5);
 if(heavy||reel.speed===1.16)pin(at(neck-8,22,2),at(10,31,0),1.5,2,accent,5);
 const shell=(z,r)=>at(-1,24+r,z);
 pin(shell(-14,1),shell(-9,1),hip*.57,hip,dark,9);
 pin(shell(-9,1),shell(3,0),hip,hip*.94,skin.seat[2],9,false);
 pin(shell(3,0),shell(6,0),hip*.94,hip*.8,slate,9);
 if(heavy){
  pin(at(-9,30,-7),at(4,39,-9),7,4.2,dark);
  pin(at(1,37,-5),at(4,39,-6),2.3,2.1,accent);
 }else if(light){
  pin(at(1,32,-6),at(14,34,-9),3,1,reel.drag===5?accent:silver,5);
 }
 // 线杯沿主轴往复。卷线半径按已占截面积变化，杯芯半径不受放线影响。
 const axis=(x,y,z)=>at(.999*x+.044*y+.013*z,-.046*x+.958*y+.282*z,-.282*y+.959*z);
 const ring=(a,b,r,q,col,n=12,caps=false)=>pin(axis(0,a,0),axis(0,b,0),r,q,col,n,caps);
 const barrel=deep?14.7:shallow?11.1:wide?14:12.8;
 const hub=shallow?8.2:deep?6.5:7.3;
 const radius=Math.sqrt(hub*hub+(barrel*barrel-hub*hub)*Math.max(0,Math.min(1,fill)));
 const lipR=barrel+(wide?3:1.85),bottom=2.8+2.05*Math.sin(spin);
 const head=bottom-(spool.metres===300?18:deep?16:honey?9.4:shallow?11.2:13.2);
 ring(-4,21,5,7,slate,8,true);
 ring(head-8,head-5.6,3.4,7,slate,8,true);
 ring(head-5.6,head-3,7.1,barrel*.85,dark,10,true);
 ring(head-3,head-2,barrel*.85,lipR,lip);
 if(deep)ring(head-5,head-4.1,9.4,11,lip,12,true);
 ring(head-2,head-.75,lipR,lipR,lip);
 ring(head-.75,head,lipR,lipR-.65,silver,12,true);
 ring(head,bottom,radius,radius,winding,12,true);
 // 正面浅槽表现绕线，不用数百个独立线圈。
 for(let i=1;i<6;i++){
  const y=head+(bottom-head)*i/6;
  ring(y,y+.48,radius+.12,radius+.12,spool.look.coil,12);
 }
 ring(bottom,bottom+1.8,lipR,lipR,lip,12,true);
 ring(bottom+1.8,bottom+4.3,lipR,barrel,dark);
 ring(bottom+4.3,bottom+5.4,barrel,barrel-.8,silver);
 const skirt=lipR+.5;
 ring(8,11,skirt,skirt-.25,skin.seat[2],12,true);
 ring(11,15,skirt-.25,11,dark);
 ring(15,16.1,11,10.6,accent,12,true);
 const slots=honey?10:shallow?7:deep?5:6;
 for(let i=0;i<slots;i++){
  const a=rotor+Math.PI*2*i/slots,x=Math.cos(a),z=Math.sin(a);
  pin(axis(x*(skirt-1),9.45,z*(skirt-1)),axis(x*(skirt+.05),9.45,z*(skirt+.05)),1.28,honey?1.35:1.05,black,6);
 }
 // 旋转线规、导线滚轮和护臂。出线接到滚轮槽的实际中心。
 const cs=Math.cos(rotor),sn=Math.sin(rotor);
 const orbit=(x,y,z=0)=>axis(cs*x-sn*z,y,sn*x+cs*z);
 const reach=lipR+4.3;
 for(const hand of [-1,1]){
  const side=hand*reach;
  const ear=orbit(side,hand<0?-3:1);
  pin(orbit(hand*(skirt-2.6),12),orbit(side,6),3.6,2.8,dark,6);
  pin(orbit(side,6),ear,2.9,2.45,slate,6);
  pin(orbit(side-hand*1.8,hand<0?-3:1),orbit(side+hand*2.3,hand<0?-3:1),3.05,2.2,accent,8);
 }
 const roller=orbit(-reach,-5.8,2.2);
 pin(orbit(-reach,-3.5,.8),roller,2.3,2.35,black);
 pin(orbit(-reach,-5.8,-.3),orbit(-reach,-5.8,4.5),2.3,1.8,gold);
 const arch=[],rise=deep?29:shallow?22:25;
 for(let i=0;i<=12;i++){
  const a=Math.PI*i/12,archHeight=Math.sin(a);
  arch.push(orbit(-reach*Math.cos(a),-5.8+6.8*i/12-rise*archHeight,2.2*(1-i/12)+.9*reach*archHeight))
 }
 m.wire(arch,size*.99,silver,6);
 // 侧面可见的卸力片。热衰减时从边缘开始变色，保留装配件自身的颜色。
 const hot=s.phase==='fight'?s.padHeat||0:0;
 const trim=hot>=.72?'#ff4d29':hot>=.4?'#ffae43':accent;
 const cx=-3,cy=25,disc=(z)=>at(cx,cy,z);
 const outer=heavy?11.3:light?8.5:10;
 pin(disc(4),disc(7.1),outer+1,outer+.6,black,12);
 pin(disc(7.1),disc(8.2),outer+.6,outer,trim,12,true);
 pin(disc(8.2),disc(8.9),outer-.95,outer-1.5,pad.look.color,12,true);
 const weave=pad.look.pattern==='weave',felt=pad.look.pattern==='felt';
 const teeth=weave?10:felt?4:pad.heat<.6?7:6;
 for(let i=0;i<teeth;i++){
  const a=i*Math.PI*2/teeth;
  const radial=(r,b)=>at(cx+r*Math.cos(b),cy+r*Math.sin(b),9.1);
  pin(radial(outer-4.5,a),radial(outer-2.2,a+(weave?.34:.08)),felt?.75:.42,.56,weave?silver:dark,4)
 }
 // 摇臂和胶握把。侧向偏心与前后运动共同构成手部转动的轨迹。
 const depth=13+8*Math.cos(spin);
 const knob=(y,z=0)=>[gripX-size*y*.18,gripY+size*y,size*(depth+z)];
 const elbow=at(-18,cy+2*Math.cos(spin),13);
 const joint=knob(0,-2);
 pin(disc(11),elbow,3.25,2.6,slate,6);
 pin(elbow,joint,2.6,1.85,light?silver:slate,6);
 pin(disc(9.2),disc(14.5),4.2,3.25,dark);
 pin(disc(14.5),disc(15.4),2.6,2,gold,6);
 const h=heavy?10:light?7:8.6;
 pin(knob(-h),knob(h),crab?6:4.6,heavy?6.7:5.3,black,8,true);
 pin(knob(-h-1.5),knob(-h),4.6,crab?6:4.8,accent);
 pin(knob(h),knob(h+1.2),heavy?6.6:5.25,4.5,slate);
 return roller
}

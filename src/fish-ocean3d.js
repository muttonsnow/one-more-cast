// 鲸鲨以全长、蝠鲼以翼展作为一百单位。背、腹、各侧鳍均有独立的空间轮廓。
function oceanFishMesh3D(m,no,t,shape,flop){
 const {sin,cos,PI}=Math,beat=t*2.28,flutter=flop*sin(13*t);
 const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
 // 由相邻横截面求表面位置，斑点、肩纹和五道鳃裂随鱼体运动。
 function surface(rows,x,v){
  const i=Math.min(rows.length-2,Math.floor(x)),j=Math.max(0,Math.min(rows[0].length-2,Math.floor(v)));
  const a=rows[i],b=rows[i+1];
  return mix(mix(a[j],b[j],x-i),mix(a[j+1],b[j+1],x-i),v-j)
 }
 function skin(rows,palette){
  for(let i=0;i<rows.length-1;i++){
   const a=rows[i],b=rows[i+1];
   for(let j=0;j<a.length-1;j++)m.quad(a[j],b[j],b[j+1],a[j+1],palette[j])
  }
 }
 function eye(p,scale,side){
  const [x,y,z]=p;
  m.ball(p,1.15*scale,.86*scale,.5*scale,'#172e40',8);
  m.ball([x+.06*scale,y,z+side*.34*scale],.76*scale,.72*scale,.29*scale,'#95adb0',8);
  m.ball([x+.12*scale,y,z+side*.52*scale],.53*scale,.54*scale,.24*scale,'#061622',8);
  m.ball([x+.26*scale,y-.23*scale,z+side*.75*scale],.19*scale,.16*scale,.09*scale,'#fffde2',6)
 }
 function shark(){
  const mass=.92+.04*shape,air=sin(t*2.65),swing=sin(beat)+.53*flutter;
  // 尾柄先横摆，尾叶滞后。头端宽扁，最宽处在眼后，端位口在左右两侧连续。
  function bend(x,y,z){
   const q=Math.max(0,(8-x)/58),f=q*q;
   return [x+f*.72*swing*swing,y*mass+f*(.95*cos(beat+q)+1.6*flutter),
    z*mass+f*(7.8*sin(beat*1.21-2.05*q)+4.1*flutter)]
  }
  // X、背高、腹深、半宽。前额在接近嘴角时向两侧圆滑退让。
  const stations=[
   [-36,-1.6,1.8,1.1],[-31,-2.1,2.2,1.6],[-25,-3,2.7,2.35],
   [-18,-4.3,3.95,3.45],[-10,-5.9,5.1,4.83],[-2,-7.12,6.2,6.14],
   [7,-7.9,7.1,7.4],[15,-8.32,7.84,8.35],[22,-8.36,8.17,9.16],
   [27,-8.23,8.17,9.56],[32,-7.85,8,9.92],[37,-7.1,7.65,10.3],
   [41,-6.44,7.18,10.42],[44,-5.49,6.44,10.24],[47,-4.36,5.38,9.69],
   [49,-3,3.92,8.37],[50,-1.55,2.57,6.84]
  ];
  const widths=[0,.35,.62,.81,.925,.984,1,1,.982,.895,.71,.4,0];
  const height=[0,.055,.20,.435,.64,.827,1,1,.722,.483,.26,.077,0];
  const colors=['#6d94a1','#587e90','#456979','#2b5169','#25485e','#315b71',
   '#0d1c29','#477187','#6d939c','#bed0ca','#d8e7df','#eeebd8'];
  const dots=['#e7ede0','#d3e3d9','#ccdedc','#f1f2df'];
  const ends=[];
  for(const side of [-1,1]){
   const rows=stations.map(([x,top,low,r],i)=>{
    const snout=Math.max(0,(i-13)/3),jaw=snout*(1.24+.22*air);
    const mid=.35+.25*snout;
    return widths.map((w,j)=>{
     const y=j<7?top+(mid-jaw-top)*height[j]:low+(mid+jaw-low)*height[j];
     const breathe=i>=8&&i<=10?.1*air:0;
     return bend(x-1.55*snout*w*w,y,side*w*(r+breathe))
    })
   });
   skin(rows,colors);ends.push(rows[16]);
   const on=(x,v,b=.09)=>{
    const p=surface(rows,x,v);
    p[1]-=b*(1-v/6);p[2]+=side*b*Math.min(1,v*.48);return p
   };
   // 三条纵脊延伸到尾柄。上下两条稍短。
   for(const v of [2.75,4.67,7.7]){
    for(let i=0;i<8;i++){
     const d=.07+.075*sin(PI*i/8);
     m.quad(on(i,v-d),on(i+1,v-d),on(i+1,v,.24),on(i,v,.24),'#7296a2');
     m.quad(on(i,v,.24),on(i+1,v,.24),on(i+1,v+d),on(i,v+d),'#274456')
    }
   }
   // 浅色横带、梅花状不规则亮斑和吻部细点。斑纹的相位与游动时间无关。
   for(let i=0;i<10;i++){
    const x=1.23+.705*i;
    for(let j=0;j<6;j++){
     const a=x+.075*cos(.72*j+1.37*i),b=x+.075*cos(.72*j+.72+1.37*i);
     m.quad(on(a,j,.115),on(a+.048,j,.115),on(b+.048,j+1,.115),on(b,j+1,.115),'#7898a0')
    }
   }
   function spot(x,v,rx,ry,col){
    const p=(a,b)=>on(x+a*rx,v+b*ry,.17);
    const a=p(1,0),b=p(.53,-.87),c=p(-.53,-.87),d=p(-1,0),e=p(-.53,.87),f=p(.53,.87);
    m.quad(a,b,c,d,col);m.quad(d,e,f,a,col)
   }
   for(let i=0;i<21;i++){
    const x=.746+i*.35;
    for(let j=0;j<8;j++){
     if((i<3&&j%2)||(i<7&&j===7))continue;
     const seed=6.31*i+1.29*j+side*.47;
     const v=j===7?7.46+.18*cos(seed*3.5):.365+.793*j+.17*sin(seed*2.17);
     const r=.36+.085*cos(seed*7.31);
     spot(x+.065*sin(seed*4.3),v,r/7,r/(i<6?1.14:1.85),dots[(i+j)%4])
    }
   }
   for(let i=0;i<66;i++){
    const x=8.09+i*.111,v=.35+(i*.382%1)*(x<10.4?2.51:x<13.2?4.83:3.18);
    if(v<.55&&i%2)continue;
    const r=.23+.093*sin(i*3.46);
    spot(x,v,r/(x<11?5:3.32),r/(x<12?1.71:1.24),dots[i%4])
   }
   for(let i=0;i<5;i++){
    const x=8.19+i*.417;
    const arch=[3.55-.047*i,4.23,5.14,6,7.53,8.4+.083*i];
    let last;
    for(let j=0;j<arch.length;j++){
     const y=arch[j],f=sin(j*PI/5),d=f*(.114+.024*air),p=x-f*.143;
     const row=[on(p-d*.5,y),on(p+d*.47,y,.12),on(p+d,y,.19)];
     if(last){
      m.quad(last[0],last[1],row[1],row[0],'#102b3b');
      m.quad(last[1],last[2],row[2],row[1],'#88a5aa')
     }
     last=row
    }
   }
   eye(on(13.15,5.25,.12),1,side);
   m.ball(on(14.89,4.84,.13),.31,.22,.105,'#102334',6)
  }
  // 吻端的暗色口腔横跨扁平宽头，唇边和奶白色下颌各自形成完整曲面。
  const front=ends[0],back=ends[1];
  for(let j=0;j<12;j++){
   const a=front[j],b=back[j],c=back[j+1],d=front[j+1];
   const top=mix(a,b,.5),base=mix(d,c,.5);
   top[0]=50;base[0]=50;
   const color=j===6?'#0a1b29':j===5?'#688f9c':j===7?'#f3f2dc':colors[j];
   m.quad(a,top,base,d,color);m.quad(top,b,c,base,color)
  }
  // 鳍的正背两面向中脊鼓起，基部埋进躯干。尾叶上长下短，尾叉向前凹。
  function fin(points,center,thickness,side=0){
   const move=([x,y,z=0])=>bend(x,y,side?z*side:z);
   const loop=points.map(move);
   for(const sign of [-1,1]){
    const c=move([center[0],center[1],(center[2]||0)+sign*thickness]);
    for(let i=0;i<loop.length;i++){
     const palette=side&&sign<0?['#7599a3','#56788a','#abc4c3']:['#496f81','#264a60','#365767'];
     m.tri(loop[i],loop[(i+1)%loop.length],c,palette[Math.floor(3*i/loop.length)])
    }
   }
  }
  fin([[-31,-1.6],[-35,-2.5],[-41,-7.8],[-46,-14.6],[-49.9,-16.9],
   [-48.5,-12.3],[-44,-4.3],[-42,-1],[-39,1.3],[-33,1.2]],[-40,-2.16],.95);
  fin([[-32,1.3],[-35,2.45],[-39,4.8],[-44.9,10.56],[-48,12.2],
   [-45.7,7.2],[-42,-1],[-39,-1.3],[-33,-1.1]],[-40,1.9],.81);
  fin([[-14,-4.2],[-11.56,-8.42],[-11.1,-12.6],[-12,-16.8],[-11.6,-17.7],
   [-9.1,-16.45],[-6.6,-13.45],[-2.75,-8.8],[3,-5.7]],[-7.2,-9.9],1.1);
  fin([[-28,-1.8],[-26.65,-5],[-26.8,-7.8],[-25.1,-7],[-19.1,-2.4]],[-24.8,-3.9],.58);
  fin([[-27.7,2],[-27.4,6.25],[-23.4,4.8],[-20.2,2.48]],[-25.6,3.82],.45);
  for(const side of [-1,1]){
   fin([[-14.8,2.7,2.5],[-17.1,9,6],[-13.5,8.75,6.2],[-5.6,4.3,2.8]],[-12.8,6,5.1],.58,side);
   const lift=sin(beat*.71+side*.45)+.68*flutter;
   fin([[24,2.22,7.9],[19,2.47,8.24],[15,5.37,11.26],[9,11.8+lift*.54,14.4],
    [3.8,16.8+lift,17.5-lift],[6.8,16.5+lift,17.5-lift],[15.9,13.2+lift*.55,14.3],
    [21.55,9.25,11.83],[24,5.45,8.9]],[17.1,7.3,13.1],1.03,side);
   // 鳍上的浅色细点取自鳍脊，附着其上。
   for(const [x,y,z] of [[-10,-14.8,.62],[-10.1,-12.8,.83],[-8.42,-13.1,.84],
    [-8.8,-11.5,1.03],[-6.9,-11.8,.98],[-5.65,-10.1,1],[-46.3,-12,.59],
    [-44.3,-8.65,.84],[-42.6,-6.31,.94],[-41,-4,1.08],[-39,-3,.99],
    [-43.4,6,.71],[-45.1,8.4,.5],[-25.6,-5.68,.49],[-24.59,-4.73,.58]]){
    const p=bend(x,y,z*side);
    m.quad([p[0]-.36,p[1],p[2]],[p[0],p[1]-.38,p[2]],[p[0]+.36,p[1],p[2]],[p[0],p[1]+.38,p[2]],'#c5dcda')
   }
  }
 }
 function manta(){
  // 俯视，翼展横置。翼弦剖面从前缘经背面到后缘，再沿浅色腹面返回。
  const leading=[
   [0,-20.92,10.6,5.12],[3.1,-20.87,11.5,4.97],[5.85,-20.63,11.2,4.46],
   [8.1,-19.85,10.1,3.76],[10.4,-18.8,9.43,3.16],[13.4,-16.4,9.01,2.36],
   [17.8,-14.27,8.7,2.12],[22.1,-12.38,7.2,1.79],[27,-10.39,5.57,1.47],
   [32,-8.68,4.02,1.11],[36.5,-7.21,2.19,.92],[41,-5.78,.13,.63],
   [45.2,-4.72,-1.48,.37],[49.9,-3.55,-3.24,.044]
  ];
  const chord=[0,.039,.122,.223,.36,.54,.717,.857,.955,1,.912,.729,.5,.259,.1,.026,0];
  const camber=[0,.46,.72,.93,1,.915,.732,.485,.21,0,-.24,-.46,-.57,-.49,-.316,-.16,0];
  const under=['#506d7e','#acbfc3','#c9dbd4','#e0e7df','#c6d7d4','#7595a3','#2f4857'];
  const wing=['#14293a','#567890','#2b4d62','#22405a','#16334c','#153149',
   '#1c394f','#2a4d62','#91b2bd',...under];
  const body=['#6e94a2','#173248','#14283d','#152c43','#0d2339','#102437',
   '#162f47','#16354a','#3c637b',...under];
  for(const side of [-1,1]){
   const rows=leading.map(([x,front,tail,r])=>{
    const u=x/50,k=u*u;
    return chord.map((a,j)=>{
     const phase=beat*.87-2.55*u-a*.84+.063*side;
     const f=sin(phase)+.35*flutter;
     const zz=11*k*f+2.6*u*sin(phase+.63)-a*u*1.25;
     const y=front+(tail-front)*a+k*(3.93*cos(phase)+2.4*flutter);
     return [side*(x-2.17*k*f*f),y,zz+r*(.85+.085*shape)*camber[j]]
    })
   });
   skin(rows.slice(0,5),body);skin(rows.slice(4),wing);
   const on=(x,v,z=.135)=>{const p=surface(rows,x,v);p[2]+=z;return p};
   // 近头部有一道向外分叉的象牙白肩斑，向背部过渡成细长的蓝灰纹。
   const patch=(color,a,b,c,d)=>{
    const p=on(...a),q=on(...b),r=on(...c);
    if(d)m.quad(p,q,r,on(...d),color);else m.tri(p,q,r,color)
   };
   patch('#dbe5dc',[1.23,3.04],[2.12,2.61],[2.56,3.8],[1.97,4.1]);
   patch('#f3f3e6',[2.12,2.61],[3.85,2.38],[3.86,3.36],[2.56,3.8]);
   patch('#d7e3db',[3.85,2.38],[4.84,2.05],[4.96,3.08],[3.86,3.36]);
   patch('#eff3e6',[4.84,2.05],[6.12,2.02],[6.12,2.75],[4.96,3.08]);
   patch('#dce9df',[6.12,2.02],[7.12,2.17],[7.35,2.84],[6.12,2.75]);
   patch('#bfd6d8',[7.12,2.17],[7.88,3.35],[7.35,2.84]);
   patch('#83a7b0',[2.56,3.8],[3.86,3.36],[2.68,4.19],[1.97,4.1]);
   patch('#7298a8',[1.97,4.1],[2.68,4.19],[1.5,5.33]);
   for(let i=6;i<12;i++){
    patch('#284459',[i,4.14],[i+.15,5.1],[i+1,8.42]);
    patch('#507786',[i,1.27],[i+1,1.18],[i+1,1.43],[i,1.62])
   }
   patch('#3d6174',[0,1.12],[.64,2.51],[.52,4.2],[0,4.55]);
   patch('#304c68',[0,4.55],[.52,4.2],[0,7.73]);
   // 眼位于头部外缘。卷曲头鳍为向内敞开的薄片。
   const breathing=.46*sin(beat*.81+side*.26)+.31*flutter;
   const base=on(4.36,1.32,.38);
   m.ball(base,2.27,1.94,1.22,'#3b5968',8);
   eye([base[0]+1.15*side,base[1]-.22,base[2]+.94],1.02,1);
   const horn=[[10,-16.35,2.07,4.33],[8.17,-20.42,2.35,3.58],[7.46,-23.62,2.67,2.79],
    [7.74,-26.47,2.99,2.25],[8.85,-28.53,3.4,1.65],[9.61,-29.2,3.53,.53]];
   const bands=horn.map(([x,y,z,r],i)=>{
    const flex=i*i/25,loop=[];
    for(let j=0;j<=7;j++){
     const a=.21+j*.685;
     loop.push([side*(x+cos(a)*r+1.33*breathing*flex),
      y+.51*r*cos(a)-flex*breathing,z+.50*r*sin(a)+flex*breathing])
    }
    return loop
   });
   skin(bands,['#203a50','#152c40','#46697c','#dfe7da','#b2d2d1','#415f75','#182e40']);
   m.wire(bands.map(h=>h[4]),.24,'#d9ebde',5);
   for(let i=0;i<3;i++){
    const a=on(i,0,.19),b=on(i+1,0,.19);
    const c=on(i+1,.76-.125*i+.16*breathing,.29),d=on(i,.885-.125*i+.16*breathing,.29);
    m.quad(a,b,c,d,'#081b2c');
    m.tube(a,b,.29,.3,'#a6c8cb',5,false)
   }
   const rear=on(1.1,7);
   m.tri(rear,[side*5.32,8.74,.53],[side*2.01,13.39,-.27],'#315467');
   m.tri(rear,[side*2.01,13.39,-.27],[side*.6,10.7,.22],'#102337')
  }
  // 小背鳍、尾根和逐级变细的鞭尾。
  const tail=[];
  for(let i=0;i<=18;i++){
   const u=i/18;
   tail.push([u*u*(13.99+3.65*sin(beat*.78-1.34*u)+2.8*flutter)-2.35*sin(PI*u),
    8.2+23.41*u+2.25*sin(PI*u),1-2.22*u+1.37*u*sin(beat*1.42-u*2)])
  }
  const radius=u=>.237+1.035*(1-u/18)**2;
  const high=j=>[tail[j][0]-.48*radius(j),tail[j][1],tail[j][2]+.92*radius(j)];
  for(let i=0;i<18;i++){
   m.tube(tail[i],tail[i+1],radius(i),radius(i+1),'#172d45',7,false);
   m.tube(high(i),high(i+1),.155,.154,'#98b5bc',4,false)
  }
  m.tri([-1.19,4.5,3.1],[.35,11.25,4.75],[-.23,12.73,.77],'#284559');
  m.tri([-1.19,4.5,3.1],[.35,11.25,4.75],[1.91,8.1,2.75],'#597b89')
 }
 if(no===57)shark();
 else if(no===63)manta()
}

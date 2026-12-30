// 船首和围网共用船底坐标。上下起伏由调用方统一处理，托竿座和缆桩不会漂离船舷。
function bowMesh3D(m,t){
 const rubber='#18333e',iron='#355969',bright='#fff7d9',steel='#9dbdbe';
 // 左半舷横截面，从外侧防撞条到内侧防滑底，每道折边在船首合拢。
 const rail=[
  [[21,8],[76,-47],[128,-76],[158,-84],[171,-85]],
  [[25,8],[79,-46],[130,-75],[159,-83],[171,-84]],
  [[29,8],[81,-44],[132,-74],[161,-82],[171,-82.5]],
  [[32,8],[83,-43],[133,-72],[162,-80.8],[171,-81]],
  [[35,8],[85,-42],[134,-71],[162,-79],[171,-79.4]],
  [[39,8],[87,-41],[135,-69],[162,-77.6],[171,-78]],
  [[57,8],[100,-35],[142,-60],[162,-61],[171,-61]],
  [[60,8],[102,-34],[144,-58],[162,-59],[171,-59]],
  [[64,8],[105,-32],[145,-55],[162,-56],[171,-56]],
  [[72,8],[111,-29],[149,-48],[162,-49],[171,-49]],
  [[76,8],[115,-27],[150,-44],[162,-45],[171,-45]],
  [[81,8],[119,-24],[151,-39],[162,-40],[171,-40]],
  [[85,8],[122,-21],[153,-36],[162,-37],[171,-37]]
 ];
 const levels=[-11,-9.8,-6,-1,1,2,3,2,0,-4,-6,-8,-8];
 const swatches=['#113743','#497680',rubber,'#819fa3',bright,'#b1c7bc',
  '#edf1d3','#78979a','#40616d',iron,'#152f3c','#335663'];
 function shell(sign){
  const section=(i,j)=>{
   const [x,y]=rail[i][j];
   return [171+sign*(171-x),y,levels[i]+(y+50)*.12]
  };
  let row=rail[0].map((_,j)=>section(0,j));
  for(let i=1;i<rail.length;i++){
   const next=rail[i].map((_,j)=>section(i,j));
   for(let j=0;j<4;j++){
    const enamel=i===6,side=sign<0?'#a6c0b8':'#c6d0be';
    const col=enamel?(j<2?side:'#c6d2bc'):swatches[i-1];
    m.quad(row[j],row[j+1],next[j+1],next[j],col)
   }
   row=next
  }
  // 舷边埋头螺栓。
  for(const [x,y] of [[54,-6],[90,-38],[136,-64]]){
   const a=171+sign*(171-x),z=3.1+(y+50)*.12;
   m.ball([a,y,z],3.15,1.96,.94,'#faf5d8',4);
   m.ball([a,y,z+.8],2.35,1.35,.72,iron,4);
   m.quad([a-1.45,y-.3,z+1.6],[a+1.45,y-.5,z+1.6],[a+1.45,y+.14,z+1.6],[a-1.45,y+.4,z+1.6],steel)
  }
  // 向舱中收拢的防滑底，中央保留一条压筋。
  for(let j=0;j<4;j++){
   const a=row[j],b=row[j+1];
   m.tri(a,b,[171,12,-1],sign===1?'#2d4856':'#395969')
  }
  for(let j=0;j<4;j++){
   const a=171+sign*(9+14*j),y=[-31,-28,-21,-11][j],x=171+sign*(12+18*j);
   m.quad([a-1.6,y,-5],[a+1.6,y,-5],[x+2,8,1],[x-2,8,1],'#203f4d');
   m.quad([a+.45,y,-4.8],[a+1.3,y,-4.8],[x+1.7,8,1.2],[x+.6,8,1.2],'#537481')
  }
 }
 shell(-1);shell(1);
 // 拉丝金属双脚缆桩，顶缘高光与舱内的编绳。
 m.ball([171,-66,3.3],16.2,4.2,1.55,iron,8);
 m.ball([171,-67.3,4.45],15.2,3.55,1.75,steel,8);
 for(const x of [165,177]){
  m.tube([x,-67,5.5],[x,-75,8.7],3.1,2.45,iron,6);
  m.tube([x,-68,7.4],[x,-75,10.6],1.05,1.1,steel,5,false)
 }
 m.tube([156,-75.8,10.5],[186,-75.8,10.5],2.55,2.55,steel,8);
 m.tube([157,-77.1,12.5],[185,-77.1,12.5],.76,.76,bright,5,false);
 for(let j=0;j<3;j++){
  const turn=[];
  for(let i=0;i<=12;i++){
   const a=Math.PI*(1+i/12);
   turn.push([121+Math.cos(a)*(25-j*.65),7-j*2.8+Math.sin(a)*9,1.1+j*1.6])
  }
  m.wire(turn,2.25,'#b59662',5)
 }
}

function netMesh3D(m,t,count){
 const deep='#143441',sun='#e7d2a1',sea='#65938d';
 const pi=Math.PI,cols=28,full=Math.min(1,Math.sqrt(count/20));
 // 浪沿圈口移动。鱼多时底边稍鼓，口沿始终贴近鱼获的裁剪椭圆。
 const rim=a=>{
  const u=Math.sin(a),v=Math.cos(a);
  const ripple=.75*Math.sin(2.3*t+4*a)+.38*Math.sin(3.2*t-7*a);
  const strain=full*(.75+.48*Math.sin(2*t+6*a));
  return [398+(126+strain)*v,-74+(54+strain)*u+ripple,12*u+.5*ripple]
 };
 const at=i=>rim(pi*(.5+i/cols));
 const edge=Array.from({length:cols+1},(_,i)=>at(i));
 // 每条网绳只用一个面，不把水面填实。亮面随深度逐排消退。
 function cord(a,b,width,col){
  const dx=b[0]-a[0],dy=b[1]-a[1],scale=width/(2*Math.hypot(dx,dy)||1);
  const x=-dy*scale,y=dx*scale;
  m.quad([a[0]-x,a[1]-y,a[2]],[a[0]+x,a[1]+y,a[2]],
   [b[0]+x,b[1]+y,b[2]],[b[0]-x,b[1]-y,b[2]],col)
 }
 const shade=['#679d98','#588b89','#477878','#365f69','#2d5562','#244d5c'];
 let row=edge;
 for(let j=1;j<=6;j++){
  const next=[];
  for(let i=0;i<=cols;i++){
   const a=pi*(.5+(i+.5*(j%2))/cols),u=Math.sin(a),v=Math.cos(a);
   const d=j/6,billow=Math.sin(3*a+t*1.6);
   const pull=d*(10-6*full+2*billow);
   next.push([398+(126-pull)*v,-74+(54-.54*pull)*u+j*5.85+1.6*billow*d,12*u-3*j])
  }
  for(let i=0;i<cols;i++){
   const mid=(j%2?next:row)[i],pair=j%2?row:next;
   for(let k=i;k<=i+1;k++){
    const a=pair[k];
    cord(mid,a,1.68-.14*j,deep);
    cord([mid[0],mid[1]-.28,mid[2]+.5],[a[0],a[1]-.28,a[2]+.5],.89-.065*j,shade[j-1])
   }
  }
  row=next
 }
 // 双股浸水围绳，浅色细股在浮子间露出。
 m.wire(edge,3.3,deep,6);
 m.wire(edge.map(([x,y,z])=>[x,y-1.35,z+2.35]),1.9,sea,5);
 for(let i=0;i<cols;i++){
  const [x,y,z]=edge[i],[X,Y,Z]=edge[i+1];
  cord([x,y-2.5,z+4],[(x+X)*.5,(y+Y)*.5-2.5,(z+Z)*.5+4],.9,'#c1d7b9')
 }
 // 浮子沿椭圆切线排列，前近后远，端口收窄露出墨色限位圈。
 for(let j=0;j<7;j++){
  const a=pi*(.54+.153*j),[x,y,z]=rim(a),near=1+.13*Math.sin(a);
  const ang=Math.atan2(-54*Math.cos(a),126*Math.sin(a))+.025*Math.sin(t*1.8+j);
  const dx=near*Math.cos(ang),dy=near*Math.sin(ang),red=j%2===0;
  const p=(v,h=0,d=0)=>[x+dx*v-dy*h,y-1.65+dy*v+dx*h,z+3+d];
  const body=red?'#f47238':'#ffebbd';
  m.tube(p(-7),p(7),5.95*near,5.95*near,body,8,false);
  for(const side of [-1,1]){
   m.tube(p(side*7),p(side*9.8),5.95*near,3.6*near,body,8,false);
   m.tube(p(side*9.8),p(side*11.7),3.85*near,3.15*near,deep,8,false)
  }
  cord(p(-5,-3.7,5),p(5,-3.7,5),1.15,red?'#ffbd7d':'#fffce6')
 }
 // 右舷系缆由同一段网口驱动，不会在起伏时穿帮。
 const end=rim(pi*.847),rope=[];
 for(let i=0;i<=10;i++){
  const k=i/10;
  rope.push([240+k*(end[0]-240),-49+(end[1]+49)*k+22*k*(1-k),11+k*(end[2]+1)])
 }
 m.ball([240,-49,6],8.8,4.75,2.45,'#56747b',8);
 m.ball([240,-50,7.8],6.9,3.05,2.4,'#c9dacb',8);
 m.tube([240,-49,8.7],[240,-53,12],3.4,3.15,'#446068',8);
 m.wire(rope,2.25,'#bc8750',6);
 m.wire(rope.map(([x,y,z])=>[x,y-.85,z+1.85]),.67,sun,5);
 m.wire([[237,-52,13],[239,-48.5,14],[244,-48,14],[246,-51.25,13]],1.45,sun,6)
}

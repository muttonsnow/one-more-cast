// 直接使用图鉴轮廓的断面和色板。尾柄侧摆，胸鳍随呼吸开合。
function carpFishMesh3D(m,no,t,shape,flop,{p,c,h}){
 const carp=no===2,beat=t*(4.1-.6*shape),flex=Math.sin(beat)*.65+flop*Math.sin(t*17);
 const thick=.87+.13*shape,deep=.935+.065*shape;
 const fin=carp?['#913e25','#da5d2d','#f89349','#ffd582']:['#45534b','#777b46','#aaac64','#e2dc94'];
 const tone=[0,1,1,2,2,3,3,4,4,4];
 const point=(x,y,z)=>{
  const k=Math.max(0,1-x/225)**2;
  return [x/5-50,y*deep/5+k*flex*3,z/5+k*flex*14]
 };
 const rings=p.map(([x,top,bottom],i)=>{
  const r=(bottom-top)/2,mid=top+r,depth=[10,14,24,34,40,39,31,17,4][i]*thick;
  return Array.from({length:11},(_,j)=>{
   const a=Math.PI*j/10;
   return point(x,mid-r*Math.cos(a),depth*Math.sin(a))
  })
 });
 function fan(base,points){
  for(let j=1;j<points.length;j++)m.tri(base,points[j-1],points[j],fin[[1,2,3,2,1,0][(j-1)%6]])
 }
 fan(point(99,0,0),[[76,-19],[31,-h*.78],[0,-h],[18,-h*.55],[38,0],[21,h*.57],[3,h],[42,h*.73],[80,19]].map(([x,y])=>point(x,y,0)));
 fan(point(252,-54,0),[[149,-43],[181,-87],[218,-89],[245,-99],[280,-112],[308,-125],[320,-82]].map(([x,y])=>point(x,y,2)));
 fan(point(168,43,0),[[122,30],[99,70],[127,68],[151,64],[186,46]].map(([x,y])=>point(x,y,0)));
 for(const side of [-1,1]){
  const rows=rings.map((ring,i)=>ring.map(([x,y,z])=>[x,y,side*(z-rings[i][0][2])+rings[i][0][2]]));
  for(let i=1;i<rows.length;i++)for(let j=0;j<10;j++){
   const a=rows[i-1],b=rows[i];
   m.quad(a[j],b[j],b[j+1],a[j+1],c[tone[j]])
  }
  for(const i of [0,8])for(let j=0;j<10;j++)m.tri(rows[i][j],rows[i][j+1],point(p[i][0],(p[i][1]+p[i][2])/2,0),c[tone[j]]);
  // 在两断面之间插值，让鳞片高光贴在鱼身上。
  function skin(u,v,offset=0){
   const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
   return rows[i][j].map((x,k)=>(1-a)*((1-b)*x+b*rows[i][j+1][k])+a*((1-b)*rows[i+1][j][k]+b*rows[i+1][j+1][k])+(k===2?side*offset:0))
  }
  for(let j=0;j<8;j++)for(let i=0;i<17;i++){
   const u=1.33+.216*i+.108*(j%2),v=2.63+j*.56;
   if(u<1.2+Math.abs(j-2)*.34||u>4.92-.08*j)continue;
   const glint=c[j<3?2:j<6?3:4],a=skin(u,v,.17),b=skin(u+.087,v+.12,.19),d=skin(u+.17,v,.17);
   m.quad(a,skin(u+.075,v+.05,.15),b,skin(u+.02,v+.065,.16),glint);
   m.tri(b,skin(u+.075,v+.05,.15),d,glint)
  }
  const rim=(x,y,z)=>point(x,y,side*z);
  const open=8*Math.sin(beat*.93);
  fan(rim(351,21,36),[rim(323,12,44),rim(268,39,50+open),rim(256,61,56+open),rim(295,56,52+open),rim(344,33,38)]);
  fan(rim(259,63,18),[rim(197,91,31),rim(211,100,34),rim(233,96,34),rim(265,73,23)]);
  const gill=[skin(5.48,2,.6),skin(5.08,4.7,.65),skin(5.22,6.6,.62),skin(5.6,8,.55)];
  m.wire(gill,.32,c[0],5);
  m.tri(gill[1],gill[2],skin(5.9,5.7,1.2),c[3]);
  const eye=skin(6.32,carp?3.32:3.91,.35);
  const bead=(dx,dy,d,r,col)=>m.ball([eye[0]+dx,eye[1]+dy,eye[2]+d*side],r,r,r*.49,col,10);
  bead(0,0,0,2.24,c[0]);bead(0,0,.41,1.86,c[7]);bead(.13,0,.93,1.33,'#101c22');bead(.61,-.52,1.56,.43,'#ffffef');
  const lip=carp?17:4;
  m.wire([skin(7.03,5.4,.28),rim(485,lip+2,13),rim(500,lip,1)],.29,c[0],6);
  if(carp)m.wire([rim(474,17,18),rim(469,31,21),rim(456+open,47,23)],.22,fin[0],5)
 }
}

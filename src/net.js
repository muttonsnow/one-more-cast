// 鱼护水面。T 是游戏前台时钟，按有效秒累计，重绘和高帧率不会增加抽取次数。
const NetSwim=(()=>{
 const {sin,cos,PI,min}=Math
 let elapsed=0,last=-1,eyeAge=Infinity,latest,arrival=0
 const minuteChance=.001, duration=2.6
 function glance(t,eligible){
  const dt=t-last
  last=t
  if(!eligible){eyeAge=Infinity;return 0}
  // 暂离场景（如上岸展示）不补算。
  if(dt>0&&dt<=.13){
   elapsed+=dt
   eyeAge+=dt
   if(elapsed>=60){
    elapsed-=60
    if(Math.random()<minuteChance)eyeAge=0
   }
  }
  return eyeAge<duration?min(1,eyeAge/.62,(duration-eyeAge)/.82):0
 }
 function eye(c,k){
  c.save();c.translate(12,13)
  const glow=c.createRadialGradient(0,0,1,0,0,16)
  glow.addColorStop(0,'#cf983b4d');glow.addColorStop(1,'#9f732b00')
  c.globalAlpha=k;c.fillStyle=glow;c.fillRect(-16,-16,32,32)
  const h=6.1*k*k*(3-2*k)
  c.beginPath();c.moveTo(-10,0);c.quadraticCurveTo(0,-h*1.22,10,0);c.quadraticCurveTo(0,h,-10,0)
  c.strokeStyle='#02151c';c.lineWidth=1.6;c.stroke();c.clip()
  c.fillStyle='#604421';c.fillRect(-10,-5,20,10)
  c.beginPath();c.arc(0,0,5,0,2*PI);c.fillStyle='#cfa04c';c.fill()
  c.beginPath();c.ellipse(0,0,1.14,4.6,0,0,2*PI);c.fillStyle='#0a1c20';c.fill()
  c.fillStyle='#ffe09e';c.fillRect(-2.6,-1.7,1.2,1)
  c.restore()
 }
 // 每次只缓存前方两条鱼的剪影。用整条鱼的透明度表现下潜，避免鱼鳍重叠处加深。
 const layers=[]
 function shadow(f,lane){
  let cv=layers[lane]
  if(!cv){
   cv=layers[lane]=document.createElement('canvas')
   cv.width=144;cv.height=144
   cv.addEventListener('contextlost',()=>{layers[lane]=null})
  }
  if(cv.fishId!==f.id){
   const g=cv.getContext('2d')
   g.clearRect(0,0,144,144);drawFish(g,f.id,72,72,130,0,false,true)
   g.globalCompositeOperation='source-in';g.fillStyle=lane?'#52827a':'#678b72'
   g.fillRect(0,0,144,144);g.globalCompositeOperation='source-over'
   cv.fishId=f.id
  }
  return cv
 }
 function draw(c,pen,stock,t,n,quiet){
  const count=stock.length,open=glance(t,count>0&&quiet)
  if(t<arrival||stock[0]!==latest){latest=stock[0];arrival=t}
  const age=t-arrival
  c.save();c.translate(pen.x,pen.y)
  c.beginPath();c.ellipse(0,0,pen.rx-4,pen.ry-4,0,0,2*PI);c.clip()
  if(open>0)eye(c,open)
  for(let i=0;i<min(2,count);i++){
   const clock=age+2.8,cycle=8.6,pass=Math.floor(clock/cycle)
   const u=(clock/cycle-pass-(i?.195:0))*(i?1.35:1.42)
   if(u<0||u>1)continue
   const f=stock[(pass+i)%count],dir=i?-1:1
   const size=(32+32*bodyLoad(f))*(i?.8:1),near=sin(PI*u)
   c.save()
   c.globalAlpha=(i?.22:.31)*near*near*(1-.46*n)
   c.translate((u-.5)*143*dir,(i?8:-6)+4*cos(u*PI)+sin(t*2+i))
   c.rotate(-dir*.22+.06*sin(t*3));c.scale(dir*(.94+.055*sin(t*4+i)),.68)
   c.drawImage(shadow(f,i),-size/2,-size/2,size,size)
   c.restore()
  }
  // 不规则的水光，和从深处浮上来的小气泡。
  c.lineWidth=.85
  for(let j=0;j<4;j++){
   const x=-61+j*32+4*sin(t+j),y=-21+(j*17)%32+1.5*sin(t*1.7+j)
   c.strokeStyle='#96d7c83a';c.beginPath();c.moveTo(x,y);c.lineTo(x+6+j*2,y-.6);c.stroke()
  }
  if(count)for(let j=0;j<3;j++){
   const b=age+2-.46*j,life=(b%6.8)/2.6
   if(life>=1)continue
   const x=6+19*sin(Math.floor(b/6.8)*3.8+1)+sin(7*life+j)*2-3*j,y=9-life*31
   const r=.7+life*1.45-j*.15
   c.globalAlpha=sin(PI*life)*.68;c.strokeStyle='#78bcb5';c.beginPath();c.arc(x,y,r,0,PI*2);c.stroke()
   c.fillStyle='#d2ffff';c.fillRect(x-.45*r,y-r,.95,.9)
  }
  c.restore()
  // 新鱼入护时一圈小水波，平时仅沿网口泛起细浪。
  c.save();c.translate(pen.x,pen.y);c.lineWidth=.9;c.strokeStyle='#a0dcd3'
  if(count&&age<1.5){
   c.globalAlpha=.48*(1-age/1.5)
   c.beginPath();c.ellipse(-10,1,7+age*32,3+age*13,0,0,2*PI);c.stroke()
  }
  for(let i=0;i<3;i++){
   const u=(t*.34+i*.34)%1,a=i===0?1.2:i===1?2.85:4.11
   c.globalAlpha=.38*sin(u*PI)*(1-.55*n)
   c.beginPath();c.ellipse(0,0,pen.rx+4+9*u,pen.ry+3+5*u,0,a,a+.53);c.stroke()
  }
  c.restore()
 }
 return {draw}
})()

(function(root){
// Canvas 2D. Origin = center, width in pixels, shadow = silhouette.
function drawCatch(ctx,kind,width,shadow=false,t=0){
const beat=Math.sin(t*2.1)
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
if(kind==='crab'){
for(let sign of [1,-1]){
ctx.save();ctx.scale(sign,1)
for(let j=3;j>=0;j--){
let x=155-10*j,y=4+j*23+4*Math.sin(t*1.8+j+sign)
arm([[50,4+j*9,12],[x-25,y-12,10],[x,y,7],[x+12-j*8,y+31,5],[x+6-j*11,y+56,0]],['354443','889168','606e50'])
p('c08b49',x-6,y-6,x+5,y-4,x+4,y+5,x-3,y+5)
}
arm([[65,1,14],[125,-13,19],[161,-39,15]],['30403d','78855a','566548'])
p('24373a',123,-24,103,-46,109,-51,102,-64,112,-74,132,-85,163,-75,174,-58,165,-35,150,-25)
p('49554a',104,-55,118,-79,149,-82,167,-62,140,-46)
p('b57538',139,-51,115,-55,91,-86,86,-109,95,-123,100,-96,113,-89,121,-81,134,-85)
p('e6ae57',116,-63,92,-88,87,-106,103,-86,125,-77)
p('d49a47',126,-70,125,-93,111,-116,126,-112,145,-97,159,-74,158,-60)
p('ffcf74',111,-116,131,-106,148,-80,126,-91)
p('f2cf89',126,-91,119,-94,121,-84,130,-81)
// 绒螯蟹的螯掌上覆有深色绒毛。
for(let i=0;i<23;i++){
 const x=122+i*13%39,y=-58+Math.sin(i*8)*12
 dot(i%2?'322c25':'54412b',x,y,5+i%4)
}
p('3e4e40',37,-25,49,-55,58,-52,57,-23)
dot('14282a',53,-51,7);dot('fff2c4',55,-54,2)
ctx.restore()
}
p('293f3a',-92,-6,-76,-35,-45,-41,0,-36,45,-41,76,-35,92,-6,79,35,46,57,-46,57,-79,35)
for(let sign of [1,-1]){
ctx.save();ctx.scale(sign,1)
p('657444',0,-38,42,-43,72,-36,91,-22,82,-18,96,-9,86,-4,96,4,77,30,0,45)
p('485f42',0,45,76,31,94,5,64,12,37,29)
p('8e985a',0,-38,42,-43,72,-36,48,-23,0,-12)
p('b8b974',15,-36,42,-43,65,-37,39,-34)
p('788850',0,-13,48,-23,65,10,27,24,0,17)
p('d9bd76',0,43,62,35,37,52,0,54)
p('9a874e',0,43,39,39,26,45,0,48)
p('3e5138',12,-18,32,-25,25,-16)
ctx.restore()}
}else if(kind==='octopus'){
const legs=[
[[-18,17,18],[-73,29,14],[-110,2,10],[-143,-4,6],[-162,10,3],[-151,23,0]],
[[25,21,19],[85,44,14],[126,25,9],[150,26,5],[168,43,0]],
[[-24,38,19],[-78,65,15],[-131,55,9],[-158,69,5],[-152,87,0]],
[[26,36,19],[76,80,13],[112,79,8],[129,61,4],[120,52,0]],
[[-13,42,18],[-49,94,14],[-87,119,8],[-112,111,4],[-111,98,0]],
[[12,42,20],[34,103,14],[68,131,9],[91,121,5],[89,106,0]],
[[14,38,20],[68,44,17],[105,7,12],[148,-13,8],[161,-41,5],[146,-54,3],[136,-42,0]],
[[-24,29,22],[-77,48,16],[-129,30,12],[-169,39,9],[-186,16,5],[-177,1,3],[-168,9,0]]]
legs.forEach((leg,i)=>{
 const pts=leg.map(([x,y,r],j)=>[x+Math.sin(t*1.45+i+j)*j,y+Math.cos(t*1.8+i-j*.66)*j*2,r])
 arm(pts,i<4?['542739','963b48','793043']:['843141','c75c43','b14736'])
 if(!shadow&&i>=4)for(let k=1;k<pts.length-1;k++){
  const [x,y,r]=pts[k],[a,b]=pts[k+1]
  for(let j=0;j<3;j++){
   const u=j/3
   dot('ffbe89',x+(a-x)*u,y+(b-y)*u+r*.52,r*.26)
  }
 }
})
p('94384b',-56,-10,-69,-71,-48,-115,-4,-135,41,-129,74,-96,79,-51,55,-10,50,23,76,42,22,65,-36,55,-71,37)
p('ce5044',-56,-7,-68,-71,-47,-115,-4,-134,40,-128,74,-96,64,-47,38,-14,43,25,9,45,-49,24)
p('ed7250',-68,-71,-47,-115,-4,-134,40,-128,58,-91,20,-51,-39,-36)
p('ff9663',-68,-71,-47,-115,-4,-134,29,-120,-12,-91)
p('ffc084',-48,-106,-27,-122,-6,-124,-24,-112)
p('db5f46',-40,-36,20,-51,57,-92,63,-47,31,-21)
p('ed7050',-54,-23,-14,-33,26,-15,39,18,2,36,-54,16)
for(let x of [-52,34]){
 dot('873438',x,-8,14);dot('e4a358',x,-8,10)
 p('2a1924',x-12,-9,x,-12,x+11,-9,x+4,-5,x-7,-6)
 p('973a31',x-18,-11,x-9,-24,x+7,-25,x+17,-13,x+3,-19,x-10,-16)
}
for(let [x,y,r] of [[40,-83,5],[51,-70,3],[31,-69,3],[-49,-66,3],[-39,-72,4],[-31,20,3],[-22,24,2]])dot('ffa366',x,y,r)
}
else {
function eye(x,y,r){dot('243044',x,y,r+2);dot('ffda89',x,y,r);dot('19293a',x-1,y,r*.79);dot('fffcee',x-r*.29,y-r*.32,r*.26)}
function mirror(fn){for(const side of [-1,1]){ctx.save();ctx.scale(side,1);fn(side);ctx.restore()}}
if(kind==='blueCrab'||kind==='swimmer'){
const b=kind==='blueCrab',d=b?'16446b':'43334c',m=b?'176b97':'637d78',h=b?'60b2cd':'b3bf99',light=b?'b1e8dc':'ffbd83',shell=b?'48654f':'59694d',top=b?'728264':'87926b'
mirror(()=>{
arm([[45,19,9],[82,52,8],[124,61,5]],[d,m,h])
p(m,109,57,139,56,163,74,157,85,130,83,113,71)
p(h,109,57,139,56,163,74,135,70)
p(light,121,61,138,59,151,69)
for(let i=2;i>=0;i--){
let x=161-i*18,y=13+i*14+Math.sin(t*2+i)*5
arm([[58,10+i*6,10],[x-24,y,7],[x,y+10,6],[x+13,y+32,3],[x+12,y+50,0]],[d,m,h])}
arm([[55,2,12],[119,-7,12],[164,-38,14]],[d,m,h])
p(d,143,-19,110,-56,112,-81,148,-84,179,-62,180,-43,168,-28)
p(m,143,-30,110,-56,112,-81,148,-84,179,-62,165,-44)
p(h,112,-81,148,-84,179,-62,143,-62)
p(light,114,-78,151,-74,134,-67);if(!shadow)for(let i=0;i<8;i++)dot(light,124+i*5,-49+Math.sin(i*6.7)*9,2.4)
p(h,145,-78,126,-98,94,-106,65,-97,100,-94,119,-78)
p('ed5342',65,-97,94,-106,99,-94)
p(light,127,-61,97,-70,76,-88,99,-82,108,-86,118,-78)
p('ed5342',76,-88,105,-79,97,-70)
arm([[29,-25,6],[42,-49,4]],[d,m,h]);eye(42,-47,7)
})
p(d,-95,-6,-57,-36,57,-36,95,-6,54,41,23,49,-23,49,-54,41)
mirror(()=>{
p(shell,0,-37,37,-41,61,-33,83,-34,79,-25,103,-25,95,-14,135,-17,83,12,55,32,0,40)
p(top,0,-37,37,-41,61,-33,83,-34,61,-14,0,1)
p(b?'255568':'713e48',0,40,55,32,83,12,135,-17,58,8)
p(light,0,40,54,32,25,46,0,47)
p(b?'498579':'c36945',0,1,61,-14,58,8,0,35)
p(light,4,-34,37,-41,56,-34,28,-33)
if(!b){for(let [x,y,r] of [[43,-17,6],[70,-9,4],[26,8,4],[17,-24,2],[48,4,2],[60,-25,2],[88,-14,2]])dot('ffe0ae',x,y,r)}
else p('87b887',11,-19,38,-26,27,-16)
})
}
else if(kind==='squid'||kind==='cuttlefish'){
const q=kind==='squid',d=q?'683542':'524635',m=q?'b0604e':'8b7355',h=q?'d69b78':'cbb48a',l=q?'ffdab0':'ffe0aa'
ctx.rotate(q?-.19:.09);ctx.scale(.94,q?.8:.96)
for(let i=0;i<8;i++){
let y=(i-3.5)*9+Math.sin(t*2+i)*3,k=i%2===0?-1:1
arm([[-63,y*.6,11],[-104,y,8],[-132+i%3*10,y*1.6+k*6,5],[-157+i%3*17,y*1.6-k*5,2],[-163+i%3*18,y*1.6-k*20,0]],[d,m,h])}
for(let a of [-1,1]){
arm([[-72,0,6],[-127,16*a,4],[-165,10*a,3],[-181,24*a,6],[-195,51*a,0]],[d,h,l])}
if(q){
p(d,46,0,81,-79,114,-63,183,0,103,82,75,84)
p(m,46,0,81,-79,114,-63,183,0,78,68)
p(h,46,0,81,-79,114,-63,95,-34)
p(l,81,-79,114,-63,146,-30,104,-61)
p(d,-41,-41,51,-40,186,0,60,43,-39,44)
p(m,-41,-41,51,-40,186,0,43,24,-40,18)
p(h,-41,-41,51,-40,186,0,42,-14,-32,-5)
p(l,-30,-33,46,-36,109,-17,42,-26)
for(let i=0;i<8;i++)dot(l,3+i*15,5-i%2*7,3-i*.2)
}else{
for(let a of [-1,1]){
let edge=[-48,0,-42,61*a]
for(let j=0;j<13;j++) edge.push(-28+j*16,a*(68+19*Math.sin(j*.27)+6*Math.sin(j*1.9-t*2)))
p(m,...edge,187,32*a,192,0)
p(h,...edge.slice(2),187,32*a,193,0,155,38*a,21,52*a)
}
p(d,-45,-46,31,-68,110,-62,154,-39,177,0,142,45,83,68,20,66,-46,41)
p(m,-45,-46,31,-68,110,-62,154,-39,177,0,110,38,23,44,-46,22)
p(h,-45,-46,31,-68,110,-62,154,-39,177,0,64,-12,-38,4)
for(let i=0;i<7;i++){let x=-16+i*23,y=-48-Math.sin(i*.5)*16;p(l,x,y,x+11,y-2,x+28,-21,x+14,6,x+19,-20);p('664359',x,34,x+15,8,x+8,34)}
}
p(d,-95,-23,-60,-43,-25,-34,-13,24,-52,45,-89,28)
p(h,-95,-23,-60,-43,-25,-34,-32,9,-81,17)
p(l,-88,-24,-61,-38,-33,-33,-63,-29)
eye(-64,-3,q?15:17)
if(!q)p('211e1b',-81,-6,-75,0,-64,-6,-54,0,-47,-6,-47,-1,-54,6,-64,0,-75,6,-81,-1)
}
else if(['crayfish','yabby','prawn','mantis'].includes(kind)){
const r=kind==='crayfish',y=kind==='yabby',t=kind==='mantis',v=kind==='prawn'
const [d,m,h,l]=r?['822738','cd3933','f56a37','ffb055']:y?['233755','32628a','52a8c2','a6e2d3']:t?['512d39','a5392d','de7146','ffd797']:['365366','679486','b1ceb0','ffe0a1']
const A=[d,m,h],B=['243755','29699a','56c1db']
if(r||y){
ctx.scale(y?.88:1,y?.95:.96)
mirror(()=>{
for(let i=0;i<4;i++){
let x=89-i*3+beat*(i%2?4:-4)
arm([[16,-29+i*19,7],[x-20,-9+i*18,5],[x,14+i*16,3],[x-9,33+i*16,0]],A)}
arm([[24,-35,12],[84,-28,13],[123,-52,12]],A)
p(d,108,-32,90,-67,117,-105,160,-125,177,-110,171,-65,145,-34)
p(m,108,-44,90,-67,117,-105,160,-125,177,-110,162,-77,135,-51)
p(h,110,-63,117,-105,160,-125,177,-110,135,-91)
p(l,120,-98,160,-125,145,-108)
p(d,122,-96,111,-118,91,-128,60,-123,90,-111,95,-92,88,-87,96,-69)
p(h,119,-97,110,-117,91,-128,60,-123,92,-119,101,-97)
p('20344a',98,-105,122,-90,117,-113,100,-121)
p(m,158,-117,135,-135,99,-140,74,-134,105,-129,116,-109)
p(l,74,-134,99,-140,135,-135,112,-133)
arm([[9,-50,2],[25,-103,1.4],[71,-148,0]],[m,h,l])
arm([[7,-54,2],[7,-112,1],[21,-139,0]],A)
p(d,0,97,47,112,57,136,20,144,0,136)
p(h,0,97,47,112,57,136,25,122)
p(m,0,97,27,136,17,150,0,152)
})
for(let i=4;i>=0;i--){let a=39-i*3,b=8+i*19;p(d,-a,b,a,b,a-2,b+20,0,b+30,2-a,b+20);p(m,-a,b,a,b,a-2,b+11,0,b+23,2-a,b+13);p(h,-a,b,0,b+6,0,b+23,2-a,b+13)}
p(d,-42,-33,-24,-61,0,-80,26,-60,44,-24,37,19,0,35,-39,15)
p(m,-42,-33,-24,-61,0,-80,26,-60,32,9,0,25,-39,15)
p(h,-42,-33,-24,-61,0,-80,0,25,-23,-7)
p(l,-33,-30,-21,-51,-11,-59,-23,-28)
mirror(()=>{eye(29,-53,8);for(let j=0;j<3;j++)dot(l,29-j*4,1-j*9,2)})
}else{
ctx.scale(.93,.93);ctx.rotate(-.08)
for(let i=0;i<7;i++){
let x=-62+i*24+beat*(i%2?3:-3)
arm([[x,0,5],[x-11,33,4],[x+4,52,2],[x+24,58,0]],A)}
if(v){
for(let i=0;i<2;i++){
arm([[-67,7,5],[-121,53+i*17,6],[-45,100+i*19,4],[41+i*44,93+i*17,5]],B)
arm([[41+i*44,93+i*17,5],[82+i*44,82+i*15,3],[106+i*44,63+i*15,0]],B)}
arm([[-97,-19,2],[-164,-71,1],[-186,-106+beat*12,0]],A)
arm([[-111,-25,2],[-54,-85,1.6],[62,-99,1],[164,-61,0]],A)
p(h,-174,-61,-86,-36,-84,-12)
}else{
for(let i=0;i<2;i++){
let a=i*19
arm([[-70,7,10],[-104,57+a,10],[-145,59+a,8],[-164,16+a,4]],A)
p('e07746',-165,16+a,-136,41+a,-151,36+a,-142,51+a,-162,36+a)}
}
let end=t?141:132
ctx.save();ctx.translate(end,t?11:42);ctx.rotate(t?.2:.85)
for(let i=-1;i<=1;i++){ctx.save();ctx.rotate(i*.64);p(d,0,-10,35,-17,54,-8,48,13,0,14);p(h,0,-10,35,-17,54,-8,22,4);p(m,0,1,48,13,26,17);if(t)dot('de6948',38,-4,5);ctx.restore()}
ctx.restore()
for(let i=6;i>=0;i--){
let x=-25+24*i,b=t?-6+i*i*.42:-10+i*i*1.35,w=36-i*2
ctx.save();ctx.translate(x,b);ctx.rotate(i*(t?.055:.107))
p(d,-19,-w,9,-w,25,0,15,w,-9,w+4,-19,17)
p(m,-19,-w,9,-w,21,-3,-9,w-7,-19,17)
p(h,-19,-w,9,-w,16,-14,-17,-4)
p(l,4,-w,9,-w,21,-3,17,10,12,-7)
ctx.restore()}
p(d,-132,-9,-101,-40,-47,-51,-18,-37,-7,12,-41,35,-96,26)
p(m,-132,-9,-101,-40,-47,-51,-18,-37,-33,14,-94,18)
p(h,-132,-9,-101,-40,-47,-51,-18,-37,-80,-16)
p(l,-100,-35,-53,-47,-31,-41,-72,-35)
if(t){
arm([[-96,-12,6],[-126,-49,4]],A);eye(-128,-51,11);p('463448',-140,-53,-118,-56,-120,-50,-139,-47)
arm([[-102,-8,7],[-141,-13,5]],A);eye(-143,-15,12);p('463448',-156,-15,-133,-20,-132,-14,-153,-10)
arm([[-117,2,2],[-156,-3,1],[-190,-38,0]],A)
}else eye(-105,-21,11)
}
}
}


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

const J=kind==='spiderCrab',K=kind==='kingCrab',S=kind==='snowCrab',T=kind==='tasCrab',R=kind==='spiny',A=kind==='american',V=kind==='riverGiant'
const [d,b,m,h,l]=(
 J?'241322 681e22 b93b24 f5773d ffd09a':
 K?'220f22 751932 bc2230 ef5636 ffad62':
 S?'17223a 525373 9e867e e8c6a7 fff4d6':
 T?'361d20 903829 bd5943 e79e7a ffe0ba':
 A?'221d20 473634 665445 96673f e8a766':
 R?'332033 683337 b45739 ea9662 ffe3b2':
 V?'111d1d 1e3430 3d5046 646e50 cbc188':
 '180e24 4e1031 952034 e94939 ff9261').split(' ')
function mirror(f){for(let side of [-1,1]){ctx.save();ctx.scale(side,1);f(side);ctx.restore()}}
function spike(x,y,w,z,c=h){p(b,x-w,y,x+w,y,x+w*.5,y-z);p(c,x-w,y,x,y+1,x+w*.5,y-z)}
function eye(x,y,r){dot(d,x,y,r*1.32);dot('fc4a21',x,y,r);dot('ffc246',x,y,r*.62);dot('210c1c',x,y,r*.33);dot('fff3c2',x-r*.32,y-r*.4,r*.16)}
function bone(x,y,X,Y,w,W,c=m){
ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x));let a=Math.hypot(X-x,Y-y)
p(d,-w,0,0,-w,a,-W,a+W,0,a,W,0,w)
p(c,0,-w,a,-W,a,W*.36,0,w*.45)
p(h,0,-w,a*.83,-W,a*.2,-w*.34)
p(b,0,w*.45,a,W*.36,a,W,0,w)
p(l,a*.68,-W,a*.82,-W,a*.73,W*.38,a*.64,W*.4)
if(R)for(let i=1;i<=3;i++)spike(a*i/5,-w*.72,w*.45,w*.86)
ctx.restore()}
function claw(x,y,k,a){
ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k)
p(d,-15,7,-29,-16,-23,-45,2,-62,25,-44,29,-17,16,7)
p(m,-15,2,-29,-16,-23,-45,2,-62,25,-44,18,-21)
p(h,-23,-45,2,-62,25,-44,2,-39,-18,-14)
p(l,-23,-45,2,-62,-8,-46)
p(b,25,-44,18,-21,-15,2,7,-26)
p(d,-26,-31,-41,-59,-38,-88,-21,-113,-24,-82,-14,-66,-18,-57,-8,-45)
p(h,-29,-41,-40,-64,-36,-89,-27,-66,-17,-58)
p(d,3,-51,8,-79,-7,-107,15,-92,24,-68,24,-39)
p(m,5,-51,9,-77,0,-96,17,-83,23,-49)
p(l,7,-71,-3,-64,9,-61,5,-57,-3,-52,11,-51)
if(V)for(let i=0;i<3;i++)spike(22-i*4,-18-i*9,5,17)
ctx.restore()}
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
}else if(T){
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
p(T?l:h,0,-26,18,-34,52,-18,19,-3,0,19)
p(T?h:b,0,25,38,12,63,-4,44,23,0,37)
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
}else if(A||R||V){
mirror(side=>{
for(let i=0;i<(R?5:4);i++){
let x=133-i*9+Math.sin(t*1.5+i+side)*4,y=3+i*21
bone(24,-23+i*16,x-27,y-10,9,6)
bone(x-27,y-10,x,y+11,6,4)
p(d,x-4,y+9,x+4,y+9,x-21,y+44)}
if(!R){bone(24,-24,86,-3,14,16);bone(86,-3,120,-40,15,13);claw(120,-37,V?1.09:side>0?.78:1.03,-.27+.07*Math.sin(t*1.1+side))}
arm([[16,-42,4],[33,-99,2],[80,-141,1],[153,-147,0]],[d,h,l])
if(R){bone(22,-37,65,-86,11,7);bone(65,-86,142,-125,7,4);bone(142,-125,191,-48,4,0)}
p(d,0,96,65,114,72,140,28,147,0,135)
fanTail()
function fanTail(){p(m,0,99,65,114,72,140,31,130);p(h,0,99,45,110,55,136);p(b,0,99,33,144,0,151);p(l,0,143,33,138,28,146,0,151)}
})
for(let i=5;i>=0;i--){
let x=45-i*3,y=7+i*17
p(d,-x,y,x,y,x,y+15,0,y+28,-x,y+15)
p(m,-x,y,x,y,x,y+9,0,y+21,-x,y+9)
p(h,-x,y,0,y+5,0,y+21,-x,y+9)
if(!shadow)for(let j=0;j<5;j++)dot(R?l:b,-x*.7+j*x*.35,y+8+(j%2)*4,1.7);
if(R)p(l,-x,y+6,0,y+16,x,y+6,0,y+22)}
mirror(()=>{
p(d,0,-96,39,-54,54,-3,40,30,0,39)
p(m,0,-89,35,-52,47,-6,27,16,0,30)
p(h,0,-82,31,-41,15,-13,0,22)
p(b,0,-81,12,-28,0,12)
for(let j=0;j<4;j++)spike(40-j*3,1-j*13,7,24,R?l:h)
eye(29,-60,7);spike(18,-52,7,38,l)
if(R)for(let j=0;j<5;j++)dot(l,22+j%2*7,-31+j*10,3)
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
const byKind=new Map(species.map(r=>[r.kind,r]))
function draw(ctx,kind,width,shadow=false,t=0){
 const r=byKind.get(kind)
 if(!r)return false
 if(r.giant){giant(ctx,kind,width,shadow,t);return true}
 if(!r.shape){drawCatch(ctx,kind,width,shadow,t);return true}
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
const api={species,draw}
root.Fishing203=root.Fishing195=api
if(typeof module!=='undefined')module.exports=api


})(globalThis);
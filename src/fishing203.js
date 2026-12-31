(function(root){
// Canvas 2D. Origin = center, width in pixels, shadow = silhouette.
function drawCatch(ctx,kind,width,shadow=false){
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
let x=155-10*j,y=4+j*23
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
legs.forEach((l,i)=>arm(l,i<4?['773451','b54b52','963b50']:['96384b','ed7958','d75849']))
for(const [x,y,r] of [[-92,53,4],[-105,48,3.5],[-118,43,3],[-133,40,2.5],[89,37,4],[99,27,3.5],[110,17,3],[121,11,2.5],[41,115,4],[50,123,3],[60,130,2]])dot('ffbe89',x,y,r)
p('94384b',-56,-10,-69,-71,-48,-115,-4,-135,41,-129,74,-96,79,-51,55,-10,50,23,76,42,22,65,-36,55,-71,37)
p('ce5044',-56,-7,-68,-71,-47,-115,-4,-134,40,-128,74,-96,64,-47,38,-14,43,25,9,45,-49,24)
p('ed7250',-68,-71,-47,-115,-4,-134,40,-128,58,-91,20,-51,-39,-36)
p('ff9663',-68,-71,-47,-115,-4,-134,29,-120,-12,-91)
p('ffc084',-48,-106,-27,-122,-6,-124,-24,-112)
p('db5f46',-40,-36,20,-51,57,-92,63,-47,31,-21)
p('ed7050',-54,-23,-14,-33,26,-15,39,18,2,36,-54,16)
for(let x of [-42,15]){
dot('a33940',x,-5,17);dot('ffc169',x,-7,14);dot('39273b',x-2,-7,10);dot('fff5d0',x-5,-11,3.5)}
for(let [x,y,r] of [[40,-83,5],[51,-70,3],[31,-69,3],[-49,-66,3],[-39,-72,4],[-31,20,3],[-22,24,2]])dot('ffa366',x,y,r)
}
else {
function eye(x,y,r){dot('243044',x,y,r+2);dot('ffda89',x,y,r);dot('19293a',x-1,y,r*.79);dot('fffcee',x-r*.29,y-r*.32,r*.26)}
function mirror(fn){for(const side of [-1,1]){ctx.save();ctx.scale(side,1);fn(side);ctx.restore()}}
if(kind==='blueCrab'||kind==='swimmer'){
const b=kind==='blueCrab',d=b?'16446b':'43334c',m=b?'217da9':'82516a',h=b?'66cede':'db8060',light=b?'b1e8dc':'ffbd83',shell=b?'337274':'9d5442',top=b?'61a68a':'dc8856'
mirror(()=>{
arm([[45,19,9],[82,52,8],[124,61,5]],[d,m,h])
p(m,109,57,139,56,163,74,157,85,130,83,113,71)
p(h,109,57,139,56,163,74,135,70)
p(light,121,61,138,59,151,69)
for(let i=2;i>=0;i--){
let x=161-i*18,y=13+i*14
arm([[58,10+i*6,10],[x-24,y,7],[x,y+10,6],[x+13,y+32,3],[x+12,y+50,0]],[d,m,h])}
arm([[55,2,12],[119,-7,12],[164,-38,14]],[d,m,h])
p(d,143,-19,110,-56,112,-81,148,-84,179,-62,180,-43,168,-28)
p(m,143,-30,110,-56,112,-81,148,-84,179,-62,165,-44)
p(h,112,-81,148,-84,179,-62,143,-62)
p(light,114,-78,151,-74,134,-67)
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
const q=kind==='squid',d=q?'853359':'45395a',m=q?'da5363':'956278',h=q?'ff9471':'d69b82',l=q?'ffdab0':'ffe0aa'
ctx.rotate(q?-.29:.16);ctx.scale(.91,.91)
for(let i=0;i<8;i++){
let y=(i-3.5)*9,k=i%2===0?-1:1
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
for(let j=0;j<13;j++) edge.push(-28+j*16,a*(60+24*Math.sin(j*.27)+j%2*9))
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
eye(-64,-3,21)
if(!q)p('fff0b8',-81,-6,-75,0,-64,-6,-54,0,-47,-6,-47,-1,-54,6,-64,0,-75,6,-81,-1)
}
else if(['crayfish','yabby','prawn','mantis'].includes(kind)){
const r=kind==='crayfish',y=kind==='yabby',t=kind==='mantis',v=kind==='prawn'
const [d,m,h,l]=r?['822738','cd3933','f56a37','ffb055']:y?['233755','32628a','52a8c2','a6e2d3']:t?['334858','508782','9dc295','ffe1a0']:['365366','679486','b1ceb0','ffe0a1']
const A=[d,m,h],B=['243755','29699a','56c1db']
if(r||y){
ctx.scale(y?.88:1,y?.95:.96)
mirror(()=>{
for(let i=0;i<4;i++){
let x=89-i*3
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
let x=-62+i*24
arm([[x,0,5],[x-11,33,4],[x+4,52,2],[x+24,58,0]],A)}
if(v){
for(let i=0;i<2;i++){
arm([[-67,7,5],[-121,53+i*17,6],[-45,100+i*19,4],[41+i*44,93+i*17,5]],B)
arm([[41+i*44,93+i*17,5],[82+i*44,82+i*15,3],[106+i*44,63+i*15,0]],B)}
arm([[-97,-19,2],[-164,-71,1],[-186,-106,0]],A)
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
arm([[-96,-12,6],[-126,-49,4]],A);eye(-128,-51,12)
arm([[-102,-8,7],[-141,-13,5]],A);eye(-143,-15,14)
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
 T?'210f1a 791b28 c23a33 ed916c ffe0ba':
 A?'10162b 273052 3c5368 889378 f7a150':
 R?'151531 3a3862 18858b 75cdc3 ffbd4d':
 V?'0c1622 172e37 28514c 779580 cbc188':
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
if(K||R)for(let i=1;i<=3;i++)spike(a*i/5,-w*.72,w*.45,w*.86)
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
if(K||V)for(let i=0;i<3;i++)spike(22-i*4,-18-i*9,5,17)
ctx.restore()}
if(J||K||S||T){
let a=J?43:K?76:S?56:86
ctx.translate(0,J?22:8)
mirror(side=>{
for(let i=(K?2:3);i>=0;i--){
let [x,y,u,v,e,f]= (J?[[110,-115,186,3,174,106],[137,-74,176,48,149,124],[144,-21,152,78,119,127],[122,25,116,89,82,123]]:K?[[127,-80,181,5,166,110],[143,-22,166,76,128,128],[126,38,127,102,89,138]]:S?[[145,-75,186,11,179,85],[147,-34,168,55,144,116],[139,8,142,85,106,128],[107,30,98,103,66,129]]:[[146,-18,176,38,168,98],[143,14,156,78,128,121],[127,43,121,101,93,128],[104,58,91,107,58,126]])[i]
let w=J?6:K?13:S?8:11
x+=Math.sin(t*1.8+i+side)*3
bone(a*.57,i*9,x,y,w+3,w)
bone(x,y,u,v,w,w*.59)
bone(u,v,e*.55+u*.45,f*.65+v*.35,w*.68,w*.38)
p(d,u-w*.4,v,u+w*.52,v,e+(u-e)*.45,f*.77+v*.23,e,f)
p(h,u-w*.42,v,u+w*.23,v,e,f)
spike(x,y,w*.81,w*1.85)
}
})
ctx.save();ctx.scale(a/70,(J?49:S?53:69)/65)
p(d,-72,-9,-39,-48,0,-59,39,-48,72,-9,60,34,27,56,-27,56,-60,34)
mirror(()=>{
p(b,0,-51,38,-47,74,-8,56,34,0,48)
p(m,0,-57,33,-51,71,-10,38,14,0,26)
p(h,0,-57,33,-51,56,-24,15,-36,0,-27)
p(T?l:h,0,-26,18,-34,52,-18,19,-3,0,19)
p(T?h:b,0,25,38,12,63,-4,44,23,0,37)
p(l,0,37,46,24,23,43,0,46)
for(let j=0;j<(K?8:4);j++){let x=7+j*(K?8:16);spike(x,-48+x*x*.009,K?7:4,K?16+j%3*8:8+j%2*6)}
if(K||J)for(let i=0;i<4;i++)spike(9+i*12,-9-i%2*8,6,14,l)
p(d,4,1,50,-13,39,8,16,12);eye(25,4,5)
p(b,0,20,19,15,9,42,0,34)
p(d,0,21,13,24,3,51)
})
ctx.restore()
mirror(side=>{
if(J){
bone(29,14,88,57,9,7);bone(88,57,59,-48,7,5)
claw(59,-48,.69,side*.08-.19)
}else{
let x=T?119:K?99:86,y=T?-20:-34
bone(a*.68,21,x+21,30,15,13);bone(x+21,30,x,y,14,12)
claw(x,y,T?(side===1?1.21:.8):K?.94:.65,-.29+Math.sin(t)*.04)}
})
}else if(A||R||V){
mirror(side=>{
for(let i=0;i<(R?5:4);i++){
let x=133-i*9,y=3+i*21
bone(24,-23+i*16,x-27,y-10,9,6)
bone(x-27,y-10,x,y+11,6,4)
p(d,x-4,y+9,x+4,y+9,x-21,y+44)}
if(!R){bone(24,-24,86,-3,14,16);bone(86,-3,120,-40,15,13);claw(120,-37,V?1.09:side>0?1.04:.83,-.27)}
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


const byKind=new Map(species.map(r=>[r.kind,r]))
function draw(ctx,kind,width,shadow=false,t=0){
 const r=byKind.get(kind)
 if(!r)return false
 if(r.giant){giant(ctx,kind,width,shadow,t);return true}
 if(!r.shape){drawCatch(ctx,kind,width,shadow);return true}
 const {shape:s,base,fin,pattern,order}=r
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
 const shark=is('shark','hammer'),long=is('eel','longcat','knife','gar','pike','wolf','sturgeon'),round=is('disk','angel','banner','deep','tang','flat','box','horn','parrot'),cat=is('cat','longcat'),bill=is('sword','gar','nose','sturgeon')
 if(is('ray')){
 const z=has('speck')?1.13:1
 p(D,0,-13,-117,-4,-188,18,-102,3,0,11)
 for(let a of [1,-1]){
 let j=a*z
 p(B,-94,0,-62,-74*j,24,-119*j,106,-82*j,158,-22*j,156,0)
 p(M,-94,0,-37,-39*j,24,-119*j,106,-82*j,139,-20*j,156,0)
 p(P,24,-119*j,96,-77*j,130,-26*j,43,-45*j)
 p(B,-66,0,43,-45*j,130,-26*j,144,0)
 p(M,-66,0,57,-23*j,144,0)
 if(!has('plain'))for(let i=0;i<29;i++){let x=-33+rnd()*129,y=(17+rnd()*(74-Math.abs(x-24)*.56))*j;dot(has('pearl')?F:D,x,y,1+rnd()*3)}
 eye(105,19*j,8)}
 ctx.restore();return true}
 const h=({slim:32,minnow:37,eel:23,cat:50,disk:94,carp:62,big:74,deep:78,trout:43,bream:55,bass:60,sail:46,longcat:36,sturgeon:36,gar:24,pike:31,angel:88,fang:52,pleco:39,betta:58,archer:53,dragon:46,knife:39,wing:40,nose:39,goby:43,tuna:49,grouper:64,trigger:79,cod:49,sword:36,shark:37,flat:80,wolf:40,jack:61,tang:88,horn:73,hammer:40,box:62,banner:78,parrot:70,wrasse:51})[s]*(.94+.1*rnd())
 if(!h)throw Error(s)
 let x0=is('betta')?-63:round?-88:is('eel','knife','longcat')?-164:-123
 let end=is('sword')?78:is('gar','nose')?107:is('sturgeon')?122:round?151:178
 let w=end-x0,X=u=>x0+w*u
 let taper=is('eel','knife','longcat')?.04:is('goby','box','wolf')?.49:shark?.32:.22
 let top=[taper,.39,.76,1,.94,.63,.24],bot=[taper,.34,.68,.94,.91,.64,.22]
 if(is('archer','dragon','wing','gar','knife'))top=[taper,.66,.92,.95,.82,.65,.52]
 if(is('goby','grouper','wolf','big','box','cat'))bot=[taper,.4,.65,.88,1,.93,.52]
 if(shark||is('tuna','sword','jack')){top=[taper,.33,.75,1,.87,.49,.07];bot=[taper,.27,.73,.95,.84,.46,.14]}
 if(is('eel','longcat','wolf')){top=[taper,.71,.92,1,1,.81,.48];bot=[taper,.66,.9,1,.94,.8,.34]}
 if(is('disk','angel','tang','banner'))top=[.15,.44,.87,1,.85,.51,.07]
 let u=[0,.15,.35,.56,.76,.92,1],at=(v,a)=>{let i=1;while(i<6&&u[i]<v)i++;return a[i-1]+(a[i]-a[i-1])*(v-u[i-1])/(u[i]-u[i-1])}
 let T=v=>-h*at(v,top),U=v=>h*at(v,bot)
 const sw=t?Math.sin(t*3+order)*9:0
 if(is('betta'))fan(-53,0,[-98,-62,-149,-85,-175,-54,-186,0,-178,62,-143,87,-100,57],F,M,H)
 else if(shark||is('sword','tuna','jack')){
 let z=shark?100:80
 fan(x0+12,0,[-150,-36,-186,-z+sw,-168,-28,-155,sw,-178,z*.83+sw,-149,33],F,G,M)}
 else if(!is('eel','longcat','knife')){
 let z=Math.min(68,h*.69+19),flat=is('grouper','goby','wrasse','box','pleco','wolf','parrot')
 fan(x0+16,0,[x0-16,-z*.61,-178,-z+sw,-186,-z*.35+sw,flat?-186:-156,sw,-185,z*.42+sw,-177,z+sw,x0-17,z*.62])}
 if(is('eel','knife','longcat')){
 fan(X(.62),7,[x0,0,X(.12),h*1.02,X(.38),h*1.34,X(.66),h*1.35,X(.8),h*.8],B,M,P)}
 if(shark||is('sword','tuna','jack')){
 p(B,X(.36),-h*.5,X(.49),-h*1.4,X(.48),shark?-108:-80,X(.62),-h*.8)
 p(M,X(.48),shark?-108:-80,X(.62),-h*.8,X(.55),-h*.86)
 p(B,X(.12),-9,X(.18),-35,X(.23),-19)
 if(!shark)for(let i=0;i<5;i++)for(let a of [-1,1]){let v=.03+i*.045;p(F,X(v),a*(-T(v)-2),X(v),a*(-T(v)+8),X(v+.04),a*(-T(v)))}}
 else if(is('sail','betta','angel','banner')){
 p(F,X(.08),0,X(.08),-105,X(.38),-117,X(.64),-88,X(.64),0);fan(X(.61),-h*.32,[X(.08),-h*.29,X(.08),-111,X(.23),-142,X(.45),-132,X(.64),-101,X(.64),-h*.56])
 if(is('banner'))p(L,X(.58),-80,-34,-140,-172,-144,-48,-125,X(.48),-61)}
 else if(is('cod','goby')){for(let i=0;i<3;i++){let v=.14+i*.2;fan(X(v+.14),T(v+.14)*.7,[X(v),T(v),X(v+.09),T(v+.09)-24,X(v+.16),T(v+.16)-20])}}
 else if(!is('box','wing','minnow')){
 let from=is('pike','gar','sturgeon','dragon')?.07:is('trout','slim','bream','carp','cat')?.32:.12
 let to=is('pike','gar','sturgeon','dragon')?.32:is('bass','grouper','tang','flat','parrot','wrasse','wolf','eel')?.82:.62
 let pts=[]
 for(let i=0;i<=12;i++){let v=from+(to-from)*i/12;pts.push(X(v),T(v)-(i===0?0:has('spikes')?i%2?46:9:is('bass','grouper')?i%2?29:14:is('eel','wolf')?10:11+19*i/12))}
 p(F,X(from),0,...pts,X(to),0);fan(X(to-.07),T(to-.07)*.55,pts)}
 if(!is('eel','longcat','knife','shark','hammer')){
 let z=is('angel','betta')?135:is('flat','tang')?110:h*.83+23
 fan(X(.39),h*.47,[X(.1),h*.26,X(.14),z*.82,X(.24),z,X(.36),z*.84,X(.39),h*.29])
 if(!is('flat','box'))fan(X(.68),h*.6,[X(.48),h*.65,X(.46),h+23,X(.61),h+12,X(.65),h*.6])}
 if(bill){let y=is('sturgeon')?-4:-8;p(B,end-19,-h*.53,188,y-4,end-7,10);p(P,end-15,-h*.31,188,y-4,end-9,y+4)}
 if(is('horn'))p(B,95,-45,180,-55,126,-19)
 if(is('hammer')){p(B,125,-18,158,-51,187,-46,180,-9,165,12);eye(171,-39,8)}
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
 if(has('black'))p(D,x0,3,end,0,end,h,x0,h)
 if(has('gold')||has('belly'))p(F,X(.26),h*.48,X(.72),h*.29,end,h*.66,X(.47),h*1.2)
 if(has('palette')){p('142855',x0,-6,22,-68,128,-36,61,-38,11,4,84,31,-32,6);dot(M,19,-25,18)}
 if(has('scale')||has('ribs'))for(let i=0;i<10;i++){let v=.16+i*.06,x=X(v);if(has('ribs'))p(L,x,T(v)*.68,x-10,U(v)*.7,x+2,T(v)*.68);else for(let j=-2;j<3;j++){let y=j*h*.24;p(j<0?B:P,x,y,x+6,y+5,x+14,y,x+7,y+8)}}
 if(has('bars')||has('zebra')||has('tiger')||has('saddles')||has('slash')){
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
 if(is('wing')||has('wing'))fan(X(.74),0,[X(.48),-27,-126,-56,-154,12,-96,52,X(.52),35],F,G,H)
 else if(shark) p(B,X(.73),5,X(.46),81,X(.54),33,X(.62),6)
 else if(!is('eel','flat'))fan(X(.72),h*.06,[X(.55),h*.12,X(.44),h*.49,X(.58),h*.55,X(.69),h*.31],F,G,H)
 if(has('thread')||is('angel'))for(let i=0;i<2;i++)p(F,X(.66)+i*15,h*.64,10+i*23,144,X(.66)+i*15+4,h*.64)
 let ey=is('flat')?-29:-h*.29,ex=X(is('goby','wolf','cat')?.87:.854)
 if(is('flat'))eye(ex-8,3,10)
 eye(ex,ey,Math.min(14,5+h*.105)+(is('minnow','goby')?2:0))
 let mouth=is('dragon')?-h*.43:h*.09
 p(D,end-1,mouth,X(.86),h*.24,end-10,mouth+4)
 if(has('fang'))for(let i=0;i<4;i++){let x=end-8-i*7;p('fff6d6',x,mouth+2,x-4,mouth+2,x-4,mouth+(i===1?13:8))}
 if(cat||has('barb')||is('dragon','cod','sturgeon')){
 let z=cat?77:25
 for(let i=0;i<(cat?3:1);i++){let x=end-7-i*6,y=h*.21+i*2;p(D,x,y,x+11,y+15,x+6-z*.6-i*15,y+z-i*9,x+8,y+15,x-3,y)}}
 ctx.restore();return true
}
const api={species,draw}
root.Fishing203=root.Fishing195=api
if(typeof module!=='undefined')module.exports=api


})(globalThis);
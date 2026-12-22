const TAU=Math.PI*2, clamp=(v,l=0,h=1)=>Math.max(l,Math.min(v,h)),lerp=(a,b,f)=>a+(b-a)*f;
const art=(()=>{
let c,deck,deckKey='';
function poly(fill,...p){c.fillStyle=fill;c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fill()}
function line(col,w,...p){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.stroke()}
function oval(x,y,a,b,col,edge,width=1,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);if(col){c.fillStyle=col;c.fill()}if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}}
function bag(){
 c.save();c.translate(62,-3);c.rotate(-.095);
 oval(0,34,54,11,'#3a23167a');
 line('#482e24',8,-13,-38,-10,-49,9,-49,13,-38);line('#bc8a4e',3,-13,-40,-10,-51,9,-51,13,-40);
 poly('#304140',-36,-21,-31,-37,-17,-45,21,-44,34,-33,41,24,32,37,-32,36,-41,23);
 poly('#88704a',-43,-16,-29,-19,-28,24,-41,26,-47,20,-47,-10);
 poly('#556345',-40,-10,-30,-13,-31,21,-42,24,-45,12);
 poly('#d48b48',-43,-23,-35,-30,-29,-28,-29,-5,-44,-4);
 line('#fff2ca',3,-42,-9,-47,-36);oval(-47,-35,4,9,'#d34429');
 poly('#7c9a69',-30,-32,-12,-42,25,-37,34,-23,37,26,30,33,-28,32,-35,22);
 poly('#4b694e',-29,-21,28,-20,32,25,23,32,-26,30,-33,15);
 poly('#39503f',29,-29,38,-13,40,25,27,32,22,0);
 poly('#93a66a',-35,-30,-21,-41,15,-43,29,-38,31,-23,22,-12,-23,-11,-33,-17);
 poly('#b9be7e',-35,-30,-21,-41,15,-43,29,-38,-4,-34);
 poly('#79905d',-35,-30,2,-22,29,-38,31,-23,22,-12,-23,-11,-33,-17);
 line('#f7db93',1.5,-32,-19,-26,-14,22,-15,28,-21);
 poly('#ba6c36',-26,7,-17,-1,17,-1,23,3,24,24,16,29,-18,28,-25,25);
 poly('#e2a354',-26,6,-19,-1,17,-1,23,4,15,11,-21,12);
 poly('#754321',-26,6,-18,13,22,9,16,13,-21,16);
 for(let i of [-20,16]){
 poly('#744125',i-4,-39,i+4,-40,i+6,-4,i+1,0,i-3,-3);poly('#ca8743',i-3,-39,i+2,-40,i+4,-7,i-1,-6);
 c.strokeStyle='#ffda8d';c.lineWidth=2;c.strokeRect(i-4,-19,9,9)}
 poly('#ffe6a2',-8,-29,0,-35,9,-29,1,-22);poly('#395840',-5,-29,0,-33,5,-29,0,-26);
 line('#f5cf7d',3,-6,9,4,9);c.restore()
}
function basket(){
 c.save();c.translate(334,0);c.rotate(.09);oval(0,32,54,12,'#3824196f');
 line('#523521',6,-43,-14,-40,-35,-25,-49,0,-53,25,-50,40,-36,43,-14);
 line('#f3ba6b',3,-43,-14,-40,-35,-25,-49,0,-53,25,-50,40,-36,43,-14);
 poly('#754221',-46,-14,46,-14,34,30,22,37,-22,37,-34,30);
 for(let j=0;j<6;j++){let y=-14+j*7.5,w=46-j*2;
 for(let i=0;i<12;i++){let a=i/6-1,b=(i+1)/6-1;
 let yy=y+12*(1-a*a),zz=y+12*(1-b*b);
 poly([['#cd843e','#edaf57'],['#e4a250','#ffca75'],['#b46a33','#d58e45']][i<2||i>8?2:i<6?1:0][(i+j)%2],a*w,yy,b*w,zz,b*(w-2),zz+6.9,a*(w-2),yy+6.9)}}
 oval(0,-14,47,19,'#815234','#583c27',1);oval(0,-16,45,17,'#173d3d','#ffd68b',5);
 oval(0,-13,40,11,'#306868');oval(0,-16,41.5,14,null,'#87522c',2);
 for(let i=0;i<22;i++){let a=i*TAU/22;line('#ad692d',2,Math.cos(a)*43,-16+Math.sin(a)*15,Math.cos(a)*48,-16+Math.sin(a)*20)}
 line('#fff4ba',1,-26,-15,-16,-15);line('#a4ded2',1,8,-11,24,-11);
 line('#734224',3,-42,1,-21,11,11,13,41,2);line('#ffe08d',2,-42,-1,-21,9,11,11,41,0);
 poly('#91441c',-6,10,6,10,5,24,0,27,-5,23);oval(0,16,2.5,2.5,'#ffde74');c.restore();
}
function pier(w,h,ratio){
 let key=[w,h,ratio].join('-');if(deckKey!==key){
 deckKey=key;deck=document.createElement('canvas');deck.width=Math.round(w*ratio);deck.height=Math.ceil(h*.245*ratio);
 let prev=c;c=deck.getContext('2d');c.scale(ratio,ratio);c.translate(0,deck.height/ratio);
 let y=-h*.152;
 c.fillStyle='#502e1d';c.fillRect(0,y,w,-y+1);
 for(let j=0;j<4;j++){let size=h*(.033+j*.006),b=y+size;
 poly(['#b97743','#c88850','#b97c4a','#a76639'][j],0,y,w,y,w,b-2,0,b-2);
 poly('#ffdb9d7f',0,y,w,y,w,y+2,0,y+2);
 for(let i=0;i<18;i++){let u=Math.sin(j*5+i*31.2)*.5+.5,x=(u*1.26-.15)*w,yy=y+(i+.5)/19*size;
 poly(i%3===0?'#ffdf962f':'#62321b32',x,yy,x+w*.11,yy-1,x+w*(i%2?.17:.38),yy,x+w*.084,yy+1)}
 let join=w*(j%2?.27:.73);
 line('#643b23',1.2,join,y,join+(join-w/2)*.08,b-1);for(let x of [join-8,join+8,w*.045,w*.955])oval(x,(y+b)*.5,2,1.7,'#5f4838','#dfad78',.7);
 y=b}
 let s=Math.min(w/396,h*.00144);c.translate(w/2,-h*.093);c.scale(s,s);c.translate(-198,0);bag();basket();c=prev;
 }
 c.drawImage(deck,0,h-deck.height/ratio,w,deck.height/ratio)
}
function rings(x,y,w,t,strength=1){
 for(let i=0;i<3;i++){let k=(t*.62+i/3)%1;oval(x,y,(.018+.102*k)*w*strength,(.004+.022*k)*w*strength,null,'rgba(245,255,235,'+(1-k)*.78+')',1.3)}
}
function rod(w,h,s,t){
 let fight=s.phase==='fight',ready=s.phase==='ready',cast=s.phase==='casting',age=s.age,scale=w/396;
 let tension=s.tension/100,progress=clamp(1-s.distance/s.initial),swing=cast?Math.sin(Math.PI*clamp(age/.72)):0;
 let fx=w*(fight?s.fx:.5+s.target*.28),fy=h*(fight?.394+progress*.094:.49)+Math.sin(t*2.6)*2;
 let tx=w*(.59+s.aim*.32+.016*Math.sin(t*1.2)-.13*swing),ty=h*((ready?.387:.364)+.09*tension-.242*swing)+Math.sin(t*2)*2;
 if(fight){
  ty+=Math.sin(t*15)*tension*5;tx=lerp(tx,fx,tension*.32);
  if(s.rushing){fy+=Math.sin(t*12)*5;ty+=Math.sin(t*19)*7}
  if(s.finished){let lift=clamp(s.finishTime/.66);ty-=h*.19*lift;fx=lerp(fx,w*.5,lift)}
 }
 if(cast){let k=clamp(age/.72);fx=lerp(w*(.5+s.aim*.28),fx,k);fy-=h*.23*swing}
 if(ready){fx=w*(.5+s.aim*.28);fy-=h*.01;fx+=Math.cos(t*1.85)*3}
 if(!ready&&!fight&&!cast)fy+=h*clamp((s.initial-s.distance)*.011,-.072,.082);
 let waterline=fy;
 if(s.phase==='approach')fy+=scale*Math.pow(Math.max(0,Math.sin(age*10)),3)*8;
 if(s.phase==='bite')fy+=scale*(22+3*Math.sin(age*15))*clamp(age*9);
 if(!ready&&(!cast||age>.69))rings(fx,waterline,w,t,fight?1.36:1);
 if(fight){
 if(s.swim==='warn'&&s.stamina>0){
  const u=clamp(s.paceAge/s.runWarning);
  oval(fx,fy,w*(.17-.093*u),w*(.049-.027*u),null,'rgba(255,215,112,'+(.36+.62*u)+')',scale*(1+2*u))
 }
 if(s.spark>0&&s.stamina>0){
  const k=1-s.spark;
  oval(fx,fy,w*(.07+.05*k),w*(.018+.023*k),null,'rgba(135,255,221,'+s.spark+')',1.5)
 }
 if(s.pulse>0)oval(fx,fy,w*(.13-.06*s.pulse),w*(.04-.02*s.pulse),null,'rgba(171,255,224,'+s.pulse+')',1.8);
 if(s.follow){c.save();c.globalAlpha=.48;drawFish(c,5,fx+(s.dir>0?-.19:.19)*w,fy+21*scale,w*.36,t,s.dir<0,true);c.restore()}
 c.save();c.globalAlpha=(s.rushing?.48:.33)+.14*progress;
 drawFish(c,s.fish.id,fx,fy+9*scale,w*(.21+.16*progress),t*(s.rushing?2.1:s.stamina>0?1.25:.35),s.dir<0,true);c.restore();
 if(s.stamina>0)for(let i=0;i<(s.rushing?21:13);i++){let k=(i/13+t*(1.6+tension))%1;oval(fx+Math.sin(i*23)*k*w*.12,fy-k*(1-k)*w*(.16+.23*tension)+4,1.1+2*k,1.7+k,'#e5ffffbb')}
 }
 c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo((tx+fx)/2+(fight?2:-10),lerp(ty,fy,.5)+(fight?0:9),fx,waterline);c.strokeStyle=tension>.72?'#ff9b6e':'#fffde7ec';c.lineWidth=1.18*scale;c.stroke();
 if(!fight){
 c.save();if(!ready&&(!cast||age>.69)){c.beginPath();c.rect(0,0,w,waterline+3);c.clip()}c.translate(fx,fy);c.scale(scale,scale);c.rotate(.07*Math.sin(t*3));if(ready){line('#fffde7d9',.8,0,7,0,21);c.beginPath();c.arc(-3,21,3.2,0,Math.PI*1.13);c.strokeStyle='#1b3542';c.lineWidth=1.55;c.stroke();oval(-6,20,2.5,2.5,'#e5a340')}
 line('#223740',2,0,-24,0,7);line('#ffdc65',2.5,0,-21,0,-16);line('#fa562c',2.8,0,-26,0,-21);
 oval(0,-3,5.5,10,'#fffadf','#193f4b',.85);c.beginPath();c.ellipse(0,-3,5.5,10,0,Math.PI,TAU);c.fillStyle='#fe552e';c.fill();line('#272f36',1.8,-5.5,-2,5.5,-2);oval(-2,-8,1,2,'#fff3c4');c.restore()
 }
 let bx=w*.705,by=h*.91;
 function pt(k){let f=1-k;return [f*f*bx+2*k*f*(w*(.62+s.aim*.085)+w*.08*tension)+k*k*tx,f*f*by+2*k*f*(h*(.61-.16*tension-.17*swing))+k*k*ty]}
 let a=pt(0);
 c.save();c.translate(bx,by);c.scale(scale,scale);c.rotate(-.127);
 poly('#152b34',-8,-1,8,-1,11,150,-11,150);poly('#ad6830',-7,5,7,5,8,150,-9,150);
 poly('#e1a756',-6,5,-1,5,2,150,-6,150);for(let j=0;j<9;j++){line('#744626',1.6,-7,j*13+10,8,j*13+14)}
 poly('#19303d',-9,20,9,20,10,31,-10,31);line('#ebc56c',2.2,-9,21,9,21);c.restore();
 for(let j=1;j<=44;j++){let b=pt(j/44),r=scale*(7.6-6.7*j/44),rr=r+.2*scale;
 let [x,y]=a,[u,v]=b;
 let gold=[1,2,9,10,21,32,40,44].includes(j),red=[3,11,22,33,41].includes(j);
 poly(gold?'#966131':red?'#863d2a':'#112934',x-rr,y+1,x+rr,y+1,u+r,v-1,u-r,v-1);
 poly(gold?'#ffc262':red?'#f25c29':'#284855',x-rr*.65,y+1,x+rr*.38,y+1,u+r*.38,v-1,u-r*.65,v-1);
 line(gold?'#fff5b0':'#acc7c4',Math.max(.46,r*.23),x-rr*.5,y,u-r*.5,v);
 if(gold&&j>2){let gr=Math.max(1.5,r*.88);oval(u-r-gr,v,gr,gr*.65,null,'#142c36',1.45*scale);oval(u-r-gr,v,gr-.3,gr*.65,null,'#f9dfb0',.52*scale)}
 a=b}
}
function focus(w,h,s,t){
 let bit=s.phase==='bite',k=bit?1:clamp(s.age/s.limit);
 let r=Math.min(w*.208,h*.098),x=w*.5,y=h*.246;
 c.save();c.translate(x,y);
 c.shadowColor='#122f4399';c.shadowBlur=18;oval(0,0,r,r,'#336f78',bit?'#ffcf65':'#fff8db',3);c.shadowBlur=0;
 c.clip();let g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#a7eee3');g.addColorStop(1,'#317684');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);
 poly('#e7fff932',-.85*r,-r,-.4*r,-r,.35*r,r,.25*r,r);poly('#fff7d831',-.25*r,-r,.4*r,-r,.67*r,r,.53*r,r);
 for(let j=0;j<12;j++){let q=(j/12+t*.14)%1;oval(Math.sin(j*12.9)*r*.85,r*(1-2*q),j%3+1,j%3+1,null,'#defffb89',1)}
 let hx=r*.39,hy=r*(.1+.04*Math.sin(t*3)+(bit?.08:0));
 line('#163842',1.6,hx,-r,hx,hy);
 c.strokeStyle='#183544';c.lineWidth=r*.037;c.beginPath();c.arc(hx-r*.103,hy,r*.103,0,Math.PI*1.18);c.stroke();
 poly('#183544',hx-r*.24,hy-.12*r,hx-.22*r,hy,hx-.14*r,hy-.046*r);
 oval(hx-.175*r,hy-.04*r,.068*r,.061*r,'#f9b449','#7e461e',1.3);
 let dist=bit?.02:.095+(1-k)**2*.68+.03*Math.sin(k*8);
 drawFish(c,s.fish.id,hx-r*(.71+dist),hy+r*.005,1.12*r,t*(bit?2:1),false,true);
 c.restore();if(bit){c.strokeStyle='#ffb736';c.lineWidth=5;c.beginPath();c.arc(x,y,r+2,-Math.PI/2,TAU*(1-s.age/s.limit)-Math.PI/2);c.stroke()}
}
function paint(ctx,w,h,ratio,s,t,env){
 c=ctx;ctx.setTransform(ratio,0,0,ratio,0,0);c.save();drawLake(c,w,h,t,env);c.restore();
 if(s.phase==='landed'||s.phase==='escaped'){
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#082b40ab');g.addColorStop(.5,'#12364432');g.addColorStop(1,'#051f2b99');c.fillStyle=g;c.fillRect(0,0,w,h);
 if(s.phase==='landed'){let k=clamp(s.age/.45),slip=s.slip?clamp((s.age-1.05)/.35):0;drawTrophy(c,s.fish.id,w*(.5+.25*slip),h*(.41+Math.max(0,w/h-.49)*.16+.3*(1-k)**3+.65*slip*slip),w*bodyLength(s.fish),t,bodyTier(s.fish))}
 else rings(w*.5,h*.51,w,t,2)
 }else{pier(w,h,ratio);rod(w,h,s,t);if(s.phase==='approach'||s.phase==='bite')focus(w,h,s,t)}
}
return {paint};
})();

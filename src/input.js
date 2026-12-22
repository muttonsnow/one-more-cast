const game=$('game'),heldKeys=new Set();
let finger=null;
function clearControls(){
 finger=null;heldKeys.clear();if(S)S.command=0
}
function lakeTap(){
 if(page)return;
 switch(current()){
 case 'ready':cast();break;
 case 'waiting':case 'approach':audio.play('cast');releaseLine();break;
 case 'fight':if(S.stamina===0)beginLift();break;
 case 'escaped':releaseLine();break;
 }
}
game.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 audio.init();
 if(page||current()==='landed'||e.target.closest('button')||finger)return;
 let x=e.clientX,y=e.clientY;
 finger={id:e.pointerId,x,y,startX:x,startY:y,phase:current(),start:performance.now(),drag:false,aim:S.aim,last:0,pointY:y,distance:S.distance};
 if(current()==='fight'){
  let rail=$('aimTrack').getBoundingClientRect();
  finger.range=rail.width*.5||W*.25;
  // A thumb may start at the marker, the grip, or on unobstructed water.
  if(Math.abs(y-rail.top-rail.height/2)<22&&x>rail.left-4&&x<rail.right+4){
   finger.aim=clamp((x-rail.left)/finger.range-1,-1,1)
  }
 }
 game.setPointerCapture(e.pointerId);e.preventDefault()
});
function drag(e){
 let p=finger;
 if(!p||e.pointerId!==p.id||page||current()!==p.phase)return;
 let dx=e.clientX-p.startX,dy=e.clientY-p.startY;
 if(Math.hypot(dx,dy)>7)p.drag=true;
 if(!p.drag)return;
 if(p.phase==='bite'){
  let y=e.clientY,travel=y-p.pointY,d=Math.sign(travel);
  // After one stroke, rearm at its farthest point to accept a quick reversal.
  if(p.last&&p.last===d){p.pointY=y;return}
  if(Math.abs(travel)>=clamp(H*.030,15,26)&&Math.abs(travel)>Math.abs(e.clientX-p.x)*.7){
   p.last=d;p.pointY=y;p.x=e.clientX;flick(d)
  }
 }else if(p.phase==='fight'){
  // Recenter at each travel limit so reversing never requires a long empty drag.
  if(Math.abs(dx)>4||Math.abs(p.aim-S.aim)>.05){
   let value=p.aim+dx/p.range;
   if(Math.abs(value)>1){p.startX=e.clientX;p.aim=Math.sign(value)}
   moveRod(value)
  }
  let r=clamp(H*.073,40,74);
  if(Math.abs(dy)>r+6)p.startY=e.clientY-Math.sign(dy)*(r+6);
  pushLine(Math.sign(dy)*clamp((Math.abs(dy)-6)/r))
 }else if(p.phase==='ready'||p.phase==='waiting'){
  moveRod(p.aim+dx/(W*.29));
  if(p.phase==='waiting'&&Math.abs(dy)>8){
   S.distance=clamp(p.distance-dy*14/H,3,19);
   showCue('distance',S.distance.toFixed(1)+' m','距岸 '+S.distance.toFixed(1)+' 米')
  }
 }
}
game.addEventListener('pointermove',drag);
function endPointer(e){
 const p=finger;if(!p||p.id!==e.pointerId)return;
 if(e.type==='pointerup'&&p.phase==='bite')drag(e);
 if(p!==finger)return;
 finger=null;
 if(current()==='fight')pushLine(0);
 if(e.type!=='pointerup'||p.drag||performance.now()-p.start>490||page)return;
 if(Math.hypot(e.clientX-p.startX,e.clientY-p.startY)>9)return;
 if(p.phase===current()||p.phase==='waiting'&&current()==='approach')lakeTap()
}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(ev,endPointer);
game.addEventListener('click',e=>{

 if(e.target===$('overlay')||e.target===$('study'))return closePage();
 let btn=e.target.closest('[data-act]');if(!btn||btn.disabled)return;
 let a=btn.dataset.act;
 if(!page&&['fight','bite','approach'].includes(current())&&!['sound','help'].includes(a))return;
 clearControls();audio.init();audio.play('tap');act(a,btn.dataset.v)
});
const keyset=['Space','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','KeyA','KeyD'];
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){clearControls();if(page)closePage();else if(!['landed','escaped'].includes(current()))openPage('help');return}
 if(page||e.ctrlKey||e.metaKey||e.altKey||!keyset.includes(e.code))return;
 audio.init();e.preventDefault();if(e.repeat)return;
 if(e.code==='Space'){if(current()==='landed')keep();else lakeTap();return}
 if(current()==='bite'){
   if(e.code==='ArrowUp'||e.code==='ArrowDown')flick(e.code==='ArrowUp'?-1:1);
   return
 }
 heldKeys.add(e.code)
});
function advanceKeys(dt){
 if(finger)return;
 const keys=heldKeys,dx=+keys.has('ArrowRight')- +keys.has('ArrowLeft');
 if(dx&&['fight','ready','waiting'].includes(current()))moveRod(S.aim+dx*dt*2.85);
 if(current()==='fight'){
  const y=+(keys.has('ArrowDown')||keys.has('KeyD'))- +(keys.has('ArrowUp')||keys.has('KeyA'));
  pushLine(y*.92)
 }
}
window.addEventListener('keyup',e=>heldKeys.delete(e.code));
window.addEventListener('blur',clearControls);
document.addEventListener('visibilitychange',()=>{clearControls();lastFrame=-1;if(document.hidden)audio.sleep();else audio.init()});
window.addEventListener('resize',sizeScene);
document.addEventListener('contextmenu',e=>e.preventDefault());
sizeScene();enter(0);requestAnimationFrame(drawFrame);

const game=$('game'),wheel=$('wheel'),rotor=$('rotor'),heldKeys=new Set();
// Fingers own their controls until release, even when their paths cross.
let finger=null,reelFinger=null,trophyFinger=null,rotorAngle=0,clickTravel=0,reelTravel=0;
let reelDriving=false,idleDist=null,lastReelPhase='',biteSpinAge=1;
// 点水面后若同一拍里弹出了页面（如渔网满 96/96 自动打开渔网），触屏随后补发的 click 会落在新页面同位置的鱼/按钮上；
// 置位后在捕获阶段吞掉这一次 click，下一次 pointerdown 重新放行。
let swallowClick=false;
// 自动空转只影响观感与棘轮声密度，不影响放线距离；上限压在 1.6 圈/秒内，避免 8 个压线盘孔在 60 帧下频闪/跳格。
const IDLE_TURN_PER_M=TAU*1.0,IDLE_MAX_SPIN=TAU*1.6,RUSH_SPIN_BOOST=1.35,BITE_SPIN_TIME=.78,BITE_SPIN_TURNS=.62;
const fullSpeed=TAU*.85;
function clearControls(){
 finger=reelFinger=trophyFinger=null;heldKeys.clear();
 if(State.S){State.S.command=0;State.S.power=0}
 reelDriving=false;idleDist=null;
 wheel.dataset.input=''
}
// 逆时针放线（手动或鱼拉线）带棘轮咔哒声，转得越快越密；顺时针收线有清晰的摇轮与棘爪声。
function rotateReel(delta){
 rotorAngle=(rotorAngle+delta)%TAU;
 rotor.style.transform='rotate('+rotorAngle+'rad)';
 if(delta<0){
  clickTravel-=delta;
  if(clickTravel>=TAU/14){clickTravel%=TAU/14;audio.play('tick',gearSound())}
 }else{
  reelTravel+=delta;
  if(reelTravel>=TAU/14){reelTravel%=TAU/14;audio.play('reel',gearSound())}
 }
 if(current()==='waiting'||current()==='approach'){
  const gain=delta>0&&has(4)?1.25:1;
  State.S.distance=clamp(State.S.distance-1.8*delta/TAU*gain,3,19);
  spoolHUD();
  const dist=State.S.distance.toFixed(1);
  if(dist!==State.S.shownDistance||$('tip').hidden){
   showCue('distance',dist+' m','距岸 '+dist+' 米');State.S.shownDistance=dist
  }
  State.S.cueUntil=T+.95
 }
}
function trackReel(e){
 const p=reelFinger;
 if(page||!p||e.pointerId!==p.id||wheel.hidden)return;
 const x=e.clientX-p.cx,y=e.clientY-p.cy,r=Math.hypot(x,y);
 if(r<p.radius*.23||r>p.radius*1.85){
  p.angle=null;p.travel=0;return
 }
 const a=Math.atan2(y,x),prev=p.angle;
 p.angle=a;
 if(prev===null)return;
 // Screen y increases downwards. Unwrap across the left rim and reject
 // one-frame jumps through the hub instead of winding half a turn.
 let delta=a-prev;
 if(delta>Math.PI)delta-=TAU;
 if(delta<-Math.PI)delta+=TAU;
 if(Math.abs(delta)>Math.PI*.72){p.travel=0;return}
 if(!delta)return;
 rotateReel(delta);
 // Queue angular travel, not pointer events. Drop the old direction on
 // reversal and cap the buffer so that stopping immediately brakes the reel.
 if(delta*p.travel<0)p.travel=0;
 p.travel=clamp(p.travel+delta/fullSpeed,-.11,.11)
}
function lakeTap(){
 if(page)return;
 switch(current()){
 case 'ready':cast();break;
 case 'waiting':audio.play('cast');releaseLine();break;
 case 'approach':audio.play('cast');releaseLine();break;
 case 'submerged':liftRod();break;
 case 'bite':tapQTE();break;
 case 'fight':if(State.S.stamina===0)beginLift();break;
 case 'escaped':releaseLine();break;
 }
}
// 点水面提竿：等鱼/试探时点水面只是收竿；真口出水花（submerged）时点水面（键盘空格/回车）直接进环形提竿判定（bite），
// QTE 命中后播双手用力提竿动画（hook），动画结束再进遛鱼或上岸。
// 提竿（submerged）与圆环判定（bite）在手指按下的瞬间就判定，不把按住时长算进反应时间；
// 其余阶段仍在抬手时确认是点击还是滑动/取消。
game.addEventListener('pointerdown',e=>{
 swallowClick=false;
 if(e.button!==0)return;
 audio.init();
 const btn=e.target.closest('button');
 const trophy=bookPreview||(!page&&current()==='landed'?State.S:null);
 if(trophy){
  if(btn&&e.pointerType!=='touch')return;
  if(!trophyFinger){
   trophyFinger={id:e.pointerId,start:e.clientX,y:e.clientY,last:e.clientX,view:trophy,fish:trophy.fish,btn};
   // 保留原始点击目标，图鉴轻点退出，拖动后吞掉补发点击。
   e.target.setPointerCapture(e.pointerId)
  }
  return
 }
 if(page||btn)return;
 let x=e.clientX,y=e.clientY;
 if(current()!=='submerged'&&!wheel.hidden&&e.target.closest('#wheel')){
  if(reelFinger)return;
  const box=wheel.getBoundingClientRect();
  reelFinger={id:e.pointerId,cx:box.left+box.width/2,cy:box.top+box.height/2,radius:box.width/2,angle:null,travel:0};
  game.setPointerCapture(e.pointerId);e.preventDefault();trackReel(e);return
 }
 if(finger)return;
 const ph=current(),instant=ph==='submerged'||ph==='bite';
 finger={id:e.pointerId,x,startX:x,startY:y,phase:ph,start:performance.now(),drag:false,aim:State.S.aim,last:0,pointY:y,spent:instant};
 if(ph==='fight')finger.range=W*.225;
 game.setPointerCapture(e.pointerId);e.preventDefault();
 if(instant){swallowClick=true;lakeTap()}
});
function drag(e){
 const hand=trophyFinger;
 if(hand?.id===e.pointerId){
  if(hand.view!==(bookPreview||State.S)||hand.fish!==hand.view.fish||hand.view.phase!=='landed')return;
  if(hand.btn){
   if(Math.hypot(e.clientX-hand.start,e.clientY-hand.y)>12)hand.moved=true;
   return
  }
  if(!hand.moved&&Math.abs(e.clientX-hand.start)<5)return;
  hand.moved=true;
  Landing.move(hand.view,W,H,e.clientX-hand.last);
  hand.last=e.clientX;return
 }
 if(reelFinger?.id===e.pointerId){trackReel(e);return}
 let p=finger;
 if(!p||e.pointerId!==p.id||p.spent||page||current()!==p.phase)return;
 let dx=e.clientX-p.startX,dy=e.clientY-p.startY;
 if(Math.hypot(dx,dy)>7)p.drag=true;
 if(!p.drag)return;
 if(p.phase==='fight'){
  // The reel owns line length. Vertical drift of the steering thumb is ignored.
  if(Math.abs(dx)>4||Math.abs(p.aim-State.S.aim)>.05){
   let value=p.aim+dx/p.range*(gearNow().rod?.control||1);
   if(Math.abs(value)>1){p.startX=e.clientX;p.aim=Math.sign(value)}
   moveRod(value)
  }
 }else if(p.phase==='ready'||p.phase==='waiting'){
  moveRod(p.aim+dx/(W*.29));
 }
}
game.addEventListener('pointermove',drag);
function endPointer(e){
 if(trophyFinger?.id===e.pointerId){
  const hand=trophyFinger;
  if(e.type==='pointerup')drag(e);
  trophyFinger=null;
  // 快速横滑后浏览器可能吞掉下一次 click，触屏在原按钮上抬手就确认一次。
  if(hand.btn&&e.type==='pointerup'&&!hand.moved&&hand.btn.contains(document.elementFromPoint(e.clientX,e.clientY))){
   hand.btn.click()
  }
  if(hand.btn||hand.moved)swallowClick=true;
  return
 }
 if(reelFinger?.id===e.pointerId){
  if(e.type==='pointerup')trackReel(e);
  reelFinger=null;wheel.dataset.input='';
  if(current()==='fight'){pushLine(0);State.S.power=0}
  return
 }
 const p=finger;if(!p||p.id!==e.pointerId)return;
 finger=null;
 // 按下瞬间已判定过的提竿/圆环点击：抬手不再重复触发。
 if(e.type!=='pointerup'||page||p.spent)return;
 if(p.drag||performance.now()-p.start>490)return;
 if(Math.hypot(e.clientX-p.startX,e.clientY-p.startY)>9)return;
 const waiting=phase=>phase==='waiting'||phase==='approach';
 if(p.phase===current()||waiting(p.phase)&&waiting(current())){swallowClick=true;lakeTap()}
}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(ev,endPointer);
// 捕获阶段先于鱼/按钮自己的 onclick 执行，才能真的把这次补发的 click 拦下来。
game.addEventListener('click',e=>{if(swallowClick){swallowClick=false;e.stopPropagation();e.preventDefault()}},true);
game.addEventListener('click',e=>{
 if(e.target===$('overlay')||e.target===$('study'))return closePage();
 let btn=e.target.closest('[data-act]');if(!btn||btn.disabled)return;
 let a=btn.dataset.act;
 if(!page&&['fight','bite','hook','approach','submerged'].includes(current())&&a!=='drag'&&a!=='skipLesson')return;
 if(a!=='drag')clearControls();
 audio.init();audio.play('tap');act(a,btn.dataset.v)
});
const keyset=['Space','Enter','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','KeyA','KeyD'];
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){clearControls();if(page)closePage();else if(!['landed','escaped'].includes(current()))openPage('help');return}
 const trophy=bookPreview||(!page&&current()==='landed'?State.S:null);
 if(trophy&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&['ArrowLeft','ArrowRight'].includes(e.code)){
  e.preventDefault();Landing.move(trophy,W,H,W*(e.code==='ArrowLeft'?-.12:.12));return
 }
 if(page||e.ctrlKey||e.metaKey||e.altKey||!keyset.includes(e.code))return;
 audio.init();e.preventDefault();if(e.repeat)return;
 if(e.code==='Space'||e.code==='Enter'){
  if(current()==='landed'){if(e.code==='Space')keep()}
  else if(current()==='bite')tapQTE();
  else lakeTap();
  return
 }
 if(current()==='bite'){if(e.code==='ArrowUp')tapQTE();return}
 heldKeys.add(e.code)
});
function advanceKeys(dt){
 reelDriving=false;
 const keys=heldKeys,dx=+keys.has('ArrowRight')- +keys.has('ArrowLeft');
 if(!finger&&dx&&['fight','ready','waiting'].includes(current()))moveRod(State.S.aim+dx*dt*2.85*(gearNow().rod?.control||1));
 if(wheel.hidden||current()==='submerged')return;
 let drive=0;
 if(reelFinger){
  drive=clamp(reelFinger.travel/Math.max(.04,dt),-1,1);
  reelFinger.travel-=drive*dt;
  if(Math.abs(reelFinger.travel)<.001)reelFinger.travel=0
 }else{
  drive=.92*(+(keys.has('ArrowDown')||keys.has('KeyD'))- +(keys.has('ArrowUp')||keys.has('KeyA')));
  if(drive)rotateReel(drive*fullSpeed*dt)
 }
 reelDriving=Math.abs(drive)>.04;
 if(drive<-.1&&State.S.feedAge>=.4&&wheel.dataset.input!=='feed'&&(!State.S.finished)){
  State.S.feedAge=0;State.S.feedForce=.55-.45*drive
 }
 if(current()==='fight')pushLine(drive);
 // 力竭后松手靠惯性收线：渔轮仍顺时针转，摇把灯与左手继续跟住。
 const coasting=current()==='fight'&&State.S.stamina===0&&!State.S.finished&&(State.S.coast||0)>.08&&!drive;
 if(reelFinger||drive||coasting)swingCrank();
 const mode=drive<-.04?'feed':drive>.04||coasting?'haul':'';
 if(wheel.dataset.input!==mode)wheel.dataset.input=mode
}
// 玩家不转线轮时：鱼咬钩（上钩瞬间）线轮自动向左（逆时针，放线）空转约四分之三圈；
// 遛鱼时鱼把线往外拉多少米，线轮就按比例向左转多少；真猛冲时额外加快，更接近泄力报警狂响。
// 自动空转与手动操作共用同一套声效：向左是棘轮，向右是摇轮。
function idleReel(dt){
 const phase=current(),s=State.S;
 if(phase!==lastReelPhase){
  lastReelPhase=phase;biteSpinAge=phase==='submerged'?0:1;idleDist=null
 }
 if(page||wheel.hidden){idleDist=null;return}
 if(!dt)return;
 if(phase==='submerged'&&biteSpinAge<BITE_SPIN_TIME){
  biteSpinAge=Math.min(BITE_SPIN_TIME,biteSpinAge+dt);
  const k=biteSpinAge/BITE_SPIN_TIME;
  const rate=TAU*BITE_SPIN_TURNS*(Math.PI/2)*Math.sin(Math.PI*k)/BITE_SPIN_TIME;
  if(rate>0)rotateReel(-rate*dt)
 }
 if(phase!=='fight'||s.finished||s.follow){idleDist=null;return}
 // 力竭后的惯性收线：松手后渔轮按剩余惯性继续顺时针转，转得越久越慢，最后停下。
 if(!s.stamina){
  idleDist=null;
  const coast=clamp(s.coast||0,0,1);
  if(!reelDriving&&coast>.03){rotateReel(fullSpeed*coast*dt);swingCrank()}
  return
 }
 if(reelDriving){idleDist=s.distance;return}
 if(idleDist===null){idleDist=s.distance;return}
 const out=s.distance-idleDist;idleDist=s.distance;
 if(out>0)rotateReel(-Math.min(out*IDLE_TURN_PER_M*(s.rushing?RUSH_SPIN_BOOST:1),IDLE_MAX_SPIN*dt))
}
function swingCrank(){
 State.S.crankUntil=T+.16;
 State.S.crankAngle=rotorAngle
}
window.addEventListener('keyup',e=>heldKeys.delete(e.code));
window.addEventListener('blur',clearControls);

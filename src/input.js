const game=$('game'),wheel=$('wheel'),rotor=$('rotor'),heldKeys=new Set();
// Fingers own their controls until release, even when their paths cross.
let finger=null,reelFinger=null,rotorAngle=0,clickTravel=0,reelTravel=0;
let reelDriving=false,idleDist=null,lastReelPhase='',biteSpinAge=1;
// 点水面后若同一拍里弹出了页面（如鱼篮满 32/32 自动打开鱼篮），触屏随后补发的 click 会落在新页面同位置的鱼/按钮上；
// 置位后在捕获阶段吞掉这一次 click，下一次 pointerdown 重新放行。
let swallowClick=false;
// 自动空转只影响观感与棘轮声密度，不影响放线距离；上限压在 1.6 圈/秒内，避免 8 个压线盘孔在 60 帧下频闪/跳格。
const IDLE_TURN_PER_M=TAU*1.0,IDLE_MAX_SPIN=TAU*1.6,RUSH_SPIN_BOOST=1.35,BITE_SPIN_TIME=.78,BITE_SPIN_TURNS=.62;
const fullSpeed=TAU*.85;
function clearControls(){
 finger=reelFinger=null;heldKeys.clear();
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
 case 'submerged':break;
 case 'bite':tapQTE();break;
 case 'fight':if(State.S.stamina===0)beginLift();break;
 case 'escaped':releaseLine();break;
 }
}
// 上滑拉杆：等鱼/试探/浮漂沉没时，向上滑（键盘回车）就是提竿。
// 四种漂相进入提竿窗口才有鱼；其它时候只是空竿，把竿拉起来再收回来。
const LIFT_PHASES=['waiting','approach','submerged'];
function keyLift(){
 if(LIFT_PHASES.includes(current()))liftRod()
}
game.addEventListener('pointerdown',e=>{
 swallowClick=false;
 if(e.button!==0)return;
 audio.init();
 if(page||current()==='landed'||e.target.closest('button'))return;
 let x=e.clientX,y=e.clientY;
 if(current()!=='submerged'&&!wheel.hidden&&e.target.closest('#wheel')){
  if(reelFinger)return;
  const box=wheel.getBoundingClientRect();
  reelFinger={id:e.pointerId,cx:box.left+box.width/2,cy:box.top+box.height/2,radius:box.width/2,angle:null,travel:0};
  game.setPointerCapture(e.pointerId);e.preventDefault();trackReel(e);return
 }
 if(finger)return;
 finger={id:e.pointerId,x,startX:x,startY:y,phase:current(),start:performance.now(),drag:false,aim:State.S.aim,last:0,pointY:y};
 if(current()==='fight')finger.range=W*.225;
 game.setPointerCapture(e.pointerId);e.preventDefault()
});
function drag(e){
 if(reelFinger?.id===e.pointerId){trackReel(e);return}
 let p=finger;
 if(!p||e.pointerId!==p.id||page||current()!==p.phase)return;
 let dx=e.clientX-p.startX,dy=e.clientY-p.startY;
 if(Math.hypot(dx,dy)>7)p.drag=true;
 if(!p.drag)return;
 // 上滑拉杆：向上滑过约 6.5% 画面高、且以竖向为主，就记作一次拉杆（松手时结算）。
 if(LIFT_PHASES.includes(p.phase)&&p.startY-e.clientY>=Math.max(26,H*.065)&&p.startY-e.clientY>Math.abs(dx)*.8){p.lift=true;return}
 if(p.lift)return;
 if(p.phase==='fight'){
  // The reel owns line length. Vertical drift of the steering thumb is ignored.
  if(Math.abs(dx)>4||Math.abs(p.aim-State.S.aim)>.05){
   let value=p.aim+dx/p.range;
   if(Math.abs(value)>1){p.startX=e.clientX;p.aim=Math.sign(value)}
   moveRod(value)
  }
 }else if(p.phase==='ready'||p.phase==='waiting'){
  moveRod(p.aim+dx/(W*.29));
 }
}
game.addEventListener('pointermove',drag);
function endPointer(e){
 if(reelFinger?.id===e.pointerId){
  if(e.type==='pointerup')trackReel(e);
  reelFinger=null;wheel.dataset.input='';
  if(current()==='fight'){pushLine(0);State.S.power=0}
  return
 }
 const p=finger;if(!p||p.id!==e.pointerId)return;
 // 快滑可能合并中间的移动事件，松手坐标也要参与提竿判定。
 if(e.type==='pointerup'&&LIFT_PHASES.includes(p.phase))drag(e);
 finger=null;
 if(e.type!=='pointerup'||page)return;
 if(p.lift){swallowClick=true;liftRod();return}
 if(p.drag||performance.now()-p.start>490)return;
 if(Math.hypot(e.clientX-p.startX,e.clientY-p.startY)>9)return;
 if(p.phase===current()||p.phase==='waiting'&&current()==='approach'){swallowClick=true;lakeTap()}
}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(ev,endPointer);
// 捕获阶段先于鱼/按钮自己的 onclick 执行，才能真的把这次补发的 click 拦下来。
game.addEventListener('click',e=>{if(swallowClick){swallowClick=false;e.stopPropagation();e.preventDefault()}},true);
game.addEventListener('click',e=>{
 if(e.target===$('overlay')||e.target===$('study'))return closePage();
 let btn=e.target.closest('[data-act]');if(!btn||btn.disabled)return;
 let a=btn.dataset.act;
 if(!page&&['fight','bite','hook','approach','submerged'].includes(current())&&a!=='drag')return;
 if(a!=='drag')clearControls();
 audio.init();audio.play('tap');act(a,btn.dataset.v)
});
const keyset=['Space','Enter','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','KeyA','KeyD'];
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){clearControls();if(page)closePage();else if(!['landed','escaped'].includes(current()))openPage('help');return}
 if(page||e.ctrlKey||e.metaKey||e.altKey||!keyset.includes(e.code))return;
 audio.init();e.preventDefault();if(e.repeat)return;
 if(e.code==='Space'){if(current()==='landed')keep();else if(current()==='bite')tapQTE();else lakeTap();return}
 if(current()==='bite'){
   if(e.code==='ArrowUp'||e.code==='Enter')tapQTE();
   return
 }
 if(e.code==='Enter'&&LIFT_PHASES.includes(current())){keyLift();return}
 heldKeys.add(e.code)
});
function advanceKeys(dt){
 reelDriving=false;
 const keys=heldKeys,dx=+keys.has('ArrowRight')- +keys.has('ArrowLeft');
 if(!finger&&dx&&['fight','ready','waiting'].includes(current()))moveRod(State.S.aim+dx*dt*2.85);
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
 if(reelFinger||drive)swingCrank();
 const mode=drive<-.04?'feed':drive>.04?'haul':'';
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
 if(phase!=='fight'||s.finished||!s.stamina||s.follow){idleDist=null;return}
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

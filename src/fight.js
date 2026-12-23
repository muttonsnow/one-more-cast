// Two timed vertical flicks. A new direction is armed only after leaving
// the previous pass. Swipes are judged against the last displayed position.
const upDown=d=>d<0?'上滑':'下滑';
function beginBite(){
 if(page||current()!=='submerged'||State.S.age>=State.S.limit)return;
 clearControls();
 const starter=!State.P.total,load=fishLoad(State.S.fish);
 const q=State.S.q={
  hits:0,miss:0,dir:Math.random()<.5?-1:1,timer:0,center:.5,
  half:(starter?.175:.145)-.023*load,pass:(starter?.57:.49)-.048*load,point:.5,until:0,feedback:'',
  perfect:0,armed:0,blocked:0
 };
 $('toast').hidden=true;
 newPass(q);
 phase('bite',(starter?4.3:3.45)-.32*load);
 buzz([32,45,48]);audio.play('cast')
}
function newPass(q){
 q.center=.34+.32*Math.random();
 q.timer=0;q.start=q.dir<0?.98:.02;q.point=q.start;
 q.armed=(q.hits?State.S.age:0)+.10;
 q.until=0;q.feedback='';
}
function moveQTE(dt){
 const q=State.S.q;
 q.timer+=dt;
 // Reflect at both ends instead of slowing down near either edge.
 let offset=(q.start+q.dir*q.timer/q.pass+40)%2;
 q.point=1-Math.abs(1-offset);
 qteHUD()
}
function missBite(reason){
 clearControls();audio.play(current()==='bite'?'snap':'eddy');buzz(36);waitFish();
 toast(icon('hook')+reason+'，等下一口',1600)
}
function flick(dir){
 if(page||current()!=='bite')return;
 let q=State.S.q;
 if(State.S.age<q.armed||State.S.age<q.blocked)return;
 const error=Math.abs(q.point-q.center);
 const timing=error<=q.half+.015;
 if(dir!==q.dir||!timing){
  q.miss++;q.blocked=State.S.age+.23;
  if(q.miss>=3){missBite(dir!==q.dir?'方向滑反了':'提竿没抓准');return}
  q.feedback=dir!==q.dir?'滑反了，再'+upDown(q.dir):'没进绿区，再'+upDown(q.dir);
  q.until=State.S.age+.53;audio.play('tap');buzz(22);qteHUD();return
 }
 q.hits++;if(error<.069)q.perfect++;
 if(q.hits===2){strike();return}
 audio.play('tick');buzz(20);q.dir*=-1;q.pass*=.91;
 newPass(q);qteHUD()
}
function qteHUD(){
 const q=State.S.q,win=Math.abs(q.point-q.center)<=q.half,miss=State.S.age<q.until;
 $('qClock').style.setProperty('--left',clamp(1-State.S.age/State.S.limit));
 $('qte').dataset.state=miss?'miss':win?'in':'seek';
 $('qte').dataset.dir=q.dir<0?'up':'down';
 $('cursor').style.top=(100*q.point)+'%';
 $('catchZone').style.height=(200*q.half)+'%';$('catchZone').style.top=(100*q.center)+'%';
 $('qArrow').style.top=100*q.center+'%';
 const txt=miss?q.feedback:'滑块进绿区时'+upDown(q.dir);
 if($('qCaption').textContent!==txt)$('qCaption').textContent=txt;
 $('qSteps').firstElementChild.classList.toggle('hit',q.hits>0);
}

// Quick fish change direction frequently. Heavy fish pull for longer.
// [time between runs, run strength, lateral speed, likelihood of a feint]
const behavior=[
 [3.3,.86,1.10,.08],[3.75,1.07,.89,.19],[3.95,1.16,.87,.12],[3.1,1.04,1.24,.42],
 [3.15,1.12,1.13,.39],[2.9,1.02,1.28,.33],[3.5,1.18,1.04,.33],[3.2,1.19,1.17,.38]
];
// Absolute mass dominates. The within-species curve passes continuously
// through the two journal cutoffs, so one gram never resets the struggle.
function fishLoad(f){
 const [mid,big]=sizeLimits[f.id],sp=species[f.id];
 const bounds=[sp.min,mid,big,sp.max],tier=bodyTier(f);
 const growth=(tier+clamp((f.kg-bounds[tier])/(bounds[tier+1]-bounds[tier])))/3;
 return .76*Math.log1p(f.kg)/Math.log(19)+.24*growth
}
function setFish(f,bonus=0){
 State.S.fish=f;
 const tier=bodyTier(f),profile=behavior[f.id],load=fishLoad(f);
 State.S.tier=tier;State.S.profile=profile;State.S.load=load;State.S.heavy=clamp((load-.30)/.57);
 State.S.effort=(.34+1.88*load)*[.89,1,1.05,.96,1.02,.95,1.09,1.12][f.id];
 State.S.tempo=profile[2]*(.79+.50*load);
 State.S.runGap=profile[0]*(1.4-.62*load);
 State.S.requiredRuns=f.kg<1.5?0:f.kg<7?1:2;
 State.S.runFeed=.18+.26*load;
 State.S.stamina=100-bonus;State.S.rushing=false;State.S.finished=false;State.S.finishTime=0;State.S.home=0;
 State.S.tension=42;State.S.aim=0;State.S.command=0;State.S.power=0;
 State.S.dir=State.S.fx>.60?-1:State.S.fx<.40?1:Math.random()<.5?-1:1;
 State.S.tailTime=0;State.S.facing=State.S.dir;State.S.pitch=0;State.S.surge=0;State.S.bendSide=State.S.dir;State.S.creakAt=0;State.S.lastReading='';
 State.S.turnAt=State.S.age+1.95/State.S.tempo;State.S.lastPull=State.S.age;
 State.S.nextRun=State.S.age+State.S.runGap*(.94+.12*Math.random());
 State.S.swim='pull';State.S.paceAge=0;State.S.runs=0;
 State.S.danger=0;State.S.slack=0;State.S.controlled=0;State.S.noControl=0;State.S.follow=0;State.S.spark=0;State.S.pulse=0;
 State.S.aimCenter=-State.S.dir*.49;State.S.aimGoal=.49;State.S.drift=Math.random()*5;
 State.S.band=.94*(.416-.20*load-.028*tier)-.012*State.S.heavy;
 State.S.dashSolved=false;State.S.heldRuns=0;State.S.given=0;State.S.rodWork=0;
 State.S.braceTime=0;State.S.turnWork=0;State.S.countered=false;State.S.counterFlash=0;
 State.S.notice=bonus>=8?'完美提竿！':'';
 State.S.noticeUntil=State.S.age+.65;
 State.S.maxDistance=Math.max(18,State.S.initial+10)+tier*1.25
}
function strike(){
 if(page||current()!=='bite'||State.S.q.hits<2)return;
 audio.play('strike');buzz(38);
 State.S.initial=State.S.distance=clamp(State.S.distance,5.5,15);
 State.S.fx=clamp(.5+State.S.target*.27,.24,.76);State.S.age=0;setFish(State.S.fish,4*State.S.q.perfect);
 phase('fight')
}
function braced(){return Math.abs(State.S.aim-State.S.aimCenter)<=State.S.band}
function moveRod(x){
 if(current()==='fight'&&(State.S.finished||State.S.stamina<=0))return;
 let old=State.S.aim;State.S.aim=clamp(x,-1,1);
 if(current()!=='fight'||State.S.follow)return;
 let closer=Math.abs(State.S.aimCenter-old)-Math.abs(State.S.aimCenter-State.S.aim);
 if(closer>0&&State.S.tension>=20&&State.S.tension<84&&State.S.swim!=='rush'){
  const used=Math.min(closer,1-State.S.rodWork);
  State.S.rodWork+=used;
  if(used>0)State.S.spark=.6;
 }
}
function chooseSide(flip=true){
 if(flip)State.S.dir*=-1;
 State.S.aimGoal=.36+Math.random()*(.6-State.S.band);
 State.S.rodWork=0;
 State.S.turnAt=State.S.age+(1.35+Math.random()*.94)/State.S.tempo;
}
function pushLine(power){State.S.command=clamp(power,-1,1)}
function loseFish(reason){
 clearControls();audio.play('snap');buzz([65,28,42]);
 releaseLine();toast(icon('broken')+reason,2450)
}
function beginLift(){
 if(current()!=='fight'||State.S.stamina>0||State.S.finished||State.S.follow||State.S.distance>1.6)return;
 clearControls();State.S.finished=true;State.S.finishTime=0;State.S.liftFrom=State.S.distance;
 State.S.tension=14;State.S.power=0;audio.play('cast')
}
function stage(mode){
 State.S.swim=mode;State.S.paceAge=0;State.S.rushing=mode==='rush';
 if(mode==='warn'){
  State.S.dashSolved=false;
  State.S.runWarning=1.02-.42*State.S.load+.13*Math.random();State.S.fake=State.S.runs>0&&Math.random()<State.S.profile[3]*(.5+State.S.load)&&State.S.fakeLast!==State.S.runs;
  if(State.S.fake)State.S.fakeLast=State.S.runs;
  audio.play('bite');buzz([20,35,16])
 }else if(mode==='rush'){
  State.S.runs++;State.S.given=0;State.S.braceTime=0;State.S.dashSolved=false;
  State.S.runLength=.72+.74*State.S.load+.19*Math.random();
  State.S.runForce=State.S.profile[1]*(.70+.51*State.S.load)*(.96+.08*Math.random());
  if(State.S.fx>.72&&State.S.dir>0||State.S.fx<.28&&State.S.dir<0)chooseSide();
  audio.play('splash');buzz(30)
 }else if(mode==='return'){
  State.S.turnWork=0;State.S.countered=false;
  chooseSide();audio.play('eddy');State.S.restTime=1.24-.50*State.S.load+Math.random()*.38;State.S.pulse=.95;
  State.S.nextRun=State.S.age+State.S.runGap*(.94+.22*Math.random());
 }else if(mode==='pull'){
  State.S.turnAt=State.S.age+(.76+Math.random()*.84)/State.S.tempo
 }
}
function advanceFish(dt){
 State.S.paceAge+=dt;
 if(State.S.swim==='pull'){
  if(State.S.age>=State.S.nextRun)stage('warn');
  else if(State.S.age>=State.S.turnAt)chooseSide();
 }else if(State.S.swim==='warn'&&State.S.paceAge>=State.S.runWarning){
  if(State.S.fake){stage('return');State.S.nextRun=State.S.age+1.82;State.S.notice='假动作！收线';State.S.noticeUntil=State.S.age+.7}
  else stage('rush')
 }else if(State.S.swim==='rush'&&State.S.paceAge>=State.S.runLength){
  if(!State.S.dashSolved&&State.S.requiredRuns){
   State.S.stamina=Math.min(100,State.S.stamina+2+5*State.S.load);State.S.distance+=.25+.7*State.S.load;
   State.S.notice=State.S.given>State.S.runFeed?'猛冲时顺箭头稳住竿尖':'猛冲时逆时针放线';State.S.noticeUntil=State.S.age+1.05
  }else if(State.S.dashSolved){
   State.S.heldRuns++;
   State.S.stamina=Math.max(1,8*(State.S.requiredRuns-State.S.heldRuns),State.S.stamina-(6-4*State.S.heavy));
  }
  stage('return')
 }else if(State.S.swim==='return'&&State.S.paceAge>=State.S.restTime)stage('pull');
 const intensity=State.S.tempo,wave=Math.sin(State.S.age*2.86*intensity+State.S.drift);
 const surge=State.S.rushing?State.S.heavy*.16*Math.sin(Math.PI*State.S.paceAge/State.S.runLength):0;
 const goal=-State.S.dir*clamp(State.S.aimGoal+.09*wave+.038*Math.sin(State.S.age*5.1)+surge,.28,1-State.S.band);
 let speed=(State.S.swim==='return'?2.05:1.65)*intensity;
 State.S.aimCenter+=clamp(goal-State.S.aimCenter,-dt*speed,dt*speed);
 let v=(.152+.066*wave)*intensity*(State.S.swim==='warn'?.18:State.S.rushing?2.35:braced()?.73:1.08);
 State.S.fx=clamp(State.S.fx+dt*State.S.dir*v*clamp(Math.abs((State.S.dir>0?.82:.18)-State.S.fx)/.14,0,1),.18,.82);
}
function followFish(dt){
 if(has(1)&&!State.S.chased&&State.S.stamina<57&&State.S.swim==='pull'&&State.S.fish.kg<2.8){
  State.S.chased=true;State.S.follow=2.05;State.S.rested=0;audio.play('bite')
 }
 if(!State.S.follow)return false;
 State.S.follow=Math.max(0,State.S.follow-dt);
 State.S.rested=!finger&&!reelFinger&&Math.abs(State.S.command)<.1?State.S.rested+dt:0;
 State.S.tension=lerp(State.S.tension,44,dt*3);State.S.turnAt+=dt;State.S.nextRun+=dt;
 if(State.S.rested>=.95){
  let options=fishPool().filter(i=>[3,4,5,6].includes(i)&&species[i].max>State.S.fish.kg+1.2);
  if(options.length){
   let prize=makeFish(options[Math.floor(Math.random()*options.length)],State.S.fish.kg+1.2);
   clearControls();setFish(prize);State.S.distance=State.S.initial*.94;audio.play('strike');
   State.S.notice='大鱼抢钩！';State.S.noticeUntil=State.S.age+.9
  }
  State.S.follow=0
 }
 return true
}
function checkLine(dt){
 State.S.tension=clamp(State.S.tension,0,100);
 const high=State.S.tension>=97,low=State.S.tension<9;
 // The rod flexes at peak load. Actively paying out line relieves it immediately.
 const tolerance=State.P.rod?1.50:1.20;
 const relieving=State.S.command<-.25&&State.S.power<-.10;
 State.S.danger=Math.max(0,State.S.danger+dt*(relieving?-3:high?1:-2.4));
 State.S.slack=clamp(State.S.slack+dt*(low?1:-1.4),0,1.5);
 if(State.S.danger>=tolerance){loseFish('断线了 · 张力过高');return false}
 if(State.S.slack>1.06){loseFish('脱钩了 · 鱼线太松');return false}
 if(State.S.distance>=State.S.maxDistance){loseFish('鱼跑了 · 放线太远');return false}
 return true
}
function pullFish(dt){
 const held=braced(),rush=State.S.rushing,relief=State.S.swim==='return';
 const pull=Math.max(0,State.S.power),feed=Math.max(0,-State.S.power);
 const size=State.S.effort,gear=(has(2)?.75:1)*(State.P.rod?.86:1);
 // Maintaining a bend and matching the fish's direction costs it energy.
 // A sustained hard wind, a sudden run and a slack return have distinct risks.
 let force=rush?(50+13*Math.sin(State.S.paceAge*5.4))*State.S.runForce:relief?-24:State.S.swim==='warn'?5:0;
 const leverage=held?1:1.45+.45*State.S.heavy;
 let slope=force+pull*(20*leverage+13*size)*gear-feed*(rush?74:56);
 if(!rush){
  slope+=(29-State.S.tension)*.51+(held?-3:4)+Math.sin(State.S.age*3+State.S.drift)*4;
 }else slope+=held?-6-3*State.S.heavy:8*State.S.heavy;
 // Soften only rising peak loads, leaving ordinary reeling and release unchanged.
 if(slope>0)slope*=1-.30*clamp((State.S.tension-70)/15);
 State.S.tension+=dt*slope;
 let gained=pull*(has(4)?1.25:1)*(State.P.rod?1.13:1)*(held?2.15:.62)/Math.pow(size,.8);
 // A controlled burst spends line and fish energy together. On the turn,
 // recover the paid-out line by winding while the fish swims in.
 const returnSpeed=.78+(State.S.dashSolved?1.25*State.S.load*(1-State.S.heavy*.6):0);
 let drift=rush?(State.S.dashSolved?.58:1.12)*State.S.runForce:relief?-returnSpeed:(held?.14:.42)*(.48+State.S.load);
 if(relief&&State.S.dashSolved)gained+=pull*State.S.load*(held?3.2+1.8*State.S.heavy:1.6-State.S.heavy);
 State.S.distance+=dt*(drift+feed*(rush?1.15:1.85)-gained);
 if(!checkLine(dt))return;
 const sweet=State.S.tension>=23&&State.S.tension<=74;
 if(held){
  if(!State.S.controlled){State.S.pulse=.85;buzz(9)}
  State.S.controlled+=dt;State.S.noControl=0
 }else{State.S.noControl+=dt;State.S.controlled=0}
 if(rush){
  State.S.given+=dt*feed;
  // Let a player brace and give line in either order within the same run.
  if(held&&State.S.tension>=15&&State.S.tension<=82)State.S.braceTime+=dt;
  if(!State.S.dashSolved&&State.S.given>State.S.runFeed&&State.S.braceTime>=.28*State.S.heavy&&State.S.tension>=15&&State.S.tension<=82){
   State.S.dashSolved=true;State.S.pulse=1;buzz(16)
  }
 }
 let work=0;
 if(held&&sweet){
  let drive=rush?feed*.83:pull;
  work=(drive*(relief?20:16.4)+State.S.rodWork*3.6)*clamp(.65+State.S.controlled*.94,.65,1);
  // Once the fish turns, catch its new direction and wind under load.
  if(relief&&State.S.dashSolved&&State.S.heavy>0&&!State.S.countered&&State.S.aim*State.S.dir<0){
   State.S.turnWork+=dt*pull;
   if(State.S.turnWork>=.13&&State.S.controlled>=.16){
    State.S.countered=true;State.S.counterFlash=1;State.S.pulse=1;
    State.S.stamina=Math.max(1,(State.S.requiredRuns-State.S.heldRuns)*8,State.S.stamina-5*State.S.heavy);
    State.S.distance-=.85*State.S.heavy;
    audio.play('tick');buzz([16,26,22])
   }
  }
  if(drive>.12)State.S.lastPull=State.S.age;
  State.S.rodWork=Math.max(0,State.S.rodWork-dt*1.2)
 }else{
  if((State.S.noControl>1.38||State.S.tension<20)&&State.S.age-State.S.lastPull>1.6)State.S.stamina=Math.min(100,State.S.stamina+dt*(1+3.2*State.S.load))
 }
 // Only larger catches require countering a run. A tiny fish can be
 // landed with one steady wind before the first burst.
 const floor=Math.max(0,(State.S.requiredRuns-State.S.heldRuns)*8,rush?3:0);
 if(work>0&&State.S.stamina>floor){
  State.S.stamina=Math.max(floor,State.S.stamina-dt*work*.85/size);
  State.S.spark=.8
 }
 if(State.S.stamina<.01){
  State.S.stamina=0;State.S.pulse=1;
  State.S.tension=clamp(State.S.tension,28,48);State.S.danger=0;State.S.slack=0;
  State.S.rushing=false;audio.play('bite');buzz([26,34,32])
 }
 State.S.distance=Math.max(.85+.026*State.S.stamina,State.S.distance)
}
// One shared reading for the line, the spool and the occasional safety cue.
function waterRead(s){
 if(s.finished||s.follow)return 'idle';
 if(!s.stamina)return 'land';
 if(s.tension>=81)return 'tight';
 if(s.tension<=16)return 'slack';
 if(s.rushing)return s.tension<31?'hold':'run';
 if(s.swim==='warn')return 'charge';
 if(s.tension>=68)return 'hold';
 if(s.swim==='return'||s.tension<=58)return 'wind';
 return 'hold'
}
function waterMotion(dt){
 const active=State.S.stamina>0&&!State.S.follow;
 const charge=active&&State.S.swim==='warn',run=active&&State.S.rushing,back=active&&State.S.swim==='return';
 const blend=1-Math.exp(-10*dt);
 // Keep tail beats continuous on acceleration and shorten the silhouette through a turn.
 State.S.tailTime+=dt*(!active?.32:charge?3.6:run?4.35:back?.85:1.25);
 State.S.facing+=clamp(State.S.dir-State.S.facing,-dt*8,dt*8);
 State.S.pitch=lerp(State.S.pitch,charge?.29:run?-.31:back?.39:0,blend);
 State.S.surge=lerp(State.S.surge,charge?.012:run?-.047:back?.052:0,blend*.68);
 const side=clamp((State.S.fx-.5)*2.4-State.S.aim*.85+.32*State.S.dir,-1,1);
 State.S.bendSide=lerp(State.S.bendSide,Math.abs(side)<.24?Math.sign(State.S.bendSide):Math.sign(side),blend*.68);
 const state=waterRead(State.S);
 if(state==='tight'&&State.S.lastReading!=='tight'&&State.S.age>=State.S.creakAt){
  audio.play('strain');buzz([22,32,46]);State.S.creakAt=State.S.age+1.1
 }
 State.S.lastReading=state
}
function tickFight(dt){
 State.S.counterFlash=Math.max(0,State.S.counterFlash-dt*2.7);
 State.S.spark=Math.max(0,State.S.spark-dt*3.6);State.S.pulse=Math.max(0,State.S.pulse-dt*1.85);
 State.S.power=lerp(State.S.power,State.S.command,1-Math.exp(-17*dt));
 if(Math.abs(State.S.power)<.018)State.S.power=0;
 if(!State.S.stamina)State.S.home=lerp(State.S.home,State.S.finished?1:clamp((5-State.S.distance)/4.4),1-Math.exp(-8*dt));
 if(State.S.finished){
  State.S.finishTime+=dt;let k=clamp(State.S.finishTime/.66);
  State.S.distance=State.S.liftFrom*(1-k)**2;
  if(k>=1){land();return}
 }else if(State.S.stamina===0){
  State.S.tension=lerp(State.S.tension,24,dt*2.5);State.S.fx=lerp(State.S.fx,.5,dt*.92);
  const rate=State.S.power>=0?(7.5-2.6*State.S.load)*(has(4)?1.25:1):1.85;
  State.S.distance=clamp(State.S.distance-dt*State.S.power*rate,.6,State.S.maxDistance);
  if(State.S.distance<=.6&&State.S.command>0)beginLift();
 }else if(!followFish(dt)){
  advanceFish(dt);pullFish(dt);
  if(current()!=='fight')return
 }
 waterMotion(dt);battleHUD()
}

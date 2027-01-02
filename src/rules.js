// rules.js — 下竿到上岸的流程规则：抛竿/等鱼/咬钩/上岸、天气鱼群、活饵巡查。
// createRules(fx) 只读写 State.S / State.E / State.P 与 Math.random；DOM、音效、HUD、菜单、
// 存档刷新与战斗引擎全部经 fx 进出，因此可以在 Node 裸环境里直接单测（test/rules.test.cjs）。
// 一次来鱼只生成一个个体。等鱼、接触和吞钩共用这条鱼，只有离开或错过后才换鱼。
const Feeding=(()=>{
 const waits=[[.10,1,3],[.35,3,6],[.70,6,10],[.90,10,15],[.98,15,25],[1,25,35]];
 const delayScale=[1,.90,.85,.60,.80,.90,1.15,.9,.85],preference=[10,15,18,25];
 const caps=[95,92,85,75];
 const temper={
  eager:  {gap:[.60,1.28],duration:.36,styles:['jitter','nibble','nibble'],bites:['hei','dun','dun','song']},
  wary:   {gap:[1.24,2.50],duration:.57,styles:['nibble','nibble','pause'],bites:['song','dun','song','hei']},
  fierce: {gap:[.60,1.16],duration:.32,styles:['scratch','jitter'],bites:['hei','xie','hei','xie']},
  sly:    {gap:[.82,2.16],duration:.52,styles:['scratch','scratch','pause'],bites:['xie','dun','hei']},
  steady: {gap:[1.16,2.50],duration:.81,styles:['glide','pause'],bites:['hei','song','hei','xie']},
  strange:{gap:[.70,2.45],duration:.69,styles:['reverse','reverse','glide'],bites:['song','xie','song']}
 };
 const sample=a=>a[Math.floor(Math.random()*a.length)];
 function baseWait(){
  const p=Math.random(),[,lo,hi]=waits.find(row=>p<row[0])||waits[5];
  return lerp(lo,hi,Math.random())
 }
 function contacts(p=Math.random()){
  return p<.25?1:p<.60?2:p<.85?3:p<.97?4:5
 }
 // 每个钓点的鱼群独立变化，每 150 秒切换一次，交界处用 24 秒过渡。
 const phases=[
  {wait:1,bonus:0,shoal:0,odd:0},
  {wait:.52,bonus:12,shoal:1,odd:0},
  {wait:1.45,bonus:-12,shoal:-1,odd:0},
  {wait:1.12,bonus:-3,shoal:-.38,odd:1}
 ];
 function cycle(seed,period){
  if(period<=0)return phases[0];
  const roll=seeded(seed+period*1789+723);
  return phases[roll<.49?0:roll<.72?1:roll<.91?2:3]
 }
 function activity(e){
  const time=e.played||0,period=Math.floor(time/150);
  const a=cycle(e.seed,period),b=cycle(e.seed,period+1);
  let t=clamp((time%150-126)/24);
  if(!t||a===b)return a;
  t=t*t*(3-2*t);
  return {wait:lerp(a.wait,b.wait,t),bonus:lerp(a.bonus,b.bonus,t),shoal:lerp(a.shoal,b.shoal,t),odd:lerp(a.odd,b.odd,t)}
 }
 function conditions(e,mood){
  const a=activity(e),night=mood.dark,dawn=mood.twilight;
  const wet=e.rain||0,cloud=clamp((e.cloud||0)/.64);
  const snow=e.snow??(e.season==='冬'),heavy=clamp((wet-.58)/.32),rain=clamp(wet/.45);
  const factor=lerp(1-.10*cloud,snow?1.25:lerp(.8,1.1,heavy),rain);
  const bonus=lerp(5*cloud,snow?-10:lerp(10,-5,heavy),rain);
  return {wait:factor*(1+.30*night-.20*dawn)*a.wait,bonus:bonus+10*(dawn-night)+a.bonus,odd:a.odd}
 }
 function delay(fish,bait,env,nest,starter){
  const size=fish?[.90,1,1.14][bodyTier(fish)]:1;
  const seconds=baseWait()*size*delayScale[bait]*env.wait*(nest?.65:1);
  return clamp(seconds,1,starter?8:30)
 }
 function chance(f,bait,g,env,unusual,refusals,starter,nest){
  const preferred=likesBait(f,bait)?(specials[bait]?.bonus??preference[bait]):0;
  const kit=(g.line?.chance||0)+g.float.chance+g.hook.chance;
  const score=(unusual?25:f.chance)+preferred+kit+env.bonus+(nest?9:0)+(starter?12:0)+(refusals>=2?30:0);
  return clamp(score,5,unusual?60:caps[f.rarity])/100
 }
 function personality(f,fish,unusual){
  if(unusual)return 'strange';
  if(/鲫鱼|罗非鱼/.test(f.name))return 'eager';
  if(/青鱼|鲟鱼|格陵兰鲨/.test(f.name)&&bodyTier(fish)===2)return 'steady';
  if(/鲤鱼|草鱼/.test(f.name))return 'wary';
  if(/黑鱼|狗鱼/.test(f.name))return 'fierce';
  if(/鳜鱼|鲈/.test(f.name))return 'sly';
  if(fish.kg>=12)return 'steady';
  return ['eager','wary','steady','sly','sly','fierce','fierce','steady',  // 0–7 原有八类
  'eager','steady','fierce','sly'][f.style??fish.id]||'wary'             // 8 跃水洗鳃 / 9 打桩钻底 / 10 直线暴冲 / 11 横走吸附
 }
 // 时刻以接触开始计。前 n-1 次都回到水面，最后一次才可能沉漂。
 function visit(person,swallow,remaining){
  const p=temper[person],count=contacts(),pace=.87+Math.random()*.26;
  const beats=[];
  let start=0;
  for(let i=0;i<count;i++){
   const duration=p.duration*pace*(.92+Math.random()*.16);
   beats.push({start,duration,style:sample(p.styles),amplitude:.82+Math.random()*.33});
   start+=clamp(Math.max(duration+.09,lerp(...p.gap,Math.random())*pace),.6,2.5)
  }
  // 给最后一次提竿信号留足时间。临近保底时只省略尚未发生的试探。
  const strike=clamp(p.duration*.73*pace,.24,.62);
  const finish=beats.at(-1).start+(swallow?strike:beats.at(-1).duration);
  if(remaining<finish+1.2)swallow=true;
  while(beats.length>1&&beats.at(-1).start+strike>remaining-.14)beats.pop();
  const last=beats.at(-1);
  if(swallow){last.style='strike';last.duration=strike}
  return {person,beats,swallow,kind:sample(p.bites),duration:last.start+last.duration,side:Math.random()<.5?-1:1}
 }
 return {baseWait,contacts,activity,conditions,delay,chance,personality,visit};
})();
// 根据游戏内经过的时间取样。阵风、阵雨和远雷不消耗抽鱼用的随机数。
// 三个数分别是云量、降水、基础风力。手动覆盖只在本次游戏中有效。
const Weather=(()=>{
 const modes={clear:[0,0,0],cloud:[.67,0,.10],drizzle:[.74,.45,.18],storm:[1,1,.68],wind:[.29,0,.78]};
 const options=[['auto','自动'],['clear','晴天'],['cloud','阴天'],['drizzle','小雨'],['storm','暴雨'],['wind','大风']];
 const angles={left:Math.PI,right:0,head:-Math.PI/2,tail:Math.PI/2};
 const settings={mode:'auto',direction:'auto',flash:false};
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 function pick(e,i){
  if(i===0)return 'clear';
  const n=seeded(e.seed+307*i+503*(1+e.region));
  const humid=[2,4,6,7].includes(e.region),sea=e.region>=6;
  const storm=(humid?.13:.055)+(e.season==='夏'?.055:0);
  const wet=storm+(humid?.27:e.season==='春'?.24:.17);
  if(n<storm)return 'storm';
  if(n<wet)return 'drizzle';
  if(n<wet+(sea?.24:.14))return 'wind';
  return n<wet+(sea?.44:.40)||i===1?'cloud':'clear'
 }
 function step(e,dt){
  const t=e.played||0,i=Math.floor(t/260),q=(t%260-210)/50;
  const forced=settings.mode!=='auto',a=modes[forced?settings.mode:pick(e,i)],b=forced?a:modes[pick(e,i+1)];
  const rising=b[1]>a[1];
  e.cloud=lerp(a[0],b[0],smooth(rising?q*1.35:q));
  e.rain=lerp(a[1],b[1],smooth(rising?(q-.26)/.74:q*1.43));
  e.snow=!forced&&(e.region===11||e.season==='冬'&&[-1,0,1,9].includes(e.region));
  e.storm=e.snow?0:smooth((e.rain-.58)/.4);
  const base=lerp(a[2],b[2],smooth(q)),cycle=Math.floor(t/12);
  const age=t%12-1-3*seeded(e.seed+cycle+756),length=2+3*seeded(e.seed+cycle+67);
  const g=smooth(age/.85)*smooth((length-age)/1.3);
  const ph=seeded(e.seed+519)*TAU;
  const dir=angles[settings.direction]??((seeded(e.seed+91)<.5?0:Math.PI)+.81*Math.sin(.052*t+ph)+.28*Math.sin(.13*t));
  e.gust=base*g;e.wind=clamp(base*(.93+.07*Math.sin(t*1.2)+.42*g));
  e.windX=e.wind*Math.cos(dir);e.windZ=e.wind*Math.sin(dir);
  e.travel=(e.travel||0)+e.windX*dt;
  e.fetchZ=(e.fetchZ||0)+e.windZ*dt;
  e.weather=e.rain>.19?e.snow?'小雪':e.rain>.74?'暴雨':'小雨':base>.39?'大风':e.cloud>.28?'阴天':'晴';
  const epoch=Math.floor(t/37),after=t%37-5-20*seeded(e.seed+epoch*213);
  e.flash=settings.flash&&e.storm>.7&&after>=0&&after<1?Math.sin(Math.PI*after)**2*.15:0;
  e.thunder=e.storm>.7&&after>=2&&after<2+dt;
 }
 function drift(s,e,dt){
  if(s.phase!=='waiting'&&s.phase!=='approach'&&s.phase!=='submerged')return;
  const k=s.sail??1;
  s.windDrift=lerp(s.windDrift||0,e.windX*.048*k,1-Math.exp(-dt*.65));
  s.windBob=e.wind*k*Math.sin(e.played*3.7)*1.15
 }
 return {settings,options,step,drift}
})();
function createRules(fx){
const has=State.has,current=State.current;
const fishLoad=f=>fx.fight().fishLoad(f);
let didCast=false;
// 竹竿只在 biteAt 时出真口，错过后重新采样等待时长。
const BAMBOO_WINDOW=2.4;
// 手竿提竿最低反应时间（秒）：无论漂相、漂座与鱼重，读口窗口都不短于它。
const BITE_WINDOW_MIN=.7;
function bambooRate(rod){ return 1/rod.bite.every }
function sampleBiteAt(rod){const rate=rod.bite!=null?bambooRate(rod):0;return rate>0?-Math.log(Math.max(Math.random(),1e-12))/rate:0}
// 白天/黑夜影响鱼口：夜晚等口更久、口更轻，但大鱼/稀有鱼更敢靠岸；清晨黄昏（twilight）鱼口最好。
function nightMood(){
 const n=DayNight.night(),twilight=Math.sin(Math.PI*n);
 return {night:n,twilight,dark:n*(1-twilight)}
}
function biteDelay(fish=null){
 return Feeding.delay(fish,State.S.castingBait,Feeding.conditions(State.E,nightMood()),has(0),State.P.total<3)
}

// 原地清空 State.S 再重填，保持对象身份，战斗引擎在 createFight 时取的引用长期有效。
function resetState(aim=0){
 fx.clearControls();
 for(const k of Object.keys(State.S))delete State.S[k];
 Object.assign(State.S,{phase:'ready',age:0,aim,target:aim,fx:.5,dir:1,fish:null,distance:9,initial:9,tension:0,tries:0,limit:0,sinceBite:0,refusals:0,visit:null,biteWait:0,biteAt:0,castingBait:0,feedAge:1,feedForce:0,follow:0,chased:false,hookFish:false});
}
// 保留旧入口的参数位置，水域只由 region 决定。
function enter(_kind,seed=randomSeed(),region=-1){
 if(!waters[region])region=-1;
 let season=cnSeason();
 State.E={seed,season,kind:0,region,site:waters[region]?.site||'旧日湖',cloud:0,rain:0,weather:'晴',played:0,nextCheck:15,waitCredit:0,caught:0,perks:[],depth:(1.6+seeded(seed+55)*4.7).toFixed(1)};
 resetState();weather(0);fx.refreshBack();fx.sync();
}
function phase(p,limit=0){
 if(p==='submerged'||p==='hook'||p==='fight'||p==='landed'||p==='escaped')fx.clearControls();State.S.phase=p;State.S.age=0;State.S.limit=limit;fx.sync();
}
function weather(dt=0){
 const e=State.E,last=e.weather;
 Weather.step(e,dt);Weather.drift(State.S,e,dt);
 const shoal=Feeding.activity(e);
 e.shoal=shoal.shoal;e.odd=shoal.odd;
 if(e.weather!==last)fx.showClimate()
}
function fishPool(){
 if(waters[State.E.region])return waters[State.E.region].ids.slice();
 return homeIds.filter(i=>species[i].seasons.includes(State.E.season))
}
// 本次会话的指定鱼可跨水域，保留原鱼池用于图鉴和鱼饵提示。0 也是有效鱼种。
function targetId(){
 const id=State.targetFish;
 return Number.isInteger(id)&&species[id]?id:null
}
// 钩门决定能不能吞钩，钩条强度仅在遛鱼时参与判定。竹竿没有可换钩。
function hookFloor(){return rodNow().reel?gearNow().hook.minKg||0:0}
// 其他竿的推荐重量只影响手感。飞鱼竿按显示精度限制在 0.99 kg。
function catchLimit(){
 const rod=gearNow().rod;
 return rod?.smallOnly?rod.max:Infinity
}
// 原体重分布及其逆函数。只从能吞钩的部分抽样，避免把轻鱼直接抬到门槛重量。
function weightRoll(f,bait,minimum,limit=catchLimit()){
 const curve=has(7)?1.5:3,boost=specials[bait]?.large||0;
 const care=targetId()===null?Math.min(15,State.P.smallReleased||0)*.02:0;
 const steps=[];
 if(care){
  const half=.5**(1/curve);
  steps.push([half-(1-half)*care,half])
 }
 if(boost&&f.min<SIZE_CUTS[1]&&f.max>SIZE_CUTS[1]){
  const cut=((SIZE_CUTS[1]-f.min)/(f.max-f.min))**(1/curve);
  steps.push([Math.max(0,1-(1-cut)*(1+boost)),cut])
 }
 const warp=(r,a,b)=>r<a?r*b/a:b+(r-a)*(1-b)/(1-a);
 // 游戏中的体重按 0.01 kg 四舍五入，保留上限恰好等于起钓重量的鱼。
 const required=trophyBaits[f.name];
 // 同时裁掉钩门以下及缺少专饵的巨物区间，保留剩余重量分布。
 const baitCap=targetId()===null&&required&&bait!==required?
  (Math.ceil((Math.round(f.max*100)-Math.round(f.min*100))*.75)+Math.round(f.min*100)-1)/100:f.max;
 const cap=Math.min(limit,baitCap);
 let high=cap>=f.max?1:Math.max(0,(cap+.004999-f.min)/(f.max-f.min))**(1/curve);
 let low=minimum<=f.min?0:minimum>f.max?1:((minimum-.004999-f.min)/(f.max-f.min))**(1/curve);
 for(let i=steps.length-1;i>=0;i--){
  low=warp(low,steps[i][1],steps[i][0]);high=warp(high,steps[i][1],steps[i][0])
 }
 return {cap,chance:Math.max(0,high-low),draw(){
  let r=low+(high-low)*Math.random();
  for(const [a,b] of steps)r=warp(r,a,b);
  return f.min+(f.max-f.min)*r**curve
 }}
}
function chooseFish(b,minimum=hookFloor()){
 const target=targetId(),limit=catchLimit();
 if(minimum>limit)return null;
 if(target!==null)return species[target].max>=minimum&&species[target].min<=limit?target:null;
 const {dark,twilight}=nightMood();
 const odd=rodNow().reel?Feeding.activity(State.E).odd:0;
 let ids=fishPool(),weights=ids.map(id=>{
 let f=species[id],scale=[1,.59,.108,.013][f.rarity];
 // 巨物（giantScale）单独按稀有档计权：传说权重 0.013 下 8 种巨物每种只有 0.1%–0.4% 的来鱼占比，几乎见不到。
 if(f.giantScale)scale=Math.max(scale,.108);
 if(f.min>limit)return 0;
 if(minimum||f.max>limit||trophyBaits[f.name])scale*=weightRoll(f,b,minimum,limit).chance;
 if(trophyBaits[f.name]===b)scale*=2;
 // 夜晚：常见鱼口变少、少见/稀有/传说鱼权重上升；清晨黄昏整体略好口。
 const mood=(f.rarity>0?1+.38*dark:1-.22*dark)*(1+.14*twilight);
 const active=waters[State.E.region]?activityWeight(f,State.E,DayNight.hour()):1;
 return active*scale*(f.rarity>=2?1+2*odd:f.rarity===0?1-.45*odd:1)*(likesBait(f,b)?2.1:1)*(f.rarity>=2?1+(specials[b]?.rare||0):1)*(has(3)&&(waters[State.E.region]?f.rarity>=2:id===7)?6:1)*(State.E.depth>4&&f.rarity>0?1.15:1)*mood
 });
 const sum=weights.reduce((a,v)=>a+v,0);
 if(!sum)return null;
 let n=Math.random()*sum,last=null;
 for(let i=0;i<ids.length;i++){
  if(weights[i]>0)last=ids[i];
  if((n-=weights[i])<0)return ids[i]
 }
 return last;
}
function makeFish(id,min=0,bait=0,minimum=hookFloor()){
 const f=species[id];
 if(!f||f.max<minimum)return null;
 const roll=weightRoll(f,bait,minimum);
 if(roll.cap<Math.max(f.min,min,minimum))return null;
 let v=roll.draw();
 // 按图鉴同种鱼的分档加权。保留钩门下限，近纪录档不额外放大。
 const storm=State.E.storm||0;
 if(storm>0){
  for(let i=0;i<10;i++){
   const grade=FishTrade.gradeOf({id,kg:+v.toFixed(2)});
   const bonus=grade===2?.30:grade===3?.20:0;
   if(Math.random()*(1+.30*storm)<=1+bonus*storm)break;
   v=roll.draw()
  }
 }
 v=+Math.min(f.max,Math.max(min,v)).toFixed(2);
 const caught={id,kg:v,premium:!!has(6)};
 caught.cm=rollFishCm(caught);
 caught.price=FishTrade.quote(caught);return caught
}
function cast(){
 if(fx.inPage()||current()!=='ready')return;
 const s=State.S,lesson=s.lesson;
 if(!lesson?.practice&&State.P.basket.length>=NET_CAPACITY){
  fx.openPage('basket');fx.toast(icon('basket')+State.P.basket.length+' / '+NET_CAPACITY+' '+icon('warn'));return
 }
 if(lesson){
  // 借用基础手竿，不动玩家的装备、存饵、控制台目标和等鱼保底。
  s.loanGear=lesson.gear;
  s.castingBait=0;s.target=s.aim;s.fx=.5+s.aim*.28;s.initial=s.distance=7;
  if(s.stow)s.stow.start=s.age;
  didCast=true;fx.hideToast();fx.audio('pickup');phase('casting',Motion.castTime);return
 }
 const minimum=hookFloor(),target=targetId(),limit=catchLimit();
 if(minimum>limit){fx.toast(icon('hook')+' 飞鱼竿只能钓小鱼，换小钩',2200);return}
 if(target!==null&&species[target].min>limit){fx.toast('指定鱼太重，换一根竿',2200);return}
 if(minimum&&!(target===null?fishPool():[target]).some(id=>species[id].max>=minimum)){
  fx.toast(icon('hook')+(target===null?'这里的鱼吞不下':'指定鱼吞不下')+'，换小钩',2200);return
 }
 if(State.P.bait&&State.P.stock[State.P.bait]<=0)State.P.bait=0;
 if(target===null&&!fishPool().some(id=>weightRoll(species[id],State.P.bait,minimum,limit).chance>0)){
  fx.toast(Number.isFinite(limit)?'这里没有合适的小鱼，换一根竿':'换小钩或挂鲜切饵');return
 }
 fx.hideToast();didCast=true;State.S.castingBait=State.P.bait;if(State.P.bait)State.P.stock[State.P.bait]--;if(State.P.bait)State.save();
 const rod=rodNow();
 const kit=gearNow(),e=State.E;
 const sail=rod.reel?clamp((kit.line?.mm||.20)/.20,.8,1.3)*(kit.float===parts.floatC?.62:kit.float===parts.floatB?.78:kit.float===parts.floatA?1.14:1):1;
 State.S.sail=sail;State.S.windDrift=(e.windX||0)*.022*sail;State.S.windY=-(e.windZ||0)*.018;
 State.S.target=State.S.aim;State.S.fx=.5+State.S.target*.28;State.S.distance=7+Number(e.depth)*.54+(e.windZ||0)*1.25;State.S.initial=State.S.distance;State.S.tries=0;
 State.S.sinceBite=rod.reel&&targetId()===null?(State.E.waitCredit||0):0;
 State.S.refusals=0;State.E.waitCredit=0;
 // 竹竿每一竿独立采样愿者上钩的等待时长（指数分布逆变换）；手竿不消耗随机数。
 State.S.biteWait=0;State.S.biteAt=targetId()===null?sampleBiteAt(rod):0;
 if(State.S.stow)State.S.stow.start=State.S.age;
 State.save();fx.audio('pickup');phase('casting',Motion.castTime)
}
function waitFish(){
 const s=State.S,rod=rodNow(),cur=current(),missed=cur==='submerged'||cur==='bite';
 s.landing=cur==='casting';
 s.resurface=Motion.floatDip(s);
 s.returnX=missed&&s.visit?(s.liftPoint||Motion.lineContact(s,fx.now())).x-(.46+s.target*.28+(s.windDrift||0)):0;
 s.fish=null;s.visit=null;s.willBite=false;s.hookFish=false;s.liftPoint=null;
 if(s.lesson){
  phase('waiting',1.6)
 }else if(targetId()!==null){
  phase('waiting',.35)
 }else if(rod.bite!=null){
  if(missed||!(s.biteAt>0)){s.biteWait=0;s.biteAt=sampleBiteAt(rod)}
  phase('waiting',Math.max(.12,s.biteAt-s.biteWait))
 }else{
  if(missed){s.sinceBite=0;s.refusals=0}
  // 第一拨允许小鱼试饵，之后只抽能吞钩的鱼，保底也不能让小鱼强行上钩。
  const floor=hookFloor(),minimum=floor&&!s.tries&&s.sinceBite<25&&Math.random()<.5?0:floor;
  const id=chooseFish(s.castingBait,minimum);
  if(id===null){releaseLine('换小钩再试');return}
  s.encounterFish=makeFish(id,0,s.castingBait,minimum);
  const fromCast=s.landing?Motion.castTime:0;
  const lead=Math.max(.32,biteDelay(s.encounterFish)-fromCast);
  // 首次接触不迟于 30 秒，若游走后已经接近 45 秒，优先留出吞钩动作。
  phase('waiting',Math.min(lead,30-fromCast-.12,Math.max(.12,44.05-s.sinceBite)))
 }
}
function approach(){
 const s=State.S,rod=rodNow(),b=s.castingBait;
 if(s.lesson){
  // 沿用 Motion.dipBeats 的两次试探，最后固定黑漂，便于分辨真口。
  const fish=s.fish={id:0,kg:.45,premium:false};
  fish.cm=rollFishCm(fish);fish.price=FishTrade.quote(fish);
  s.willBite=true;s.biteKind='hei';phase('approach',3.2);return
 }
 s.targeted=targetId()!==null;
 if(s.targeted||rod.bite!=null){
  if(!s.targeted&&s.biteWait<s.biteAt){waitFish();return}
  s.fish=makeFish(chooseFish(b),0,b);
  if(!s.fish){releaseLine('指定鱼吞不下，换小钩');return}
  s.tries++;s.willBite=true;
  s.biteKind=pickKind(biteKinds);
  phase('approach',1.87+Math.random()*.34-.35*fishLoad(s.fish));
  return
 }
 const fish=s.encounterFish||makeFish(chooseFish(b),0,b);
 if(!fish){releaseLine('换小钩再试');return}
 const f=species[fish.id];
 s.encounterFish=null;s.fish=fish;s.tries++;
 const env=Feeding.conditions(State.E,nightMood());
 // 现有图鉴没有单列异种。异常期内，部分稀有及以上个体会出现逆向漂相。
 const odd=f.rarity>=2&&Math.random()<env.odd*.55;
 const odds=Feeding.chance(f,b,gearNow(),env,odd,s.refusals,State.P.total<3,has(0));
 const swallow=(!State.P.total&&s.tries===1)||Math.random()<odds;
 const person=Feeding.personality(f,fish,odd);
 const fits=fish.kg>=hookFloor();
 const v=s.visit=Feeding.visit(person,fits&&swallow,fits?45-s.sinceBite:Infinity);
 s.willBite=v.swallow;s.biteKind=v.kind;
 phase('approach',v.duration)
}
function takeFloat(){
 if(State.S.fish.kg<hookFloor()){waitFish();return}
 State.S.willBite=true;
 // 漂座配件决定读口窗口：细尾漂 +0.35 秒，粗尾夜光漂 −0.18 秒。
 // 不同漂相窗口不同：顿口短（要快），黑漂最长，送漂/走漂居中。
 // 最低反应时间兜底：任何漂相、漂座与鱼重下读口窗口都不短于 BITE_WINDOW_MIN（0.7 秒）。
 // 竹竿没有浮漂，咬钩时统一给固定提竿窗口（BAMBOO_WINDOW），不吃漂相倍率与漂座配件。
 const kind=biteKinds[State.S.biteKind]||biteKinds.hei;
 const float=gearNow().float,load=fishLoad(State.S.fish);
 const base=Math.max(.4,(State.P.total>=3?1.07-.36*load:1.4)+float.window+(float.nightBonus||0)*DayNight.night());
 const windowTime=(rodNow().bite!=null?BAMBOO_WINDOW:Math.max(BITE_WINDOW_MIN,base*kind.window))+(has(5)?1.2:0);
 State.S.sinceBite=0;State.S.refusals=0;
 phase('submerged',State.S.lesson?4:windowTime);
 fx.hideToast();fx.audio('gulp');fx.buzz(24);
}
// 真口伴随水花（submerged）时才能提竿，等鱼或试探阶段点水面只收竿。
// 点中后不再先播浮漂上浮段，直接进环形提竿判定（bite）；QTE 命中后才播双手用力提竿动画（hook）。
function liftRod(){
 if(fx.inPage()||current()!=='submerged')return;
 State.S.liftPoint=Motion.lineContact(State.S,fx.now());
 State.S.hookFish=true;
 fx.hideToast();
 fx.fight().beginBite();
}
function releaseLine(msg){
 const lesson=State.S.lesson,previous=current();
 if(!lesson&&rodNow().reel&&targetId()===null&&['waiting','approach'].includes(current())){
  State.E.waitCredit=Math.min(23,State.S.sinceBite*.55)
 }
 const stow=['waiting','approach','submerged','bite','hook'].includes(current())?
  {target:State.S.target,drift:State.S.windDrift||0,depth:Motion.waterRow(State.S)}:null;
 resetState(State.S.aim);State.S.stow=stow;
 if(lesson&&!lesson.exit)State.S.lesson={practice:lesson.practice,gear:lesson.gear,retry:previous};
 if(!lesson&&State.P.bait&&!State.P.stock[State.P.bait])State.P.bait=0;
 State.save();fx.sync();if(msg)fx.toast(msg)
}
// 随机脱手只抽一次：抽中的鱼照常提到手里、显示完整渔获面板，在手里待满 HAND_SLIP_HOLD 秒才挣脱
// （最后 1.5 秒高亮入网按钮并甩水声）；这期间点「放入渔网」仍可保住，没点才会变成 escaped。
// 没抽中的鱼提满 60 秒才会挣脱。
// 手持鱼获是唯一的待结算副本。保留前台经过的时间，重载不重抽逃跑。
function saveHand(){
 const s=State.S;
 if(current()!=='landed'||!s.fish||s.slip)return;
 State.P.inHand={fish:s.fish,age:s.age,escapeAt:s.escapeAt,targeted:!!s.targeted,netIndex:s.netIndex};
 if(s.lesson)State.P.inHand.lesson=s.lesson.practice?'practice':'first';
 State.save()
}
function resumeHand(){
 const h=State.P.inHand;
 if(!h)return;
 if(!species[h.fish?.id]||!(h.fish.kg>0)||!Number.isFinite(h.escapeAt)){
  delete State.P.inHand;State.save();return
 }
 Object.assign(State.S,{fish:h.fish,targeted:h.targeted,netIndex:h.netIndex});
 if(h.lesson&&State.E.region===-1&&h.netIndex==null)State.S.lesson={practice:h.lesson==='practice'||State.P.lakeLesson==='done'};
 presentFish(h)
}
function inspectCatch(i){
 if(current()!=='ready'||!State.P.basket[i]||State.P.basket[i].trial)return;
 resetState();
 State.S.fish=State.P.basket.splice(i,1)[0];
 State.S.netIndex=i;
 presentFish()
}
function presentFish(saved){
 const f=State.S.fish;
 const flee=saved?saved.escapeAt<60:!State.S.lesson&&!State.S.targeted&&Math.random()<.001;
 State.S.distance=0;
 State.S.slip=false;
 State.S.escapeAt=saved?saved.escapeAt:flee?handSlipAt(f.kg):60;
 State.S.struggleAt=State.S.lesson?Infinity:State.S.escapeAt-1.5;
 State.S.struggled=false;
 phase('landed');
 if(saved)State.S.age=Math.min(saved.age||0,State.S.escapeAt);
 else{fx.audio('land');fx.buzz(f.kg>=20?[30,80,42,160,48]:[34,48,60])}
 saveHand();
 const high=State.P.records[f.id],low=State.P.lightestKg[f.id];
 let record='';
 if(high!=null){
  if(f.kg>high)record='max';
  else if(low!=null&&f.kg<low)record='min'
 }
 fx.showLanded(f,record,flee);
}
function land(){
 if(current()!=='fight'||State.S.stamina!==0||!State.S.finished||State.S.finishTime<.66)return;
 presentFish();
}
// 姜太公之杆和飞鱼竿走同一套提竿动画和上岸结算。
function landDirect(){
 if((current()!=='bite'&&current()!=='hook')||!State.S.fish)return;
 State.S.q=null;
 presentFish();
}
// 大型稀有/传说鱼入网时，按顺序送一件高级专用件（浮漂→钩→线杯→摩擦片）；集齐后不再掉。
function rareDrop(f){
 if(bodyTier(f)!==2||species[f.id].rarity<2)return null;
 State.P.parts=State.P.parts||[];
 State.P.gear=State.P.gear||{};
 for(const s of partSlots){
  const id=s.key+'C';
  if(ownsPart(id))continue;
  State.P.parts.push(id);return parts[id]
 }
 return null
}
// 体重和长度的纪录可能来自不同鱼获，脱手逃跑时两者都不写入。
function recordCatch(f){
 const p=State.P;
 p.records[f.id]=Math.max(p.records[f.id]||0,f.kg);
 p.lightestKg[f.id]=Math.min(p.lightestKg[f.id]??f.kg,f.kg);
 p.bestCm[f.id]=Math.max(p.bestCm[f.id]||0,fishCm(f));
 p.total++
}
// 只有首条教学鱼能进入正常结算。结束标记与鱼获在 releaseLine 一起存盘。
function finishLesson(){
 const lesson=State.S.lesson;
 if(!lesson)return false;
 lesson.exit=true;State.P.lakeLesson='done';
 if(!lesson.practice)return false;
 releaseLine();fx.audio('splash');fx.toast('练习结束 · 已放生');return true
}
function releaseFish(){
 const s=State.S,p=State.P,f=s.fish;
 if(current()!=='landed'||s.slip||!f)return;
 delete p.inHand;
 const taught=!!s.lesson;
 if(finishLesson())return;
 if(s.netIndex!=null){releaseLine();fx.audio('splash');fx.toast('已放生');return}
 const small=!s.targeted&&!f.trial&&FishTrade.gradeOf(f)===0;
 if(small)p.smallReleased=Math.min(15,(p.smallReleased||0)+1);
 if(s.targeted&&State.targetFish===f.id)State.targetFish=null;
 recordCatch(f);releaseLine();fx.audio('splash');
 fx.toast(icon('waves')+(taught?'教程完成 · 已放生':small?'放生 · 大鱼机会 +'+p.smallReleased*2+'%':'已放生'),1500)
}
function keep(){
 if(current()!=='landed'||State.S.slip)return;
 delete State.P.inHand;
 const taught=!!State.S.lesson;
 if(finishLesson())return;
 const f=State.S.fish;
 if(State.S.netIndex!=null){
  State.P.basket.splice(State.S.netIndex,0,f);releaseLine();fx.openPage('basket');return
 }
 recordCatch(f);State.P.basket.unshift(f);State.E.caught++;
 if(State.S.targeted&&State.targetFish===f.id)State.targetFish=null;
 const got=rareDrop(f);
 releaseLine();
 const offer=State.E.caught%3===0&&State.E.perks.length<traits.length;
 if(offer)fx.offerTraits();
 else if(taught)fx.toast(icon('basket')+' 教程完成 · 点渔网可卖鱼',2600);
 if(got)fx.toast(icon('gear')+' 新配件 '+got.name,1900);
}
function encounter(){
 if(State.S.swept||State.S.castingBait!==3||['ready','landed','escaped'].includes(current())||Math.random()>=.105)return;
 const cost=Math.min(State.P.coins,55);
 // 巡查只处理当前手竿，不能误伤竹竿玩家收在背包里的装备。
 State.P.coins-=cost;
 const confiscated=[];
 if(rodNow().reel){
  const fit=State.P.rigs[State.P.handKey].fit;
  for(const slot of ['hook','spool']){
   if(fit[slot])delete fit[slot];
   else if(State.P.gear[slot]){State.P.gear[slot]='';confiscated.push(icon(slotMeta(slot).icon))}
  }
 }
 State.P.drag=dragIndex();
 State.P.stock[3]=0;
 State.P.bait=0;State.save();enter(0,undefined,State.E.region);fx.audio('snap');
 fx.openPage('notice',icon('shield')+' 巡查　'+cash('−'+cost)+'<br>'+confiscated.join('')+icon('worm')+' 已没收')
}
function tick(dt){
 if(fx.inPage())return;
 State.S.age+=dt;State.S.feedAge+=dt;
 // 竹竿：安静等鱼期间累计下竿后的等待时间；等到了咬钩时刻就触发这一次真口（错过后的新一轮已重置 biteWait）。
 if(rodNow().bite!=null&&['casting','waiting'].includes(current())){
  State.S.biteWait=(State.S.biteWait||0)+dt;
  if(current()==='waiting'&&State.S.biteAt>0&&State.S.biteWait>=State.S.biteAt)State.S.limit=Math.min(State.S.limit,State.S.age+.05);
 }
 if(rodNow().reel&&targetId()===null&&['casting','waiting','approach'].includes(current()))State.S.sinceBite+=dt;
 State.S.crankGrip=clamp((State.S.crankGrip||0)+dt*(fx.now()<State.S.crankUntil?8:-5));
 if(current()==='casting'&&State.S.age>=Motion.castSound&&State.S.age-dt<Motion.castSound)fx.audio('cast');
 if(current()==='landed'){
  if(State.S.lesson)return;
  if(!State.S.struggled&&State.S.age>=State.S.struggleAt){
   State.S.struggled=true;fx.audio('flop');fx.buzz([18,24,20])
  }
  if(State.S.age>=State.S.escapeAt){
   delete State.P.inHand;State.save();State.S.slip=true;phase('escaped');fx.audio('splash');fx.showEscape()
  }
  return
 }
 if(current()==='escaped')return;
 State.E.played+=dt;weather(dt);
 if(State.E.played>=State.E.nextCheck){State.E.nextCheck+=15;encounter();if(fx.inPage())return}
 if(current()==='fight'){fx.fight().tickFight(dt);return}
 if(current()==='approach'&&State.S.visit){
  for(const beat of State.S.visit.beats){
   const at=beat.start+beat.duration*.45;
   if(beat.style!=='strike'&&State.S.age-dt<at&&State.S.age>=at)fx.audio('dip')
  }
  if(State.S.sinceBite>=45){takeFloat();return}
 }else if(current()==='approach'&&State.S.willBite){
  for(const at of Motion.dipBeats)if(State.S.age-dt<at*State.S.limit&&State.S.age>=at*State.S.limit)fx.audio('dip')
 }
 if(current()==='bite')fx.fight().moveQTE(dt);
 if(current()==='hook'&&State.S.age>=State.S.limit){
  // 双手用力提竿动画结束：有鱼由 finishLift 进遛鱼/直接上岸，没鱼只是把竿收回来。
  if(State.S.hookFish)fx.fight().finishLift();
  else{releaseLine();fx.toast(icon('hook')+'空竿，没鱼',1500)}
  return
 }
 if(State.S.age<State.S.limit)return;
 switch(current()){
 case 'casting':State.S.stow=null;fx.audio('plop');waitFish();break;
 case 'waiting':approach();break;
 case 'approach':
  if(!State.S.willBite){State.S.refusals++;waitFish();break}
  takeFloat();break;
 case 'submerged':case 'bite':fx.fight().missBite();break;
 }
}
return {saveHand,resumeHand,inspectCatch,resetState,enter,phase,weather,fishPool,chooseFish,makeFish,cast,waitFish,approach,takeFloat,liftRod,releaseLine,land,landDirect,keep,releaseFish,encounter,tick,biteDelay,bambooRate,
 get didCast(){return didCast}};
}

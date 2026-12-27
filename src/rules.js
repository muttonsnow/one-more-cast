// rules.js — 下竿到上岸的流程规则：抛竿/等鱼/咬钩/上岸、天气鱼群、巡查与付费塘计时。
// createRules(fx) 只读写 State.S / State.E / State.P 与 Math.random；DOM、音效、HUD、菜单、
// 存档刷新与战斗引擎全部经 fx 进出，因此可以在 Node 裸环境里直接单测（test/rules.test.cjs）。
function createRules(fx){
const has=State.has,current=State.current;
const fishLoad=f=>fx.fight().fishLoad(f);
let didCast=false;
// 上钩前等待：从抛竿到浮漂完全沉没平均约 7 秒。先按剩余时间等鱼，给最后一次试探留约 1.75 秒；
// 活饵、聚鱼窝、空塘沿用原倍率，并限制在 2–35 秒内。
const BITE_DELAY=7,APPROACH_LEAD=1.75;
// 姜太公之杆“愿者上钩”：下竿后按指数分布采样这一竿的咬钩等待时长——默认平均 every=720 秒（12 分钟）一口，
// 即 12 分钟内咬钩概率 1-e^-1≈63%，偶尔也会等更久；没有保底也不吃配件加成。biteWait 累计下竿后的
// 等待时间，没等到 biteAt 之前安静等鱼、绝不出现假口；到了 biteAt 才有唯一一次真口，超时没提竿
// 或没钩稳错过这次口时鱼会跑掉，重新按指数分布采样下一次等待时长，不会一直连续咬钩。
const BAMBOO_WINDOW=2.4;
function bambooRate(rod){ return 1/rod.bite.every }
function sampleBiteAt(rod){const rate=rod.bite!=null?bambooRate(rod):0;return rate>0?-Math.log(Math.max(Math.random(),1e-12))/rate:0}
// 白天/黑夜影响鱼口：夜晚等口更久、口更轻，但大鱼/稀有鱼更敢靠岸；清晨黄昏（twilight）鱼口最好。
function nightMood(){
 const n=DayNight.night(),twilight=Math.sin(Math.PI*n);
 return {night:n,twilight,dark:n*(1-twilight)}
}
function biteDelay(){
 const {dark,twilight}=nightMood();
 const mult=(State.S.castingBait===3?.56:1)*(has(0)?.65:1)*(State.E.poor?3.7:1)*(1+.30*dark)*(1-.14*twilight);
 return clamp(BITE_DELAY*mult,2,35);
}

// 原地清空 State.S 再重填，保持对象身份，战斗引擎在 createFight 时取的引用长期有效。
function resetState(aim=0){
 fx.clearControls();
 for(const k of Object.keys(State.S))delete State.S[k];
 Object.assign(State.S,{phase:'ready',age:0,aim,target:aim,fx:.5,dir:1,fish:null,distance:9,initial:9,tension:0,tries:0,limit:0,biteLeft:0,biteWait:0,biteAt:0,castingBait:0,feedAge:1,feedForce:0,follow:0,chased:false,hookFish:false});
}
function enter(kind,seed=randomSeed(),region=-1){
 if(!waters[region])region=-1;
 let season=cnSeason();
 State.E={seed,season,kind,region,site:waters[region]?.site||(kind===0?'旧日湖':spots[kind][seed%5]),cloud:0,rain:0,weather:'晴',played:0,nextCheck:15,nextFee:60,caught:0,perks:[],poor:kind===2&&seeded(seed+11)<.09,depth:(1.6+seeded(seed+55)*4.7).toFixed(1)};
 resetState();fx.refreshBack();fx.sync();
}
function phase(p,limit=0){
 if(p==='submerged'||p==='hook'||p==='fight'||p==='landed'||p==='escaped')fx.clearControls();State.S.phase=p;State.S.age=0;State.S.limit=limit;fx.sync();
}
function weather(dt){
 let a=State.E.played/39,i=Math.floor(a),f=clamp((a-i-.47)/.53);f=f*f*(3-2*f);
 const sample=j=>{if(!j)return 0;let n=seeded(State.E.seed+j*307);if(j===1)return n>.4?2:1;if(j%4===0)return 0;return n<.23?0:n<({春:.52,夏:.48,秋:.68,冬:.6}[State.E.season])?1:2};
 let l=sample(i),r=sample(i+1);
 State.E.cloud=lerp([0,.64,1][l],[0,.64,1][r],f);State.E.rain=lerp(l===2?1:0,r===2?1:0,f);
 let v=State.E.rain>.23?(State.E.season==='冬'?'小雪':'小雨'):State.E.cloud>.25?'多云':'晴';if(v!==State.E.weather){State.E.weather=v;fx.showClimate()}
}
function fishPool(){
 // 大鱼试钓场只出能得到大型体态（≥ 5 kg）的鱼种，最大体重不足 5 kg 的鲫鱼不会出现。
 if(State.E.kind===3)return species.map((sp,id)=>id).filter(i=>species[i].max>=SIZE_CUTS[1]);
 if(waters[State.E.region])return waters[State.E.region].ids.slice();
 return species.slice(0,8).map((sp,id)=>id).filter(i=>species[i].seasons.includes(State.E.season)&&species[i].sites.includes(State.E.kind))
}
function chooseFish(b){
 const {dark,twilight}=nightMood();
 let ids=fishPool(),weights=ids.map(id=>{
 let f=species[id],scale=[[1,.59,.108,.013],[1,1.32,.85,.095],[1,1.06,.55,.06],[1,1,1,.35]][State.E.kind][f.rarity];
 // 夜晚：常见鱼口变少、少见/稀有/传说鱼权重上升；清晨黄昏整体略好口。
 const mood=(f.rarity>0?1+.38*dark:1-.22*dark)*(1+.14*twilight);
 const active=waters[State.E.region]?activityWeight(f,State.E,DayNight.hour()):1;
 return active*scale*(b===f.bait?2.1:1)*(has(3)&&(waters[State.E.region]?f.rarity>=2:id===7)?6:1)*(State.E.depth>4&&f.rarity>0?1.15:1)*mood
 });
 let n=Math.random()*weights.reduce((a,v)=>a+v,0);return ids.find((id,i)=>(n-=weights[i])<0)??ids[0];
}
function makeFish(id,min=0){
 let f=species[id],lo=Math.max(min,f.min),v;
 if(State.E.kind===3){
  // 大鱼试钓场：只从大型重量下限（5 kg）起抽，体重在 [max(最小抽取重量, 5 kg), 鱼种上限] 内均匀分布。
  lo=Math.min(f.max,Math.max(lo,SIZE_CUTS[1]));
  v=lo+(f.max-lo)*Math.random()
 }else v=f.min+(f.max-f.min)*Math.random()**(has(7)?1.5:State.E.kind===2?2.25:3);
 v=+Math.min(f.max,Math.max(min,v)).toFixed(2);
 return {id,kg:v,price:Math.max(1,Math.round(v*f.price*(has(6)?1.3:1)))}
}
function cast(){
 if(fx.inPage()||current()!=='ready')return;
 if(State.P.basket.length>=32){fx.openPage('basket');fx.toast(icon('basket')+'32 / 32 '+icon('warn'));return}
 if(State.P.bait&&State.P.stock[State.P.bait]<=0)State.P.bait=0;
 fx.hideToast();didCast=true;State.S.castingBait=State.P.bait;if(State.P.bait)State.P.stock[State.P.bait]--;
 const rod=rodNow();
 State.S.target=State.S.aim;State.S.fx=.5+State.S.target*.28;State.S.distance=7+Number(State.E.depth)*.54;State.S.initial=State.S.distance;State.S.tries=0;State.S.biteLeft=biteDelay();
 // 竹竿每一竿独立采样愿者上钩的等待时长（指数分布逆变换）；手竿不消耗随机数。
 State.S.biteWait=0;State.S.biteAt=sampleBiteAt(rod);
 if(State.S.stow)State.S.stow.start=State.S.age;
 State.save();fx.audio('pickup');phase('casting',.82)
}
function waitFish(){
 const rod=rodNow(),cur=current(),missed=cur==='submerged'||cur==='bite';
 State.S.landing=cur==='casting';
 State.S.resurface=Motion.floatDip(State.S);
 if(rod.bite!=null){
  // 竹竿不出假口：安静等到 biteAt 才进入唯一一次真口（approach）。
  // 若这一口已经错过（超时未提竿或提竿 QTE 没钩稳），跑掉的鱼不会马上再咬，
  // 而是重新从 0 累计并重新采样下一次咬钩时刻（仍平均约 12 分钟、纯概率）。
  if(missed||!(State.S.biteAt>0)){State.S.biteWait=0;State.S.biteAt=sampleBiteAt(rod)}
  State.S.willBite=false;
  State.S.biteLeft=biteDelay();
  phase('waiting',Math.max(.12,State.S.biteAt-State.S.biteWait))
 }else{
  if(!(State.S.biteLeft>0))State.S.biteLeft=biteDelay();
  phase('waiting',Math.max(.12,State.S.biteLeft-APPROACH_LEAD))
 }
 if(!State.P.total&&!State.S.tries){
  if(!rod.reel)fx.showCue('watch','看竿尖，等线绷紧再提竿','鱼线绷紧时点水面提竿')
  else fx.showCue('watch','先看浮漂，浮漂完全沉没时点水面','浮漂完全沉没时点击屏幕提竿')
 }
}
function approach(){
 let id=chooseFish(State.S.castingBait),f=species[id],b=State.S.castingBait;
 const {dark,twilight}=nightMood();
 const gear=gearNow(),rod=rodNow();
 if(rod.bite!=null){
  // 姜太公之杆：愿者上钩，且只有真口。没到 biteAt 时直接回 waiting 安静等鱼，不播放任何假口漂相。
  State.S.willBite=State.S.biteAt>0&&State.S.biteWait>=State.S.biteAt;
  if(!State.S.willBite){waitFish();return}
  State.S.tries++;
 }else{
  State.S.tries++;
  const chance=(f.chance+(b===f.bait?13:0)+(b===3?20:0)+(has(0)?9:0)+gear.hook.chance+gear.float.chance)/100*(1-.20*dark)*(1+.14*twilight);
  State.S.willBite=(!State.P.total&&State.S.tries===1)||State.S.tries>=3||Math.random()<chance;
 }
 State.S.fish=makeFish(id);
 // 每次试探/咬钩随机一种漂相：真口 4 种（顿口/黑漂/送漂/走漂），假口 3 种（试饵轻顿/蹭线/杂鱼急点）。
 State.S.biteKind=pickKind(biteKinds);State.S.falseKind=pickKind(falseKinds);
 phase('approach',State.S.willBite?1.87+Math.random()*.34-.35*fishLoad(State.S.fish):.73)
}
function takeFloat(){
 // 漂座配件决定读口窗口：细尾漂 +0.35 秒，粗尾夜光漂 −0.18 秒（保底 0.4 秒）。
 // 不同漂相窗口不同：顿口短（要快），黑漂最长，送漂/走漂居中。
 // 竹竿没有浮漂，咬钩时统一给固定提竿窗口（BAMBOO_WINDOW），不吃漂相倍率与漂座配件。
 const kind=biteKinds[State.S.biteKind]||biteKinds.hei;
 const base=Math.max(.4,(State.P.total?1.07-.36*fishLoad(State.S.fish):1.4)+gearNow().float.window);
 const windowTime=(rodNow().bite!=null?BAMBOO_WINDOW:Math.max(.28,base*kind.window))+(has(5)?1.2:0);
 phase('submerged',windowTime);
 fx.audio('plop');fx.buzz(24);
 const cue=rodNow().reel?kind.cue:'线绷紧了，点水面提竿！'
 fx.showCue('lift',icon('hook')+cue,cue)
}
// 点水面提竿：只有浮漂完全沉没（submerged）时点水面才是提竿；等鱼/试探阶段点水面只是收竿。
// 点中后不再先播浮漂上浮段，直接进环形提竿判定（bite）；QTE 命中后才播双手用力提竿动画（hook）。
function liftRod(){
 if(fx.inPage()||current()!=='submerged')return;
 State.S.liftPoint=Motion.lineContact(State.S,fx.now());
 State.S.hookFish=true;
 fx.hideToast();
 fx.fight().beginBite();
}
function releaseLine(msg){
 const stow=current()==='waiting'||current()==='approach'||current()==='hook'?
  {target:State.S.target,depth:.49+clamp((State.S.initial-State.S.distance)*.011,-.072,.082)}:null;
 resetState(State.S.aim);State.S.stow=stow;
 if(State.P.bait&&!State.P.stock[State.P.bait])State.P.bait=0;State.save();fx.sync();if(msg)fx.toast(msg)
}
// 鱼提在手里：1 分钟内不放入鱼篮，只有约千分之一的概率提前脱手；提满 1 分钟必定挣脱。
// 正常鱼获提前 1.5 秒提示，随机挣脱时只表现鱼的挣扎。手竿遛鱼上岸与竹竿直接钓到共用这套展示。
const HOLD_TIME=60,SLIP_ESCAPE=1.4,STRUGGLE_LEAD=1.5;
function presentFish(flee){
 State.S.distance=0;
 State.S.slip=flee;
 State.S.escapeAt=flee?SLIP_ESCAPE:HOLD_TIME;
 State.S.struggleAt=Math.max(flee?.25:0,State.S.escapeAt-STRUGGLE_LEAD);
 State.S.struggled=false;
 phase('landed');fx.audio('land');fx.buzz([34,48,60]);
 let f=State.S.fish;
 let record=!State.P.records[f.id]||State.P.records[f.id]<f.kg;
 fx.showLanded(f,record,flee);
}
function land(){
 if(current()!=='fight'||State.S.stamina!==0||!State.S.finished||State.S.finishTime<.66)return;
 presentFish(Math.random()<.001);
}
// 姜太公之杆：环形 QTE 命中并完成双手提竿动画后直接把鱼提上岸（不经过遛鱼/线轮）。
function landDirect(){
 if((current()!=='bite'&&current()!=='hook')||!State.S.fish)return;
 State.S.q=null;
 presentFish(Math.random()<.001);
}
// 大鱼试钓场或稀有/传说鱼入篮时，按顺序送一件高级专用件（浮漂→钩→线杯→摩擦片）；集齐后不再掉。
function rareDrop(f){
 if(bodyTier(f)!==2||!(State.E.kind===3||species[f.id].rarity>=2))return null;
 State.P.parts=State.P.parts||[];
 State.P.gear=State.P.gear||{};
 for(const s of partSlots){
  const id=s.key+'C';
  if(ownsPart(id))continue;
  State.P.parts.push(id);return parts[id]
 }
 return null
}
function keep(){
 if(current()!=='landed'||State.S.slip)return;
 let f=State.S.fish;State.P.records[f.id]=Math.max(State.P.records[f.id]||0,f.kg);State.P.basket.unshift(State.E.kind===3?{...f,trial:true}:f);State.P.total++;State.E.caught++;
 const got=rareDrop(f);
 releaseLine();
 const offer=State.E.caught%3===0&&State.E.perks.length<traits.length;
 if(offer)fx.offerTraits();
 if(got)fx.toast(icon('gear')+' 新配件 '+got.name,1900);
}
function encounter(){
 if(State.E.kind===3)return;
 let live=State.S.castingBait===3&&current()!=='ready';
 if(current()==='landed'||current()==='escaped'||(State.E.kind!==1&&!live))return;
 let risk=(State.E.kind===1?clamp(.012+State.E.played*.00043,0,.135):0)+(live?.105:0);
 if(Math.random()>=risk)return;
 let count=State.P.basket.length,cost=Math.min(State.P.coins,live?55:35);
 // 巡查没收装在竿上的线组（线杯与钩）和制线材料；浮漂与摩擦片留在竿上。
 State.P.coins-=cost;State.P.gear=State.P.gear||{};State.P.gear.hook='';State.P.gear.spool='';State.P.bag['润滑油']=0;State.P.bag['韧线纤维']=0;
 State.P.drag=dragIndex();
 if(State.E.kind===1)State.P.basket=[];
 if(live)State.P.stock[3]=0;
 State.P.bait=0;State.save();enter(0,undefined,State.E.region);fx.audio('snap');
 fx.openPage('notice',icon('shield')+' 巡查　'+cash('−'+cost)+'<br>'+icon('reel')+icon('hook')+(live?icon('worm'):'')+(count&&!State.P.basket.length?icon('basket')+' × '+count:'')+' 已没收')
}
function tick(dt){
 if(fx.inPage())return;
 State.S.age+=dt;State.S.feedAge+=dt;
 // 竹竿：安静等鱼期间累计下竿后的等待时间；等到了咬钩时刻就触发这一次真口（错过后的新一轮已重置 biteWait）。
 if(rodNow().bite!=null&&['casting','waiting'].includes(current())){
  State.S.biteWait=(State.S.biteWait||0)+dt;
  if(current()==='waiting'&&State.S.biteAt>0&&State.S.biteWait>=State.S.biteAt)State.S.limit=Math.min(State.S.limit,State.S.age+.05);
 }
 if(State.S.biteLeft>0&&['casting','waiting','approach'].includes(current()))State.S.biteLeft=Math.max(0,State.S.biteLeft-dt);
 State.S.crankGrip=clamp((State.S.crankGrip||0)+dt*(fx.now()<State.S.crankUntil?8:-5));
 if(current()==='casting'&&State.S.age>=.34&&State.S.age-dt<.34)fx.audio('cast');
 if(current()==='landed'){
  if(!State.S.struggled&&State.S.age>=State.S.struggleAt){
   State.S.struggled=true;fx.audio('flop');fx.buzz([18,24,20])
  }
  if(State.S.age>=State.S.escapeAt){
   State.S.slip=true;phase('escaped');fx.audio('splash');fx.showEscape()
  }
  return
 }
 if(current()==='escaped')return;
 State.E.played+=dt;weather(dt);
 if(State.E.kind===2&&State.E.played>=State.E.nextFee){
  if(State.P.coins<5){enter(0,undefined,State.E.region);fx.openPage('notice','余额不足，已返回野钓区。');return}
  State.E.nextFee+=60;State.P.coins-=5;State.save();fx.sync();fx.toast(icon('clock')+cash('−5'))
 }
 if(State.E.played>=State.E.nextCheck){State.E.nextCheck+=15;encounter();if(fx.inPage())return}
 if(current()==='fight'){fx.fight().tickFight(dt);return}
 if(current()==='approach'&&State.S.willBite){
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
  if(!State.S.willBite){waitFish();break}
  takeFloat();break;
 case 'submerged':
  // 漂太钝时窗口短，超时直接点明是漂的问题；竹竿无浮漂，超时说明鱼已跑掉、重新等下一口。
  fx.fight().missBite(rodNow().bite!=null?'提竿晚了，鱼跑了，继续等下一口':gearNow().float.window<0?'漂太钝，错过一口 · 换灵敏漂':'提竿晚了，等下一口');break;
 case 'bite':fx.fight().missBite('没钩稳，等下一口');break;
 }
}
return {resetState,enter,phase,weather,fishPool,chooseFish,makeFish,cast,waitFish,approach,takeFloat,liftRod,releaseLine,land,landDirect,keep,encounter,tick,biteDelay,bambooRate,
 get didCast(){return didCast}};
}

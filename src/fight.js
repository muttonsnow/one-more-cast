// fight.js — 提竿 QTE、遛鱼与上岸的规则引擎。
// createFight(fx) 只读写 State.S / State.P、Math.random 与下方纯函数；
// 所有表现与跨模块动作（清理输入、音效、震动、HUD、阶段切换、上岸）都经由 fx 回调。
// 控竿判定、竿尖箭头和顶部引导共用同一个范围；遛鱼全程保持同一宽度，回头阶段不再突然放宽。
function braceBand(s){return s.band}
function createFight(fx){
const S=State.S;
// 提竿 QTE：浮漂沉没时点水面提竿直接进这里（不再先播浮漂上浮段），环形判定（黎明杀机式）：
// 圆环上一根金色指针绕圈，环上的绿色区段是指针要停住的位置——指针转进绿区时点击屏幕即可刺鱼，
// 点在绿区里越靠中心，起手越有力（内部仍换算成 4–14 的初始优势，界面只用震动、水花与
// 「完美/有力/提竿成功」这类定性反馈，不显示任何数值）。
// QTE 最后一次命中后先播双手用力向上提竿动画（hook，0.72 秒），动画结束再进遛鱼（手竿）或直接上岸（竹竿）。
// 绿区数量只由体重决定：小型（<1 kg）1 个、中型（1–5 kg）2 个、大型（≥5 kg）3 个。
// 带线轮的手竿：小型/中型成功一次即可刺鱼；大型鱼要连续成功两次，优势累计。
// 姜太公之杆（竹竿）：无论大小鱼，提竿动画后直接钓到，不进入遛鱼。
const LIFT_TIME=.72;
// 大鱼回游（D）：体力跌破 20 开始主动往岸边游，偶尔最后挣扎一下；GASP 为单次挣扎时长（秒）。
const WEARY=20,GASP=.55;
function zoneCount(fish){
 return bodyTier(fish)+1
}
function beginBite(){
 const p=current();
 if(fx.inPage()||!S.hookFish||!S.fish)return;
 // 正常流程由 liftRod 在 submerged 直接调用；同时兼容旧的 hook 动画结束入口。
 if(p!=='submerged'&&!(p==='hook'&&S.age>=S.limit))return;
 fx.clearControls();
 const rod=rodNow(),gear=gearNow(),starter=rod.reel?State.P.total<3:!State.P.total,load=fishLoad(S.fish);
 // 点头翁仍要看准漂相，真口提竿后由竿尖自动刺鱼，起手力度取中值。
 if(gear.rod?.skill==='nod'){S.q=null;startLift(.5);return}
 const need=rod.reel&&bodyTier(S.fish)===2?2:1;
 const q=S.q={
  hits:0,need,damage:0,miss:0,timer:0,count:zoneCount(S.fish),zones:[],half:0,turn:0,speed:1,feedback:'',
  power:0,armed:0,blocked:0,kickAt:-9,kickPower:0
 };
 // 钩位配件加宽绿区（中号韧钩约 +12%）；指针角速度仍按鱼重。竹竿不吃配件加成。
 // 绿区越多每个区段越窄（按 √数量 摊薄），总绿区随体重略增但不至于大鱼闭眼点都中。
 // 下限 .045：60fps 下大型鱼绿区至少停留约 5 帧（含螺纹钢钩等高惩罚钩），不再出现不足 70ms 的窗口。
 q.half=clamp(((starter?.095:.082)-.012*load+(gear.hook.qte||0)*.55)*(gear.hook.zone||1)/Math.sqrt(q.count),.045,.16);
 // 控制台可调 QTE 转速倍率（State.P.qteSpeed，1 = 原速），在开始咬钩时一并读入。
 q.speed=1.35/((starter?1.62:1.48)-.16*load)*(State.P.qteSpeed||1);
 if(S.lesson){q.half=.14;q.speed=.43}
 fx.hideToast();
 newPass(q);
 if(S.lesson)q.zones=[.55];
 const qteWindow=rod.reel?[2,3,4][bodyTier(S.fish)]+(starter?.55:0):(starter?4.3:3.45)-.32*load;
 fx.phase('bite',S.lesson?8:qteWindow);
 fx.buzz([32,45,48]);fx.audio('cast')
}
// 每次进入新一轮（或补竿）时把绿区随机摆到环上：数量不变，均匀分布并留一点抖动，互不重叠。
// 指针起点要落在绿区外并留一点余量，避免刚进判定（或补竿重摆后）就站在绿区里白送一次命中。
function newPass(q){
 const base0=Math.random(),n=q.count,step=1/n,gap=Math.max(0,step-2*q.half),jmax=n>1?Math.min(.12,gap*.5):0;
 for(let tries=0;tries<12;tries++){
  const base=tries?Math.random():base0;q.zones=[];
  for(let i=0;i<n;i++){
   const jitter=jmax?(Math.random()-.5)*jmax:0;
   q.zones.push((((base+i*step+jitter)%1)+1)%1)
  }
  if(zoneDist(q,q.turn)>=q.half+.06)break
 }
 if(zoneDist(q,q.turn)<q.half+.06){
  // 极小概率一直撞上：把绿区直接摆到指针两侧的半格处（无抖动，必在绿区外）。
  q.zones=[];
  for(let i=0;i<n;i++)q.zones.push((((q.turn+(i+.5)*step)%1)+1)%1)
 }
 q.armed=(q.hits?S.age:0)+Math.min(.10,.06/q.speed);
 q.feedback='';q.power=0;
}
function moveQTE(dt){
 const q=S.q;
 q.timer+=dt;
 q.turn=(q.turn+q.speed*dt)%1;
 fx.qteHUD()
}
function missBite(){
 if(current()!=='submerged'&&current()!=='bite')return;
 fx.hideToast();fx.audio('eddy');fx.releaseLine()
}
// 指针到最近一个绿区中心的角距（单位：圈，0–0.5）。
function zoneDist(q,t){
 let best=.5;
 for(const c of q.zones){
  const d=Math.abs(t-c);
  if(d<best)best=d;
  if(1-d<best)best=1-d
 }
 return best
}
function inZone(){
 const q=S.q;
 return !!q&&S.age>=q.armed&&S.age>=q.blocked&&zoneDist(q,q.turn)<=q.half+.008
}
// 起手优势由点击时机决定：点在绿区正中最有力（14），贴边最轻（4）；界面只给定性反馈。
// 钩位配件的 dmg 直接加在每次刺鱼的起手优势上（中号韧钩 +1，粗条大钩 +2）。
function hookDamage(power){
 return Math.round(4+10*clamp(power,0,1)+(gearNow().hook.dmg||0))
}
// 点击精度：指针与最近绿区中心的重合度，1=正中，0=绿区边缘。
function precision(){
 const q=S.q;
 return clamp(1-zoneDist(q,q.turn)/Math.max(.03,q.half+.03),0,1)
}
// 提竿 QTE：指针转进绿区时点一下屏幕即可；点偏记一次失误，三次失误鱼跑掉。
function tapQTE(){
 const q=S.q;
 if(fx.inPage()||current()!=='bite'||!q)return;
 if(S.age<q.armed||S.age<q.blocked)return;
 const win=inZone();
 // 每次点击都让竿梢小颤一下（点中越正，颤得越有力；点偏也有一次轻抖反馈）。
 q.kickAt=S.age;q.kickPower=win?precision():.35;
 if(!win){
  q.miss++;q.blocked=S.age+.24;q.power=0;
  if(q.miss>=3){missBite();return}
  fx.audio('tap');fx.buzz(22);fx.qteHUD();return
 }
 const p=precision();
 q.hits++;q.power=p;q.damage=(q.damage||0)+hookDamage(p);
 if(q.hits<q.need){
  newPass(q);
  fx.audio('dip');fx.buzz(24);fx.qteHUD();return
 }
 // QTE 最后一次命中：圆环收起，进入双手用力向上提竿动画；动画结束由 finishLift 接手。
 startLift(p)
}
// 双手用力提竿阶段（复用 hook 阶段，S.q 保留给遛鱼起手优势与提竿力度读取）。
function startLift(p){
 S.liftPower=clamp(p,0,1);
 if(!S.liftPoint)S.liftPoint={x:.46+(S.target||0)*.28,y:.49,bob:0,dip:1};
 S.crankUntil=0; // 提竿时左手从摇把回到竿尾握把，双手一起发力
 if(S.q){S.q.kickAt=0;S.q.kickPower=S.liftPower}
 fx.hideToast();
 fx.phase('hook',LIFT_TIME);
 fx.audio('cast');fx.buzz(S.liftPower>=.8?[46,28,66]:[34,24,46])
}
function finishLift(){
 if(fx.inPage()||current()!=='hook'||!S.hookFish||S.age<S.limit)return;
 const rod=gearNow().rod;
 if(!rodNow().reel||rod?.skill==='kite'&&S.fish.kg<=rod.max){fx.landDirect();return}
 strike(S.liftPower??(S.q&&S.q.kickPower)??0)
}

// Quick fish change direction frequently. Heavy fish pull for longer.
// [time between runs, run strength, lateral speed, likelihood of a feint,
//  leap chance(洗鳃), dig chance(打桩), run stretch(暴冲时长倍率), endurance multiplier(耐力倍率)]
const behavior=[
 [3.3,.86,1.10,.08],[3.75,1.07,.89,.19],[3.95,1.16,.87,.12],[3.1,1.04,1.24,.42],
 [3.15,1.12,1.13,.39],[2.9,1.02,1.28,.33],[3.5,1.18,1.04,.33],[3.2,1.19,1.17,.38],
 // 8 跃水洗鳃型（鲈、鳟、鲑、鲟、狗鱼、龙鱼、大海鲢等）：性急、变向快，冲刺中跃水甩头；压住竿尖方向带就化解，没压住会被甩松线。耐力一般。
 [2.55,1.06,1.30,.36,.58,0,.92,.92],
 // 9 打桩钻底型（鲤、青鱼、鲶、石斑、鲷、鳜等）：冲刺间隔长，首次冲刺后常贴底打桩；撑住竿尖在甜区慢慢磨。耐力好。
 [4.15,1.12,.88,.10,0,.50,1.05,1.07],
 // 10 直线暴冲型（草鱼、鲢鳙、翘嘴、金枪、旗鱼、鲭鲹、鲨等）：冲刺又长又猛，但耐力有限，头几波顶住就好办。
 [3.45,1.24,.82,.06,0,0,1.45,.78],
 // 11 横走吸附型（鳐魟、蟹虾、章鱼鱿鱼、鲽、鲀等）：少冲刺，靠大幅横移和贴底死沉消耗人，像挂底一样。
 [4.60,1.10,1.34,.04,0,.56,1.00,1.09]
];
// 各性情的品种力量系数（与 behavior 下标一一对应）；0–7 为原有八类，8–11 为分化新增。
const effortByStyle=[.89,1,1.05,.96,1.02,.95,1.09,1.12,1.03,1.04,1.08,1.02];
// 会追咬活饵/拟饵的掠食性情（"大鱼追食"特性用）。
const PREDATOR_STYLES=[3,4,5,6,8,10];
// 洗鳃滞空时长、打桩基准时长（秒）。
const LEAP_TIME=.5,DIG_TIME=1.1;
// 鱼体负荷只由绝对体重决定，不分鱼种：同样重量的鱼基础力量相同（鱼种性情仍由 S.effort 的品种系数体现）。
// 浮漂和提竿时机只用 0–1 的负荷，遛鱼时额外计算 18–180 kg 的差异。
function fishLoad(f){
 return clamp(Math.log1p(f.kg)/Math.log(19),0,1)
}
function setFish(f,bonus=0){
 S.fish=f;S.untended=0;S.dragChecked=false;S.swept=0;
 const tier=bodyTier(f),style=species[f.id].style??f.id,profile=behavior[style]??behavior[0],load=fishLoad(f);
 const gear=gearNow();
 S.pole=poleResponse(gear.rod||rodModels.rod,f.kg,profile[2]);
 S.poleSkill=gear.rod?.skill;
 S.giant=clamp(Math.log10(Math.max(1,f.kg/18)));
 // 小鱼沿用原有节奏。4～18 kg 逐步加力，巨物继续按对数增长。
 S.runDrive=clamp((f.kg-4)/14)+2.25*S.giant;
 S.tier=tier;S.profile=profile;S.load=load;S.heavy=clamp((load-.30)/.57);
 S.effort=(.34+1.88*load)*(effortByStyle[style]??1);
 S.endurance=1+.16*clamp((f.kg-.65)/1.6)+.42*clamp((f.kg-2)/4)+.12*clamp((f.kg-6)/12)+.65*S.giant;
 S.endurance*=profile[7]||1;
 S.runStretch=profile[6]||1;
 S.tempo=profile[2]*(.79+.50*load);
 S.runGap=profile[0]*(1.4-.62*load);
 S.requiredRuns=f.kg<1.5?0:f.kg<7?1:f.kg<50?2:3;
 S.runFeed=.18+.26*load+.08*S.giant;
 S.stamina=100-bonus;S.rushing=false;S.finished=false;S.finishTime=0;S.home=0;
 S.tension=42;S.aim=0;S.command=0;S.power=0;
 S.dir=S.fx>.60?-1:S.fx<.40?1:Math.random()<.5?-1:1;
 S.tailTime=0;S.facing=S.dir;S.pitch=0;S.surge=0;S.dive=0;S.relief=0;S.bendSide=S.dir;S.creakAt=0;S.lastReading='';
 S.turnAt=S.age+1.95/S.tempo;S.lastPull=S.age;
 S.nextRun=S.age+S.runGap*(.94+.12*Math.random());
 S.swim='pull';S.paceAge=0;S.runs=0;
 S.danger=0;S.slack=0;S.controlled=0;S.noControl=0;S.follow=0;S.spark=0;S.pulse=0;
 S.aimCenter=-S.dir*.49;S.aimGoal=.49;S.drift=Math.random()*5;
 // 遛鱼对带（顶部轨道与竿尖的绿区）：整体放大 1.35 倍并封顶 .55，正向拉锯/猛冲都更好对中；
 // 竿的控竿系数 track 仍按原样相乘，全程固定宽度，不随鱼回游/回头变化。
 S.band=Math.min(.55,1.35*(.94*(.416-.20*load-.028*tier)-.012*S.heavy)*S.pole.track)+(State.P.total<3?.035:0);
 S.dashSolved=false;S.heldRuns=0;S.given=0;S.rodWork=0;
 S.braceTime=0;S.turnWork=0;S.countered=false;S.counterFlash=0;
 S.notice='';
 S.noticeUntil=S.age+.65;
 S.padHeat=0;S.bend=0;
 S.coast=0;S.gasp=0;S.gaspAt=0;S.wearyNote=false;
 S.leap=0;S.leapAt=Infinity;S.leapDone=true;S.dig=0;
 // 总长只取决于装备，水中的线已经算在 distance 里。
 S.maxDistance=gear.spool.capacity;
 if(S.lesson){
  // 先让新手在两边各稳住一次。鱼仍在水中游，未跟上时不主动换边。
  S.lesson.turns=0;S.dir=S.facing=S.bendSide=1;
  S.band=.36;S.aimGoal=.56;S.aimCenter=-.56;
  S.tempo=.64;S.runGap=6;S.turnAt=S.nextRun=Infinity;
  S.chased=true
 }
}
function strike(power=0){
 if(fx.inPage()||(current()!=='bite'&&current()!=='hook'))return;
 if(current()==='bite'&&(!S.q||S.q.hits<S.q.need))return;
 const p=clamp(power,0,1),bonus=clamp((S.q&&S.q.damage)||hookDamage(p),0,100);
 // 起手反馈不报数值：按力度分档给震感与水纹（越用力水花越大、震动越重）。
 fx.audio('strike');fx.buzz(p>=.8?[54,34,72]:p>=.5?[42,30,52]:[32,24,36]);
 S.initial=S.distance;
 S.fx=clamp(.5+S.target*.27,.24,.76);S.age=0;setFish(S.fish,bonus);
 S.pulse=clamp(.45+.55*p,0,1);S.spark=clamp(.4+.6*p,0,1);
 fx.phase('fight')
}
// 压住鱼的方向：正向拉锯、猛冲与鱼回头（return）都要求竿尖落在同一条带（S.band）里。
function braced(){
 return Math.abs(S.aim-S.aimCenter)<=braceBand(S)
}
function moveRod(x){
 if(current()==='fight'&&(S.finished||S.stamina<=0))return;
 let old=S.aim;S.aim=clamp(x,-1,1);
 if(current()!=='fight'||S.follow)return;
 if(S.aim!==old)S.untended=0;
 let closer=Math.abs(S.aimCenter-old)-Math.abs(S.aimCenter-S.aim);
 if(closer>0&&S.tension>=20&&S.tension<84&&S.swim!=='rush'){
  const used=Math.min(closer,1-S.rodWork);
  S.rodWork+=used;
  if(used>0)S.spark=.6;
 }
}
function chooseSide(flip=true){
 if(flip)S.dir*=-1;
 S.aimGoal=.36+Math.random()*(.6-S.band);
 S.rodWork=0;
 S.turnAt=S.age+(1.35+Math.random()*.94)/S.tempo;
}
function pushLine(power){S.command=clamp(power,-1,1)}
function loseFish(reason){
 fx.clearControls();fx.audio('snap');fx.buzz([65,28,42]);
 fx.releaseLine();fx.toast(icon('broken')+reason,2450)
}
function beginLift(){
 if(current()!=='fight'||S.stamina>0||S.finished||S.follow||S.distance>1.6)return;
 fx.clearControls();S.finished=true;S.finishTime=0;S.liftFrom=S.distance;
 S.power=0;fx.audio('cast')
}
function stage(mode){
 S.swim=mode;S.paceAge=0;S.rushing=mode==='rush';
 if(mode==='warn'){
  S.dashSolved=false;
  S.runWarning=1.02-.42*S.load+.13*Math.random();S.fake=S.runs>0&&Math.random()<S.profile[3]*(.5+S.load)&&S.fakeLast!==S.runs;
  if(S.fake)S.fakeLast=S.runs;
  fx.audio('bite');fx.buzz([20,35,16])
 }else if(mode==='rush'){
  S.runs++;S.given=0;S.braceTime=0;S.dashSolved=false;
  S.runLength=(.72+.74*S.load+.19*Math.random()+.24*S.giant+.055*S.runDrive)*S.runStretch;
  S.runForce=S.profile[1]*(.70+.51*S.load+.14*S.giant+.045*S.runDrive)*(.96+.08*Math.random());
  if(S.fx>.72&&S.dir>0||S.fx<.28&&S.dir<0)chooseSide();
  // 洗鳃：只有 8 类鱼会在冲刺中段跃水甩头一次（不占用旧 8 类鱼的随机序列）。
  S.leapDone=true;
  if(S.profile[4]){S.leapDone=false;S.leapAt=S.age+S.runLength*(.24+.34*Math.random())}
  fx.audio('splash');fx.buzz(30)
 }else if(mode==='return'){
  S.turnWork=0;S.countered=false;
  chooseSide();fx.audio('eddy');S.restTime=1.24-.50*S.load+Math.random()*.38;S.pulse=.95;
  S.nextRun=S.age+S.runGap*(.94+.22*Math.random());
 }else if(mode==='pull'){
  S.turnAt=S.age+(.76+Math.random()*.84)/S.tempo;
  // 打桩：9/11 类鱼在首次冲刺后常贴底不动（随机耗尽）；期间鱼不游走也不被收近，撑住竿尖在甜区慢慢磨它起来。
  S.dig=S.profile[5]&&S.runs>0&&Math.random()<S.profile[5]*(.32+.55*S.load)?DIG_TIME*(.8+.5*Math.random()):0;
  if(S.dig){S.notice='打桩！稳住竿尖';S.noticeUntil=S.age+1.05;fx.audio('strain');S.pulse=.75}
 }
}
function advanceFish(dt){
 S.paceAge+=dt;
 if(S.lesson&&S.lesson.turns<2&&S.controlled>=.75&&S.aimCenter*S.dir<-.4){
  S.controlled=0;S.lesson.turns++;
  if(S.lesson.turns===1)S.dir=-1;
  else{S.nextRun=S.age+1.8;S.turnAt=S.age+3}
 }
 // D 大鱼回游：体力低于 20% 后除了原有的猛冲/回游循环，还会持续主动往岸边游（见 pullFish），
 // 并隔一会儿“最后挣扎”一下（短暂拉高张力并往外顶一点）。
 const weary=S.stamina>0&&S.stamina<WEARY;
 // 洗鳃（8 类）：跃水时机体顶高张力（见 pullFish）；落水时竿尖在方向带内就稳住，否则被甩松线并多带走一截。
 if(S.leap>0){
  S.leap=Math.max(0,S.leap-dt);
  if(S.leap===0){
   if(braced()){S.spark=.8;S.pulse=Math.max(S.pulse,.6)}
   else{S.slack=Math.min(1.5,(S.slack||0)+.5);S.distance+=.3+.45*S.load;S.notice='洗鳃甩头！没压住竿尖';S.noticeUntil=S.age+.95;fx.audio('eddy')}
  }
 }
 if(S.swim==='pull'){
  if(S.dig>0){S.dig=Math.max(0,S.dig-dt);S.turnAt+=dt;S.nextRun+=dt}
  if(S.age>=S.nextRun)stage('warn');
  else if(S.age>=S.turnAt)chooseSide();
 }else if(S.swim==='warn'&&S.paceAge>=S.runWarning){
  if(S.fake){stage('return');S.nextRun=S.age+1.82;S.notice='假动作！收线';S.noticeUntil=S.age+.7}
  else stage('rush')
 }else if(S.swim==='rush'){
  if(!S.leapDone&&S.age>=S.leapAt){
   S.leapDone=true;S.leap=Math.min(LEAP_TIME,Math.max(.2,S.runLength-S.paceAge));
   S.pulse=1;S.spark=.7;fx.audio('splash');fx.buzz([18,30,16]);
   S.notice='洗鳃！稳住竿尖';S.noticeUntil=S.age+.85
  }
  if(S.paceAge>=S.runLength){
   if(!S.dashSolved&&S.requiredRuns){
    // 没挡住猛冲只把鱼拉远并提示，不再回复体力：体力只减不增，失误不会倒退力竭进度。
    S.distance+=.25+.7*S.load;
    S.notice=S.given>S.runFeed?'猛冲时顺箭头稳住竿尖':'猛冲时逆时针放线';S.noticeUntil=S.age+1.05
   }else if(S.dashSolved){
    S.heldRuns++;
    S.stamina=Math.max(Math.min(1,S.stamina),S.stamina-(6-4*S.heavy)*.6);
    if(S.poleSkill==='surf'){
     S.stamina=Math.max(Math.min(S.stamina,1),S.stamina-8);
     S.distance=Math.max(.85,S.distance-2);
     S.counterFlash=1;S.notice='借潮反拉';S.noticeUntil=S.age+1;
     fx.audio('tick');fx.buzz([12,32,12])
    }
   }
   stage('return')
  }
 }else if(S.swim==='return'&&S.paceAge>=S.restTime)stage('pull');
 if(weary){
  if(!S.wearyNote){S.wearyNote=true;S.gaspAt=S.age+1.15;S.notice='鱼没力气了，开始往回游';S.noticeUntil=S.age+1.15}
  if(S.gasp>0)S.gasp=Math.max(0,S.gasp-dt);
  else if(S.age>=S.gaspAt&&S.swim!=='warn'&&S.swim!=='rush'){
   // 间隔用确定性的节拍（约 1.6–2.6 秒一次），不占用鱼的随机序列，原有节奏不受影响。
   S.gasp=GASP;S.gaspAt=S.age+GASP+2.05+.45*Math.sin(S.age*1.7);S.pulse=1;fx.audio('splash');fx.buzz(16)
  }
 }
 const intensity=S.tempo,wave=Math.sin(S.age*2.86*intensity+S.drift);
 const surge=S.rushing?S.heavy*.16*Math.sin(Math.PI*S.paceAge/S.runLength):0;
 const goal=-S.dir*clamp(S.aimGoal+.09*wave+.038*Math.sin(S.age*5.1)+surge,.28,1-S.band);
 let speed=(S.swim==='return'?2.05:1.65)*intensity;
 S.aimCenter+=clamp(goal-S.aimCenter,-dt*speed,dt*speed);
 let v=(.152+.066*wave)*intensity*(S.swim==='warn'?.18:S.rushing?2.35:braced()?.73:1.08);
 S.fx=clamp(S.fx+dt*S.dir*v*clamp(Math.abs((S.dir>0?.82:.18)-S.fx)/.14,0,1),.18,.82);
}
function followFish(dt){
 if(!S.targeted&&has(1)&&!S.chased&&S.stamina<57&&S.swim==='pull'&&S.fish.kg<2.8){
  S.chased=true;S.follow=2.05;S.rested=0;fx.audio('bite')
 }
 if(!S.follow)return false;
 S.follow=Math.max(0,S.follow-dt);
 S.rested=fx.handsOff()&&Math.abs(S.command)<.1?S.rested+dt:0;
 S.tension=lerp(S.tension,44,dt*3);S.turnAt+=dt;S.nextRun+=dt;
 if(S.rested>=.95){
  let options=fx.fishPool().filter(i=>PREDATOR_STYLES.includes(species[i].style??i)&&species[i].max>S.fish.kg+1.2);
  if(options.length){
   let prize=fx.makeFish(options[Math.floor(Math.random()*options.length)],S.fish.kg+1.2,S.castingBait);
   if(!prize){S.follow=0;return true}
   fx.clearControls();setFish(prize);fx.audio('strike');
   S.notice='大鱼抢钩！';S.noticeUntil=S.age+.9
  }
  S.follow=0
 }
 return true
}
function checkLine(dt){
 if(S.lesson){
  // 练习竿保留张力与松紧反馈，但给第一次控竿留出纠错时间。
  S.tension=clamp(S.tension,12,90);S.distance=Math.min(12,S.distance);return true
 }
 S.tension=clamp(S.tension,0,100);
 const high=S.tension>=97,low=S.tension<9;
 // The rod flexes at peak load. Actively paying out line relieves it immediately.
 // 线杯配件决定断线阈值（基础 1.20 × 线强：细线 0.85 倍、韧线 1.10 倍、粗线 1.25 倍）。
 const G=gearNow(),hook=G.hook;
 // 超过标称拉力时，张力持续顶格会更快耗尽容错。
 const overload=G.line?.kg?clamp((S.fish.kg/G.line.kg-1)*.15,0,.65):0;
 const tolerance=1.20*G.spool.line/(1+overload);
 const relieving=S.command<-.25&&S.power<-.10;
 S.danger=Math.max(0,S.danger+dt*(relieving?-3:high?1:-2.4));
 S.slack=clamp(S.slack+dt*(low?(hook.risk||1):-1.4),0,1.5);
 if(S.danger>=tolerance){loseFish('断线了 · 张力过高，换粗线或松卸力');return false}
 // 钩条承受极限：鱼比钩的标称重量大、张力又长期顶在 88 以上，钩会被慢慢拉直。
 if(S.fish&&S.fish.kg>hook.rating&&S.tension>=88){
  S.bend=(S.bend||0)+dt*(Math.min(4,S.fish.kg/hook.rating-1))*(S.rushing?1.6:1);
  if(S.bend>1.1){loseFish('钩被拉直了 · 换粗条大钩');return false}
 }else S.bend=Math.max(0,(S.bend||0)-dt*.8);
 // 小钩容错更高（脱钩阈值略放宽），粗条大钩略收窄。
 if(S.slack>1.06+(hook.slack||0)){loseFish('脱钩了 · 鱼线太松');return false}
 if(S.distance>=S.maxDistance){loseFish('线杯见底 · 换深杯或细线');return false}
 return true
}
const DRAG_SLIP=.022;
// 实际卸力上限：当前档位 × 摩擦片热衰减（发烫时按 fade 比例线性下降）。
function dragCap(){
 const gear=gearNow(),pd=gear.pad,i=dragIndex(gear),cap=dragLevels[i].cap,heat=clamp(S.padHeat||0,0,1);
 const maxDrag=gear.reel?.drag??10;return Math.min(93,cap*(1+(maxDrag-10)*.018))*(1-pd.fade*heat)
}
// 大鱼需要更多有效操作，冲刺时也能带走更多线。
function pullFish(dt){
 const held=braced(),rush=S.rushing,relief=S.swim==='return';
 const pull=Math.max(0,S.power),feed=Math.max(0,-S.power);
 const G=gearNow(),pd=G.pad,sp=G.spool;
 const size=S.effort,gear=(has(2)?.75:1);
 // D 大鱼回游：剩余体力越少回游越明显；gasp 为“最后挣扎”的短暂拉扯。
 const weary=S.stamina>0&&S.stamina<WEARY?clamp((WEARY-S.stamina)/WEARY,0,1):0;
 const gasp=S.gasp>0?S.gasp/GASP:0;
 // 回游的松弛力平滑过渡：猛冲刚结束的一瞬间不会从满拉力直接跳到负值，
 // 避免不控线时张力断崖式下跌。
 S.relief=lerp(S.relief||0,relief?1:0,1-Math.exp(-5*dt));
 // Maintaining a bend and matching the fish's direction costs it energy.
 // A sustained hard wind, a sudden run and a slack return have distinct risks.
 let force=rush?(50+13*Math.sin(S.paceAge*5.4))*S.runForce:relief?-24*S.relief:S.swim==='warn'?5:0;
 const leverage=held?1:1.45+.45*S.heavy;
 if(force>0)force*=(pd.shock??1)*(rush?S.pole.shock*(1+.10*(State.E?.storm||0)):1);
 let slope=force+pull*(20*leverage+13*size)*gear-feed*(rush?74:56)*(G.cup?.smooth||1);
 if(slope>0)slope/=G.line?.buffer||1;
 if(!rush){
  slope+=((held?36:29)-S.tension)*.51+(held?0:4)+Math.sin(S.age*3+S.drift)*4;
 }else slope+=held?-6-3*S.heavy:8*S.heavy;
 if(slope>0&&S.tension<75)slope+=3*(State.E?.gust||0)*(S.sail||1)*clamp((75-S.tension)/15);
 if(gasp)slope+=34*gasp; // 最后挣扎：短暂把张力顶高一下
 // 洗鳃（8 类）：跃水甩头时短暂顶高张力，顺着卸力放线/松手即可，硬收容易断。
 const leap=S.leap>0?S.leap/LEAP_TIME:0,digging=S.dig>0;
 if(leap)slope+=30*leap;
 // 打桩（9/11 类）：贴底不动的持续拉力，硬顶很快会顶到卸力上限，得稳住竿尖慢慢磨。
 if(digging)slope+=11+7*S.load;
 // Soften only rising peak loads, leaving ordinary reeling and release unchanged.
 if(slope>0)slope*=1-.30*clamp((S.tension-70)/15);
 // 不主动放线时限制张力自然回落速度：回游、松手时张力平稳下滑，而不是一下掉一大截。
 if(slope<0&&feed<.08)slope=Math.max(slope,-(11+5*S.heavy));
 const raw=S.tension+dt*slope,cap=dragCap();
 // 鱼的拉力超过卸力设定时线杯打滑：张力封顶在卸力值，多出的力变成自动出线。
 // 主动收线（pull）时不打滑——猛冲时硬收线仍会把线绷断。
 // 若收线时把张力拉高到卸力值之上、随后松手，张力按有限速度回落到卸力值（约半秒），
 // 而不是一帧从八十多直接掉到卸力值，避免「不控线时张力突然下降一大截」。
 if(raw>cap&&pull<.08){
  const capped=S.tension<=cap+1e-6;
  const over=capped?raw-cap:Math.max(0,Math.min(raw-cap,dt*Math.max(0,slope)));
  S.tension=capped?cap:Math.max(cap,S.tension+Math.min(0,slope*dt)-dt*30);
  // 摩擦片打滑：软片出线更顺（slip 1.15），硬片出线更涩（0.8）；滑得越猛、片越薄越容易发烫。
  // 发热还随档位上限放大（绷得越紧摩擦越热），所以过热时「松一档」或换耐热硬片都管用。
  S.distance+=Math.min(over,4)*DRAG_SLIP*pd.slip*(G.cup?.smooth||1);
  S.padHeat=clamp((S.padHeat||0)+Math.max(0,over)/240*pd.heat*(dragLevels[dragIndex()].cap/62),0,1);
  if(S.lesson)S.padHeat=0;
  if(S.padHeat>=1){loseFish('摩擦片过热 · 换耐热硬片或松一档');return}
 }else{
  S.padHeat=Math.max(0,(S.padHeat||0)-dt*.2);
  S.tension=raw;
 }
 let gained=pull*(has(4)?1.25:1)*sp.speed*(1+((G.reel?.power||1)-1)*S.load)*(held?2.15:.62)/Math.pow(size,.8);
 // A controlled burst spends line and fish energy together. On the turn,
 // recover the paid-out line by winding while the fish swims in.
 const returnSpeed=.78+(S.dashSolved?1.25*S.load*(1-S.heavy*.6):0);
 // 及时顺势放线并稳住竿尖，能压住大鱼后半段的冲程。
 let drift=rush?(S.dashSolved ? .58*S.runForce+.28*S.runDrive : 1.12*S.runForce+1.2*S.runDrive)
  :relief?-returnSpeed:(held?.14:.42)*(.48+S.load);
 if(relief&&S.dashSolved)gained+=pull*S.load*(held?3.2+1.8*S.heavy:1.6-S.heavy);
 // D 大鱼回游：体力低于 20% 后主动向玩家方向游（越没力气游得越快），最后挣扎时短暂往外顶一下。
 if(weary)drift+=-weary*(.7+.45*S.load)+gasp*(1.1+.5*S.load);
 // 打桩：鱼既不被收近也不主动游走，只在绷紧时慢慢消耗体力；撑过打桩时段后恢复正常。
 if(digging){drift=Math.max(drift,.07+.14*S.load);gained*=.12}
 S.distance+=dt*(drift+feed*(rush?1.15:1.85)-gained*S.pole.haul);
 if(!checkLine(dt))return;
 const sweet=S.tension>=23&&S.tension<=74;
 if(held){
  if(!S.controlled){S.pulse=.85;fx.buzz(9)}
  S.controlled+=dt;S.noControl=0
 }else{S.noControl+=dt;S.controlled=0}
 if(rush){
  S.given+=dt*feed;
  // Let a player brace and give line in either order within the same run.
  if(held&&S.tension>=15&&S.tension<=82)S.braceTime+=dt;
  const tracked=Math.min(S.controlled,S.paceAge)>=Math.min(.55,S.runLength*.65)&&held;
  if(!S.dashSolved&&(tracked||S.given>S.runFeed&&S.braceTime>=.28*S.heavy&&S.tension>=15&&S.tension<=82)){
   S.dashSolved=true;S.pulse=1;fx.buzz(16)
  }
 }
 // 绿标在框内持续耗力，摇轮和控竿额外加速。
 let work=held?(sweet?5.8:3.4):0;
 if(held&&sweet){
  let drive=rush?feed*.83:pull;
  work+=(drive*(relief?20:16.4)+S.rodWork*3.6)*clamp(.65+S.controlled*.94,.65,1);
  // Once the fish turns, catch its new direction and wind under load.
  if(relief&&S.dashSolved&&S.heavy>0&&!S.countered&&S.aim*S.dir<0){
   S.turnWork+=dt*pull;
   if(S.turnWork>=.13&&S.controlled>=.16){
    S.countered=true;S.counterFlash=1;S.pulse=1;
    S.stamina=Math.max(Math.min(1,S.stamina),S.stamina-5*S.heavy*.6);
    S.distance-=.85*S.heavy;
    fx.audio('tick');fx.buzz([16,26,22])
   }
  }
  if(drive>.12)S.lastPull=S.age;
  S.rodWork=Math.max(0,S.rodWork-dt*1.2)
 }
 // 松手或线太松时不再回复鱼体力：整场遛鱼体力只减不增，停顿不会倒退力竭进度。
 // 猛冲结束后才可力竭，不强制手动放线。
 const floor=S.lesson&&S.lesson.turns<2?Math.min(35,S.stamina):rush?Math.min(3,S.stamina):0;
 if(S.lesson&&S.lesson.turns>=2)work*=1.6;
 if(work>0&&S.stamina>floor){
  S.stamina=Math.max(floor,S.stamina-dt*work*.45*S.pole.work/(size*S.endurance));
  S.spark=.8
 }
 if(S.stamina<.01){
  S.stamina=0;S.pulse=1;S.gasp=0;S.coast=0;S.leap=0;S.dig=0;
  // 力竭瞬间不改写张力：随后在 tickFight 里让张力平缓回落到安全区间，不再突然掉一大截。
  S.danger=0;S.slack=0;
  S.rushing=false;fx.audio('bite');fx.buzz([26,34,32]);
  S.notice=S.poleSkill==='spring'?'发条收线中':'力竭！转轮后松手靠惯性收线';S.noticeUntil=S.age+2
 }
 S.distance=Math.max(Math.min(S.initial,.85+.026*S.stamina),S.distance)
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
 const active=S.stamina>0&&!S.follow;
 const charge=active&&S.swim==='warn',run=active&&S.rushing,back=active&&S.swim==='return';
 const blend=1-Math.exp(-10*dt);
 // Keep tail beats continuous on acceleration and shorten the silhouette through a turn.
 S.tailTime+=dt*(!active?.32:charge?3.6:run?4.35:back?.85:1.25);
 S.facing+=clamp(S.dir-S.facing,-dt*8,dt*8);
 S.pitch=lerp(S.pitch,charge?.29:run?-.31:back?.39:0,blend);
 // 猛冲时浮漂被拖入水下（看不见浮标），不再向远岸/天空方向窜；回游后再浮起。
 S.surge=lerp(S.surge,charge?.012:back?.052:0,blend*.68);
 S.dive=lerp(S.dive||0,run?1:0,1-Math.exp(-(run?15:6.5)*dt));
 const side=clamp((S.fx-.5)*2.4-S.aim*.85+.32*S.dir,-1,1);
 S.bendSide=lerp(S.bendSide,Math.abs(side)<.24?Math.sign(S.bendSide):Math.sign(side),blend*.68);
 const state=waterRead(S);
 if(state==='tight'&&S.lastReading!=='tight'&&S.age>=S.creakAt){
  fx.audio('strain');fx.buzz([22,32,46]);S.creakAt=S.age+1.1
 }
 S.lastReading=state
}
function tickFight(dt){
 // 深线杯不能让放着不管的鱼无限等候。只在搏鱼时计时，控竿、摇轮或调卸力均重置。
 if(S.stamina>0&&!S.finished&&!S.swept){
  S.untended=fx.handsOff()&&Math.abs(S.command)<.05?(S.untended||0)+dt:0;
  if(!S.lesson&&S.untended>=60-1e-8){loseFish('脱钩了 · 太久没控竿');return}
  // 拖竿每次遭遇只判一次。
  if(!S.dragChecked&&!S.targeted&&S.fish.kg>=10&&S.untended>=3){
   S.dragChecked=true;
   if(Math.random()<.005){
    S.swept=.001;fx.clearControls();fx.audio('splash');fx.buzz([75,60,90]);
    fx.toast('大鱼拖走了竿！',1200)
   }
  }
 }
 if(S.swept){
  S.swept+=dt;
  if(S.swept>=1.5){loseHandRod();fx.releaseLine();fx.toast('钓竿丢失 · 可在商店补买',2400)}
  return
 }
 S.counterFlash=Math.max(0,S.counterFlash-dt*2.7);
 S.spark=Math.max(0,S.spark-dt*3.6);S.pulse=Math.max(0,S.pulse-dt*1.85);
 S.power=lerp(S.power,S.command,1-Math.exp(-17*dt));
 if(Math.abs(S.power)<.018)S.power=0;
 if(!S.stamina&&!S.finished)S.home=lerp(S.home,clamp((5-S.distance)/4.4),1-Math.exp(-8*dt));
 if(S.finished){
  S.finishTime+=dt;let k=clamp(S.finishTime/.66);
  S.distance=S.liftFrom*(1-k)**2;
  // 提鱼出水时张力平滑收回到松弛状态，不在一帧里骤降。
  S.tension=lerp(S.tension,14,1-Math.exp(-4.5*dt));
  if(k>=1){fx.land();return}
 }else if(S.stamina===0){
  // 力竭后张力按指数曲线缓慢回落/回升到安全区间（约 1 秒半回到 40 上下），
  // 不会像以前那样一两帧从七八十掉到二三十。
  S.tension=lerp(S.tension,34,1-Math.exp(-1.15*dt));S.fx=lerp(S.fx,.5,dt*.92);
  const G=gearNow(),reel=G.reel||{};
  // B 惯性收线：力竭后快速顺时针转轮，松手后渔轮靠惯性继续旋转。
  // 转得越快惯性越大（充到当前转速），鱼越重衰减越快，渔轮越好（收线×力量）惯性留得越久；
  // 逆时针倒转可以当刹车把惯性卸掉。
  let coast=S.coast||0;
  if(S.power>.02)coast=Math.max(coast,S.power);
  else if(S.power<-.05)coast=Math.max(0,coast+dt*S.power*2.4);
  if(coast>0){
   const reelQ=(reel.speed||1)*(reel.power||1);
   const tau=(.58+.44*reelQ)*(1-.40*S.load);
   coast*=Math.exp(-dt/tau);
   if(coast<.03)coast=0;
  }
  // 发条与手摇共用惯性和收线速度，反转制动，松手后重新接管。
  if(S.poleSkill==='spring'){
   coast=S.command<-.05||S.power<-.05?0:Math.max(coast,.66)
  }
  S.coast=coast;
  // A 力竭后加速收线：离船越远收得越快，靠近后逐步恢复正常速度（30m+ ×6、10m+ ×4、3m+ ×2、3m 内 ×1）。
  const boost=S.distance>30?6:S.distance>10?4:S.distance>3?2:1;
  const drive=Math.max(S.power,S.coast);
  const rate=(7.5-2.6*S.load)*(has(4)?1.25:1)*G.spool.speed*boost;
  S.distance=clamp(S.distance-dt*drive*rate,.6,S.lesson?12:S.maxDistance);
  if(S.distance<=.6&&(S.command>0||S.coast>.05))beginLift();
 }else if(!followFish(dt)){
  advanceFish(dt);pullFish(dt);
  if(current()!=='fight')return
 }
 // 出水以后停止推进水中的游动偏移，保留最后的接触位置。
 if(!S.finished)waterMotion(dt);
 fx.battleHUD()
}
return {beginBite,moveQTE,inZone,tapQTE,hookDamage,strike,finishLift,moveRod,pushLine,beginLift,tickFight,fishLoad,setFish,waterRead,advanceFish,pullFish,checkLine,missBite,dragCap,zoneCount,braced};
}

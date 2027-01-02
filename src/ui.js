// ui.js — 画面与主循环：画布上下文、HUD 同步、浮漂提示、上岸/挣脱面板、QTE 与战斗 HUD，
// 以及逐帧驱动 advanceKeys/tick/art.paint 的 drawFrame。规则在 rules.js / fight.js。
const scene=$('scene'),ctx=scene.getContext('2d',{alpha:false});
if(State.P.muted)audio.set(false);
let W=0,H=0,R=1,T=0,mainTimer=0,refreshBack=true,toastTimer=0,lastFrame=-1,lastClimate=-9;
const has=State.has,current=State.current;
function toast(text,ms=1850){
 const el=$('toast');
 clearTimeout(toastTimer);
 // 失败时只报原因，换装备的建议留给装配台。
 const lost=/断线了|钩被拉直|脱钩了|线杯见底|摩擦片过热/.test(text);
 el.dataset.tone=lost?'warn':'';
 el.innerHTML=lost?text.split(' · ')[0]:text;
 el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,ms)
}
function buzz(n){try{if(navigator.vibrate)navigator.vibrate(n)}catch{}}
function skyIcon(){return ({晴:'sun',阴天:'cloud',小雨:'rain',暴雨:'storm',小雪:'snow',大风:'wind'})[State.E.weather]||'sun'}
function showClimate(){
 let sym=skyIcon();
 const part=DayNight.phase();
 const moon=part==='夜晚'&&sym==='sun';
 const sky=moon?'<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M18 17A11 11 0 0 1 7 2a10.5 10.5 0 1 0 14 14z"/></svg>':icon(sym);
 $('climate').innerHTML=sky+'<span>'+State.E.season+' · '+part+' · '+State.E.weather+'</span>';
 $('location').setAttribute('aria-label',State.E.site+' · '+State.E.season+'季 · '+State.E.weather+' · '+part+'（中国时间 '+DayNight.clock()+'）· '+State.E.depth+' 米，切换地图');
}
function showCue(key,value,label){
 let el=$('tip');
 if(key==='distance')State.S.cueUntil=T+1.35;
 if(el.className!==key||key==='distance'){
 el.className=key;el.innerHTML=value;el.setAttribute('aria-label',label)
 }
 el.hidden=!key;
}
function sync(){
 let p=current(),ready=p==='ready',catching=p==='landed'||p==='escaped',fight=p==='fight';
 const rod=rodNow(),reel=rod.reel;
 $('hud').hidden=catching;$('landed').hidden=!catching;$('hud').dataset.phase=p;$('hud').dataset.rod=rod.key;
 LakeLesson.update();
 if(!catching)$('landed').removeAttribute('data-struggle');
 // 只有带线轮的手竿才显示线轮与摩擦片；姜太公之杆（竹竿）没有线轮，整局都不出现这两样 UI。
 const fishing=p==='waiting'||p==='approach'||p==='submerged';
 wheel.hidden=!reel||(!fight&&(!fishing||!!State.S.lesson));
 $('hudDrag').hidden=!reel||ready||!!State.S.lesson;
 $('hudBait').hidden=ready||!!State.S.lesson;
 // QTE 只属于提竿判定阶段：竹竿命中后直接从 bite 上岸（landed/escaped 会提前 return），这里必须先收起圆环。
 $('qte').hidden=p!=='bite';
 if(!fight){wheel.dataset.heat='';$('hudDrag').dataset.heat=''}
 spoolHUD();padHUD();demoWheel();dragHUD();
 if(catching){$('toast').hidden=true;$('rigHint').hidden=true;return}
 $('place').textContent=State.E.site;showClimate();
 const balance=hudBalance(State.P.coins);
 $('top').classList.toggle('longBalance',String(balance).length>=5);
 $('coins').innerHTML=icon('coin')+balance;
 $('coins').setAttribute('aria-label',localShop().name+'，余额 '+State.P.coins+' 鱼币');
 $('packBtn').innerHTML=icon('pack');
 $('settings').innerHTML=icon('cog');
 // 渔网上方不再显示数量数字；数量只保留在屏幕阅读器的 aria-label 里。
 $('basketBtn').setAttribute('aria-label','渔网，'+State.P.basket.length+' 条鱼');
 // 首次使用竹竿提醒长等待。装备提示只在抛竿前短暂出现。
 const hintEl=$('rigHint');
 const hint=ready?(State.targetFish!=null?'':reel?rigHint():!Rules.didCast?'愿者上钩':''):'';
 if(hintEl.textContent!==hint)hintEl.textContent=hint;
 hintEl.hidden=!hint;
 let b=ready?State.P.bait:State.S.castingBait;
 const quick=$('hudBait');
 quick.disabled=!ready&&p!=='waiting';
 quick.innerHTML=baitIcon(b);
 quick.setAttribute('aria-label','挂饵 · '+baitNames[b]+(b?'，剩余 '+State.P.stock[b]:''));

 $('pressure').hidden=!fight;
 $('advice').hidden=!fight;
 $('conditions').hidden=!ready;
 if(p==='bite')qteHUD();
 if(ready&&!State.S.lesson&&!State.P.total&&!Rules.didCast)showCue('intro','轻点抛竿','轻点水面抛竿');
 else showCue('','','');
 if(fight)battleHUD();
 const tags=[];
 const tag=(a,caption,svg)=>`<button data-act="${a}" aria-label="${caption}">${svg}</button>`;
 if(ready&&State.targetFish!=null)tags.push(tag('console','目标鱼种，点击更换',icon('hook')+species[State.targetFish].name));
 if(b===3)tags.push(tag('bag','活饵有巡查风险',icon('shield')));
 if(State.E.caught||State.E.perks.length)tags.push(tag('traits','鱼汛 '+State.E.caught%3+'/3，强化 '+State.E.perks.length,
   icon('shoal')+`<span class="pips">${[0,1,2].map(i=>`<i class="${i<State.E.caught%3?'on':''}"></i>`).join('')}</span>`+(State.E.perks.length?icon('spark')+State.E.perks.length:'')));
 $('conditions').innerHTML=tags.join('');
}
// 线轮缠线厚度直接表示余线：内径 20，满线厚 24.5，线越放越薄，余量 <3 米时转红。
// 缠线画在压线盘孔位之上、中心轴与摇把之下，外加描边与 5 道绕线纹，保证一眼能看出线量。
// 线杯配件改变满线厚度（look.full/thin）与线色（look.line/coil）：深杯更厚、细线浅杯更薄更白。
// 从抛竿入水起扣除已放出的线，提竿和抢钩时保留相同余量。
// 鱼线张力直接画在竿梢到浮漂的鱼线上（art.js rod：过紧/过松红、偏紧/偏松黄、正常绿），线轮只管余线厚度。
const SPOOL_INNER=20,SPOOL_MAX=24.5,SPOOL_MIN=2.5;
const SPOOL_COILS=[...document.querySelectorAll('#woundCoils circle')];
let spoolKey='';
function spoolHUD(){
 const s=State.S,fight=s.phase==='fight'&&s.maxDistance>0;
 const spool=gearNow().spool,look=spool.look,maxT=look.full||SPOOL_MAX,minT=look.thin||SPOOL_MIN;
 const wet=fight||(spool.capacity>0&&['waiting','approach','submerged','bite','hook'].includes(s.phase));
 const total=fight?s.maxDistance:spool.capacity;
 const left=wet?Math.max(0,total-s.distance):0;
 const frac=wet?clamp(left/total,0,1):1;
 const low=wet&&left<3;
 const thick=minT+(maxT-minT)*frac;
 const width=thick.toFixed(2),r=(SPOOL_INNER+thick/2).toFixed(2),edge=(SPOOL_INNER+thick-.7).toFixed(2);
 const back=(thick+1.8).toFixed(2);
 const line=look.line||'#ffe9ae',coil=look.coil||'#8a6a34';
 const label=wet?'线轮，余线约 '+left.toFixed(1)+' 米，顺时针收线，逆时针放线':'线轮，顺时针收线，逆时针放线';
 const key=[width,r,edge,back,low?1:0,line,coil,label].join('|');
 if(key===spoolKey)return;
 spoolKey=key;
 $('woundBack').setAttribute('stroke-width',back);
 $('woundBack').setAttribute('r',r);
 $('woundLine').setAttribute('stroke-width',width);
 $('woundLine').setAttribute('r',r);
 $('woundLine').setAttribute('stroke',line);
 $('woundEdge').setAttribute('r',edge);
 $('woundCoils').setAttribute('stroke-width',clamp(thick/22,.4,.95).toFixed(2));
 $('woundCoils').setAttribute('stroke',coil);
 SPOOL_COILS.forEach((c,i)=>c.setAttribute('r',(SPOOL_INNER+thick*(i+1)/(SPOOL_COILS.length+1)).toFixed(2)));
 wheel.toggleAttribute('data-low',low);
 wheel.setAttribute('aria-label',label);
}
// 摇轮旁露出的摩擦片垫片：颜色随装配的摩擦片变化；遛鱼打滑发烫时由 battleHUD 给 #wheel 标 data-heat。
let padKey='';
function padHUD(){
 const color=gearNow().pad.look.color||'#b98a4e';
 if(padKey===color)return;
 padKey=color;$('padWasher').setAttribute('fill',color);
}
// 钓鱼界面底部正中的摩擦片图标：画的就是当前装的这片（颜色随装配变），下方圆点表示它在自己档位里的第几档；
// 点一下换到这片能覆盖的下一档。打滑发烫时边框转黄再转红，和摇轮旁的垫片同步。
function padDisc(color){
 return '<svg viewBox="-18 -18 36 36" aria-hidden="true"><circle r="17" stroke="currentColor" fill="#102734"/>'+washerArt(rodNow().reel&&choice('pad')===1)+'</svg>'
}
function dragHUD(){
 const i=dragIndex(),dl=dragLevels[i],L=dragLevelsFor(),ni=nextDragIndex(),next=dragLevels[ni],color=gearNow().pad.look.color||'#b98a4e',pos=L.indexOf(i);
 const el=$('hudDrag'),key=i+'|'+ni+'|'+color;
 if(el.dataset.i===key)return;
 el.dataset.i=key;
 el.innerHTML=padDisc(color)+'<span class="padPips" aria-hidden="true">'+L.map((k,j)=>'<i class="'+(j<=pos?'on':'')+'"></i>').join('')+'</span>';
 el.setAttribute('aria-label','摩擦片卸力 '+dl.name+' '+dl.cap+'%，点按切到 '+next.name+' '+next.cap+'%');
}
// 顶部仪表读数：0–100，写进度条缩放与 aria-valuenow；返回取整后的读数。
function updateMeter(id,v){
 const el=$(id),p=Math.ceil(clamp(v,0,100));
 if(el.getAttribute('aria-valuenow')!==String(p)){
  el.firstElementChild.style.transform='scaleX('+p*.01+')';el.setAttribute('aria-valuenow',p)
 }
 return p
}
// 顶部显示左右控竿轨道；体力条在轨道上方一行，由控制台「开关 → 显示体力」独立控制（默认显示）。
// 鱼线张力直接画在竿梢到浮漂的鱼线上，见 art.js rod。
function battleHUD(){
 const S=State.S,tired=S.stamina===0,band=braceBand(S),held=Math.abs(S.aim-S.aimCenter)<=band,danger=S.tension>=84||S.tension<=15;
 const box=$('control'),pressure=$('pressure'),advice=$('advice'),energyRow=$('energyRow');
 const hudOn=!!S.lesson||State.P.showStamina!==false,energyOn=!!S.lesson||State.P.showEnergy!==false;
 wheel.hidden=!rodNow().reel||S.finished;
 spoolHUD();
 // 关闭「显示顶部控竿轨道」时隐藏轨道（鱼线变色仍在），靠竿尖金色箭头与蓄力前摇判断。
 // 鱼力竭或收鱼出水后整条顶部仪表（含体力条与外层 #pressure 圆角框）一起隐藏，不留空框在屏幕上。
 const live=!tired&&!S.follow&&!S.finished;
 pressure.hidden=!(live&&(hudOn||energyOn));
 box.hidden=!(live&&hudOn);
 energyRow.hidden=!energyOn;
 if(energyOn){
  const p=updateMeter('energy',S.stamina);
  $('energyVal').textContent=p+'%';
  energyRow.dataset.low=p<=25?'1':'';
 }
 box.dataset.dir=held?'ok':S.aim>S.aimCenter?'left':'right';
 const left=Math.max(-1,S.aimCenter-band),right=Math.min(1,S.aimCenter+band);
 $('zone').style.left=(left+1)*50+'%';
 $('zone').style.width=(right-left)*50+'%';
 $('rodPin').style.left=(S.aim+1)*50+'%';
 pressure.dataset.mode=tired?'finish':danger?'danger':'';
 // 摩擦片打滑积热：垫片发烫时摇轮旁垫片转红，贴近过热时给出提醒。
 const heat=clamp(S.padHeat||0,0,1),heatState=heat>=.72?'hot':heat>=.4?'warm':'';
 if(wheel.dataset.heat!==heatState)wheel.dataset.heat=heatState;
 const dragBtn=$('hudDrag');if(dragBtn.dataset.heat!==heatState)dragBtn.dataset.heat=heatState;
 // Only exceptional events interrupt the water view. Normal cues live on the rod.
 let msg='';
 if(S.follow)msg='大鱼抢钩 · 松手 1 秒';
 else if(tired&&S.poleSkill==='spring'&&(S.command<-.05||S.power<-.05))msg='暂停收线';
 else if(S.age<S.noticeUntil&&S.notice)msg=S.notice;
 else if(tired&&(S.coast||0)>.05)msg=S.poleSkill==='spring'?'发条收线中':'惯性收线中';
 else if(S.stamina>0&&S.maxDistance-S.distance<3)msg='余线不足 · 收线';
 else if(S.stamina>0&&heat>=.62)msg='摩擦片发烫';
 const tone=heat>=.62||S.maxDistance-S.distance<3?'amber':'';
 if(advice.dataset.tone!==tone)advice.dataset.tone=tone;
 if(advice.textContent!==msg)advice.textContent=msg;
 advice.hidden=!!S.lesson||!msg
}
// 上岸面板由规则层传入结果（record = 'max'/'min' 体重纪录；flee = 千分之一的随机脱手鱼），这里只负责排版。
// 挣扎时高亮入网操作，不在鱼获信息旁插入文字。
function recordCrown(record){
 if(record!=='max'&&record!=='min')return '';
 const large=record==='max',label=large?'个人最大':'个人最小';
 return `<span class="record ${record}" role="img" aria-label="${label}" title="${label}">
  <svg viewBox="0 0 32 28" aria-hidden="true" fill="currentColor">
   <path d="M2 7l8 6 6-10 6 10 8-6-4 14H6zM6 23h20v3H6z"/>
   <path d="M6 21L2 7l8 6 6-10-4 13zm20 0-5-5 9-9z" fill="#fff" opacity=".4"/>
   <circle cx="2.5" cy="7" r="2"/><circle cx="16" cy="3" r="2.4"/><circle cx="29.5" cy="7" r="2"/>
   <path d="${large?'M12 17l4-6 4 6z':'M12 12h8l-4 6z'}" fill="#30424b"/>
  </svg></span>`
}
function showLanded(f,record,flee){
 const sp=species[f.id],price=FishTrade.quote(f);
 $('landed').removeAttribute('data-struggle');
 const title=`<div class="title"><div class="stars" role="img" aria-label="${rarity[sp.rarity]}">${icon('star').repeat(sp.rarity+1)}</div>
 <h1>${sp.name}${recordCrown(record)}</h1>
 <div class="catchRank" role="img" aria-label="${bodyLabel(f)}">${bodyLabels.map((_,i)=>'<i class="'+(i<=FishTrade.gradeOf(f)?'on':'')+'"></i>').join('')}</div></div>`;
 // 随机脱手的鱼也先正常显示数值与放生/入网按钮：落到手里有 4 秒反应窗口，最后 1.5 秒按钮闪动提示，没点才会溜走。
 $('landed').innerHTML=title+`<div class="stats">
 <div class="values">
 <span aria-label="重量 ${f.kg} 千克">${f.kg.toFixed(2)} <small>kg</small></span>
 <span aria-label="${sp.reward?'放流奖励':'本地售价'} ${price} 鱼币">${cash(price)}</span></div>
 <div class="catchActions"><button class="letGo" data-act="releaseFish">${icon('waves')}放生</button><button class="primary hot" data-act="keep" aria-label="放入渔网">${icon('basket')}${State.S.netIndex!=null?'放回渔网':'放入渔网'}</button></div></div>`;
 if(State.S.lesson?.practice){
  $('landed').querySelector('.values').lastElementChild.remove();
  $('landed').querySelector('.catchActions').innerHTML=button('releaseFish',icon('waves')+'放生并结束练习','primary')
 }
}
function showEscape(){
 $('landed').removeAttribute('data-struggle');
 $('landed').innerHTML=`<div class="title" aria-label="鱼溜走了"><div class="stars">${icon("broken")}</div><h1>鱼溜走了</h1></div><div id="tipFree">${icon("tap")}</div>`
}
// 环形提竿判定（黎明杀机式）：金色指针绕深墨圆环顺时针转，环上的绿色弧段是判定区。
// 指针转进绿区时点击屏幕；绿区数量只由体重决定（小型 1、中型 2、大型 3），每轮随机摆放。
const Q_R=38,Q_C=2*Math.PI*Q_R;
let qteZones=0;
function qteHUD(){
 const q=State.S.q;if(!q)return;
 const need=q.need||1,win=Fight.inZone();
 const miss=State.S.age<q.blocked,power=clamp(q.power||0,0,1);
 const steps=$('qSteps');
 if(+steps.dataset.need!==need){
  steps.dataset.need=need;
  steps.querySelectorAll(':scope>i').forEach(el=>el.remove());
  const bar=steps.querySelector('#qPower');
  for(let i=0;i<need;i++)bar.before(document.createElement('i'));
 }
 const zones=$('qZones');
 if(qteZones!==q.count){
  qteZones=q.count;zones.textContent='';
  for(let i=0;i<q.count;i++){
   const c=document.createElementNS('http://www.w3.org/2000/svg','circle');
   c.setAttribute('class','q-zone');c.setAttribute('cx',50);c.setAttribute('cy',50);c.setAttribute('r',Q_R);
   zones.appendChild(c);
  }
 }
 [...zones.children].forEach((el,i)=>{
  const c=q.zones[i]??0,len=Math.max(.001,2*q.half)*Q_C;
  el.setAttribute('stroke-dasharray',len.toFixed(2)+' '+(Q_C-len+.6).toFixed(2));
  el.setAttribute('stroke-dashoffset',(-(c-q.half)*Q_C).toFixed(2));
 });
 $('qNeedle').setAttribute('transform','rotate('+(q.turn*360).toFixed(2)+' 50 50)');
 $('qClock').style.setProperty('--left',clamp(1-State.S.age/State.S.limit));
 $('qte').dataset.state=miss?'miss':win?'in':'seek';
 const lit=q.hits;
 [...steps.children].forEach((el,i)=>el.tagName==='I'&&el.classList.toggle('hit',i<lit));
 $('qPower').firstElementChild.style.transform='scaleX('+power.toFixed(2)+')';
}
function sizeScene(){
 let box=$('game').getBoundingClientRect();W=box.width;H=box.height;R=Math.min(2,window.devicePixelRatio||1,Math.sqrt(1650000/(W*H)));
 scene.width=Math.round(W*R);scene.height=Math.round(H*R);refreshBack=true;
}
// 手机浏览器切到后台会回收画布内容（湖景和船头的缓存画布变空白）：
// 回到前台、上下文恢复时丢掉缓存并强制重绘，桌面端的模糊背景也会跟着重画。
function resumeScene(){
 art.reset();drawLake.invalidate();lastFrame=-1;mainTimer=-1;sizeScene();
}
scene.addEventListener('contextlost',e=>{e.preventDefault();art.reset();drawLake.invalidate()});
scene.addEventListener('contextrestored',()=>{art.reset();drawLake.invalidate();refreshBack=true;lastFrame=-1;mainTimer=-1});
function drawFrame(now){
 requestAnimationFrame(drawFrame);if(document.hidden)return;
 const gap=now-lastFrame,casting=current()==='casting';
 const throwing=casting||current()==='waiting'&&State.S.landing&&State.S.age<.43;
 const fast=State.S.feedAge<.4||State.S.stow&&State.S.age<.42||['fight','approach','submerged','bite','landed'].includes(current());
 // 甩竿和入水短暂跟随屏幕刷新，避免 75/90 Hz 设备每隔一帧才画一次。
 if(gap<(bookPreview?31:page?48:throwing?0:fast?14:31))return;
 // 点击前待机的空档不计入起手，偶发长帧也不直接越过整个前甩动作。
 const maxStep=casting?(State.S.age===0?1/60:.05):.12;
 const dt=lastFrame<0?0:Math.min(maxStep,gap*.001);lastFrame=now;T+=dt;
 if(!page)advanceKeys(dt);
 tick(dt);idleReel(dt);
 if(State.S.lesson)LakeLesson.update();
 // 收竿待机或抛竿等鱼、且手/线轮/方向键都没在操作时才算空置，交给音频层慢放纯音乐。
 // 竹竿没有假口，等鱼全程处于 waiting，只有真口（approach/submerged）才中断闲置音乐。
 const ph=current(),musicIdle=(ph==='ready'||ph==='waiting')&&!finger&&!reelFinger&&!heldKeys.size;
 audio.update(T,State.E.rain,musicIdle,State.E.shoal||0,State.E.odd||0,State.E,ph==='approach'||ph==='submerged'||ph==='bite'||ph==='hook');
 // 白天/黑夜按中国时间实时走：跨过时段边界时刷新左上角的气候标签。
 if(T-lastClimate>2){lastClimate=T;if(!$('hud').hidden&&!page)showClimate()}
 if(!page||bookPreview||refreshBack||now-mainTimer>=160){
  art.paint(ctx,W,H,R,bookPreview||State.S,T,State.E);mainTimer=now;
  if(refreshBack){let bg=$('backdrop');bg.hidden=window.innerWidth<=W+1;if(!bg.hidden){bg.width=160;bg.height=200;bg.getContext('2d').drawImage(scene,0,0,160,200)}refreshBack=false}
 }
  if(!$('hud').hidden&&!page){
   if($('tip').className==='distance'&&State.S.cueUntil<T)$('tip').hidden=true;
  }
  if(current()==='landed'){
   const el=$('landed'),st=!State.S.slip&&State.S.struggleAt!=null&&State.S.age>=State.S.struggleAt?'1':'';
   if(el.dataset.struggle!==st)el.dataset.struggle=st;
  }
}

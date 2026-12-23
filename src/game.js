const scene=$('scene'),ctx=scene.getContext('2d',{alpha:false});
if(State.P.muted)audio.set(false);
let W=0,H=0,R=1,T=0,mainTimer=0,refreshBack=true,toastTimer=0;
const has=State.has,current=State.current;
function toast(text,ms=1850){clearTimeout(toastTimer);$('toast').innerHTML=text;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,ms)}
function buzz(n){try{if(navigator.vibrate)navigator.vibrate(n)}catch{}}
function resetState(aim=0){
 clearControls();
 for(const k of Object.keys(State.S))delete State.S[k];
 Object.assign(State.S,{phase:'ready',age:0,aim,target:aim,fx:.5,dir:1,fish:null,distance:9,initial:9,tension:0,tries:0,limit:0,castingBait:0,feedAge:1,feedForce:0,follow:0,chased:false});
}
function enter(kind,seed=randomSeed()){
 let season=cnSeason();
 State.E={seed,season,kind,site:spots[kind][seed%5],cloud:0,rain:0,weather:'晴',played:0,nextCheck:15,nextFee:60,caught:0,perks:[],poor:kind===2&&seeded(seed+11)<.09,depth:(1.6+seeded(seed+55)*4.7).toFixed(1)};
 resetState();refreshBack=true;sync();
}
function showClimate(){
 let sym=State.E.weather==='晴'?'sun':State.E.weather==='多云'?'cloud':State.E.season==='冬'?'snow':'rain';
 $('climate').innerHTML=icon(sym);$('location').setAttribute('aria-label',State.E.site+' · '+State.E.season+'季 · '+State.E.weather+' · '+State.E.depth+' 米，切换钓场');
}
function phase(p,limit=0){
 if(p==='submerged'||p==='fight'||p==='landed'||p==='escaped')clearControls();State.S.phase=p;State.S.age=0;State.S.limit=limit;sync();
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
 $('hud').hidden=catching;$('landed').hidden=!catching;$('hud').dataset.phase=p;
 wheel.hidden=!(fight||p==='waiting'||p==='approach'||p==='submerged');
 if(catching){$('toast').hidden=true;return}
 $('place').innerHTML=icon('pin');showClimate();
 $('coins').innerHTML=icon('coin')+State.P.coins;
 $('coins').setAttribute('aria-label','渔具店，余额 '+State.P.coins);
 $('sound').innerHTML=icon(audio.on?'sound':'mute');$('sound').setAttribute('aria-pressed',audio.on);$('help').innerHTML=icon('help');
 $('basketLabel').textContent=State.P.basket.length||'';$('basketLabel').hidden=!State.P.basket.length;
 $('basketBtn').setAttribute('aria-label','鱼篮，'+State.P.basket.length+' 条鱼');
 let b=ready?State.P.bait:State.S.castingBait;
 $('qte').hidden=p!=='bite';
 $('advice').hidden=!fight;
 $('conditions').hidden=!ready;
 if(p==='bite')qteHUD();
 if(ready&&!State.P.total&&!didCast)showCue('intro',icon('tap'),'轻点水面抛竿');
 else showCue('','','');
 if(fight)battleHUD();
 const tags=[];
 const tag=(a,caption,svg)=>`<button data-act="${a}" aria-label="${caption}">${svg}</button>`;
 if(State.E.kind===1||b===3)tags.push(tag('map','有巡查风险',icon('shield')));
 if(State.E.kind===2)tags.push(tag('map','每分钟 5 币',icon('clock')+cash('−5')));
 if(State.E.caught||State.E.perks.length)tags.push(tag('traits','鱼汛 '+State.E.caught%3+'/3，强化 '+State.E.perks.length,
   icon('fish')+`<span class="pips">${[0,1,2].map(i=>`<i class="${i<State.E.caught%3?'on':''}"></i>`).join('')}</span>`+(State.E.perks.length?icon('spark')+State.E.perks.length:'')));
 $('conditions').innerHTML=tags.join('');
}
function battleHUD(){
 wheel.hidden=State.S.finished;
 const advice=$('advice');
 // Only exceptional events interrupt the water view. Normal cues live on the rod.
 let msg='';
 if(State.S.follow)msg='大鱼追来 · 松手 1 秒换钓';
 else if(State.S.age<State.S.noticeUntil&&State.S.notice&&State.S.notice!=='完美提竿！')msg=State.S.notice;
 else if(State.S.stamina>0&&State.S.maxDistance-State.S.distance<3)msg='余线不足 3 米';
 if(advice.textContent!==msg)advice.textContent=msg;
 advice.hidden=!msg
}
function weather(dt){
 let a=State.E.played/39,i=Math.floor(a),f=clamp((a-i-.47)/.53);f=f*f*(3-2*f);
 const sample=j=>{if(!j)return 0;let n=seeded(State.E.seed+j*307);if(j===1)return n>.4?2:1;if(j%4===0)return 0;return n<.23?0:n<({春:.52,夏:.48,秋:.68,冬:.6}[State.E.season])?1:2};
 let l=sample(i),r=sample(i+1);
 State.E.cloud=lerp([0,.64,1][l],[0,.64,1][r],f);State.E.rain=lerp(l===2?1:0,r===2?1:0,f);
 let v=State.E.rain>.23?(State.E.season==='冬'?'小雪':'小雨'):State.E.cloud>.25?'多云':'晴';if(v!==State.E.weather){State.E.weather=v;showClimate()}
}
function fishPool(){return species.map((sp,id)=>id).filter(i=>species[i].seasons.includes(State.E.season)&&species[i].sites.includes(State.E.kind))}
function chooseFish(b){
 let ids=fishPool(),weights=ids.map(id=>{
 let f=species[id],scale=[[1,.59,.108,.013],[1,1.32,.85,.095],[1,1.06,.55,.06]][State.E.kind][f.rarity];
 return scale*(b===f.bait?2.1:1)*(id===7&&has(3)?6:1)*(State.E.depth>4&&f.rarity>0?1.15:1)
 });
 let n=Math.random()*weights.reduce((a,v)=>a+v,0);return ids.find((id,i)=>(n-=weights[i])<0)??ids[0];
}
function makeFish(id,min=0){
 let f=species[id],v=+Math.min(f.max,Math.max(min, f.min+(f.max-f.min)*Math.random()**(has(7)?1.5:State.E.kind===2?2.25:3))).toFixed(2);
 return {id,kg:v,price:Math.max(1,Math.round(v*f.price*(has(6)?1.3:1)))}
}
let didCast=false;
function cast(){
 if(page||current()!=='ready')return;
 if(State.P.basket.length>=32){openPage('basket');toast(icon('basket')+'32 / 32 '+icon('warn'));return}
 if(State.P.bait&&State.P.stock[State.P.bait]<=0)State.P.bait=0;
 $('toast').hidden=true;didCast=true;State.S.castingBait=State.P.bait;if(State.P.bait)State.P.stock[State.P.bait]--;
 State.S.target=State.S.aim;State.S.fx=.5+State.S.target*.28;State.S.distance=7+Number(State.E.depth)*.54;State.S.initial=State.S.distance;State.S.tries=0;
 if(State.S.stow)State.S.stow.start=State.S.age;
 State.save();audio.play('pickup');phase('casting',.82)
}
function waitFish(){
 State.S.landing=current()==='casting';
 State.S.resurface=Motion.floatDip(State.S);
 const delay=(1.7+Math.random()*2.4)*(State.S.castingBait===3?.56:1)*(has(0)?.65:1)*(State.E.poor?3.7:1);
 phase('waiting',!State.P.total&&!State.S.tries?1.65:delay);
 if(!State.P.total&&!State.S.tries)showCue('watch','浮漂轻顿两次，沉没后点水面','等浮漂完全沉没再点水面提竿')
}
function approach(){
 let id=chooseFish(State.S.castingBait),f=species[id],b=State.S.castingBait;
 let chance=(f.chance+(b===f.bait?13:0)+(b===3?20:0)+(State.P.hook?9:0)+(has(0)?9:0))/100;
 State.S.tries++;State.S.willBite=(!State.P.total&&State.S.tries===1)||State.S.tries>=3||Math.random()<chance;
 State.S.fish=makeFish(id);
 phase('approach',State.S.willBite?1.87+Math.random()*.34-.35*fishLoad(State.S.fish):.73)
}
function takeFloat(){
 const windowTime=State.P.total?1.07-.36*fishLoad(State.S.fish):1.4;
 phase('submerged',windowTime+(has(5)?1.2:0));
 audio.play('plop');buzz(24)
}
function releaseLine(msg){
 const stow=current()==='waiting'||current()==='approach'?
  {target:State.S.target,depth:.49+clamp((State.S.initial-State.S.distance)*.011,-.072,.082)}:null;
 resetState(State.S.aim);State.S.stow=stow;
 if(State.P.bait&&!State.P.stock[State.P.bait])State.P.bait=0;State.save();sync();if(msg)toast(msg)
}
function land(){
 if(current()!=='fight'||State.S.stamina!==0||!State.S.finished||State.S.finishTime<.66)return;
 let f=State.S.fish,sp=species[f.id];State.S.distance=0;
 let flee=Math.random()<.002+.012*clamp(f.kg/18);
 State.S.slip=flee;
 phase('landed');audio.play('land');buzz([34,48,60]);
 let record=!State.P.records[f.id]||State.P.records[f.id]<f.kg;
 $('landed').innerHTML=`<div class="title"><div class="stars" role="img" aria-label="${rarity[sp.rarity]}">${icon('star').repeat(sp.rarity+1)}</div>
 <h1>${sp.name}${record&&!flee?badge('trophy','个人纪录'):''}</h1></div>
 <div class="stats"><div class="values" data-size="${bodyTier(f)}"><b>${bodyLabel(f)}</b><span aria-label="重量 ${f.kg} 千克">${icon('weight')}${f.kg.toFixed(2)} <small>kg</small></span><span aria-label="预计售价 ${f.price} 币">${cash(f.price)}</span></div>
 <button class="primary" data-act="keep" aria-label="放入鱼篮" ${flee?'disabled':''}>${icon(flee?'waves':'stash')}</button></div>`
}
function showEscape(){
 $('landed').innerHTML=`<div class="title" aria-label="鱼挣脱了"><div class="stars">${icon("broken")}</div><h1>鱼挣脱了</h1></div><div id="tipFree">${icon("tap")}</div>`
}
function keep(){
 if(current()!=='landed'||State.S.slip)return;
 let f=State.S.fish;State.P.records[f.id]=Math.max(State.P.records[f.id]||0,f.kg);State.P.basket.unshift(f);State.P.total++;State.E.caught++;
 releaseLine();if(State.E.caught%3===0&&State.E.perks.length<traits.length)offerTraits();
}


function encounter(){
 let live=State.S.castingBait===3&&current()!=='ready';
 if(current()==='landed'||current()==='escaped'||(State.E.kind!==1&&!live))return;
 let risk=(State.E.kind===1?clamp(.012+State.E.played*.00043,0,.135):0)+(live?.105:0);
 if(Math.random()>=risk)return;
 let count=State.P.basket.length,cost=Math.min(State.P.coins,live?55:35);
 State.P.coins-=cost;State.P.rod=0;State.P.hook=0;State.P.bag['润滑油']=0;State.P.bag['韧线纤维']=0;
 if(State.E.kind===1)State.P.basket=[];
 if(live)State.P.stock[3]=0;
 State.P.bait=0;State.save();enter(0);audio.play('snap');
 openPage('notice',icon('shield')+' 巡查　'+cash('−'+cost)+'<br>'+icon('rod')+icon('hook')+(live?icon('worm'):'')+(count&&!State.P.basket.length?icon('basket')+' × '+count:'')+' 已没收')
}
function tick(dt){
 if(page)return;
 State.S.age+=dt;State.S.feedAge+=dt;
 State.S.crankGrip=clamp((State.S.crankGrip||0)+dt*(T<State.S.crankUntil?8:-5));
 if(current()==='casting'&&State.S.age>=.34&&State.S.age-dt<.34)audio.play('cast');
 if(current()==='landed'&&State.S.slip&&State.S.age>1.4){phase('escaped');audio.play('splash');showEscape();return}
 if(current()==='landed'||current()==='escaped')return;
 State.E.played+=dt;weather(dt);
 if(State.E.kind===2&&State.E.played>=State.E.nextFee){
 if(State.P.coins<5){enter(0);openPage('notice','余额不足，已返回野钓区。');return}
 State.E.nextFee+=60;State.P.coins-=5;State.save();sync();toast(icon('clock')+cash('−5'))
 }
 if(State.E.played>=State.E.nextCheck){State.E.nextCheck+=15;encounter();if(page)return}
 if(current()==='fight'){tickFight(dt);return}
 if(current()==='approach'&&State.S.willBite){
  for(const at of Motion.dipBeats)if(State.S.age-dt<at*State.S.limit&&State.S.age>=at*State.S.limit)audio.play('dip')
 }
 if(current()==='bite')moveQTE(dt);
 if(State.S.age<State.S.limit)return;
 switch(current()){
 case 'casting':State.S.stow=null;audio.play('plop');waitFish();break;
 case 'waiting':approach();break;
 case 'approach':
 if(!State.S.willBite){waitFish();break}
 takeFloat();break;
 case 'submerged':missBite('提竿晚了');break;
 case 'bite':missBite('没钩稳');break;
 }
}
function sizeScene(){
 let box=$('game').getBoundingClientRect();W=box.width;H=box.height;R=Math.min(2,window.devicePixelRatio||1,Math.sqrt(1650000/(W*H)));
 scene.width=Math.round(W*R);scene.height=Math.round(H*R);refreshBack=true;
}
let lastFrame=-1;
function drawFrame(now){
 requestAnimationFrame(drawFrame);if(document.hidden)return;
 let gap=now-lastFrame,fast=State.S.feedAge<.4||State.S.stow&&State.S.age<.42||['fight','casting','approach','submerged','bite','landed'].includes(current());
 if(gap<(bookPreview?31:page?48:fast?14:31))return;
 let dt=lastFrame<0?0:Math.min(.12,gap*.001);lastFrame=now;T+=dt;
 if(!page)advanceKeys(dt);
 tick(dt);audio.update(T,State.E.rain);
 if(!page||bookPreview||refreshBack||now-mainTimer>=160){
 art.paint(ctx,W,H,R,bookPreview||State.S,T,State.E);mainTimer=now;
 if(refreshBack){let bg=$('backdrop');bg.hidden=window.innerWidth<=W+1;if(!bg.hidden){bg.width=160;bg.height=200;bg.getContext('2d').drawImage(scene,0,0,160,200)}refreshBack=false}
 }
  if(!$('hud').hidden&&!page){
   if($('tip').className==='distance'&&State.S.cueUntil<T)$('tip').hidden=true;
 }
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

// ---- 战斗引擎接线：规则全部在 fight.js；这里提供副作用与跨模块查询 ----
const Fight=createFight({
 inPage:()=>!!page,
 handsOff:()=>!finger&&!reelFinger,
 clearControls,buzz,toast,phase,releaseLine,land,waitFish,fishPool,makeFish,qteHUD,battleHUD,
 audio:n=>audio.play(n),
 hideToast:()=>{$('toast').hidden=true},
});
// 兼容旧调用点的薄委托，输入层与规则层仍按这些名字调用。
function beginBite(){Fight.beginBite()}
function moveQTE(dt){Fight.moveQTE(dt)}
function flick(d){Fight.flick(d)}
function strike(){Fight.strike()}
function moveRod(x){Fight.moveRod(x)}
function pushLine(power){Fight.pushLine(power)}
function beginLift(){Fight.beginLift()}
function tickFight(dt){Fight.tickFight(dt)}
function fishLoad(f){return Fight.fishLoad(f)}
function missBite(reason){Fight.missBite(reason)}

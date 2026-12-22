const $=id=>document.getElementById(id),scene=$('scene'),ctx=scene.getContext('2d',{alpha:false});
const icons={
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0z"/><circle cx="12" cy="10" r="2.8"/>',
 down:'<path d="m6 9 6 6 6-6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 sun:'<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 cloud:'<path d="M6 17a4 4 0 110-8 6 6 0 0111.8-1A4.5 4.5 0 0118 17z"/>',
 rain:'<path d="M6 15a4 4 0 010-8 6 6 0 0111.8 0A4 4 0 0118 15zM7 18l-1 2m6-2-1 3m6-3-1 2"/>',
 snow:'<path d="M12 2v20M3 7l18 10M3 17 21 7M8 4l4 3 4-3m-8 16 4-3 4 3M3 11l4-2-1-4m12 14-1-4 4-2M6 19l1-4-4-2M18 5l-1 4 4 2"/>',
 help:'<path d="M7.7 8a4.3 4.3 0 118 2.2c-1 1.95-3.7 1.85-3.7 4.8"/><circle cx="12" cy="19" r=".6" fill="currentColor"/>',
 coin:'<circle cx="12" cy="12" r="10.6" fill="#ffca5b" stroke="#ffeaa8" stroke-width="1.4"/><circle cx="12" cy="12" r="7.5" stroke="#c47a21" stroke-width="1.3"/><path fill="#b57322" stroke="none" d="M8.5 8.5h7v7h-7z"/>',
 bait:'<path d="M5 19C2 16 3 9 7 9s3 6 6 6 1-8 4-10 6 2 3 5M6 4l3 1m-5 0-2 2"/><circle cx="5" cy="18" r="1"/>',
 cast:'<path d="M15 4v11a6 6 0 11-12 0v-4l4 4"/><circle cx="15" cy="4" r="2.1"/><path d="m19 9 2 2m-2 3 2 2"/>',
 basket:'<path d="M3 9h18l-2 11H5L3 9zM6 9a6 6 0 0112 0M9 13v3m6-3v3"/>',
 store:'<path d="M4 12v9h16v-9M2 10l3-7h14l3 7q-2.5 4-5 0-2.5 4-5 0-2.5 4-5 0-2.5 4-5 0zM9 21v-6h6v6"/>',
 book:'<path d="M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15"/>',
 bowl:'<path d="M2 11h20q-2 9-10 9T2 11zM13 10l7-8M5 7h4M7 5v4"/>',
 gear:'<path d="M4 19L17 6l4-1-1 4L7 22zM5 4l3 3m-6 4h4M12 2v4"/>',
 fish:'<path d="M6 12Q14 1 22 12 14 23 6 12zM6 12 2 8v8z"/><circle cx="17" cy="11" r=".7"/>'
};
const icon=(n)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</svg>`;
const cash=n=>`<span class="cash">${icon('coin')}${n}</span>`;
const rarity=['常见','少见','稀有','传说'],baitNames=['麦香饵','玉米饵','鲜虾饵','活饵'],siteNames=['野钓区','保护区域','收费钓场'];
const spots=[['松影湾','听泉渡','映霞湾','青石滩','杉溪口'],['鹤鸣洲','鹿隐湖','月牙汀','白鹭湾','雾岚岛'],['碧波塘','竹溪苑','云湖场','镜水湾','金泉塘']];
const traits=[
 ['聚鱼窝','缩短等鱼时间，偏食鱼更容易咬钩。'],
 ['大鱼追食','小鱼引来大鱼时，松手 1 秒换钓。'],
 ['强韧鱼线','收线时张力增长减少 25%。'],
 ['黄金水色','金色鲤鱼出现权重变为原来的 6 倍。'],
 ['顺滑线轮','收线速度提高 25%。'],
 ['观漂心得','咬钩时多留 1.2 秒提竿。'],
 ['丰收','本钓点新钓到的鱼估价提高 30%。'],
 ['深水钓法','更容易遇到体型大的鱼。']
];
let saveOK=true;
const blank=()=>({coins:100,stock:[0,4,2,1],bait:0,bag:{'麦粉':3,'玉米粉':2,'虾粉':1,'秘制香料':0,'韧线纤维':0,'润滑油':0},rod:0,hook:0,basket:[],records:{},total:0,muted:false});
let P=blank();try{let p=JSON.parse(localStorage.getItem('lake-v3'));if(p&&Array.isArray(p.basket)&&p.bag&&p.stock)P={...P,...p}}catch{saveOK=false}
function save(){try{localStorage.setItem('lake-v3',JSON.stringify(P))}catch{saveOK=false}}
if(P.muted)audio.set(false);
function randomSeed(){return Math.floor(Math.random()*900000)+100000}
function seeded(n){n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return ((n^n>>>16)>>>0)/4294967296}
function cnSeason(){let m=new Date(Date.now()+8*3600000).getUTCMonth()+1;return ['冬','春','夏','秋'][Math.floor(m%12/3)]}
let W=0,H=0,R=1,T=0,E,S,page='',pageArg,mainTimer=0,refreshBack=true,toastTimer=0;
const has=i=>E.perks.includes(i),current=()=>S.phase;
function toast(text,ms=1850){clearTimeout(toastTimer);$('toast').innerHTML=text;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,ms)}
function buzz(n){try{if(navigator.vibrate)navigator.vibrate(n)}catch{}}
function resetState(aim=0){
 clearControls();
 S={phase:'ready',age:0,aim,target:aim,fx:.5,dir:1,fish:null,distance:9,initial:9,tension:0,tries:0,limit:0,castingBait:0,feedAge:1,feedForce:0,follow:0,chased:false};
}
function enter(kind,seed=randomSeed()){
 let season=cnSeason();
 E={seed,season,kind,site:spots[kind][seed%5],cloud:0,rain:0,weather:'晴',played:0,nextCheck:15,nextFee:60,caught:0,perks:[],poor:kind===2&&seeded(seed+11)<.09,depth:(1.6+seeded(seed+55)*4.7).toFixed(1)};
 resetState();refreshBack=true;sync();
}
function showClimate(){
 let sym=E.weather==='晴'?'sun':E.weather==='多云'?'cloud':E.season==='冬'?'snow':'rain';
 $('climate').innerHTML=icon(sym);$('location').setAttribute('aria-label',E.site+' · '+E.season+'季 · '+E.weather+' · '+E.depth+' 米，切换钓场');
}
function phase(p,limit=0){
 if(p==='fight'||p==='landed'||p==='escaped')clearControls();S.phase=p;S.age=0;S.limit=limit;sync();
}
function showCue(key,value,label){
 let el=$('tip');
 if(key==='distance')S.cueUntil=T+1.35;
 if(el.className!==key||key==='distance'){
 el.className=key;el.innerHTML=value;el.setAttribute('aria-label',label)
 }
 el.hidden=!key;
}
function sync(){
 let p=current(),ready=p==='ready',catching=p==='landed'||p==='escaped',fight=p==='fight';
 $('hud').hidden=catching;$('landed').hidden=!catching;$('hud').dataset.phase=p;
 wheel.hidden=!(fight||p==='waiting'||p==='approach');
 if(!fight)wheel.dataset.action='';
 if(catching){$('toast').hidden=true;return}
 $('place').innerHTML=icon('pin');showClimate();
 $('coins').innerHTML=icon('coin')+P.coins;
 $('coins').setAttribute('aria-label','渔具店，余额 '+P.coins);
 $('sound').innerHTML=icon(audio.on?'sound':'mute');$('sound').setAttribute('aria-pressed',audio.on);$('help').innerHTML=icon('help');
 $('basketLabel').textContent=P.basket.length||'';$('basketLabel').hidden=!P.basket.length;
 $('basketBtn').setAttribute('aria-label','鱼篮，'+P.basket.length+' 条鱼');
 let b=ready?P.bait:S.castingBait;
 $('qte').hidden=p!=='bite';
 $('pressure').hidden=$('control').hidden=$('advice').hidden=!fight;
 $('conditions').hidden=!ready;
 if(p==='bite')qteHUD();
 if(ready&&!P.total&&!didCast)showCue('intro',icon('tap'),'轻点水面抛竿');
 else showCue('','','');
 if(fight)battleHUD();
 const tags=[];
 const tag=(a,caption,svg)=>`<button data-act="${a}" aria-label="${caption}">${svg}</button>`;
 if(E.kind===1||b===3)tags.push(tag('map','有巡查风险',icon('shield')));
 if(E.kind===2)tags.push(tag('map','每分钟 5 币',icon('clock')+cash('−5')));
 if(E.caught||E.perks.length)tags.push(tag('traits','鱼汛 '+E.caught%3+'/3，强化 '+E.perks.length,
   icon('fish')+`<span class="pips">${[0,1,2].map(i=>`<i class="${i<E.caught%3?'on':''}"></i>`).join('')}</span>`+(E.perks.length?icon('spark')+E.perks.length:'')));
 $('conditions').innerHTML=tags.join('');
}
function battleHUD(){
 const tired=S.stamina===0,near=tired&&S.distance<=1.6;
 const held=braced(),danger=S.tension>=84||S.tension<=15;
 const box=$('control'),advice=$('advice');
 box.hidden=tired||!!S.follow;
 wheel.hidden=S.finished;
 box.dataset.dir=held?'ok':S.aim>S.aimCenter?'left':'right';
 $('zone').style.left=(S.aimCenter+1-S.band)*50+'%';
 $('zone').style.width=S.band*100+'%';
 $('rodPin').style.left=(S.aim+1)*50+'%';
 const read=waterRead(S),first=!P.total;
 const act=read==='tight'||read==='run'?'feed':['wind','slack','land'].includes(read)?'haul':'';
 let msg='',urgency='';
 if(S.finished){msg=''}
 else if(tired){msg=near?'继续收线或点水面':'力竭 · 收鱼'}
 else if(S.follow){msg='大鱼追来 · 松手 1 秒换钓'}
 else if(read==='tight'){msg='线紧 · 放线';urgency='red'}
 else if(read==='slack'){msg='线松 · 收线';urgency='red'}
 else if(read==='run'&&first){msg='猛冲 · 放线';urgency='amber'}
 else if(read==='charge'&&first){msg='蓄力 · 停转';urgency='amber'}
 else if(S.age<S.noticeUntil&&S.notice==='大鱼抢钩！')msg=S.notice;
 else if(first&&!held&&S.swim==='pull'&&S.noControl>.55)msg='顺着竿尖箭头横拖';
 else if(first&&read==='wind'&&S.swim==='return')msg='回游 · 收线';
 else if(!S.heldRuns&&S.stamina<=8&&S.swim==='pull')msg='等猛冲时放线';
 if(advice.textContent!==msg)advice.textContent=msg;
 advice.hidden=!msg;advice.dataset.tone=urgency;
 if(wheel.dataset.action!==act)wheel.dataset.action=act;
 $('pressure').dataset.mode=tired?'finish':danger?'danger':'';
 const left=S.maxDistance-S.distance;
 const dist=(S.distance>1.6&&S.distance<1.65?'1.7':S.distance.toFixed(1))+' m';
 const remains=left<4&&!tired?'余 '+Math.max(0,left).toFixed(1)+' m':'';
 if($('range').textContent!==dist)$('range').textContent=dist;
 if($('spare').textContent!==remains)$('spare').textContent=remains;
 updateMeter('energy',S.stamina);
 updateMeter('track',S.tension);
 $('track').firstElementChild.style.background=danger?'#ff815f':S.tension>70||S.tension<23?'#ffe08d':'#80edbf';
}
function updateMeter(id,v){
 let el=$(id),p=Math.ceil(clamp(v,0,100));
 if(el.getAttribute('aria-valuenow')!==String(p)){
  el.firstElementChild.style.transform='scaleX('+p*.01+')';el.setAttribute('aria-valuenow',p)
 }
}


function weather(dt){
 let a=E.played/39,i=Math.floor(a),f=clamp((a-i-.47)/.53);f=f*f*(3-2*f);
 const sample=j=>{if(!j)return 0;let n=seeded(E.seed+j*307);if(j===1)return n>.4?2:1;if(j%4===0)return 0;return n<.23?0:n<({春:.52,夏:.48,秋:.68,冬:.6}[E.season])?1:2};
 let l=sample(i),r=sample(i+1);
 E.cloud=lerp([0,.64,1][l],[0,.64,1][r],f);E.rain=lerp(l===2?1:0,r===2?1:0,f);
 let v=E.rain>.23?(E.season==='冬'?'小雪':'小雨'):E.cloud>.25?'多云':'晴';if(v!==E.weather){E.weather=v;showClimate()}
}
function fishPool(){return species.map((sp,id)=>id).filter(i=>species[i].seasons.includes(E.season)&&species[i].sites.includes(E.kind))}
function chooseFish(b){
 let ids=fishPool(),weights=ids.map(id=>{
 let f=species[id],scale=[[1,.59,.108,.013],[1,1.32,.85,.095],[1,1.06,.55,.06]][E.kind][f.rarity];
 return scale*(b===f.bait?2.1:1)*(id===7&&has(3)?6:1)*(E.depth>4&&f.rarity>0?1.15:1)
 });
 let n=Math.random()*weights.reduce((a,v)=>a+v,0);return ids.find((id,i)=>(n-=weights[i])<0)??ids[0];
}
function makeFish(id,min=0){
 let f=species[id],v=+Math.min(f.max,Math.max(min, f.min+(f.max-f.min)*Math.random()**(has(7)?1.5:E.kind===2?2.25:3))).toFixed(2);
 return {id,kg:v,price:Math.max(1,Math.round(v*f.price*(has(6)?1.3:1)))}
}
let didCast=false;
function cast(){
 if(page||current()!=='ready')return;
 if(P.basket.length>=32){openPage('basket');toast(icon('basket')+'32 / 32 '+icon('warn'));return}
 if(P.bait&&P.stock[P.bait]<=0)P.bait=0;
 $('toast').hidden=true;didCast=true;S.castingBait=P.bait;if(P.bait)P.stock[P.bait]--;
 S.target=S.aim;S.fx=.5+S.target*.28;S.distance=7+Number(E.depth)*.54;S.initial=S.distance;S.tries=0;
 if(S.stow)S.stow.start=S.age;
 save();audio.play('pickup');phase('casting',.82)
}
function waitFish(){
 S.landing=current()==='casting';
 const delay=(1.7+Math.random()*2.4)*(S.castingBait===3?.56:1)*(has(0)?.65:1)*(E.poor?3.7:1);
 phase('waiting',!P.total&&!S.tries?1.65:delay)
}
function approach(){
 let id=chooseFish(S.castingBait),f=species[id],b=S.castingBait;
 let chance=(f.chance+(b===f.bait?13:0)+(b===3?20:0)+(P.hook?9:0)+(has(0)?9:0))/100;
 S.tries++;S.willBite=(!P.total&&S.tries===1)||S.tries>=3||Math.random()<chance;
 S.fish=makeFish(id);phase('approach',1.22+Math.random()*.76)
}
function releaseLine(msg){
 const stow=current()==='waiting'||current()==='approach'?
  {target:S.target,depth:.49+clamp((S.initial-S.distance)*.011,-.072,.082)}:null;
 resetState(S.aim);S.stow=stow;
 if(P.bait&&!P.stock[P.bait])P.bait=0;save();sync();if(msg)toast(msg)
}
function land(){
 if(current()!=='fight'||S.stamina!==0||!S.finished||S.finishTime<.66)return;
 let f=S.fish,sp=species[f.id];S.distance=0;
 let flee=Math.random()<.002+.012*clamp(f.kg/18);
 S.slip=flee;
 phase('landed');audio.play('land');buzz([34,48,60]);
 let record=!P.records[f.id]||P.records[f.id]<f.kg;
 $('landed').innerHTML=`<div class="title"><div class="stars" role="img" aria-label="${rarity[sp.rarity]}">${icon('star').repeat(sp.rarity+1)}</div>
 <h1>${sp.name}${record&&!flee?badge('trophy','个人纪录'):''}</h1></div>
 <div class="stats"><div class="values" data-size="${bodyTier(f)}"><b>${bodyLabel(f)}</b><span aria-label="重量 ${f.kg} 千克">${icon('weight')}${f.kg.toFixed(2)} <small>kg</small></span><i></i><span aria-label="预计售价 ${f.price} 币">${cash(f.price)}</span></div>
 <button class="primary" data-act="keep" aria-label="放入鱼篮" ${flee?'disabled':''}>${icon(flee?'waves':'stash')}</button></div>`
}
function showEscape(){
 $('landed').innerHTML=`<div class="title" aria-label="鱼挣脱了"><div class="stars">${icon("broken")}</div><h1>鱼挣脱了</h1></div><div id="tipFree">${icon("tap")}</div>`
}
function keep(){
 if(current()!=='landed'||S.slip)return;
 let f=S.fish;P.records[f.id]=Math.max(P.records[f.id]||0,f.kg);P.basket.unshift(f);P.total++;E.caught++;
 releaseLine();if(E.caught%3===0&&E.perks.length<traits.length)offerTraits();
}


function encounter(){
 let live=S.castingBait===3&&current()!=='ready';
 if(current()==='landed'||current()==='escaped'||(E.kind!==1&&!live))return;
 let risk=(E.kind===1?clamp(.012+E.played*.00043,0,.135):0)+(live?.105:0);
 if(Math.random()>=risk)return;
 let count=P.basket.length,cost=Math.min(P.coins,live?55:35);
 P.coins-=cost;P.rod=0;P.hook=0;P.bag['润滑油']=0;P.bag['韧线纤维']=0;
 if(E.kind===1)P.basket=[];
 if(live)P.stock[3]=0;
 P.bait=0;save();enter(0);audio.play('snap');
 openPage('notice',icon('shield')+' 巡查　'+cash('−'+cost)+'<br>'+icon('rod')+icon('hook')+(live?icon('worm'):'')+(count&&!P.basket.length?icon('basket')+' × '+count:'')+' 已没收')
}
function tick(dt){
 if(page)return;
 S.age+=dt;S.feedAge+=dt;
 if(current()==='casting'&&S.age>=.34&&S.age-dt<.34)audio.play('cast');
 if(current()==='landed'&&S.slip&&S.age>1.4){phase('escaped');audio.play('splash');showEscape();return}
 if(current()==='landed'||current()==='escaped')return;
 E.played+=dt;weather(dt);
 if(E.kind===2&&E.played>=E.nextFee){
 if(P.coins<5){enter(0);openPage('notice','余额不足，已返回野钓区。');return}
 E.nextFee+=60;P.coins-=5;save();sync();toast(icon('clock')+cash('−5'))
 }
 if(E.played>=E.nextCheck){E.nextCheck+=15;encounter();if(page)return}
 if(current()==='fight'){tickFight(dt);return}
 if(current()==='bite')moveQTE(dt);
 if(S.age<S.limit)return;
 switch(current()){
 case 'casting':S.stow=null;audio.play('plop');waitFish();break;
 case 'waiting':approach();break;
 case 'approach':
 if(!S.willBite){waitFish();break}
 beginBite();break;
 case 'bite':missBite('错过咬口');break;
 }
}
function sizeScene(){
 let box=$('game').getBoundingClientRect();W=box.width;H=box.height;R=Math.min(2,window.devicePixelRatio||1,Math.sqrt(1650000/(W*H)));
 scene.width=Math.round(W*R);scene.height=Math.round(H*R);refreshBack=true;
}
let lastFrame=-1;
function drawFrame(now){
 requestAnimationFrame(drawFrame);if(document.hidden)return;
 let gap=now-lastFrame,fast=S.feedAge<.4||S.stow&&S.age<.42||['fight','casting','bite','landed'].includes(current());
 if(gap<(bookPreview?31:page?48:fast?14:31))return;
 let dt=lastFrame<0?0:Math.min(.12,gap*.001);lastFrame=now;T+=dt;
 if(!page)advanceKeys(dt);
 tick(dt);audio.update(T,E.rain);
 if(page&&page==='basket')paintTank(T);
 if(!page||bookPreview||refreshBack||now-mainTimer>=160){
 art.paint(ctx,W,H,R,bookPreview||S,T,E);mainTimer=now;
 if(refreshBack){let bg=$('backdrop');bg.hidden=window.innerWidth<=W+1;if(!bg.hidden){bg.width=160;bg.height=200;bg.getContext('2d').drawImage(scene,0,0,160,200)}refreshBack=false}
 }
  if(!$('hud').hidden&&!page){
   if($('tip').className==='distance'&&S.cueUntil<T)$('tip').hidden=true;
 }
}


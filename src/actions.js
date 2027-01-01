// actions.js — 菜单按钮动作的分发（act）与业务操作：购买、装备、出售、放生与传送。
// 只在这里修改鱼币、背包与库存；视图在 views.js，路由在 menus.js。
function act(a,v){
 if(page==='flight')return;
 let i=Number(v);
 switch(a){
 case 'lesson':
  if(!['map','settings'].includes(page)||State.E.region!==-1||current()!=='ready')return;
  closePage();return LakeLesson.start();
 case 'skipLesson':return LakeLesson.skip();

 case 'study':return previewBody(i);
 case 'unstudy':return endPreview();
 case 'close':return closePage();
 case 'sound':audio.init();audio.set(!audio.on);State.P.muted=!audio.on;State.save();sync();if(page==='settings')openPage('settings');return;
 case 'stamina':State.P.showStamina=State.P.showStamina===false;State.save();openPage('settings');sync();return;
 case 'drag':{
 // 钓鱼界面线轮旁的摩擦片图标：只在当前摩擦片能覆盖的档位里换下一档，立即存档并刷新图标。
 if(!rodNow().reel)return;
 State.S.untended=0;
 const i=nextDragIndex();
 State.P.drag=i;State.save();audio.play('tick',gearSound());dragHUD();
 const dl=dragLevels[i];toast(padDisc(gearNow().pad.look.color||'#b98a4e')+' 卸力 '+dl.name+' '+dl.cap+'%');return}
 case 'rod':{
 // 换竿：姜太公之杆（竹竿）不能装配件、没有线轮；手竿才有四槽装配台、线轮与摩擦片。
 if(!rods[v]||State.P.rod===v)return;
 State.P.rod=v;State.save();sync();
 if(page==='bag')openPage('bag');
 toast(v==='bamboo'?icon('bamboo')+' 换上了姜太公之杆':icon('rod')+' 换上了手竿');return}

 case 'keep':return keep();
 case 'holdAgain':{
  if(page!=='basket'||!State.P.basket[i]||State.P.basket[i].trial)return;
  if(current()!=='ready')return toast('先收竿');
  closePage();Rules.inspectCatch(i);return
 }
 case 'cutCatch':{
  if(page!=='basket')return;
  const cut=cutRecipe(State.P.basket[i]);if(!cut)return;
  State.P.basket.splice(i,1);State.P.stock[cut.bait]+=cut.count;
  State.save();sync();openPage('basket');
  toast(baitIcon(cut.bait)+baitNames[cut.bait]+' × '+cut.count+' 已放入背包');return
 }
 case 'returnTrial':if(page==='basket'&&State.P.basket[i]?.trial){State.P.basket.splice(i,1);State.save();openPage('basket')}return;
 case 'releaseFish':return Rules.releaseFish();
 case 'zone':{
  if(page!=='map')return;
  if(i===-1&&State.E.region===-1&&State.S?.lesson){closePage();return LakeLesson.skip()}
  const trip=Travel.quote(State.E.region,i,State.P.coins);
  if(!trip)return;
  return trip.flight?openPage('ticket',trip):closePage()}
 case 'browse':openPage('book',i);$('menuBody').scrollTop=0;return;
 case 'itinerary':if(page==='ticket')openPage('map');return;
 case 'board':{
  if(page!=='ticket'||pageArg.from!==State.E.region)return;
  const trip=Travel.quote(State.E.region,pageArg.to,State.P.coins);
  if(!trip||!trip.flight)return;
  if(trip.short||trip.coins!==pageArg.coins||trip.fare!==pageArg.fare)return openPage('ticket',trip);
  return depart(trip)}
 case 'talk':return keeperTalk();
 case 'turnStock':if(page==='shop'&&Math.abs(i)===1)browseCounter(i);return;
 case 'rack':
 case 'inspect':if(page==='shop'&&onShelf(i))updateShop(i);return;
 case 'buy':{
  if(page!=='shop'||!onShelf(i))return;
  const pack=i===localSku()?localShop().special:null;
  const [name,,price,kind,key,amount]=pack?[pack.name,'',pack.price,'pack']:shopGoods[i];
  if(!Number.isSafeInteger(price)||price<=0||State.P.coins<price)return;
  let receipt;
  if(pack){
   for(const [item,n] of pack.items){
    const bag=typeof item==='number'?State.P.stock:State.P.bag;
    bag[item]+=n
   }
   receipt=packLabel(pack.items)
   }else if(kind==='rod'||kind==='kit'){
   if(bought(kind,key))return;
   if(kind==='rod'){State.P.rigs[key]=profile();if(!State.P.handKey)State.P.handKey=key}else State.P.unlocks[key]=true;
   receipt=icon(kind==='rod'?'rod':'gear')+' '+name
  }else if(kind==='part'){
   if(ownsPart(key))return;
   State.P.parts=State.P.parts||[];State.P.parts.push(key);
   receipt=spareArt(parts[key])+' '+name
  }else{
   const bag=kind==='bait'?State.P.stock:State.P.bag;
   bag[key]+=amount;receipt=shopSymbol(i)+' +'+amount
  }
  State.P.coins-=price;State.save();sync();
  updateShop(i,true);keeperTalk(true);
  toast(receipt+'　'+cash('−'+price));return}

 case 'quickBait':if(['ready','waiting'].includes(current()))openPage('bait',{quick:true});return;
 case 'equip':if(!i||State.P.stock[i]){
  if(current()==='waiting'&&page==='bait'&&pageArg?.quick)Rules.releaseLine();
  State.P.bait=i;State.save();closePage();toast(baitIcon(i)+icon('check'))}return;
 case 'pick':if(page==='offer'&&offers.includes(i)&&!has(i)){State.E.perks.push(i);page='';closePage();toast(icon('spark')+' '+traits[i][0])}return;
 case 'sell':case 'sellAll':{
 const fish=State.P.basket;
 if(a==='sell'&&(!fish[i]||fish[i].trial))return;
 const sold=a==='sell'?fish.splice(i,1):fish.filter(f=>!f.trial);
 if(!sold.length)return;
 if(a==='sellAll')State.P.basket=fish.filter(f=>f.trial);
 const value=FishTrade.total(sold);
 State.P.coins+=value;State.save();sync();openPage('basket');toast(cash('+'+value));return}
 default:openPage(a)
 }
}

function moveToRegion(region){
 if(State.S?.lesson&&State.P.lakeLesson==='new')State.P.lakeLesson='skip';
 State.P.region=region;State.save();closePage();enter(0,undefined,region)
}
// 先把目的地和新余额一次写入存档。即使转场时刷新，也不会重扣或免费回家。
function depart(trip){
 State.P.coins=trip.after;moveToRegion(trip.to);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){
  toast(icon('pin')+' '+State.E.site);return
 }
 openPage('flight',trip);
 setTimeout(()=>{
  if(page!=='flight'||pageArg!==trip)return;
  closePage();toast(icon('pin')+' 抵达'+trip.dest.site)
 },1850)
}


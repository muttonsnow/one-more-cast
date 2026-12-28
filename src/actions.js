// actions.js — 菜单按钮动作的分发（act）与业务操作：购买、装备、制作配件、出售、拆解、传送、制饵。
// 只在这里修改金币、背包与库存；视图在 views.js，路由在 menus.js。
function act(a,v){
 if(page==='flight')return;
 let i=Number(v);
 switch(a){
 case 'study':return previewBody(i);
 case 'unstudy':return endPreview();
 case 'close':return closePage();
 case 'sound':audio.init();audio.set(!audio.on);State.P.muted=!audio.on;State.save();sync();if(page==='settings')openPage('settings');return;
 case 'stamina':State.P.showStamina=State.P.showStamina===false;State.save();openPage('settings');sync();return;
 case 'drag':{
 // 钓鱼界面底部正中的摩擦片图标：只在当前摩擦片能覆盖的档位里换下一档，立即存档并刷新图标。
 if(!rodNow().reel)return;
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
 case 'zone':{
  if(page!=='map')return;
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
 case 'credit':if(page==='console')creditCoins(v);return;
 case 'target':{
  if(page!=='targets'||!Number.isInteger(i)||!species[i])return;
  State.targetFish=i;sync();return openPage('console')}
 case 'randomFish':{
  if(page!=='console'&&page!=='targets')return;
  State.targetFish=null;sync();return openPage('console')}
 case 'warp':{
  if(page!=='console'||current()!=='ready'||!Travel.airport(i))return;
  if(i===State.E.region)return closePage();
  moveToRegion(i);toast(icon('pin')+' '+State.E.site);return}
 case 'craft':return openPage('craft',i);
 case 'talk':return keeperTalk();
 case 'inspect':if(page==='shop'&&onShelf(i))updateShop(i);return;
 case 'workshop':if(page==='craft'){workshop=i;openPage('craft');$('menuBody').scrollTop=0}return;
 case 'buy':{
  if(page!=='shop'||!onShelf(i))return;
  const pack=i===localSku()?localShop().special:null;
  const [name,,price,kind,key,amount]=pack?[pack.name,'',pack.price,'pack']:shopGoods[i];
  if(State.P.coins<price)return;
  let receipt;
  if(pack){
   for(const [item,n] of pack.items){
    const bag=typeof item==='number'?State.P.stock:State.P.bag;
    bag[item]+=n
   }
   receipt=packLabel(pack.items)
  }else if(kind==='part'){
   if(ownsPart(key))return;
   State.P.parts=State.P.parts||[];State.P.parts.push(key);
   receipt=icon(slotMeta(parts[key].slot).icon)+' '+name
  }else{
   const bag=kind==='bait'?State.P.stock:State.P.bag;
   bag[key]+=amount;receipt=shopSymbol(i)+' +'+amount
  }
  State.P.coins-=price;State.save();sync();
  updateShop(i,true);keeperTalk(true);
  toast(receipt+'　'+cash('−'+price));return}

 case 'build':{
 // 制作台做进阶配件：扣材料、放回背包；每件只做一次。
 const r=partRecipes[v],p=parts[v];if(!r||!p||ownsPart(v)||!r.mats.every(([m,n])=>State.P.bag[m]>=n))return;
 for(const [m,n] of r.mats)State.P.bag[m]-=n;
 State.P.parts=State.P.parts||[];State.P.parts.push(v);State.save();openPage('craft');sync();
 toast(icon(slotMeta(p.slot).icon)+' 做好 '+p.name+'，已放回背包');return}
 case 'equip':if(!i||State.P.stock[i]){State.P.bait=i;State.save();closePage();toast(baitIcon(i)+icon('check'))}return;
 case 'pick':if(page==='offer'&&offers.includes(i)&&!has(i)){State.E.perks.push(i);page='';closePage();toast(icon('spark')+' '+traits[i][0])}return;
 case 'sell':case 'sellAll':{
 const fish=State.P.basket;
 if(a==='sell'&&(!fish[i]||fish[i].trial))return;
 const sold=a==='sell'?fish.splice(i,1):fish.filter(f=>!f.trial);
 if(!sold.length)return;
 if(a==='sellAll')State.P.basket=fish.filter(f=>f.trial);
 const value=sold.reduce((s,f)=>s+f.price,0);
 State.P.coins+=value;State.save();sync();openPage('basket');toast(cash('+'+value));return}
 case 'split':return openPage('split',i);
 case 'salvage':{
 let f=State.P.basket.splice(i,1)[0];if(!f)return;let sp=species[f.id];State.P.bag[sp.mat]+=2;State.P.bag[sp.gear]++;State.P.bag[sp.tool]++;
 let bonus=Math.random()<.2;if(bonus)State.P.bag['秘制香料']++;
 State.save();sync();openPage('basket');toast(matIcon(sp.mat)+' +2　'+matIcon(sp.gear)+' +1　'+matIcon(sp.tool)+' +1'+(bonus?'　'+icon('spice')+' +1':''));return}
 case 'recipe':mix={id:i,step:0,amount:0,spice:false};return openPage('craft');
 case 'spice':mix.spice=true;
 case 'add':mix.step++;return openPage('craft');
 case 'stir':return stir(3.4);
 case 'finish':{
 if(mix.step!==5)return;let mat=mix.id===1?'玉米粉':'虾粉';
 if(!State.P.bag['麦粉']||!State.P.bag[mat]||mix.spice&&!State.P.bag['秘制香料'])return;
 State.P.bag['麦粉']--;State.P.bag[mat]--;if(mix.spice)State.P.bag['秘制香料']--;
 State.P.stock[mix.id]+=mix.spice?10:6;State.save();openPage('bag');toast(baitIcon(mix.id)+' +'+(mix.spice?10:6));return}
 default:openPage(a)
 }
}

function moveToRegion(region){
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


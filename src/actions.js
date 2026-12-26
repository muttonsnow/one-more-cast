// actions.js — 菜单按钮动作的分发（act）与业务操作：购买、装备、制作配件、出售、拆解、传送、制饵。
// 只在这里修改金币、背包与库存；视图在 views.js，路由在 menus.js。
function act(a,v){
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
 case 'zone':openPage('map',i);return;
 case 'browse':openPage('book',i);$('menuBody').scrollTop=0;return;
 case 'travel':{
 const region=page==='map'&&Number.isInteger(pageArg)?pageArg:State.E.region;
 if(i===2&&State.P.coins<15)return;
 if(i===2)State.P.coins-=15;
 if(i!==3)State.P.region=region;
 State.save();closePage();enter(i,undefined,region);toast(icon('pin')+' '+State.E.site);return}
 case 'craft':return openPage('craft',i);
 case 'inspect':if(page==='shop'&&shopGoods[i]){selected=i;openPage('shop')}return;
 case 'workshop':if(page==='craft'){workshop=i;openPage('craft');$('menuBody').scrollTop=0}return;
 case 'buy':{
 let [name,,price,kind,key,amount]=shopGoods[i];if(State.P.coins<price)return;
 if(kind==='part'){
  if(ownsPart(key))return;
  State.P.coins-=price;State.P.parts=State.P.parts||[];State.P.parts.push(key);State.save();openPage('shop');sync();
  toast(icon(slotMeta(parts[key].slot).icon)+' '+name+'　'+cash('−'+price));return
 }
 State.P.coins-=price;if(kind==='bait')State.P.stock[key]+=amount;else State.P.bag[key]+=amount;State.save();openPage('shop');sync();toast(shopSymbol(i)+' +'+amount+'　'+cash('−'+price));return}
 case 'build':{
 // 制作台做进阶配件：扣材料、放回背包；每件只做一次。
 const r=partRecipes[v],p=parts[v];if(!r||!p||ownsPart(v)||!r.mats.every(([m,n])=>State.P.bag[m]>=n))return;
 for(const [m,n] of r.mats)State.P.bag[m]-=n;
 State.P.parts=State.P.parts||[];State.P.parts.push(v);State.save();openPage('craft');sync();
 toast(icon(slotMeta(p.slot).icon)+' 做好 '+p.name+'，已放回背包');return}
 case 'equip':if(!i||State.P.stock[i]){State.P.bait=i;State.save();closePage();toast(baitIcon(i)+icon('check'))}return;
 case 'pick':if(page==='offer'&&offers.includes(i)&&!has(i)){State.E.perks.push(i);page='';closePage();toast(icon('spark')+' '+traits[i][0])}return;
 case 'sell':case 'sellAll':{
 let value=(a==='sell'?State.P.basket.splice(i,1):State.P.basket.splice(0)).reduce((s,f)=>s+f.price,0);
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

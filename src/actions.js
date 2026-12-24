// actions.js — 菜单按钮动作的分发（act）与业务操作：购买、装备、升级、出售、拆解、传送、制饵。
// 只在这里修改金币、背包与库存；视图在 views.js，路由在 menus.js。
function act(a,v){
 let i=Number(v);
 switch(a){
 case 'study':return previewBody(i);
 case 'unstudy':return endPreview();
 case 'close':return closePage();
 case 'sound':audio.set(!audio.on);State.P.muted=!audio.on;State.save();sync();return;
 case 'stamina':State.P.showStamina=State.P.showStamina===false;State.save();openPage('settings');sync();return;
 case 'drag':{
 // 钓鱼界面底部的卸力按钮：循环切档、立即存档并刷新读数，不打断当前等鱼/遛鱼。
 const n=dragLevels.length,i=clamp(Math.round(State.P.drag??dragDefault),0,n-1);
 State.P.drag=(i+1)%n;State.save();audio.play('tick');dragHUD();sync();
 const dl=dragLevels[State.P.drag];toast(icon('reel')+' 卸力 '+dl.name+' '+dl.cap+'%');return}

 case 'keep':return keep();
 case 'travel':
 if(i===2&&State.P.coins<15)return;
 if(i===2)State.P.coins-=15;State.save();closePage();enter(i);toast(icon('pin')+' '+State.E.site);return;
 case 'buy':{
 let [name,,price,k]=shopGoods[i];if(owned(k)||State.P.coins<price)return;
 State.P.coins-=price;if(i>=7)State.P[k]=1;else if(i<3)State.P.stock[k]+=amounts[i];else State.P.bag[k]+=amounts[i];State.save();openPage('shop');sync();toast(shopSymbol(i)+' +'+amounts[i]+'　'+cash('−'+price));return}
 case 'upgrade':{
 let m=v==='rod'?'韧线纤维':'润滑油';if(State.P[v]||State.P.bag[m]<2)return;
 State.P.bag[m]-=2;State.P[v]=1;State.save();openPage('bag');toast(matIcon(v)+icon('check'));return}
 case 'equip':if(!i||State.P.stock[i]){State.P.bait=i;State.save();closePage();toast(baitIcon(i)+icon('check'))}return;
 case 'pick':if(page==='offer'&&offers.includes(i)&&!has(i)){State.E.perks.push(i);page='';closePage();toast(icon('spark')+' '+traits[i][0])}return;
 case 'sell':case 'sellAll':{
 let value=(a==='sell'?State.P.basket.splice(i,1):State.P.basket.splice(0)).reduce((s,f)=>s+f.price,0);
 State.P.coins+=value;State.save();sync();openPage('basket');toast(cash('+'+value));return}
 case 'split':return openPage('split',i);
 case 'salvage':{
 let f=State.P.basket.splice(i,1)[0];if(!f)return;let sp=species[f.id];State.P.bag[sp.mat]+=2;State.P.bag[sp.gear]++;
 let bonus=Math.random()<.2;if(bonus)State.P.bag['秘制香料']++;
 State.save();sync();openPage('basket');toast(matIcon(sp.mat)+' +2　'+matIcon(sp.gear)+' +1'+(bonus?'　'+icon('spice')+' +1':''));return}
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

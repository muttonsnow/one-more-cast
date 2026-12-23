const shopGoods=[
 ['玉米饵 × 6','鲤鱼、草鱼偏爱，直接挂钩。',8,1],
 ['鲜虾饵 × 5','适合鲈鱼、翘嘴鲌。',13,2],
 ['活饵 × 3','鱼更快咬钩。所有钓场均有巡查风险。',16,3],
 ['麦粉 × 5','和饵的基础原料。',3,'麦粉'],
 ['玉米粉 × 4','制作玉米饵。',4,'玉米粉'],
 ['虾粉 × 4','制作鲜虾饵。',8,'虾粉'],
 ['秘制香料 × 2','一碗可多做 4 份饵。',10,'秘制香料'],
 ['竹节竿','收线效率提高 13%，收线时张力增幅降低 14%。',65,'rod'],
 ['细刃钩','基础咬钩率增加 9 个百分点。',35,'hook']
];
const amounts=[6,5,3,5,4,4,2,1,1];
let mix,offers=[],tankFish=[];
function button(action,label,cls='btn',arg='',off=false,aria=''){
 return `<button class="${cls}" data-act="${action}" data-v="${arg}" ${aria?'aria-label="'+aria+'" title="'+aria+'"':''} ${off?'disabled':''}>${label}</button>`
}
function row(title,desc,actions='',pic=''){return `<div class="row">${pic?'<span class="menu-pic">'+pic+'</span>':''}<div><strong>${title}</strong>${desc?'<small>'+desc+'</small>':''}</div>${actions}</div>`}
function tile(act,ico,title){return button(act,icon(ico)+`<b>${title}</b>`,'tile','',false,title)}
function owned(key){return key==='rod'||key==='hook'?!!P[key]:false}
const matIcon=m=>icon({'麦粉':'flour','玉米粉':'corn','虾粉':'shrimp','秘制香料':'spice','韧线纤维':'line','润滑油':'oil',rod:'rod',hook:'hook'}[m]||'gear');
const matShort=m=>({'秘制香料':'香料','韧线纤维':'韧线'}[m]||m);
function material(m,n){return `<span class="item-pill" aria-label="${m} × ${n}">${matIcon(m)}${matShort(m)} <b>${n}</b></span>`}
function smallFish(id,tier){
 const label=(bodyLabels[tier]||'')+species[id].name;
 return `<canvas width="180" height="110" data-fish="${id}" ${tier==null?'':'data-tier="'+tier+'"'} role="img" aria-label="${label}"></canvas>`
}
function sizeGuide(id){
 const f=species[id],[medium,large]=sizeLimits[id],lo=[f.min,medium,large],hi=[medium-.01,large-.01,f.max];
 return `<div class="size-guide${P.records[id]?'':' unseen'}">${bodyLabels.map((name,tier)=>
 `<button data-act="study" data-v="${id*3+tier}" aria-label="全屏预览${name}${f.name}">${smallFish(id,tier)}<b>${name}</b><small>${lo[tier].toFixed(2)}–${hi[tier].toFixed(2)}</small><svg class="inspect" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="8" r="5.5"/><path d="M12 12l5 5M8 6v4m-2-2h4"/></svg></button>`).join('')}</div>`
}
function paintPreview(cv){
 const tier=Number(cv.dataset.tier??1),length=cv.width*(cv.dataset.tier==null ? .91 : [.52,.73,.94][tier]);
 drawFish(cv.getContext('2d'),Number(cv.dataset.fish),cv.width/2,cv.height/2,length,0,false,false,tier)
}
const grade=r=>`<span class="grade" role="img" aria-label="${rarity[r]}">${icon('star').repeat(1+r)}</span>`;
function perkSymbol(i){return icon(['waves','fish','line','star','reel','clock','coin','weight'][i])}
function perkBody(i){
 const effect=['等候 −35%','松手 1 秒换钓','收线张力增幅 −25%','金鲤 ×6','收线 +25%','提竿 +1.2 s','售价 +30%','大鱼 ↑'][i];
 return `<span class="menu-pic">${perkSymbol(i)}</span><span><strong>${traits[i][0]}</strong><small>${effect}</small></span>`
}
function siteBadge(i){return icon(['leaf','shield','clock'][i])}
function mapWeather(){return icon(E.weather==='晴'?'sun':E.weather==='多云'?'cloud':E.season==='冬'?'snow':'rain')}
function shopSymbol(i){return i<3?baitIcon(i+1):matIcon(shopGoods[i][3])}
// Use the same renderer as a landed fish, with no catch, price, or save operation.
let bookPreview=null;
function previewBody(value){
 if(page!=='book')return;
 const id=Math.floor(value/3),tier=value%3,sp=species[id],limits=sizeLimits[id];
 if(!sp||!bodyLabels[tier])return;
 const low=[sp.min,...limits],high=[limits[0]-.01,limits[1]-.01,sp.max];
 bookPreview={phase:'landed',age:1,fish:{id,kg:low[tier]}};
 $('overlay').style.visibility='hidden';$('hud').hidden=true;
 const shown=$('study');shown.hidden=false;
 if(shown.dataset.id!==String(id)){
  shown.dataset.id=id;
  shown.innerHTML=`<div class="study-top"><div>${icon('book')} ${sp.name}</div>${button('unstudy',icon('x'),'round','',false,'返回图鉴')}</div><div class="study-bottom">${bodyLabels.map((label,k)=>button('study',`<strong>${label}</strong><small>${low[k].toFixed(2)}–${high[k].toFixed(2)} kg</small>`,'study-size',id*3+k)).join('')}</div>`
 }
 shown.querySelectorAll('.study-size').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===tier)));
 art.paint(ctx,W,H,R,bookPreview,T,E)
}
function endPreview(){
 bookPreview=null;$('study').hidden=true;
 $('overlay').style.visibility='';$('hud').hidden=false;
 art.paint(ctx,W,H,R,S,T,E)
}
function closePage(){
 if(bookPreview)return endPreview();
 if(page==='offer')return;
 page='';$('overlay').hidden=true;$('panel').innerHTML='';sync();
}
function offerTraits(){
 let ids=traits.map((_,i)=>i).filter(i=>!has(i));offers=[];
 if(!E.perks.length)offers.push(1);
 while(offers.length<Math.min(2,ids.length)){let pool=ids.filter(i=>!offers.includes(i));offers.push(pool[Math.floor(Math.random()*pool.length)])}
 openPage('offer')
}
function openPage(kind,arg){
 if((current()==='fight'||current()==='bite'||current()==='approach'||current()==='casting')&&kind!=='help')return;
 if(current()==='waiting'&&['bag','bait','shop','map','craft','book','traits'].includes(kind))return toast(badge('recall','先收竿'));
 let prev=page,panel=$('panel'),old=panel.scrollTop;page=kind;pageArg=arg;
 let title='',html='',coins=true,back='';
 $('toast').hidden=true;
 switch(kind){
 case 'map':
 title='钓场';
 html=`<div class="menu-line">${icon('pin')} ${E.site} ${mapWeather()} ${E.season} ${icon('waves')} ${E.depth} m <small>#${E.seed}</small></div>`+
 row('野钓区',grade(0),button('travel',icon('pin'),'btn',0,false,'进入野钓区'),siteBadge(0))+
 row('保护区',`${icon('warn')} 巡查 · 没收钓具及鱼获<br>${cash('−35')}`,button('travel',icon('pin'),'btn',1,false,'进入保护区'),siteBadge(1))+
 row('收费钓场',`${cash(5)} / min · 偶有空塘`,button('travel',cash(15),'btn',2,P.coins<15,'15 币入场，每分钟 5 币'),siteBadge(2))+
 `<div class="menu-line muted">${icon('spark')} 换点重置强化</div>`;break;
 case 'bag':
 title='背包';
 html=`<div class="tiles">${button('bait',baitIcon(P.bait)+'<b>换饵</b>','tile','',false,'换饵，当前'+baitNames[P.bait])}${tile('craft','bowl','制饵')}${tile('shop','store','商店')}${tile('book','book','图鉴')}</div>
 <div id="trays"></div>`;break;
 case 'shop':
 title='商店';back='bag';
 for(let i of [7,8,0,1,2,3,4,5,6]){
 let [name,note,price,k]=shopGoods[i],yes=owned(k);
 let hint=['','','巡查 '+cash('−55'),'','','',icon('bowl')+' +4',icon('reel')+' +13%　'+icon('line')+' −14%',icon('hook')+' +9%'][i];
 html+=row(name,hint,button('buy',yes?icon('check'):cash(price),'btn',i,yes||P.coins<price,yes?'已装配':'购买'+name+'，'+price+' 币。'+note),shopSymbol(i))
 }break;
 case 'bait':
 title='鱼饵';back='bag';
 baitNames.forEach((name,i)=>{
 let fans=species.map((s,id)=>s.bait===i?smallFish(id):'').join('');
 html+=row(name+` <span class="tag">${i?'× '+P.stock[i]:'∞'}</span>`,`<span class="bait-fans">${fans}</span>`,button('equip',icon(P.bait===i?'check':'hook'),P.bait===i?'sub':'btn',i,P.bait===i||i&&!P.stock[i],(P.bait===i?'已装备':'挂钩')+name),baitIcon(i))
 });
 html+=`<div class="shade">${icon('warn')} 活饵巡查 · 没收钓具、活饵 ${cash('−55')}</div><div class="columns">`+button('craft',icon('bowl'),'sub','',false,'制饵')+button('shop',icon('store'),'btn','',false,'商店')+'</div>';break;
 case 'book':
 title='图鉴';back='bag';coins=false;
 html=`<div class="menu-line">${icon('book')} ${Object.keys(P.records).length}/8　${icon('basket')} ${P.total}　${icon('pin')} ${fishPool().length}</div>`;
 species.forEach((f,i)=>{
 html+=`<details class="species-row"><summary>${smallFish(i)}<span>${f.name} ${fishPool().includes(i)?icon('pin'):''}<br>${grade(f.rarity)}</span><small>${P.records[i]?icon('trophy')+' '+P.records[i].toFixed(2)+' kg':'—'}</small>${icon('down')}</summary>
 <div class="menu-line size-heading">${icon('weight')} 体重（kg）<span class="space"></span>${cash(f.price)}/kg</div>
 ${sizeGuide(i)}
 <div class="menu-line">${baitIcon(f.bait)} ${icon('hook')} ${f.chance}%　${f.seasons}　${f.sites.map(siteBadge).join('')}</div>
 <div class="menu-line">${icon('split')} ${material(f.mat,2)} ${material(f.gear,1)} ${icon('spice')} 20%</div></details>`
 });break;
 case 'traits':
 title='强化';coins=false;
 html=`<div class="menu-line">${icon('basket')} ${E.caught}　${icon('spark')} ${E.perks.length}/8</div>`+
 E.perks.map(i=>`<div class="choice perk">${perkBody(i)}</div>`).join('')+
 `<div class="menu-line muted">${icon('fish')} ×3 ${icon('arrow')} ${icon('spark')} +1　换点重置</div>`;break;
 case 'offer':
 title='选一项强化';coins=false;html=offers.map(i=>button('pick',perkBody(i)+icon('plus'),'choice perk',i,false,traits[i].join('，'))).join('');break;
 case 'basket':
 title='鱼篮';
 let sum=P.basket.reduce((a,b)=>a+b.price,0),kg=P.basket.reduce((a,b)=>a+b.kg,0);
 html='<div id="trays"></div>';
 if(P.basket.length>1)html+=button('sellAll',icon('sell')+'全卖 · '+kg.toFixed(2)+' kg '+cash(sum),'wide','',false,'全部出售，获得 '+sum+' 币');
 break;
 case 'split':{
 let f=P.basket[arg],sp=species[f.id];title=bodyLabel(f)+sp.name;back='basket';html=`<div class="menu-line">${smallFish(f.id,bodyTier(f))}${icon('arrow')} ${material(sp.mat,2)} ${material(sp.gear,1)}</div><div class="menu-line">${icon('spice')} 香料 20%</div>`+button('salvage',icon('split')+'确认拆解','wide',arg);break}
 case 'craft':
 title='制饵';back='bag';if(prev!=='craft')mix={id:1,step:0,spice:false,amount:0};html=craftHTML();break;
 case 'notice':title='钓场';coins=false;html='<p>'+arg+'</p>'+button('close',icon('check'),'wide','',false,'确认');break;
 case 'help':
 title='操作';coins=false;
 html='<div class="guide">'+[
 ['tap','点水面抛竿、收竿','空格'],
 ['hook','咬钩时看中央滑块','↑ ↓','进绿区就按亮箭头滑，上下各一次'],
 ['leftRight','顺竿尖箭头横拖，亮绿即稳','← →','竿身五道金纹代表鱼的体力，熄灭后持续收线'],
 ['reel','顺时针收线，逆时针放线','D / A','右手沿圆盘转动，转得越快收放越快'],
 ['warn','摆尾蓄力时先停转','','猛冲、竿尖变红时放线，回游线垂、亮蓝时收线'],
 ['fish','力竭后持续收线即可上岸','空格','距岸 1.6 米内也可点水面收鱼'],
 ['pack','背包换饵 · 每 3 条鱼选一次强化']
 ].map(([k,n,v,tip])=>`<div>${icon(k)}<span>${n}</span>${v?'<kbd>'+v+'</kbd>':''}${tip?'<small>'+tip+'</small>':''}</div>`).join('')+'</div>'+(saveOK?'':'<div class="shade">无法存档</div>')+button('close',icon('check'),'wide','',false,'继续钓鱼');break;
 default:return closePage()
 }
 $('overlay').hidden=false;
 panel.innerHTML=`<div class="bar">${back?button(back,icon('back'),'back','',false,'返回'):''}<h2>${title}</h2><span class="space"></span>${coins?cash(P.coins):''}${kind!=='offer'?'<button aria-label="关闭" data-act="close" class="x">'+icon('x')+'</button>':''}</div>${html}`;
 panel.querySelectorAll('[data-fish]').forEach(paintPreview);
 panel.scrollTop=prev===kind?old:0;
 if(kind==='basket'||kind==='bag')mountStorage(kind==='basket');
 if(kind==='craft')bindBowl()
}
function paintTank(t){
 const cv=$('tank');
 if(cv)drawTopBasket(cv.getContext('2d'),cv.width,cv.height,tankFish,t)
}
function craftHTML(){
 let id=mix.id,mat=id===1?'玉米粉':'虾粉',step=mix.step;
 let html=`<div class="columns">${[1,2].map(i=>button('recipe',baitIcon(i),i===id?'btn':'sub',i,false,baitNames[i])).join('')}</div><canvas id="bowl" aria-label="大碗，加入配料后在碗里划圈揉饵"></canvas>
 <div class="supply-grid">${['麦粉',mat,'秘制香料'].map(m=>material(m,P.bag[m])).join('')}</div>`;
 if(!P.bag['麦粉']||!P.bag[mat])return html+button('shop',icon('store')+'补货','wide');
 if(step<3){
 let label=['麦粉','水',mat][step];
 html+=button('add',icon('plus')+(step===1?icon('drop'):matIcon(label)),'wide','',false,'加入'+label)
 }else if(step===3)html+='<div class="columns">'+button('add',icon('mix'),'sub','',false,'揉饵')+button('spice',icon('spice')+' +4','btn','',!P.bag['秘制香料'],'加香料，多做 4 份')+'</div>';
 else if(step===4)html+=button('stir',icon('mix')+'<progress id="knead" value="0" max="100" aria-label="揉饵进度"></progress>','wide','',false,'在碗里划圈或点按揉饵');
 else html+=button('finish',icon('check')+baitIcon(id)+' × '+(mix.spice?10:6),'wide','',false,'装入背包');
 return html
}
function paintBowl(){
 let cv=$('bowl');if(!cv)return;let c=cv.getContext('2d');c.fillStyle='#ad7648';c.fillRect(0,0,640,295);
 function ellipse(x,y,a,b,col){c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fillStyle=col;c.fill()}
 for(let i=0;i<24;i++){c.fillStyle=i%5?'#b881514d':'#76472088';c.fillRect(0,i*13,640,4)}
 ellipse(321,199,206,91,'#683b2366');ellipse(320,163,190,124,'#2e575d');ellipse(320,141,198,125,'#ffeed4');ellipse(320,142,181,109,'#519493');ellipse(320,146,175,101,'#183f4c');
 if(mix.step>=2)ellipse(320,159,153,85,'#75bfc1');
 let k=Math.min(1,mix.amount/10);if(mix.step)for(let i=0;i<118;i++){
 let a=i*51+k*5,r=(1-k*.68)*116*Math.sqrt(i/118),x=320+Math.cos(a)*r,y=155+Math.sin(a)*r*.59;
 ellipse(x,y,19+8*k,13+6*k,mix.step>=3&&i%3?mix.id===1?'#efb849':'#df7950':'#ffdfa0')
 }
 if(mix.spice)for(let i=0;i<27;i++)ellipse(320+Math.sin(i*41)*48,166+Math.cos(i*19)*30,4,3,'#8a4122')
}
function stir(v){
 if(!mix||mix.step!==4||page!=='craft')return;
 mix.amount+=v;paintBowl();
 if(mix.amount>=10){mix.step=5;openPage('craft');audio.play('land')}
 else $('knead').value=Math.round(mix.amount*10)
}
function bindBowl(){
 let cv=$('bowl'),p;cv.width=640;cv.height=295;paintBowl();
 cv.onpointerdown=e=>{p=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(!p||!cv.hasPointerCapture(e.pointerId))return;stir(Math.hypot(e.clientX-p[0],e.clientY-p[1])/43);p=[e.clientX,e.clientY]};
 cv.onpointerup=cv.onpointercancel=()=>p=null
}
function act(a,v){
 let i=Number(v);
 switch(a){
 case 'study':return previewBody(i);
 case 'unstudy':return endPreview();
 case 'close':return closePage();
 case 'sound':audio.set(!audio.on);P.muted=!audio.on;save();sync();return;

 case 'keep':return keep();
 case 'travel':
 if(i===2&&P.coins<15)return;
 if(i===2)P.coins-=15;save();closePage();enter(i);toast(icon('pin')+' '+E.site);return;
 case 'buy':{
 let [name,,price,k]=shopGoods[i];if(owned(k)||P.coins<price)return;
 P.coins-=price;if(i>=7)P[k]=1;else if(i<3)P.stock[k]+=amounts[i];else P.bag[k]+=amounts[i];save();openPage('shop');sync();toast(shopSymbol(i)+' +'+amounts[i]+'　'+cash('−'+price));return}
 case 'upgrade':{
 let m=v==='rod'?'韧线纤维':'润滑油';if(P[v]||P.bag[m]<2)return;
 P.bag[m]-=2;P[v]=1;save();openPage('bag');toast(matIcon(v)+icon('check'));return}
 case 'equip':if(!i||P.stock[i]){P.bait=i;save();closePage();toast(baitIcon(i)+icon('check'))}return;
 case 'pick':if(page==='offer'&&offers.includes(i)&&!has(i)){E.perks.push(i);page='';closePage();toast(icon('spark')+' '+traits[i][0])}return;
 case 'sell':case 'sellAll':{
 let value=(a==='sell'?P.basket.splice(i,1):P.basket.splice(0)).reduce((s,f)=>s+f.price,0);
 P.coins+=value;save();sync();openPage('basket');toast(cash('+'+value));return}
 case 'split':return openPage('split',i);
 case 'salvage':{
 let f=P.basket.splice(i,1)[0];if(!f)return;let sp=species[f.id];P.bag[sp.mat]+=2;P.bag[sp.gear]++;
 let bonus=Math.random()<.2;if(bonus)P.bag['秘制香料']++;
 save();sync();openPage('basket');toast(matIcon(sp.mat)+' +2　'+matIcon(sp.gear)+' +1'+(bonus?'　'+icon('spice')+' +1':''));return}
 case 'recipe':mix={id:i,step:0,amount:0,spice:false};return openPage('craft');
 case 'spice':mix.spice=true;
 case 'add':mix.step++;return openPage('craft');
 case 'stir':return stir(3.4);
 case 'finish':{
 if(mix.step!==5)return;let mat=mix.id===1?'玉米粉':'虾粉';
 if(!P.bag['麦粉']||!P.bag[mat]||mix.spice&&!P.bag['秘制香料'])return;
 P.bag['麦粉']--;P.bag[mat]--;if(mix.spice)P.bag['秘制香料']--;
 P.stock[mix.id]+=mix.spice?10:6;save();openPage('bag');toast(baitIcon(mix.id)+' +'+(mix.spice?10:6));return}
 default:openPage(a)
 }
}

// Sample the actual silhouette once per species and growth stage.
// Each row is a bit mask shared by hit testing, packing and sliding.
const fishTiles=new Map();
function fishShape(id,tier){
 const key=id*3+tier;
 if(fishTiles.has(key))return fishTiles.get(key);
 const w=[7,10,13][tier],unit=24,cv=document.createElement('canvas');
 cv.width=w*unit;cv.height=11*unit;
 const c=cv.getContext('2d');
 drawFish(c,id,cv.width/2,cv.height/2,cv.width-4,0,false,false,tier);
 const pixels=c.getImageData(0,0,cv.width,cv.height).data;
 let mask=[];
 for(let y=0;y<11;y++){
  let bits=0;
  for(let x=0;x<w;x++){
   let n=0;
   for(let j=0;j<unit;j++)for(let k=0;k<unit;k++){
    if(pixels[((y*unit+j)*cv.width+x*unit+k)*4+3]>80)n++
   }
   if(n>unit*unit*.085||y===5&&x>0&&x<w-1)bits|=1<<x
  }
  mask.push(bits)
 }
 // Join the forked tail and upturned mouth to the spine.
 for(let x=0;x<w;x++){
  const bit=1<<x;
  if(!mask.some(row=>row&bit))mask[5]|=bit;
  for(let y=0;y<11;y++)if(mask[y]&bit){
   for(let j=y;j!==5;j+=Math.sign(5-j))mask[j]|=bit
  }
 }
 let top=mask.findIndex(Boolean);
 while(!mask.at(-1))mask.pop();
 mask=mask.slice(top);
 const h=mask.length;
 let art='<canvas aria-hidden="true"></canvas>';
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mask[y]&(1<<x)){
  art+='<span style="grid-area:'+(y+1)+'/'+(x+1)+'"></span>'
 }
 const shape={w,h,mask,art,cv,top,unit};
 fishTiles.set(key,shape);return shape
}
// Saved coordinates belong to a stack or an individual catch.
function storageGrid(fish,pack=false){
 const cols=fish?16:6,rows=fish?16:4,items=[],slots=P.slots??={};
 if(fish)P.basket.forEach((f,i)=>{
  const tier=bodyTier(f),sp=species[f.id];
  items.push({owner:f,key:'slot',...fishShape(f.id,tier),name:bodyLabel(f)+sp.name,type:'catch r'+sp.rarity,i})
 });
 else{
  function add(key,w,name,art,type,n=''){
   items.push({owner:slots,key,w,h:1,name,art,type,n,i:items.length})
  }
  add('rod',3,P.rod?'竹节竿':'基础竿',icon('rod'),'tool');
  add('hook',1,P.hook?'细刃钩':'普通钩',icon('hook'),'tool');
  baitNames.forEach((name,i)=>{
   if(!i||P.stock[i])add('b'+i,2,name,baitIcon(i),'lure',i?P.stock[i]:'∞')
  });
  for(let [m,n] of Object.entries(P.bag))if(n)add(m,1,m,matIcon(m),'supply',n)
 }
 function fits(a,x,y,z){
  return x>=0&&y>=0&&x+a.w<=cols&&y+a.h<=rows&&!items.some(b=>b!==a&&b.z===z&&x<b.x+b.w&&x+a.w>b.x&&y<b.y+b.h&&y+a.h>b.y&&(!fish||a.mask.some((bits,j)=>(bits<<x)&(b.mask[y+j-b.y]<<b.x))))
 }
 function place(a,x,y,z){
  Object.assign(a,{x,y,z});a.owner[a.key]=[x,y,z]
 }
 if(!pack)for(let a of items){
  const p=a.owner[a.key];
  if(Array.isArray(p)&&p.length===3&&p.every(Number.isInteger)&&p[2]>=0&&p[2]<(fish?32:1)&&fits(a,...p))place(a,...p)
 }
 for(let a of items.filter(a=>a.z==null).sort((a,b)=>fish?0:b.w-a.w)){
  for(let j=0;;j++){
   const x=j%cols,y=Math.floor(j/cols)%rows,z=Math.floor(j/(cols*rows));
   if((!fish||y+a.h<rows)&&fits(a,x,y,z)){place(a,x,y,z);break}
  }
 }
 if(!fish&&!pack&&items.some(a=>a.z))return storageGrid(false,true);
 // Remove empty pages after sales, retaining the positions within each tray.
 const pages=[...new Set(items.map(a=>a.z))].sort((a,b)=>a-b);
 for(let a of items)place(a,a.x,a.y,pages.indexOf(a.z));
 save();
 return {items,cols,rows,count:pages.length||1,fits,place}
}
function mountStorage(fish){
 let board=storageGrid(fish),z=fish?(board.items[0]?.z||0):0,water=false;
 const host=$('trays');
 function detail(a){
  if(!a)return '<div class="empty-slot">'+icon('fish')+' 暂无鱼获</div>';
  const {key,i,name}=a;
  if(fish){
   const f=P.basket[i];
   return row(species[f.id].name+' '+grade(species[f.id].rarity),bodyLabel(f)+' · '+f.kg.toFixed(2)+' kg',button('split',icon('split'),'sub',i,false,'拆解'+name)+button('sell',cash(f.price),'btn',i,false,'出售'+name))
  }
  if(a.type==='tool'){
   let m=key==='rod'?'韧线纤维':'润滑油';
   return row(name,P[key]?'已装配':matIcon(m)+' '+m+' ×2',button('upgrade',icon(P[key]?'check':'plus'),'sub',key,P[key]||P.bag[m]<2,'升级'+name),a.art)
  }
  if(a.type==='lure'){
   let id=+key.slice(1),on=P.bait===id;
   return row(name+' × '+a.n,id===3?'活饵有巡查风险':species.filter(s=>s.bait===id).map(s=>s.name).join(' · '),button('equip',icon(on?'check':'hook')+(on?'已挂':'挂钩'),'btn',id,on),a.art)
  }
  let gear=['韧线纤维','润滑油'].indexOf(key);
  return row(name+' × '+a.n,gear<0?'制饵材料':['升级钓竿','升级鱼钩'][gear],gear<0?button('craft',icon('bowl'),'sub','',false,'制饵'):'',a.art)
 }
 function render(){
  const list=board.items.filter(a=>a.z===z);
  const nav=(id,label,aria,off=false)=>'<button id="'+id+'" aria-label="'+aria+'" '+(off?'disabled':'')+'>'+label+'</button>';
  host.innerHTML='<div class="traybar">'+(fish?nav('waterView',icon(water?'basket':'waves')+(water?'格子':'观鱼'),'切换俯视和格子')+'<b>'+P.basket.length+'/32</b>':icon('leftRight')+' 拖动移格')+'<span class="space"></span>'+
   (water?'':(board.count>1?nav('prevSlot',icon('back'),'上一页',!z)+(z+1)+'/'+board.count+nav('nextSlot',icon('arrow'),'下一页',z===board.count-1):'')+nav('tidy','整理','自动整理'))+'</div>'+
   (water?'<canvas id="tank" width="680" height="392" aria-label="俯视鱼篮里的游鱼"></canvas>':'<div id="gridTray" class="'+(fish?'aquatic':'')+'" style="--cols:'+board.cols+';--rows:'+board.rows+'">'+Array.from({length:board.rows*board.cols},(_,k)=>'<i style="grid-area:'+(1+Math.floor(k/board.cols))+'/'+(1+k%board.cols)+'"></i>').join('')+'</div><div id="slotInfo"></div>');
  if(fish)$('waterView').onclick=()=>{water=!water;render()};
  if(water){tankFish=P.basket.slice(0,10);paintTank(T);return}
  if(board.count>1){
   $('prevSlot').onclick=()=>{z--;render()};
   $('nextSlot').onclick=()=>{z++;render()}
  }
  $('tidy').onclick=()=>{board=storageGrid(fish,true);z=0;render()};
  let tray=$('gridTray'),active=null;
  function select(a){
   for(let item of list)item.el.setAttribute('aria-pressed',String(item===a));
   $('slotInfo').innerHTML=detail(a)
  }
  for(let a of list){
   let el=a.el=document.createElement('button');
   el.className='piece '+a.type;
   el.setAttribute('aria-label',a.name+' '+(fish?a.art.split('<span').length-1:a.w*a.h)+' 格');
   el.innerHTML=a.art+(a.n?'<b>'+a.n+'</b>':'')+(a.key==='b'+P.bait?'<em>'+icon('check')+'</em>':'');
   tray.append(el);
   if(fish){
    el.style.gridTemplate='repeat('+a.h+',1fr) / repeat('+a.w+',1fr)';
    const cv=el.firstChild,u=a.unit;
    cv.width=a.w*u;cv.height=a.h*u;
    const c=cv.getContext('2d');
    c.drawImage(a.cv,0,-a.top*u);
    for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){
     if(!(a.mask[y]&(1<<x)))c.clearRect(x*u,y*u,u,u);
     c.clearRect(x*u,y*u,1,u);c.clearRect(x*u,y*u,u,1)
    }
   }
   function position(){el.style.gridArea=(a.y+1)+'/'+(a.x+1)+'/span '+a.h+'/span '+a.w}
   position();
   function slide(dx,dy){
    if(!board.fits(a,a.x+dx,a.y+dy,z))return false;
    board.place(a,a.x+dx,a.y+dy,z);position();return true
   }
   el.onclick=()=>select(a);
   el.onkeydown=e=>{
    let step={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(step){e.preventDefault();select(a);if(slide(...step))save()}
   };
   el.onpointerdown=e=>{
    if(active!==null||e.button!==0)return;
    active=e.pointerId;el.setPointerCapture(active);select(a);el.classList.add('dragging');
    const x=e.clientX,y=e.clientY,sx=a.x,sy=a.y,unit=tray.children[1].getBoundingClientRect().left-tray.children[0].getBoundingClientRect().left;
    el.onpointermove=m=>{
     if(m.pointerId!==active)return;
     let dx=sx+Math.round((m.clientX-x)/unit)-a.x,dy=sy+Math.round((m.clientY-y)/unit)-a.y;
     function horizontal(){while(dx&&slide(Math.sign(dx),0))dx-=Math.sign(dx)}
     function vertical(){while(dy&&slide(0,Math.sign(dy)))dy-=Math.sign(dy)}
     if(Math.abs(dx)>=Math.abs(dy)){horizontal();vertical()}else{vertical();horizontal()}
    };
    el.onlostpointercapture=m=>{
     if(m.pointerId!==active)return;
     active=null;el.classList.remove('dragging');el.onpointermove=null;save()
    }
   }
  }
  select(list.find(a=>a.key==='b'+P.bait)||list[0])
 }
 render()
}

// views.js — 菜单与页面的纯视图模板：读取 State 与入参，输出标题与 HTML 字符串，不修改任何数据。
// 页面路由在 menus.js，按钮动作在 actions.js。
// 商店货物：[名称, 说明, 价格, 类别, 键, 数量]。类别 bait→stock[key]；mat→bag[key]；part→parts[key]（通用款配件）。
const shopGoods=[
 ['玉米饵 × 6','鲤鱼、草鱼偏爱，直接挂钩。',8,'bait',1,6],
 ['鲜虾饵 × 5','适合鲈鱼、翘嘴鲌。',13,'bait',2,5],
 ['活饵 × 3','鱼更快咬钩。所有水域均有巡查风险。',16,'bait',3,3],
 ['麦粉 × 5','和饵的基础原料。',3,'mat','麦粉',5],
 ['玉米粉 × 4','制作玉米饵。',4,'mat','玉米粉',4],
 ['虾粉 × 4','制作鲜虾饵。',8,'mat','虾粉',4],
 ['秘制香料 × 2','一碗可多做 4 份饵。',10,'mat','秘制香料',2],
 ['半颗橘子','通用款配件：提竿窗口 +0.18 秒，轻口时咬钩率 −1%。',45,'part','floatB'],
 ['弯月钩','通用款配件：提竿绿区宽 12%，补竿更从容。',40,'part','hookB'],
 ['潮汐罐','通用款配件：余线 +2 米，断线阈值 +10%。',45,'part','spoolB'],
 ['锅巴片','通用款配件：耐热好，热衰减 −30%。',40,'part','padB']
];


// 编号 11 至 23 留给各地的独售礼包。
const equipmentIndex={};
function listGoods(id,kind,key,item,count){
 shopGoods[id]=[item.name,item.note,item.cost,kind,key,count,item.spec];
 equipmentIndex[key]=id;return id
}
const storeRods=['stream','mist','abyss'].map((k,i)=>listGoods(30+i,'rod',k,rodModels[k]));
const storeBaits=[4,5,6].map(i=>listGoods(30+i,'bait',i,specials[i],5));
const storeKit=rodSlots.map((slot,j)=>[slotLabels[slot],[1,2,3].map(i=>listGoods(40+j*3+i,'kit',slot+i,models[slot][i]))]);
const classic=partSlots.map(({key,name},j)=>[name,['A','B','C'].map((suffix,i)=>{
 const k=key+suffix,p=parts[k];
 if(i===1){equipmentIndex[k]=7+j;return 7+j}
 return listGoods(60+j*3+i,'part',k,{name:p.name,cost:i?180:30,note:p.gain,spec:p.cost})
})]);
function bought(kind,k){
 return kind==='kit'?!!State.P.unlocks[k]:kind==='rod'?hasRod(k):kind==='part'&&ownsPart(k)
}
function shelves(){
 return [
 ['补给',[['本地',[localSku(),0,1,2]],['特饵',storeBaits],['原料',[3,4,5,6]]]],
 ['钓竿',[['手竿',storeRods],['渔轮',storeKit[0][1]],['线杯',storeKit[1][1]]]],
 ['配件',storeKit.slice(2)],
 ['散件',classic]
 ]
}
function goodsArt(i){
 const [,,price,type,k]=shopGoods[i];
 if(type==='rod')return rodIcon(k);
 if(type==='kit')return gearIcon(k.slice(0,-1),+k.at(-1));
 if(type==='bait')return baitIcon(k);
 if(type==='part')return spareArt(parts[k]);
 return wareArt(i)
}
function rackNav(selected){
 const tabs=shelves(),group=tabs.findIndex(([,rows])=>rows.some(([,ids])=>ids.includes(selected)));
 return '<nav class="rackNav">'+tabs.map(([name,rows],j)=>'<button data-act="rack" data-v="'+rows[0][1][0]+'" aria-pressed="'+(group===j)+'">'+name+'</button>').join('')+'</nav>'
}

function button(action,label,cls='btn',arg='',off=false,aria=''){
 return `<button class="${cls}" data-act="${action}" data-v="${arg}" ${aria?'aria-label="'+aria+'" title="'+aria+'"':''} ${off?'disabled':''}>${label}</button>`
}
function row(title,desc,actions='',pic=''){return `<div class="row">${pic?'<span class="menu-pic">'+pic+'</span>':''}<div><strong>${title}</strong>${desc?'<small>'+desc+'</small>':''}</div>${actions}</div>`}
function tile(act,ico,title){return button(act,icon(ico)+`<b>${title}</b>`,'tile','',false,title)}
const matIcon=m=>['麦粉','玉米粉','虾粉','秘制香料'].includes(m)?wareArt(3+['麦粉','玉米粉','虾粉','秘制香料'].indexOf(m)):icon({'麦粉':'flour','玉米粉':'corn','虾粉':'shrimp','秘制香料':'spice','韧线纤维':'line','润滑油':'oil','鱼骨':'bone','羽毛':'feather','软木':'cork'}[m]||'gear');
const matShort=m=>({'秘制香料':'香料','韧线纤维':'韧线'}[m]||m);
function material(m,n){return `<span class="item-pill" aria-label="${m} × ${n}">${matIcon(m)}${matShort(m)} <b>${n}</b></span>`}
function smallFish(id,tier,kg){
 const label=(bodyLabels[tier]||'')+species[id].name;
 return `<canvas width="180" height="110" data-fish="${id}" ${tier==null?'':'data-tier="'+tier+'"'} ${kg==null?'':'data-kg="'+kg+'"'} role="img" aria-label="${label}"></canvas>`
}
function sizeGuide(id){
 const f=species[id],tiers=sizeTiers(id);
 return `<div class="size-guide${State.P.records[id]?'':' unseen'}" style="--sizes:${tiers.length}">${tiers.map(({tier,low,high})=>
 `<button data-act="study" data-v="${id*3+tier}" aria-label="全屏预览${bodyLabels[tier]}${f.name}">${smallFish(id,tier)}<b>${bodyLabels[tier]}</b><small>${low.toFixed(2)}–${high.toFixed(2)}</small><svg class="inspect" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="8" r="5.5"/><path d="M12 12l5 5M8 6v4m-2-2h4"/></svg></button>`).join('')}</div>`
}
function paintPreview(cv){
 const id=Number(cv.dataset.fish),tier=Number(cv.dataset.tier??1);
 // 有实际重量（拆解预览）就用它；图鉴按档位预览没有重量，取该档重量区间的中点；都没有则用默认大小。
 let kg=cv.dataset.kg!=null?Number(cv.dataset.kg):null;
 if(kg==null&&cv.dataset.tier!=null){const r=sizeTierRange(id,tier);if(r)kg=(r[0]+r[1])/2}
 const f=kg==null?null:{id,kg},length=cv.width*(f?bodyLength(f)*.8:.91),shape=f?bodyShape(f):tier;
 drawFish(cv.getContext('2d'),id,cv.width/2,cv.height/2,fishIconLength(id,cv.width,cv.height,length),0,false,false,shape)
 if(cv.closest('.fieldUnknown')){
  const ink=cv.getContext('2d');
  ink.save();ink.globalCompositeOperation='source-in';ink.fillStyle='#020d13';
  ink.fillRect(0,0,cv.width,cv.height);ink.restore()
 }
}
const grade=r=>`<span class="grade" role="img" aria-label="${rarity[r]}">${icon('star').repeat(1+r)}</span>`;
function perkSymbol(i){return icon(['waves','fish','line','star','reel','clock','coin','weight'][i])}
function perkBody(i){
 const effect=['等候 −35%','松手 1 秒换钓','收线张力增幅 −25%',waters[State.E.region]?'稀有及以上 ×6':'金鲤 ×6','收线 +25%','提竿 +1.2 s','售价 +30%','大鱼 ↑'][i];
 return `<span class="menu-pic">${perkSymbol(i)}</span><span><strong>${traits[i][0]}</strong><small>${effect}</small></span>`
}
function mapWeather(){return icon(State.E.weather==='晴'?'sun':State.E.weather==='多云'?'cloud':State.E.season==='冬'?'snow':'rain')}
function shopSymbol(i){const g=shopGoods[i];return g[3]==='bait'?baitIcon(g[4]):g[3]==='part'?spareArt(parts[g[4]]):matIcon(g[4])}

// 每种页面返回 {title, html, coins?, back?}；未知页面返回 null，由路由层关闭菜单。
// state 携带菜单层的临时数据：{mix: 制饵进度, offers: 强化候选}。
// 航图与图鉴共用场景画面，缩略图采用固定光照，夜里也能分辨地标。
function paintCharts(panel,previous){
 const paint=canvas=>{
  const region=Number(canvas.dataset.chart);
  const view={region,season:State.E.season,seed:region===State.E.region?State.E.seed:4242,kind:0};
  drawLake.postcard(canvas,view)
 };
 const hero=panel.querySelector('.chartView canvas');
 if(hero)paint(hero);
 const grid=panel.querySelector('.chartList');
 if(!grid)return;
 function fill(){
  grid.querySelectorAll('canvas[data-chart]').forEach(canvas=>{
   const cached=previous.get(canvas.dataset.chart);
   if(cached)canvas.replaceWith(cached);
   else paint(canvas)
  });
  grid.dataset.painted='';previous.clear()
 }
 const toggle=grid.closest('details');
 if(!toggle||previous.size)fill();
 else toggle.addEventListener('toggle',fill,{once:true})
}
function chartIds(region){
 return waters[region]?.ids||[0,1,2,3,4,5,6,7]
}
const planeMark='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><path d="M2 4.5h2l3.4 5 4.1-.3L7 1h3l7.1 8 4 .5q3 2.5 0 5l-4 .5-7.1 8H7l4.5-8.2-4.1-.3-3.4 5H2L3.6 12Z"/></svg>';
const fareNumber=n=>n.toLocaleString('en-US');
function routeStrip(trip){
 const end=a=>'<div><b>'+a.site+'</b></div>';
 return '<div class="airRoute">'+end(trip.origin)+'<div class="skyLeg"><div>'+planeMark+'</div><small>'+
  (trip.transfer?'旧日湖中转':trip.to===-1?'返程':'单程')+'</small></div>'+end(trip.dest)+'</div>'
}
function boardingPass(trip){
 const {origin,dest,fare,coins,after,reserve,missing,short,transfer}=trip;
 const line=(name,value)=>'<div class="airLine"><span>'+name+'</span>'+cash(fareNumber(value))+'</div>';
 const amount=transfer?fareNumber(origin.fare)+' + '+fareNumber(dest.fare):'';
 const fareLabel=transfer?'机票 <small>'+amount+'</small>':'单程机票';
 const cost=line(fareLabel,fare);
 let note='',label='确认购票';
 if(short){
  note='还差 '+fareNumber(short)+' 金币，先在当地卖鱼。'+(reserve?'<br>另留 '+fareNumber(reserve)+' 金币买回程票。':'');
  label='金币不足'
 }else if(reserve){
  note='记得留 '+fareNumber(reserve)+' 金币买回程票。';
  if(missing){
   note+='<br>还差 '+fareNumber(missing)+'，赚够才能回家。';
   label='仍要出发'
  }
 }else label='确认返程';
 const alert=short||missing;
 return routeStrip(trip)+'<div class="perforation"></div>'+
  line('当前余额',coins)+cost+(short?'':'<div class="airBalance">'+line('抵达后剩余',after)+'</div>')+
  (note?'<div role="status" class="airNote'+(alert?' caution':'')+'">'+icon(alert?'warn':'rewind')+'<span>'+note+'</span></div>':'')+
  button('board',label+(short?'':cash(fareNumber(fare))),'wide', '',!!short)+
  button('itinerary','返回航图','airCancel')
}
function airHeader(trip){
 return '<div class="chartView airHero"><canvas width="640" height="248" data-chart="'+trip.to+'" aria-hidden="true"></canvas>'+
  '<div><strong>'+planeMark+' 环球垂钓航空</strong><small>'+(waters[trip.to]?.tale||'老朋友还在。黑鱼和金色鲤鱼都认得你。')+'</small></div></div>'
}

function waterPicker(current,book,warp=false){
 const zone=waters[current],act=book?'browse':warp?'warp':'zone';
 function cell(i){
  const v=waters[i],site=v?.site||'旧日湖',name=v?.type||'故乡',here=State.E.region===i;
  const trip=book||warp||here?null:Travel.quote(State.E.region,i,State.P.coins);
  const price=trip?'<b class="flightCost'+(trip.short?' low':'')+'">'+planeMark+fareNumber(trip.fare)+'</b>':'';
  const count=book?chartIds(i).filter(id=>State.P.records[id]).length:0;
  const tally=book?'<small>'+count+'/'+chartIds(i).length+'</small>':'';
  const home=!book&&i===-1;
  const location=here?'<i>'+icon('pin')+(book?'':'当前')+'</i>':'';
  const mark=book&&i===current?'<em>'+icon('check')+'</em>':'';
  const sub=tally;
  const label=(warp&&!here?'免费传送到':'')+site+'，'+name+(here?'，当前地图':'')+
    (trip?'，机票 '+trip.fare+' 币':'')+(book?'，已收集 '+count+' 种':'');
  return `<button class="inlet${home?' homePort':''}" data-act="${act}" data-v="${i}" aria-pressed="${i===current}" aria-label="${label}">
   <canvas width="${home?640:240}" height="${home?248:164}" data-chart="${i}" aria-hidden="true"></canvas>
   ${location}${mark}${price}<span>${site}${sub}</span></button>`
 }
 const group=(start,label,symbol)=>'<section class="chartCoast"><h3>'+icon(symbol)+label+'</h3>'+
   waters.slice(start,start+6).map((_,j)=>cell(start+j)).join('')+'</section>';
 const groups=group(0,'淡水','leaf')+group(6,'海洋','waves');
 const old=cell(-1);
 if(book){
  const hero='<div class="chartView"><canvas width="640" height="248" data-chart="'+current+'" aria-hidden="true"></canvas><div>'+
   '<strong>'+(zone?zone.site:'旧日湖')+'</strong><small>'+(zone?zone.type:'故乡')+'</small></div></div>';
  const prev=current===-1?waters.length-1:current-1,next=current>=waters.length-1?-1:current+1;
  return '<div class="fieldHead"><details><summary>'+hero+icon('down')+'</summary><div class="chartList">'+groups+
   '<section class="chartCoast"><h3>'+icon('rewind')+'故乡</h3>'+old+'</section></div></details>'+
   button('browse',icon('down'),'chartPrev',prev,false,'上个水域')+button('browse',icon('down'),'chartNext',next,false,'下个水域')+'</div>'
 }
 return '<div class="chartMap"><div class="chartList">'+old+groups+'</div>'+
  (State.E.perks.length?'<div class="chartReset">'+icon('spark')+' 换图重置强化</div>':'')+'</div>'
}

function bookContent(region){
 const ids=chartIds(region),pool=fishPool(),seen=species.filter((sp,i)=>sp.no&&State.P.records[i]).length;
 const count=ids.filter(id=>State.P.records[id]).length;
 const stats='<div class="fieldStats"><span>'+icon('book')+seen+' / '+catchList.length+'</span><span>'+icon('basket')+State.P.total+'</span><span>'+icon('fish')+count+' / '+ids.length+'</span></div>';
 const rows=ids.map(i=>{
  const f=species[i],record=State.P.records[i];
  if(!record)return `<div class="fieldUnknown" role="img" aria-label="未收录"><canvas width="180" height="110" data-fish="${i}" aria-hidden="true"></canvas><span aria-hidden="true">???</span></div>`;
  const time=f.no?f.period+' · '+f.seasonLabel:f.seasons;
  const title='<span><strong>'+f.name+'</strong>'+grade(f.rarity)+'</span>';
  const medal=record?'<small>'+icon('trophy')+record.toFixed(2)+' kg</small>':'';
  const where=pool.includes(i)?'<i aria-label="当前水域可见">'+icon('pin')+'</i>':'';
  const stats='<div class="fieldLine"><span>'+baitIcon(f.bait)+baitNames[f.bait]+'</span><span>'+icon('hook')+f.chance+'%</span><span>'+cash(FishTrade.rate(i))+(f.reward?'/条':'/kg')+'</span></div>';
  const materials='<div class="fieldMats">'+icon('split')+material(f.mat,2)+material(f.gear,1)+material(f.tool,1)+'<span>'+icon('spice')+' 20%</span></div>';
  return '<details class="species-row"><summary>'+smallFish(i)+title+where+medal+icon('down')+'</summary>'+
    '<section><div class="fieldSeason">'+icon('clock')+time+'</div>'+
    (f.note?'<p>'+f.note+'</p>':'')+stats+sizeGuide(i)+materials+'</section></details>'
 }).join('');
 return '<div class="fieldBook">'+waterPicker(region,true)+stats+rows+'</div>'
}

function pageView(kind,arg,state){
 let title='',html='',coins=true,back='';
 const region=Number.isInteger(arg)?arg:State.E.region;
 switch(kind){
 case 'ticket':title='机票';coins=false;html=boardingPass(arg);break;
 case 'flight':title='飞往'+arg.dest.site;coins=false;html=routeStrip(arg);break;
 case 'map':
 title='航图';html=waterPicker(State.E.region,false);break;
  case 'bag':
 title='背包';
 html='<div id="trays"></div>';break;
 case 'shop':
 title=localShop().name;html=marketView(state.selected);break;
 case 'bait':{
  title='换饵';back=arg?.quick?'':'bag';
  const options=baitNames.flatMap((name,i)=>{
   const on=State.P.bait===i;
   if(i&&!on&&!State.P.stock[i])return [];
   return [button('equip',baitIcon(i)+'<b>'+name+'</b>','baitChoice',i,on,(on?'已挂':'换成')+name)]
  });
  const arrow=dir=>'<button type="button" class="baitArrow" aria-label="向'+dir+'浏览鱼饵">'+icon('back')+'</button>';
  html='<div class="baitRail">'+arrow('左')+'<div class="baitChoices">'+options.join('')+'</div>'+arrow('右')+'</div>';
  break
 }
 case 'book':
 title='图鉴';coins=false;html=bookContent(region);break;
 case 'traits':
 title='强化';coins=false;
 html=State.E.perks.map(i=>'<div class="choice perk">'+perkBody(i)+'</div>').join('')+
 '<p class="quiet">每钓获 3 条可选一次，换点重置</p>';break;
 case 'offer':
 title='选择强化';coins=false;
 html=state.offers.map(i=>button('pick',perkBody(i)+icon('plus'),'choice perk',i,false,i===3&&waters[State.E.region]?'黄金水色，稀有及以上鱼种权重乘六':traits[i].join('，'))).join('');break;
 case 'basket':
 title='鱼篮';html='<div id="trays"></div>';break;
 case 'split':{
 const f=State.P.basket[arg],sp=species[f.id];title='拆解';back='basket';coins=false;
 html='<div class="splitCatch">'+smallFish(f.id,bodyTier(f),f.kg)+'<strong>'+sp.name+'</strong><small>'+f.kg.toFixed(2)+' kg</small></div>'+
 '<div class="loot">'+material(sp.mat,2)+material(sp.gear,1)+material(sp.tool,1)+'</div><p class="quiet">'+icon('spice')+' 香料 20%</p>'+
 button('salvage',icon('split')+'确认拆解','wide',arg);break}
 case 'craft':
 title='制作台';coins=false;back='bag';html=craftHTML(state.mix,state.workshop);break;
 case 'notice':title='水域通知';coins=false;html='<p class="news">'+arg+'</p>'+button('close',icon('check')+'知道了','wide');break;
 case 'console':
 title='控制台';back='settings';coins=false;html=consoleView();break;
 case 'settings':
 title='设置';coins=false;
 html=toggleSetting('stamina','控竿轨道','leftRight',State.P.showStamina!==false,'显示顶部控竿轨道')+
 toggleSetting('sound','声音',audio.on?'sound':'mute',audio.on,'声音')+
 button('help',icon('book')+'玩法手册'+icon('arrow'),'option','',false,'查看玩法说明')+
 button('console',icon('terminal')+'控制台'+icon('arrow'),'option','',current()!=='ready',current()==='ready'?'控制台':'收竿后使用控制台')+
 button('close','继续钓鱼','wide');break;
 case 'help':
 title='玩法手册';back='settings';coins=false;
 html=gameGuide();break;
 default:return null
 }
 return {title,html,coins,back}
}
function toggleSetting(action,name,symbol,on,label){
 return `<button class="option" role="switch" aria-checked="${on}" aria-label="${label}" data-act="${action}">${icon(symbol)}${name}<span class="lever"><i></i></span></button>`
}
function gameGuide(){
 const rows=[
 ['tap','抛竿与收竿','轻点水面。等鱼时再点一次即可收回。','空格'],
 ['bamboo','姜太公之杆','愿者上钩'],
 ['bobber','手竿看漂','轻点回稳先别动。下顿、上送、横移或黑漂伴随水花时点水面。抢提要重抛。'],
 ['hook','提竿','指针进入绿区时轻点，越靠中心越稳。手竿遇到大鱼要命中两次，错过三次鱼会跑。','空格'],
 ['leftRight','控竿','跟着竿尖的箭头左右拖，亮绿时稳住。顶部轨道可在设置里关闭。','← →'],
 ['reel','收放线','沿线轮顺时针收线，逆时针放线。鱼蓄力时先停，猛冲时放线。鱼不再挣扎后持续收线。','D / A'],
 ['gear','装配','点背包里的手竿换配件。断线或断钩只损失对应配件。点摩擦片调卸力。'],
 ['pin','出行','跨区需买单程票，返程同价。外区之间经旧日湖中转。记得留足回程票钱。'],
 ['fish','鱼获','在鱼篮里出售或拆解。每收下 3 条鱼可选一次强化，换钓点后重置。']
 ];
 return '<div class="logbook">'+rows.map(([s,title,tip,key])=>'<details><summary>'+icon(s)+title+(key?'<kbd>'+key+'</kbd>':'')+icon('down')+'</summary><p>'+tip+'</p></details>').join('')+
 '<details><summary>'+icon('sound')+'声音署名'+icon('down')+'</summary><p>配乐 Meditation Impromptu 01/02 · Kevin MacLeod（CC BY 3.0）<br>湖畔水声 Slap Alert（CC0）</p></details></div>'+
 (State.saveOK?'':'<div class="shade">无法存档</div>')+button('close','继续钓鱼','wide')
}

// 货架实物。与背包相同的几种配色，单独画出线杯、垫片和原料。
// 背包、装配栏和店铺使用同一幅散件图，按实际型号匹配涂装。
function spareArt(p){
 const l=p.look;
 const model=p===parts[p.slot+'A']?1:p===parts[p.slot+'B']?2:p===parts[p.slot+'C']?3:0;
 let svg=wareArt({float:7,hook:8,spool:9,pad:10}[p.slot]);
 if(p.slot==='float')return svg.replace('#ffc454',['#90572f','#62c5dc','#ffc454','#b7f56a'][model]).replaceAll('#fc6a32',l.c1).replaceAll('#f8753f',l.c1).replaceAll('#fff5c9',l.c2).replace('stroke-width="5"','stroke-width="'+(l.tailW*2.4)+'"');
 if(p.slot==='hook')return svg.replace('#f49045',['#ab8052','#64baba','#f49045','#d0523f'][model]).replace('stroke-width="8"','stroke-width="'+(l.wire*4.7)+'"');
 if(p.slot==='spool')return svg.replaceAll('#ffdf8c',l.line).replaceAll('#db9d49',l.coil).replace('#8bb5a5',['#7e999c','#8bc2c1','#c4a775','#587395'][model]);
 return svg.replace('#546777',l.color).replace('20 2',['10 4','5 3','20 2','3 1'][model])
}
function wareArt(i){
 const pic=(body,deg=0)=>'<svg class="ware" viewBox="0 0 80 80" aria-hidden="true"><g transform="rotate('+deg+' 40 40)">'+body+'</g></svg>';
 if(i<=2)return shopSymbol(i);
 if(i<=5){
  const [light,main,dim]=[['#fff0bb','#dcc492','#93603e'],['#fff599','#efb337','#b95527'],['#ffc296','#e17a63','#a03e34']][i-3];
  return pic(`<path fill="${dim}" d="M20 7h38l-6 19 16 30-6 15-35 4-16-11 6-23 11-15Z"/>
  <path fill="${main}" d="M22 9h34l-9 16 12 23 3 15-34 6-13-6 13-36Z"/>
  <path fill="${light}" d="M24 9h9l4 14h-7zm5 18h7L22 60l-4-4zM43 9h10l-9 13Z"/>
  <path fill="#733f2a" d="M25 21h29v6H25Z"/><path fill="#ffc067" d="M26 22h28v2H26Z"/>
  <path fill="#17363d" d="m40 32 15 16-15 15-15-15Z"/>
  <path fill="${light}" d="M40 37q10 9 0 16-9-7 0-16M31 47l10 11-10-5zm18 0-10 11 10-5Z"/>`,i===4?7:-6)
 }
 if(i===6)return pic('<path fill="#d38442" d="M30 4h21v18H30Z"/><path fill="#fbda89" d="M31 4h17v6H31Z"/><path fill="#143438" stroke="#91cbb9" stroke-width="2" d="M24 15h32v8h-4v6l13 13v24l-9 7H23l-8-7V42l12-13v-6h-3Z"/><path fill="#b34a36" d="M18 47h44v16l-8 7H26l-8-7Z"/><path fill="#ee8243" d="m18 47 22-8 22 8-22 7Z"/><path fill="#fff6c4" d="m32 24-8 18v20l5 4V45l8-15Z"/><path fill="#ffda81" d="m44 43 4 8 10 3-10 3-4 8-4-8-9-3 9-3Z"/>',12)
 if(i===7)return pic('<path stroke="#efe4bc" stroke-width="3" d="M40 6v68"/><path stroke="#f8753f" stroke-width="5" stroke-dasharray="6 5" d="M40 3v27"/><path fill="#113847" stroke="#122d35" stroke-width="3" d="M39 24Q13 43 40 60Q67 43 41 24Z"/><path fill="#fc6a32" d="M30 38q10-24 20 0Z"/><path fill="#fff5c9" d="M30 39h20q-1 13-10 17-10-8-10-17"/><path stroke="#ffc454" stroke-width="3" d="M31 46h18"/>',29)
 if(i===8)return pic('<path d="M54 22v27C54 77 17 76 17 49V34" stroke="#718484" stroke-width="8" fill="none"/><path d="M52 22v27C52 70 19 73 19 48V33" fill="none" stroke="#ecf1d4" stroke-width="3"/><circle cx="54" cy="16" r="8" stroke="#efe5c2" stroke-width="4.5" fill="none"/><path fill="#b4d4d0" d="m13 44 4-22 12 20-9-5Z"/><path stroke="#f49045" stroke-width="10" d="M54 23v12"/><path stroke="#ffd870" stroke-width="10" d="M54 25v3"/>',20)
 if(i===9)return pic('<path fill="#162e3c" stroke="#76a99c" stroke-width="2" d="M12 19h56v9h-6v24h6v9H12v-9h6V28h-6Z"/><ellipse cx="40" cy="60" rx="28" ry="7" fill="#497474"/><path fill="#db9d49" d="M16 27h48v28Q40 63 16 55Z"/><path fill="none" stroke="#ffdf8c" stroke-width="3" d="M16 32q24 9 48 0M16 38q24 9 48 0M16 44q24 9 48 0M16 50q24 9 48 0"/><ellipse cx="40" cy="19" rx="28" ry="10" fill="#8bb5a5" stroke="#d8d893" stroke-width="2"/><ellipse cx="40" cy="19" rx="16" ry="6" fill="#133340"/>',-24)
 return pic('<circle cx="40" cy="43" r="21" fill="none" stroke="#0c1923" stroke-width="18"/><circle cx="40" cy="39" r="22" fill="none" stroke="#95adad" stroke-width="16"/><circle cx="40" cy="39" r="21" fill="none" stroke="#546777" stroke-width="11" stroke-dasharray="20 2"/><circle cx="40" cy="39" r="14" fill="none" stroke="#f7b85f" stroke-width="3"/>')
}
const shopNotes=['等候 −10% · 偏好 +15%','等候 −15% · 偏好 +18%','等候 −40% · 偏好 +25%','和饵用','制作玉米饵','制作鲜虾饵','每碗饵料多 4 份','提竿 +0.18 秒','绿区 +12%','余线 +2 米 · 强度 +10%','热衰减 −30%'];
const tradeOff={2:'被查没收钓具和活饵，罚 55 币',7:'咬钩率 −1%',8:'咬钩率 −2%',9:'收线速度 −4%',10:'出线 −8% · 最高偏紧'};
function marketTrade(shop,id){
 if(id===localSku()){
  const {name,price,items}=shop.special,short=State.P.coins<price;
  const rewards=items.map(([key,n])=>typeof key==='number'?
   '<span>'+baitIcon(key)+baitNames[key]+' × '+n+'</span>':
   '<span>'+matIcon(key)+matShort(key)+' × '+n+'</span>').join('');
  return '<div><small class="signature">'+icon('spark')+' 本店独售</small><strong>'+name+'</strong><p class="packList">'+rewards+'</p></div>'+
    button('buy',short?'金币不足':'购买 '+cash(price),'btn',id,short,'购买'+name+'，'+price+' 币，含'+packLabel(items))
 }
 const [title,note,cost,type,key]=shopGoods[id],own=bought(type,key),short=State.P.coins<cost;
 if(id>=30){
  const spec=shopGoods[id][6],qty=type==='bait'?' × 5 · 持有 '+State.P.stock[key]:'';
  return '<div><strong>'+title+qty+'</strong><small>'+spec+'</small><p>'+note+'</p></div>'+button('buy',own?icon('check')+'已拥有':short?'金币不足':'购买 '+cash(cost),'btn',id,own||short,own?'已拥有':'购买'+title+'，'+cost+' 币')
 }
 const held=type==='part'?'手竿专用':'持有 '+(type==='bait'?State.P.stock[key]:State.P.bag[key]);
 return `<div><strong>${title}</strong><small>${held}</small><p>${shopNotes[id]}</p>${tradeOff[id]?'<small class="warning">'+tradeOff[id]+'</small>':''}</div>`+
  button('buy',own?icon('check')+'已拥有':short?'金币不足':'购买 '+cash(cost),'btn',id,own||short,own?'已拥有':'购买'+title+'，'+cost+' 币。'+note)
}
function marketView(selected){
 const shop=localShop(),sku=localSku();
 const shelf=(label,ids)=>'<section class="rack cols'+ids.length+'"><h3>'+label+'</h3><div>'+ids.map(i=>{
  const pack=i===sku;
  const [name,,price,kind,k,amount]=pack?[shop.special.name,'',shop.special.price]:shopGoods[i];
  const owned=bought(kind,k);
  return `<button class="stock" data-act="inspect" data-v="${i}" aria-pressed="${selected===i}" aria-label="${name}，${owned?'已拥有':price+' 币'}"><i>${pack?packIcon(shop):goodsArt(i)}</i>${i>=30&&i<60?'<b>'+name+'</b>':''}${pack?'<sup class="portStar">'+icon('spark')+'</sup>':amount?'<sup>×'+amount+'</sup>':''}<small>${owned?icon('check'):cash(price)}</small></button>`
 }).join('')+'</div></section>';
 const rows=shelves().find(([,rows])=>rows.some(([,ids])=>ids.includes(selected)))[1];
 const intake=State.P.basket.some(f=>!f.trial)?'<button class="intake" data-act="basket" aria-label="查看本店收鱼报价">'+icon('basket')+'收鱼</button>':'';
 return '<div class="counterHead">'+shopSign(shop)+intake+'</div>'+rackNav(selected)+'<div class="market">'+rows.map(([name,ids])=>shelf(name,ids)).join('')+'</div>'+
  '<div class="trade">'+marketTrade(shop,selected)+'</div>'
}

function workbench(){
 return Object.keys(partRecipes).map((id,i)=>{
  const p=parts[id],r=partRecipes[id],own=ownsPart(id),ok=r.mats.every(([m,n])=>State.P.bag[m]>=n);
  const supply=r.mats.map(([m,n])=>'<span class="'+(State.P.bag[m]<n?'missing':'')+'">'+matIcon(m)+matShort(m)+' '+State.P.bag[m]+'/'+n+'</span>').join('');
  const hint=['提竿 +0.35 秒 · 咬钩率 −4%','咬钩率 +9% · 承重 3 kg','收线 +12% · 余线 −3 米 · 强度 −15%','出线 +15% · 易过热'][i];
  return '<div class="buildSlot">'+spareArt(p)+'<div><strong>'+p.name+'</strong><p>'+hint+'</p><div class="needs">'+supply+'</div></div>'+button('build',own?icon('check'):'制作','btn',id,own||!ok,own?'已拥有':'制作'+p.name)+'</div>'
 }).join('')
}
function craftHTML(mix,bench){
 const select=(act,id,caption,on)=>`<button data-act="${act}" data-v="${id}" aria-pressed="${!!on}">${caption}</button>`;
 const tabs='<div class="benchPick">'+select('workshop',0,icon('bowl')+'和饵',!bench)+select('workshop',1,icon('gear')+'配件',bench)+'</div>';
 if(bench)return tabs+workbench();
 const {id,step}=mix,mat=id===1?'玉米粉':'虾粉';
 let html=tabs+'<div class="flavors">'+[1,2].map(i=>select('recipe',i,baitIcon(i)+baitNames[i],i===id)).join('')+'</div>'+
 '<canvas id="bowl" aria-label="在碗里划圈揉饵"></canvas><div class="supply-grid">'+['麦粉',mat,'秘制香料'].map(m=>material(m,State.P.bag[m])).join('')+'</div>';
 if(!State.P.bag['麦粉']||!State.P.bag[mat])html+=button('shop',icon('store')+'补货','wide');
 else if(step<3){
  const name=['麦粉','水',mat][step];
  html+=button('add',icon('plus')+'加入'+name,'wide')
 }else if(step===3)html+='<div class="columns">'+button('add',icon('mix')+'揉饵','sub')+button('spice',icon('spice')+'加香料 +4','btn','',!State.P.bag['秘制香料'])+'</div>';
 else if(step===4)html+=button('stir',icon('mix')+'划圈揉饵 <progress id="knead" value="'+Math.min(100,mix.amount*10)+'" max="100" aria-label="揉饵进度"></progress>','wide');
 else html+=button('finish',icon('check')+'装入背包 '+baitIcon(id)+' × '+(mix.spice?10:6),'wide');
 return html
}

function paintBowl(mix){
 let cv=$('bowl');if(!cv)return;let c=cv.getContext('2d');c.clearRect(0,0,640,295);
 function ellipse(x,y,a,b,col){c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fillStyle=col;c.fill()}
 ellipse(321,199,206,91,'#683b2366');ellipse(320,163,190,124,'#2e575d');ellipse(320,141,198,125,'#ffeed4');ellipse(320,142,181,109,'#519493');ellipse(320,146,175,101,'#183f4c');
 if(mix.step>=2)ellipse(320,159,153,85,'#75bfc1');
 let k=Math.min(1,mix.amount/10);if(mix.step)for(let i=0;i<118;i++){
 let a=i*51+k*5,r=(1-k*.68)*116*Math.sqrt(i/118),x=320+Math.cos(a)*r,y=155+Math.sin(a)*r*.59;
 ellipse(x,y,19+8*k,13+6*k,mix.step>=3&&i%3?mix.id===1?'#efb849':'#df7950':'#ffdfa0')
 }
 if(mix.spice)for(let i=0;i<27;i++)ellipse(320+Math.sin(i*41)*48,166+Math.cos(i*19)*30,4,3,'#8a4122')
}

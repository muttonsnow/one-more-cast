// storage.js — 背包与渔网的界面层：把 State.P 组装成网格物品，渲染、选中、拖拽、旋转与翻页。
// 纯摆放算法在 grid.js（createBoard）；这里只负责物品外观、DOM 与交互，坐标变化后调用 State.save()。
// 物品下方是详情区，选中后同屏操作，不遮挡物品与空位。
// 点手竿显示六个配件位。持有浮漂时另在操作栏显示漂座。
// 点姜太公之杆（默认竹竿）只显示说明与切换按钮——竹竿不能装配件，所以没有装配台。
const CELL=2,BAG_COLS=14,BAG_ROWS=10,BASKET_COLS=16,BASKET_ROWS=16;
function storageItems(fish,slots){
 const items=[];
 if(fish)State.P.basket.forEach((f,i)=>{
  const {w,h}=basketFootprint(f),sp=species[f.id];
  items.push({owner:f,key:'slot',w,h,name:FishTrade.label(f)+" "+sp.name,type:'catch r'+sp.rarity,i,
   art:'<canvas aria-hidden="true"></canvas>'})
 });
 else{
  function add(key,w,name,art,type,n='',h=1){
   items.push({owner:slots,key,w:w*CELL,h:h*CELL,name,art,type,n,i:items.length})
  }
  add('bamboo',3,'姜太公之杆',icon('bamboo'),'tool');
  for(const [k,model] of Object.entries(rodModels))if(hasRod(k))add(k,3,model.name,icon('rod'),'tool');
  baitNames.forEach((name,i)=>{
   if(!i||State.P.stock[i])add('b'+i,2,name,baitIcon(i),'lure',i?State.P.stock[i]:'∞')
  });
  for(const id of State.P.parts||[]){
   const p=parts[id];if(p)add(id,1,p.name,spareArt(p),'part '+p.slot)
  }
 }
 return items
}
// A tray contains whole items. Only committed moves update the save.
function storageGrid(fish,pack=false){
 // 旧存档的坐标以原单格为单位，首次打开时统一放大到双倍子格。
 if(State.P.gridV!==CELL){
  const conv=v=>Array.isArray(v)&&v.length>=3&&Number.isFinite(v[0])&&Number.isFinite(v[1])?[v[0]*CELL,v[1]*CELL,...v.slice(2)]:v;
  if(State.P.slots)for(const k in State.P.slots)State.P.slots[k]=conv(State.P.slots[k]);
  for(const f of State.P.basket||[])if(f&&f.slot)f.slot=conv(f.slot);
  State.P.gridV=CELL;State.save();
 }
 const cols=fish?BASKET_COLS:BAG_COLS,rows=fish?BASKET_ROWS:BAG_ROWS,slots=State.P.slots??={};
 const board=createBoard({cols,rows,items:storageItems(fish,slots),fish,pack});
 if(board.overflow&&!pack)return storageGrid(fish,true);
 State.save();
 return board;
}

// 用一张小画布测量静态鱼形的上下边界，给背鳍和鞭尾留出空间。每种体态只量一次。
const storedBounds=(()=>{
 let probe;
 const memo=new Map();
 return f=>{
  const shape=Math.ceil(bodyShape(f)*5),key=f.id*11+shape;
  if(memo.has(key))return memo.get(key);
  if(!probe){
   const cv=document.createElement('canvas');cv.width=cv.height=160;
   probe=cv.getContext('2d',{willReadFrequently:true})
  }
  probe.clearRect(0,0,160,160);
  drawFish(probe,f.id,80,80,150,0,false,false,shape/5);
  const rgba=probe.getImageData(0,0,160,160).data;
  let top=3,bottom=rgba.length-1;
  while(top<bottom&&!rgba[top])top+=4;
  while(bottom>top&&!rgba[bottom])bottom-=4;
  const y0=Math.floor(top/640),y1=Math.floor(bottom/640)+1;
  const bounds={height:(y1-y0+2)/150,offset:(y1+y0-160)/300};
  memo.set(key,bounds);return bounds
 }
})();
function drawStoredFish(cv,f){
 const c=cv.getContext('2d'),w=Math.max(cv.width,cv.height),h=Math.min(cv.width,cv.height);
 const {height,offset}=storedBounds(f);
 c.save();c.translate(cv.width/2,cv.height/2);
 if(cv.height>cv.width)c.rotate(-Math.PI/2);
 if(w===h&&height<.56)c.rotate(-.48);
 const span=w*(w===h?.875:.96),length=Math.min(span,h*.94/height);
 c.scale(Math.min(w/h>=4?1.65:1.18,span/length),1);
 drawFish(c,f.id,0,-offset*length,length,0,false,false,bodyShape(f));
 c.restore()
}
function paintStoredFish(a){
 const cv=a.el.firstChild,unit=a.owner.kg<1?72:48;
 if(cv.width===unit*a.w&&cv.height===unit*a.h)return;
 cv.width=a.w*unit;cv.height=a.h*unit;
 drawStoredFish(cv,a.owner)
}

// 姜太公之杆在背包里的样子：竹节、梢头绑线和单钩。
function storedBamboo(vertical){
 const view=vertical?'0 0 50 150':'0 0 150 50';
 const angle=vertical?'translate(0 150) rotate(-90)':'';
 const nodes=[34,58,82,106,126].map(x=>{const y=33.5-(x-9)*.149;return `<path d="M${x} ${(y+2.6).toFixed(1)}l1.8-4.8" stroke="#123322" stroke-width="2.1" stroke-linecap="round"/><path d="M${(x+2.7).toFixed(1)} ${(y+2.4).toFixed(1)}l1.4-3.8" stroke="#d6ea9e" stroke-width=".95" stroke-linecap="round" opacity=".85"/>`}).join('');
 return `<svg class="stored-rod" viewBox="${view}" aria-hidden="true"><g transform="${angle}">
  <path d="M9 37Q72 27 143 16L143 12.4Q72 21.4 9 30.4Z" fill="#1d4f34"/>
  <path d="M9 36Q72 26 143 15L143 12.8Q72 22 9 32Z" fill="#3f9151"/>
  <path d="M10 33.4Q72 23.4 142 13.2" fill="none" stroke="#a6d874" stroke-width="1.7" opacity=".9"/>
  ${nodes}
  <path d="M134 13l.8 3.9m2.6-4.3.8 3.9m2.6-4.4.8 4" stroke="#bc4930" stroke-width="2.3"/>
  <path d="M143 14Q146 22 143 32" fill="none" stroke="#fbf1d3" stroke-width="1.1"/>
  <path class="bamboo-hook" d="M143 32v5a4 4 0 0 1-8 0v-2l2 1" fill="none" stroke="#d0e5df" stroke-width="1.6" stroke-linejoin="round"/>
 </g></svg>`
}

function mountStorage(fish){
 let board=storageGrid(fish),z=0,selected=null,drag=null,suppress=false;
 // 装配台临时状态：pending=背包里被选中的部件纸片；rig.part=待装部件 id；rig.slot=正在查看的槽位。
 const chosenGear=()=>rodGear(selected?.key||lastHandKey());
 let pending=null,rig={slot:null,part:null};
 const host=$('trays');
 function area(x,y,w,h){return (y+1)+'/'+(x+1)+'/span '+h+'/span '+w}
 const {cols,rows}=board;
 const nav=(id,label,aria)=>'<button id="'+id+'" aria-label="'+aria+'">'+label+'</button>';
 const basket=fish?State.P.basket:[];
 const sellable=basket.filter(f=>!f.trial),sellLabel=sellable.some(f=>species[f.id].reward)?'全部结算':sellable.length===basket.length?'全部出售':'卖出非试钓鱼';
 const total=FishTrade.total(sellable);
 const weight=basket.reduce((sum,f)=>sum+f.kg,0);
 const loadout=fish?icon('fish')+basket.length+' / '+NET_CAPACITY:icon('pack')+board.items.length+' 件';
 const resting=fish?
   (basket.length?`<span class="caseWeight">${icon('weight')}${weight.toFixed(2)} kg</span>
    ${sellable.length?`<button class="popAct hot" data-act="sellAll" aria-label="${sellLabel}，共 ${total} 币">${sellLabel} ${cash(total)}</button>`:'<span>试钓鱼可放生</span>'}`:''):
   '';
 host.innerHTML=`<div class="caseTools">
    <span>${loadout}</span>
    <div id="slotPages"${board.count<2?' hidden':''}>${nav('prevSlot',icon('back'),'上一页')}<b id="slotPage"></b>${nav('nextSlot',icon('arrow'),'下一页')}</div>
    <button data-op="tidy" id="tidy"${board.items.length?'':' hidden'}>${icon('stash')}整理</button>
   </div>
   <div id="trayWrap" class="trayWrap"><div class="trayCase">
    <i class="brass tl"></i><i class="brass tr"></i><i class="brass bl"></i><i class="brass br"></i>
    <div id="gridTray" class="${fish?'aquatic':''}" style="--cols:${cols};--rows:${rows}">
    ${Array.from({length:rows*cols},(_,k)=>'<i style="grid-area:'+area(k%cols,Math.floor(k/cols),1,1)+'"></i>').join('')}
    <div id="dropSlot" hidden></div></div></div>
    <div id="trayEmpty" role="status"${board.items.length?' hidden':''}>${icon('basket')}<span>${fish?'网里还没有鱼':'暂无物品'}</span></div>
   </div>
   <div class="caseInfo">${resting?'<div id="trayRest">'+resting+'</div>':''}<div id="trayPop" role="group" hidden></div></div>`;
 styleTray(host.querySelector('.trayCase'),fish?'basket':'bag');
 const tray=$('gridTray'),preview=$('dropSlot'),wrap=$('trayWrap'),pop=$('trayPop'),empty=$('trayEmpty'),prev=$('prevSlot'),next=$('nextSlot');
 const rotBtn=a=>a.w!==a.h?`<button class="popAct" data-op="rotate" id="turnSlot" aria-label="旋转${a.name}">${icon('turn')}旋转</button>`:'';
 const srcIcon={'基础件':'shield','商店':'store','大鱼掉落':'fish'};
 const tierPips=t=>t?`<span class="rigTier" aria-label="${t===2?'高级部件':'进阶部件'}">${'<i></i>'.repeat(t)}</span>`:'';
 // 部件卡：图标＋名称＋来源徽章＋阶数点＋格条；摩擦片的档位条就是卸力调档处（装着时点档位直接切）。
 // 已装槽位右上角是卸下按钮。
 function rangeHTML(p,live){
  const range=p.levels?`<div class="rigRange${live?' live':''}" role="${live?'group':'img'}" aria-label="${live?'卸力档位，点选切换':'可用卸力档位'}：${p.levels.map(i=>dragLevels[i].name).join(' ')}">${dragLevels.map((d,i)=>{
   const ok=p.levels.includes(i),cur=live&&dragIndex()===i,cls=`${ok?'on':''}${cur?' cur':''}`;
   return live?`<button class="${cls}" data-op="dragset" data-v="${i}" ${ok?'':'disabled'} aria-label="${d.name} ${d.cap}%" aria-pressed="${cur}">${d.name}</button>`:`<i class="${cls}">${d.name}</i>`
  }).join('')}</div>`:'';
  return range
 }
 const purpose={float:'浮漂决定看口和提竿的时机。',hook:'鱼钩影响咬钩和刺鱼。',spool:'线杯决定能放多远的线。',pad:'摩擦片控制卸力和发热。',reel:'渔轮影响收线速度和拉力。',line:'鱼线影响承重和缓冲。'};
 function partCard(p,from,slot){
  const unload=from==='slot'?`<button class="rigUnload" data-op="unload" data-v="${slot}" aria-label="卸下${p.name}放回背包">${icon('recall')}<span>卸下</span></button>`:'';
  const live=selected?.key===equippedKey()&&p.slot==='pad'&&(from==='slot'||from==='base');
  const range=rangeHTML(p,live);
  const note='<p class="partUse">'+purpose[p.slot]+' '+p.gain+'，'+p.cost+'。</p>'+(from==='bag'?'<button class="popAct hot" data-op="install" data-v="'+rig.part+'">装上</button>':'');
  return `<div class="rigCard${p.tier===0?' base':''}" aria-label="${p.name}：${p.gain}；${p.cost}"><div class="rigCardHead"><span class="rigIco p-${p.slot}">${spareArt(p)}</span><b>${p.name}</b>${tierPips(p.tier)}<span class="rigSrc" role="img" aria-label="${p.source}" title="${p.source}">${icon(srcIcon[p.source]||'shield')}</span>${unload}</div>${range}${barsHTML(partBars(p))}${note}</div>`
 }
 function rigHTML(a){
  const slots=rodChoices(a.key),focus=rig.slot;
  const slotHTML=slots.map(({slot,label,active,i})=>{
   const art=i||!active.look?gearIcon(slot,i):spareArt(active);
   const lit=focus===slot;
   return `<button class="${lit?'lit':''}${rig.part&&lit?' want':''}" data-op="slot" data-v="${slot}" aria-label="${label} ${active.name}" aria-pressed="${lit}" title="${label} · ${active.name}">${art}</button>`
  }).join('');
  const item=slots.find(o=>o.slot===focus);
  let details='';
  if(rig.part)details=partCard(parts[rig.part],'bag',focus);
  else if(item){
   const {slot,label,i,metrics,active,alt}=item;
   const spare=State.P.parts.find(id=>parts[id]?.slot===slot);
   const choices=ownedChoices(slot);
   const pick=choices.length>2?'<div class="kitPick">'+choices.map(n=>{
    const part=models[slot][n]||handGear(chosenGear())[slot];
    return `<button data-op="change" data-v="${slot}" data-pick="${n}" aria-pressed="${n===i}" aria-label="换用${part.name}">${!n&&part.look?spareArt(part):gearIcon(slot,n)}</button>`
   }).join('')+'</div>':'';
   const swap=pick?'':alt?`<button class="swap" data-op="change" data-v="${slot}" aria-label="换用${alt.name}">换用 ${alt.name} ⇄</button>`:
    spare?`<button class="swap" data-op="install" data-v="${spare}">装上 ${parts[spare].name}</button>`:
    `<button class="swap" data-op="supply" data-v="${equipmentIndex[slot==='float'?'floatB':slot+'1']}">商店 ${icon('arrow')}</button>`;
   const also=alt&&spare?'<button class="popAct" data-op="install" data-v="'+spare+'">装上'+parts[spare].name+'</button>':'';
   const remove=chosenGear()[slot]&&!i?`<button class="rigUnload" data-op="unload" data-v="${slot}" aria-label="卸下${active.name}">卸下</button>`:'';
   const levels=slot==='pad'?rangeHTML(active,a.key===equippedKey()):'';
   const info=i?slot==='hook'?active.spec:active.spec+' · '+active.note:active.gain||purpose[slot];
   details=`<div class="chosen"><span>${label}</span><b>${active.name}</b>${remove}${swap}</div>${pick}${barsHTML(metrics)}${levels}<p class="partUse">${info}</p>${also}`
  }
  const unlocked=rodSlots.filter(k=>ownedChoices(k).length>1),all=unlocked.every(k=>choice(k,a.key));
  const toggle=unlocked.length?`<button class="all" data-op="change" data-v="${all?'base':'all'}">${all?'全部卸下':'全部装上'}</button>`:'';
  return `<div class="shortHead"><strong>${a.name}<small>推荐 ${rodModels[a.key].range}</small></strong>${rotBtn(a)}${toggle}${rodButton(a.key)}</div>
   <div class="strip">${slotHTML}</div>
   ${details?`<div class="fitStats" aria-live="polite">${details}</div>`:''}`
 }
 function bambooHTML(a){
  const on=rodNow().key==='bamboo';
  return `<div class="rodCard">
   <div class="rodTxt">
    <div class="pop-head"><strong>姜太公之杆</strong><span class="rodTag">竹竿</span></div>
    <p>愿者上钩</p>
   </div></div>
   <div class="pop-acts">${rotBtn(a)}${on?`<button class="popAct worn" disabled>${icon('check')}使用中</button>`:button('rod','换竿','popAct hot','bamboo',false,'换上姜太公之杆')}</div>`
 }
 function popHTML(a){
  if(fish){
   const f=basket[a.i],sp=species[f.id],offer=FishTrade.quote(f),verb=sp.reward?'放流':'出售';
   const detail=a.w*a.h===1?'<canvas class="smallCatch" width="210" height="114" aria-hidden="true"></canvas>':'';
   const bonus=f.trial?' · 试钓':FishTrade.favorite(f.id)?' · +'+FishTrade.extra+'%':'';
   return `${detail}<div class="pop-head"><strong>${sp.name}</strong>${grade(sp.rarity)}</div>
    <small class="pop-meta">${FishTrade.label(f)} · ${f.kg.toFixed(2)} kg · ${sp.no===63?'翼展 ':''}${formatFishCm(fishCm(f))}${bonus}</small>
    <div class="pop-acts">${rotBtn(a)}${f.trial?button('returnTrial','放生','popAct',a.i):`<button class="popAct hot" data-act="sell" data-v="${a.i}" aria-label="${verb}${a.name}，${offer} 币">${verb} ${cash(offer)}</button>`}</div>`
  }
  if(a.type==='tool')return a.key==='bamboo'?bambooHTML(a):rigHTML(a);
  if(a.type.startsWith('part')&&parts[a.key])return partCard(parts[a.key],'spare',parts[a.key].slot);
  const prefix=`<div class="pop-head">${a.art}<strong>${a.name}</strong><span class="pop-n">× ${a.n}</span></div>`;
  if(a.type==='lure'){
   const id=+a.key.slice(1),on=State.P.bait===id;
   const fans=fishPool().filter(i=>likesBait(species[i],id)).map(i=>species[i].name);
   const active=fans.slice(0,3).join('、')+(fans.length>3?'等':'');
   const info=specials[id];
   const usage=info?info.spec+' · '+info.note:['常备饵 · 偏好 +10%',...shopNotes.slice(0,3)][id];
   const equip=on?`<button class="popAct worn" disabled>${icon('check')}已挂</button>`:button('equip',icon('hook')+'换饵','popAct hot',id,id&&!State.P.stock[id],'换成'+a.name);
   return prefix+`<small class="pop-meta" title="${fans.join('、')}">${usage}<br>${id===3?'<b>巡查风险</b> ':''}${active?'本地 · '+active:'本地无偏好鱼种'}</small>
    <div class="pop-acts">${rotBtn(a)}${equip}</div>`
  }
  return prefix
 }
 function renderPop(){
  const show=!!selected&&!selected.el.hidden;
  const bench=show&&isHandItem(selected.key);
  pop.hidden=!show;
  pop.classList.toggle('rig',bench);
  $('overlay').classList.toggle('bench',bench);
  if($('trayRest'))$('trayRest').hidden=show;
  if(!show){pop.innerHTML='';return}
  pop.setAttribute('aria-label',selected.name);
  pop.innerHTML=popHTML(selected);
  const detail=pop.querySelector('.smallCatch');
  if(detail)drawStoredFish(detail,selected.owner);
  if(!drag){
   const body=$('menuBody'),over=pop.getBoundingClientRect().bottom-body.getBoundingClientRect().bottom;
   if(over>0)body.scrollTop+=Math.ceil(over)+4
  }
 }
 function clearPending(){if(pending){pending.el.setAttribute('aria-pressed','false');pending=null}}
 function markSelected(a){
  selected?.el.setAttribute('aria-pressed','false');
  const wasRod=!!(selected&&isHandItem(selected.key)&&a?.key===selected.key);
  selected=a||null;
  selected?.el.setAttribute('aria-pressed','true');
  if(!(selected&&isHandItem(selected.key))){clearPending();rig={slot:null,part:null}}
  else if(!wasRod){clearPending();rig={slot:'hook',part:null}}
 }
 function select(a){markSelected(a);renderPop()}
 function pick(a){
  if(drag)return;
  if(a.type.startsWith('part')&&selected&&isHandItem(selected.key)){
   if(pending===a){clearPending();rig.part=null;renderPop();return}
   clearPending();pending=a;rig.part=a.key;rig.slot=parts[a.key].slot;a.el.setAttribute('aria-pressed','true');renderPop();return
  }
  select(selected===a?null:a)
 }

 host.onclick=e=>{
  const b=e.target.closest('button[data-op]');
  if(!b||b.disabled)return;
  const op=b.dataset.op;
  if(op==='supply')return openPage('shop',{product:Number(b.dataset.v)});
  if(op==='install')return install(b.dataset.v);
  if(op==='change'||op==='takeRod'){
   if(!isHandItem(selected?.key)||drag)return;
   clearPending();rig.part=null;
   if(op==='takeRod')takeHandRod(selected.key);
   else editFit(selected.key,b.dataset.v,Number(b.dataset.pick));
   audio.play('tick',gearSound());afterGear();return
  }
  if(op==='rotate')rotate();
  else if(op==='tidy')tidy();
  else if(op==='slot')slotTap(b.dataset.v);
  else if(op==='unload')unload(b.dataset.v);
  else if(op==='dragset')setDrag(+b.dataset.v);
 };
 host.onkeydown=e=>{if(e.key==='Escape'&&selected){e.preventDefault();select(null)}};
 host.onpointerdown=e=>{
  if(e.target===tray||e.target===wrap||e.target===empty||e.target.classList.contains('trayCase')||e.target.classList.contains('brass'))select(null);
 };

 function position(a){
  const el=a.el;
  el.style.gridArea=area(a.x,a.y,a.w,a.h);
  const held=a.key===equippedKey();
  el.setAttribute('aria-label',a.name+(held||el.classList.contains('baitOn')?'（当前使用）':'')+(a.n?' × '+a.n:'')+' '+a.w+'×'+a.h+' 格');
  const vertical=a.h>a.w;
  if(el.dataset.vertical!==String(vertical)){
   if(a.key==='bamboo')el.innerHTML=storedBamboo(vertical);
   else if(isHandItem(a.key)){
    const canvas=document.createElement('canvas');
    canvas.className='stored-rod';canvas.setAttribute('aria-hidden','true');
    art.storedRod(canvas,a.key,vertical);
    el.replaceChildren(canvas)
   }
  }
  el.dataset.vertical=vertical;
  if(fish)paintStoredFish(a)
 }
 function markCells(){
  for(let i=0;i<rows*cols;i++)tray.children[i].classList.remove('occupied');
  for(const a of board.items){
   if(a.z!==z||a===drag?.a&&drag.moved)continue;
   for(let y=a.y;y<a.y+a.h;y++)for(let x=a.x;x<a.x+a.w;x++){
    tray.children[y*cols+x].classList.add('occupied')
   }
  }
 }
 function show(pageIndex,focus){
  z=clamp(pageIndex,0,board.count-1);
  $('slotPages').hidden=board.count<2;
  if(!fish)host.querySelector('.caseTools>span').innerHTML=icon('pack')+board.items.length+' 件';
  $('slotPage').textContent=(z+1)+'/'+board.count;
  prev.disabled=z===0;next.disabled=z===board.count-1;
  for(const a of board.items){
   if(a===drag?.a)continue;
   a.el.hidden=a.z!==z;
   if(fish&&a.el.hidden&&a.el.firstChild.width)a.el.firstChild.width=0;
   if(!a.el.hidden)position(a)
  }
  markCells();
  select(focus&&focus.z===z&&board.items.includes(focus)?focus:null);
 }
 prev.onclick=()=>{if(!drag)show(z-1)};
 next.onclick=()=>{if(!drag)show(z+1)};
 function tidy(){
  if(drag)return;
  const heldRod=selected&&(isHandItem(selected.key)||selected.key==='bamboo'),wasRod=heldRod?selected.key:'',index=selected?.i,old=z;
  selected=null;pending=null;
  board=storageGrid(fish,true);
  bindItems();
  const focus=wasRod?board.items.find(a=>a.key===wasRod):board.items.find(a=>a.i===index);
  show(focus?focus.z:old,focus||null);
 }
// —— 背包配件装配：装、卸都先改存档，再验证背包能否装下，最后重建网格 ——
// 卸力不再单独设按钮：点摩擦片槽位，在部件卡的档位条里直接点 松 / 偏松 / 适中 / 偏紧 / 紧。
function setDrag(i){
 const L=dragLevelsFor();if(drag||!L.includes(i)||State.P.drag===i)return;
 State.P.drag=i;State.save();audio.init();audio.play('tick',gearSound());sync();renderPop();
}
 function bagFits(){
  const tmp={},items=storageItems(false,tmp),b=createBoard({cols:BAG_COLS,rows:BAG_ROWS,items,fish:false,pack:true});
  return !b.overflow&&items.every(a=>a.z!=null)
 }
 function withGear(fn){
  const snap=JSON.stringify([State.P.gear,State.P.parts,State.P.slots,State.P.drag,State.P.rigs]);
  fn();
  if(!bagFits()){
   [State.P.gear,State.P.parts,State.P.slots,State.P.drag,State.P.rigs]=JSON.parse(snap);
   toast('背包没空位，先腾出格子',1300);return false
  }
  return true
 }
 function commitGear(){
  if(selected.key===equippedKey())State.P.drag=dragIndex();
  State.save();sync();audio.init();audio.play('tick',gearSound())
 }
 function afterGear(){
  board=storageGrid(false);bindItems();
  pending=null;
  const rod=board.items.find(x=>x.key===selected?.key)||null;
  show(rod?rod.z:z,rod);
 }
 function install(id){
  const p=parts[id];if(drag||!isHandItem(selected?.key)||!p||!State.P.parts.includes(id))return;
  const prev=chosenGear()[p.slot]||'';
  if(!withGear(()=>{
   State.P.parts.splice(State.P.parts.indexOf(id),1);
   if(prev)State.P.parts.push(prev);
   chosenGear()[p.slot]=id;
  }))return;
  delete State.P.rigs[selected.key].fit[p.slot];
  commitGear();
  rig={slot:p.slot,part:null};
  afterGear();
  toast(spareArt(p)+' 已装上 '+p.name+(prev?'，'+parts[prev].name+' 放回背包':''),1500);
 }
 function unload(slot){
  const id=chosenGear()[slot];if(drag||!id||!isHandItem(selected?.key))return;
  if(!withGear(()=>{chosenGear()[slot]='';State.P.parts.push(id)}))return;
  commitGear();
  rig={slot,part:null};
  afterGear();
  toast(spareArt(parts[id])+' 已卸下 '+parts[id].name+'，放回背包',1400);
 }
 function slotTap(key){
  if(drag||!isHandItem(selected?.key))return;
  if(rig.part){
   const p=parts[rig.part];if(!p)return;
   if(p.slot===key)install(rig.part);else toast('只能装进 '+slotMeta(p.slot).name,1100);
   return
  }
  rig.slot=rig.slot===key?null:key;renderPop();
 }
function rotate(){
  const a=selected;
  if(!a||a.w===a.h||drag)return;
  // Keep the centre as close as possible, including at tray edges.
  let best=null,distance=Infinity;
  for(let y=0;y<=rows-a.w;y++)for(let x=0;x<=cols-a.h;x++){
   const d=(2*(x-a.x)+a.h-a.w)**2+(2*(y-a.y)+a.w-a.h)**2;
   if(d<distance&&board.fits(a,x,y,z,a.h,a.w)){distance=d;best={x,y}}
  }
  if(!best)return toast('没有足够的空间',1100);
  board.place(a,best.x,best.y,z,true);position(a);markCells();State.save();renderPop();
 }
 // A full page can still be rearranged by exchanging two equal footprints.
 function target(a,x,y){
  if(board.fits(a,x,y,z))return {x,y};
  const swap=board.items.find(b=>b!==a&&b.z===z&&b.x===x&&b.y===y&&a.w===b.w&&a.h===b.h);
  return swap?{x,y,swap}:null
 }
 function commit(a,dest){
  if(dest.swap)board.place(dest.swap,a.x,a.y,a.z);
  board.place(a,dest.x,dest.y,z);
  board.count=board.compact();
  State.save();
  show(a.z,a)
 }
function begin(e,a){
 if(drag||e.button!==0)return;
 const el=a.el,bench=!!(selected&&isHandItem(selected.key)&&a.type.startsWith('part'));
 try{el.setPointerCapture(e.pointerId)}catch{}
 // 属性始终排在网格下方，拖动时不改变网格位置。
  const cell=tray.children[0].getBoundingClientRect();
  drag={id:e.pointerId,a,startX:e.clientX,startY:e.clientY,bench,
   stepX:tray.children[1].getBoundingClientRect().left-cell.left,
   stepY:tray.children[cols].getBoundingClientRect().top-cell.top}
 }
 function move(e){
  if(e.pointerId!==drag?.id)return;
  const d=drag,a=d.a,dx=e.clientX-d.startX,dy=e.clientY-d.startY;
  if(!d.moved&&Math.hypot(dx,dy)<5)return;
  if(!d.moved){
   d.moved=true;
   if(d.bench){
    // 拖动期间保持装配台高度，避免卡片展开后槽位离开手指。
    for(const slot of pop.querySelectorAll('[data-op=slot]'))slot.classList.toggle('want',slot.dataset.v===parts[a.key].slot);
   }
   else markSelected(a);
   markCells()
  }
  a.el.classList.add('dragging');
  a.el.style.transform='translate('+dx+'px,'+dy+'px)';
  if(d.bench){
   // 拖部件时只找槽位：经过对应槽位高亮，其他位置不参与网格交换。
   const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-op=slot]'),hit=slot&&slot.dataset.v===parts[a.key].slot?slot:null;
   if(d.slot!==hit){d.slot?.classList.remove('drop');d.slot=hit;hit?.classList.add('drop')}
   a.el.classList.toggle('invalid',!hit);return
  }
  // Hover a page arrow to carry the same item between trays.
  const arrow=board.count>1?document.elementFromPoint(e.clientX,e.clientY)?.closest('#prevSlot:enabled,#nextSlot:enabled'):null;
  if(arrow!==d.arrow){
   clearTimeout(d.timer);d.arrow=arrow;
   if(arrow)d.timer=setTimeout(()=>{
    if(drag===d&&host.isConnected)show(z+(arrow===next?1:-1))
   },400)
  }
  const x=a.x+Math.round(dx/d.stepX),y=a.y+Math.round(dy/d.stepY);
  const outside=x<0||y<0||x+a.w>cols||y+a.h>rows;
  d.dest=outside?null:target(a,x,y);
  preview.hidden=outside;
  if(!outside){
   preview.style.gridArea=area(x,y,a.w,a.h);
   preview.className=d.dest?d.dest.swap?'exchange':'free':'blocked'
  }
  a.el.classList.toggle('invalid',!d.dest)
 }
 function end(e){
  if(e.pointerId!==drag?.id)return;
  if(e.type==='pointerup')move(e);
  const {a,moved,dest,timer,bench,slot}=drag;
  clearTimeout(timer);drag=null;preview.hidden=true;
  slot?.classList.remove('drop');
  a.el.style.transform='';a.el.classList.remove('dragging','invalid');
  if(!moved){
   if(bench&&e.type==='pointerup'){
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-op=slot]');
    if(hit&&hit.dataset.v===parts[a.key].slot)install(a.key);
   }
   return
  }
  suppress=true;setTimeout(()=>{suppress=false},0);
  if(bench){
   if(e.type==='pointerup'&&slot&&slot.dataset.v===parts[a.key].slot)install(a.key);
   else{const rod=board.items.find(x=>x.key===selected?.key);if(rod)show(rod.z,rod)}
   return
  }
  if(e.type==='pointerup'&&dest)commit(a,dest);
  else show(a.z,a)
 }
 function bindItems(){
  tray.querySelectorAll('.piece').forEach(el=>el.remove());
  for(const a of board.items){
   const el=a.el=document.createElement('button');
   const held=a.key===equippedKey();
   el.className='piece '+a.type+(held?' held':'');
   el.innerHTML=a.art;
   if(a.n)el.dataset.qty=a.n;
   if(a.type==='lure'&&State.P.bait===Number(a.key.slice(1)))el.classList.add('baitOn');
   tray.append(el);
   el.onclick=()=>{if(drag||suppress)return;pick(a)};
   el.onkeydown=e=>{
    if(drag||e.altKey||e.metaKey||e.ctrlKey)return;
    const step={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(e.code==='KeyR'){e.preventDefault();select(a);rotate()}
    if(step){
     e.preventDefault();select(a);
     const dest=target(a,a.x+step[0],a.y+step[1]);
     if(dest)commit(a,dest)
    }
   };
   el.onpointerdown=e=>begin(e,a);
   el.onpointermove=move;
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=end
  }
 }
 bindItems();show(z)
}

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


function mountStorage(fish){
 let board=storageGrid(fish),z=0,selected=null,drag=null,suppress=false;
 // 只记录展开的槽位。选中钓竿时，点背包散件立即装到这根竿上。
 const chosenGear=()=>rodGear(selected?.key||lastHandKey());
 let openSlot=null;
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
    ${sellable.length?`<button class="popAct hot" data-act="sellAll" aria-label="${sellLabel}，共 ${total} 鱼币">${sellLabel} ${cash(total)}</button>`:'<span>试钓鱼可放生</span>'}`:''):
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
 function rangeHTML(p,live){
  const range=p.levels?`<div class="rigRange${live?' live':''}" role="${live?'group':'img'}" aria-label="${live?'卸力档位，点选切换':'可用卸力档位'}：${p.levels.map(i=>dragLevels[i].name).join(' ')}">${dragLevels.map((d,i)=>{
   const ok=p.levels.includes(i),cur=live&&dragIndex()===i,cls=`${ok?'on':''}${cur?' cur':''}`;
   return live?`<button class="${cls}" data-op="dragset" data-v="${i}" ${ok?'':'disabled'} aria-label="${d.name} ${d.cap}%" aria-pressed="${cur}">${d.name}</button>`:`<i class="${cls}">${d.name}</i>`
  }).join('')}</div>`:'';
  return range
 }
 const purpose={float:'浮漂决定看口和提竿的时机。',hook:'鱼钩影响咬钩和刺鱼。',spool:'线杯决定能放多远的线。',pad:'摩擦片控制卸力和发热。',reel:'渔轮影响收线速度和拉力。',line:'鱼线影响承重和缓冲。'};
 function partCard(p){
  const usage=p.slot==='spool'?lineSpec('spool',p,lastHandKey())+' · ':purpose[p.slot]+' ';
  return `<div class="rigCard" aria-label="${p.name}，${p.gain}，${p.cost}"><div class="rigCardHead"><span class="rigIco p-${p.slot}">${spareArt(p)}</span><b>${p.name}</b>${tierPips(p.tier)}<span class="rigSrc" role="img" aria-label="${p.source}" title="${p.source}">${icon(srcIcon[p.source]||'shield')}</span></div>${rangeHTML(p,false)}${barsHTML(partBars(p))}<p class="partUse">${usage+p.gain}，${p.cost}。</p></div>`
 }
 function fitDetail(key,slots,item){
  const {slot,i,alt,active,metrics}=item;
  let brief='',info=i?[active.spec,active.note].filter(Boolean).join(' · '):[active.gain,active.cost].filter(Boolean).join('，');
  if(!info)info=purpose[slot];
  if(slot==='line'||slot==='spool'){
   const paired=k=>slot===k?active:slots.find(o=>o.slot===k).active;
   brief='容线 '+lineCapacity(paired('spool'),paired('line'))+' m';
   info=[lineSpec(slot,active,key),active.kg&&active.kg+' kg',info].filter(Boolean).join(' · ')
  }else if(slot==='hook'&&active.minKg)brief='≥ '+active.minKg+' kg';
  const name=`<button class="fitName" data-op="fold" aria-expanded="false" aria-controls="fitNote" aria-label="${active.name}，配件说明"><b>${active.name}</b>${icon('down')}</button>`;
  const hint=brief?'<span class="fitHint">'+brief+'</span>':'';
  const levels=slot==='pad'?rangeHTML(active,key===equippedKey()):'';
  const action=(op,v,text,attrs='')=>`<button class="swap" data-op="${op}" data-v="${v}" ${attrs}>${text}</button>`;
  let buttons='',picker='';
  const spares=State.P.parts.filter(id=>parts[id]?.slot===slot);
  const choices=ownedChoices(slot);
  if(chosenGear()[slot]&&!i)buttons+=`<button class="rigUnload" data-op="unload" data-v="${slot}" aria-label="卸下${active.name}">卸下</button>`;
  // 点背包散件直接换装，选择条也能取用其他页的散件。
  if(spares.length||choices.length>2){
   buttons+=action('fold',slot,'更换 '+icon('down'),'aria-expanded="false" aria-controls="fitOptions"');
   const options=choices.map(n=>{
    const part=models[slot]?.[n]||handGear(chosenGear())[slot];
    return `<button data-op="change" data-v="${slot}" data-pick="${n}" aria-pressed="${n===i}" aria-label="换用${part.name}">${!n&&part.look?spareArt(part):gearIcon(slot,n)}</button>`
   });
   for(const id of spares)options.push(action('install',id,spareArt(parts[id]),'aria-label="换用'+parts[id].name+'"'));
   picker='<div class="kitPick" id="fitOptions" hidden>'+options.join('')+'</div>'
  }else if(alt)buttons+=action('change',slot,'换用 '+alt.name+' ⇄');
  else buttons+=action('supply',equipmentIndex[slot==='float'?'floatB':slot+'1'],'商店 '+icon('arrow'))
  return `<div class="chosen">${name}${hint}<div class="fitActions">${buttons}</div></div>${picker}${barsHTML(metrics)}${levels}<p id="fitNote" class="partUse" hidden>${info}</p>`
 }
 function rigHTML(a){
  const slots=rodChoices(a.key),focus=openSlot;
  const slotHTML=slots.map(({slot,label,active,i})=>{
   const art=i||!active.look?gearIcon(slot,i):spareArt(active);
   const lit=focus===slot;
   const caption=slot==='float'?'浮漂':label;
   return `<button class="${lit?'lit':''}" data-op="slot" data-v="${slot}" aria-label="${caption} ${active.name}" aria-pressed="${lit}" title="${caption} · ${active.name}">${art}<small>${caption}</small></button>`
  }).join('');
  const item=slots.find(o=>o.slot===focus);
  const details=item?fitDetail(a.key,slots,item):'';
  const rod=rodModels[a.key];
  const unlocked=rodSlots.filter(k=>choice(k,a.key)||matchModel(a.key,k,ownedChoices(k)));
  const all=unlocked.every(k=>choice(k,a.key));
  const incompatible=rod.smallOnly&&slots.find(s=>s.slot==='hook').active.minKg>rod.max;
  const summary=incompatible?'钩太大 · 换小钩':rod.smallOnly?'不足 1 kg · 免遛鱼':rod.perk||'推荐 '+rod.range;
  const toggle=unlocked.length?`<button class="all" data-op="change" data-v="${all?'base':'all'}">${all?'全部卸下':'全部装上'}</button>`:'';
  return `<div class="shortHead"><strong>${a.name}<small${incompatible?' class="hookConflict"':''}>${summary}</small></strong>${rotBtn(a)}${toggle}${rodButton(a.key)}</div>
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
   const cut=cutRecipe(f);
   const handle=f.trial?'':button('holdAgain','拿起','popAct',a.i,false,'拿起鱼获，可能溜走');
   const process=cut?button('cutCatch',(cut.bait===7?'切':'剥')+baitNames[cut.bait]+' ×'+cut.count,'popAct',a.i):'';
   const detail=a.w*a.h===1?'<canvas class="smallCatch" width="210" height="114" aria-hidden="true"></canvas>':'';
   const bonus=f.trial?' · 试钓':FishTrade.favorite(f.id)?' · +'+FishTrade.extra+'%':'';
   return `${detail}<div class="pop-head"><strong>${sp.name}</strong>${grade(sp.rarity)}</div>
    <small class="pop-meta">${FishTrade.label(f)} · ${f.kg.toFixed(2)} kg · ${sp.no===63?'翼展 ':''}${formatFishCm(fishCm(f))}${bonus}</small>
    <div class="pop-acts">${rotBtn(a)}${handle}${process}${f.trial?button('returnTrial','放生','popAct',a.i):`<button class="popAct hot" data-act="sell" data-v="${a.i}" aria-label="${verb}${a.name}，${offer} 鱼币">${verb} ${cash(offer)}</button>`}</div>`
  }
  if(a.type==='tool')return a.key==='bamboo'?bambooHTML(a):rigHTML(a);
  if(a.type.startsWith('part')&&parts[a.key])return partCard(parts[a.key]);
  const prefix=`<div class="pop-head">${a.art}<strong>${a.name}</strong><span class="pop-n">× ${a.n}</span></div>`;
  if(a.type==='lure'){
   const id=+a.key.slice(1),on=State.P.bait===id;
   const fans=fishPool().filter(i=>likesBait(species[i],id)).map(i=>species[i].name);
   const active=fans.slice(0,3).join('、')+(fans.length>3?'等':'');
   const info=specials[id];
   const usage=info?info.spec+' · '+info.note:['常备饵 · 偏好 +10%',...shopNotes.slice(0,3)][id];
   const equip=on?`<button class="popAct worn" disabled>${icon('check')}已挂</button>`:button('equip',icon('hook')+'换饵','popAct hot',id,id&&!State.P.stock[id],'换成'+a.name);
   return prefix+`<small class="pop-meta" title="${fans.join('、')}">${usage}<br>${id===3?'<b>巡查风险</b> ':''}${active?'本地可钓 · '+active:'本地无偏好鱼种'}</small>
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
  if(!drag)revealPop()
 }
 function revealPop(){
  const body=$('menuBody'),over=pop.getBoundingClientRect().bottom-body.getBoundingClientRect().bottom;
  if(over>0)body.scrollTop+=Math.ceil(over)+4
 }
 function markSelected(a){
  selected?.el.setAttribute('aria-pressed','false');
  const wasRod=!!(selected&&isHandItem(selected.key)&&a?.key===selected.key);
  selected=a||null;
  selected?.el.setAttribute('aria-pressed','true');
  if(!wasRod)openSlot=null;
 }
 function select(a){markSelected(a);renderPop()}
 function pick(a){
  if(drag)return;
  if(a.type.startsWith('part')&&isHandItem(selected?.key))return install(a.key);
  select(selected===a?null:a)
 }

 host.onclick=e=>{
  const b=e.target.closest('button[data-op]');
  if(!b||b.disabled)return;
  const op=b.dataset.op;
  if(op==='fold'){
   const target=b.getAttribute('aria-controls');
   for(const toggle of pop.querySelectorAll('[data-op="fold"]')){
    const panel=$(toggle.getAttribute('aria-controls'));
    const open=panel.id===target&&panel.hidden;
    panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open))
   }
   revealPop();return
  }
  if(op==='supply')return openPage('shop',{product:Number(b.dataset.v)});
  if(op==='install')return install(b.dataset.v);
  if(op==='change'||op==='takeRod'){
   if(!isHandItem(selected?.key)||drag)return;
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
   if(a.key==='bamboo'||isHandItem(a.key)){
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
  selected=null;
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
  openSlot=p.slot;
  afterGear();
  toast(spareArt(p)+' 已装上 '+p.name+(prev?'，'+parts[prev].name+' 放回背包':''),1500);
 }
 function unload(slot){
  const id=chosenGear()[slot];if(drag||!id||!isHandItem(selected?.key))return;
  if(!withGear(()=>{chosenGear()[slot]='';State.P.parts.push(id)}))return;
  commitGear();
  openSlot=slot;
  afterGear();
  toast(spareArt(parts[id])+' 已卸下 '+parts[id].name+'，放回背包',1400);
 }
 function slotTap(key){
  if(drag||!isHandItem(selected?.key))return;
  openSlot=openSlot===key?null:key;renderPop();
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

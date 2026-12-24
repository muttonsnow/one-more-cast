// storage.js — 背包与鱼篮的界面层：把 State.P 组装成网格物品，渲染、选中、拖拽、旋转与翻页。
// 纯摆放算法在 grid.js（createBoard）；这里只负责物品外观、DOM 与交互，坐标变化后调用 State.save()。
// 托盘默认只展示物品；点击物品才在附近弹出小浮窗，集中显示说明与操作按钮。
// 点手竿时浮窗改成四槽装配台：漂座 / 钩位 / 线杯 / 摩擦片，点背包部件再点槽位或直接拖进槽位。
const CELL=2,BAG_COLS=14,BAG_ROWS=10,BASKET_COLS=16,BASKET_ROWS=16;
const partMats={'韧线纤维':'做线杯的材料','润滑油':'做摩擦片的材料','鱼骨':'做钓钩的材料','羽毛':'做钩与漂的绑扎材料','软木':'削浮漂的材料'};
function storageItems(fish,slots){
 const items=[];
 if(fish)State.P.basket.forEach((f,i)=>{
  const tier=bodyTier(f),sp=species[f.id];
  const w=(2+tier)*CELL,h=(tier===2||tier===1&&![2,5,6].includes(f.id)?2:1)*CELL;
  items.push({owner:f,key:'slot',w,h,name:bodyLabel(f)+sp.name,type:'catch r'+sp.rarity,i,
   art:'<canvas aria-hidden="true"></canvas>'})
 });
 else{
  function add(key,w,name,art,type,n='',h=1){
   items.push({owner:slots,key,w:w*CELL,h:h*CELL,name,art,type,n,i:items.length})
  }
  add('rod',3,'手竿',icon('rod'),'tool');
  baitNames.forEach((name,i)=>{
   if(!i||State.P.stock[i])add('b'+i,2,name,baitIcon(i),'lure',i?State.P.stock[i]:'∞')
  });
  for(let [m,n] of Object.entries(State.P.bag))if(n)add(m,1,m,matIcon(m),'supply',n);
  for(const id of State.P.parts||[]){
   const p=parts[id];if(p)add(id,1,p.name,icon(slotMeta(p.slot).icon),'part '+p.slot)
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
 if(board.overflow)return storageGrid(false,true);
 State.save();
 return board;
}

// Render a single uncut fish, with its long axis aligned to the item.
function paintStoredFish(a){
 const f=a.owner,cv=a.el.firstChild,portrait=a.h>a.w;
 cv.width=a.w*96;cv.height=a.h*96;
 const c=cv.getContext('2d');
 c.translate(cv.width/2,cv.height/2);
 if(portrait)c.rotate(-Math.PI/2);
 // Leave room above the back for tall dorsal fins, even in a vertical slot.
 const tier=bodyTier(f),slim=[2,5,6].includes(f.id);
 const aspect=slim?(f.id===6?2.7:2.08):[1.84,1.58,1.48][tier];
 const length=Math.min(Math.max(cv.width,cv.height)*.91,Math.min(cv.width,cv.height)*aspect);
 drawFish(c,f.id,0,slim||tier===0?0:length*.02,length,0,false,false,tier)
}

// Show the rod's reach directly, even when stored upright.
// 手竿图标也随四件套换色：线杯缠线色、垫片色与竿尖垂挂的小浮漂。
function storedRod(vertical){
 const G=gearNow(),sp=G.spool.look,pd=G.pad.look,fl=G.float.look;
 const view=vertical?'0 0 50 150':'0 0 150 50';
 const angle=vertical?'translate(0 150) rotate(-90)':'';
 return `<svg class="stored-rod" viewBox="${view}" aria-hidden="true"><g transform="${angle}">
  <path d="M12 34Q105 9 141 14L40 31Z" fill="#e79d3c"/>
  <path d="M48 25Q109 11 141 14M140 14L42 31M141 14v11" fill="none" stroke="#d3e8cf" stroke-width=".9"/>
  <path d="M8 36 53 25" stroke="#8b512c" stroke-width="7"/>
  <path d="M7 34 52 23" stroke="#ffd28a" stroke-width="4"/>
  <path d="M27 31 44 27" stroke="#174652" stroke-width="7"/>
  <path d="m9 31 2 8m38-18 2 8m5-8 1 6m21-10 1 5m22-9 1 5m19-6v4" stroke="#ffe7a5" stroke-width="2"/>
  <circle cx="38" cy="34" r="8" fill="#e8a355"/><circle cx="38" cy="33" r="6" fill="${sp.line}"/>
  <path d="m38 33 7 5m96-12v4q-2 5-5 0v-2" stroke="#fff0c4" stroke-width="1.5" fill="none"/>
  <circle cx="45" cy="38" r="2.6" fill="${pd.color}"/>
  <line x1="141" y1="15" x2="143" y2="27" stroke="${fl.c2}" stroke-width="${Math.max(1.4,fl.tailW*.7)}" stroke-linecap="round"/>
  <line x1="141" y1="15" x2="142" y2="21" stroke="${fl.c1}" stroke-width="${Math.max(1.4,fl.tailW*.7)}" stroke-linecap="round"/>
  <ellipse cx="143.4" cy="31" rx="3" ry="4.4" fill="#ff5a2a" stroke="#ffe4a4" stroke-width=".9"/></g></svg>`
}

// 装配台里的立竿小图：浮漂（尾长/配色）、线杯（缠线色）、摇把旁的垫片色都随装配变化。
function rigArt(){
 const G=gearNow(),sp=G.spool.look,pd=G.pad.look,fl=G.float.look,hk=G.hook.look;
 const tail=Math.max(5,fl.tip*.55),tw=Math.max(2,fl.tailW*1.55);
 return `<svg class="rigArt" viewBox="0 0 64 120" aria-hidden="true">
  <path d="M9 114Q26 64 46 10" fill="none" stroke="#8b512c" stroke-width="5.4" stroke-linecap="round"/>
  <path d="M10 112Q26 64 46 10" fill="none" stroke="#e7a34b" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M11 111Q26 64 46 10" fill="none" stroke="#ffd48f" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M24 72l7-2m-5 14 7-2m-5 13 6-2" stroke="#ffe7a5" stroke-width="1.6"/>
  <path d="M46 10L54 40" stroke="#e9f3dd" stroke-width="1" opacity=".85"/>
  <line x1="54" y1="40" x2="54" y2="52" stroke="${fl.c2}" stroke-width="${tw}" stroke-linecap="round"/>
  <line x1="54" y1="46" x2="54" y2="52" stroke="${fl.c1}" stroke-width="${tw}" stroke-linecap="round"/>
  ${fl.glow?`<circle cx="54" cy="46" r="6" fill="#b7f56a" opacity=".22"/>`:''}
  <line x1="54" y1="54" x2="54" y2="66" stroke="${fl.c2}" stroke-width="${Math.max(3,tw)}" stroke-linecap="round"/>
  <ellipse cx="54" cy="72" rx="5" ry="6.4" fill="#ff5a2a"/>
  <path d="M49 70h10" stroke="#ffe4a4" stroke-width="2"/>
  <path d="M57 78 58 92" stroke="#d5eee6" stroke-width="1.1" opacity=".8"/>
  <g transform="translate(58 93) scale(${hk.scale})" fill="none" stroke-linecap="round">
   <path d="M0 0v6a4 4 0 0 1-8 0v-2" stroke="#a0bec2" stroke-width="${1.4*hk.wire}"/>
   <circle cx="0" cy="0" r="1.6" fill="#eab66b" stroke="none"/>
  </g>
  <path d="M18 74 31 84" stroke="#132e39" stroke-width="3"/>
  <circle cx="22" cy="92" r="11.5" fill="#1d4b51" stroke="#7ab2a6" stroke-width="1.4"/>
  <circle cx="22" cy="92" r="9.5" fill="#10363b" stroke="#e9b35f" stroke-width="2.2"/>
  <circle cx="22" cy="92" r="6.2" fill="${sp.line}"/>
  <path d="M27 96 35 102" stroke="#e9ae53" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="30.5" cy="99.5" r="4" fill="${pd.color}" stroke="#20150c" stroke-width="1"/>
  <circle cx="36" cy="103" r="4.4" fill="#ffa947" stroke="#fff1bf" stroke-width="1"/>
 </svg>`
}

function mountStorage(fish){
 let board=storageGrid(fish),z=board.items[0]?.z||0,selected=null,drag=null,suppress=false;
 // 装配台临时状态：pending=背包里被选中的部件纸片；rig.part=待装部件 id；rig.slot=正在查看的槽位。
 let pending=null,rig={slot:null,part:null},benchOpen=false;
 const host=$('trays');
 function area(x,y,w,h){return (y+1)+'/'+(x+1)+'/span '+h+'/span '+w}
 const {cols,rows}=board;
 const nav=(id,label,aria)=>'<button id="'+id+'" aria-label="'+aria+'">'+label+'</button>';
 host.innerHTML='<div id="trayWrap" class="trayWrap"><div class="trayCase">'+
  '<i class="brass tl"></i><i class="brass tr"></i><i class="brass bl"></i><i class="brass br"></i>'+
  '<div id="gridTray" class="'+(fish?'aquatic':'')+'" style="--cols:'+cols+';--rows:'+rows+'">'+
  Array.from({length:rows*cols},(_,k)=>'<i style="grid-area:'+area(k%cols,Math.floor(k/cols),1,1)+'"></i>').join('')+
  '<div id="dropSlot" hidden></div></div></div>'+
  '<div id="trayEmpty" role="status"'+(board.items.length?' hidden':'')+'>'+(fish?'鱼篮里还没有鱼':'暂无物品')+'</div>'+
  '<div id="trayPop" role="dialog" hidden></div></div>'+
  '<div id="slotPages"'+(board.count<2?' hidden':'')+'>'+nav('prevSlot',icon('back'),'上一页')+'<b id="slotPage"></b>'+nav('nextSlot',icon('arrow'),'下一页')+'</div>';
 const tray=$('gridTray'),preview=$('dropSlot'),wrap=$('trayWrap'),pop=$('trayPop'),empty=$('trayEmpty'),prev=$('prevSlot'),next=$('nextSlot');

 // —— 小浮窗内容：只展示被点击物品的说明与相关按钮；手竿浮窗是四槽装配台 ——
 const rotBtn=a=>a.w!==a.h?`<button class="popAct" data-op="rotate" id="turnSlot" aria-label="旋转${a.name}">${icon('turn')}旋转</button>`:'';
 const bagLinks=(withCraft=true,extra='')=>`<div class="pop-links">${extra}<button data-op="tidy" id="tidy">整理</button>${withCraft?'<button data-act="craft" data-v="">制作台</button>':''}<button data-act="book" data-v="">图鉴</button><button data-act="shop" data-v="">商店</button></div>`;
 function partCard(p,from,slot){
  const src=p.tier===0?'基础件 · 空槽兜底':p.source;
  const cur=State.P.gear[slot]&&parts[State.P.gear[slot]]?parts[State.P.gear[slot]].name:'';
  const note=from==='bag'?`<p class="rigNote">点「${slotMeta(slot).name}」或拖进槽位装上${cur?'；'+cur+'放回背包':''}</p>`:from==='spare'?`<p class="rigNote">先点背包里的手竿打开装配台，再点这件部件或把它拖进「${slotMeta(slot).name}」</p>`:'';
  const act=from==='slot'?`<button class="rigUnload" data-op="unload" data-v="${slot}" aria-label="卸下${p.name}放回背包">卸下 · 放回背包</button>`:'';
  return `<div class="rigCard${p.tier===0?' base':''}"><div class="rigCardHead"><span class="rigIco p-${p.slot}">${icon(slotMeta(p.slot).icon)}</span><b>${p.name}</b><small>${slotMeta(slot).name} · ${src}</small></div><p class="rigGain"><i>＋</i>${p.gain}</p><p class="rigCost"><i>－</i>${p.cost}</p>${note}${act}</div>`
 }
 function rigCard(){
  if(rig.part&&parts[rig.part]){const p=parts[rig.part];return partCard(p,'bag',p.slot)}
  if(rig.slot){const slot=rig.slot,id=State.P.gear[slot];return id&&parts[id]?partCard(parts[id],'slot',slot):partCard(gearPart(slot),'base',slot)}
  return `<div class="rigCard base"><div class="rigCardHead"><span class="rigIco">${icon('rod')}</span><b>手竿</b><small>四槽装配台</small></div><p class="rigNote">点背包配件再点槽位装上，或直接拖进槽位；点已装槽位可卸下放回背包。</p></div>`
 }
 function isPreset(name){
  const set=rigPresets[name].set;
  return partSlots.every(s=>{const want=ownsPart(set[s.key])?set[s.key]:'';return (State.P.gear[s.key]||'')===want})
 }
 function rigHTML(a){
  const dl=dragLevels[dragIndex()],L=dragLevelsFor();
  const slots=partSlots.map(s=>{
   const p=gearPart(s.key),own=!!State.P.gear[s.key];
   const cls='rigSlot p-'+s.key+(own?'':' base')+(rig.slot===s.key?' on':'')+(rig.part&&parts[rig.part].slot===s.key?' want':'');
   const dot=s.key==='pad'?p.look.color:s.key==='spool'?p.look.line:s.key==='float'?p.look.c1:'#9fe6dc';
   return `<button class="${cls}" data-op="slot" data-v="${s.key}" aria-label="${s.name}：${p.name}${own?'，点按查看或卸下':'，基础件兜底'}" aria-pressed="${rig.slot===s.key}"><span class="rigIco">${icon(slotMeta(s.key).icon)}</span><span class="rigTxt"><small>${s.name}</small><b>${p.name}</b></span><i class="rigDot" style="background:${dot}"></i></button>`
  }).join('');
  const presets=Object.entries(rigPresets).map(([k,pr])=>{
   const lack=partSlots.filter(s=>!ownsPart(pr.set[s.key])).length;
   return `<button class="rigPreset${isPreset(k)?' cur':''}" data-op="preset" data-v="${k}" aria-label="${pr.name}套${lack?'，还缺 '+lack+' 件，缺的用基础件兜底':'，一键换整套'}">${pr.name}套${lack?'<i>缺'+lack+'</i>':''}</button>`
  }).join('');
  return `<div class="rigTop"><div class="rigRod" aria-hidden="true">${rigArt()}</div><div class="rigSlots">${slots}</div></div>
   <div class="rigPresets" role="group" aria-label="整套预设">${presets}</div>
   ${rigCard()}
   <div class="pop-drag"><span>卸力 <b>${dl.name} ${dl.cap}%</b><small>可切 ${L.map(i=>dragLevels[i].name).join(' / ')} · 底部按钮同步</small></span><button class="popAct" data-op="drag" id="dragBtn" aria-label="切换卸力档位，当前${dl.name}${dl.cap}%，点按在摩擦片覆盖的档位里切到下一档">${icon('reel')}切换</button></div>
   <div class="rigHintInline">${rigHint()}</div>
   ${bagLinks(true,rotBtn(a))}`
 }
 function popHTML(a){
  if(fish){
   const f=State.P.basket[a.i],sp=species[f.id];
   const total=State.P.basket.reduce((s,v)=>s+v.price,0);
   return `<div class="pop-head"><strong>${sp.name}</strong>${grade(sp.rarity)}</div>
    <small class="pop-meta">${bodyLabel(f)} · ${f.kg.toFixed(2)} kg</small>
    <div class="pop-acts">${rotBtn(a)}<button class="popAct" data-act="split" data-v="${a.i}" aria-label="拆解${a.name}">${icon('split')}拆解</button><button class="popAct hot" data-act="sell" data-v="${a.i}" aria-label="出售${a.name}，${f.price} 币">出售 ${cash(f.price)}</button></div>
    <div class="pop-links"><button data-op="tidy" id="tidy">整理</button>${State.P.basket.length>1?`<button data-act="sellAll" aria-label="全部出售，共 ${total} 币">全卖 ${cash(total)}</button>`:''}</div>`
  }
  if(a.type==='tool')return rigHTML(a);
  if(a.type.startsWith('part')&&parts[a.key]){
   const p=parts[a.key];
   return `<div class="pop-head"><strong>${p.name}</strong><span class="pop-n">× ${a.n}</span></div>${partCard(p,'spare',p.slot)}<div class="pop-links">${rotBtn(a)}<button data-op="tidy" id="tidy">整理</button><button data-act="craft" data-v="">制作台</button><button data-act="book" data-v="">图鉴</button><button data-act="shop" data-v="">商店</button></div>`
  }
  if(a.type==='lure'){
   const id=+a.key.slice(1),on=State.P.bait===id,name=baitNames[id];
   const fans=species.filter(s=>s.bait===id).map(s=>s.name).join(' · ');
   const equip=on?`<button class="popAct" disabled>${icon('check')}已挂</button>`:button('equip',icon('hook')+'挂钩','popAct hot',id,id&&!State.P.stock[id],'挂'+name);
   return `<div class="pop-head"><strong>${name}</strong><span class="pop-n">× ${a.n}</span></div><small class="pop-meta">${id===3?'活饵 · 巡查风险 · ':''}${fans}</small><div class="pop-acts">${rotBtn(a)}${equip}<button class="popAct" data-act="bait" data-v="">${icon('bait')}换饵</button></div>${bagLinks()}`
  }
  const pm=partMats[a.key];
  const desc=pm?pm:'制饵材料';
  const craft=pm?button('craft',icon('bowl')+'做配件','popAct hot','',false,'去制作台'):button('craft',icon('bowl')+'制饵','popAct hot','',false,'制饵');
  return `<div class="pop-head"><strong>${a.name}</strong><span class="pop-n">× ${a.n}</span></div><small class="pop-meta">${desc}</small>${rotBtn(a)||craft?`<div class="pop-acts">${rotBtn(a)}${craft}</div>`:''}${bagLinks(!pm)}`
 }
 function renderPop(){
  if(!pop)return;
  const bench=!!(selected&&selected.key==='rod'&&board.items.includes(selected));
  // 装配台比普通浮窗高得多：打开时让背包面板向上展开，托盘与装配台同屏可见（小屏仍可整体滚动）。
  if(!selected||selected.el.hidden){pop.hidden=true;pop.innerHTML='';pop.classList.remove('rig');benchOpen=false;$('overlay').classList.remove('bench');host.style.paddingBottom='';return}
  pop.innerHTML=popHTML(selected);pop.hidden=false;
  pop.classList.toggle('rig',bench);
  const w=wrap.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;
  if(bench){
   // 装配台固定挂在托盘下方：托盘网格完整露出，方便点选或把部件拖进槽位。
   const left=Math.max(4,Math.min(Math.round((w.width-pw)/2),w.width-pw-4));
   pop.style.left=left+'px';pop.style.top=Math.round(wrap.offsetHeight+8)+'px';
   $('overlay').classList.add('bench');host.style.paddingBottom=Math.round(pop.offsetHeight+12)+'px';
   if(!benchOpen){benchOpen=true;try{pop.scrollIntoView({block:'nearest'})}catch{}}
   return
  }
  $('overlay').classList.remove('bench');host.style.paddingBottom='';
  benchOpen=false;
  const r=selected.el.getBoundingClientRect();
  const left=Math.max(4,Math.min(Math.round(r.left-w.left+r.width/2-pw/2),w.width-pw-4));
  let top=Math.round(r.top-w.top-ph-8);
  if(top<4)top=Math.round(r.bottom-w.top+8);
  pop.style.left=left+'px';pop.style.top=top+'px';
 }
 function clearPending(){if(pending){pending.el.setAttribute('aria-pressed','false');pending=null}}
 function markSelected(a){
  selected?.el.setAttribute('aria-pressed','false');
  const wasRod=!!(selected&&selected.key==='rod');
  selected=a||null;
  selected?.el.setAttribute('aria-pressed','true');
  if(!(selected&&selected.key==='rod')){clearPending();rig={slot:null,part:null}}
  else if(!wasRod){clearPending();rig={slot:null,part:null}}
 }
 function select(a){markSelected(a);renderPop()}
 function pick(a){
  if(drag)return;
  if(a.type.startsWith('part')&&selected&&selected.key==='rod'){
   if(pending===a){clearPending();rig.part=null;renderPop();return}
   clearPending();pending=a;rig.part=a.key;rig.slot=parts[a.key].slot;a.el.setAttribute('aria-pressed','true');renderPop();return
  }
  select(selected===a?null:a)
 }

 pop.onclick=e=>{
  const b=e.target.closest('button[data-op]');
  if(!b||b.disabled)return;
  const op=b.dataset.op;
  if(op==='rotate')rotate();
  else if(op==='tidy')tidy();
  else if(op==='drag')cycleDrag();
  else if(op==='slot')slotTap(b.dataset.v);
  else if(op==='unload')unload(b.dataset.v);
  else if(op==='preset')applyPreset(b.dataset.v);
 };
 host.onkeydown=e=>{if(e.key==='Escape'&&selected){e.preventDefault();select(null)}};
 host.onpointerdown=e=>{
  if(e.target===tray||e.target===wrap||e.target===empty||e.target.classList.contains('trayCase')||e.target.classList.contains('brass'))select(null);
 };

 function position(a){
  const el=a.el;
  el.style.gridArea=area(a.x,a.y,a.w,a.h);
  el.setAttribute('aria-label',a.name+' '+a.w+'×'+a.h+' 格');
  const vertical=a.h>a.w;
  if(a.key==='rod'&&el.dataset.vertical!==String(vertical))el.innerHTML=storedRod(vertical);
  el.dataset.vertical=vertical;
  if(fish&&el.firstChild.width!==a.w*96)paintStoredFish(a)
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
  z=pageIndex;
  $('slotPages').hidden=board.count<2;
  $('slotPage').textContent=(z+1)+'/'+board.count;
  prev.disabled=z===0;next.disabled=z===board.count-1;
  for(const a of board.items){
   if(a===drag?.a)continue;
   a.el.hidden=a.z!==z;
   if(!a.el.hidden)position(a)
  }
  markCells();
  select(focus&&focus.z===z&&board.items.includes(focus)?focus:null);
 }
 prev.onclick=()=>{if(!drag)show(z-1)};
 next.onclick=()=>{if(!drag)show(z+1)};
 function tidy(){
  if(drag)return;
  const wasRod=!!(selected&&selected.key==='rod'),index=selected?.i,old=z;
  selected=null;pending=null;
  board=storageGrid(fish,true);
  bindItems();
  const focus=wasRod?board.items.find(a=>a.key==='rod'):board.items.find(a=>a.i===index);
  show(focus?focus.z:old,focus||null);
 }
 function cycleDrag(){
  if(drag)return;
  State.P.drag=nextDragIndex();
  State.save();audio.init();audio.play('tick',gearSound());dragHUD();renderPop();
 }
 // —— 四槽装配：装、卸、整套预设都先改存档，再验证背包能否装下，最后重建网格 ——
 function bagFits(){
  const tmp={},items=storageItems(false,tmp),b=createBoard({cols:BAG_COLS,rows:BAG_ROWS,items,fish:false,pack:true});
  return !b.overflow&&items.every(a=>a.z!=null)
 }
 function withGear(fn){
  const snap=JSON.stringify([State.P.gear,State.P.parts,State.P.slots]);
  fn();
  State.P.drag=dragIndex();
  if(!bagFits()){
   const [g,p,sl]=JSON.parse(snap);State.P.gear=g;State.P.parts=p;State.P.slots=sl;State.P.drag=dragIndex();
   toast('背包没空位，先腾出格子',1300);return false
  }
  State.save();return true
 }
 function afterGear(){
  board=storageGrid(false);bindItems();
  pending=null;
  const rod=board.items.find(x=>x.key==='rod')||null;
  show(rod?rod.z:z,rod);
  dragHUD();
 }
 function install(id){
  const p=parts[id];if(drag||!p||!State.P.parts.includes(id))return;
  const prev=State.P.gear[p.slot]||'';
  if(!withGear(()=>{
   State.P.parts.splice(State.P.parts.indexOf(id),1);
   if(prev)State.P.parts.push(prev);
   State.P.gear[p.slot]=id;
  }))return;
  audio.init();audio.play('tick',gearSound());
  rig={slot:p.slot,part:null};
  afterGear();
  toast(icon(slotMeta(p.slot).icon)+' 已装上 '+p.name+(prev?'，'+parts[prev].name+' 放回背包':''),1500);
 }
 function unload(slot){
  const id=State.P.gear[slot];if(drag||!id)return;
  if(!withGear(()=>{State.P.gear[slot]='';State.P.parts.push(id)}))return;
  audio.init();audio.play('tick',gearSound());
  rig={slot,part:null};
  afterGear();
  toast(icon(slotMeta(slot).icon)+' 已卸下 '+parts[id].name+'，放回背包',1400);
 }
 function slotTap(key){
  if(drag)return;
  if(rig.part){
   const p=parts[rig.part];if(!p)return;
   if(p.slot===key)install(rig.part);else toast('只能装进 '+slotMeta(p.slot).name,1100);
   return
  }
  if(rig.slot===key&&State.P.gear[key]){unload(key);return}
  rig.slot=rig.slot===key?null:key;renderPop();
 }
 function applyPreset(name){
  const pr=rigPresets[name];if(drag||!pr)return;
  const missing=partSlots.filter(s=>!ownsPart(pr.set[s.key])).length;
  if(!withGear(()=>{
   for(const s of partSlots){
    const want=pr.set[s.key],cur=State.P.gear[s.key]||'',target=ownsPart(want)?want:'';
    if(cur===target)continue;
    if(cur)State.P.parts.push(cur);
    if(target){const i=State.P.parts.indexOf(target);if(i>=0)State.P.parts.splice(i,1)}
    State.P.gear[s.key]=target;
   }
  }))return;
  audio.init();audio.play('tick',gearSound());
  rig={slot:null,part:null};
  afterGear();
  toast(icon('gear')+' 已换 '+pr.name+'套'+(missing?'（缺 '+missing+' 件，用基础件兜底）':''),1500);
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
 const el=a.el,bench=!!(selected&&selected.key==='rod'&&a.type.startsWith('part'));
 try{el.setPointerCapture(e.pointerId)}catch{}
 if(!bench)pop.hidden=true;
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
   if(d.bench){clearPending();pending=a;rig.part=a.key;rig.slot=parts[a.key].slot;a.el.setAttribute('aria-pressed','true');renderPop()}
   else markSelected(a);
   markCells()
  }
  a.el.classList.add('dragging');
  a.el.style.transform='translate('+dx+'px,'+dy+'px)';
  if(d.bench){
   // 拖部件时只找槽位：经过对应槽位高亮，其他位置不参与网格交换。
   const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('.rigSlot'),hit=slot&&slot.dataset.v===parts[a.key].slot?slot:null;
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
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.rigSlot');
    if(hit&&hit.dataset.v===parts[a.key].slot)install(a.key);
   }
   return
  }
  suppress=true;setTimeout(()=>{suppress=false},0);
  if(bench){
   if(e.type==='pointerup'&&slot&&slot.dataset.v===parts[a.key].slot)install(a.key);
   else{const rod=board.items.find(x=>x.key==='rod');if(rod)show(rod.z,rod)}
   return
  }
  if(e.type==='pointerup'&&dest)commit(a,dest);
  else show(a.z,a)
 }
 function bindItems(){
  tray.querySelectorAll('.piece').forEach(el=>el.remove());
  for(const a of board.items){
   const el=a.el=document.createElement('button');
   el.className='piece '+a.type;
   el.innerHTML=a.art;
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

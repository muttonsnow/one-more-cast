// storage.js — 背包与鱼篮的界面层：把 State.P 组装成网格物品，渲染、选中、拖拽、旋转与翻页。
// 纯摆放算法在 grid.js（createBoard）；这里只负责物品外观、DOM 与交互，坐标变化后调用 State.save()。
// 托盘默认只展示物品；点击物品才在附近弹出小浮窗，集中显示说明与操作按钮。
// 托盘网格用双倍密度（子格）：视觉格子更小，物品占格与容量按比例保持原样。
const CELL=2;
function dragIndex(){return clamp(Math.round(State.P.drag??dragDefault),0,dragLevels.length-1)}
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
  add('rod',3,State.P.rod?'竹节竿':'基础竿',icon('rod'),'tool');
  add('hook',1,State.P.hook?'细刃钩':'普通钩',icon('hook'),'tool');
  baitNames.forEach((name,i)=>{
   if(!i||State.P.stock[i])add('b'+i,2,name,baitIcon(i),'lure',i?State.P.stock[i]:'∞')
  });
  for(let [m,n] of Object.entries(State.P.bag))if(n)add(m,1,m,matIcon(m),'supply',n)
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
 const cols=fish?16:12,rows=fish?16:8,slots=State.P.slots??={};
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
function storedRod(vertical){
 const view=vertical?'0 0 50 150':'0 0 150 50';
 const angle=vertical?'translate(0 150) rotate(-90)':'';
 return `<svg class="stored-rod" viewBox="${view}" aria-hidden="true"><g transform="${angle}">
  <path d="M12 34Q105 9 141 14L40 31Z" fill="${State.P.rod?'#e79d3c':'#8fd8c8'}"/>
  <path d="M48 25Q109 11 141 14M140 14L42 31M141 14v11" fill="none" stroke="#d3e8cf" stroke-width=".9"/>
  <path d="M8 36 53 25" stroke="#8b512c" stroke-width="7"/>
  <path d="M7 34 52 23" stroke="#ffd28a" stroke-width="4"/>
  <path d="M27 31 44 27" stroke="#174652" stroke-width="7"/>
  <path d="m9 31 2 8m38-18 2 8m5-8 1 6m21-10 1 5m22-9 1 5m19-6v4" stroke="#ffe7a5" stroke-width="2"/>
  <circle cx="38" cy="34" r="8" fill="#e8a355"/><circle cx="38" cy="33" r="6" fill="#266478"/>
  <path d="m38 33 7 5m96-12v4q-2 5-5 0v-2" stroke="#fff0c4" stroke-width="1.5" fill="none"/>
  <circle cx="45" cy="38" r="2" fill="#ffdc8b"/></g></svg>`
}

function mountStorage(fish){
 let board=storageGrid(fish),z=board.items[0]?.z||0,selected=null,drag=null,suppress=false;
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

 // —— 小浮窗内容：只展示被点击物品的说明与相关按钮 ——
 const rotBtn=a=>a.w!==a.h?`<button class="popAct" data-op="rotate" id="turnSlot" aria-label="旋转${a.name}">${icon('turn')}旋转</button>`:'';
 const bagLinks=(withCraft=true)=>`<div class="pop-links"><button data-op="tidy" id="tidy">整理</button>${withCraft?'<button data-act="craft" data-v="">制饵</button>':''}<button data-act="book" data-v="">图鉴</button><button data-act="shop" data-v="">商店</button></div>`;
 function popHTML(a){
  if(fish){
   const f=State.P.basket[a.i],sp=species[f.id];
   const total=State.P.basket.reduce((s,v)=>s+v.price,0);
   return `<div class="pop-head"><strong>${sp.name}</strong>${grade(sp.rarity)}</div>
    <small class="pop-meta">${bodyLabel(f)} · ${f.kg.toFixed(2)} kg</small>
    <div class="pop-acts">${rotBtn(a)}<button class="popAct" data-act="split" data-v="${a.i}" aria-label="拆解${a.name}">${icon('split')}拆解</button><button class="popAct hot" data-act="sell" data-v="${a.i}" aria-label="出售${a.name}，${f.price} 币">出售 ${cash(f.price)}</button></div>
    <div class="pop-links"><button data-op="tidy" id="tidy">整理</button>${State.P.basket.length>1?`<button data-act="sellAll" aria-label="全部出售，共 ${total} 币">全卖 ${cash(total)}</button>`:''}</div>`
  }
  if(a.type==='tool'){
   const rod=a.key==='rod',has=State.P[a.key],m=rod?'韧线纤维':'润滑油';
   const name=rod?(has?'竹节竿':'基础竿'):(has?'细刃钩':'普通钩');
   const desc=rod?(has?'收线 +13% · 张力 −14%':'基础竿'):(has?'咬钩 +9%':'普通钩');
   const req=has?`${icon('check')}已装配`:`${matIcon(m)} ${matShort(m)} ${State.P.bag[m]}/2`;
   const up=has?`<button class="popAct" disabled>${icon('check')}已装配</button>`:button('upgrade',icon('plus')+'升级','popAct'+(State.P.bag[m]>=2?' hot':''),a.key,State.P.bag[m]<2,'升级'+name);
   const dl=dragLevels[dragIndex()];
   const dragCtl=rod?`<div class="pop-drag"><span>卸力 <b>${dl.name} ${dl.cap}%</b></span><button class="popAct" data-op="drag" id="dragBtn" aria-label="切换卸力档位，当前${dl.name}${dl.cap}%，点按切换下一档">${icon('reel')}切换</button></div><small class="pop-meta">鱼拉过卸力会自动出线；档位越高越少出线、猛冲硬收越易断线</small>`:'';
   return `<div class="pop-head"><strong>${name}</strong></div><small class="pop-meta">${desc} · ${req}</small><div class="pop-acts">${rotBtn(a)}${up}</div>${dragCtl}${bagLinks()}`
  }
  if(a.type==='lure'){
   const id=+a.key.slice(1),on=State.P.bait===id,name=baitNames[id];
   const fans=species.filter(s=>s.bait===id).map(s=>s.name).join(' · ');
   const equip=on?`<button class="popAct" disabled>${icon('check')}已挂</button>`:button('equip',icon('hook')+'挂钩','popAct hot',id,id&&!State.P.stock[id],'挂'+name);
   return `<div class="pop-head"><strong>${name}</strong><span class="pop-n">× ${a.n}</span></div><small class="pop-meta">${id===3?'活饵 · 巡查风险 · ':''}${fans}</small><div class="pop-acts">${rotBtn(a)}${equip}<button class="popAct" data-act="bait" data-v="">${icon('bait')}换饵</button></div>${bagLinks()}`
  }
  const gear=['韧线纤维','润滑油'].indexOf(a.key);
  const desc=gear<0?'制饵材料':gear===0?'升级钓竿材料 ×2':'升级鱼钩材料 ×2';
  const craft=gear<0?button('craft',icon('bowl')+'制饵','popAct hot','',false,'制饵'):'';
  return `<div class="pop-head"><strong>${a.name}</strong><span class="pop-n">× ${a.n}</span></div><small class="pop-meta">${desc}</small>${craft||rotBtn(a)?`<div class="pop-acts">${rotBtn(a)}${craft}</div>`:''}${bagLinks(!craft)}`
 }
 function renderPop(){
  if(!pop)return;
  if(!selected||selected.el.hidden){pop.hidden=true;pop.innerHTML='';return}
  pop.innerHTML=popHTML(selected);pop.hidden=false;
  const w=wrap.getBoundingClientRect(),r=selected.el.getBoundingClientRect();
  const pw=pop.offsetWidth,ph=pop.offsetHeight;
  const left=Math.max(4,Math.min(Math.round(r.left-w.left+r.width/2-pw/2),w.width-pw-4));
  let top=Math.round(r.top-w.top-ph-8);
  if(top<4)top=Math.round(r.bottom-w.top+8);
  pop.style.left=left+'px';pop.style.top=top+'px';
 }
 function markSelected(a){
  selected?.el.setAttribute('aria-pressed','false');
  selected=a||null;
  selected?.el.setAttribute('aria-pressed','true');
 }
 function select(a){markSelected(a);renderPop()}
 function pick(a){if(drag)return;select(selected===a?null:a)}

 pop.onclick=e=>{
  const b=e.target.closest('button[data-op]');
  if(!b||b.disabled)return;
  if(b.dataset.op==='rotate')rotate();
  else if(b.dataset.op==='tidy')tidy();
  else if(b.dataset.op==='drag')cycleDrag();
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
  const index=selected?.i,old=z;
  selected=null;
  board=storageGrid(fish,true);
  bindItems();
  const focus=board.items.find(a=>a.i===index);
  show(focus?focus.z:old,focus||null);
 }
 function cycleDrag(){
  if(drag)return;
  State.P.drag=(dragIndex()+1)%dragLevels.length;
  State.save();audio.init();audio.play('tick');dragHUD();renderPop();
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
  const el=a.el;
  el.setPointerCapture(e.pointerId);
  pop.hidden=true;
  const cell=tray.children[0].getBoundingClientRect();
  drag={id:e.pointerId,a,startX:e.clientX,startY:e.clientY,
   stepX:tray.children[1].getBoundingClientRect().left-cell.left,
   stepY:tray.children[cols].getBoundingClientRect().top-cell.top}
 }
 function move(e){
  if(e.pointerId!==drag?.id)return;
  const d=drag,a=d.a,dx=e.clientX-d.startX,dy=e.clientY-d.startY;
  if(!d.moved&&Math.hypot(dx,dy)<5)return;
  if(!d.moved){d.moved=true;markSelected(a);markCells()}
  a.el.classList.add('dragging');
  a.el.style.transform='translate('+dx+'px,'+dy+'px)';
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
  const {a,moved,dest,timer}=drag;
  clearTimeout(timer);drag=null;preview.hidden=true;
  a.el.style.transform='';a.el.classList.remove('dragging','invalid');
  if(!moved)return;
  suppress=true;setTimeout(()=>{suppress=false},0);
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

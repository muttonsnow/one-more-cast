// A tray contains whole items. Only committed moves update the save.
function storageGrid(fish,pack=false){
 const cols=fish?8:6,rows=fish?8:4,items=[],slots=State.P.slots??={};
 if(fish)State.P.basket.forEach((f,i)=>{
  const tier=bodyTier(f),sp=species[f.id];
  const w=2+tier,h=tier===2||tier===1&&![2,5,6].includes(f.id)?2:1;
  items.push({owner:f,key:'slot',w,h,name:bodyLabel(f)+sp.name,type:'catch r'+sp.rarity,i,
   art:'<canvas aria-hidden="true"></canvas>'})
 });
 else{
  function add(key,w,name,art,type,n=''){
   items.push({owner:slots,key,w,h:1,name,art,type,n,i:items.length})
  }
  add('rod',3,State.P.rod?'竹节竿':'基础竿',icon('rod'),'tool');
  add('hook',1,State.P.hook?'细刃钩':'普通钩',icon('hook'),'tool');
  baitNames.forEach((name,i)=>{
   if(!i||State.P.stock[i])add('b'+i,2,name,baitIcon(i),'lure',i?State.P.stock[i]:'∞')
  });
  for(let [m,n] of Object.entries(State.P.bag))if(n)add(m,1,m,matIcon(m),'supply',n)
 }
 function fits(a,x,y,z,w=a.w,h=a.h){
  return x>=0&&y>=0&&x+w<=cols&&y+h<=rows&&!items.some(b=>
   b!==a&&b.z===z&&x<b.x+b.w&&x+w>b.x&&y<b.y+b.h&&y+h>b.y)
 }
 function place(a,x,y,z,turn=false){
  if(turn)[a.w,a.h]=[a.h,a.w];
  Object.assign(a,{x,y,z});
  a.owner[a.key]=[x,y,z,Number(a.h>a.w)]
 }
 // Old three-value fish slots used a different coordinate system. Repack those
 // catches on first open, but keep all compatible tackle slots and new saves.
 if(!pack)for(const a of items){
  const p=a.owner[a.key];
  if(!Array.isArray(p)||!(p.length===4||!fish&&p.length===3)||!p.every(Number.isInteger))continue;
  const [x,y,z,r]=p;
  if(z>=0&&z<(fish?32:1)&&fits(a,x,y,z,r?a.h:a.w,r?a.w:a.h))place(a,x,y,z,r)
 }
 const waiting=items.filter(a=>a.z==null);
 if(pack||!fish)waiting.sort((a,b)=>b.w*b.h-a.w*a.h);
 for(const a of waiting){
  // Fill horizontal slots first. Try a vertical gap before opening a new page.
  findSlot:for(let z=0;z<=items.length;z++){
   if(!fish&&z) return storageGrid(false,true);
   for(const turn of [false,true]){
    const w=turn?a.h:a.w,h=turn?a.w:a.h;
    for(let y=0;y<=rows-h;y++)for(let x=0;x<=cols-w;x++){
     if(fits(a,x,y,z,w,h)){place(a,x,y,z,turn);break findSlot}
    }
   }
  }
 }
 function compact(){
  const pages=[...new Set(items.map(a=>a.z))].sort((a,b)=>a-b);
  for(const a of items)place(a,a.x,a.y,pages.indexOf(a.z));
  State.save();return pages.length||1
 }
 return {items,cols,rows,count:compact(),fits,place,compact}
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
 let board=storageGrid(fish),z=board.items[0]?.z||0,selected=null,drag=null;
 const host=$('trays');
 function detail(a){
  if(!a)return '<div class="empty-slot">'+icon('fish')+' 暂无鱼获</div>';
  const {key,i,name}=a;
  if(fish){
   const f=State.P.basket[i];
   return row(species[f.id].name+' '+grade(species[f.id].rarity),bodyLabel(f)+' · '+f.kg.toFixed(2)+' kg',button('split',icon('split'),'sub',i,false,'拆解'+name)+button('sell',cash(f.price),'btn',i,false,'出售'+name))
  }
  if(a.type==='tool'){
   let m=key==='rod'?'韧线纤维':'润滑油';
   return row(name,State.P[key]?'已装配':matIcon(m)+' '+m+' ×2',button('upgrade',icon(State.P[key]?'check':'plus'),'sub',key,State.P[key]||State.P.bag[m]<2,'升级'+name),a.art)
  }
  if(a.type==='lure'){
   let id=+key.slice(1),on=State.P.bait===id;
   return row(name+' × '+a.n,id===3?'活饵有巡查风险':species.filter(s=>s.bait===id).map(s=>s.name).join(' · '),button('equip',icon(on?'check':'hook')+(on?'已挂':'挂钩'),'btn',id,on),a.art)
  }
  let gear=['韧线纤维','润滑油'].indexOf(key);
  return row(name+' × '+a.n,gear<0?'制饵材料':['升级钓竿','升级鱼钩'][gear],gear<0?button('craft',icon('bowl'),'sub','',false,'制饵'):'',a.art)
 }
 function area(x,y,w,h){return (y+1)+'/'+(x+1)+'/span '+h+'/span '+w}
 const {cols,rows}=board;
 const nav=(id,label,aria)=>'<button id="'+id+'" aria-label="'+aria+'">'+label+'</button>';
 const pager='<div id="slotPages">'+nav('prevSlot',icon('back'),'上一页')+'<b id="slotPage"></b>'+nav('nextSlot',icon('arrow'),'下一页')+'</div>';
 host.innerHTML='<div class="traybar">'+(fish?icon('fish')+'<b>'+State.P.basket.length+'/32</b>':icon('tap')+' 拖放')+
  '<span class="space"></span>'+pager+nav('turnSlot',icon('turn')+'旋转','旋转选中的物品')+nav('tidy','整理','自动整理')+'</div>'+
  '<div id="gridTray" class="'+(fish?'aquatic':'')+'" style="--cols:'+cols+';--rows:'+rows+'">'+
  Array.from({length:rows*cols},(_,k)=>'<i style="grid-area:'+area(k%cols,Math.floor(k/cols),1,1)+'"></i>').join('')+
  '<div id="dropSlot" hidden></div></div><div id="slotInfo"></div>';
 const tray=$('gridTray'),preview=$('dropSlot'),turn=$('turnSlot'),prev=$('prevSlot'),next=$('nextSlot');
 function select(a){
  selected?.el.setAttribute('aria-pressed','false');
  selected=a;
  a?.el.setAttribute('aria-pressed','true');
  turn.disabled=!a||a.w===a.h;
  $('slotInfo').innerHTML=detail(a)
 }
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
  if(!drag)select(focus||board.items.find(a=>a.key==='b'+State.P.bait)||board.items.find(a=>a.z===z))
 }
 prev.onclick=()=>{if(!drag)show(z-1)};
 next.onclick=()=>{if(!drag)show(z+1)};
 $('tidy').onclick=()=>{
  if(drag)return;
  const index=selected?.i;
  board=storageGrid(fish,true);
  bindItems();
  const focus=board.items.find(a=>a.i===index);
  show(focus?.z||0,focus)
 };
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
  board.place(a,best.x,best.y,z,true);position(a);markCells();State.save()
 }
 turn.onclick=rotate;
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
  show(a.z,a)
 }
 function begin(e,a){
  if(drag||e.button!==0)return;
  select(a);
  const el=a.el;
  el.setPointerCapture(e.pointerId);
  const cell=tray.children[0].getBoundingClientRect();
  drag={id:e.pointerId,a,startX:e.clientX,startY:e.clientY,
   stepX:tray.children[1].getBoundingClientRect().left-cell.left,
   stepY:tray.children[cols].getBoundingClientRect().top-cell.top}
 }
 function move(e){
  if(e.pointerId!==drag?.id)return;
  const d=drag,a=d.a,dx=e.clientX-d.startX,dy=e.clientY-d.startY;
  if(!d.moved&&Math.hypot(dx,dy)<5)return;
  if(!d.moved){d.moved=true;markCells()}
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
  if(e.type==='pointerup'&&dest)commit(a,dest);
  else show(a.z,a)
 }
 function bindItems(){
  tray.querySelectorAll('.piece').forEach(el=>el.remove());
  for(const a of board.items){
   const el=a.el=document.createElement('button');
   el.className='piece '+a.type;
   el.innerHTML=a.art+(a.n?'<b>'+a.n+'</b>':'')+(a.key==='b'+State.P.bait?'<em>'+icon('check')+'</em>':'');
   tray.append(el);
   el.onclick=()=>{if(!drag)select(a)};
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

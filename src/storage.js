// storage.js — 背包与鱼篮的界面层：把 State.P 组装成网格物品，渲染、选中、拖拽、旋转与翻页。
// 纯摆放算法在 grid.js（createBoard）；这里只负责物品外观、DOM 与交互，坐标变化后调用 State.save()。
// 物品下方是详情区，选中后同屏操作，不遮挡物品与空位。
// 点手竿时显示四槽装配台：漂座 / 钩位 / 线杯 / 摩擦片，点背包部件再点槽位或直接拖进槽位；
// 点姜太公之杆（默认竹竿）只显示说明与切换按钮——竹竿不能装配件，所以没有装配台。
const CELL=2,BAG_COLS=14,BAG_ROWS=10,BASKET_COLS=16,BASKET_ROWS=16;
const partMats={'韧线纤维':'做线杯的材料','润滑油':'做摩擦片的材料','鱼骨':'做钓钩的材料','羽毛':'做钩与漂的绑扎材料','软木':'削浮漂的材料'};
function storageItems(fish,slots){
 const items=[];
 if(fish)State.P.basket.forEach((f,i)=>{
  const tier=bodyTier(f),sp=species[f.id];
  const w=(2+tier)*CELL,h=(tier===2||tier===1&&![2,5,6].includes(f.id)&&!(sp.depth<52)?2:1)*CELL;
  items.push({owner:f,key:'slot',w,h,name:bodyLabel(f)+sp.name,type:'catch r'+sp.rarity,i,
   art:'<canvas aria-hidden="true"></canvas>'})
 });
 else{
  function add(key,w,name,art,type,n='',h=1){
   items.push({owner:slots,key,w:w*CELL,h:h*CELL,name,art,type,n,i:items.length})
  }
  add('bamboo',3,'姜太公之杆',icon('bamboo'),'tool');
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
 if(board.overflow&&!pack)return storageGrid(fish,true);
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
 const tier=bodyTier(f),slim=[2,5,6].includes(f.id)||species[f.id].depth<52;
 const aspect=slim?(f.id===6?2.7:2.08):[1.84,1.58,1.48][tier];
 // 占格仍按档位（整数网格），格内的鱼按重量连续缩放与肥瘦渐变：轻的略小、重的顶满。
 const length=Math.min(Math.max(cv.width,cv.height)*.91,Math.min(cv.width,cv.height)*aspect)*(.70+.30*bodyLoad(f));
 const maxW=Math.max(cv.width,cv.height),maxH=Math.min(cv.width,cv.height);
 const fitted=fishIconLength(f.id,maxW,maxH,length);
 drawFish(c,f.id,0,0,fitted,0,false,false,bodyShape(f))
}

// Show the rod's reach directly, even when stored upright.
// 手竿图标也随四件套换色：线杯缠线色、垫片色与竿尖垂挂的小浮漂。
function storedRod(vertical){
 const G=handGear(),sp=G.spool.look,pd=G.pad.look,fl=G.float.look;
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

// 装配台里的立竿小图：浮漂（尾长/配色）、线杯（缠线色）、摇把旁的垫片色都随装配变化。
function rigArt(){
 const G=handGear(),sp=G.spool.look,pd=G.pad.look,fl=G.float.look,hk=G.hook.look;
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
 let pending=null,rig={slot:null,part:null};
 const host=$('trays');
 function area(x,y,w,h){return (y+1)+'/'+(x+1)+'/span '+h+'/span '+w}
 const {cols,rows}=board;
 const nav=(id,label,aria)=>'<button id="'+id+'" aria-label="'+aria+'">'+label+'</button>';
 const basket=fish?State.P.basket:[];
 const sellable=basket.filter(f=>!f.trial),sellLabel=sellable.some(f=>species[f.id].reward)?'全部结算':sellable.length===basket.length?'全部出售':'卖出非试钓鱼';
 const total=FishTrade.total(sellable);
 const weight=basket.reduce((sum,f)=>sum+f.kg,0);
 const loadout=fish?icon('fish')+basket.length+' / 32':icon('pack')+board.items.length+' 件';
 const resting=fish?
   (basket.length?`<span class="caseWeight">${icon('weight')}${weight.toFixed(2)} kg</span>
    ${sellable.length?`<button class="popAct hot" data-act="sellAll" aria-label="${sellLabel}，共 ${total} 币">${sellLabel} ${cash(total)}</button>`:'<span>试钓鱼可拆解</span>'}`:''):
   `<button data-op="currentRod" aria-label="查看当前钓竿">${icon(rodNow().reel?'rod':'bamboo')}${rodNow().reel?'手竿':'姜太公之杆'}</button>
    <button data-act="bait" data-v="" aria-label="更换鱼饵">${baitIcon(State.P.bait)}${baitNames[State.P.bait]}${icon('arrow')}</button>`;
 host.innerHTML=`<div class="caseTools">
    <span>${loadout}</span>
    <div id="slotPages"${board.count<2?' hidden':''}>${nav('prevSlot',icon('back'),'上一页')}<b id="slotPage"></b>${nav('nextSlot',icon('arrow'),'下一页')}</div>
    <button data-op="tidy" id="tidy"${board.items.length?'':' hidden'}>${icon('stash')}整理</button>
    ${fish?'':'<button data-act="craft" data-v="">'+icon('bowl')+'制作</button>'}
   </div>
   <div id="trayWrap" class="trayWrap"><div class="trayCase">
    <i class="brass tl"></i><i class="brass tr"></i><i class="brass bl"></i><i class="brass br"></i>
    <div id="gridTray" class="${fish?'aquatic':''}" style="--cols:${cols};--rows:${rows}">
    ${Array.from({length:rows*cols},(_,k)=>'<i style="grid-area:'+area(k%cols,Math.floor(k/cols),1,1)+'"></i>').join('')}
    <div id="dropSlot" hidden></div></div></div>
    <div id="trayEmpty" role="status"${board.items.length?' hidden':''}>${icon('basket')}<span>${fish?'鱼篮空空':'暂无物品'}</span></div>
   </div>
   <div class="caseInfo">${resting?'<div id="trayRest">'+resting+'</div>':''}<div id="trayPop" role="group" hidden></div></div>`;
 const tray=$('gridTray'),preview=$('dropSlot'),wrap=$('trayWrap'),pop=$('trayPop'),empty=$('trayEmpty'),prev=$('prevSlot'),next=$('nextSlot');
 const rotBtn=a=>a.w!==a.h?`<button class="popAct" data-op="rotate" id="turnSlot" aria-label="旋转${a.name}">${icon('turn')}旋转</button>`:'';
 const srcIcon={'基础件':'shield','制作台':'bowl','商店':'store','大鱼掉落':'fish'};
 // 槽位右侧的小样：漂尾配色与长短、钩形大小、缠线厚薄与线色、垫片颜色都按外观参数画，换件一眼看得出。
 function slotSwatch(p){
  const l=p.look;
  if(p.slot==='float'){
   const w=Math.max(1.6,l.tailW*1.05),tail=Math.max(4,l.tip*.34),mid=Math.max(6.5,11-tail);
   return `<svg class="rigSw" viewBox="0 0 24 24" aria-hidden="true">${l.glow?`<circle cx="12" cy="16" r="9.4" fill="#b7f56a" opacity=".24"/>`:''}<line x1="12" y1="2" x2="12" y2="${mid.toFixed(1)}" stroke="${l.c2}" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/><line x1="12" y1="${mid.toFixed(1)}" x2="12" y2="11" stroke="${l.c1}" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/><ellipse cx="12" cy="16" rx="5.2" ry="6.2" fill="#ff5a2a"/><path d="M6.9 14.6h10.2" stroke="#ffe4a4" stroke-width="2"/></svg>`
  }
  if(p.slot==='hook'){
   const s=(l.scale||1)*1.05,w=Math.max(1.1,(l.wire||1.5)*.85);
   return `<svg class="rigSw" viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(13.4 4.6) scale(${s})" fill="none" stroke-linecap="round"><path d="M0 0v6.4a3.7 3.7 0 0 1-7.4 0V4.2" stroke="#dff5ec" stroke-width="${w}"/><circle cx="0" cy="0" r="1.7" fill="#eab66b" stroke="none"/></g></svg>`
  }
  if(p.slot==='spool'){
   const r=Math.max(4.6,(l.full||24.5)*.3);
   return `<svg class="rigSw" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#10363b" stroke="#e9b35f" stroke-width="1.7"/><circle cx="12" cy="12" r="${r.toFixed(1)}" fill="none" stroke="${l.line}" stroke-width="2.3"/><circle cx="12" cy="12" r="2.1" fill="${l.coil}"/></svg>`
  }
  return `<svg class="rigSw" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="${l.color}" stroke="#261a0d" stroke-width="1.6"/><circle cx="12" cy="12" r="3.2" fill="#0b2d38"/><circle cx="12" cy="12" r="8.6" fill="none" stroke="#ffffff30" stroke-width="1"/></svg>`
 }
 const tierPips=t=>t?`<span class="rigTier" aria-label="${t===2?'高级部件':'进阶部件'}">${'<i></i>'.repeat(t)}</span>`:'';
 // 图形化指标：一格一个读数（1–5），高于基础件为绿、低于基础件为橙、持平为灰；完整收益/代价留在 aria-label 里。
 function barsHTML(p){
  return `<div class="rigBars">${partBars(p).map(b=>`<span class="rigStat${b.d>0?' up':b.d<0?' down':''}" title="${b.k}"><i>${b.k}</i><b>${[0,1,2,3,4].map(i=>`<s${i<b.n?' class="on"':''}></s>`).join('')}</b></span>`).join('')}</div>`
 }
 // 部件卡：图标＋名称＋来源徽章＋阶数点＋格条；摩擦片的档位条就是卸力调档处（装着时点档位直接切）。
 // 已装槽位右上角是卸下按钮。
 function partCard(p,from,slot){
  const unload=from==='slot'?`<button class="rigUnload" data-op="unload" data-v="${slot}" aria-label="卸下${p.name}放回背包">${icon('recall')}<span>卸下</span></button>`:'';
  const live=p.slot==='pad'&&(from==='slot'||from==='base');
  const range=p.levels?`<div class="rigRange${live?' live':''}" role="${live?'group':'img'}" aria-label="${live?'卸力档位，点选切换':'可用卸力档位'}：${p.levels.map(i=>dragLevels[i].name).join(' ')}">${dragLevels.map((d,i)=>{
   const ok=p.levels.includes(i),cur=live&&dragIndex(handGear())===i,cls=`${ok?'on':''}${cur?' cur':''}`;
   return live?`<button class="${cls}" data-op="dragset" data-v="${i}" ${ok?'':'disabled'} aria-label="${d.name} ${d.cap}%" aria-pressed="${cur}">${d.name}</button>`:`<i class="${cls}">${d.name}</i>`
  }).join('')}</div>`:'';
  const note=from==='spare'?`<div class="pop-acts"><button data-op="fit" class="popAct hot">${icon('rod')}装到手竿</button></div>`:'';
  return `<div class="rigCard${p.tier===0?' base':''}" aria-label="${p.name}：${p.gain}；${p.cost}"><div class="rigCardHead"><span class="rigIco p-${p.slot}">${icon(slotMeta(p.slot).icon)}</span><b>${p.name}</b>${tierPips(p.tier)}<span class="rigSrc" role="img" aria-label="${p.source}" title="${p.source}">${icon(srcIcon[p.source]||'shield')}</span>${unload}</div>${range}${barsHTML(p)}${note}</div>`
 }
 function rigCard(){
  if(rig.part&&parts[rig.part]){const p=parts[rig.part];return partCard(p,'bag',p.slot)}
  if(rig.slot){const slot=rig.slot,id=State.P.gear[slot];return id&&parts[id]?partCard(parts[id],'slot',slot):partCard(gearPart(slot),'base',slot)}
  return `<div class="rigTip">${icon('tap')}<span>选配件，再点槽位或拖入</span></div>`
 }
 function rigHTML(a){
  const slots=partSlots.map(s=>{
   const p=gearPart(s.key),own=!!State.P.gear[s.key];
   const cls='rigSlot p-'+s.key+(own?'':' base')+(rig.slot===s.key?' on':'')+(rig.part&&parts[rig.part].slot===s.key?' want':'');
   return `<button class="${cls}" data-op="slot" data-v="${s.key}" aria-label="${s.name}：${p.name}${own?'，点按查看或卸下':'，基础件兜底'}" aria-pressed="${rig.slot===s.key}"><span class="rigIco">${icon(slotMeta(s.key).icon)}</span><span class="rigTxt"><small>${s.name}</small><b>${p.name}</b></span>${slotSwatch(p)}</button>`
  }).join('');
 const hint=rigHintFor(handGear()),held=State.P.rod==='hand';
 return `<div class="rigTop"><div class="rigRod" aria-hidden="true">${rigArt()}</div><div class="rigSlots">${slots}</div></div>
   ${rigCard()}
   ${hint?`<div class="rigHintInline">${icon('warn')}<span>${hint}</span></div>`:''}
   <div class="rodSwitch">${rotBtn(a)}${held?`<span class="rodOn">${icon('check')}当前使用手竿</span>`:`<span class="rigHeld">当前拿着姜太公之杆</span>${button('rod',icon('rod')+'换上手竿','popAct hot','hand',false,'换上手竿')}`}</div>`
 }
 function bambooHTML(a){
  const on=rodNow().key==='bamboo';
  return `<div class="rodCard"><div class="rodFig" aria-hidden="true">${storedBamboo(true)}</div>
   <div class="rodTxt">
    <div class="pop-head"><strong>姜太公之杆</strong><span class="rodTag">竹竿</span></div>
    <details><summary>${icon('clock')}平均 12 分钟一口 ${icon('down')}</summary>
     <p>愿者上钩，随机咬饵，不是到点必咬。不能装配件，没有线轮和浮漂。</p>
     <p>线绷紧时提竿，命中一次直接钓到，不用遛鱼。</p>
    </details>
   </div></div>
   <div class="pop-acts">${rotBtn(a)}${on?`<button class="popAct worn" disabled>${icon('check')}当前使用</button>`:button('rod',icon('bamboo')+'换上竹竿','popAct hot','bamboo',false,'换上姜太公之杆')}</div>`
 }
 function popHTML(a){
  if(fish){
   const f=basket[a.i],sp=species[f.id],offer=FishTrade.quote(f),verb=sp.reward?'放流':'出售';
   return `<div class="pop-head"><strong>${sp.name}</strong>${grade(sp.rarity)}</div>
    <small class="pop-meta">${bodyLabel(f)} · ${f.kg.toFixed(2)} kg · ${f.trial?'试钓不可售':localShop().keeper+(sp.reward?'放流奖励':'收购')}</small>
    <div class="pop-acts">${rotBtn(a)}<button class="popAct" data-act="split" data-v="${a.i}" aria-label="拆解${a.name}">${icon('split')}拆解</button>${f.trial?'':`<button class="popAct hot" data-act="sell" data-v="${a.i}" aria-label="${verb}${a.name}，${offer} 币">${verb} ${cash(offer)}</button>`}</div>`
  }
  if(a.type==='tool')return a.key==='bamboo'?bambooHTML(a):rigHTML(a);
  if(a.type.startsWith('part')&&parts[a.key])return partCard(parts[a.key],'spare',parts[a.key].slot);
  const prefix=`<div class="pop-head">${a.art}<strong>${a.name}</strong><span class="pop-n">× ${a.n}</span></div>`;
  if(a.type==='lure'){
   const id=+a.key.slice(1),on=State.P.bait===id;
   const fans=fishPool().filter(i=>species[i].bait===id).map(i=>species[i].name);
   const active=fans.slice(0,3).join('、')+(fans.length>3?'等':'');
   const equip=on?`<button class="popAct worn" disabled>${icon('check')}已挂</button>`:button('equip',icon('hook')+'挂钩','popAct hot',id,id&&!State.P.stock[id],'挂'+a.name);
   return prefix+`<small class="pop-meta" title="${fans.join('、')}">${id===3?'<b>巡查风险</b> ':''}${active?'本地 · '+active:'本地无偏好鱼种'}</small>
    <div class="pop-acts">${rotBtn(a)}<button class="popAct" data-act="bait" data-v="">${icon('bait')}换饵</button>${equip}</div>`
  }
  const pm=partMats[a.key];
  return prefix+`<small class="pop-meta">${pm||'制饵材料'}</small>
   <div class="pop-acts">${button('craft',icon('bowl')+(pm?'做配件':'制饵'),'popAct hot',pm?1:0,false,'去制作台')}</div>`
 }
 function renderPop(){
  const show=!!selected&&!selected.el.hidden;
  const bench=show&&selected.key==='rod';
  pop.hidden=!show;
  pop.classList.toggle('rig',bench);
  $('overlay').classList.toggle('bench',bench);
  if($('trayRest'))$('trayRest').hidden=show;
  if(!show){pop.innerHTML='';return}
  pop.setAttribute('aria-label',selected.name);
  pop.innerHTML=popHTML(selected);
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

 host.onclick=e=>{
  const b=e.target.closest('button[data-op]');
  if(!b||b.disabled)return;
  const op=b.dataset.op;
  if(op==='currentRod'){const item=board.items.find(a=>a.key===(rodNow().reel?'rod':'bamboo'));if(item)show(item.z,item)}
  else if(op==='fit'&&selected&&parts[selected.key]){const id=selected.key;select(board.items.find(a=>a.key==='rod'));install(id)}
  else if(op==='rotate')rotate();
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
  const held=(a.key==='bamboo'&&rodNow().key==='bamboo')||(a.key==='rod'&&rodNow().key==='hand');
  el.setAttribute('aria-label',a.name+(held||el.classList.contains('baitOn')?'（当前使用）':'')+(a.n?' × '+a.n:'')+' '+a.w+'×'+a.h+' 格');
  const vertical=a.h>a.w;
  if((a.key==='rod'||a.key==='bamboo')&&el.dataset.vertical!==String(vertical))el.innerHTML=a.key==='bamboo'?storedBamboo(vertical):storedRod(vertical);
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
  if(!fish)host.querySelector('.caseTools>span').innerHTML=icon('pack')+board.items.length+' 件';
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
  const heldRod=selected&&(selected.key==='rod'||selected.key==='bamboo'),wasRod=heldRod?selected.key:'',index=selected?.i,old=z;
  selected=null;pending=null;
  board=storageGrid(fish,true);
  bindItems();
  const focus=wasRod?board.items.find(a=>a.key===wasRod):board.items.find(a=>a.i===index);
  show(focus?focus.z:old,focus||null);
 }
// —— 四槽装配：装、卸都先改存档，再验证背包能否装下，最后重建网格 ——
// 卸力不再单独设按钮：点摩擦片槽位，在部件卡的档位条里直接点 松 / 偏松 / 适中 / 偏紧 / 紧。
function setDrag(i){
 const G=handGear(),L=dragLevelsFor(G);if(drag||!L.includes(i)||State.P.drag===i)return;
 State.P.drag=i;State.save();audio.init();audio.play('tick',gearSound());sync();renderPop();
}
 function bagFits(){
  const tmp={},items=storageItems(false,tmp),b=createBoard({cols:BAG_COLS,rows:BAG_ROWS,items,fish:false,pack:true});
  return !b.overflow&&items.every(a=>a.z!=null)
 }
 function withGear(fn){
  const snap=JSON.stringify([State.P.gear,State.P.parts,State.P.slots,State.P.drag]);
  fn();
  State.P.drag=dragIndex(handGear());
  if(!bagFits()){
   [State.P.gear,State.P.parts,State.P.slots,State.P.drag]=JSON.parse(snap);
   toast('背包没空位，先腾出格子',1300);return false
  }
  State.save();return true
 }
 function afterGear(){
  board=storageGrid(false);bindItems();
  pending=null;
  const rod=board.items.find(x=>x.key==='rod')||null;
  show(rod?rod.z:z,rod);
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
    for(const slot of pop.querySelectorAll('.rigSlot'))slot.classList.toggle('want',slot.dataset.v===parts[a.key].slot);
   }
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
   const held=(a.key==='bamboo'&&rodNow().key==='bamboo')||(a.key==='rod'&&rodNow().key==='hand');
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

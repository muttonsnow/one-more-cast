// 弹窗共用的湖畔剪影，绘制在标题之上。
function shoreMark(){
 const pines=(flip)=>'<g fill="#0a2530" transform="'+(flip?'translate(360 0) scale(-1 1)':'')+'">'+
 [51,39,31,44,22,28,14,19,10].map((h,j)=>'<path transform="translate('+(j*11+4)+' 85) scale('+h/40+')" d="M0-40 -8-23 -4-24 -11-12 -7-13 -14 1H13L6-13 10-11 4-24 8-23Z"/>').join('')+'</g>';
 return `<svg class="shoreMark" viewBox="0 0 360 114" aria-hidden="true">
 <defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#143541"/><stop offset=".67" stop-color="#598583"/><stop offset="1" stop-color="#0a2530"/></linearGradient></defs>
 <path fill="url(#dusk)" d="M0 0H360V114H0Z"/>
 <circle cx="180" cy="49" r="27" fill="#f7d795" opacity=".09"/><circle cx="180" cy="49" r="22" fill="#ffe0a1"/>
 <path fill="#f7e2ae" opacity=".55" d="M96 42h80l-56-2zm105 9h66l-32-3zm-20-21h37l-16-1z"/>
 <path fill="#436b71" d="M0 83V46l33-11 37 21 39-19 59 32 47-14 46-26 60 32 39-9v31Z"/>
 <path fill="#a6c1af" d="m69 57 40-20 21 11-19-5-6 6 1-6zm152-5 40-23 26 14-27-8-8 9 1-6z"/>
 <path fill="#234953" d="M0 80V45l40 18 20-7 54 11 23-5 37 15 49-9 28-12 39 5 23-15 47 12v24Z"/>
 <path fill="#ebce8a" d="M154 80h52l-20 2 10 2-27 1-8-2 17-1zm16 8 24 1-19 1zm7 5h8l-7 1z"/>
 <path fill="#0a2530" d="M0 70l126 14-61 4 91 6-34 4 103 1 67-9-61-5 129-17v46H0Z"/>
 <path fill="none" stroke="#142f36" stroke-width="1.6" d="M124 22q6 0 8 4 3-5 9-6m-2 10q4 0 6 3 3-4 6-4m64-16q4 0 5 3 3-4 7-4"/>
 ${pines(false)+pines(true)}</svg>`
}
function stationTabs(kind){
 return '<nav class="pageTabs" role="tablist" aria-label="背包、图鉴、商店">'+
  [['bag','pack','背包'],['book','book','图鉴'],['shop','store','商店']].map(([k,p,n])=>
   `<button role="tab" class="${k===kind?'on':''}" aria-selected="${k===kind}" aria-label="${n}" data-act="${k}">${icon(p)}<span>${n}</span></button>`).join('')+'</nav>'
}

// menus.js — 覆盖层菜单的路由与临时状态：打开/关闭页面、图鉴体态预览、强化二选一、揉饵进度。
// 视图模板在 views.js，业务动作在 actions.js；page/pageArg 由这里持有，game.js 只读取。
let releaseMenu,page='',pageArg,mix,offers=[],bookPreview=null,selected=7,workshop=0;
// Use the same renderer as a landed fish, with no catch, price, or save operation.
function previewBody(value){
 if(page!=='book')return;
 const id=Math.floor(value/3),tier=value%3,sp=species[id],range=sizeTierRange(id,tier);
 if(!sp||!bodyLabels[tier]||!range)return;
 bookPreview={phase:'landed',age:1,fish:{id,kg:(range[0]+range[1])/2}};
 $('overlay').style.visibility='hidden';$('hud').hidden=true;
 const shown=$('study');shown.hidden=false;
 if(shown.dataset.id!==String(id)){
  shown.dataset.id=id;
  const tiers=sizeTiers(id);
  shown.innerHTML=`<div class="study-top"><div>${icon('book')} ${sp.name}</div>${button('unstudy',icon('x'),'round','',false,'返回图鉴')}</div><div class="study-bottom" style="--sizes:${tiers.length}">${tiers.map(({tier:k,low,high})=>button('study',`<strong>${bodyLabels[k]}</strong><small>${low.toFixed(2)}–${high.toFixed(2)} kg</small>`,'study-size',id*3+k)).join('')}</div>`
 }
 shown.querySelectorAll('.study-size').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.v)%3===tier)));
 art.paint(ctx,W,H,R,bookPreview,T,State.E)
}
function endPreview(){
 bookPreview=null;$('study').hidden=true;
 $('overlay').style.visibility='';$('hud').hidden=false;
 art.paint(ctx,W,H,R,State.S,T,State.E)
}
function closePage(){
 if(bookPreview)return endPreview();
 if(page==='offer')return;
 releaseMenu?.();releaseMenu=null;
 page='';$('overlay').hidden=true;$('overlay').classList.remove('bench');$('panel').innerHTML='';sync();
}
function offerTraits(){
 let ids=traits.map((_,i)=>i).filter(i=>!has(i));offers=[];
 if(!State.E.perks.length)offers.push(1);
 while(offers.length<Math.min(2,ids.length)){let pool=ids.filter(i=>!offers.includes(i));offers.push(pool[Math.floor(Math.random()*pool.length)])}
 openPage('offer')
}
function openPage(kind,arg){
 if(kind==='console'&&current()!=='ready')return toast(badge('recall','先收竿'));
 if(current()==='hook'||(kind!=='help'&&['fight','bite','approach','submerged','casting'].includes(current())))return;
 if(current()==='waiting'&&!(kind==='bait'&&arg?.quick)&&['bag','bait','shop','map','craft','book','traits'].includes(kind))return toast(badge('recall','先收竿'));
 releaseMenu?.();releaseMenu=null;
 let prev=page,panel=$('panel'),old=$('menuBody')?.scrollTop||0;page=kind;pageArg=arg;
 $('toast').hidden=true;
 if(kind==='craft'&&prev!=='craft')mix={id:1,step:0,spice:false,amount:0};
 if(kind==='shop'&&prev!=='shop'&&shopChats.has(localShop()))keeperLine(localShop(),true);
 if(kind==='shop'&&(prev!=='shop'||!onShelf(selected))){
  // 通过“补货”进店时，直接选中缺少的原料或正在使用的饵料。
  selected=localSku();
  if(prev==='craft')selected=!State.P.bag['麦粉']?3:mix.id===1?4:5;
  if(prev==='bait')selected=equipmentIndex[State.P.bait]??Math.max(0,State.P.bait-1);
 }
 if(kind==='shop'&&onShelf(arg?.product))selected=arg.product;
 if(kind==='craft'&&prev!=='craft')workshop=arg===1?1:0;
 const view=pageView(kind,arg,{mix,offers,selected,workshop});
 if(!view)return closePage();
 const {title,html,coins,back}=view;
 const overlay=$('overlay'),modal=['settings','notice','offer','split','traits','bait'].includes(kind);
 overlay.hidden=false;overlay.classList.remove('bench');
 overlay.classList.toggle('compact',modal);
 overlay.dataset.view=kind;panel.setAttribute('aria-label',title);
 const tabs=['bag','shop','book'].includes(kind);
 const prevKey=panel.dataset.view;panel.dataset.view=kind;
 const heading=tabs?stationTabs(kind):'<h2>'+title+'</h2>';
 const backBtn=back?button(back,icon('back'),'back','',false,'返回'):'';
 const exitBtn=kind==='offer'?'':button('close',icon('x'),'x','',false,'关闭');
 const head=modal?shoreMark()+'<div class="bar">'+backBtn+heading+exitBtn+'</div>':
  '<div class="bar">'+backBtn+heading+'<span class="space"></span>'+(coins?cash(kind==='shop'?shopBalance():fareNumber(State.P.coins)):'')+exitBtn+'</div>';
 // 在图鉴里切换水域时复用缩略图。
 const previous=new Map();
 if(prev===kind&&kind==='book')panel.querySelectorAll('.chartList[data-painted] canvas[data-chart]').forEach(cv=>previous.set(cv.dataset.chart,cv));
 const top=kind==='ticket'?airHeader(arg)+exitBtn:kind==='flight'?'':head;
 panel.innerHTML=top+'<div id="menuBody">'+html+'</div>';
 if(prevKey!==kind||prev!==kind)panel.animate?.([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:175,easing:'ease-out'});
 panel.querySelectorAll('[data-fish]').forEach(paintPreview);
 if(kind==='map'||kind==='book'||kind==='ticket')paintCharts(panel,previous);
 if(kind==='console')bindConsole();
 if(kind==='basket'||kind==='bag')mountStorage(kind==='basket');
 if(kind==='craft'&&$('bowl'))bindBowl();
 if(kind==='bait')bindBaitRow(panel.querySelector('.baitChoices'));
 $('menuBody').scrollTop=prev===kind?old:0
}

// 保留店主的交谈与局部动画，只更新商品详情和购买状态。
function updateShop(i,bought=false){
 selected=i;$('toast').hidden=true;
 const panel=$('panel');
 for(const el of panel.querySelectorAll('.stock')){
  const active=Number(el.dataset.v)===i;
  el.setAttribute('aria-pressed',active);
  if(bought&&active&&['part','kit','rod'].includes(shopGoods[i]?.[3])){
   el.querySelector('small').innerHTML=icon('check');
   el.setAttribute('aria-label',shopGoods[i][0]+'，已拥有')
  }
 }
 if(bought)panel.querySelector('.bar .cash').outerHTML=cash(shopBalance());
 panel.querySelector('.trade').innerHTML=marketTrade(localShop(),i)
}

function stir(v){
 if(!mix||mix.step!==4||page!=='craft')return;
 mix.amount+=v;paintBowl(mix);
 if(mix.amount>=10){mix.step=5;openPage('craft');audio.play('land')}
 else $('knead').value=Math.round(mix.amount*10)
}
function bindBowl(){
 let cv=$('bowl'),p;cv.width=640;cv.height=295;paintBowl(mix);
 cv.onpointerdown=e=>{p=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(!p||!cv.hasPointerCapture(e.pointerId))return;stir(Math.hypot(e.clientX-p[0],e.clientY-p[1])/43);p=[e.clientX,e.clientY]};
 cv.onpointerup=cv.onpointercancel=()=>p=null
}

function bindBaitRow(row){
 const current=row.querySelector(':disabled');
 if(current)row.scrollLeft=current.getBoundingClientRect().left-row.getBoundingClientRect().left+(current.offsetWidth-row.clientWidth)/2;
 const left=row.previousElementSibling,right=row.nextElementSibling;
 function updateArrows(){
  left.disabled=row.scrollLeft<1;
  right.disabled=row.scrollWidth-row.clientWidth-row.scrollLeft<1
 }
 function shift(direction){
  const step=row.firstElementChild.offsetWidth;
  row.scrollLeft+=direction*step*Math.max(1,Math.floor(row.clientWidth/step)-1);
  updateArrows()
 }
 left.onclick=()=>shift(-1);right.onclick=()=>shift(1);
 row.onscroll=updateArrows;
 const observer=new ResizeObserver(updateArrows);
 observer.observe(row);
 const release=releaseMenu;
 releaseMenu=()=>{observer.disconnect();release?.()};
 updateArrows();
 // 触屏由浏览器原生滚动，鼠标也可以按住拖动。
 let start=null,moved=false;
 row.onpointerdown=e=>{
  moved=false;
  if(e.pointerType==='mouse'&&e.button===0)start={x:e.clientX,left:row.scrollLeft}
 };
 row.onpointermove=e=>{
  if(!start||!(e.buttons&1))return;
  const dx=e.clientX-start.x;
  if(!moved&&Math.abs(dx)<5)return;
  if(!moved)row.setPointerCapture(e.pointerId);
  moved=true;row.scrollLeft=start.left-dx
 };
 row.onpointerup=row.onpointercancel=()=>start=null;
 row.addEventListener('click',e=>{
  if(moved&&e.detail){e.stopPropagation();e.preventDefault()}
 },true)
}

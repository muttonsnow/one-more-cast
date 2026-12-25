// menus.js — 覆盖层菜单的路由与临时状态：打开/关闭页面、图鉴体态预览、强化二选一、揉饵进度。
// 视图模板在 views.js，业务动作在 actions.js；page/pageArg 由这里持有，game.js 只读取。
let page='',pageArg,mix,offers=[],bookPreview=null;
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
 page='';$('overlay').hidden=true;$('overlay').classList.remove('bench');$('panel').innerHTML='';sync();
}
function offerTraits(){
 let ids=traits.map((_,i)=>i).filter(i=>!has(i));offers=[];
 if(!State.E.perks.length)offers.push(1);
 while(offers.length<Math.min(2,ids.length)){let pool=ids.filter(i=>!offers.includes(i));offers.push(pool[Math.floor(Math.random()*pool.length)])}
 openPage('offer')
}
function openPage(kind,arg){
 if((current()==='fight'||current()==='bite'||current()==='approach'||current()==='submerged'||current()==='casting')&&kind!=='help')return;
 if(current()==='waiting'&&['bag','bait','shop','map','craft','book','traits'].includes(kind))return toast(badge('recall','先收竿'));
 let prev=page,panel=$('panel'),old=$('menuBody')?.scrollTop||0;page=kind;pageArg=arg;
 $('toast').hidden=true;
 if(kind==='craft'&&prev!=='craft')mix={id:1,step:0,spice:false,amount:0};
 const view=pageView(kind,arg,{mix,offers});
 if(!view)return closePage();
 const {title,html,coins,back}=view;
 $('overlay').hidden=false;$('overlay').classList.remove('bench');
 // 背包 / 图鉴 / 商店共用同一页头：三个页签并排切换，不再互相跳转返回。
 const tabs=kind==='bag'||kind==='book'||kind==='shop'
  ?`<div class="pageTabs" role="tablist" aria-label="背包、图鉴、商店">${[['bag','背包'],['book','图鉴'],['shop','商店']].map(([k,n])=>`<button role="tab" class="${k===kind?'on':''}" aria-selected="${k===kind}" data-act="${k}" data-v="">${n}</button>`).join('')}</div>`
  :`<h2>${title}</h2>`;
 panel.innerHTML=`<div class="bar">${back?button(back,icon('back'),'back','',false,'返回'):''}${tabs}<span class="space"></span>${coins?cash(State.P.coins):''}${kind!=='offer'?'<button aria-label="关闭" data-act="close" class="x">'+icon('x')+'</button>':''}</div><div id="menuBody">${html}</div>`;
 panel.querySelectorAll('[data-fish]').forEach(paintPreview);
 if(kind==='basket'||kind==='bag')mountStorage(kind==='basket');
 if(kind==='craft')bindBowl();
 $('menuBody').scrollTop=prev===kind?old:0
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

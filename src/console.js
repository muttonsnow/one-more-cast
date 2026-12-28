// 手机端控制台只接收金额和游戏内已有的鱼种、地图编号。
// 金币与所在地写入常规存档，指定鱼种保留至入篮、取消或刷新。
function hudBalance(n){
 if(n>=1e8)return +(n/1e8).toFixed(2)+'亿';
 if(n>=1e6)return +(n/1e4).toFixed(1)+'万';
 return n
}
function consoleView(){
 const id=State.targetFish,fish=species[id];
 const amount=[1000,10000,100000].map(n=>button('credit','+'+fareNumber(n),'coinStep',n,false,'增加 '+n+' 金币')).join('');
 const pick=button('targets',(fish?smallFish(id):icon('fish'))+
  '<span><strong>'+(fish?fish.name:'指定鱼种')+'</strong><small>'+(fish?'入篮后恢复随机':'下一条 · 随机')+'</small></span>'+icon('arrow'),'fishSelect');
 return '<div class="toolsDesk">'+
  '<div class="coinSteps">'+amount+'</div>'+
  '<form id="creditForm" autocomplete="off"><input id="coinAmount" type="text" inputmode="numeric" enterkeyhint="done" placeholder="自定义金币" aria-label="增加金币数量">'+
  '<button class="btn" type="submit">'+icon('plus')+' 加金币</button></form>'+
  '<div id="coinFeedback" role="status"></div>'+
  '<div class="targetRow">'+pick+(fish?button('randomFish','取消指定','undoTarget'):'')+'</div>'+
  '<h3 class="warpHead">'+icon('pin')+'免费传送</h3>'+waterPicker(State.E.region,false,true)+'</div>'
}
function bindConsole(){
 $('creditForm').onsubmit=e=>{
  e.preventDefault();
  creditCoins($('coinAmount').value)
 }
 $('coinAmount').oninput=()=>{$('coinFeedback').textContent=''}
}
function creditCoins(value){
 if(page!=='console'||current()!=='ready')return;
 const raw=String(value).trim(),n=Number(raw),feedback=$('coinFeedback');
 if(!/^\d+$/.test(raw)||!Number.isSafeInteger(n)||n<=0||n>999999999){
  feedback.textContent='请输入 1 到 999,999,999 的整数';return
 }
 if(!Number.isSafeInteger(State.P.coins+n)){
  feedback.textContent='金币已达上限';return
 }
 State.P.coins+=n;State.save();sync();
 $('coinAmount').value='';$('coinAmount').blur();
 $('panel').querySelector('.bar .cash').outerHTML=cash(fareNumber(State.P.coins));
 feedback.textContent='+'+fareNumber(n)+(State.saveOK?'':' · 仅本次生效');
 feedback.animate?.([{opacity:.3},{opacity:1}],{duration:200})
}
function targetView(){
 return '<div class="targetSearch"><label>'+icon('search')+
  '<input id="targetSearch" type="search" enterkeyhint="search" autocomplete="off" placeholder="搜鱼名或地图" aria-label="搜鱼名或地图"></label>'+
  button('randomFish','恢复随机','undoTarget','',State.targetFish==null)+'</div><div id="targetList"></div>'
}
// 当前水域排在前面。旧日湖与其他水域共有的鱼，只展示一次。
function targetList(text){
 const query=text.trim(),here=State.E.region;
 const order=[here,...Array.from({length:waters.length+1},(_,i)=>i-1).filter(i=>i!==here)];
 const shown=new Set();
 const sections=order.map(region=>{
  const zone=waters[region],name=zone?.site||'旧日湖',local=name.includes(query)||zone?.name.includes(query);
  const tiles=chartIds(region).map(id=>{
   const f=species[id];
   if(shown.has(id)||(!local&&!f.name.includes(query)))return '';
   shown.add(id);
   return '<button data-act="target" data-v="'+id+'" aria-pressed="'+(id===State.targetFish)+'">'+
    smallFish(id)+'<span>'+f.name+'</span></button>'
  }).join('');
  return tiles?'<section class="chartCoast"><h3>'+(region===here?icon('pin'):'')+name+'</h3>'+tiles+'</section>':''
 }).join('');
 return sections||'<p class="quiet">没有匹配的鱼种</p>'
}
function bindTargets(){
 const list=$('targetList'),field=$('targetSearch'),body=$('menuBody');
 // 仅绘制屏幕内和即将滑入的鱼。离开列表时解除观察，释放预览画布。
 const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
   observer.unobserve(target);paintPreview(target)
  }
 },{root:body,rootMargin:'160px 0px'});
 let lastQuery;
 function refresh(){
  if(field.value===lastQuery)return;
  lastQuery=field.value;
  observer?.disconnect();
  list.innerHTML=targetList(field.value);
  body.scrollTop=0;
  list.querySelectorAll('[data-fish]').forEach(cv=>observer?observer.observe(cv):paintPreview(cv))
 }
 field.oninput=e=>{if(!e.isComposing)refresh()};
 field.oncompositionend=refresh;
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)field.blur()};
 refresh();
 return ()=>observer?.disconnect()
}

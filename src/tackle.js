// 商店解锁的款式可供所有手竿使用，旧版可拆配件仍是背包实物。
// 商品编号保留旧存档的对应关系，34–36 是鱼饵。推荐鱼重与遛鱼共用同一份数据。
function handPole(sku,name,cost,min,max,action,note,stats){
 const range=min?min+'–'+max+' kg':max+' kg 以内';
 return {sku,name,cost,min,max,range,spec:action+' · 推荐 '+range,note,...stats}
}
const rodModels={
 rod:handPole(33,'湖畔手竿',60,0,5,'均衡','起竿平稳，适合湖边练手。',
  {control:1,work:1,limit:1,flex:0,track:0}),
 reed:handPole(37,'芦花签',165,0,1.5,'极轻','竿尖灵巧，拉小鱼最快，怕大鱼猛冲。',
  {control:1.1,work:1.32,limit:.94,flex:0,track:.12}),
 stream:handPole(30,'虾兵借的竿',323,1,8,'软调','猛冲时竿身卸力，护线更稳。',
  {control:1,work:1.09,limit:1.18,flex:.23,track:.05}),
 mist:handPole(31,'捞月竿',680,2,15,'快调','转向轻快，鱼左右折返时容易跟住。',
  {control:1.16,work:1.16,limit:1.1,flex:.06,track:.29}),
 rapids:handPole(38,'逆流舵',1450,5,35,'控鱼','擅长追急转，越爱窜的鱼越好控。',
  {control:1.08,work:1.19,limit:1.22,flex:.13,track:.16,chase:.22}),
 abyss:handPole(32,'海底敲门棍',2860,12,75,'重调','稳住竿，鱼更快力竭，转向偏慢。',
  {control:.9,work:1.38,limit:1.5,flex:.18,track:0}),
 leviathan:handPole(39,'鲸眠锚',7200,40,180,'巨物','能扛巨物长冲，拉小鱼笨重。',
  {control:.83,work:1.57,limit:1.68,flex:.26,track:0})
};
// 每次中鱼或大鱼抢钩时计算一次。按实重平滑过渡，超重仍能遛鱼。
function poleResponse(rod,kg,lateralSpeed){
 const under=rod.min?clamp(1-kg/rod.min):0;
 const over=clamp(Math.log2(Math.max(1,kg/rod.max))*.4);
 const fit=1-.46*under-.4*over;
 const chase=(rod.chase||0)*clamp((lateralSpeed-1)/.24);
 // 超重时逐渐失去轻竿的速度优势，仍保留足够的回鱼能力。
 const reserve=.54+.32*clamp(Math.log2(rod.max/1.5)/5);
 const power=lerp(rod.work*(1-.46*under),reserve,over);
 return {
  work:power*(1+chase*.55),
  track:1+(rod.track+chase)*fit-.19*under-.16*over,
  shock:1-rod.flex*fit+.11*over,
  haul:1+.32*(power-1)-.1*over
 }
}
// 显示适钓范围内的竿身表现，不把可换配件的数值算到竿上。
function poleBars(rod){
 const score=(k,v)=>({k,n:clamp(Math.round(v),1,5)});
 return [
  score('控竿',2.3+7*(rod.control-1+rod.track+(rod.chase||0))),
  score('缓冲',1+15*rod.flex),
  score('回鱼',2+5.5*(rod.work-1))
 ]
}
const rodSlots=['reel','spool','line','hook','pad'];
const slotLabels={reel:'渔轮',spool:'线杯',line:'鱼线',hook:'鱼钩',pad:'摩擦片'};
const slotIcon={reel:1,spool:2,line:3,hook:4,pad:6};
const rated=(name,cost,spec,note,attrs)=>({...attrs,name,cost,spec,note});
const models={
 reel:[
  {name:'基础渔轮',speed:1,power:1,drag:10,color:'#e6ae61'},
  rated('招潮蟹',524,'双钳轮 · 横着也能摇','收线 +16%',{speed:1.16,power:1,drag:10,color:'#b1c4cc'}),
  rated('急性子',580,'飞叶轮 · 收线飞快','收线 +30% · 力量 −12%',{speed:1.30,power:.88,drag:6,color:'#87d7cf'}),
  rated('锚不住',1680,'铁锚轮 · 专拽大家伙','收线 −12% · 力量 +35%',{speed:.88,power:1.35,drag:18,color:'#ecad58'})
 ],
 spool:[
  null,
  rated('漏勺杯',111,'浅杯 · 只漏水，不漏线','减重浅杯 · 余线 −2 m',{cap:-2,speed:1,smooth:1,color:'#ed9152'}),
  rated('蜂窝糖',230,'镂空浅杯 · 有点粘手','余线 −4 m · 收线 +15% · 顺滑 +18%',{cap:-4,speed:1.15,smooth:1.18,color:'#e6cb78'}),
  rated('鲸肚杯',460,'深杯 · 吞得下一湾水','余线 +12 m · 收线 −10% · 顺滑 −8%',{cap:12,speed:.90,smooth:.92,color:'#84a4e7'})
 ],
 line:[
  {name:'普通鱼线',line:1,buffer:1,chance:0},
  rated('水草辫',56,'水草编线 · 结实','抗拉 +15%',{line:1.15,buffer:1,chance:0,color:'#c3db6d'}),
  rated('月光丝',120,'半透明 · 承重 4 kg','咬钩 +12% · 缓冲 +15%',{line:.8,kg:4,buffer:1.15,chance:12,color:'#d7f6ff'}),
  rated('拴鲸绳',380,'粗编绳 · 承重 28 kg','咬钩 −8% · 缓冲 −10%',{line:1.72,kg:28,buffer:.90,chance:-8,color:'#70c6ee'})
 ],
 hook:[
  null,
  rated('小虎牙',7,'短柄 · 承重 7 kg','咬钩 −2%',{...parts.hookB,name:'小虎牙',look:{scale:1.1,wire:1.8},color:'#fff8dc'}),
  rated('绣花针',35,'细条小钩 · 3 kg','咬钩 +18% · 绿区 +15% · 脱钩 +8%',{...parts.hook0,name:'绣花针',rating:3,chance:18,zone:1.15,risk:1.08,look:{scale:.78,wire:1.15},color:'#b9ecff'}),
  rated('深海倒牙',120,'粗条倒刺 · 25 kg','咬钩 −12% · 绿区 −10% · 脱钩 −30%',{...parts.hookC,name:'深海倒牙',rating:25,chance:-12,qte:0,zone:.9,risk:.7,slack:0,look:{scale:1.32,wire:2.3},color:'#f3a273'})
 ],
 pad:[
  null,
  rated('火山饼',115,'熔岩纹 · 耐热','积热 −35% · 五档卸力',{...parts.padB,name:'火山饼',levels:[0,1,2,3,4],heat:.65,slip:1.04,look:{color:'#496171',snd:1.18}}),
  rated('云朵垫',160,'蓬松毛毡 · 1–4 档','顺滑 +30% · 积热 +15% · 冲击 −25%',{...parts.pad0,name:'云朵垫',levels:[0,1,2,3],heat:1.15,slip:1.3,shock:.75,look:{color:'#d4b899',snd:.96}}),
  rated('黑潮甲',580,'甲壳纹 · 2–5 档','顺滑 −10% · 积热 −55% · 冲击 −5%',{...parts.padC,name:'黑潮甲',levels:[1,2,3,4],heat:.45,slip:.9,shock:.95,look:{color:'#8468a9',snd:1.21}})
 ]
};
const specials={
 4:{name:'麦雪',cost:28,spec:'麦蛋白饵',note:'等候 −20% · 偏好 +21%',likes:[0],bonus:21,large:0,rare:0},
 5:{name:'醉谷',cost:25,spec:'发酵谷物 · 草食、杂食',note:'等候 −10% · 偏好 +25% · 大鱼 +5% · 稀有 +3%',likes:[0,1],bonus:25,large:.05,rare:.03},
 6:{name:'血潮',cost:120,spec:'深海腥饵 · 肉食、掠食',note:'等候 +15% · 偏好 +30% · 大鱼 +25% · 稀有 +12%',likes:[2,3],bonus:30,large:.25,rare:.12}
};
const likesBait=(fish,id)=>specials[id]?specials[id].likes.includes(fish.bait):fish.bait===id;
const isHandItem=k=>Object.hasOwn(rodModels,k);
const lastHandKey=()=>State.P.handKey;
const equippedKey=()=>rodNow().reel?lastHandKey():'bamboo';
const hasRod=k=>isHandItem(k)&&!!State.P.rigs[k];
const rodGear=k=>k===lastHandKey()?State.P.gear:State.P.rigs[k].gear;
const choice=(slot,k=lastHandKey())=>State.P.rigs[k]?.fit[slot]||0;
function rodMask(k){
 let n=k==='stream'?1:0;
 for(const s of rodSlots)if(choice(s,k))n|=1<<slotIcon[s];
 return n
}
function currentMask(){return rodNow().reel?rodMask(lastHandKey()):null}
const demoOn=i=>!!(currentMask()&(1<<i));
function profile(){return {fit:{},gear:{},drag:2}}
function readRigs(out,p){
 const old=!p.rigs&&Number.isInteger(p.sampleMask),active=old?(p.sampleMask&1?'stream':'rod'):p.handKey;
 out.rigs={};out.unlocks={};
 for(const k of Object.keys(rodModels)){
  if(p.rigs?!p.rigs[k]:k!=='rod'&&!(old&&k==='stream'))continue;
  const r=out.rigs[k]=profile(),src=p.rigs?.[k];
  r.drag=Number.isInteger(src?.drag)?src.drag:old?(p.reserveDrag??2):2;
  const mask=k===active?p.sampleMask:k==='stream'?(p.streamFit??127):(p.lakeFit??0);
  for(const slot of rodSlots){
   const n=old?(mask&(1<<slotIcon[slot])?1:0):src?.fit?.[slot];
   if(n&&models[slot][n]&&(old||p.unlocks?.[slot+n]===true))r.fit[slot]=n
  }
 }
 out.handKey=out.rigs[active]&&isHandItem(active)?active:Object.keys(out.rigs)[0]||null;
 if(!out.handKey)out.rod='bamboo';
 for(const slot of rodSlots)for(let i=1;i<models[slot].length;i++)if(old?i===1:p.unlocks?.[slot+i]===true)out.unlocks[slot+i]=true;
 const used=new Set(Object.values(out.gear));
 for(const [key,r] of Object.entries(out.rigs)){
  if(key===out.handKey)continue;
  const other=old?p.reserveGear:p.rigs?.[key]?.gear;
  for(const {key:s} of partSlots){
   const id=other?.[s];
   if(parts[id]?.slot===s&&parts[id].tier>0&&!used.has(id)){r.gear[s]=id;used.add(id)}
  }
 }
 for(const k of ['sampleMask','streamFit','lakeFit','reserveGear','reserveDrag','savedBait'])delete out[k];
 return used
}
function loseHandRod(){
 const p=State.P,k=p.handKey;
 if(!rodNow().reel||!hasRod(k))return;
 const spare=Object.values(p.gear).filter(id=>parts[id]?.tier>0);
 p.parts=[...new Set([...p.parts,...spare])];
 delete p.rigs[k];if(p.slots)delete p.slots[k];
 p.handKey=Object.keys(p.rigs)[0]||null;
 const next=p.rigs[p.handKey];
 p.gear=next?.gear||{};p.drag=next?.drag??2;
 if(next)next.gear={};else p.rod='bamboo';
 State.save()
}
function takeHandRod(key){
 if(!hasRod(key))return;
 const p=State.P,r=p.rigs[key],prev=p.rigs[p.handKey];
 if(prev!==r){
  if(prev){prev.gear=p.gear;prev.drag=p.drag}p.gear=r.gear;r.gear={};p.drag=r.drag;p.handKey=key
 }
 p.rod='hand';p.drag=dragIndex();State.save();sync()
}
function editFit(key,v){
 if(!hasRod(key))return;
 const p=State.P,fit=p.rigs[key].fit;
 for(const slot of rodSlots){
  const owned=ownedChoices(slot);
  if(v==='base')delete fit[slot];
  else if(v==='all'&&owned.length>1)fit[slot]=owned.at(-1);
  else if(v===slot)fit[slot]=owned[(owned.indexOf(fit[slot]||0)+1)%owned.length]
 }
 if(key===equippedKey())p.drag=dragIndex();
 State.save();sync()
}
function ownedChoices(slot){return [0,...[1,2,3].filter(i=>State.P.unlocks[slot+i])]}
function fittedGear(g,key=lastHandKey()){
 const f=State.P.rigs[key].fit,rod=rodModels[key];
 const reel=models.reel[f.reel||0],line=models.line[f.line||0],cup=models.spool[f.spool],s=cup?parts.spool0:g.spool;
 g.key=key;g.rod=rod;g.reel=reel;g.line=line;g.cup=cup;
 if(f.hook)g.hook=models.hook[f.hook];
 if(f.pad)g.pad=models.pad[f.pad];
 g.spool={...s,cap:cup?.cap??s.cap,speed:(cup?.speed??s.speed)*reel.speed,line:(f.line?line.line:s.line)*rod.limit,
  look:{...s.look,...(cup?{full:cup.cap>0?27:21.5,thin:cup.cap>0?2.8:2}:{}),...(f.line?{line:line.color,coil:'#425e59'}:{}),snd:f.reel?1.16:s.look.snd}};
 return g
}
function rodButton(key){
 return equippedKey()===key?'<button class="popAct worn" disabled>使用中</button>':'<button class="popAct hot" data-op="takeRod">换竿</button>'
}
function loopMarks(n,fn){return Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+')">'+fn+'</g>').join('')}
function washerArt(carbon){
 return carbon?`<circle r="14" fill="#182633" stroke="#b6c8c7" stroke-width="1.3"/>${loopMarks(20,'<path d="M-1-13L1-8" stroke="#69818a" stroke-width="1.7"/><path d="M1-13L-1-8" stroke="#293945" stroke-width="1.3"/>')}<circle r="7" fill="#14232a" stroke="#f0b570" stroke-width="2"/><path d="M-4-4H4V4H-4Z" fill="#060f17"/>`:
 '<circle r="14" fill="'+gearNow().pad.look.color+'" stroke="#f3d5a3"/><circle r="10" stroke="#342318" stroke-dasharray="1 2" stroke-width="4" opacity=".42" fill="none"/><circle r="6" stroke="#fee3ae" fill="#14242a"/>'
}
function demoWheel(){
 const high=demoOn(1),shallow=demoOn(2),carbon=rodNow().reel&&choice('pad')===1;
 const gear=gearNow(),rim=gear.reel?.color||'#d9a557',body=gear.reel?.drag===18?'#422d44':high?'#253444':'#17484d',trim=gear.cup?.color||rim;
 const key=[rim,trim,carbon,gearNow().pad.look.color].join('/');
 if(wheel.dataset.sample===key)return;
 wheel.dataset.sample=key;
 $('caseRim').setAttribute('fill',rim);
 $('caseFace').setAttribute('fill',body);
 $('trimKit').innerHTML=`<g transform="translate(80 80)">
  <circle r="51" fill="none" stroke="${rim}" stroke-width="4"/>
  ${loopMarks(high?6:8,high?'<path d="M-8-52H7L11-48H-6Z" fill="#384e61"/><circle cy="-50" r="1.3" fill="#ecf4ea"/>':'<circle cy="-50" r="1.8" fill="#654021"/>')}
  <circle r="45.3" fill="none" stroke="${trim}" stroke-width="${shallow?6:2}"/>
  ${shallow?loopMarks(18,'<path d="M-4-45.5L4-45.5" stroke="#4e3026" stroke-width="3" stroke-linecap="round"/>'):''}
 </g>`;
 $('driveKit').innerHTML=`<g transform="translate(80 80)">
 <path d="M-5 5L24 35L36 24L5-5Z" fill="#162e39" stroke="#0a171d" stroke-width="2"/>
 <path d="M0 1L30 29" stroke="${rim}" stroke-width="10"/><path d="M8 6L29 26" stroke="#fff3d1" stroke-width="1.7"/>
 <circle r="19" fill="${body}" stroke="${rim}" stroke-width="2"/>${washerArt(carbon)}
 <g transform="translate(30 24) rotate(40)">${high?'<rect x="-9" y="-17" width="19" height="34" rx="7" fill="#192838" stroke="#b8cdd1" stroke-width="2"/><path d="M-5-10H5M-5-5H5M-5 0H5M-5 5H5M-5 10H5" stroke="#577181" stroke-width="2"/>':'<circle r="12" fill="url(#grip)" stroke="#fff0b3" stroke-width="2"/>'}</g>
 </g>`
}
function sampleIcon(i){
 const ink='#172b32',silver='#c0d2d0',gold='#e6b471',pe='#b9d668';
 const paths=[
 '<g transform="rotate(-42 32 32)"><path d="M3 29H62V32L3 35Z" fill="#8b3225"/><path stroke="#f69a5e" stroke-width="2" d="M12 30H62"/><path d="M-2 26H17V37H-2Z" fill="#e3b075"/><path d="M11 26V37M19 28V35M32 29V34M51 29V32" stroke="#253847" stroke-width="4"/><path d="M34 33l4 7h-5Zm17-1 4 5h-5Z" stroke="#dae7dc" fill="none" stroke-width="2"/></g>',
 '<path d="M7 8h28l-4 5h-6l6 14-5 6-10-20H7Z" fill="#b3cacc"/><path d="M12 26l15-6 15 9v17l-19 7L9 43Z" fill="#526e7f" stroke="#bdd2d5" stroke-width="2"/><path d="M36 23h17v23H36Z" fill="#e7b869"/><path d="M37 20v28m16-28v28" stroke="#f8dfad" stroke-width="4"/><path d="M24 36l4 19h17" fill="none" stroke="#d8e5dc" stroke-width="4"/><rect x="40" y="50" width="14" height="10" rx="4" fill="#183345" stroke="#849ca3"/><circle cx="23" cy="36" r="6" fill="#132834" stroke="#ffa466" stroke-width="2"/>',
 '<path d="M12 16h40v31H12Z" fill="#344961"/><ellipse cx="32" cy="45" rx="23" ry="10" fill="#d97845"/><path d="M9 37v10q22 14 46 0V37Z" fill="#e29757"/><path d="M14 42v6m7-4v6m7-5v6m8-6v6m7-7v6m7-8v6" stroke="#542d26" stroke-width="4"/><ellipse cx="32" cy="19" rx="23" ry="9" fill="#ffc788"/><ellipse cx="32" cy="19" rx="16" ry="6" fill="#253543"/><path d="M13 29q19 9 38 0" stroke="#99afbd" stroke-width="3" fill="none"/>',
 '<g transform="rotate(27 32 32)"><ellipse cx="32" cy="39" rx="24" ry="18" fill="#152637" stroke="#9db1ad" stroke-width="2"/><ellipse cx="32" cy="33" rx="21" ry="17" fill="'+pe+'"/><ellipse cx="32" cy="23" rx="24" ry="17" fill="'+ink+'" stroke="#c0d6d5" stroke-width="2"/><ellipse cx="32" cy="23" rx="16" ry="11" fill="none" stroke="'+pe+'" stroke-width="6"/><ellipse cx="32" cy="23" rx="5" ry="4" fill="#647e88"/></g><path d="M19 45Q31 64 60 53" stroke="'+pe+'" fill="none" stroke-width="2"/>',
 '<g transform="rotate(18 32 32)"><path d="M43 13v26c0 25-35 19-29-2l4-12" stroke="'+silver+'" stroke-width="5" fill="none"/><path d="M43 13v26c0 20-30 20-29-2" stroke="#fffde7" stroke-width="1.5" fill="none"/><path d="M20 17L11 33L18 30L22 34Z" fill="#fffade"/><circle cx="43" cy="10" r="5" stroke="'+gold+'" fill="none" stroke-width="3"/></g>',
 '<path d="M9 6h38l-3 38 3 10H8l3-11Z" fill="#ecdfbc"/><path d="M9 10h38l-2 15-34 6Z" fill="#b34d32"/><path d="M12 48l29-14 4 17H10Z" fill="#b9915a"/><path d="M29 16l-6 5 6 5 6-5Z" fill="#fff3cd"/><path fill="#dba857" d="M27 50l5-14 12-5 12 5 5 12-7 10H35Z"/><path fill="#fde4a2" d="M29 45l5-9 10-4 9 5-7 9Z"/><path d="M36 48l4 3m6-12 4 2m2 9 3-2" stroke="#956537" stroke-width="3"/>',
 '<g transform="translate(32 32) scale(1.8)">'+washerArt(true)+'</g>'
 ];
 return '<svg viewBox="0 0 64 64" aria-hidden="true">'+paths[i]+'</svg>'
}


// 数值以同一槽位的基础款作参照。
function rodChoices(key){
 const stock=handGear(rodGear(key)),fit=State.P.rigs[key].fit;
 const meter=(k,value,base=1,unit=.15)=>({k,n:clamp(Math.round(3+(value-base)/unit),1,5),d:Math.sign(value-base)});
 return ['reel','spool','line','hook','float','pad'].map(slot=>{
  const i=fit[slot]||0,base=stock[slot]||models[slot][0],active=models[slot]?.[i]||base;
  const owned=ownedChoices(slot),next=owned[(owned.indexOf(i)+1)%owned.length];
  const alt=next?models[slot][next]:base;
  let metrics;
  switch(slot){
   case 'reel':metrics=[meter('收线',active.speed),meter('力量',active.power),meter('卸力',active.drag,10,4)];break;
   case 'spool':metrics=[meter('余线',active.cap,0,3),meter('收线',active.speed,1,.08),meter('顺滑',active.smooth??1,1,.09)];break;
   case 'line':metrics=[meter('抗拉',i?active.line:stock.spool.line),meter('缓冲',active.buffer,1,.08),meter('咬钩',active.chance,0,6)];break;
   case 'hook':metrics=[meter('入口',active.chance,0,8),meter('绿区',active.zone??1+active.qte*6,1,.08),meter('承重',active.rating,4,4),meter('防脱',1/(active.risk||1)+(active.slack||0),1,.08)];break;
   case 'pad':metrics=[meter('顺滑',active.slip),meter('耐热',1-active.heat,0,.25)];break;
   default:metrics=partBars(active)
  }
  return {slot,i,label:slotLabels[slot]||'漂座',active,metrics,alt:owned.length>1?alt:null}
 })
}
function gearIcon(slot,i){
 const item=models[slot][i],tint=item?.color||item?.look?.color||'#c4c5b5';
 let svg=sampleIcon(slotIcon[slot]);
 if(i&&slot==='reel'){
  const crest=['','M8 29L1 21L3 11L8 18L13 12L15 24ZM37 25L40 10L46 17L51 9L50 22L43 29Z','M14 32L1 16L30 23L19 27L8 26ZM13 42L2 31L21 35Z','M21 21H25V42L32 35L30 34L38 32L36 41L34 39L23 49L10 39L8 41L7 32L15 34L13 35L21 42Z'][i];
  svg=svg.replace('</svg>','<path d="'+crest+'" fill="'+['','#ff9557','#9beacc','#ffcd76'][i]+'" stroke="#243544" stroke-width="1.4"/></svg>')
 }
 if(slot==='hook'&&i===3)svg=svg.replace('</svg>','<path d="M12 25L20 28L18 17L25 30L17 34Z" fill="#f59e76" stroke="#432031"/></svg>');
 if(slot==='line'&&i===2)svg=svg.replace('</svg>','<path fill="#fffad3" d="M48 6a10 10 0 1 0 11 13Q46 20 48 6Z"/></svg>');
 if(slot==='pad')return '<svg viewBox="-18 -18 36 36" aria-hidden="true">'+washerArt(i===1).replaceAll(gearNow().pad.look.color,tint)+'</svg>';
 if(slot==='line')return svg.replaceAll('#b9d668',tint);
 if(slot==='hook')return svg.replaceAll('#c0d2d0',tint).replace('stroke-width="5"','stroke-width="'+(i===2?3:6)+'"');
 if(slot==='spool'){
  const rim=svg.replace(/#(ffc788|e29757|99afbd)/g,tint).replace('#d97845',['#805330','#aa572e','#a18137','#375a9b'][i]);
  if(i===2)return rim.replace('</svg>','<path d="M17 36H47M22 31H42" stroke="#101d27" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/></svg>');
  return i===3?rim.replace('</svg>','<path d="M13 33q19 9 38 0M13 37q19 9 38 0" stroke="#7f9dd9" stroke-width="2" fill="none"/></svg>'):rim
 }
 return svg.replaceAll('#e7b869',tint).replaceAll('#b3cacc',tint).replaceAll('#bdd2d5',tint).replaceAll('#526e7f',i===3?'#462f42':i===2?'#226664':'#526e7f')
}
// 同一枚竿徽用在商店、背包和湖面。
const poleMarks={
 reed:['#ffedb7','M-2 8L-1 2Q-7 1-8-6Q-3-5-1-1Q-1-6 4-9Q5-3 1 0L0 4Q3-1 8-2Q7 4 0 6L0 8Z'],
 rapids:['#ffad64','M-9 3Q-5 3-2-3Q2-11 8-4Q4-5 3-3Q2 0 8 0Q4 4 0 1L-2 0Q-5 5-9 3ZM-8 6Q-4 6-1 3Q4 6 9 3Q5 9-1 6Q-5 9-8 6Z'],
 leviathan:['#d2f4ff','M-9-6Q-3-6 0-2Q3-6 9-6L8-2L5 1L2 2L1 5L3 8Q0 7-3 8L-1 5L-2 2L-5 1L-8-2Z'],
 stream:['#ff985d','M-7-5L-1-2L-4-8L3-5L6 0L3 5L-5 8L-1 2L-7 4Z'],
 mist:['#a9edff','M3-8A8 8 0 1 0 8 3A7 7 0 0 1 3-8M5-7L6-4L9-3L6-2L5 1L4-2L1-3L4-4Z'],
 abyss:['#ffcd76','M-10 0Q0-12 10 0Q0 12-10 0ZM0-4L-2 0L0 4L2 0Z']
};
// 竿身的四道棱、握把和轮座的五色切面，均与湖面上的实物共用。
const poleLooks={
 reed:{width:.86,shaft:['#193f32','#54844a','#9cc15f','#fff1aa'],handle:['#624d2e','#bda16e','#fff4cc','#e4cf9d','#998156'],seat:['#12342b','#286143','#bde192','#70a858','#1a4934'],wrap:'#f6e2ae'},
 rapids:{width:1.06,shaft:['#161b3c','#304496','#497ce2','#b4caff'],handle:['#16152d','#302d54','#736996','#483d6f','#241f44'],seat:['#331e23','#a1492b','#ffcb86','#eb783b','#75321e'],wrap:'#f48640'},
 leviathan:{width:1.34,shaft:['#08141e','#122b40','#197e9e','#aeedff'],handle:['#080e1c','#202a37','#516378','#303e52','#131a26'],seat:['#0b1d32','#114360','#98dcec','#207597','#102d43'],wrap:'#adcedc'}
};
function rodIcon(k){
 const [tone,path]=poleMarks[k]||['#f9cc85','M-8 1Q0-8 8 1Q0 8-8 1M-1 0L1 2L3 0Z'];
 const look=poleLooks[k];
 if(look){
  const {shaft,handle,seat,wrap,width}=look;
  return `<svg viewBox="0 0 64 64" aria-hidden="true">
   <g transform="rotate(-42 32 32)">
    <g transform="translate(0 31) scale(1 ${width})">
     <path d="M13-5L66-2V2L13 5Z" fill="${shaft[0]}"/>
     <path d="M13-4L66-1.5V1L13 3Z" fill="${shaft[1]}"/>
     <path d="M13-3L66-1.5V0L13 0Z" fill="${shaft[2]}"/>
     <path d="M13-3L66-1.5" stroke="${shaft[3]}"/>
     <path d="M41-4V4M55-3V3" stroke="${wrap}" stroke-width="3"/>
    </g>
    <path d="M40 34L42 40H45L44 34M54 33L56 37H58L57 33" stroke="${tone}" fill="none" stroke-width="1.7"/>
    <path d="M-4 25H11V37H-4Z" fill="${handle[3]}" stroke="${handle[0]}" stroke-width="2"/>
    <path d="M-3 27H11" stroke="${handle[2]}" stroke-width="2"/>
    <path d="M-1 36L2 26M4 36L7 26" stroke="${handle[1]}" stroke-width="2"/>
    <path d="M11 25H20V37H11Z" fill="${seat[3]}"/>
    <path d="M9 24V38M19 25V37" stroke="${wrap}" stroke-width="3"/>
   </g>
   <g transform="translate(26 38)"><circle r="12" fill="#102230" stroke="${tone}" stroke-width="2"/><path fill="${tone}" d="${path}"/></g>
  </svg>`
 }
 const [main,shine,grip]=k==='rod'?['#133c40','#69ac9b','#ca915a']:k==='mist'?['#4673a1','#abe2ff','#f5f1dc']:k==='abyss'?['#392948','#ac81bd','#241e31']:['#8b3225','#f69a5e','#435563'];
 return sampleIcon(0).replace('</svg>','<g transform="translate(23 40)"><circle r="10" fill="#16252c" stroke="'+tone+'" stroke-width="1.4"/><path fill="'+tone+'" fill-rule="evenodd" d="'+path+'"/></g></svg>').replace('#8b3225',main).replace('#f69a5e',shine).replace('#e3b075',grip).replace('stroke-width="2" d="M12','stroke-width="3" d="M12')
}

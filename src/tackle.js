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
 leviathan:handPole(39,'螺纹钢',7200,40,180,'巨物','工地借来的，能扛巨物长冲。',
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
  rated('锚不住',1680,'铁锚轮 · 专拽大家伙','收线 −12% · 力量 +35%',{speed:.88,power:1.35,drag:18,color:'#ecad58'}),
  rated('蜻蜓翼',890,'高速浅水轮 · 追回游','收线 +42% · 力量 −24%',{speed:1.42,power:.76,drag:5,color:'#7edac1'}),
  rated('绞盘蟹',2480,'低速强力轮 · 拉巨物','收线 −18% · 力量 +58%',{speed:.82,power:1.58,drag:22,color:'#e88968'})
 ],
 spool:[
  null,
  rated('漏勺杯',111,'轻量浅杯','收线 +8%',{metres:100,speed:1.08,smooth:1,color:'#ed9152'}),
  rated('蜂窝糖',230,'镂空浅杯 · 有点粘手','收线 +15% · 顺滑 +18%',{metres:70,speed:1.15,smooth:1.18,color:'#e6cb78'}),
  rated('鲸肚杯',460,'深杯 · 吞得下一湾水','收线 −10% · 顺滑 −8%',{metres:240,speed:.90,smooth:.92,color:'#84a4e7'}),
  rated('飞碟杯',365,'宽口杯 · 快速卸线','放线 +24%',{metres:140,speed:.97,smooth:1.24,color:'#68dac3'}),
  rated('无底桶',860,'远海深杯 · 防长冲','收线 −16%',{metres:300,speed:.84,smooth:.96,color:'#bb9cec'})
 ],
 line:[
  {name:'普通鱼线',mm:.20,line:1,buffer:1,chance:0},
  rated('水草辫',56,'水草编线 · 结实','抗拉 +15%',{mm:.22,line:1.15,buffer:1,chance:0,color:'#c3db6d'}),
  rated('月光丝',120,'半透明 · 承重 4 kg','咬钩 +12% · 缓冲 +15%',{mm:.16,line:.8,kg:4,buffer:1.15,chance:12,color:'#d7f6ff'}),
  rated('拴鲸绳',380,'粗编绳 · 耐拉 28 kg','咬钩 −8% · 缓冲 −10%',{mm:.28,line:1.72,kg:28,buffer:.90,chance:-8,color:'#70c6ee'}),
  rated('牛筋面',210,'高延展尼龙 · 10 kg','缓冲 +30% · 咬钩 −3%',{mm:.24,line:1.04,kg:10,buffer:1.3,chance:-3,color:'#ffcb99'}),
  rated('八股辫',790,'八股编织 · 60 kg','抗拉 +105% · 缓冲 −18% · 咬钩 −12%',{mm:.34,line:2.05,kg:60,buffer:.82,chance:-12,color:'#f29baf'})
 ],
 hook:[
  null,
  rated('小虎牙',7,'短柄 · 承重 7 kg','咬钩 −2%',{...parts.hookB,name:'小虎牙',look:{form:'fang',scale:1.1,wire:1.8},color:'#fff8dc'}),
  rated('绣花针',35,'细条小钩 · 3 kg','咬钩 +18% · 绿区 +15% · 脱钩 +8%',{...parts.hook0,name:'绣花针',rating:3,chance:18,zone:1.15,risk:1.08,look:{form:'needle',scale:.78,wire:1.15},color:'#b9ecff'}),
  rated('深海倒牙',120,'只钓 ≥5 kg · 耐拉 25 kg','咬钩 −12% · 绿区 −10% · 防脱好',{...parts.hookC,rating:25,chance:-12,qte:0,zone:.9,risk:.7,slack:0,look:{form:'barbed',scale:1.32,wire:2.3},color:'#f3a273'}),
  rated('回头弯',85,'只钓 ≥1 kg · 耐拉 14 kg','内弯圆钩 · 防脱好，绿区 −8%',{...parts.hook0,minKg:1,rating:14,chance:-4,zone:.92,risk:.65,look:{form:'circle',scale:1.13,wire:1.85},color:'#83e2d9'}),
  rated('螺纹钢钩',410,'只钓 ≥15 kg · 耐拉 60 kg','粗肋宽钩 · 咬钩 −18% · 绿区 −16%',{...parts.hookC,minKg:15,rating:60,chance:-18,dmg:3,qte:0,zone:.84,risk:.78,look:{form:'rebar',scale:1.46,wire:2.55},color:'#a6b6c3'})
 ],
 pad:[
  null,
  rated('火山饼',115,'熔岩纹 · 耐热','积热 −35% · 五档卸力',{...parts.padB,name:'火山饼',levels:[0,1,2,3,4],heat:.65,slip:1.04,look:{color:'#496171',snd:1.18}}),
  rated('云朵垫',160,'蓬松毛毡 · 1–4 档','顺滑 +30% · 积热 +15% · 冲击 −25%',{...parts.pad0,name:'云朵垫',levels:[0,1,2,3],heat:1.15,slip:1.3,shock:.75,look:{color:'#d4b899',snd:.96}}),
  rated('黑潮甲',580,'甲壳纹 · 2–5 档','顺滑 −10% · 积热 −55% · 冲击 −5%',{...parts.padC,name:'黑潮甲',levels:[1,2,3,4],heat:.45,slip:.9,shock:.95,look:{color:'#8468a9',snd:1.21}}),
  rated('棉花糖',245,'柔毡片 · 1–3 档','冲击 −35% · 积热 +30%',{...parts.pad0,levels:[0,1,2],heat:1.3,slip:1.38,shock:.65,look:{color:'#edd5ad',snd:.86,pattern:'felt'}}),
  rated('黑曜鳞',910,'碳织片 · 3–5 档','积热 −72% · 自动出线 −24%',{...parts.padC,levels:[2,3,4],heat:.28,slip:.76,fade:.018,look:{color:'#4a98a9',snd:1.28,pattern:'weave'}})
 ]
};
// 首批跨水域饵料。普通体型仍可用旧饵，指定鱼的巨物和近纪录需要鲜切饵。
const cutSources={
 7:['白条鱼','麦穗鱼','沙丁鱼','毛鳞鱼'],
 8:['小龙虾','罗氏沼虾','皮皮虾']
};
const trophyBaits={
 '大王酸浆鱿':7,'大白鲨':7,'大西洋蓝鳍金枪鱼':7,'巨骨舌鱼':7,
 '巨型石斑鱼':8,'南极犬牙鱼':8,'鳜鱼':8,'大口黑鲈':8
};
function cutSourceHint(bait){
 const src=cutSources[bait].map(name=>species.find(s=>s.name===name)).find(s=>s.seasons.includes(State.E.season));
 return (waters[src.zone]?.site||'旧日湖')+'的'+src.name
}
function cutRecipe(f){
 // 仅允许白名单中的小鱼、虾，保留巨物与近纪录个体。
 if(!f||f.trial||!species[f.id]||!(f.kg>0&&f.kg<=.25)||FishTrade.gradeOf(f)>=3)return null;
 const key=Object.keys(cutSources).find(k=>cutSources[k].includes(species[f.id].name));
 return key?{bait:+key,count:2+FishTrade.gradeOf(f)}:null
}
const specials={
 4:{name:'麦雪',cost:28,spec:'麦蛋白饵',note:'等候 −20% · 偏好 +21%',likes:[0],bonus:21,large:0,rare:0},
 5:{name:'醉谷',cost:25,spec:'发酵谷物 · 草食、杂食',note:'等候 −10% · 偏好 +25% · 大鱼 +5% · 稀有 +3%',likes:[0,1],bonus:25,large:.05,rare:.03},
 6:{name:'血潮',cost:120,spec:'深海腥饵 · 肉食、掠食',note:'等候 +15% · 偏好 +30% · 大鱼 +25% · 稀有 +12%',likes:[2,3],bonus:30,large:.25,rare:.12},
 7:{name:'鱼块',spec:'原料 · 白条鱼、麦穗鱼等',note:'钓掠食鱼',likes:[3],bonus:28,large:.22,rare:.12},
 8:{name:'虾肉',spec:'原料 · 小龙虾、罗氏沼虾等',note:'钓鲈鱼、石斑',likes:[2],bonus:25,large:.18,rare:.09}
};
const likesBait=(fish,id)=>trophyBaits[fish.name]===id||(specials[id]?specials[id].likes.includes(fish.bait):fish.bait===id);
const isHandItem=k=>Object.hasOwn(rodModels,k);
const lastHandKey=()=>State.P.handKey;
const equippedKey=()=>State.S?.loanGear?'rod':rodNow().reel?lastHandKey():'bamboo';
const hasRod=k=>isHandItem(k)&&!!State.P.rigs[k];
const rodGear=k=>k===lastHandKey()?State.P.gear:State.P.rigs[k].gear;
const choice=(slot,k=lastHandKey())=>State.P.rigs[k]?.fit[slot]||0;
function rodMask(k){
 let n=k==='stream'?1:0;
 for(const s of rodSlots)if(choice(s,k))n|=1<<slotIcon[s];
 return n
}
function currentMask(){return State.S?.loanGear?0:rodNow().reel?rodMask(lastHandKey()):null}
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
// 全部装上优先适配竿型，保留玩家刚刚选定的款式。
function matchModel(key,slot,owned){
 const rod=rodModels[key];
 const light=rod.max<=8,heavy=rod.max>=75;
 const preferred={
  reel:light?[4,2,1]:heavy?[5,3,1]:[1,2],
  spool:light?[2,1]:heavy?[5,3,4]:[4,3,1],
  line:light?[2,4,1]:heavy?[5,3,4]:[4,1,3],
  hook:light?[2,1]:heavy?[5,3,4]:[4,1,3],
  pad:light?[4,2,1]:heavy?[5,3,1]:[1,3,2]
 };
 return preferred[slot].find(i=>owned.includes(i))||owned[1]
}
function editFit(key,v,pick){
 if(!hasRod(key))return;
 const p=State.P,fit=p.rigs[key].fit;
 for(const slot of rodSlots){
  const owned=ownedChoices(slot);
  if(v==='base')delete fit[slot];
  else if(v==='all'&&owned.length>1&&!fit[slot])fit[slot]=matchModel(key,slot,owned);
  else if(v===slot)fit[slot]=owned.includes(pick)?pick:owned[(owned.indexOf(fit[slot]||0)+1)%owned.length]
 }
 if(key===equippedKey())p.drag=dragIndex();
 State.save();sync()
}
function ownedChoices(slot){
 const choices=[0];
 for(let i=1;i<(models[slot]?.length||0);i++)if(State.P.unlocks[slot+i])choices.push(i);
 return choices
}
// 每只线杯按普通线标注米数。填充体积固定，容线量与线径的平方成反比。
function lineCapacity(spool,line){
 return Math.round(spool.metres*(models.line[0].mm/line.mm)**2)
}
// 预览以正在编辑的竿为准；没有手竿时用基础搭配。
function lineSpec(slot,item,key=lastHandKey(),showPair=false){
 const line=slot==='line'?item:models.line[choice('line',key)]||models.line[0];
 const spool=slot==='spool'?item:models.spool[choice('spool',key)]||gearPart('spool',key?rodGear(key):{});
 const pair=showPair?'配'+(slot==='line'?spool:line).name+' · ':'';
 return pair+line.mm.toFixed(2)+' mm · 容线 '+lineCapacity(spool,line)+' m'
}
function fittedGear(g,key=lastHandKey(),f=State.P.rigs[key].fit){
 const rod=rodModels[key];
 const reel=models.reel[f.reel||0],line=models.line[f.line||0],cup=models.spool[f.spool],s=cup?parts.spool0:g.spool;
 g.key=key;g.rod=rod;g.reel=reel;g.line=line;g.cup=cup;
 if(f.hook)g.hook=models.hook[f.hook];
 if(f.pad)g.pad=models.pad[f.pad];
 const spool=cup||s,deep=spool.metres>parts.spool0.metres;
 g.spool={...s,name:spool.name,metres:spool.metres,capacity:lineCapacity(spool,line),speed:(cup?.speed??s.speed)*reel.speed,line:(f.line?line.line:s.line)*rod.limit,
  look:{...s.look,...(cup?{full:deep?27:21.5,thin:deep?2.8:2}:{}),...(f.line?{line:line.color,coil:'#425e59'}:{}),snd:f.reel?1.16:s.look.snd}};
 return g
}
function rodButton(key){
 return equippedKey()===key?'<button class="popAct worn" disabled>使用中</button>':'<button class="popAct hot" data-op="takeRod">换竿</button>'
}
function loopMarks(n,fn){return Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+')">'+fn+'</g>').join('')}
function washerArt(carbon,look=gearNow().pad.look){
 if(!carbon&&look.pattern){
  const soft=look.pattern==='felt';
  return `<circle r="15" fill="#132935" stroke="${look.color}"/><circle r="10.5" fill="none" stroke="${look.color}" stroke-width="7"/>
   ${loopMarks(soft?12:16,soft?'<path d="M-1-8L1-13" stroke="#fff6dd" stroke-width="1.4"/>':'<path d="M-2-7L1-14M-1-12L2-9" stroke="#0f3647" stroke-width="1.4"/>')}
   <circle r="6" stroke="#bdc9bd" fill="#10232c"/><path fill="#829499" d="M-3-3H3V3H-3Z"/>`
 }
 return carbon?`<circle r="14" fill="#182633" stroke="#b6c8c7" stroke-width="1.3"/>${loopMarks(20,'<path d="M-1-13L1-8" stroke="#69818a" stroke-width="1.7"/><path d="M1-13L-1-8" stroke="#293945" stroke-width="1.3"/>')}<circle r="7" fill="#14232a" stroke="#f0b570" stroke-width="2"/><path d="M-4-4H4V4H-4Z" fill="#060f17"/>`:
 '<circle r="14" fill="'+look.color+'" stroke="#f3d5a3"/><circle r="10" stroke="#342318" stroke-dasharray="1 2" stroke-width="4" opacity=".42" fill="none"/><circle r="6" stroke="#fee3ae" fill="#14242a"/>'
}
function demoWheel(){
 const high=demoOn(1),shallow=demoOn(2)&&gearNow().spool.metres<parts.spool0.metres,carbon=!State.S?.loanGear&&rodNow().reel&&choice('pad')===1;
 const gear=gearNow(),rim=gear.reel?.color||'#d9a557',body=gear.reel?.drag===18?'#422d44':high?'#253444':'#17484d',trim=gear.cup?.color||rim;
 const key=[rim,trim,carbon,gear.pad.look.color,gear.spool.look.line].join('/');
 if(wheel.dataset.sample===key)return;
 wheel.dataset.sample=key;
 $('caseRim').setAttribute('fill',rim);
 $('caseFace').setAttribute('fill',body);
 $('trimKit').innerHTML=`<g transform="translate(80 80)">
  <circle r="51" fill="none" stroke="${rim}" stroke-width="4"/>
  ${loopMarks(high?6:8,high?'<path d="M-8-52H7L11-48H-6Z" fill="#384e61"/><circle cy="-50" r="1.3" fill="#ecf4ea"/>':'<circle cy="-50" r="1.8" fill="#654021"/>')}
  <circle r="45.3" fill="none" stroke="${trim}" stroke-width="${shallow?6:2}"/>
  ${gear.cup?.metres>parts.spool0.metres?'<circle r="42" fill="none" stroke="'+trim+'" stroke-width="3" stroke-dasharray="11 4"/>':''}
  ${gear.line?.color?'<circle r="38" fill="none" stroke="'+gear.line.color+'" stroke-width="1.7"/>':''}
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
 if(i===4)return hookIcon(parts.hook0);
 const ink='#172b32',pe='#b9d668';
 const paths=[
 '<g transform="rotate(-42 32 32)"><path d="M3 29H62V32L3 35Z" fill="#8b3225"/><path stroke="#f69a5e" stroke-width="2" d="M12 30H62"/><path d="M-2 26H17V37H-2Z" fill="#e3b075"/><path d="M11 26V37M19 28V35M32 29V34M51 29V32" stroke="#253847" stroke-width="4"/><path d="M34 33l4 7h-5Zm17-1 4 5h-5Z" stroke="#dae7dc" fill="none" stroke-width="2"/></g>',
 '<path d="M7 8h28l-4 5h-6l6 14-5 6-10-20H7Z" fill="#b3cacc"/><path d="M12 26l15-6 15 9v17l-19 7L9 43Z" fill="#526e7f" stroke="#bdd2d5" stroke-width="2"/><path d="M36 23h17v23H36Z" fill="#e7b869"/><path d="M37 20v28m16-28v28" stroke="#f8dfad" stroke-width="4"/><path d="M24 36l4 19h17" fill="none" stroke="#d8e5dc" stroke-width="4"/><rect x="40" y="50" width="14" height="10" rx="4" fill="#183345" stroke="#849ca3"/><circle cx="23" cy="36" r="6" fill="#132834" stroke="#ffa466" stroke-width="2"/>',
 '<path d="M12 16h40v31H12Z" fill="#344961"/><ellipse cx="32" cy="45" rx="23" ry="10" fill="#d97845"/><path d="M9 37v10q22 14 46 0V37Z" fill="#e29757"/><path d="M14 42v6m7-4v6m7-5v6m8-6v6m7-7v6m7-8v6" stroke="#542d26" stroke-width="4"/><ellipse cx="32" cy="19" rx="23" ry="9" fill="#ffc788"/><ellipse cx="32" cy="19" rx="16" ry="6" fill="#253543"/><path d="M13 29q19 9 38 0" stroke="#99afbd" stroke-width="3" fill="none"/>',
 '<g transform="rotate(27 32 32)"><ellipse cx="32" cy="39" rx="24" ry="18" fill="#152637" stroke="#9db1ad" stroke-width="2"/><ellipse cx="32" cy="33" rx="21" ry="17" fill="'+pe+'"/><ellipse cx="32" cy="23" rx="24" ry="17" fill="'+ink+'" stroke="#c0d6d5" stroke-width="2"/><ellipse cx="32" cy="23" rx="16" ry="11" fill="none" stroke="'+pe+'" stroke-width="6"/><ellipse cx="32" cy="23" rx="5" ry="4" fill="#647e88"/></g><path d="M19 45Q31 64 60 53" stroke="'+pe+'" fill="none" stroke-width="2"/>',
 null,
 '<path d="M9 6h38l-3 38 3 10H8l3-11Z" fill="#ecdfbc"/><path d="M9 10h38l-2 15-34 6Z" fill="#b34d32"/><path d="M12 48l29-14 4 17H10Z" fill="#b9915a"/><path d="M29 16l-6 5 6 5 6-5Z" fill="#fff3cd"/><path fill="#dba857" d="M27 50l5-14 12-5 12 5 5 12-7 10H35Z"/><path fill="#fde4a2" d="M29 45l5-9 10-4 9 5-7 9Z"/><path d="M36 48l4 3m6-12 4 2m2 9 3-2" stroke="#956537" stroke-width="3"/>',
 '<g transform="translate(32 32) scale(1.8)">'+washerArt(true)+'</g>'
 ];
 return '<svg viewBox="0 0 64 64" aria-hidden="true">'+paths[i]+'</svg>'
}


// 数值以同一槽位的基础款作参照。
function meter(k,value,base=1,unit=.15){return {k,n:clamp(Math.round(3+(value-base)/unit),1,5),d:Math.sign(value-base)}}
function reelBars(active){
 return [meter('收线',active.speed),meter('力量',active.power),meter('卸力',active.drag,10,4)]
}
function rodChoices(key){
 const stock=handGear(rodGear(key)),fit=State.P.rigs[key].fit;
 return ['reel','spool','line','hook','float','pad'].map(slot=>{
  const i=fit[slot]||0,base=stock[slot]||models[slot][0],active=models[slot]?.[i]||base;
  const owned=ownedChoices(slot),next=owned[(owned.indexOf(i)+1)%owned.length];
  const alt=next?models[slot][next]:base;
  let metrics;
  switch(slot){
   case 'reel':metrics=reelBars(active);break;
   case 'spool':metrics=[meter('容量',active.metres,parts.spool0.metres,25),meter('收线',active.speed,1,.08),meter('顺滑',active.smooth??1,1,.09)];break;
   case 'line':metrics=[meter('抗拉',i?active.line:stock.spool.line),meter('缓冲',active.buffer,1,.08),meter('咬钩',active.chance,0,6)];break;
   case 'hook':metrics=[meter('入口',active.chance,0,8),meter('绿区',active.zone??1+active.qte*6,1,.08),meter('承重',active.rating,4,4),meter('防脱',1/(active.risk||1)+(active.slack||0),1,.08)];break;
   case 'pad':metrics=[meter('顺滑',active.slip),meter('耐热',1-active.heat,0,.25)];break;
   default:metrics=partBars(active)
  }
  return {slot,i,label:slotLabels[slot]||'漂座',active,metrics,alt:owned.length>1?alt:null}
 })
}
// 钩眼为原点。钩柄、钩底、尖刃共用同一套路径，缩放到图标、竿上及鱼竿缩略图。
const hookForms={
 standard:{pin:[30,22],eyeX:47,bait:[-25,34],
  bend:'M0 4V33C0 55-30 55-30 33V25',
  tip:'M-33 30L-30 14L-25 26L-29 24L-28 30Z'},
 midge:{pin:[33,22],eyeX:46,bait:[-27,35],
  bend:'M0 4L-10 13L-5 23C5 50-33 54-36 34L-35 23',
  tip:'M-37 28L-36 21L-26 14L-30 26L-34 23L-33 28Z'},
 crescent:{pin:[30,17],eyeX:41,bait:[-21,39],
  bend:'M0 4C31 39-9 67-30 34Q-34 27-31 20',
  tip:'M-35 27Q-36 16-24 8L-27 23L-30 20L-30 28Z'},
 twin:{pin:[23,18],eyeX:32,bait:[-18,36],
  bend:'M0 4V38M0 24C0 59-32 55-24 24M0 24C0 59 32 55 24 24',
  tip:'M-28 29L-23 11L-15 27L-22 22L-21 30ZM28 29L23 11L15 27L22 22L21 30Z'},
 fang:{pin:[37,17],eyeX:51,bait:[-34,31],
  bend:'M0 4L-2 20L-12 38Q-28 54-39 35L-39 19',
  tip:'M-43 25L-42 15L-25 6L-29 23L-35 19L-36 27Z'},
 needle:{pin:[18,22],eyeX:40,bait:[-16,40],
  bend:'M0 6V39C0 54-19 54-19 39L-18 26',
  tip:'M-20 31L-17 13L-16 31Z',eye:'M-3 3V-2A3 4 0 0 1 3-2V3A3 4 0 0 1-3 3Z'},
 barbed:{pin:[37,15],eyeX:49,bait:[-32,35],
  bend:'M0 4L5 13L-3 20V34Q-4 48-20 48Q-34 48-35 32L-37 20',
  tip:'M-39 31L-42 6L-26 21L-34 19L-24 33L-33 29L-32 36Z'},
 circle:{pin:[35,22],eyeX:49,bait:[-31,39],
  bend:'M0 4Q6 14 4 30C2 57-38 54-38 30Q-38 15-24 19',
  tip:'M-30 15L-22 16L-13 26L-28 24L-24 21L-30 21Z'},
 rebar:{pin:[40,14],eyeX:51,bait:[-33,36],
  bend:'M0 4V34L-10 45H-31L-40 36V20',
  tip:'M-45 27L-41 4L-27 24L-36 20L-35 27Z',
  ribs:'M-5 13L5 9M-5 21L5 17M-5 29L5 25M-5 37L5 33M-12 41L-8 48M-20 40L-16 50M-28 40L-24 50M-45 34L-35 30'}
};
const hookDrawings=new WeakMap();
function hookDrawing(hook){
 const look=hook.look;
 if(hookDrawings.has(look))return hookDrawings.get(look);
 const form=hookForms[look.form],steel=hook.color||look.tint||'#bcd4cf';
 const ink='#0b222b',shine='#fff7db',wire=look.wire*3.45;
 const paths=[];
 const stroke=(d,color,width)=>paths.push({d,color,width});
 const fill=(d,color)=>paths.push({d,color,width:0});
 stroke(form.bend,ink,wire+2.8);
 stroke(form.bend,steel,wire);
 stroke(form.bend,shine,wire*.26);
 stroke(form.tip,ink,2.3);
 fill(form.tip,steel);
 if(form.ribs){
  stroke(form.ribs,'#293846',3.4);
  stroke(form.ribs,'#e1e7de',1.6);
  stroke('M-4 8H4','#ef9d32',4);
  fill('M-43 18L-41 5L-37 18Z',shine)
 }
 const eye=form.eye||'M-5 0A5 5 0 1 0 5 0A5 5 0 1 0-5 0Z';
 stroke(eye,ink,6);
 stroke(eye,form.ribs?'#ffb341':'#f5d18b',3.6);
 const drawing={form,paths};
 hookDrawings.set(look,drawing);
 return drawing
}
function hookIcon(hook){
 const {form,paths}=hookDrawing(hook);
 return `<svg class="ware" viewBox="-${form.eyeX} -9 64 64" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths.map(({d,color,width})=>width?`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`:`<path d="${d}" fill="${color}"/>`).join('')}</svg>`
}
function gearIcon(slot,i){
 if(slot==='hook')return hookIcon(models.hook[i]||parts.hook0);
 const item=models[slot][i],tint=item?.color||item?.look?.color||'#c4c5b5';
 if(slot==='pad')return '<svg viewBox="-18 -18 36 36" aria-hidden="true">'+washerArt(i===1,(item||parts.pad0).look)+'</svg>';
 let svg=sampleIcon(slotIcon[slot]);
 if(i>=4&&slot==='reel'){
  const mark=i===4?'M22 32Q30 8 39 12L34 27L25 34L11 33L2 15L15 20Z':'M22 23L35 30V43L22 50L10 43V30ZM22 31L17 34V39L22 42L28 39V34Z';
  return svg.replaceAll('#526e7f',i===4?'#276667':'#653746').replaceAll('#e7b869',tint).replace('</svg>','<path fill-rule="evenodd" d="'+mark+'" fill="'+tint+'" stroke="#182c35" stroke-width="1.6"/></svg>')
 }
 if(i&&slot==='reel'){
  const crest=['','M8 29L1 21L3 11L8 18L13 12L15 24ZM37 25L40 10L46 17L51 9L50 22L43 29Z','M14 32L1 16L30 23L19 27L8 26ZM13 42L2 31L21 35Z','M21 21H25V42L32 35L30 34L38 32L36 41L34 39L23 49L10 39L8 41L7 32L15 34L13 35L21 42Z'][i];
  svg=svg.replace('</svg>','<path d="'+crest+'" fill="'+['','#ff9557','#9beacc','#ffcd76'][i]+'" stroke="#243544" stroke-width="1.4"/></svg>')
 }
 if(slot==='line'&&i===2)svg=svg.replace('</svg>','<path fill="#fffad3" d="M48 6a10 10 0 1 0 11 13Q46 20 48 6Z"/></svg>');
 if(slot==='line'&&i>=4)svg=svg.replace('</svg>','<path fill="none" stroke="'+tint+'" stroke-width="3" d="'+(i===4?'M47 33Q67 28 61 46Q57 58 48 46':'M11 43L31 56M18 41L39 55M26 40L46 52')+'"/></svg>');
 if(slot==='line')return svg.replaceAll('#b9d668',tint);
 if(slot==='spool'){
  const rim=svg.replace(/#(ffc788|e29757|99afbd)/g,tint).replace('#d97845',['#805330','#aa572e','#a18137','#375a9b','#267e78','#584777'][i]);
  if(i>=4)return rim.replace('</svg>','<path d="'+(i===4?'M3 18Q32 39 61 18':'M13 33Q32 42 51 33M13 38Q32 47 51 38')+'" stroke="'+tint+'" fill="none" stroke-width="3"/></svg>');
  if(i===2)return rim.replace('</svg>','<path d="M17 36H47M22 31H42" stroke="#101d27" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/></svg>');
  return i===3?rim.replace('</svg>','<path d="M13 33q19 9 38 0M13 37q19 9 38 0" stroke="#7f9dd9" stroke-width="2" fill="none"/></svg>'):rim
 }
 return svg.replaceAll('#e7b869',tint).replaceAll('#b3cacc',tint).replaceAll('#bdd2d5',tint).replaceAll('#526e7f',i===3?'#462f42':i===2?'#226664':'#526e7f')
}
// 收竿长度、竿根半径、握把材质和导环。位置按从根到梢的比例表示。
const poleLooks={
 rod:{length:167,r:5.7,handle:'cork',wrap:'#e4b66f',shaft:['#0b212d','#16434a','#387875','#9adaae','#327071','#16343d'],seat:['#0d2429','#143f45','#368583','#76aaa0','#275c5c','#142935'],eyes:[.255,.585,.835,1]},
 reed:{length:151,r:4.42,handle:'reed',wrap:'#eadcb1',shaft:['#132e29','#506c36','#91ad57','#fff3af','#7e9949','#35533c'],seat:['#1a342b','#385a34','#799d54','#d4d587','#476f42','#243f36'],eyes:[.32,.71,1]},
 stream:{length:166,r:5.2,handle:'shell',wrap:'#ffc08b',shaft:['#381b1e','#8e3324','#d95e3f','#ffbe87','#b64a30','#632627'],seat:['#2b1c25','#90311d','#cf502c','#ff9968','#a84028','#4b2429'],eyes:[.29,.63,.835,1]},
 mist:{length:183,r:5.26,handle:'pearl',wrap:'#c9edff',shaft:['#0d2433','#31517d','#84abdc','#d8f5ff','#507fba','#273854'],seat:['#102e48','#345776','#699dc1','#d0eeff','#6188a9','#2b4e6b'],eyes:[.235,.52,.74,.89,1]},
 rapids:{length:174,r:5.85,handle:'braid',wrap:'#f18a42',shaft:['#101c38','#21397a','#4f84dc','#96d6ff','#385eb8','#192e69'],seat:['#111e36','#1c396f','#3e6196','#8da1bc','#283978','#182645'],eyes:[.22,.48,.715,.88,1]},
 abyss:{length:184,r:6.35,handle:'leather',wrap:'#edbf6a',shaft:['#120f1c','#33213d','#72517e','#bd9da7','#523456','#231e34'],seat:['#100e1d','#33213e','#6c4774','#b0828a','#513555','#231b2c'],eyes:[.235,.56,.796,1]},
 leviathan:{length:176,r:6.65,handle:'steel',wrap:'#df8535',shaft:['#101e29','#233e4e','#708590','#aabec2','#3f5661','#182b36'],seat:['#091923','#132e38','#294650','#45616b','#253e49','#0d2532'],eyes:[.23,.575,.824,1]},
 bamboo:{length:188,r:5.7,handle:'bamboo',wrap:'#ba492d',shaft:['#23332a','#556133','#a6aa4b','#eddb86','#889244','#455b35'],eyes:[]}
};
function rodIcon(k){return art.shopRod(k)}

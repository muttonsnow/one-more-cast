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
  {control:.83,work:1.57,limit:1.68,flex:.26,track:0}),
 // 特殊手竿沿用配件槽和鱼池，只有对应的操作阶段有差异。
 nod:handPole(84,'点头翁',560,0,6,'轻口','看准漂相提竿，跳过圆环直接遛鱼。',
  {control:1.04,work:.95,limit:.98,flex:.10,track:.10,skill:'nod',perk:'提竿免圆环'}),
 spring:handPole(85,'发条竿',1280,1,18,'自卷','鱼力竭后自动收线，反转可刹车。',
  {control:1,work:1.06,limit:1.08,flex:.12,track:.08,skill:'spring',perk:'力竭自动收线'}),
 surf:handPole(86,'借潮竿',3590,8,80,'反击','化解猛冲，额外耗掉 8 点体力并收回 2 米线。',
  {control:1.02,work:1.14,limit:1.3,flex:.22,track:.13,skill:'surf',perk:'化解猛冲反拉'}),
 kite:handPole(87,'飞鱼竿',420,0,.99,'直飞','只钓不足 1 kg 的鱼，刺中直接上岸。',
  {control:1.15,work:1,limit:1,flex:0,track:0,skill:'kite',perk:'刺中免遛鱼',smallOnly:true})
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
 if(rod.smallOnly&&slot==='hook')owned=owned.filter(i=>!i||(models.hook[i].minKg||0)<=rod.max);
 if(owned.length<2)return 0;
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
 // 这片刹车片在竿袋、左下卸力钮和摇轮中共用。用实际材料分槽，避免缩小后细线糊在一起。
 const tone=look.color,soft=look.pattern==='felt'||tone===parts.padA.look.color||tone===models.pad[2].look.color;
 const woven=carbon||look.pattern==='weave',shell=tone===parts.padC.look.color||tone===models.pad[3].look.color;
 const surface=woven?loopMarks(10,'<path fill="#0b222d" d="M-4-12.7L.5-13.4 3.3-8.6 .2-8.2Z"/><path stroke="#cee7da" stroke-opacity=".65" d="m0-13 3.7 4.3m-6.3-1.2L.1-13"/>'):
  soft?'<circle r="10.6" fill="none" stroke="#fff0d7" stroke-width="4.8" stroke-dasharray="1 2.7" stroke-opacity=".67"/>':
  shell?loopMarks(8,'<path d="M-5-12L0-13.5 5-12 0-8Z" fill="#deece3" opacity=".7"/><path d="M-5-12L0-8 2-10" fill="none" stroke="#183443" stroke-width="1.3"/>'):
  loopMarks(tone===parts.padB.look.color?12:6,'<path fill="#20323b" fill-opacity=".78" d="M-2-13H1L-.2-9H-2.5Z"/><path d="M1-13L-.2-9" stroke="#ffe4b1"/>');
 return `<circle r="15" fill="#162937" stroke="#729395" stroke-width=".9"/>
 <circle class="washerFace" r="13.7" fill="${tone}"/><path d="M-13.4 0A13.4 13.4 0 0 1 10-9" stroke="#fff4cf" fill="none" stroke-width="1.35" opacity=".77"/>
 ${surface}<circle r="7.1" fill="#182d37" stroke="#d8c29b" stroke-width="1.5"/>
 <path d="M-4-3.6H4V3.6H-4Z" fill="#6b858b"/><path d="M-4 3.6V-3.6H4L1-.7Z" fill="#c1d0c8"/>
 <path d="M-3.1 1.3L3.1-1.3" stroke="#173243" stroke-width="1.7"/>`.replace(/>\s+</g,'><')
}
function demoWheel(){
 const gear=gearNow(),reel=gear.reel,spool=gear.spool,rim=reel?.color||'#d9a557',trim=gear.cup?.color||rim;
 const model=models.reel.indexOf(reel),cup=models.spool.indexOf(gear.cup);
 const carbon=gear.pad===models.pad[1],shallow=spool.metres<parts.spool0.metres,deep=spool.metres>parts.spool0.metres;
 const key=[model,cup,rim,trim,spool.metres,gear.pad.look.color,spool.look.line].join('/');
 if(wheel.dataset.sample===key)return;
 wheel.dataset.sample=key;
 const body=['#17484d','#274354','#124248','#4c3540','#1d4a53','#432f38'][model]||'#17484d';
 $('caseRim').setAttribute('fill',rim);
 $('caseFace').setAttribute('fill',body);
 // 内圈随线杯更换，窄圈刻槽留出读线区。外框的高光保持在画面左上方。
 const edge=shallow?loopMarks(cup===2?18:12,cup===2?
  '<circle cy="-44.8" r="1.95" fill="#302d29"/>':
  '<path d="M-5-44.7H4" stroke="#381f27" stroke-width="3" stroke-linecap="round"/>'):
  deep?'<circle r="45.8" stroke="#132a38" stroke-width="2.2" stroke-dasharray="'+(cup===4?'26 6':cup===5?'8 4':'13 5')+'" fill="none"/>':'';
 $('trimKit').innerHTML=`<g transform="translate(80 80)">
  <circle r="46" fill="none" stroke="${trim}" stroke-width="${shallow?6:deep?4:2.3}"/>
  <circle r="46" fill="none" stroke="url(#reelBevel)" stroke-width="${shallow?6:deep?4:2.3}"/>
  ${edge}
  ${loopMarks(model===0?4:model===5?8:6,'<circle cy="-48.5" r="2.05" fill="#122733"/><circle cy="-48.5" r="1.45" fill="#d7dcca"/><path d="M-1-48L1-49" stroke="#2b3a48" stroke-width=".85"/>')}
 </g>`;
 // 轮柄形状由渔轮决定。保持手柄中心对齐摩擦片的发热提示圈。
 const tall=model===5?18:model===1?15:12;
 let knob;
 if(model<=0){
  knob='<circle r="12.4" fill="url(#grip)" stroke="#754122" stroke-width="1.6"/><path d="M-10 2A10 10 0 0 1 2-10" stroke="#fff7ce" stroke-width="2" fill="none"/><circle r="4.8" fill="#a55e28" stroke="#ffc96d"/><circle r="2.2" fill="#ffe29a"/>';
 }else if(model===2||model===4){
  knob=`<path d="M-5-14H4L8-9 6 6 2 14H-4L-8 8-9-6Z" fill="url(#knobShell)" stroke="${rim}" stroke-width="1.6"/>
   <path d="M-5-10L-6-2M2 6L0 10" stroke="#d8fff2" stroke-width="1.4"/>
   ${model===2?'<circle cy="-4" r="3.4" fill="#102b33" stroke="#75a9a4"/><circle cy="4" r="2.4" fill="#102b33"/>':'<path d="M-3 7L1-6 4-8 0 6Z" fill="#6ac4b0"/>'}`
 }else if(model===3){
  knob=`<circle r="13.6" fill="url(#knobShell)" stroke="${rim}" stroke-width="1.6"/>
   <circle r="9.8" stroke="#92a8a6" fill="none" stroke-width="3" stroke-dasharray="1.8 2.6"/><circle r="4" fill="#162936" stroke="${rim}" stroke-width="1.7"/>`
 }else{
  knob=`<rect x="-9" y="-${tall}" width="18" height="${2*tall}" rx="6" fill="url(#knobShell)" stroke="${rim}" stroke-width="1.8"/>
   <path d="M-6-8H6M-6-4H6M-6 0H6M-6 4H6M-6 8H6" stroke="#0b1f31" stroke-width="1.65"/>
   <path d="M-4 -${tall-3}H4M-4 ${tall-3}H4" stroke="#dceadb" stroke-width="1.6"/>`
 }
 $('driveKit').innerHTML=`<g transform="translate(80 80)">
  <g transform="rotate(38.66)">
   <path d="M-6-11L38-6V9L-5 14Z" fill="#0c2432" fill-opacity=".56"/>
   <path d="M0-11L30-7 39-11V10L30 7 0 11Z" fill="${rim}" stroke="#152a37" stroke-width="1.6"/>
   <path d="M8 7L30 4 37-2 36 7 30 6 8 9Z" fill="#263e45" opacity=".59"/>
   <path d="M13-8L30-5" stroke="#ffefd1" stroke-width="1.7"/>
   <path d="M0-3H26V3H0Z" fill="${body}"/>
   ${model===4?'<path d="M0-8L-33-4V4L0 8Z" fill="'+rim+'" stroke="#163040" stroke-width="1.45"/><g transform="translate(-34 0) rotate(180) scale(.82)">'+knob+'</g>':''}
  </g>
  <circle r="19" fill="${body}" stroke="${rim}" stroke-width="2.2"/>
  <circle r="18.8" stroke="url(#reelBevel)" fill="none" stroke-width="2.4"/>
  ${washerArt(carbon,gear.pad.look)}
  <g transform="translate(30 24) rotate(38.66)"><circle r="14" fill="#152e39"/>${knob}</g>
 </g>`
}
function sampleIcon(i){
 if(i!==5&&i!==0)return gearIcon(rodSlots.find(s=>slotIcon[s]===i),0);
 const body=i===5?
  '<path d="M9 6h38l-3 38 3 10H8l3-11Z" fill="#ecdfbc"/><path d="M9 10h38l-2 15-34 6Z" fill="#b34d32"/><path d="M12 48l29-14 4 17H10Z" fill="#b9915a"/><path d="M29 16l-6 5 6 5 6-5Z" fill="#fff3cd"/><path fill="#dba857" d="M27 50l5-14 12-5 12 5 5 12-7 10H35Z"/><path fill="#fde4a2" d="M29 45l5-9 10-4 9 5-7 9Z"/><path d="M36 48l4 3m6-12 4 2m2 9 3-2" stroke="#956537" stroke-width="3"/>':
  '<g transform="rotate(-42 32 32)"><path d="M3 29H62V32L3 35Z" fill="#8b3225"/><path stroke="#f69a5e" stroke-width="2" d="M12 30H62"/><path d="M-2 26H17V37H-2Z" fill="#e3b075"/><path d="M11 26V37M19 28V35M32 29V34M51 29V32" stroke="#253847" stroke-width="4"/><path d="M34 33l4 7h-5Zm17-1 4 5h-5Z" stroke="#dae7dc" fill="none" stroke-width="2"/></g>';
 return '<svg viewBox="0 0 64 64" aria-hidden="true">'+body+'</svg>'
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
 const bevel={
  standard:'M-33 30L-30 14L-30 24Z',midge:'M-37 28L-36 21L-26 14L-33 22Z',
  crescent:'M-35 27Q-36 16-24 8L-31 18Z',
  twin:'M-28 29L-23 11L-23 21ZM15 27L23 11L22 21Z',
  fang:'M-43 25L-42 15L-25 6L-36 17L-35 19Z',
  needle:'M-20 31L-17 13L-18 29Z',barbed:'M-42 6L-33 19L-26 21ZM-34 19L-24 33L-30 28Z',
  circle:'M-30 15L-22 16L-13 26L-23 20Z'
 }[look.form];
 if(bevel)fill(bevel,'#152f487a');
 if(form.ribs){
  stroke(form.ribs,'#293846',3.4);
  stroke(form.ribs,'#e1e7de',1.6);
  stroke('M-4 8H4','#ef9d32',4);
  fill('M-43 18L-41 5L-37 18Z',shine)
 }
 const eye=form.eye||'M-5 0A5 5 0 1 0 5 0A5 5 0 1 0-5 0Z';
 stroke(eye,ink,6);
 stroke(eye,form.ribs?'#ffb341':'#f5d18b',3.6);
 stroke(form.eye?'M-3 1V-2Q-3-6 0-6':'M-5-1Q-4-6 1-5',shine,1.5);
 if(look.form==='standard'||look.form==='twin'||look.form==='needle'){
  stroke('M-3 10H3M-3 14H3',ink,3.3);
  stroke('M-3 10H3M-3 14H3',form.eye?'#6dc9e8':'#e0994f',1.8)
 }
 const drawing={form,paths};
 hookDrawings.set(look,drawing);
 return drawing
}
function hookIcon(hook){
 const {form,paths}=hookDrawing(hook);
 return `<svg class="ware" viewBox="-${form.eyeX} -9 64 64" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths.map(({d,color,width})=>width?`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`:`<path d="${d}" fill="${color}"/>`).join('')}</svg>`
}
function makeTackleArt(){
 // 统一左上光，实色切面不需要滤镜和文档级渐变 ID。
 const ink='#122734',edge='#cee6e1',cream='#fff4cd',brass='#efb963',cache=new WeakMap();
 const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const wire=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
 const group=(t,body)=>`<g transform="${t}">${body}</g>`;
 const pin=(x,y,c=brass)=>oval(x,y,3.5,3.5,ink)+oval(x,y,2.6,2.6,c)+wire(`M${x-1} ${y+1}l2-2`,ink,1.3);
 function reel(m,i){
  const metal=m.color,housing=['#335566','#467786','#267a79','#694051','#557370','#844035'][i];
  // 水滴轮与绞盘横置线杯，双摇柄与重型单臂分开绘制。
  if(i===2||i===4||i===5){
   const heavy=i===5;
   const cover=heavy?'M10 22L21 12H47L61 20L66 35L59 54L47 59H19L6 50L4 35Z':
    i===4?'M4 32L22 13L57 20L66 37L55 51L29 58L4 48Z':'M5 27L25 15L51 16L64 26L68 46L49 55L21 56L6 47Z';
   const side=heavy?'M33 24L45 14L57 17L65 25L67 44L57 56L41 55L33 43Z':
    i===4?'M27 46L46 21L57 21L66 37L58 49L35 55Z':'M32 49L42 22L56 21L64 30L66 44L52 53Z';
   const crank=heavy?
    wire('M51 38L61 44L67 62',ink,9)+wire('M51 38L61 44L67 62',edge,5)+
    group('rotate(-18 64 62)',path('M52 60L56 55H72L77 60L73 68H56Z',ink)+wire('M56 59H73',metal,3)+wire('M59 63H70',housing,2)):
    group(`rotate(${i===4?34:-25} 51 38)`,
     wire('M50 13L57 24L51 38L46 52L52 63',ink,7)+wire('M50 13L57 24L51 38L46 52L52 63',edge,3.4)+
     [13,63].map(y=>group(`translate(51 ${y})`,path('M-11-4L7-6L11 1L8 6H-8L-12 3Z',ink)+
      path('M-10-3L7-4L8 0L-9 2Z',metal)+wire('M-6-2H3',cream,1.6))).join(''));
   return path('M14 57H27L32 51H50L48 58L59 60L56 64H18Z',edge)+
    path(cover,ink)+path('M7 30L24 16L48 19L36 26L13 35Z',metal)+
    path('M8 34L14 31V49L8 46Z',housing)+
    path('M16 30L23 23L40 25L33 44L18 43Z',heavy?'#ffcf7c':'#d3e8b0')+
    wire('M18 27L19 42M23 24L24 43M28 25L28 43M33 25L32 42','#253a4888',1.4)+
    path('M9 43L31 41L46 51L22 55L9 50Z',housing)+wire('M11 44L29 44L38 48',metal,2.5)+
    path(side,metal)+path('M35 43L45 25L57 25L64 35L55 49L42 51Z',housing)+
    path('M40 31L47 23L55 24L46 27L39 38Z',edge)+
    (heavy?wire('M41 21L46 18L55 20M41 50L47 54L55 51',cream,1.5):
     path('M33 49L47 40L40 49ZM57 29L55 40L64 33Z',ink))+
    oval(51,38,9,10,ink)+oval(51,38,6,7,brass)+crank+pin(51,38)
  }
  // 纺车轮的斜颈、导线环和轴心。重型轮加大握丸。
  const crank=i===1?
   wire('M9 20L24 42L39 65',ink,8)+wire('M9 20L24 42L39 65',metal,4)+
   [[9,20],[39,65]].map(([x,y])=>group(`translate(${x} ${y}) rotate(-32)`,oval(0,0,9,6,ink)+oval(0,-1,8,4,'#ff995b')+wire('M-5-2H3',cream,1.7))).join(''):
   wire('M24 42L12 54L32 65',ink,8)+wire('M24 42L12 54L32 65',metal,5)+wire('M14 53L30 62',cream,1.8)+
   (i===3?oval(35,65,11,10,ink)+oval(35,64,9,8,brass)+path('M27 66L34 61L44 63L41 71H30Z','#a75b36')+wire('M29 62L34 59',cream,2.4):
    path('M26 62L32 58L45 63L43 72L31 73L26 69Z',ink)+path('M29 62L33 60L44 64L41 67L28 65Z',edge)+wire('M30 68L41 70',housing,2));
  return path('M7 6H39L35 12H27L35 30L24 34L17 13L8 12Z',housing)+
   path('M7 6H39L37 9H22L32 28L27 29L18 11H8Z',metal)+wire('M10 6H35',cream,1.8)+
   path('M4 39L11 28L32 23L46 32L45 48L29 57L13 54Z',ink)+
   path('M6 38L13 29L30 25L43 33L40 45L24 54L13 51Z',housing)+
   path('M7 39L13 30L32 25L26 31L14 33Z',edge)+path('M10 44L22 50L36 46L27 54L14 52Z',metal)+
   path('M39 22L48 19L65 24L67 50L42 52L35 46V30Z',ink)+
   path('M43 23H63V50H43Z',metal)+path('M46 29H62V45H46Z','#f1dfaa')+
   wire('M50 30V44M55 30V44M60 30V44','#896542',1.6)+
   oval(64,37,5,14,metal)+oval(65,37,3,10,ink)+oval(67,37,2,5,edge)+
   path('M38 25L47 21V52L38 48Z',housing)+wire('M43 25V49',edge,2)+
   wire('M41 42Q41 13 60 16Q75 17 75 38L65 49',ink,4.8)+wire('M41 42Q41 13 60 16Q75 17 75 38L65 49',edge,2.4)+
   pin(41,41,metal)+oval(24,42,10,10,ink)+oval(24,42,8,8,metal)+oval(24,42,5,5,housing)+crank+pin(24,42)
 }

 function spool(m,i){
  // 杯口、绕线槽和裙边共用椭圆透视。深杯加高，浅杯加宽。
  const tone=m.color||['#afc5be','#7bcac9','#eaba66','#92b6df'][i];
  const classic=!!m.look,depth=m.metres;
  const r=depth>=200?24:depth<=100?29:26;
  const y=depth>=200?18:depth<=100?24:22,b=80-y,w=r-4;
  const rim=classic?[0,1,2,3][i]:i;
  const size=rim===4?33:r,shirt=rim===5?14:rim===3?12:9,q=b-shirt;
  const arc=(a,t)=>`M${-a} ${t}q${a} 18 ${2*a} 0`;
  const wall=(a,t,h)=>arc(a,t)+`v${h}q${-a} 18 ${-2*a} 0Z`;
  const thread=classic?m.look.line:'#445469';
  const slots=[
   'M-17 5L-17 9M-10 8V12M-2 9V13M6 9V13M14 7V11',
   'M-20 5L-17 10M-11 7L-8 13M-2 9L1 14M7 8L10 12M16 7L19 10',
   'M-20 6h.1M-12 9h.1M-4 11h.1M4 11h.1M12 9h.1M20 6h.1',
   'M-18 6L-15 11L-12 8M-8 10L-5 15L-2 11M2 11L5 15L8 10M12 8L15 11L18 6',
   'M-17 7Q0 17 17 7',
   'M-18 6V12M-11 9V16M-4 11V18M4 11V18M11 9V16M18 6V12'
  ][rim];
  const threads=classic?4:rim===2?2:3;
  const coils=Array.from({length:threads},(_,j)=>wire(arc(w,y+3+(j+1)*(q-y-3)/(threads+1)),classic?m.look.coil:tone,classic?1.5:2)).join('');
  return group(`translate(40 40) rotate(${rim===4?12:-16}) translate(0 -40)`,
   oval(0,b,r,10,ink)+oval(0,q,r,9,tone)+path(wall(w,y,q-y),thread)+coils+
   path(`M${-w} ${y}L-10 ${y+6}V${q+6}L${-w} ${q}Z`,'#fff3cb47')+
   path(`M6 ${y+7}L${w} ${y}V${q}L6 ${q+7}Z`,'#07162552')+
   path(wall(r,q,shirt),tone)+path(`M5 ${q+9}L${r} ${q}V${b}L5 ${b+9}Z`,'#14223252')+
   group(`translate(0 ${q+1})`,wire(slots,ink,rim===2?5:3))+
   wire(arc(r,q),cream,1.4)+wire(arc(r,b-1),tone,2)+
   path(wall(size,y,4),ink)+oval(0,y,size,10,tone)+
   wire(`M${-size+1} ${y-1}Q-21 ${y-12} 9 ${y-9}`,cream,2.3)+
   oval(0,y,w-3,7,ink)+oval(0,y+2,w-5,4.7,'#426372')+
   oval(0,y+1,8,3.4,tone)+oval(0,y+1,4,2.2,ink)+wire('M-9 '+(y+9)+'h10',edge,2))
 }
 function line(m,i){
  const shade=m.color||'#e3d2a3';
  const emblem=[
   'M-14-2Q-6-11 0-4L9-9V-1L0-4L-6-1Z',
   'M-13-3L-5-9L9-11L2-4L-6-3L-2-7Z',
   'M3-11A9 6 0 1 0 11-3Q0-1 3-11Z',
   'M-15-8L-5-9L0-5L6-10L15-9L4-4L0 0L-4-4Z',
   'M-9-4L1-11L-1-6L9-8L-4-1L-1-5Z',
   'M-12-7L-10-10L6-2L2 0ZM-6-10L-2-11L10-6L8-4Z'
  ][i];
  const strand=i===4?'M10 47Q16 71 43 69C69 67 64 49 55 58C50 64 60 77 75 64':'M8 46Q16 72 36 67T74 66';
  const braid=i===1||i===3||i===5;
  return group('rotate(24 38 37)',
   oval(38,46,31,23,ink)+oval(38,44,31,21,edge)+oval(38,45,28,19,ink)+
   path('M11 27H65V45Q62 63 38 63Q14 62 11 44Z',shade)+
   wire(braid?'M13 40L21 52M19 44L28 57M28 45L37 61M39 47L47 60M48 46L56 57M57 42L63 50':
    'M12 39Q36 64 64 39M12 45Q39 68 64 45','#16273680',2)+
   path('M44 37L65 30V45Q62 59 44 62Z','#0f203c59')+
   oval(38,31,31,21,ink)+oval(38,28,31,21,edge)+oval(38,28,29,19,ink)+
   oval(38,28,26,17,shade)+oval(38,28,21,13,'#274250')+
   path('M12 26Q16 12 42 11L28 25Z','#fffde261')+group('translate(38 29)',path(emblem,shade))+
   oval(38,33,9,6,edge)+oval(38,33,6,4,ink))+
   wire(strand,ink,1.7+11*m.mm)+wire(strand,shade,11*m.mm)
 }
 function bobber(m){
  const {tailW,c1,c2,glow,slim,round}=m.look;
  const lamp=m===parts.floatE,base=m===parts.float0;
  const top=base?'#fc6432':c1,tw=tailW*2;
  const accent=glow?c1:brass;
  const needle=m===parts.floatD;
  const shape=lamp?'M-6 24H6L12 31L12 50L6 56H-6L-12 50V31Z':
   glow?'M-3 22H3L12 31L13 42L3 56H-3L-13 42L-12 31Z':
   round?'M-5 24H5L15 31L16 42L11 51L4 55H-4L-12 51L-16 42L-15 31Z':
   slim?needle?'M0 31L6 42L3 54L0 63L-4 54L-6 42Z':'M0 26L8 40L5 54L0 61L-5 54L-8 40Z':
   'M-3 21H3L12 34L12 41L3 57H-3L-12 41L-12 34Z';
  const trim=round?path('M-15 36H15V40H-15Z',cream)+path('M1 26L5 18L13 16L10 22Z','#64b474'):
   lamp?wire('M-9 30H9M-9 50H9',ink,4)+wire('M-6 34V46M0 34V46M6 34V46',c1,2.8):
   glow?oval(0,37,12,9,c1)+oval(0,37,8,6,ink)+oval(0,37,2.3,5.5,cream):
   slim?wire('M-5 42H5',ink,3)+wire('M-4 48H4',cream,2):
   wire('M-11 36H11M-7 46H7',ink,2.7)+wire('M-11 34H11M-6 49H6',brass,2);
  return group('rotate(30 40 40) translate(40 0)',
   wire('M0 2V74',ink,5)+wire('M0 2V72',edge,2.4)+
   wire('M0 1V32',top,tw)+wire('M0 9V12M0 18V20',cream,tw)+
   oval(0,3,tw*.72,4.6,top)+wire('M-1 1V4',cream,1.1)+
   (glow?oval(0,37,19,23,c1+'26')+oval(0,6,10,12,c1+'2e'):'')+
   wire(shape,ink,3)+path(shape,round?c1:c2)+
   (round||lamp||glow?'':path(slim?needle?'M0 30L6 42H-6Z':'M0 26L8 42H-8Z':'M-3 21H3L12 35H-12Z',top))+
   (slim?path('M-4 43L0 33V57Z','#fffbd078'):
    path('M1 25L7 30L11 39L5 51L0 55Z','#1a313d59')+path('M-3 26L-9 34L-7 42L-3 36Z','#fff8ce94'))+
   trim+wire('M-3 60H3M-2 65H2',accent,2.7)+oval(0,74,4,4,brass)+oval(0,74,2,2,ink))
 }
 function pad(m){
  const face=washerArt(m===models.pad[1],m.look);
  return group('translate(40 37) rotate(-24) scale(2.28 1.96)',
   oval(0,2.6,15,15,ink)+oval(0,1.6,15,15,'#657783')+face+
   wire('M-13-7Q-8-15 2-14.8',cream,1.15))
 }
 const draw={reel,line,spool,pad,float:bobber};
 return function(slot,m,i){
  if(!cache.has(m)){
   const image=slot==='hook'?hookIcon(m):'<svg class="ware" viewBox="0 0 80 80" aria-hidden="true">'+draw[slot](m,i)+'</svg>';
   // 部分小图渲染器只接受六位色值。
   cache.set(m,image.replace(/#([\da-f]{6})([\da-f]{2})"/gi,
    (_,rgb,alpha)=>'#'+rgb+'" opacity="'+(parseInt(alpha,16)/255).toFixed(2)+'"'))
  }
  return cache.get(m)
 }
}
const tackleArt=makeTackleArt();
function gearIcon(slot,i){
 return tackleArt(slot,models[slot][i]||parts[slot+'0'],i)
}
// 收竿长度、竿根半径、握把材质和导环。位置按从根到梢的比例表示。
// length 只决定风摆与原抛投轨迹。rest 是收竿长度，span、butt 分别是展架总长和轮座到尾堵距离。
// fore 为前握把长度，ring 为首环半径，eyes 和 joints 是沿竿身的导环与接节位置。
const poleLooks={
 rod:{length:167,rest:166,span:286,butt:91,fore:23,r:5.1,tip:0.99,taper:0.78,
  guide:'single',ring:5.9,eyes:[0.27,0.54,0.755,0.9,1],joints:[0.46],
  handle:'cork',wrap:'#e4b66f',shaft:['#0b212d','#16434a','#387875','#9adaae','#327071','#16343d'],seat:['#0d2429','#143f45','#368583','#76aaa0','#275c5c','#142935']},
 reed:{length:151,rest:132,span:244,butt:68,fore:18,r:3.55,tip:0.76,taper:0.94,
  guide:'fly',ring:4.15,eyes:[0.32,0.605,0.78,0.91,1],joints:[],
  handle:'reed',wrap:'#eadcb1',shaft:['#132e29','#506c36','#91ad57','#fff3af','#7e9949','#35533c'],seat:['#1a342b','#385a34','#799d54','#d4d587','#476f42','#243f36']},
 stream:{length:166,rest:150,span:265,butt:75,fore:31,r:4.36,tip:0.94,taper:0.83,
  guide:'single',ring:5.4,eyes:[0.29,0.54,0.725,0.868,1],joints:[0.42,0.64],
  handle:'shell',wrap:'#ffc08b',shaft:['#381b1e','#8e3324','#d95e3f','#ffbe87','#b64a30','#632627'],seat:['#2b1c25','#90311d','#cf502c','#ff9968','#a84028','#4b2429']},
 kite:{length:148,rest:143,span:256,butt:82,fore:10,r:3.82,tip:0.83,taper:0.87,
  guide:'fly',ring:4.7,eyes:[0.335,0.63,0.86,1],joints:[0.48],
  handle:'feather',wrap:'#ee5835',shaft:['#292935','#8c6763','#fff5d6','#fffbef','#e6d4bd','#976452'],seat:['#3c161c','#8b2820','#ef643a','#ffcb83','#cd4126','#6d2326']},
 nod:{length:177,rest:179,span:288,butt:92,fore:19,r:4.3,tip:0.78,taper:0.74,
  guide:'single',ring:4.6,eyes:[0.245,0.46,0.63,0.765,0.87,0.944,1],joints:[0.54],
  handle:'willow',wrap:'#ffe16a',shaft:['#133834','#146556','#66b77c','#dcf598','#379c79','#1b5556'],seat:['#1f2625','#6e4129','#b46c37','#ffd882','#97502f','#432b28']},
 mist:{length:183,rest:170,span:286,butt:103,fore:11,r:4.7,tip:0.91,taper:0.71,
  guide:'sweep',ring:7.3,eyes:[0.272,0.51,0.7,0.841,0.936,1],joints:[0.6],
  handle:'pearl',wrap:'#c9edff',shaft:['#0d2433','#31517d','#84abdc','#d8f5ff','#507fba','#273854'],seat:['#102e48','#345776','#699dc1','#d0eeff','#6188a9','#2b4e6b']},
 spring:{length:162,rest:157,span:274,butt:94,fore:29,r:5.22,tip:1.15,taper:0.79,
  guide:'single',ring:6.35,eyes:[0.292,0.525,0.75,0.89,1],joints:[0.413],
  handle:'coil',wrap:'#f4bb57',shaft:['#241e27','#73412b','#c17a32','#ffe798','#df9e4a','#81422a'],seat:['#0a1d26','#124343','#287071','#8bcebb','#235959','#0e3034']},
 rapids:{length:174,rest:185,span:299,butt:114,fore:22,r:5.15,tip:1.1,taper:0.91,
  guide:'sweep',ring:7.4,eyes:[0.28,0.54,0.73,0.866,1],joints:[0.436,0.635,0.805],
  handle:'braid',wrap:'#f18a42',shaft:['#101c38','#21397a','#4f84dc','#96d6ff','#385eb8','#192e69'],seat:['#111e36','#1c396f','#3e6196','#8da1bc','#283978','#182645']},
 abyss:{length:184,rest:154,span:279,butt:106,fore:44,r:6.35,tip:1.38,taper:1.12,
  guide:'bridge',ring:6.8,eyes:[0.33,0.523,0.692,0.826,0.93,1],joints:[],
  handle:'leather',wrap:'#edbf6a',shaft:['#120f1c','#33213d','#72517e','#bd9da7','#523456','#231e34'],seat:['#100e1d','#33213e','#6c4774','#b0828a','#513555','#231b2c']},
 surf:{length:193,rest:211,span:312,butt:132,fore:24,r:5.65,tip:1.03,taper:0.83,
  guide:'surf',ring:9.5,eyes:[0.34,0.6,0.788,0.914,1],joints:[0.5,0.712],
  handle:'wave',wrap:'#6fe7de',shaft:['#101d30','#233363','#3476ab','#b3edfa','#215081','#132b4b'],seat:['#061b30','#175478','#3c96ad','#aae1da','#20709d','#163950']},
 leviathan:{length:176,rest:166,span:290,butt:111,fore:40,r:7.3,tip:1.85,taper:1.18,
  guide:'roller',ring:6.6,eyes:[0.324,0.56,0.754,0.9,1],joints:[],
  handle:'steel',wrap:'#df8535',shaft:['#101e29','#233e4e','#708590','#aabec2','#3f5661','#182b36'],seat:['#091923','#132e38','#294650','#45616b','#253e49','#0d2532']},
 bamboo:{length:188,rest:188,span:309,butt:74,fore:0,r:5.25,tip:1.45,taper:0.76,
  guide:'none',ring:0,eyes:[],joints:[],
  handle:'bamboo',wrap:'#ba492d',shaft:['#23332a','#556133','#a6aa4b','#eddb86','#889244','#455b35']},
};
function rodIcon(k){return art.shopRod(k)}

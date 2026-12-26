// views.js — 菜单与页面的纯视图模板：读取 State 与入参，输出标题与 HTML 字符串，不修改任何数据。
// 页面路由在 menus.js，按钮动作在 actions.js。
// 商店货物：[名称, 说明, 价格, 类别, 键, 数量]。类别 bait→stock[key]；mat→bag[key]；part→parts[key]（通用款配件）。
const shopGoods=[
 ['玉米饵 × 6','鲤鱼、草鱼偏爱，直接挂钩。',8,'bait',1,6],
 ['鲜虾饵 × 5','适合鲈鱼、翘嘴鲌。',13,'bait',2,5],
 ['活饵 × 3','鱼更快咬钩。所有钓场均有巡查风险。',16,'bait',3,3],
 ['麦粉 × 5','和饵的基础原料。',3,'mat','麦粉',5],
 ['玉米粉 × 4','制作玉米饵。',4,'mat','玉米粉',4],
 ['虾粉 × 4','制作鲜虾饵。',8,'mat','虾粉',4],
 ['秘制香料 × 2','一碗可多做 4 份饵。',10,'mat','秘制香料',2],
 ['巴尔杉中尾漂','通用款配件：提竿窗口 +0.18 秒，轻口时咬钩率 −1%。',45,'part','floatB'],
 ['中号韧钩','通用款配件：提竿绿区宽 12%，补竿更从容。',40,'part','hookB'],
 ['韧线中杯','通用款配件：余线 +2 米，断线阈值 +10%。',45,'part','spoolB'],
 ['石墨中片','通用款配件：耐热好，热衰减 −30%。',40,'part','padB']
];
const shopOrder=[7,8,9,10,0,1,2,3,4,5,6];

function button(action,label,cls='btn',arg='',off=false,aria=''){
 return `<button class="${cls}" data-act="${action}" data-v="${arg}" ${aria?'aria-label="'+aria+'" title="'+aria+'"':''} ${off?'disabled':''}>${label}</button>`
}
function row(title,desc,actions='',pic=''){return `<div class="row">${pic?'<span class="menu-pic">'+pic+'</span>':''}<div><strong>${title}</strong>${desc?'<small>'+desc+'</small>':''}</div>${actions}</div>`}
function tile(act,ico,title){return button(act,icon(ico)+`<b>${title}</b>`,'tile','',false,title)}
const matIcon=m=>icon({'麦粉':'flour','玉米粉':'corn','虾粉':'shrimp','秘制香料':'spice','韧线纤维':'line','润滑油':'oil','鱼骨':'bone','羽毛':'feather','软木':'cork'}[m]||'gear');
const matShort=m=>({'秘制香料':'香料','韧线纤维':'韧线'}[m]||m);
function material(m,n){return `<span class="item-pill" aria-label="${m} × ${n}">${matIcon(m)}${matShort(m)} <b>${n}</b></span>`}
function smallFish(id,tier,kg){
 const label=(bodyLabels[tier]||'')+species[id].name;
 return `<canvas width="180" height="110" data-fish="${id}" ${tier==null?'':'data-tier="'+tier+'"'} ${kg==null?'':'data-kg="'+kg+'"'} role="img" aria-label="${label}"></canvas>`
}
function sizeGuide(id){
 const f=species[id],tiers=sizeTiers(id);
 return `<div class="size-guide${State.P.records[id]?'':' unseen'}" style="--sizes:${tiers.length}">${tiers.map(({tier,low,high})=>
 `<button data-act="study" data-v="${id*3+tier}" aria-label="全屏预览${bodyLabels[tier]}${f.name}">${smallFish(id,tier)}<b>${bodyLabels[tier]}</b><small>${low.toFixed(2)}–${high.toFixed(2)}</small><svg class="inspect" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="8" r="5.5"/><path d="M12 12l5 5M8 6v4m-2-2h4"/></svg></button>`).join('')}</div>`
}
function paintPreview(cv){
 const id=Number(cv.dataset.fish),tier=Number(cv.dataset.tier??1);
 // 有实际重量（拆解预览）就用它；图鉴按档位预览没有重量，取该档重量区间的中点；都没有则用默认大小。
 let kg=cv.dataset.kg!=null?Number(cv.dataset.kg):null;
 if(kg==null&&cv.dataset.tier!=null){const r=sizeTierRange(id,tier);if(r)kg=(r[0]+r[1])/2}
 const f=kg==null?null:{id,kg},length=cv.width*(f?bodyLength(f)*.8:.91),shape=f?bodyShape(f):tier;
 drawFish(cv.getContext('2d'),id,cv.width/2,cv.height/2,length,0,false,false,shape)
}
const grade=r=>`<span class="grade" role="img" aria-label="${rarity[r]}">${icon('star').repeat(1+r)}</span>`;
function perkSymbol(i){return icon(['waves','fish','line','star','reel','clock','coin','weight'][i])}
function perkBody(i){
 const effect=['等候 −35%','松手 1 秒换钓','收线张力增幅 −25%',waters[State.E.region]?'稀有及以上 ×6':'金鲤 ×6','收线 +25%','提竿 +1.2 s','售价 +30%','大鱼 ↑'][i];
 return `<span class="menu-pic">${perkSymbol(i)}</span><span><strong>${traits[i][0]}</strong><small>${effect}</small></span>`
}
function siteBadge(i){return icon(['leaf','shield','clock','fish'][i])}
function mapWeather(){return icon(State.E.weather==='晴'?'sun':State.E.weather==='多云'?'cloud':State.E.season==='冬'?'snow':'rain')}
function shopSymbol(i){const g=shopGoods[i];return g[3]==='bait'?baitIcon(g[4]):g[3]==='part'?icon(slotMeta(parts[g[4]].slot).icon):matIcon(g[4])}

// 每种页面返回 {title, html, coins?, back?}；未知页面返回 null，由路由层关闭菜单。
// state 携带菜单层的临时数据：{mix: 制饵进度, offers: 强化候选}。
function waterPicker(current,book){
 const z=waters[current],act=book?'browse':'zone';
 const cell=(v,i)=>{
  const count=v.ids.filter(id=>State.P.records[id]).length;
  const mark=!book&&State.E.region===i?icon('pin'):'';
  return button(act,mark+v.site+'<small>'+(book?count+'/':'')+v.ids.length+'</small>',
   'port'+(i===current?' chosen':''),i,false,v.site+' · '+v.name).replace('<button ', '<button style="--sea:'+v.water+'" ')
 };
 const group=(k,label)=>'<div class="coast"><b>'+label+'</b>'+waters.slice(k,k+6).map((v,j)=>cell(v,k+j)).join('')+'</div>';
 const extra=button(act,'经典钓场','oldLake'+(!z?' chosen':''),-1);
 return '<div class="ports">'+group(0,'淡水')+group(6,'海洋')+'</div><div class="zoneName">'+
  (z?z.site+'  <small>'+z.name+'</small>':'旧日钓点')+extra+'</div>'+
  (book?'':'<div class="fieldNote">'+(z?z.tale:'老朋友还在。黑鱼和金色鲤鱼都认得你。')+'</div>')
}

function pageView(kind,arg,state){
 const region=Number.isInteger(arg)?arg:State.E.region, zone=waters[region], ids=zone?zone.ids:[0,1,2,3,4,5,6,7];
 let title='',html='',coins=true,back='';
 switch(kind){
 case 'map':
 title='航图';
 html=waterPicker(region,false)+
 '<div class="school">'+ids.map(i=>smallFish(i)).join('')+'</div>'+
 row('野钓区',zone?zone.range:grade(0),button('travel',icon('pin'),'btn',0,false,'进入野钓区'),siteBadge(0))+
 row('保护区',`${icon('warn')} 巡查 · 没收钓具及鱼获<br>${cash('−35')}`,button('travel',icon('pin'),'btn',1,false,'进入保护区'),siteBadge(1))+
 row('收费钓场',`${cash(5)} / min · 偶有空塘`,button('travel',cash(15),'btn',2,State.P.coins<15,'15 币入场，每分钟 5 币'),siteBadge(2))+
 row('大鱼试钓场','全图混合 · 仅大型鱼 · 免费',button('travel',icon('pin'),'btn',3,false,'进入大鱼试钓场'),siteBadge(3))+
 `<div class="menu-line muted">${icon('spark')} 换点重置强化</div>`;break;
 case 'bag':
 title='背包';
 html='<div id="trays"></div>';break;
 case 'shop':
 title='商店';
 for(const i of shopOrder){
  let [name,note,price,kind,key]=shopGoods[i];
  const part=kind==='part'?parts[key]:null,yes=part?ownsPart(key):false;
  const desc=part?`<span class="rigGain">＋ ${part.gain}</span><br><span class="rigCost">－ ${part.cost}</span>`:['','','巡查 '+cash('−55')][i]||'';
  html+=row(name,desc,button('buy',yes?icon('check'):cash(price),'btn',i,yes||State.P.coins<price,yes?'已拥有':'购买'+name+'，'+price+' 币。'+note),shopSymbol(i))
 }break;
 case 'bait':
 title='鱼饵';back='bag';
 baitNames.forEach((name,i)=>{
 let fans=fishPool().filter(id=>species[id].bait===i).slice(0,6).map(id=>smallFish(id)).join('');
 html+=row(name+` <span class="tag">${i?'× '+State.P.stock[i]:'∞'}</span>`,`<span class="bait-fans">${fans}</span>`,button('equip',icon(State.P.bait===i?'check':'hook'),State.P.bait===i?'sub':'btn',i,State.P.bait===i||i&&!State.P.stock[i],(State.P.bait===i?'已装备':'挂钩')+name),baitIcon(i))
 });
 html+=`<div class="shade">${icon('warn')} 活饵巡查 · 没收钓具、活饵 ${cash('−55')}</div><div class="columns">`+button('craft',icon('bowl'),'sub','',false,'制饵')+button('shop',icon('store'),'btn','',false,'商店')+'</div>';break;
 case 'book':
 title='图鉴';coins=false;
 const pool=fishPool(),seen=species.filter((sp,i)=>sp.no&&State.P.records[i]).length;
 html=waterPicker(region,true)+'<div class="menu-line">'+icon('book')+' '+seen+'/'+catchList.length+'　'+icon('basket')+' '+State.P.total+'　'+icon('pin')+' '+State.E.site+'</div>';
 ids.forEach(i=>{const f=species[i];
 html+=`<details class="species-row"><summary>${smallFish(i)}<span>${f.name} ${pool.includes(i)?icon('pin'):''}<br>${grade(f.rarity)}</span><small>${State.P.records[i]?icon('trophy')+' '+State.P.records[i].toFixed(2)+' kg':'—'}</small>${icon('down')}</summary>
 <div class="menu-line size-heading">${icon('weight')} 体重（kg）<span class="space"></span>${cash(f.price)}/kg</div>
 ${sizeGuide(i)}
 ${f.no?`<div class="fieldNote"><b>${waters[f.zone].site} · ${f.period} · ${f.seasonLabel}</b><br>${f.note}</div>`:''}
 <div class="menu-line">${baitIcon(f.bait)} ${icon('hook')} ${f.chance}%　${f.no?'':f.seasons}　${(zone?[0,1,2]:f.sites).map(siteBadge).join('')}</div>
 <div class="menu-line">${icon('split')} ${material(f.mat,2)} ${material(f.gear,1)} ${material(f.tool,1)} ${icon('spice')} 20%</div></details>`
 });break;
 case 'traits':
 title='强化';coins=false;
 html=`<div class="menu-line">${icon('basket')} ${State.E.caught}　${icon('spark')} ${State.E.perks.length}/8</div>`+
 State.E.perks.map(i=>`<div class="choice perk">${perkBody(i)}</div>`).join('')+
 `<div class="menu-line muted">${icon('fish')} ×3 ${icon('arrow')} ${icon('spark')} +1　换点重置</div>`;break;
 case 'offer':
 title='选一项强化';coins=false;html=state.offers.map(i=>button('pick',perkBody(i)+icon('plus'),'choice perk',i,false,i===3&&waters[State.E.region]?'黄金水色，稀有及以上鱼种权重乘六':traits[i].join('，'))).join('');break;
 case 'basket':
 title='鱼篮';
 html='<div id="trays"></div>';break;
 case 'split':{
 let f=State.P.basket[arg],sp=species[f.id];title=bodyLabel(f)+sp.name;back='basket';html=`<div class="menu-line">${smallFish(f.id,bodyTier(f),f.kg)}${icon('arrow')} ${material(sp.mat,2)} ${material(sp.gear,1)} ${material(sp.tool,1)}</div><div class="menu-line">${icon('spice')} 香料 20%</div>`+button('salvage',icon('split')+'确认拆解','wide',arg);break}
 case 'craft':
 title='制作台';back='bag';html=craftHTML(state.mix);break;
 case 'notice':title='钓场';coins=false;html='<p>'+arg+'</p>'+button('close',icon('check'),'wide','',false,'确认');break;
 case 'settings':
 title='设置';coins=false;
 html=row('显示顶部控竿轨道','遛鱼时在屏幕顶部显示左右控竿轨道；关闭后隐藏，改看竿尖金色箭头与鱼的蓄力前摇（鱼线张力始终画在线轮缠线上）',`<button class="switch" role="switch" aria-checked="${State.P.showStamina!==false}" aria-label="显示顶部控竿轨道" data-act="stamina"><i></i></button>`)+
 row('声音','湖畔轻拍水声、闲置时的静心纯音乐，以及鱼竿与线轮提示音',`<button class="switch" role="switch" aria-checked="${audio.on}" aria-label="声音" data-act="sound"><i></i></button>`)+
 row('玩法说明','操作方式与钓具规则',button('help',icon('arrow'),'chev','',false,'查看玩法说明'))+
 `<div class="menu-line muted">${icon('cog')} 设置会自动保存在本机</div>`+
 `<div class="menu-line muted audio-credit">配乐 Meditation Impromptu 01/02 · Kevin MacLeod（CC BY 3.0）｜湖畔水声 Slap Alert（CC0）</div>`;
 break;
 case 'help':
 title='玩法说明';back='settings';coins=false;
 html='<div class="guide">'+[
 ['tap','点水面抛竿、收竿','空格'],
 ['bobber','手竿看漂相，出现提示时点水面提竿','点击','顿口、黑漂、送漂、走漂都能中鱼。试探时没有提示，提前点只会空竿。键盘按空格/回车提竿。'],
 ['hook','看圆环，指针转进绿区时点屏幕提竿','点击','金色指针绕圆环顺时针转，转进绿色弧段时点一下屏幕（空格/回车也行）；点在绿区里越靠中心，鱼越容易被刺牢。小鱼 1 个绿区、中型鱼 2 个、大型鱼 3 个；手竿大型鱼（≥5 kg）要点中两次，点偏三次鱼跑掉。点中最后一击后双手用力提竿，随后进入摇轮遛鱼'],
 ['rod','姜太公之杆是默认竹竿，愿者上钩','','竿梢直接绑线，没有浮漂和线轮。等线绷紧再点水面提竿。不能装配件，平均约 12 分钟才有一口（概率触发，不是到点必咬），环形提竿命中一次就直接钓到。想正常钓鱼，在背包里点手竿换竿'],
 ['leftRight','顺竿尖箭头横拖，亮绿即稳','← →','顶部轨道（可在设置里隐藏）显示左右控竿方向；鱼的体力不显示，力竭后鱼停止挣扎，持续收线即可上岸'],
 ['reel','顺时针收线，逆时针放线','D / A','只有手竿有带线轮与摩擦片。右手沿圆盘转动；点背包里的手竿打开四槽装配台换配件；点摩擦片槽位，在卡片上选 松 / 偏松 / 适中 / 偏紧 / 紧 调卸力'],
 ['warn','摆尾蓄力时先停转','','猛冲时放线并稳住竿尖，回游时换边压竿、收线'],
 ['fish','力竭后持续收线即可上岸','空格','距岸 1.6 米内也可点水面收鱼'],
 ['gear','四件套：漂读口 · 钩刺鱼 · 杯存线 · 片泄力','','只有手竿能装：点背包里的配件再点槽位（或直接拖进槽位）装上；点已装槽位卸下放回背包。只有线与钩会磨损：断线断钩只损失线和钩，浮漂与摩擦片不会坏'],
 ['pack','背包换饵 · 换竿或给手竿换配件 · 每 3 条鱼选一次强化']
 ].map(([k,n,v,tip])=>`<div>${icon(k)}<span>${n}</span>${v?'<kbd>'+v+'</kbd>':''}${tip?'<small>'+tip+'</small>':''}</div>`).join('')+'</div>'+(State.saveOK?'':'<div class="shade">无法存档</div>')+button('close',icon('check'),'wide','',false,'继续钓鱼');break;
 default:return null
 }
 return {title,html,coins,back}
}
function partRecipeRow(id){
 const p=parts[id],r=partRecipes[id],own=ownsPart(id),ok=!own&&r.mats.every(([m,n])=>(State.P.bag[m]||0)>=n);
 const pills=r.mats.map(([m,n])=>material(m,n)).join('');
 return `<div class="row rigRow"><span class="menu-pic p-${p.slot}">${icon(slotMeta(p.slot).icon)}</span><div><strong>${p.name}</strong><small><span class="rigGain">＋ ${p.gain}</span><br><span class="rigCost">－ ${p.cost}</span></small></div>${button('build',own?icon('check'):pills,'btn',id,own||!ok,own?'已拥有':'制作'+p.name)}</div>`
}
function craftHTML(mix){
 let id=mix.id,mat=id===1?'玉米粉':'虾粉',step=mix.step;
 let html=`<h3>鱼饵</h3><div class="columns">${[1,2].map(i=>button('recipe',baitIcon(i),i===id?'btn':'sub',i,false,baitNames[i])).join('')}</div><canvas id="bowl" aria-label="大碗，加入配料后在碗里划圈揉饵"></canvas>
 <div class="supply-grid">${['麦粉',mat,'秘制香料'].map(m=>material(m,State.P.bag[m])).join('')}</div>`;
 if(!State.P.bag['麦粉']||!State.P.bag[mat])html+=button('shop',icon('store')+'补货','wide');
 else if(step<3){
  let label=['麦粉','水',mat][step];
  html+=button('add',icon('plus')+(step===1?icon('drop'):matIcon(label)),'wide','',false,'加入'+label)
 }else if(step===3)html+='<div class="columns">'+button('add',icon('mix'),'sub','',false,'揉饵')+button('spice',icon('spice')+' +4','btn','',!State.P.bag['秘制香料'],'加香料，多做 4 份')+'</div>';
 else if(step===4)html+=button('stir',icon('mix')+'<progress id="knead" value="0" max="100" aria-label="揉饵进度"></progress>','wide','',false,'在碗里划圈或点按揉饵');
 else html+=button('finish',icon('check')+baitIcon(id)+' × '+(mix.spice?10:6),'wide','',false,'装入背包');
 return html+`<h3>配件工坊</h3><div class="menu-line muted">${icon('gear')} 拆鱼得材料，做出四件进阶配件；通用款在商店，高级专用件由大鱼试钓场与稀有鱼掉落</div>`+Object.keys(partRecipes).map(partRecipeRow).join('')
}
function paintBowl(mix){
 let cv=$('bowl');if(!cv)return;let c=cv.getContext('2d');c.clearRect(0,0,640,295);
 function ellipse(x,y,a,b,col){c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fillStyle=col;c.fill()}
 ellipse(321,199,206,91,'#683b2366');ellipse(320,163,190,124,'#2e575d');ellipse(320,141,198,125,'#ffeed4');ellipse(320,142,181,109,'#519493');ellipse(320,146,175,101,'#183f4c');
 if(mix.step>=2)ellipse(320,159,153,85,'#75bfc1');
 let k=Math.min(1,mix.amount/10);if(mix.step)for(let i=0;i<118;i++){
 let a=i*51+k*5,r=(1-k*.68)*116*Math.sqrt(i/118),x=320+Math.cos(a)*r,y=155+Math.sin(a)*r*.59;
 ellipse(x,y,19+8*k,13+6*k,mix.step>=3&&i%3?mix.id===1?'#efb849':'#df7950':'#ffdfa0')
 }
 if(mix.spice)for(let i=0;i<27;i++)ellipse(320+Math.sin(i*41)*48,166+Math.cos(i*19)*30,4,3,'#8a4122')
}

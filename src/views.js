// views.js — 菜单与页面的纯视图模板：读取 State 与入参，输出标题与 HTML 字符串，不修改任何数据。
// 页面路由在 menus.js，按钮动作在 actions.js。
// 商店货物：[名称, 说明, 价格, 类别, 键, 数量]。类别 bait→stock[key]；mat→bag[key]；part→parts[key]（通用款配件）。
const shopGoods=[
 ['玉米饵 × 6','鲤鱼、草鱼偏爱，直接挂钩。',8,'bait',1,6],
 ['鲜虾饵 × 5','适合鲈鱼、翘嘴鲌。',13,'bait',2,5],
 ['活饵 × 3','鱼更快咬钩。所有水域均有巡查风险。',16,'bait',3,3],
 null,null,null,null, // 保留旧商品编号
 ['半颗橘子','通用款配件：提竿窗口 +0.18 秒，轻口时咬钩率 −1%。',45,'part','floatB'],
 ['弯月钩','通用款配件：提竿绿区宽 12%，补竿更从容。',40,'part','hookB'],
 ['潮汐罐','通用款配件：余线 +2 米，断线阈值 +10%。',45,'part','spoolB'],
 ['锅巴片','通用款配件：耐热好，热衰减 −30%。',40,'part','padB']
];


// 编号 11 至 23 留给各地的独售礼包。
const equipmentIndex={};
function listGoods(id,kind,key,item,count){
 shopGoods[id]=[item.name,item.note,item.cost,kind,key,count,item.spec];
 equipmentIndex[key]=id;return id
}
const storeRods=['stream','mist','abyss','rod'].map((k,i)=>listGoods(30+i,'rod',k,rodModels[k]));
const storeBaits=[4,5,6].map(i=>listGoods(30+i,'bait',i,specials[i],5));
const storeKit=rodSlots.map((slot,j)=>[slotLabels[slot],[1,2,3].map(i=>listGoods(40+j*3+i,'kit',slot+i,models[slot][i]))]);
const classic=partSlots.map(({key,name},j)=>[name,['A','B','C'].map((suffix,i)=>{
 const k=key+suffix,p=parts[k];
 if(i===1){equipmentIndex[k]=7+j;return 7+j}
 return listGoods(60+j*3+i,'part',k,{name:p.name,cost:i?180:30,note:p.gain,spec:p.cost})
})]);
function bought(kind,k){
 return kind==='kit'?!!State.P.unlocks[k]:kind==='rod'?hasRod(k):kind==='part'&&ownsPart(k)
}
function shelves(){
 return [
 ['补给',[['本地',[localSku(),0,1,2]],['特饵',storeBaits]]],
 ['钓竿',[['手竿',storeRods],['渔轮',storeKit[0][1]],['线杯',storeKit[1][1]]]],
 ['配件',storeKit.slice(2)],
 ['散件',classic]
 ]
}
function goodsArt(i){
 const [,,price,type,k]=shopGoods[i];
 if(type==='rod')return rodIcon(k);
 if(type==='kit')return gearIcon(k.slice(0,-1),+k.at(-1));
 if(type==='bait')return baitIcon(k);
 if(type==='part')return spareArt(parts[k]);
 return wareArt(i)
}
function rackNav(selected){
 const tabs=shelves(),group=tabs.findIndex(([,rows])=>rows.some(([,ids])=>ids.includes(selected)));
 return '<nav class="rackNav">'+tabs.map(([name,rows],j)=>'<button data-act="rack" data-v="'+rows[0][1][0]+'" aria-pressed="'+(group===j)+'">'+name+'</button>').join('')+'</nav>'
}

function button(action,label,cls='btn',arg='',off=false,aria=''){
 return `<button class="${cls}" data-act="${action}" data-v="${arg}" ${aria?'aria-label="'+aria+'" title="'+aria+'"':''} ${off?'disabled':''}>${label}</button>`
}
function row(title,desc,actions='',pic=''){return `<div class="row">${pic?'<span class="menu-pic">'+pic+'</span>':''}<div><strong>${title}</strong>${desc?'<small>'+desc+'</small>':''}</div>${actions}</div>`}
function tile(act,ico,title){return button(act,icon(ico)+`<b>${title}</b>`,'tile','',false,title)}
const matIcon=m=>['麦粉','玉米粉','虾粉','秘制香料'].includes(m)?wareArt(3+['麦粉','玉米粉','虾粉','秘制香料'].indexOf(m)):icon({'麦粉':'flour','玉米粉':'corn','虾粉':'shrimp','秘制香料':'spice','韧线纤维':'line','润滑油':'oil','鱼骨':'bone','羽毛':'feather','软木':'cork'}[m]||'gear');
const matShort=m=>({'秘制香料':'香料','韧线纤维':'韧线'}[m]||m);
function material(m,n){return `<span class="item-pill" aria-label="${m} × ${n}">${matIcon(m)}${matShort(m)} <b>${n}</b></span>`}
function smallFish(id,tier,kg){
 const label=(bodyLabels[tier]||'')+species[id].name;
 return `<canvas width="180" height="110" data-fish="${id}" ${tier==null?'':'data-tier="'+tier+'"'} ${kg==null?'':'data-kg="'+kg+'"'} role="img" aria-label="${label}"></canvas>`
}
function sizeGuide(id){
 const f=species[id],tiers=sizeTiers(id);
 return `<div class="size-guide${State.P.records[id]?'':' unseen'}" style="--sizes:${tiers.length}">${tiers.map(({tier,low,high})=>
 `<button data-act="study" data-v="${id*bodyLabels.length+tier}" aria-label="全屏预览${bodyLabels[tier]}${f.name}">${smallFish(id,tier)}<b>${bodyLabels[tier]} ×${gradeFactors[tier]}</b><small>${low.toFixed(2)}–${high.toFixed(2)}</small><svg class="inspect" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="8" r="5.5"/><path d="M12 12l5 5M8 6v4m-2-2h4"/></svg></button>`).join('')}</div>`
}
function paintPreview(cv){
 const id=Number(cv.dataset.fish),tier=Number(cv.dataset.tier??1);
 // 有实际重量就用它；图鉴按档位预览没有重量，取该档重量区间的中点；都没有则用默认大小。
 let kg=cv.dataset.kg!=null?Number(cv.dataset.kg):null;
 if(kg==null&&cv.dataset.tier!=null){const r=sizeTierRange(id,tier);if(r)kg=(r[0]+r[1])/2}
 const f=kg==null?null:{id,kg},length=cv.width*(f?bodyLength(f)*.8:.91),shape=f?bodyShape(f):tier;
 drawFish(cv.getContext('2d'),id,cv.width/2,cv.height/2,fishIconLength(id,cv.width,cv.height,length),0,false,false,shape)
 if(cv.closest('.fieldUnknown')){
  const ink=cv.getContext('2d');
  ink.save();ink.globalCompositeOperation='source-in';ink.fillStyle='#020d13';
  ink.fillRect(0,0,cv.width,cv.height);ink.restore()
 }
}
const grade=r=>`<span class="grade" role="img" aria-label="${rarity[r]}">${icon('star').repeat(1+r)}</span>`;
function perkSymbol(i){return icon(['waves','fish','line','star','reel','clock','coin','weight'][i])}
function perkBody(i){
 const effect=['等候 −35%','松手 1 秒换钓','收线张力增幅 −25%',waters[State.E.region]?'稀有及以上 ×6':'金鲤 ×6','收线 +25%','提竿 +1.2 s','售价 +30%','大鱼 ↑'][i];
 return `<span class="menu-pic">${perkSymbol(i)}</span><span><strong>${traits[i][0]}</strong><small>${effect}</small></span>`
}
function mapWeather(){return icon(State.E.weather==='晴'?'sun':State.E.weather==='多云'?'cloud':State.E.season==='冬'?'snow':'rain')}
function shopSymbol(i){const g=shopGoods[i];return g[3]==='bait'?baitIcon(g[4]):g[3]==='part'?spareArt(parts[g[4]]):matIcon(g[4])}

// 每种页面返回 {title, html, coins?, back?}；未知页面返回 null，由路由层关闭菜单。
// 菜单参数含本轮强化候选。
// 航图与图鉴共用场景画面，缩略图采用固定光照，夜里也能分辨地标。
function paintCharts(panel,previous){
 const paint=canvas=>{
  const region=Number(canvas.dataset.chart);
  const view={region,season:State.E.season,seed:region===State.E.region?State.E.seed:4242,kind:0};
  drawLake.postcard(canvas,view)
 };
 const hero=panel.querySelector('.chartView canvas');
 if(hero)paint(hero);
 const grid=panel.querySelector('.chartList');
 if(!grid)return;
 function fill(){
  grid.querySelectorAll('canvas[data-chart]').forEach(canvas=>{
   const cached=previous.get(canvas.dataset.chart);
   if(cached)canvas.replaceWith(cached);
   else paint(canvas)
  });
  grid.dataset.painted='';previous.clear()
 }
 const toggle=grid.closest('details');
 if(!toggle||previous.size)fill();
 else toggle.addEventListener('toggle',fill,{once:true})
}
function chartIds(region){
 return waters[region]?.ids||[0,1,2,3,4,5,6,7]
}
const planeMark='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><path d="M2 4.5h2l3.4 5 4.1-.3L7 1h3l7.1 8 4 .5q3 2.5 0 5l-4 .5-7.1 8H7l4.5-8.2-4.1-.3-3.4 5H2L3.6 12Z"/></svg>';
const fareNumber=n=>n.toLocaleString('en-US');
function routeStrip(trip){
 const end=a=>'<div><b>'+a.site+'</b></div>';
 return '<div class="airRoute">'+end(trip.origin)+'<div class="skyLeg"><div>'+planeMark+'</div><small>'+
  (trip.transfer?'旧日湖中转':trip.to===-1?'返程':'单程')+'</small></div>'+end(trip.dest)+'</div>'
}
function boardingPass(trip){
 const {origin,dest,fare,coins,after,reserve,missing,short,transfer}=trip;
 const line=(name,value)=>'<div class="airLine"><span>'+name+'</span>'+cash(fareNumber(value))+'</div>';
 const amount=transfer?fareNumber(origin.fare)+' + '+fareNumber(dest.fare):'';
 const fareLabel=transfer?'机票 <small>'+amount+'</small>':'单程机票';
 const cost=line(fareLabel,fare);
 let note='',label='确认购票';
 if(short){
  note='还差 '+fareNumber(short)+' 金币，先在当地卖鱼。'+(reserve?'<br>另留 '+fareNumber(reserve)+' 金币买回程票。':'');
  label='金币不足'
 }else if(reserve){
  note='记得留 '+fareNumber(reserve)+' 金币买回程票。';
  if(missing){
   note+='<br>还差 '+fareNumber(missing)+'，赚够才能回家。';
   label='仍要出发'
  }
 }else label='确认返程';
 const alert=short||missing;
 return routeStrip(trip)+'<div class="perforation"></div>'+
  line('当前余额',coins)+cost+(short?'':'<div class="airBalance">'+line('抵达后剩余',after)+'</div>')+
  (note?'<div role="status" class="airNote'+(alert?' caution':'')+'">'+icon(alert?'warn':'rewind')+'<span>'+note+'</span></div>':'')+
  button('board',label+(short?'':cash(fareNumber(fare))),'wide', '',!!short)+
  button('itinerary','返回航图','airCancel')
}
function airHeader(trip){
 return '<div class="chartView airHero"><canvas width="640" height="248" data-chart="'+trip.to+'" aria-hidden="true"></canvas>'+
  '<div><strong>'+planeMark+' 环球垂钓航空</strong><small>'+(waters[trip.to]?.tale||'老朋友还在。黑鱼和金色鲤鱼都认得你。')+'</small></div></div>'
}

function waterPicker(current,book,warp=false){
 const zone=waters[current],act=book?'browse':warp?'warp':'zone';
 function cell(i){
  const v=waters[i],site=v?.site||'旧日湖',name=v?.type||'故乡',here=State.E.region===i;
  const trip=book||warp||here?null:Travel.quote(State.E.region,i,State.P.coins);
  const price=trip?'<b class="flightCost'+(trip.short?' low':'')+'">'+planeMark+fareNumber(trip.fare)+'</b>':'';
  const count=book?chartIds(i).filter(id=>State.P.records[id]).length:0;
  const tally=book?'<small>'+count+'/'+chartIds(i).length+'</small>':'';
  const home=!book&&i===-1;
  const location=here?'<i>'+icon('pin')+(book?'':'当前')+'</i>':'';
  const mark=book&&i===current?'<em>'+icon('check')+'</em>':'';
  const sub=tally;
  const label=(warp&&!here?'免费传送到':'')+site+'，'+name+(here?'，当前地图':'')+
    (trip?'，机票 '+trip.fare+' 币':'')+(book?'，已收集 '+count+' 种':'');
  return `<button class="inlet${home?' homePort':''}" data-act="${act}" data-v="${i}" aria-pressed="${i===current}" aria-label="${label}">
   <canvas width="${home?640:240}" height="${home?248:164}" data-chart="${i}" aria-hidden="true"></canvas>
   ${location}${mark}${price}<span>${site}${sub}</span></button>`
 }
 const group=(start,label,symbol)=>'<section class="chartCoast"><h3>'+icon(symbol)+label+'</h3>'+
   waters.slice(start,start+6).map((_,j)=>cell(start+j)).join('')+'</section>';
 const groups=group(0,'淡水','leaf')+group(6,'海洋','waves');
 const old=cell(-1);
 if(book){
  const hero='<div class="chartView"><canvas width="640" height="248" data-chart="'+current+'" aria-hidden="true"></canvas><div>'+
   '<strong>'+(zone?zone.site:'旧日湖')+'</strong><small>'+(zone?zone.type:'故乡')+'</small></div></div>';
  const prev=current===-1?waters.length-1:current-1,next=current>=waters.length-1?-1:current+1;
  return '<div class="fieldHead"><details><summary>'+hero+icon('down')+'</summary><div class="chartList">'+groups+
   '<section class="chartCoast"><h3>'+icon('rewind')+'故乡</h3>'+old+'</section></div></details>'+
   button('browse',icon('down'),'chartPrev',prev,false,'上个水域')+button('browse',icon('down'),'chartNext',next,false,'下个水域')+'</div>'
 }
 return '<div class="chartMap"><div class="chartList">'+old+groups+'</div>'+
  (State.E.perks.length?'<div class="chartReset">'+icon('spark')+' 换图重置强化</div>':'')+'</div>'
}

// 未收录时只露剪影和谜面。同一种鱼在不同水域共用谜面。
const fishRiddles={
 鲫鱼:'隔壁那位有两撇胡子，我没有。',
 鲤鱼:'胡子上还沾着泥，就惦记着跳龙门。',
 草鱼:'岸边那排芦苇，谁给剪了个平头？',
 青鱼:'湖底那堆碎螺壳，是谁的瓜子皮？',
 鳜鱼:'披着一身碎花，石头堆里藏着一张大嘴。',
 翘嘴鲌:'下巴抬得老高，专挑水面的小鱼下手。',
 白斑狗鱼:'撒了芝麻的绿木头，前头长着鸭子嘴。',
 江鳕:'下巴只留一根须，身上披着旧地图。',
 虹鳟:'谁用蘸了胭脂的手指，抹过它的腰？',
 黑鱼:'一团小墨点游过，后头跟着条大墨棒。',
 金色鲤鱼:'捞起来数数，满身都是压岁钱。',

 大口黑鲈:'打个哈欠，嘴角都能咧到眼睛后头。',
 小口黑鲈:'跟隔壁比谁嘴大输了，比古铜肤色赢了。',
 玻璃梭鲈:'水里两颗猫眼，借一点光就还你两点。',
 北美狗鱼:'水草里停着根带虎纹的长矛。',
 弓鳍鱼:'尾巴上那只眼睛，从来没眨过。',
 雀鳝:'尖嘴钳子后头，拖着一整套铠甲。',
 匙吻鲟:'汤还没端上来，勺子先游走了。',
 美洲红点鲑:'一身小红痣，颗颗都描了圈蓝边。',
 蓝鳃太阳鱼:'扁圆的小扇子，耳边别了块墨。',

 罗非鱼:'小家伙们受了惊，全往妈妈嘴里钻。',
 攀鲈:'邻塘来串门的，走的是陆路。',
 线鳢:'一条花蛇守着一群小鱼，谁近都挨咬。',
 胡子鲶:'脸上拖着几根长线，愣是没一根挂钩。',
 黄鳝:'泥洞里漏出一截会打结的姜黄色绳子。',
 印度鲃:'逆流送信的壮汉，穿了件铜鳞甲。',
 湄公河巨鲶:'船底蹭过一张大嘴，船夫以为搁了浅。',
 鲮鱼:'石头上的绿毯子，被谁一口口刮秃了？',

 尼罗尖吻鲈:'湖里少了一群鱼，它只打了一个嗝。',
 非洲慈鲷:'蓝衣裳，黑腰带，守着一小块地不肯让。',
 多鳍鱼:'背上立着一队小帆，数到一半船跑了。',
 非洲肺鱼:'把自己封进泥罐子，只留个透气孔。',
 象鼻鱼:'下巴伸出一根探路的手指。',
 巨型虎鱼:'嘴都合上了，那排匕首还露在外面。',
 电鲶:'长须一抖，身边的小鱼全打了个哆嗦。',
 尼罗罗非鱼:'尾扇上画着一道道规矩的斑马线。',

 红腹食人鲳:'系红围裙的小剪子，一来就是一群。',
 巨骨舌鱼:'河面传来一声喘息，半截船翻出了红鳞。',
 电鳗:'河里那根长线没插头，小鱼碰了却发麻。',
 孔雀鲈:'尾巴那枚花眼，比正脸还招摇。',
 红尾鸭嘴:'前头铺开一张扁铲，后头甩着一团火。',
 银龙鱼:'树枝上的虫子，怎么也得提防水里？',
 七彩神仙:'画师洗笔的水里，游出一只圆碟子。',
 黄金河虎:'急流里闪过一块金子，金子还长了獠牙。',

 墨累鳕:'沉木底下咚的一声，花石头张嘴了。',
 金鲈:'河水往下淌，一块小元宝偏往上赶。',
 银鲈:'一把散碎银子，游到拐弯也没散。',
 澳洲肺鱼:'四片小船桨，划上来只为吸一口气。',
 淡水锯鳐:'木匠丢的家伙，两边都有齿。',
 虹银汉鱼:'小小一群游过去，水里落了道彩虹。',
 澳洲龙鱼:'下巴两根短天线，鳞片上点着小珍珠。',

 小丑鱼:'穿着橘白条纹衫，住在会蜇人的花里。',
 鹦嘴鱼:'礁石咔嚓响，身后落下一把细沙。',
 苏眉:'脑门顶着个大包，嘴唇厚得能翻书。',
 老虎斑:'一身斑点混进礁石，等猎物自己游近。',
 狮子鱼:'两把花扇一打开，里头全是针。',
 褐斑扳机鱼:'往石缝里一钻，竖起背刺就上了锁。',
 红鳍笛鲷:'礁盘上掠过一队朱砂染过的小扇子。',
 鲸鲨:'背着满天星，张着城门只吃小不点。',

 黄鳍金枪鱼:'海里一枚快梭子，腰间别着两弯金镰。',
 蓝枪鱼:'一杆蓝缨长矛，连海面也能刺穿。',
 鬼头刀:'方脑门撞开浪，身上的绿转眼就成了金。',
 大魣:'礁边漂着根银棍，棍子里藏了两排钉。',
 夏威夷扳机鱼:'脸上蒙着黑面罩，嘴边却画了道蓝线。',
 蝠鲼:'两只翅膀慢慢扇，整条船都在它影子里。',
 黑鳍礁鲨:'礁外绕圈的三角帆，尖尖上蘸了墨。',

 大西洋蓝鳍金枪鱼:'一枚沉甸甸的蓝背鱼雷，横渡大洋也不停。',
 大西洋鳕:'下巴一根小胡须，背上三座小山丘。',
 大西洋大海鲢:'一跃甩开鱼线，鳞片亮得像一地银元。',
 女王神仙鱼:'穿蓝缎，镶金边，额头还戴了顶小皇冠。',
 红鲷:'礁石底下那群小家伙，连眼圈都红了。',
 拿骚石斑鱼:'穿条纹衫的独行客，成亲时能挤满整座礁。',
 红鼓鱼:'尾根一滴墨，肚里藏着个打击乐手。',
 大西洋旗鱼:'长矛先到，背上随后升起一整面帆。',

 真鲷:'喜宴上的老熟人，粉衣裳撒了几粒蓝星。',
 黑鲷:'一口好臼齿，专拆礁边的带壳罐头。',
 花鲈:'一身墨点，江口的咸淡水都认得它。',
 带鱼:'刀刃没开锋，刀身倒能打个结。',
 蓝点马鲛:'快梭子两侧，排着几行青花瓷的点。',
 牙鲆:'两只眼挤在左边，右脸贴着沙子睡。',
 大黄鱼:'一船金灿灿的家伙，离了水还在咕咕叫。',
 红鳍东方鲀:'脾气一上来，腰围能赶上身长。',
 秋刀鱼:'细长的银刀，下巴比刀尖多探出一点。',

 澳洲鲑:'一群斑背赶着小鱼，把海鸟也请来开席。',
 新西兰真鲷:'碎贝壳堆里，露出一张粉脸两颗门牙。',
 蓝鳕:'礁边的蓝胖子，老爱凑近看你在干嘛。',
 南方蓝鳍金枪鱼:'南边来的快船，深蓝船身配一副月牙尾。',
 南非沙丁鱼:'一条只有一掌长，凑在一起能铺成一条河。',
 巴塔哥尼亚齿鱼:'深海的灰衣客，笑起来满嘴都是小尖锥。',
 大白鲨:'灰背白肚皮，掉了颗三角牙，后头还有一排。',

 北极鳕:'浮冰底下的小银梭，成群给冰盖缝了层里子。',
 毛鳞鱼:'浪把小银条推上沙滩，肚里装着一袋小珠子。',
 格陵兰比目鱼:'深海里一张歪脸，一只眼还挂在头顶。',
 北极红点鲑:'冷水里游过一团炭火，肚皮比火星还红。',
 南极冰鱼:'连血都舍不得放一点红颜料。',
 南极犬牙鱼:'冰盖下的深渊里，谁借走了狼的尖牙？',
 格陵兰鲨:'它游得太慢，追上它的是几百年的光阴。'
};
function bookTime(f,region){
 if(waters[region])return f.period+' · '+(f.seasonLabel.startsWith('雨季')?'雨天或冬季':f.seasonLabel);
 const months=f.seasons.length===4?'四季都来':f.seasons+'出没';
 return months+'，'+(f.rarity?'夜深了更敢靠岸。':'趁天亮时试试。')
}
function bookContent(region){
 const ids=chartIds(region),pool=fishPool(),seen=species.filter((sp,i)=>State.P.records[i]).length;
 const count=ids.filter(id=>State.P.records[id]).length;
 const stats='<div class="fieldStats"><span>'+icon('book')+seen+' / '+species.length+'</span><span>'+icon('basket')+State.P.total+'</span><span>'+icon('fish')+count+' / '+ids.length+'</span></div>';
 const rows=ids.map(i=>{
  const f=species[i],record=State.P.records[i];
  if(!record){
   const clue=fishRiddles[f.name]||'只留下了一道影子。';
   return `<div class="fieldUnknown" role="img" aria-label="未收录，${clue}"><canvas width="180" height="110" data-fish="${i}" aria-hidden="true"></canvas><span aria-hidden="true">${clue}</span></div>`;
  }
  const time=bookTime(f,region);
  const title='<span><strong>'+f.name+'</strong>'+grade(f.rarity)+'</span>';
  const medal=record?'<small>'+icon('trophy')+record.toFixed(2)+' kg</small>':'';
  const where=pool.includes(i)?'<i aria-label="当前水域可见">'+icon('pin')+'</i>':'';
  const stats='<div class="fieldLine"><span>'+baitIcon(f.bait)+baitNames[f.bait]+'</span><span>'+icon('hook')+f.chance+'%</span><span>'+cash(FishTrade.rate(i,region))+(f.reward?'/条':'/kg')+'</span></div>';
  return '<details class="species-row"><summary>'+smallFish(i)+title+where+medal+icon('down')+'</summary>'+
    '<section><div class="fieldSeason">'+icon('clock')+time+'</div>'+
    (f.note?'<p>'+f.note+'</p>':'')+stats+sizeGuide(i)+'</section></details>'
 }).join('');
 return '<div class="fieldBook">'+waterPicker(region,true)+stats+rows+'</div>'
}

function pageView(kind,arg,state){
 let title='',html='',coins=true,back='';
 const region=Number.isInteger(arg)?arg:State.E.region;
 switch(kind){
 case 'ticket':title='机票';coins=false;html=boardingPass(arg);break;
 case 'flight':title='飞往'+arg.dest.site;coins=false;html=routeStrip(arg);break;
 case 'map':
 title='航图';html=waterPicker(State.E.region,false);break;
  case 'bag':
 title='背包';
 html='<div id="trays"></div>';break;
 case 'shop':
 title=localShop().name;html=marketView(state.selected);break;
 case 'bait':{
  title='换饵';back=arg?.quick?'':'bag';
  const options=baitNames.flatMap((name,i)=>{
   const on=State.P.bait===i;
   if(i&&!on&&!State.P.stock[i])return [];
   return [button('equip',baitIcon(i)+'<b>'+name+'</b>','baitChoice',i,on,(on?'已挂':'换成')+name)]
  });
  const arrow=dir=>'<button type="button" class="baitArrow" aria-label="向'+dir+'浏览鱼饵">'+icon('back')+'</button>';
  html='<div class="baitRail">'+arrow('左')+'<div class="baitChoices">'+options.join('')+'</div>'+arrow('右')+'</div>';
  break
 }
 case 'book':
 title='图鉴';coins=false;html=bookContent(region);break;
 case 'traits':
 title='强化';coins=false;
 html=State.E.perks.map(i=>'<div class="choice perk">'+perkBody(i)+'</div>').join('')+
 '<p class="quiet">每钓获 3 条可选一次，换点重置</p>';break;
 case 'offer':
 title='选择强化';coins=false;
 html=state.offers.map(i=>button('pick',perkBody(i)+icon('plus'),'choice perk',i,false,i===3&&waters[State.E.region]?'黄金水色，稀有及以上鱼种权重乘六':traits[i].join('，'))).join('');break;
 case 'basket':
 title='鱼篮';html='<div id="trays"></div>';break;
 case 'notice':title='水域通知';coins=false;html='<p class="news">'+arg+'</p>'+button('close',icon('check')+'知道了','wide');break;
 case 'console':
 title='控制台';back='settings';coins=false;html=consoleView();break;
 case 'settings':
 title='设置';coins=false;
 html=toggleSetting('stamina','控竿轨道','leftRight',State.P.showStamina!==false,'显示顶部控竿轨道')+
 toggleSetting('sound','声音',audio.on?'sound':'mute',audio.on,'声音')+
 button('help',icon('book')+'玩法手册'+icon('arrow'),'option','',false,'查看玩法说明')+
 button('console',icon('terminal')+'控制台'+icon('arrow'),'option','',current()!=='ready',current()==='ready'?'控制台':'收竿后使用控制台')+
 button('close','继续钓鱼','wide');break;
 case 'help':
 title='玩法手册';back='settings';coins=false;
 html=gameGuide();break;
 default:return null
 }
 return {title,html,coins,back}
}
function toggleSetting(action,name,symbol,on,label){
 return `<button class="option" role="switch" aria-checked="${on}" aria-label="${label}" data-act="${action}">${icon(symbol)}${name}<span class="lever"><i></i></span></button>`
}
function gameGuide(){
 const rows=[
 ['tap','抛竿与收竿','轻点水面。等鱼时再点一次即可收回。','空格'],
 ['bamboo','姜太公之杆','愿者上钩'],
 ['bobber','手竿看漂','轻响是试探。听见咕咚声或看见水花就点水面，抢提或错过都要重新抛竿。'],
 ['hook','提竿','指针进入绿区时轻点，越靠中心越稳。手竿遇到 5 公斤以上的鱼要命中两次，错过三次鱼会跑。','空格'],
 ['leftRight','控竿','跟着竿尖的箭头左右拖，亮绿时稳住。顶部轨道可在设置里关闭。','← →'],
 ['reel','收放线','沿线轮顺时针收线，逆时针放线。鱼蓄力时先停，猛冲时放线。鱼不再挣扎后持续收线。','D / A'],
 ['gear','装配','点背包里的手竿换配件。断线或断钩只损失对应配件。点摩擦片调卸力。'],
 ['pin','出行','跨区需买单程票，返程同价。外区之间经旧日湖中转。记得留足回程票钱。'],
 ['rod','守竿','10 公斤以上的大鱼可能趁你松手把竿拖走。散件会退回背包，丢失的竿可到商店补买。'],
 ['fish','鱼获','小型鱼放生后，大型及以上的机会逐次增加，最多提高 30%。手持满一分钟会逃跑。每入篮三条鱼可选强化。']
 ];
 return '<div class="logbook">'+rows.map(([s,title,tip,key])=>'<details><summary>'+icon(s)+title+(key?'<kbd>'+key+'</kbd>':'')+icon('down')+'</summary><p>'+tip+'</p></details>').join('')+
 '<details><summary>'+icon('sound')+'声音署名'+icon('down')+'</summary><p>配乐 Meditation Impromptu 01/02 · Kevin MacLeod（CC BY 3.0）<br>湖畔水声 Slap Alert（CC0）</p></details></div>'+
 (State.saveOK?'':'<div class="shade">无法存档</div>')+button('close','继续钓鱼','wide')
}

// 货架实物。与背包相同的几种配色，单独画出线杯、垫片和原料。
// 背包、装配栏和店铺使用同一幅散件图，按实际型号匹配涂装。
function spareArt(p){
 const l=p.look;
 const model=p===parts[p.slot+'A']?1:p===parts[p.slot+'B']?2:p===parts[p.slot+'C']?3:0;
 let svg=wareArt({float:7,hook:8,spool:9,pad:10}[p.slot]);
 if(p.slot==='float')return svg.replace('#ffc454',['#90572f','#62c5dc','#ffc454','#b7f56a'][model]).replaceAll('#fc6a32',l.c1).replaceAll('#f8753f',l.c1).replaceAll('#fff5c9',l.c2).replace('stroke-width="5"','stroke-width="'+(l.tailW*2.4)+'"');
 if(p.slot==='hook')return svg.replace('#f49045',['#ab8052','#64baba','#f49045','#d0523f'][model]).replace('stroke-width="8"','stroke-width="'+(l.wire*4.7)+'"');
 if(p.slot==='spool')return svg.replaceAll('#ffdf8c',l.line).replaceAll('#db9d49',l.coil).replace('#8bb5a5',['#7e999c','#8bc2c1','#c4a775','#587395'][model]);
 return svg.replace('#546777',l.color).replace('20 2',['10 4','5 3','20 2','3 1'][model])
}
function wareArt(i){
 const pic=(body,deg=0)=>'<svg class="ware" viewBox="0 0 80 80" aria-hidden="true"><g transform="rotate('+deg+' 40 40)">'+body+'</g></svg>';
 if(i<=2)return shopSymbol(i);
 if(i<=5){
  const [light,main,dim]=[['#fff0bb','#dcc492','#93603e'],['#fff599','#efb337','#b95527'],['#ffc296','#e17a63','#a03e34']][i-3];
  return pic(`<path fill="${dim}" d="M20 7h38l-6 19 16 30-6 15-35 4-16-11 6-23 11-15Z"/>
  <path fill="${main}" d="M22 9h34l-9 16 12 23 3 15-34 6-13-6 13-36Z"/>
  <path fill="${light}" d="M24 9h9l4 14h-7zm5 18h7L22 60l-4-4zM43 9h10l-9 13Z"/>
  <path fill="#733f2a" d="M25 21h29v6H25Z"/><path fill="#ffc067" d="M26 22h28v2H26Z"/>
  <path fill="#17363d" d="m40 32 15 16-15 15-15-15Z"/>
  <path fill="${light}" d="M40 37q10 9 0 16-9-7 0-16M31 47l10 11-10-5zm18 0-10 11 10-5Z"/>`,i===4?7:-6)
 }
 if(i===6)return pic('<path fill="#d38442" d="M30 4h21v18H30Z"/><path fill="#fbda89" d="M31 4h17v6H31Z"/><path fill="#143438" stroke="#91cbb9" stroke-width="2" d="M24 15h32v8h-4v6l13 13v24l-9 7H23l-8-7V42l12-13v-6h-3Z"/><path fill="#b34a36" d="M18 47h44v16l-8 7H26l-8-7Z"/><path fill="#ee8243" d="m18 47 22-8 22 8-22 7Z"/><path fill="#fff6c4" d="m32 24-8 18v20l5 4V45l8-15Z"/><path fill="#ffda81" d="m44 43 4 8 10 3-10 3-4 8-4-8-9-3 9-3Z"/>',12)
 if(i===7)return pic('<path stroke="#efe4bc" stroke-width="3" d="M40 6v68"/><path stroke="#f8753f" stroke-width="5" stroke-dasharray="6 5" d="M40 3v27"/><path fill="#113847" stroke="#122d35" stroke-width="3" d="M39 24Q13 43 40 60Q67 43 41 24Z"/><path fill="#fc6a32" d="M30 38q10-24 20 0Z"/><path fill="#fff5c9" d="M30 39h20q-1 13-10 17-10-8-10-17"/><path stroke="#ffc454" stroke-width="3" d="M31 46h18"/>',29)
 if(i===8)return pic('<path d="M54 22v27C54 77 17 76 17 49V34" stroke="#718484" stroke-width="8" fill="none"/><path d="M52 22v27C52 70 19 73 19 48V33" fill="none" stroke="#ecf1d4" stroke-width="3"/><circle cx="54" cy="16" r="8" stroke="#efe5c2" stroke-width="4.5" fill="none"/><path fill="#b4d4d0" d="m13 44 4-22 12 20-9-5Z"/><path stroke="#f49045" stroke-width="10" d="M54 23v12"/><path stroke="#ffd870" stroke-width="10" d="M54 25v3"/>',20)
 if(i===9)return pic('<path fill="#162e3c" stroke="#76a99c" stroke-width="2" d="M12 19h56v9h-6v24h6v9H12v-9h6V28h-6Z"/><ellipse cx="40" cy="60" rx="28" ry="7" fill="#497474"/><path fill="#db9d49" d="M16 27h48v28Q40 63 16 55Z"/><path fill="none" stroke="#ffdf8c" stroke-width="3" d="M16 32q24 9 48 0M16 38q24 9 48 0M16 44q24 9 48 0M16 50q24 9 48 0"/><ellipse cx="40" cy="19" rx="28" ry="10" fill="#8bb5a5" stroke="#d8d893" stroke-width="2"/><ellipse cx="40" cy="19" rx="16" ry="6" fill="#133340"/>',-24)
 return pic('<circle cx="40" cy="43" r="21" fill="none" stroke="#0c1923" stroke-width="18"/><circle cx="40" cy="39" r="22" fill="none" stroke="#95adad" stroke-width="16"/><circle cx="40" cy="39" r="21" fill="none" stroke="#546777" stroke-width="11" stroke-dasharray="20 2"/><circle cx="40" cy="39" r="14" fill="none" stroke="#f7b85f" stroke-width="3"/>')
}
const shopNotes=['等候 −10% · 偏好 +15%','等候 −15% · 偏好 +18%','等候 −40% · 偏好 +25%',null,null,null,null,'提竿 +0.18 秒','绿区 +12%','余线 +2 米 · 强度 +10%','热衰减 −30%'];
const tradeOff={2:'被查没收钓具和活饵，罚 55 币',7:'咬钩率 −1%',8:'咬钩率 −2%',9:'收线速度 −4%',10:'出线 −8% · 最高偏紧'};
function marketTrade(shop,id){
 if(id===localSku()){
  const {name,price,items}=shop.special,short=State.P.coins<price;
  const rewards=items.map(([key,n])=>typeof key==='number'?
   '<span>'+baitIcon(key)+baitNames[key]+' × '+n+'</span>':
   '<span>'+matIcon(key)+matShort(key)+' × '+n+'</span>').join('');
  return '<div><small class="signature">'+icon('spark')+' 本店独售</small><strong>'+name+'</strong><p class="packList">'+rewards+'</p></div>'+
    button('buy',short?'金币不足':'购买 '+cash(price),'btn',id,short,'购买'+name+'，'+price+' 币，含'+packLabel(items))
 }
 const [title,note,cost,type,key]=shopGoods[id],own=bought(type,key),short=State.P.coins<cost;
 if(id>=30){
  const spec=shopGoods[id][6],qty=type==='bait'?' × 5 · 持有 '+State.P.stock[key]:'';
  return '<div><strong>'+title+qty+'</strong><small>'+spec+'</small><p>'+note+'</p></div>'+button('buy',own?icon('check')+'已拥有':short?'金币不足':'购买 '+cash(cost),'btn',id,own||short,own?'已拥有':'购买'+title+'，'+cost+' 币')
 }
 const held=type==='part'?'手竿专用':'持有 '+(type==='bait'?State.P.stock[key]:State.P.bag[key]);
 return `<div><strong>${title}</strong><small>${held}</small><p>${shopNotes[id]}</p>${tradeOff[id]?'<small class="warning">'+tradeOff[id]+'</small>':''}</div>`+
  button('buy',own?icon('check')+'已拥有':short?'金币不足':'购买 '+cash(cost),'btn',id,own||short,own?'已拥有':'购买'+title+'，'+cost+' 币。'+note)
}
function marketView(selected){
 const shop=localShop(),sku=localSku();
 const shelf=(label,ids)=>'<section class="rack cols'+ids.length+'"><h3>'+label+'</h3><div>'+ids.map(i=>{
  const pack=i===sku;
  const [name,,price,kind,k,amount]=pack?[shop.special.name,'',shop.special.price]:shopGoods[i];
  const owned=bought(kind,k);
  return `<button class="stock" data-act="inspect" data-v="${i}" aria-pressed="${selected===i}" aria-label="${name}，${owned?'已拥有':price+' 币'}"><i>${pack?packIcon(shop):goodsArt(i)}</i>${i>=30&&i<60?'<b>'+name+'</b>':''}${pack?'<sup class="portStar">'+icon('spark')+'</sup>':amount?'<sup>×'+amount+'</sup>':''}<small>${owned?icon('check'):cash(price)}</small></button>`
 }).join('')+'</div></section>';
 const rows=shelves().find(([,rows])=>rows.some(([,ids])=>ids.includes(selected)))[1];
 const intake=State.P.basket.some(f=>!f.trial)?'<button class="intake" data-act="basket" aria-label="查看本店收鱼报价">'+icon('basket')+'收鱼</button>':'';
 return '<div class="counterHead">'+shopSign(shop)+intake+'</div>'+rackNav(selected)+'<div class="market">'+rows.map(([name,ids])=>shelf(name,ids)).join('')+'</div>'+
  '<div class="trade">'+marketTrade(shop,selected)+'</div>'
}

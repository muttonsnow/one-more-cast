// 纯文字控制台：用下拉选项和填空改属性，不写 JSON，避免类型写错。
// 鱼币、时段、季节、目标鱼、传送是点了立即生效；其余属性统一点「保存修改」一次性校验后写入。
function hudBalance(n){
 if(n>=1e8)return +(n/1e8).toFixed(2)+'亿';
 if(n>=1e6)return +(n/1e4).toFixed(1)+'万';
 return n
}
let consoleNote='';
function consoleView(){
 const P=State.P, blank=State.blank();
 const sel=(opts,cur)=>opts.map(([v,label])=>'<option value="'+v+'"'+(String(v)===String(cur)?' selected':'')+'>'+label+'</option>').join('');
 const seasonSel=sel(['春','夏','秋','冬'].map(k=>[k,k]),State.E.season);
 const {settings}=Weather,weatherOpts=sel(Weather.options,settings.mode);
 const directionOpts=sel([['auto','自然'],['left','向左'],['right','向右'],['head','逆风'],['tail','顺风']],settings.direction);
 const rodOpts=sel([['bamboo',rods.bamboo.name],...Object.keys(P.rigs).map(k=>[k,rodModels[k].name])],equippedKey());
 const dragOpts=sel(dragLevels.map((d,i)=>[i,i+' '+d.name+' '+d.cap+'%']),P.drag);
 const baitOpts=sel(baitNames.map((n,i)=>[i,i+' '+n]),P.bait);
 const zones=[-1,...waters.map((_,i)=>i)];
 const warpOpts=sel(zones.map(i=>[i,(i<0?'旧日湖':waters[i].site)+'（'+i+'）']),State.E.region);
 const fishList=species.map((f,i)=>'<option value="'+f.name+'">'+i+' '+f.name+'</option>').join('');
 const gearRow=partSlots.map(s=>{
  const opts=sel([['','不装（基础件）'],...Object.keys(parts).filter(id=>parts[id].slot===s.key&&parts[id].tier>0).map(id=>[id,parts[id].name])],(P.gear||{})[s.key]||'');
  return '<label class="fld"><span>'+s.name+'</span><select data-gear="'+s.key+'">'+opts+'</select></label>'
 }).join('');
 const partRows=partSlots.map(s=>{
  const items=Object.keys(parts).filter(id=>parts[id].slot===s.key&&parts[id].tier>0).map(id=>
   '<label class="chk"><input type="checkbox" data-part="'+id+'"'+((P.parts||[]).includes(id)?' checked':'')+'><span>'+parts[id].name+'</span></label>').join('');
  return '<label class="fld"><span>'+s.name+'</span>'+items+'</label>'
 }).join('');
 const stockRows=baitNames.map((_,i)=>'<label class="fld"><span>'+baitNames[i]+'</span><input type="number" inputmode="numeric" min="0" max="9999" step="1" data-stock="'+i+'" value="'+(P.stock[i]??0)+'"></label>').join('');
 const basket=P.basket.length?P.basket.slice(0,6).map(f=>species[f.id]?.name+' '+f.kg.toFixed(2)+'kg').join('、')+(P.basket.length>6?'…':''):'（空）';
 const records=Object.keys(P.records||{}).length;
 return '<div class="rawDesk" id="rawDesk">'+
  '<div class="ver" id="appVersion">'+versionText()+'</div>'+
  '<div class="msg" id="consoleMsg" role="status"></div>'+
  '<div class="ln"><span class="k">鱼币</span><input id="coinAmount" type="number" inputmode="numeric" min="0" max="999999999" step="1" aria-label="鱼币"><button class="rawBtn" id="coinSet" type="button">设置</button><span class="note">0–999999999 的整数</span></div>'+
  '<div class="ln"><span class="k">时段</span><input id="hourInput" type="text" inputmode="decimal" placeholder="跟随真实时间" aria-label="时段"><button class="rawBtn" id="hourSet" type="button">设置</button><span class="note">0–24 可小数，留空跟随真实时间（现在 '+DayNight.clock()+' '+DayNight.phase()+'）</span></div>'+
  '<div class="ln"><span class="k">季节</span><select id="seasonSel" aria-label="季节">'+seasonSel+'</select><span class="note">立即影响鱼口、天气与湖景</span></div>'+
  '<div class="ln"><span class="k">天气</span><select id="weatherSel" aria-label="天气">'+weatherOpts+'</select><span class="k">风向</span><select id="directionSel" aria-label="风向">'+directionOpts+'</select><label class="chk"><input type="checkbox" id="flashChk"'+(settings.flash?' checked':'')+'><span>远闪</span></label><span class="note">即时生效，换图保留，刷新重置</span></div>'+
  '<div class="ln"><span class="k">目标鱼</span><input id="targetInput" list="fishList" autocomplete="off" placeholder="留空 = 随机" aria-label="目标鱼"><datalist id="fishList">'+fishList+'</datalist><button class="rawBtn" id="targetSet" type="button">设置</button><span class="note">填鱼名或编号；指定后下一口必出</span></div>'+
  '<div class="ln"><span class="k">传送</span><select id="warpSel" aria-label="传送目的地">'+warpOpts+'</select><button class="rawBtn" id="warpGo" type="button">传送</button><span class="note">免费；关闭面板并重开该水域</span></div>'+
  '<div class="ln"><span class="k">钓竿</span><select id="rodSel" aria-label="钓竿">'+rodOpts+'</select><span class="k">卸力</span><select id="dragSel" aria-label="卸力">'+dragOpts+'</select><span class="k">鱼饵</span><select id="baitSel" aria-label="鱼饵">'+baitOpts+'</select><span class="note">鱼饵 0 麦香饵常备不耗库存</span></div>'+
  '<div class="ln"><span class="k">QTE 转速</span><label class="fld"><input id="qteSpeedInput" type="number" inputmode="decimal" min="0.1" max="5" step="0.05" aria-label="QTE 转速" value="'+(P.qteSpeed??1)+'"><span>倍率</span></label><span class="note">1 = 原速；0.1–5，越大提竿圆环指针转得越快，保存后下一次咬钩生效</span></div>'+
  '<div class="ln"><span class="k">开关</span><label class="chk"><input type="checkbox" id="energyChk"'+(P.showEnergy!==false?' checked':'')+'><span>显示体力</span></label><label class="chk"><input type="checkbox" id="staminaChk"'+(P.showStamina!==false?' checked':'')+'><span>顶部仪表</span></label><label class="chk"><input type="checkbox" id="soundChk"'+(!P.muted?' checked':'')+'><span>声音</span></label><label class="fld"><span>总鱼获</span><input id="totalNum" type="number" inputmode="numeric" min="0" max="999999999" step="1" value="'+(P.total||0)+'"></label></div>'+
  '<div class="ln"><span class="k">鱼饵库存</span>'+stockRows+'</div>'+
  '<div class="ln"><span class="k">经典散件</span>'+gearRow+'</div>'+
  '<div class="ln"><span class="k">备用配件</span>'+partRows+'<span class="note">勾选 = 拥有；已装到竿上的不占备用</span></div>'+
  '<div class="ln"><span class="k">渔网</span><span class="note">'+P.basket.length+' / '+NET_CAPACITY+' 条：'+basket+'</span><button class="rawBtn" id="basketClear" type="button">清空渔网</button></div>'+
  '<div class="ln"><span class="k">图鉴</span><span class="note">已记录 '+records+' 种</span><button class="rawBtn" id="recordsUnlock" type="button">解锁全部图鉴</button><button class="rawBtn" id="recordsClear" type="button">清空记录</button></div>'+
  '<div class="ln"><button class="rawBtn" id="saveAll" type="button">保存修改</button><button class="rawBtn" id="stateReset" type="button">还原默认存档</button><span class="note">逐项校验，类型不对会提示且不写入</span></div>'+
 '</div>'
}
function bindConsole(){
 const byId=id=>document.getElementById(id);
 const say=(text,ok)=>{const m=byId('consoleMsg');if(m){m.textContent=text;m.className='msg'+(ok?' ok':'')}};
 byId('coinAmount').value=State.P.coins;
 byId('targetInput').value=State.targetFish!=null&&species[State.targetFish]?species[State.targetFish].name:'';
 if(consoleNote){say(consoleNote,true);consoleNote=''}
 const intOf=(el,label,min,max)=>{
  const raw=String(el.value).trim();
  if(!/^\d+$/.test(raw))throw Error(label+'需为整数');
  const n=Number(raw);
  if(!Number.isSafeInteger(n)||n<min||n>max)throw Error(label+'需在 '+min+'–'+max+' 之间');
  return n
 };
 // 鱼币：直接设为绝对值
 byId('coinSet').onclick=()=>{
  try{
   const n=intOf(byId('coinAmount'),'鱼币',0,999999999);
   State.P.coins=n;State.save();sync();byId('coinAmount').value=n;say('鱼币 → '+n,true)
  }catch(e){say(e.message)}
 };
 // 时段：写昼夜覆盖值，留空恢复真实时间
 byId('hourSet').onclick=()=>{
  const raw=byId('hourInput').value.trim();
  if(!raw){DayNight.setHour(null);sync();return say('时段 → 跟随真实时间',true)}
  const n=Number(raw);
  if(!Number.isFinite(n)||n<0||n>=24)return say('时段需为 0 到 24 之间的数');
  DayNight.setHour(n);sync();say('时段 → '+n+' 点（'+DayNight.phase()+'）',true)
 };
 // 季节：改环境，天气与湖景随后刷新
 byId('seasonSel').onchange=e=>{
  State.E.season=e.target.value;weather(0);sync();say('季节 → '+State.E.season,true)
 };
 function setWeather(){
  const w=Weather.settings;
  w.mode=byId('weatherSel').value;w.direction=byId('directionSel').value;
  w.flash=byId('flashChk').checked;
  weather(0);sync();say((w.mode==='auto'?'自动 · ':'')+State.E.weather+' · '+byId('directionSel').selectedOptions[0].textContent,true)
 }
 byId('weatherSel').onchange=byId('directionSel').onchange=byId('flashChk').onchange=setWeather;
 // 目标鱼：鱼名或编号；空 = 随机
 byId('targetSet').onclick=()=>{
  const raw=byId('targetInput').value.trim();
  if(!raw){State.targetFish=null;sync();return say('目标鱼 → 随机',true)}
  let id=species.findIndex(f=>f.name===raw);
  if(id<0&&/^\d+$/.test(raw)&&species[Number(raw)])id=Number(raw);
  if(id<0)return say('找不到鱼种：'+raw+'（可填名称或编号）');
  if(State.S.lesson){
   delete State.S.lesson;
   if(State.P.lakeLesson==='new'){State.P.lakeLesson='skip';State.save()}
  }
  State.targetFish=id;sync();say('目标鱼 → '+species[id].name+'（'+id+'）',true)
 };
 // 传送：走游戏内同一条换图路径
 byId('warpGo').onclick=()=>{
  const to=Number(byId('warpSel').value);
  if(to===State.E.region)return say('已经在 '+State.E.site);
  if(to!==-1&&!Travel.airport(to))return say('没有这个水域：'+to);
  moveToRegion(to)
 };
 // 其余属性：先把表单值收进一份新存档，全部合法才替换并保存
 byId('saveAll').onclick=()=>{
  try{
   const next=JSON.parse(JSON.stringify(State.P));
   next.coins=intOf(byId('coinAmount'),'鱼币',0,999999999);
   next.total=intOf(byId('totalNum'),'总鱼获',0,999999999);
   const key=byId('rodSel').value;
   if(key!=='bamboo'&&!hasRod(key))throw Error('钓竿选项无效');
   next.drag=intOf(byId('dragSel'),'卸力',0,dragLevels.length-1);
   next.bait=intOf(byId('baitSel'),'鱼饵',0,baitNames.length-1);
   const qteRaw=String(byId('qteSpeedInput').value).trim();
   if(!/^\d+(\.\d+)?$/.test(qteRaw))throw Error('QTE 转速需为数字');
   next.qteSpeed=Number(qteRaw);
   if(!Number.isFinite(next.qteSpeed)||next.qteSpeed<.1||next.qteSpeed>5)throw Error('QTE 转速需在 0.1–5 之间');
   next.showEnergy=byId('energyChk').checked;
   next.showStamina=byId('staminaChk').checked;
   next.muted=!byId('soundChk').checked;
   byId('rawDesk').querySelectorAll('[data-stock]').forEach(el=>{
    const i=Number(el.dataset.stock);next.stock[i]=intOf(el,baitNames[i]+'数量',0,9999)
   });

   const worn={float:'',hook:'',spool:'',pad:''};
   byId('rawDesk').querySelectorAll('[data-gear]').forEach(el=>{
    const key=el.dataset.gear,id=el.value;
    if(id&&!(parts[id]&&parts[id].slot===key&&parts[id].tier>0))throw Error('装备选项无效：'+id);
    worn[key]=id
   });
   next.gear=worn;
   const spare=[];
   byId('rawDesk').querySelectorAll('[data-part]').forEach(el=>{
    const id=el.dataset.part;
    if(!el.checked||!parts[id])return;
    if(!Object.values(worn).includes(id))spare.push(id)
   });
   next.parts=spare.filter(id=>!Object.values(next.rigs).some(r=>Object.values(r.gear).includes(id)));
   State.P=next;if(key==='bamboo')State.P.rod='bamboo';else takeHandRod(key);State.save();sync();consoleNote='已保存修改';openPage('console')
  }catch(e){say(e.message)}
 };
 byId('basketClear').onclick=()=>{
  State.P.basket=[];State.save();sync();consoleNote='渔网已清空';openPage('console')
 };
 byId('recordsUnlock').onclick=()=>{
  const P=State.P;P.records=P.records||{};P.lightestKg=P.lightestKg||{};P.bestCm=P.bestCm||{};
  species.forEach((sp,i)=>{
   P.records[i]=Math.max(P.records[i]||0,sp.max);
   P.lightestKg[i]=Math.min(P.lightestKg[i]??sp.min,sp.min);
   P.bestCm[i]=Math.max(P.bestCm[i]||0,fishCm({id:i,kg:sp.max}));
  });
  State.save();sync();consoleNote='已解锁全部 '+species.length+' 种图鉴';openPage('console')
 };
 byId('recordsClear').onclick=()=>{
  State.P.records={};State.P.lightestKg={};State.P.bestCm={};State.save();sync();consoleNote='图鉴记录已清空';openPage('console')
 };
 byId('stateReset').onclick=()=>{
  State.P=State.blank();State.save();sync();consoleNote='已还原默认存档';openPage('console')
 }
}

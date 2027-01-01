// 旧日湖第一竿。步骤跟随实际钓鱼阶段，暂停、重抛与收线都不用额外计时器。
const LakeLesson=(()=>{
 function start(){
  if(State.E.region!==-1||current()!=='ready'||State.P.inHand)return;
  if(!State.S.lesson)State.S.lesson={practice:State.P.lakeLesson==='done',gear:fittedGear(handGear({}),'rod',{})};
  $('toast').hidden=true;sync()
 }
 function skip(){
  const s=State.S;
  if(!s.lesson||current()==='landed'||page)return;
  if(State.P.lakeLesson==='new')State.P.lakeLesson='skip';
  s.lesson.exit=true;Rules.releaseLine();toast('已切换自由钓鱼')
 }
 const retry={
  waiting:'提早了，点水面重新抛竿',approach:'鱼还在试探，点水面再抛一次',
  submerged:'错过了咬钩，点水面再抛一次',bite:'没刺中，点水面再试一次'
 };
 const steps=['抛竿','看漂','刺鱼','控竿','收线'];
 const hints={
  cast:[0,'tap','轻点水面，抛出第一竿'],
  practice:[0,'tap','轻点水面，用练习竿抛竿'],
  wait:[1,'bobber','盯住浮漂，等它完全沉下去'],
  probe:[1,'bobber','浮漂轻晃，先别提竿'],
  strike:[1,'tap','浮漂沉了！点水面提竿'],
  bite:[2,'hook','金针转进绿区时，点一下屏幕'],
  miss:[2,'hook','等金针转进绿区，再点一次'],
  hook:[2,'check','刺中了！'],
  left:[3,'arrow','向左滑，把金色菱形移进绿区'],
  right:[3,'arrow','向右滑，把金色菱形移进绿区'],
  steady:[3,'check','稳住，鱼正在消耗体力'],
  rush:[3,'reel','鱼在猛冲，逆时针转轮放线','feed'],
  warn:[3,'reel','鱼要冲了，先停下收线'],
  tight:[3,'reel','线太紧，逆时针转轮放一点','feed'],
  slack:[3,'reel','线太松，顺时针转轮收线','haul'],
  wind:[3,'reel','保持在绿区，顺时针收线更快','haul'],
  haul:[4,'reel','鱼累了，顺时针转轮收到船边','haul'],
  lift:[4,'check','提鱼上岸！']
 };
 function cue(s){
  switch(s.phase){
   case 'ready':return s.lesson.practice?'practice':'cast';
   case 'casting':case 'waiting':return 'wait';
   case 'approach':return 'probe';
   case 'submerged':return 'strike';
   case 'bite':return s.age<s.q.kickAt+.75&&s.q.miss?'miss':'bite';
   case 'hook':return 'hook'
  }
  if(s.finished)return 'lift';
  if(!s.stamina)return 'haul';
  if(s.tension>78)return 'tight';
  if(s.tension<20)return 'slack';
  if(s.swim==='warn')return 'warn';
  if(s.rushing)return s.tension>40?'rush':'steady';
  if(!Fight.braced())return s.aim>s.aimCenter?'left':'right';
  return s.lesson.turns<2||s.tension>62?'steady':'wind'
 }
 function update(){
  const s=State.S,el=$('lessonCoach');
  if(!s.lesson||s.phase==='landed'||page){
   if(!el.hidden){
    el.hidden=true;el.dataset.cue='';delete wheel.dataset.lesson;
    $('hud').removeAttribute('data-lesson')
   }
   return
  }
  const key=cue(s),[n,symbol,text,spin]=hints[key];
  const retryText=s.phase==='ready'&&retry[s.lesson.retry];
  if(el.hidden||el.dataset.cue!==key||el.dataset.retry!==(retryText||'')){
   el.hidden=false;el.dataset.cue=key;el.dataset.retry=retryText||'';
   $('hud').toggleAttribute('data-lesson',true);
   $('lessonStep').textContent=(s.lesson.practice?'重练':'新手教程')+' · '+steps[n];
   $('lessonDots').innerHTML=steps.map((_,i)=>'<i class="'+(i<n?'done':i===n?'now':'')+'"></i>').join('');
   $('lessonLine').innerHTML=icon(symbol)+'<span>'+(retryText||text)+'</span>';
   wheel.dataset.lesson=spin||'';
  }
  if(s.phase==='waiting'||s.phase==='approach'||s.phase==='submerged'){
   const point=Motion.lineContact(s,T);
   $('lessonMark').style.transform='translate('+Math.round(point.x*W)+'px,'+Math.round(point.y*H)+'px)'
  }
 }
 return {start,skip,update}
})();

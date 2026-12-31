const audio=(()=>{
let ac,master,wind,rainBed,ducked=false,waterBed,noise,enabled=true,last=-1,lastReel=-1,nextBird=3,nextAmb=0;
// 环境底声改播 CC0「湖畔轻拍小浪」循环（替代原先的白噪水声与浪涌），保留很轻的微风底噪。
let lakeEl=null,lakeVol=0,lakeRetry=0,mediaSleep=false,lastT=-1,elapsed=0;
// 闲置纯音乐：收竿未抛（ready）或抛竿等鱼（waiting）且手/轮/键都没在操作时慢慢淡入；
// 抛竿飞行、鱼靠近、咬钩 QTE、遛鱼与上岸结算立刻淡出。两首 CC BY 3.0 纯音乐轮播。
const MUSIC=[
 {src:'assets/audio/idle-meditation-impromptu-01.mp3',name:'Meditation Impromptu 01'},
 {src:'assets/audio/idle-meditation-impromptu-02.mp3',name:'Meditation Impromptu 02'}
];
const LAKE_VOL=.007,MUSIC_VOL=.2,IDLE_DELAY=2.5,FADE_IN=7,FADE_OUT=2.2;
let musicEls=[],musicIdx=0,musicEnv=0,musicVol=0,idleFor=0,musicRetry=0,musicBroken=false,musicFailed={};
function volume(node,v,time=.07){if(node)node.gain.setTargetAtTime(v,ac.currentTime,time)}
function mediaVol(el,v,prev){v=Math.round(Math.max(0,Math.min(1,v))*1000)/1000;if(el&&v!==prev)el.volume=v;return v}
function tryPlay(el,onOk,onNo){
 if(!el)return;
 try{const p=el.play();if(p&&p.then)p.then(()=>{onOk&&onOk()},()=>{onNo&&onNo()});else onOk&&onOk()}catch(e){onNo&&onNo()}
}
function makeLake(){
 if(lakeEl||typeof document==='undefined')return lakeEl;
 try{
  lakeEl=document.createElement('audio');lakeEl.playbackRate=.78;lakeEl.preload='auto';lakeEl.loop=true;lakeEl.volume=0;
  for(const s of [['assets/audio/lake-lapping.ogg','audio/ogg'],['assets/audio/lake-lapping.wav','audio/wav']]){
   const src=document.createElement('source');src.src=s[0];src.type=s[1];lakeEl.appendChild(src)
  }
  lakeEl.load();
 }catch(e){lakeEl=null}
 return lakeEl
}
function startLake(){
 lakeVol=0;
 const el=makeLake();if(!el)return;
 if(el.paused)tryPlay(el,()=>{lakeRetry=0},()=>{lakeRetry=elapsed+1.5})
}
function nextTrack(from){
 for(let k=1;k<=MUSIC.length;k++){const i=(from+k)%MUSIC.length;if(!musicFailed[i])return i}
 return -1
}
function advanceTrack(){
 const nx=nextTrack(musicIdx);
 if(nx<0){musicBroken=true;musicEnv=0;return}
 const prev=musicEls[musicIdx];if(prev){prev.pause();try{prev.currentTime=0}catch(e){}}
 musicIdx=nx;musicEnv=0;musicRetry=0;
}
function ensureMusic(){
 if(musicEls.length||typeof Audio==='undefined')return;
 musicEls=MUSIC.map((m,i)=>{
  const a=new Audio();a.preload='auto';a.loop=false;a.volume=0;a.src=m.src;
  a.addEventListener('ended',()=>{if(a===musicEls[musicIdx]&&!musicBroken)advanceTrack()});
  a.addEventListener('error',()=>{
   musicFailed[i]=true;
   if(Object.keys(musicFailed).length>=MUSIC.length){musicBroken=true;musicEnv=0}
   else if(i===musicIdx)advanceTrack()
  });
  return a
 })
}
// 在手机首次操作内预先解锁媒体播放，静置后再按原来的音量曲线淡入。
let primed=false;
function primeMusic(){
 if(!enabled||primed||!ac)return;
 ensureMusic();
 if(!musicEls.length)return;
 primed=true;
 for(const m of musicEls){
  if(!m.paused)continue;
  m.volume=0;
  tryPlay(m);
  m.pause()
 }
}
// 触屏设备在抬指时才授予播放权限。
if(typeof window!=='undefined'&&window.addEventListener){
 window.addEventListener('pointerup',primeMusic,{passive:true});
 window.addEventListener('keydown',primeMusic);
}
function pauseMedia(){
 for(const m of musicEls)m.pause();
 if(lakeEl)lakeEl.pause()
}
function stream(f,q,type,level,duration,delay=0){
 let src=ac.createBufferSource(),flt=ac.createBiquadFilter(),g=ac.createGain(),now=ac.currentTime+delay;
 src.buffer=noise;src.loop=true;flt.type=type;flt.frequency.value=f;flt.Q.value=q;
 src.connect(flt).connect(g).connect(master);
 if(duration){g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(level,now+.007);g.gain.exponentialRampToValueAtTime(.0001,now+duration)}
 else g.gain.value=level;
 src.start(now,Math.random()*2);if(duration)src.stop(now+duration+.01);return g;
}
function init(){
 if(!enabled)return;
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.66;master.connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);let a=noise.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 rainBed=stream(960,.56,'bandpass',.0001);
 wind=stream(145,.42,'lowpass',.0001);
 waterBed=stream(420,.5,'bandpass',.0001);
 const now=ac.currentTime;wind.gain.setTargetAtTime(.0014,now,2.2)}
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 mediaSleep=false;
 const lk=makeLake();if(lk&&lk.paused)startLake();
 }catch(e){enabled=false}
}
function tone(a,b,d,v=.08,delay=0,wave='sine'){
 if(!ac||!enabled)return;
 let osc=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime+delay;
 osc.type=wave;osc.frequency.setValueAtTime(a,now);osc.frequency.exponentialRampToValueAtTime(b,now+d);
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(v,now+Math.min(.02,d*.24));gain.gain.exponentialRampToValueAtTime(.0001,now+d);
 osc.connect(gain).connect(master);osc.start(now);osc.stop(now+d+.02)
}
// g 是当前装配的收放线音色（gearSound）：线杯越深线越粗 reel 越低，摩擦片越硬 click 越脆。
function play(id,g){
 if(!ac||!enabled)return;
 if(id==='tick'){if(ac.currentTime-last<.024)return;last=ac.currentTime;const k=g?.click||1;stream(2800*k,1,'highpass',.11,.032);tone(1010*k,500*k,.038,.075,0,'triangle')}
 else if(id==='reel'){if(ac.currentTime-lastReel<.024)return;lastReel=ac.currentTime;const k=g?.reel||1;stream(460*k,.72,'lowpass',.11,.085);tone(215*k,128*k,.09,.08,0,'triangle');tone(560*k,360*k,.045,.06,0,'triangle');stream(2300*k,1,'highpass',.11,.032)}
 else if(id==='splash'||id==='strike'){stream(1150,.7,'bandpass',.34,.5);stream(3700,.75,'bandpass',.14,.65,.07);for(let j=0;j<6;j++)tone(270+Math.random()*530,1280,.1,.075,j*.052);if(id==='strike')tone(450,1450,.29,.15)}
 else if(id==='strain'){tone(260,415,.35,.085,0,'triangle');tone(405,570,.23,.055,.12,'triangle');stream(2350,.65,'bandpass',.06,.32)}
 else if(id==='eddy'){stream(650,.58,'bandpass',.23,.46);tone(395,168,.25,.065)}
 else if(id==='bite'){tone(1160,450,.16,.18);tone(780,1350,.21,.15,.1);stream(1100,.9,'bandpass',.19,.19)}
 else if(id==='land'){
  if(g>=20){
   // 一次低频拍水和随后的水花，和上岸的回落对齐。
   const big=g>=60;
   stream(big?235:350,.67,'bandpass',big?.38:.25,.83,.04);
   stream(740,.54,'bandpass',.16,.46,.19);
   tone(big?112:152,52,.27,.12,.28)
  }
  [523,659,784,1046].forEach((v,i)=>tone(v,v,.55,.11,.095*i,'triangle'))
 }
 else if(id==='pickup'){stream(510,.6,'bandpass',.17,.14);tone(305,210,.08,.045,0,'triangle')}
 // 轻触只有短促的高频水点。吞钩用前重后轻的两次水响，和入水声分开。
 else if(id==='dip'){stream(2150,.8,'bandpass',.048,.065);tone(620,940,.058,.034)}
 else if(id==='gulp'){
  stream(850,.68,'bandpass',.32,.28);
  stream(3200,.75,'bandpass',.12,.105,.008);
  tone(430,155,.16,.22,0,'triangle');
  tone(195,360,.15,.15,.042);
  stream(1250,.9,'bandpass',.15,.20,.105);
  tone(290,510,.12,.085,.123)
 }
 else if(id==='plop'){stream(1850,.7,'bandpass',.23,.34);tone(305,640,.115,.11);tone(470,880,.1,.045,.064)}
 else if(id==='cast'){stream(670,.5,'bandpass',.32,.5);tone(490,150,.24,.05)}
 else if(id==='snap'){tone(420,84,.33,.13,0,'triangle');stream(1800,.5,'highpass',.19,.14)}
 else if(id==='flop'){stream(1500,.8,'bandpass',.2,.11);tone(220,120,.095,.07,0,'triangle');stream(2700,.9,'bandpass',.06,.07,.03)}
 else tone(540,780,.095,.055)
}
function update(t,rain,idle=false,shoal=0,odd=0,e={},duck=false){
 if(!enabled)return;
 const dt=lastT<0?0:Math.max(0,Math.min(.25,t-lastT));lastT=t;elapsed+=dt;
 if(ac&&ac.state==='running'){
  if(t>=nextAmb||ducked!==duck){
   ducked=duck;nextAmb=t+.22;
   const level=duck?.16:1,fade=duck?.07:.65;
   volume(wind,level*(.0014+.0004*Math.sin(t*.14)+(e.wind||0)*.039+odd*.001),fade);
   volume(rainBed,level*(e.snow?0:rain)*(.013+.013*rain),fade)
  }
  if(e.thunder&&!duck&&!mediaSleep){e.thunder=false;stream(98,.65,'lowpass',.18,2.8);stream(155,.55,'lowpass',.067,1.8,.31)}
  if(t>=nextBird){nextBird=t+(5+Math.random()*11)*(1-.38*shoal);if(rain<.55&&odd<.5){let f=1800+Math.random()*1000;for(let j=0;j<3;j++){tone(f*.89,f*1.33,.14,.018,.24*j);tone(f*1.33,f,.15,.013,.24*j+.095)}}}
 }
 if(mediaSleep)return;
 // 湖畔水声：开启声音后缓慢淡入，循环播放轻柔拍岸。
 const lk=makeLake();
 if(lk){
  const hush=.55+.45*Math.cos(elapsed*.26);
  lakeVol=mediaVol(lk,LAKE_VOL*hush*(duck?.25:1)*Math.min(1,elapsed/3),lakeVol);
  // 独立试玩文件可能不带外置水声，保留低频、缓慢变化的水底音。
  volume(waterBed,lk.readyState<2?.0018*hush:.0001,1.8);
  if(lk.paused&&elapsed>=lakeRetry){lakeRetry=elapsed+1.5;tryPlay(lk,()=>{lakeRetry=0},()=>{lakeRetry=elapsed+1.5})}
 }
 // 闲置纯音乐：连续空置 IDLE_DELAY 秒后开始 7 秒慢淡入；非空置阶段平滑淡出后暂停。
 if(idle)idleFor+=dt;else idleFor=0;
 const want=idle&&idleFor>=IDLE_DELAY&&!musicBroken;
 if(want&&!musicEls.length)ensureMusic();
 if(want||musicEnv>0)musicEnv=want?Math.min(1,musicEnv+dt/FADE_IN):Math.max(0,musicEnv-dt/FADE_OUT);
 const cur=musicEls[musicIdx];
 if(cur){
  const target=musicEnv*MUSIC_VOL;
  for(const m of musicEls)if(m!==cur){if(m.volume!==0)m.volume=0;if(!m.paused)m.pause()}
  musicVol=mediaVol(cur,target,musicVol);
  if(musicEnv<=.001){if(!cur.paused){cur.pause();try{cur.currentTime=0}catch(e){}}musicRetry=0}
  else if(cur.paused&&elapsed>=musicRetry){musicRetry=elapsed+1.2;tryPlay(cur,()=>{musicRetry=0},()=>{musicRetry=elapsed+1.2})}
 }
}
return {
 init,play,update,
 get on(){return enabled},
 set(on){
  enabled=!!on;if(on)init();
  if(master)volume(master,enabled?.66:0,.25);
  if(!enabled){musicEnv=0;lakeVol=0;musicVol=0;if(lakeEl){lakeEl.volume=0;lakeEl.pause()}for(const m of musicEls){m.volume=0;m.pause()}}
 },
 sleep(){mediaSleep=true;pauseMedia();if(ac)ac.suspend().catch(()=>{})},
 // 供无头测试核对状态；不影响正常播放逻辑。
 debug(){return {enabled,lakeVol,lakePaused:lakeEl?lakeEl.paused:null,lakeSrc:lakeEl?(lakeEl.currentSrc||lakeEl.querySelector('source')?.src||''):'',musicEnv,musicVol,musicIdx,musicSrc:MUSIC[musicIdx].src,musicPaused:musicEls[musicIdx]?musicEls[musicIdx].paused:null,idleFor,broken:musicBroken}},
 _els(){return {lake:lakeEl,music:musicEls}}
};
})();

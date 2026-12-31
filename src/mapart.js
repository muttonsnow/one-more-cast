// 地图原画（上半部分：天空、远山、岸上景物）与每张图的元数据。
// 索引 0 = 旧日湖（region -1），1..12 = waters[0..11]。图片由 build.cjs 内联为 data URL，
// 避免 file:// 下画布被跨源污染导致 WebGL 水面上传失败。原画水面部分不放进图片层，
// 而是作为水面贴图交给 WaterSurface 实时做波浪、倒影扭曲与阳光反射。
const MapArt=(()=>{
 // wl：原画远岸水线所在行（映射到逻辑水线 Z）；cut：岸上景物结束、进入纯水面的行；
 // sun：[u,v] 太阳/月亮在原画上半部分（宽 W、高 wl）里的归一化位置；
 // lights：夜间发光点 [u,v,半径(逻辑像素),颜色]；water：从原画水面采样的渐变配色；
 // spans：左右岸在逻辑坐标里占用的宽度（限制涟漪不越过岸线）。
 const META=[
  {wl:580,cut:664,sun:[.314,.333],lights:[[.189,1.086,6],[.217,1.078,6],[.245,1.083,6]],
   water:['#84c4d1','#4db4c9','#1c7c98','#1a4e67','#13334c'],spans:[170,150]},
  {wl:525,cut:590,sun:[.646,.569],lights:[[.753,.730,14],[.942,.730,13]],
   water:['#819e71','#588766','#33695b','#194f52','#0c3e4a'],spans:[70,70]},
  {wl:580,cut:582,sun:[.314,.281],lights:[[.753,.592,10]],
   water:['#aaa5bd','#aab5c5','#518cb8','#324a6e','#262c4a'],spans:[70,70]},
  {wl:578,cut:584,sun:[.314,.332],lights:[],
   water:['#769f8d','#99cdaf','#3f9d90','#205b60','#0d363f'],spans:[70,70]},
  {wl:582,cut:584,sun:[.608,.605],lights:[],
   water:['#a29879','#b4bc9a','#548f90','#2e5862','#213f4a'],spans:[80,80]},
  {wl:577,cut:594,sun:[.314,.341],lights:[[.005,.511,6],[.177,.511,6],[.351,.511,6],[.525,.511,6],[.701,.511,6],[.875,.511,6]],
   water:['#7b9983','#90b193','#437f72','#214a4e','#102e36'],spans:[90,90]},
  {wl:581,cut:584,sun:[.314,.334],lights:[],
   water:['#d8ac93','#b3cab1','#4da7ac','#2f5972','#213350'],spans:[80,80]},
  {wl:581,cut:584,sun:[.314,.320],lights:[],
   water:['#b5d4b8','#8bd9c5','#26c0c0','#126983','#074468'],spans:[80,80]},
  {wl:579,cut:582,sun:[.314,.330],lights:[[.45,.60,16,'#ff7a3c']],
   water:['#ae9aa2','#99a9be','#2f83c6','#1a447a','#122958'],spans:[90,90]},
  {wl:580,cut:586,sun:[.314,.333],lights:[[.15,.66,6],[.212,.687,6],[.347,.711,6],[.425,.70,6],[.579,.699,6],[.755,.60,10]],
   water:['#d2ad9a','#a3b5ae','#489ab3','#374e75','#2c2a57'],spans:[90,90]},
  {wl:579,cut:590,sun:[.314,.335],lights:[],
   water:['#bcbbbb','#a4bdc3','#4b93af','#244c6c','#142e4e'],spans:[80,80]},
  {wl:578,cut:588,sun:[.314,.305],lights:[[.706,.420,11]],
   water:['#9aa293','#a1c5b6','#4994a1','#2d5872','#152e4d'],spans:[80,80]},
  {wl:577,cut:582,sun:[.318,.336],lights:[],
   water:['#a2d9e4','#9bdce8','#67b9d7','#35688e','#15345e'],spans:[80,80]}
 ];
 const SRC=/* MAP_IMG */;
 // 水线以下的水面区域（缩到逻辑宽 480），作为水面贴图交给 WaterSurface 做实时波浪与反光。
 const WSRC=/* MAP_WATER */;
 const imgs=SRC.map(src=>{const im=new Image();im.decoding='async';im.src=src;return im});
 const wimgs=WSRC.map(src=>{const im=new Image();im.decoding='async';im.src=src;return im});
 const hooks=[];
 function ready(i){const im=imgs[i],w=wimgs[i];return !!(im&&im.complete&&im.naturalWidth>0&&w&&w.complete&&w.naturalWidth>0)}
 function get(i){return ready(i)?imgs[i]:null}
 function getWater(i){return ready(i)?wimgs[i]:null}
 function onload(i,fn){if(ready(i))fn();else hooks.push({i,fn})}
 for(let i=0;i<imgs.length;i++){
  const fire=()=>{
   if(typeof window!=='undefined'&&window.drawLake&&drawLake.invalidate)drawLake.invalidate();
   for(let j=hooks.length-1;j>=0;j--)if(hooks[j].i===i&&ready(i)){const fn=hooks[j].fn;hooks.splice(j,1);try{fn()}catch(err){}}
  };
  if(ready(i))setTimeout(fire,0);else{imgs[i].addEventListener('load',fire,{once:true});wimgs[i].addEventListener('load',fire,{once:true})}
 }
 return {META,SRC,WSRC,get,getWater,onload,ready};
})();

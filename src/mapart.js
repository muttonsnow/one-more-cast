// 地图原画（上半部分：天空、远山、岸上景物）与每张图的元数据。
// 索引 0 = 旧日湖（region -1），1..12 = waters[0..11]。图片由 build.cjs 内联为 data URL，
// 避免 file:// 下画布被跨源污染导致 WebGL 水面上传失败。原画按远岸水线切成两层：
// 水线以上（含近岸）留在图片层，水线以下整段作为水面贴图交给 WaterSurface 实时做波浪、
// 倒影扭曲与阳光反射——两层在切分处来自同一张原画的同一行像素，拼接处没有接缝。
const MapArt=(()=>{
 // w/h：原画原始宽高（逻辑宽 480 对应 w，上下统一按 480/w 缩放，保持原画比例）；
 // line：远岸水线所在行，映射到逻辑水线 Z，该行及以下归水面层；
 // cut：上层原画要画到的行（默认等于 line）。旧日湖的近岸小屋与雪岸伸到 664 行，
 //      这一段仍留在上层盖住水面，避免岸坡被波浪扭曲；
 // sun：[x,y,r] 原画日轮位置。仅欠饵湖无日轮，需 drawSun 补画。flight：[左界,右界,高度] 为原画中开阔的天空。
 // lights：夜间发光点 [x,y,半径(逻辑像素),颜色]；
 // water：从原画水面采样的渐变配色（水面贴图之下的兜底与航图）；spans：左右岸逻辑宽度。
 const META=[
  {w:863,h:1823,line:582,cut:664,sun:[273,194,31],flight:[0,465,242],lights:[[163,630,6],[187,625,6],[211,628,6]],
   water:['#84c4d1','#4db4c9','#1c7c98','#1a4e67','#13334c'],spans:[170,150]},
  {w:911,h:1727,line:528,cut:528,sun:[589,299,22],flight:[380,872,172],drawSun:true,lights:[[686,392,10],[860,381,10]],
   water:['#819e71','#588766','#33695b','#194f52','#0c3e4a'],spans:[70,70]},
  {w:864,h:1821,line:580,cut:580,sun:[273,194,31],flight:[0,864,268],lights:[[651,343,10]],
   water:['#aaa5bd','#aab5c5','#518cb8','#324a6e','#262c4a'],spans:[70,70]},
  {w:863,h:1823,line:579,cut:579,sun:[273,195,31],flight:[315,863,194],lights:[],
   water:['#769f8d','#99cdaf','#3f9d90','#205b60','#0d363f'],spans:[70,70]},
  {w:863,h:1823,line:582,cut:582,sun:[540,399,113],flight:[0,863,195],lights:[],
   water:['#a29879','#b4bc9a','#548f90','#2e5862','#213f4a'],spans:[80,80]},
  {w:863,h:1823,line:577,cut:577,sun:[272,196,31],flight:[307,720,247],lights:[[4,295,6],[153,295,6],[303,295,6],[453,295,6],[605,295,6],[755,295,6]],
   water:['#7b9983','#90b193','#437f72','#214a4e','#102e36'],spans:[90,90]},
  {w:863,h:1823,line:581,cut:581,sun:[272,194,31],flight:[305,863,192],lights:[],
   water:['#d8ac93','#b3cab1','#4da7ac','#2f5972','#213350'],spans:[80,80]},
  {w:863,h:1823,line:582,cut:582,sun:[272,194,31],flight:[0,863,265],lights:[],
   water:['#b5d4b8','#8bd9c5','#26c0c0','#126983','#074468'],spans:[80,80]},
  {w:863,h:1823,line:580,cut:580,sun:[273,194,31],flight:[0,390,251],lights:[[455,302,14,'#ff7a3c']],
   water:['#ae9aa2','#99a9be','#2f83c6','#1a447a','#122958'],spans:[90,90]},
  {w:863,h:1823,line:583,cut:583,sun:[273,195,31],flight:[0,863,268],lights:[[108,488,5],[192,508,5],[236,491,5],[377,498,5],[447,492,5],[652,348,10]],
   water:['#d2ad9a','#a3b5ae','#489ab3','#374e75','#2c2a57'],spans:[90,90]},
  {w:863,h:1823,line:579,cut:579,sun:[272,194,31],flight:[316,863,171],lights:[],
   water:['#bcbbbb','#a4bdc3','#4b93af','#244c6c','#142e4e'],spans:[80,80]},
  {w:863,h:1823,line:580,cut:580,sun:[272,195,31],flight:[312,570,235],lights:[[609,243,11]],
   water:['#9aa293','#a1c5b6','#4994a1','#2d5872','#152e4d'],spans:[80,80]},
  {w:863,h:1823,line:578,cut:578,sun:[271,191,22],flight:[0,863,261],lights:[],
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

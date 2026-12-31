// grid.js — 背包/渔网的网格摆放算法：占位与越界判定、旧存档坐标迁移、面积优先自动排布、压缩空页。
// 不碰 DOM、不读写存档：坐标回写到 item.owner[item.key]，落盘与重建由调用方（storage.js）负责。
// 返回的 board 结构：{items, cols, rows, count, fits, place, compact, overflow}。
// 渔网和背包都可翻页，装不下的整件优先排入下一页。
function createBoard({cols,rows,items,fish=false,pack=false}){
 const board={items,cols,rows,count:1,fits,place,compact,overflow:false};
 function fits(a,x,y,z,w=a.w,h=a.h){
  return x>=0&&y>=0&&x+w<=cols&&y+h<=rows&&!items.some(b=>
   b!==a&&b.z===z&&x<b.x+b.w&&x+w>b.x&&y<b.y+b.h&&y+h>b.y)
 }
 function place(a,x,y,z,turn=false){
  if(turn)[a.w,a.h]=[a.h,a.w];
  Object.assign(a,{x,y,z});
  a.owner[a.key]=[x,y,z,Number(a.h>a.w)]
 }
 // 旧版三值鱼位用了不同的坐标系：首次打开时尽量沿用兼容的坐标，其余重新排。
 // 竿、钩、饵与材料的三值/四值坐标都兼容，只有渔网会丢弃三值旧坐标。
 if(!pack)for(const a of items){
  const p=a.owner[a.key];
  if(!Array.isArray(p)||!(p.length===4||!fish&&p.length===3)||!p.every(Number.isInteger))continue;
  const [x,y,z,r]=p;
  if(z>=0&&z<(fish?NET_CAPACITY:Math.max(32,items.length))&&fits(a,x,y,z,r?a.h:a.w,r?a.w:a.h))place(a,x,y,z,r)
 }
 const waiting=items.filter(a=>a.z==null);
 if(pack||!fish)waiting.sort((a,b)=>b.w*b.h-a.w*a.h);
 for(const a of waiting){
  // 先找横向空位，再试把物品转竖着放，最后才翻到新的一页。
  findSlot:for(let z=0;z<=items.length;z++){
   if(a.w>cols&&a.h>cols||a.w>rows&&a.h>rows){board.overflow=true;break findSlot}
   for(const turn of [false,true]){
    const w=turn?a.h:a.w,h=turn?a.w:a.h;
    for(let y=0;y<=rows-h;y++)for(let x=0;x<=cols-w;x++){
     if(fits(a,x,y,z,w,h)){place(a,x,y,z,turn);break findSlot}
    }
   }
  }
 }
 function compact(){
  const pages=[...new Set(items.map(a=>a.z))].sort((a,b)=>a-b);
  for(const a of items)place(a,a.x,a.y,pages.indexOf(a.z));
  return pages.length||1
 }
 if(board.overflow)return board;
 board.count=compact();
 return board;
}

// 渔网按 16×16 的实际格数计算。每行依次是重量下限（kg）、普通、细长、宽体的宽高。
const basketSizes=[
 [1,   [2,1], [3,1],  [2,2]],
 [2,   [3,1], [5,1],  [3,2]],
 [5,   [4,2], [6,1],  [4,3]],
 [10,  [5,2], [8,2],  [5,4]],
 [20,  [6,3], [10,2], [6,5]],
 [40,  [8,3], [12,2], [8,6]],
 [60,  [10,4],[14,3], [10,7]],
 [100, [12,5],[16,3], [12,8]],
 [150, [16,6],[16,4], [16,10]]
];
function basketFootprint(f){
 // 不足 1 kg 统一横放两格，旋转后竖放两格。
 if(f.kg<1)return {w:2,h:1};
 const sp=species[f.id];
 const long=sp.name==='黑鱼'||['pike','gar','snake','eel','bichir','lung','dragon','saw','paddle','bill','sail','ribbon','knife','sword','wolf','fang','longcat','sturgeon'].includes(sp.form)||sp.depth<52;
 const broad=['disc','ray','lion','flat','trigger','puff','disk','box','angel','banner','parrot','grouper','wing','tang','horn'].includes(sp.form)||sp.depth>=90;
 let i=0;
 while(i+1<basketSizes.length&&f.kg>=basketSizes[i+1][0])i++;
 let [w,h]=basketSizes[i][broad?3:long?2:1];
 // 用鱼种校正细长或粗壮的个体。尺寸只取决于种类和重量，读档、整理时不随估算体长跳动。
 if(sp.name==='带鱼')w=Math.max(w,f.kg>=2?7:5);
 if(sp.name==='电鳗'&&f.kg>=10){w=Math.max(9,w);if(f.kg<20)h=1}
 if(sp.name==='胡子鲶'&&f.kg>=5)w=Math.max(5,w);
 if(sp.form==='shark'&&f.kg>=60)w=Math.min(16,w+1);
 return {w,h}
}

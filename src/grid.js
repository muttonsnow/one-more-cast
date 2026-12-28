// grid.js — 背包/鱼篮的网格摆放算法：占位与越界判定、旧存档坐标迁移、面积优先自动排布、压缩空页。
// 不碰 DOM、不读写存档：坐标回写到 item.owner[item.key]，落盘与重建由调用方（storage.js）负责。
// 返回的 board 结构：{items, cols, rows, count, fits, place, compact, overflow}。
// 鱼篮和背包都可翻页，装不下的整件优先排入下一页。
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
 // 竿、钩、饵与材料的三值/四值坐标都兼容，只有鱼篮会丢弃三值旧坐标。
 if(!pack)for(const a of items){
  const p=a.owner[a.key];
  if(!Array.isArray(p)||!(p.length===4||!fish&&p.length===3)||!p.every(Number.isInteger))continue;
  const [x,y,z,r]=p;
  if(z>=0&&z<(fish?32:Math.max(32,items.length))&&fits(a,x,y,z,r?a.h:a.w,r?a.w:a.h))place(a,x,y,z,r)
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

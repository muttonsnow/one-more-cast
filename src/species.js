// 数组下标对应绘图鱼种 ID。重量单位 kg，基础咬钩率单位 %，单价为每千克游戏币。
// 饵料 0 麦香、1 玉米、2 鲜虾、3 活饵。场地 0 野钓、1 保护区、2 收费钓场。
// tool 是拆解时额外得到的配件材料：软木削浮漂，鱼骨与羽毛做钩和漂。
(() => {
  window.species = [
    {name:'鲫鱼',     min:0.08, max:1.50,  bait:0, chance:93, price:11, seasons:'春夏秋冬', sites:[0,1,2], rarity:0, mat:'麦粉',   gear:'韧线纤维', tool:'软木'},
    {name:'鲤鱼',     min:0.35, max:12.00, bait:1, chance:84, price:8,  seasons:'春夏秋冬', sites:[0,1,2], rarity:0, mat:'玉米粉', gear:'润滑油',   tool:'鱼骨'},
    {name:'草鱼',     min:0.65, max:18.00, bait:1, chance:78, price:9,  seasons:'春夏秋',   sites:[0,1,2], rarity:1, mat:'玉米粉', gear:'韧线纤维', tool:'软木'},
    {name:'大口黑鲈', min:0.25, max:5.50,  bait:2, chance:75, price:21, seasons:'春夏秋冬', sites:[0,1,2], rarity:1, mat:'虾粉',   gear:'润滑油',   tool:'羽毛'},
    {name:'鳜鱼',     min:0.40, max:6.00,  bait:3, chance:56, price:37, seasons:'夏秋',     sites:[1,2],   rarity:2, mat:'虾粉',   gear:'韧线纤维', tool:'鱼骨'},
    {name:'翘嘴鲌',   min:0.45, max:9.00,  bait:2, chance:62, price:24, seasons:'春夏秋冬', sites:[0,1,2], rarity:2, mat:'虾粉',   gear:'润滑油',   tool:'羽毛'},
    {name:'黑鱼',     min:0.50, max:7.50,  bait:3, chance:61, price:25, seasons:'春夏秋',   sites:[0,1],   rarity:2, mat:'虾粉',   gear:'韧线纤维', tool:'鱼骨'},
    {name:'金色鲤鱼', min:1.20, max:15.00, bait:0, chance:35, price:64, seasons:'春夏秋冬', sites:[0,1,2], rarity:3, mat:'玉米粉', gear:'润滑油',   tool:'羽毛'}
  ];
})();

// 小/中/大型只按绝对重量划分，与鱼种无关：不足 1 kg 为小型，1–5 kg 为中型，5 kg 及以上为大型。
// 因此最大体重不足 5 kg 的鱼种（如鲫鱼）不会出现大型个体，最小体重超过 1 kg 的金色鲤鱼没有小型个体。
// 临界值计入较大的一档；按结算时保留到克的重量判定，同一重量在任何鱼种、图鉴、上岸与鱼篮中体态一致。
const SIZE_CUTS=[1,5];
const bodyLabels=['小型','中型','大型'];
window.bodyTier=function bodyTier(fish){
 const grams=Math.round(fish.kg*1000);
 return grams>=Math.round(SIZE_CUTS[1]*1000)?2:grams>=Math.round(SIZE_CUTS[0]*1000)?1:0
};
function bodyLabel(f){return bodyLabels[bodyTier(f)]}
// 外观的体型大小与肥瘦不再分三档，而是按重量连续变化：load 0–1（log1p(kg)/log(19)，18 kg 封顶），
// bodyLength 为画布宽度占比 .62–1.22；bodyShape 0–2 是体态模板的插值位置（0 瘦、1 标准、2 宽厚）。
function bodyLoad(f){return Math.min(1,Math.max(0,Math.log1p(f.kg)/Math.log(19)))}
function bodyShape(f){return bodyLoad(f)*2}
function bodyLength(f){return .62+.60*bodyLoad(f)}
// 某鱼种在某一档实际能抽到的重量区间（kg）；达不到该档时返回 null。
function sizeTierRange(id,tier){
 const sp=species[id];
 const low=Math.max(sp.min,[sp.min,SIZE_CUTS[0],SIZE_CUTS[1]][tier]);
 const high=Math.min(sp.max,tier<2?[SIZE_CUTS[0],SIZE_CUTS[1],sp.max][tier]-.01:sp.max);
 return high>=low?[+low.toFixed(2),+high.toFixed(2)]:null
}
function sizeTiers(id){
 const out=[];
 for(let tier=0;tier<3;tier++){const r=sizeTierRange(id,tier);if(r)out.push({tier,low:r[0],high:r[1]})}
 return out
}

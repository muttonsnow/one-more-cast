// 数组下标对应绘图鱼种 ID。重量单位 kg，基础咬钩率单位 %，单价为每千克游戏币。
// 饵料 0 麦香、1 玉米、2 鲜虾、3 活饵。场地 0 野钓、1 保护区、2 收费钓场。
(() => {
  window.species = [
    {name:'鲫鱼',     min:0.08, max:1.50,  bait:0, chance:93, price:11, seasons:'春夏秋冬', sites:[0,1,2], rarity:0, mat:'麦粉',   gear:'韧线纤维'},
    {name:'鲤鱼',     min:0.35, max:12.00, bait:1, chance:84, price:8,  seasons:'春夏秋冬', sites:[0,1,2], rarity:0, mat:'玉米粉', gear:'润滑油'},
    {name:'草鱼',     min:0.65, max:18.00, bait:1, chance:78, price:9,  seasons:'春夏秋',   sites:[0,1,2], rarity:1, mat:'玉米粉', gear:'韧线纤维'},
    {name:'大口黑鲈', min:0.25, max:5.50,  bait:2, chance:75, price:21, seasons:'春夏秋冬', sites:[0,1,2], rarity:1, mat:'虾粉',   gear:'润滑油'},
    {name:'鳜鱼',     min:0.40, max:6.00,  bait:3, chance:56, price:37, seasons:'夏秋',     sites:[1,2],   rarity:2, mat:'虾粉',   gear:'韧线纤维'},
    {name:'翘嘴鲌',   min:0.45, max:9.00,  bait:2, chance:62, price:24, seasons:'春夏秋冬', sites:[0,1,2], rarity:2, mat:'虾粉',   gear:'润滑油'},
    {name:'黑鱼',     min:0.50, max:7.50,  bait:3, chance:61, price:25, seasons:'春夏秋',   sites:[0,1],   rarity:2, mat:'虾粉',   gear:'韧线纤维'},
    {name:'金色鲤鱼', min:1.20, max:15.00, bait:0, chance:35, price:64, seasons:'春夏秋冬', sites:[0,1,2], rarity:3, mat:'玉米粉', gear:'润滑油'}
  ];
})();

// Medium and large cutoffs in kg, specific to each species. A rounded weight
// always gets the same body in the journal, the catch animation and the basket.
const sizeLimits=[
 [.30,.85],[1.5,6],[2.5,8],[1,3.2],[1.2,3.4],[1.5,4.5],[1.6,4],[2.5,7.5]
];
const bodyLabels=['小型','中型','大型'];
window.bodyTier=function bodyTier(fish){
 const [med,big]=sizeLimits[fish.id];
 const grams=Math.round(fish.kg*1000);
 return grams>=Math.round(big*1000)?2:grams>=Math.round(med*1000)?1:0
};
function bodyLabel(f){return bodyLabels[bodyTier(f)]}
function bodyLength(f){return [.66,.90,1.20][bodyTier(f)]}


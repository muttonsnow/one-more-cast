// 航线价格为固定游戏币。水域按名称匹配，旧日湖（-1）是中转站。
const Travel = (() => {
 const home={site:'旧日湖',fare:0};
 const routes={
  欠饵湖:1400,眨眼湾:7300,
  梦游渡:1500,晒鳞潭:7000,
  吞舟河:13800,倒悬滩:5000,
  挠痒礁:2900,打盹岛:3900,
  多嘴港:6200,招手岬:3800,
  退货湾:5500,冻醒洋:4800
 };
 function airport(region){
  if(region===-1)return home;
  const site=Number.isInteger(region)&&waters[region]?.site;
  if(!site||!routes[site])return null;
  return {site,fare:routes[site]}
 }
 // 预览、确认和扣款共用报价。返程提醒只计算落地余额，不预扣或锁定鱼币。
 function quote(from,to,coins){
  const origin=airport(from),dest=airport(to);
  if(!origin||!dest||!Number.isSafeInteger(coins)||coins<0)return null;
  const flight=from!==to;
  const fare=flight?origin.fare+dest.fare:0;
  const after=coins-fare;
  return {from,to,origin,dest,flight,transfer:flight&&from!==-1&&to!==-1,
   fare,after,coins,short:Math.max(0,-after),reserve:dest.fare,
   missing:Math.max(0,dest.fare-after)}
 }
 return {airport,quote}
})();


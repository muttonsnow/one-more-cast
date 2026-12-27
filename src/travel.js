// 航线价格为固定游戏币。水域按名称匹配，旧日湖（-1）是厦门中转站。
const Travel = (() => {
 const home={site:'旧日湖',city:'厦门',code:'XMN',fare:0};
 const routes={
  欠饵湖:['北京','PEK',1400],眨眼湾:['洛杉矶','LAX',7300],
  梦游渡:['曼谷','BKK',1500],晒鳞潭:['内罗毕','NBO',7000],
  吞舟河:['圣保罗','GRU',13800],倒悬滩:['悉尼','SYD',5000],
  挠痒礁:['巴厘岛','DPS',2900],打盹岛:['夏威夷','HNL',3900],
  多嘴港:['罗马','FCO',6200],招手岬:['东京','HND',3800],
  退货湾:['奥克兰','AKL',5500],冻醒洋:['冰岛','KEF',4800]
 };
 function airport(region){
  if(region===-1)return home;
  const site=Number.isInteger(region)&&waters[region]?.site;
  if(!site||!routes[site])return null;
  const [city,code,fare]=routes[site];
  return {site,city,code,fare}
 }
 // 预览、确认和扣款共用报价。返程提醒只计算落地余额，不预扣或锁定金币。
 function quote(from,to,kind,coins){
  const origin=airport(from),dest=airport(to);
  if(!origin||!dest||![0,1,2,3].includes(kind)||!Number.isSafeInteger(coins)||coins<0)return null;
  const flight=from!==to;
  if(flight&&kind===3)return null;
  const fare=flight?origin.fare+dest.fare:0,gate=kind===2?15:0;
  const total=fare+gate,after=coins-total;
  return {from,to,kind,origin,dest,flight,transfer:flight&&from!==-1&&to!==-1,
   fare,gate,total,after,coins,short:Math.max(0,-after),reserve:dest.fare,
   missing:Math.max(0,dest.fare-after)}
 }
 return {airport,quote}
})();


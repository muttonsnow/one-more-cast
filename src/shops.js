// 每个水域对应一家店，头像编号与图集单元对应。特产直接拆入背包，沿用既有存档。
function makeShop(portrait,name,keeper,color,stamp,lines,thanks,pack,price,items){
 return {portrait,name,keeper,color,stamp,lines,thanks,special:{name:pack,price,items}}
}
const villageShops={
 旧日湖:makeShop(0,'满记渔行','满姨','#d5653d','fish',
  ['吃饭没？鱼倒是来吃过了。','那条金鲤，欠我三年房租。','湖底那盏灯，是谁还没睡？'],
  '给你扎紧了，别掉湖里。','满姨的灶边包',9,[[1,6],['麦粉',5]]),
 欠饵湖:makeShop(1,'北岸赊饵铺','老隋','#a78a52','leaf',
  ['湖神还欠着呢，你可别赊。','昨儿湖面结冰，冰下有人敲门。','别应。上回我应了，来了三吨鲤鱼。'],
  '记你名下……哦，付过了。','松烟窝料包',12,[[1,8],['玉米粉',4]]),
 眨眼湾:makeShop(2,'独眼灯塔','露比','#dc8e32','spark',
  ['它眨一下，你也眨一下。','塔顶那只眼，晚上换我值班。','别数灯塔。有时会多一座。'],
  '零钱数好，别眨眼。','守夜人的虾饵',15,[[2,5],['秘制香料',1]]),
 梦游渡:makeShop(3,'梦里渡口','阿南','#489272','bamboo',
  ['轻点儿，船刚睡着。','票给我，梦留船上。','上回我打个盹，船把家搬了。'],
  '嘘，放进你包里了。','船头双饵包',14,[[1,6],[2,3]]),
 晒鳞潭:makeShop(4,'正午杂货','阿玛','#cf5b31','sun',
  ['影子排队呢，别让它插队。','中午收摊，我的影子要去钓鱼。','它比我钓得多。气人吧？'],
  '拿稳，别让影子偷吃。','日晒香粉包',13,[['玉米粉',5],['秘制香料',2]]),
 吞舟河:makeShop(5,'铆钉船厂','贝托','#bc6539','gear',
  ['船拴好了吗？河今天没吃早饭。','河里那排白栅栏？那是牙。','我修船，它磨牙。都没闲着。'],
  '收好了。船还在吧？','船坞绑线包',23,[['韧线纤维',1],[2,6]]),
 倒悬滩:makeShop(6,'倒影小站','麦姬','#557fac','feather',
  ['看着我。别往天上瞧。','天上那顶帽子？昨天掉的。','起风时，记得给鞋底打个结。'],
  '拿好，这包可不往下掉。','逆风漂料包',18,[['羽毛',1],['软木',2]]),
 挠痒礁:makeShop(7,'铜盔潜铺','咚咚','#228e91','waves',
  ['咕噜。敲两下，就是打招呼。','咚，咚。刚才第二声不是我。','珊瑚一笑，我就得重新铺货。'],
  '咕噜……收妥了。','珊瑚礁补给',20,[[2,6],['虾粉',4]]),
 打盹岛:makeShop(8,'火山午休社','马诺','#cf5349','cloud',
  ['趁它没打鼾，快挑。','山顶冒烟了？我在烤玉米。','别喊醒它，我才画完地图。'],
  '给，还是热的。','火山烤玉米',16,[[1,7],['秘制香料',2]]),
 多嘴港:makeShop(9,'回声螺号','薇拉','#9672b2','reel',
  ['放心，我只跟海螺说。','海螺在卖你的故事，票都没了。','昨晚你吹的牛，今早涨价了。'],
  '这单我不往外说。','螺香拌料包',15,[['虾粉',4],['秘制香料',2]]),
 招手岬:makeShop(10,'狐火钓具','莲','#bd4041','hook',
  ['招手可以，别跟它握手。','你身后那位，也买一份？','我这张面具，偶尔会自己笑。'],
  '多出来的手，别找给我。','岬角制钩包',18,[['鱼骨',2],['羽毛',1]]),
 退货湾:makeShop(11,'潮汐旧货','塔内','#408878','rewind',
  ['退鱼请出示小票。鱼本人也行。','有条鱼想退掉上周的星期三。','我没同意。那天生意挺好。'],
  '小票给你，别给鱼。','旧轮养护包',25,[['润滑油',1],['韧线纤维',1]]),
 冻醒洋:makeShop(12,'极夜暖屋','伊拉','#468cb6','snow',
  ['进来暖暖。冰底下那位刚醒。','捞到拖鞋，千万别试穿。','上回那只，比我的屋子还大。'],
  '手套戴好，东西装好了。','极夜远行包',22,[[2,7],['麦粉',10]])
};
function localShop(region=State.E.region){
 const place=Travel.airport(region);
 return place&&villageShops[place.site]
}
function shopBalance(){return State.P.coins>=1000000?hudBalance(State.P.coins):fareNumber(State.P.coins)}
function localSku(){return 12+State.E.region}
function onShelf(i){return Number.isInteger(i)&&(!!shopGoods[i]||i===localSku())}

function packLabel(items){
 return items.map(([key,n])=>(typeof key==='number'?baitNames[key]:key)+' × '+n).join('　')
}
function packIcon(shop){
 return `<svg viewBox="0 0 80 80" class="ware" aria-hidden="true">
 <path fill="#452922" d="M12 25 29 12h26l14 11 6 42-11 8H15l-9-7Z"/>
 <path fill="${shop.color}" d="M11 27 28 12h27l13 11 5 40-10 6H16l-8-6Z"/>
 <path fill="#ffedaf" opacity=".4" d="m11 27 17-15h27l13 11-17 4-20-2Z"/>
 <path fill="#12242c" opacity=".48" d="M8 63l12-10 14 3 37-6 2 13-10 6H16Z"/>
 <path fill="none" stroke="#ffcd79" stroke-width="4" d="M13 31h55M28 13l-7 17 1 37M51 13l7 17 1 37"/>
 <path fill="#583525" stroke="#ffdc8d" stroke-width="2.5" d="M40 23 58 41 40 60 22 41Z"/>
 <g transform="translate(30 31) scale(.84)" color="#fff1bf" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[shop.stamp]}</g></svg>`
}

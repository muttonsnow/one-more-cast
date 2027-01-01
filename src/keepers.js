// 正面图集 1254 × 1254。眼睑沿各自的眼窝描边，笑眼、独眼和斜眼分开处理。
// 每项分别是眼皮色、覆盖眼白的轮廓、闭眼时的睫线。共用原图的全局坐标。
const keeperEyes=[
 ['#e99052','M110 140Q134 110 153 142L146 145Q132 138 110 140Z M183 141Q202 108 224 137Q207 137 188 143Z','M113 138Q129 143 148 141 M187 140Q204 141 219 135'],
 ['#ad5532','M417 129Q436 104 455 130Q439 147 417 129Z M479 130Q499 105 520 129Q500 147 479 130Z','M419 129Q434 140 453 130 M481 130Q501 140 517 129'],
 ['#cc7145','M804 129C811 95 847 91 854 124Q850 146 825 144Q809 140 804 129Z','M806 128Q824 143 853 124l4-3'],
 ['#aa5b30','M1049 118l43-10-4 15-32 1Z M1106 110l46 5-9 8-32-2Z','M1051 118q21 6 39-3 M1109 114q16 7 38 2'],
 ['#884327','M88 453Q118 433 145 465Q113 477 88 453Z M187 465Q211 432 242 451Q221 475 187 465Z','M91 453Q116 472 142 464 M190 463Q216 472 239 451'],
 ['#bc6439','M496 431Q505 402 528 415Q534 436 496 431Z','M498 429Q515 434 528 419'],
 ['#bb6d47','M732 442l27-10 21 5-16 9-27-1Z M805 432l25-2 20 11-37 3Z','M736 441l23 1 17-5 M809 437l14 4 20-3'],
 null,
 ['#ce733d','M102 734Q131 714 151 737Q131 739 102 734Z M179 737Q196 714 224 733L179 737Z','M105 733Q128 730 147 736 M182 736Q202 729 221 732'],
 ['#d7834c','M424 751Q453 733 474 766Q441 790 424 751Z M496 767Q515 736 537 748Q532 786 496 767Z','M426 752Q443 775 471 765 M499 765Q522 774 534 749'],
 ['#c67a53','M732 756l50 4 5 15-48-4Z M809 763l45-8-4 15-42 5Z','M735 764q23 9 48 6 M811 770q24 2 41-7'],
 ['#8f5036','M1041 736l47-6-2 14-33 1Z M1130 735q21-18 42 2l-9 12-23-1Z','M1049 740q22 5 38-3 M1132 738q18 8 36 1'],
 ['#ee9058','M96 1068Q123 1050 146 1080Q118 1088 96 1068Z M182 1080Q201 1051 230 1068Q208 1088 182 1080Z','M99 1069Q120 1084 143 1078 M185 1078Q207 1085 227 1068']
];
// 嘴角的方向、唇形和露齿程度来自各自的静态表情。笑着露齿的人物只动下唇和舌头。
const keeperMouths=[
 ['M144 188Q172 204 201 186Q197 204 172 204Q154 204 144 188Z','M155 198Q166 185 177 192Q188 188 194 196Q176 206 155 198Z'],
 ['M458 209Q469 196 482 208Q478 216 459 211Z','M463 211q7-5 14 0Z'],
 ['M778 199Q799 178 813 197Q807 201 797 202Z','M787 199q9-7 19 0Z'],
 ['M1085 187Q1101 179 1118 186Q1106 197 1085 187Z','M1092 189q8-4 17 0Z'],
 ['M130 511Q155 508 167 511L209 507Q173 541 130 511Z','M148 520Q165 510 190 518Q164 529 148 520Z'],
 ['M441 496Q478 504 520 489Q492 521 441 496Z','M462 504Q479 492 505 499Q485 511 462 504Z'],
 ['M778 518Q802 502 824 497L821 511Q805 509 778 518Z','M799 510l16-7 3 5Z'],
 null,
 ['M113 790Q164 846 216 790Q206 830 163 825Q132 826 113 790Z','M132 807Q149 792 166 801Q184 795 201 807Q172 826 132 807Z'],
 ['M481 837Q490 830 499 836Q492 850 481 837Z','M486 841q6-5 9-1Z'],
 ['M773 840Q795 833 817 840Q801 849 773 840Z','M785 843l11-3 10 3Z'],
 ['M1052 816Q1109 776 1170 812Q1118 804 1052 816Z','M1092 808q20-9 36-2Z'],
 ['M132 1114Q163 1121 195 1113Q170 1143 132 1114Z','M150 1125Q162 1117 180 1123Q165 1131 150 1125Z']
];
function faceArt(id){
 const eyes=keeperEyes[id];
 if(!eyes){
  return [1077.5,1134.4].map(cx=>`<g transform="translate(${cx} 462.3)">
   <circle fill="#101a1e" r="9"/>
   <g class="portLamp"><circle r="15" fill="#00ffd2" opacity=".09"/><circle r="7.6" fill="#2dfddd"/><circle r="4" fill="#affff2"/></g></g>`).join('')+
   '<g transform="translate(1106 486)"><g class="portVoice" stroke="#72ffdf" stroke-width="4" stroke-linecap="round"><path d="M-14 0v3M-7 -4v11M0 -7v16M7 -4v11M14 0v3"/></g></g>'
 }
 const [color,lid,lash]=eyes,[gap,tongue]=keeperMouths[id];
 return `<g class="portLid"><path fill="${color}" d="${lid}"/>
   <path d="${lash}" fill="none" stroke="#321917" stroke-width="3.1" stroke-linecap="round"/></g>
  <g class="portVoice"><path d="${gap}" fill="#40191a"/>
   <path d="${tongue}" fill="#bd5540"/></g>`
}
function shopDetails(id){
 // 玉坠、流苏和渔灯各自绕悬点运动，面部和背景始终保持原位。
 const swing=(x,y,col,tassel=false)=>`<g transform="translate(${x} ${y})"><g class="portPendant">
  <path stroke="#dba44c" stroke-width="2.4" d="M0 0v10"/><circle r="3.8" cy="5" fill="#ffcd62"/>
  <path fill="${col}" d="${tassel?'M-4 10h8l5 34 -7 -3 -3 5 -6 -3Z':'M0 8 7 21 0 29 -7 21Z'}"/>
  <path fill="#fff4ab" opacity=".65" d="M-1 10v13l-3-4Z"/></g></g>`;
 const glint=(x,y)=>`<g transform="translate(${x} ${y})"><path class="portGlint" fill="#fff9c3" d="M0 -13 2 -2 11 0 2 2 0 13 -2 2 -11 0 -2 -2Z"/></g>`;
 const flame=(x,y)=>`<g transform="translate(${x} ${y})"><g class="portFlame" fill="#ffb437"><circle r="26" opacity=".24"/><circle r="16" opacity=".43"/><circle r="8" fill="#fff3af"/></g></g>`;
 switch(id){
  case 0:return flame(33,40)+glint(207,148)+swing(60,222,'#b72c1c');
  case 1:return flame(345,45);
  case 2:return glint(914,64)+swing(726,215,'#59d4c6');
  case 3:return swing(991,150,'#ce4924',true)+glint(1186,168);
  case 4:return swing(77,561,'#35c6bc')+swing(251,566,'#35c6bc')+flame(297,370);
  case 5:return glint(423,374);
  case 6:return glint(721,382);
  case 7:return glint(1140,399);
  case 8:return flame(264,686);
  case 9:return swing(404,864,'#efb643')+swing(531,864,'#efb643')+flame(605,687);
  case 10:return swing(708,763,'#ca3020',true)+glint(717,719);
  case 11:return glint(1144,707)+flame(1003,648);
  case 12:return flame(23,985)
 }
}
function shopPortrait(shop){
 const id=shop.portrait,col=id%4,row=Math.floor(id/4),side=1254/4;
 const air=id===7?'bubble':id===1||id===12?'snowflake':'ember';
 const motes=[8,17,87,93].map((x,i)=>`<i style="left:${x}%;animation-delay:-${i*1.31}s;animation-duration:${4.6+i*.7}s"></i>`).join('');
 return `<span class="keeperPic ${air}" data-portrait="${id}" role="img" aria-label="${shop.keeper}">
  <span class="keeperSheet" style="background-position:${100*col/3}% ${100*row/3}%;--interval:${[5.2,4.4,3.1,6.3,4.1,3.6,5.6,4,5.1,3.25,6,4.8,4.3][id]}s">
   <svg viewBox="${col*side} ${row*side} ${side} ${side}" preserveAspectRatio="none" aria-hidden="true">${faceArt(id)}${shopDetails(id)}</svg>
  </span>${motes}</span>`
}
// 每家店各自轮换闲聊和消息，翻商品页不会重新抽取。
const shopChats=new Map();
function keeperLine(shop,advance=false){
 const r=State.E.region,stock=FishTrade.orders[r+1],bonus=FishTrade.extra;
 let chat=shopChats.get(shop);
 if(!chat){
  chat={step:Math.random()<.3?1:0,fish:Math.floor(Math.random()*stock.length),tip:Math.floor(Math.random()*8)};
  shopChats.set(shop,chat)
 }else if(advance)chat.step++;
 const n=chat.step;
 if(n%2===0)return shop.lines[(n/2+Math.floor(n/6))%shop.lines.length];
 const turn=Math.floor(n/2);
 if(turn%3===0){
  const name=stock[(chat.fish+turn/3)%stock.length];
  const f=species.find(f=>f.name===name);
  return f.reward?name+'放回水里，我多奖'+bonus+'%。':
   ['灶上缺','今儿收','灯塔那头要','船上缺','午饭就等','伙计们馋','帮我找','捎条','醒了想吃','码头要','今晚缺','给我留','炉子上缺'][r+1]+name+'，多给你'+bonus+'%。'
 }
 const bag=State.P.basket.filter(f=>!f.trial);
 if(turn%3===2&&bag.length){
  const f=bag[Math.floor(turn/3)%bag.length],sp=species[f.id];
  const item=sp.name+'（'+f.kg+'kg）';
  const here=FishTrade.quote(f,r),dest=FishTrade.orders.findIndex(row=>row.includes(sp.name))-1;
  const best=FishTrade.quote(f,dest);
  if(best>here)return item+'，'+(dest<0?'旧日湖':waters[dest].site)+(sp.reward?'放流奖':'出')+best+'鱼币。';
  return item+'，我这儿'+(sp.reward?'放流奖':'给')+here+'鱼币。'
 }
 const pool=fishPool(),local=species[pool[Math.floor(turn/3)%pool.length]];
 const wanted=pool.map(i=>species[i]).filter(f=>trophyBaits[f.name]);
 if(wanted.length&&turn%3===2){
  const sp=wanted[Math.floor(turn/3)%wanted.length],bait=trophyBaits[sp.name];
  return sp.name+'想钓巨物，得挂'+baitNames[bait]+'。'+cutSourceHint(bait)+'，在渔网里就能做。'
 }
 const tips=[
 '普通鱼中型算1.2倍，大型算1.8倍。',
 '巨物卖三倍，放流奖励算四倍。',
 '漂轻轻一抖先别提，等水花起来。',
 '线绷红了，逆时针松点，别跟鱼硬拽。',
 '鱼回头了，顺时针摇轮，趁机收线。',
 '小鱼放得多了，大鱼也敢来了。',
 '买机票前，记得留一份回程钱。',
 '摩擦片热了，放点线，让它缓缓。',
 '大钩也会闹小鱼。没吞进去，别急着提。',
 '看钩门挑鱼，看钩条扛劲。可别看反了。',
 '怕鱼一冲就断线？试试牛筋面。'
 ];
 if(turn%3===2)return local.name+'爱吃'+baitNames[local.bait]+'，带点去。';
 return tips[(chat.tip+Math.floor(turn/3))%tips.length]
}
function shopSign(shop){
 const site=Travel.airport(State.E.region).site;
 return `<button class="shopScene" data-act="talk" style="--room:${shop.portrait%4*100/3}% ${Math.floor(shop.portrait/4)*100/3}%" aria-label="和${shop.keeper}交谈">
  ${shopPortrait(shop)}<span class="oilLamp" aria-hidden="true"></span><span class="shopStory">
   <span class="storeSite">${icon('pin')}${site}</span>
   <strong class="shopName">${shop.name}</strong>
   <span class="merchantName">${shop.keeper}<svg viewBox="0 0 24 20" aria-hidden="true"><path fill="currentColor" d="M2 1h20v14H9l-5 4v-4H2Z"/><path stroke="#14323d" stroke-width="2.5" d="M6 8h2m3 0h2m3 0h2"/></svg></span>
   <span class="keeperWords" aria-live="polite">${keeperLine(shop)}</span>
  </span></button>`
}
function keeperTalk(purchase=false){
 const head=$('panel').querySelector('.shopScene');
 if(!head||page!=='shop')return;
 const shop=localShop();
 head.querySelector('.keeperWords').textContent=purchase?shop.thanks:keeperLine(shop,true);
 // 单次说话，快速再点从新的台词开始。浏览商品不会重建头像。
 for(const node of head.querySelectorAll('.portVoice,.portLamp,.keeperWords')){
  for(const animation of node.getAnimations?.()||[])if(animation.animationName?.startsWith('portSay')){animation.currentTime=0;animation.play()}
 }
}

// 正面肖像共用 4×4 图集。坐标基于原画 1254×1254 的视口，眼罩一侧没有眼睑。
// 眼中心 x、第二只眼 x、高度、半宽、眼皮色、嘴中心 x/y 和口宽。
const facePoints=[
 [129,195,132,18,'#ef9b60',163,177,44],
 [439,495,119,18,'#bf6539',469,169,36],
 [817,null,123,20,'#f19b69',788,170,43],
 [1070,1127,119,18,'#c7753d',1098,165,40],
 [127,196,441,21,'#954b32',162,487,46],
 [441,502,421,17,'#a95430',472,465,40],
 [758,822,437,20,'#e99464',791,486,47],
 null,
 [130,191,732,18,'#bb6235',161,772,53],
 [441,506,749,21,'#e58b54',475,798,42],
 [762,822,746,18,'#e58f52',792,797,41],
 [1070,1135,733,19,'#b56035',1106,780,49],
 [127,195,1067,21,'#d6784b',162,1114,44]
];
function faceArt(id){
 const points=facePoints[id];
 if(!points){
  return [1077.5,1134.4].map(cx=>`<g transform="translate(${cx} 462.3)">
   <circle fill="#101a1e" r="9"/>
   <g class="portLamp"><circle r="15" fill="#00ffd2" opacity=".09"/><circle r="7.6" fill="#2dfddd"/><circle r="4" fill="#affff2"/></g></g>`).join('')+
   '<g transform="translate(1106 486)"><g class="portVoice" stroke="#72ffdf" stroke-width="4" stroke-linecap="round"><path d="M-14 0v3M-7 -4v11M0 -7v16M7 -4v11M14 0v3"/></g></g>'
 }
 const [a,b,y,w,color,x,my,width]=points;
 const lids=[a,b].filter(Boolean).map(cx=>`<g transform="translate(${cx} ${y}) scale(${cx<x?1:-1} 1)">
  <g class="portLid">
   <path fill="${color}" d="M-${w+3} -7Q0 -13 ${w} -6l2 9 -6 5h-${w*1.45}l-9-5Z"/>
   <path fill="#291312" d="M-${w} -2Q-3 8 ${w} 3Q-5 13 -${w} -2Z"/>
  </g></g>`).join('');
 const mouth=`<g transform="translate(${x} ${my}) scale(${width/42} 1)">
   <g class="portVoice">
    <path d="M-21 -1Q0 1 21 -1Q16 10 1 11Q-14 11 -21 -1Z" fill="#411c1b"/>
    <path d="M-11 8Q-1 4 10 8Q-1 13 -11 8Z" fill="#bc5540"/>
    <path d="M-18 0Q0 1 18 0L14 3H-14Z" fill="#ffe5be"/>
   </g></g>`;
 return lids+mouth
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
  case 0:return flame(33,40)+glint(187,142)+swing(94,198,'#b72c1c');
  case 1:return flame(345,45);
  case 2:return glint(914,64)+swing(730,180,'#59d4c6');
  case 3:return swing(997,137,'#ce4924',true)+glint(1184,134);
  case 4:return swing(96,536,'#35c6bc')+swing(221,536,'#35c6bc')+flame(297,370);
  case 5:return glint(420,363);
  case 6:return glint(716,379);
  case 7:return glint(1140,399);
  case 8:return flame(264,686);
  case 9:return swing(410,834,'#efb643')+swing(536,834,'#efb643')+flame(605,687);
  case 10:return swing(703,750,'#ca3020',true)+glint(717,719);
  case 11:return glint(1090,895)+flame(1003,648);
  case 12:return flame(23,985)
 }
}
function shopPortrait(shop){
 const id=shop.portrait,col=id%4,row=Math.floor(id/4),side=1254/4;
 const air=id===7?'bubble':id===1||id===12?'snowflake':'ember';
 const motes=[8,17,87,93].map((x,i)=>`<i style="left:${x}%;animation-delay:-${i*1.31}s;animation-duration:${4.6+i*.7}s"></i>`).join('');
 return `<span class="keeperPic ${air}" data-portrait="${id}" role="img" aria-label="${shop.keeper}">
  <span class="keeperSheet" style="background-position:${100*col/3}% ${100*row/3}%;--interval:${4.2+(id%4)*.37}s">
   <svg viewBox="${col*side} ${row*side} ${side} ${side}" preserveAspectRatio="none" aria-hidden="true">${faceArt(id)}${shopDetails(id)}</svg>
  </span>${motes}</span>`
}
function shopSign(shop){
 const site=Travel.airport(State.E.region).site;
 return `<button class="shopScene" data-act="talk" style="--enamel:${shop.color}" aria-label="和${shop.keeper}交谈">
  ${shopPortrait(shop)}<span class="shopStory">
   <span class="storeSite">${icon('pin')}${site}</span>
   <strong class="shopName">${shop.name}</strong>
   <span class="merchantName">${shop.keeper}<svg viewBox="0 0 24 20" aria-hidden="true"><path fill="currentColor" d="M2 1h20v14H9l-5 4v-4H2Z"/><path stroke="#14323d" stroke-width="2.5" d="M6 8h2m3 0h2m3 0h2"/></svg></span>
   <span class="keeperWords" aria-live="polite">${shop.lines[0]}</span>
  </span></button>`
}
function keeperTalk(purchase=false){
 const head=$('panel').querySelector('.shopScene');
 if(!head||page!=='shop')return;
 const shop=localShop();
 let n=Number(head.dataset.line||0);
 if(!purchase)head.dataset.line=n=(n+1)%shop.lines.length;
 head.querySelector('.keeperWords').textContent=purchase?shop.thanks:shop.lines[n];
 // 单次说话，快速再点从新的台词开始。浏览商品不会重建头像。
 for(const node of head.querySelectorAll('.portVoice,.portLamp,.keeperWords')){
  for(const animation of node.getAnimations?.()||[])if(animation.animationName?.startsWith('portSay')){animation.currentTime=0;animation.play()}
 }
}

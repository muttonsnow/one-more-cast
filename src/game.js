// game.js — 组装层：创建战斗引擎与规则引擎，用 fx 把两者和界面层接在一起，
// 并给输入/菜单/测试里的旧名字保留同名薄委托。加载顺序上排在规则与界面模块之后、启动入口之前。
const Fight=createFight({
 inPage:()=>!!page,
 handsOff:()=>!finger&&!reelFinger,
 clearControls,buzz,toast,qteHUD,battleHUD,
 phase:(p,limit)=>Rules.phase(p,limit),
 releaseLine:msg=>Rules.releaseLine(msg),
 land:()=>Rules.land(),
 landDirect:()=>Rules.landDirect(),
 waitFish:()=>Rules.waitFish(),
 fishPool:()=>Rules.fishPool(),
 makeFish:(id,min)=>Rules.makeFish(id,min),
 audio:n=>audio.play(n),
 hideToast:()=>{$('toast').hidden=true},
});
const Rules=createRules({
 inPage:()=>!!page,
 now:()=>T,
 clearControls,buzz,toast,
 sync,showClimate,showCue,showEscape,showLanded,openPage,offerTraits,
 audio:n=>audio.play(n,n==='land'?State.S.fish?.kg:undefined),
 hideToast:()=>{$('toast').hidden=true},
 refreshBack:()=>{refreshBack=true},
 fight:()=>Fight,
});
// ---- 薄委托：输入层、菜单动作、存档/测试脚本仍按这些名字调用 ----
function enter(){return Rules.enter(...arguments)}
function resetState(){return Rules.resetState(...arguments)}
function phase(){return Rules.phase(...arguments)}
function weather(){return Rules.weather(...arguments)}
function fishPool(){return Rules.fishPool()}
function chooseFish(b){return Rules.chooseFish(b)}
function makeFish(){return Rules.makeFish(...arguments)}
function cast(){return Rules.cast()}
function waitFish(){return Rules.waitFish()}
function approach(){return Rules.approach()}
function takeFloat(){return Rules.takeFloat()}
function liftRod(){return Rules.liftRod()}
function releaseLine(){return Rules.releaseLine(...arguments)}
function land(){return Rules.land()}
function landDirect(){return Rules.landDirect()}
function keep(){return Rules.keep()}
function tick(dt){return Rules.tick(dt)}
function beginBite(){return Fight.beginBite()}
function moveQTE(dt){return Fight.moveQTE(dt)}
function tapQTE(){return Fight.tapQTE()}
function hookDamage(power){return Fight.hookDamage(power)}
function strike(){return Fight.strike(...arguments)}
function finishLift(){return Fight.finishLift()}
function moveRod(x){return Fight.moveRod(x)}
function pushLine(power){return Fight.pushLine(power)}
function beginLift(){return Fight.beginLift()}
function tickFight(dt){return Fight.tickFight(dt)}
function fishLoad(f){return Fight.fishLoad(f)}
function missBite(reason){return Fight.missBite(reason)}

// main.js — 启动入口：窗口级生命周期事件、首屏布局与第一帧。加载顺序上必须排在最后。
document.addEventListener('visibilitychange',()=>{clearControls();lastFrame=-1;if(document.hidden){Rules.saveHand();audio.sleep()}else{resumeScene();audio.init()}});
window.addEventListener('pageshow',e=>{if(e.persisted){clearControls();resumeScene()}});
window.addEventListener('resize',()=>{clearControls();sizeScene()});
document.addEventListener('contextmenu',e=>e.preventDefault());
if(!Travel.airport(State.P.region))State.P.region=-1;
window.addEventListener('pagehide',Rules.saveHand);
sizeScene();enter(0,undefined,State.P.region);Rules.resumeHand();
if(State.P.lakeLesson==='new')LakeLesson.start();
requestAnimationFrame(drawFrame);

// motion.js — 浮漂下沉曲线与提竿节奏的纯数学，不依赖任何状态容器。
// 规则层（game.js 的等鱼/咬钩计时）与表现层（art.js 的漂尾）共用同一组关键点。
const Motion = (() => {
 // Share the two low points between the antenna, its wake and the sound.
 const dipBeats = [.17, .535];
 function floatDip(s) {
  if (s.phase === 'submerged' || s.phase === 'bite') return 1;
  if (s.phase === 'waiting') return (s.resurface || 0) * clamp(1 - s.age / .26) ** 2;
  if (s.phase !== 'approach') return 0;
  const u = clamp(s.age / s.limit);
  const dip = (center, width) => Math.sin(Math.PI * clamp((u - center) / width + .5)) ** 2;
  if (!s.willBite) return .21 * dip(.47, .82);
  return .38 * dip(dipBeats[0], .30) + .61 * dip(dipBeats[1], .33) + clamp((u - .79) / .21) ** 1.65
 }
 return { dipBeats, floatDip };
})();

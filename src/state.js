// state.js — 存档（State.P）、本次下竿（State.E）与当前一轮操作（State.S）的唯一持有者。
// 只负责数据的生命周期与持久化；规则在 game.js / fight.js，界面在各 UI 模块。
// 约定：State.S 对象身份保持不变，resetState 原地清空后重填，供战斗引擎长期引用。
const State = (() => {
 // gear 存四个槽位装着的部件 id（空串=基础件兜底）；parts 是背包里备用的部件 id 列表。
 const blank = () => ({
  coins: 100, stock: [0, 4, 2, 1], bait: 0,
  bag: { '麦粉': 3, '玉米粉': 2, '虾粉': 1, '秘制香料': 0, '韧线纤维': 0, '润滑油': 0, '鱼骨': 0, '羽毛': 0, '软木': 0 },
  drag: 2, gear: { float: '', hook: '', spool: '', pad: '' }, parts: [],
  basket: [], records: {}, total: 0, muted: false, showStamina: true, gridV: 2
 });
 const store = { P: blank(), S: {}, E: null, saveOK: true };
 try {
  const p = JSON.parse(localStorage.getItem('lake-v3'));
  if (p && Array.isArray(p.basket) && p.bag && p.stock) {
   const merged = { ...store.P, ...p, bag: { ...store.P.bag, ...p.bag }, gear: { ...store.P.gear, ...(p.gear || {}) }, parts: Array.isArray(p.parts) ? p.parts.filter(id => parts[id] && parts[id].tier > 0) : [] };
   // 旧存档迁移：竹节竿→韧线中杯、细刃钩→细刃小钩（只搬一次，之后不再保留旧字段）。
   if (!p.gear) {
    if (p.rod && !merged.gear.spool) merged.gear.spool = 'spoolB';
    if (p.hook && !merged.gear.hook) merged.gear.hook = 'hookA';
   }
   delete merged.rod; delete merged.hook;
   store.P = merged;
  }
 } catch { store.saveOK = false }
 return {
  get P() { return store.P }, set P(v) { store.P = v },
  get S() { return store.S },
  get E() { return store.E }, set E(v) { store.E = v },
  get saveOK() { return store.saveOK }, set saveOK(v) { store.saveOK = v },
  blank,
  save() { try { localStorage.setItem('lake-v3', JSON.stringify(store.P)) } catch { store.saveOK = false } },
  has: i => store.E.perks.includes(i),
  current: () => store.S.phase,
 };
})();

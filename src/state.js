// state.js — 存档（State.P）、本次下竿（State.E）与当前一轮操作（State.S）的唯一持有者。
// 只负责数据的生命周期与持久化；规则在 game.js / fight.js，界面在各 UI 模块。
// 约定：State.S 对象身份保持不变，resetState 原地清空后重填，供战斗引擎长期引用。
const State = (() => {
 const blank = () => ({ coins: 100, stock: [0, 4, 2, 1], bait: 0, bag: { '麦粉': 3, '玉米粉': 2, '虾粉': 1, '秘制香料': 0, '韧线纤维': 0, '润滑油': 0 }, rod: 0, hook: 0, drag: 2, basket: [], records: {}, total: 0, muted: false, showStamina: true, gridV: 2 });
 const store = { P: blank(), S: {}, E: null, saveOK: true };
 try {
  const p = JSON.parse(localStorage.getItem('lake-v3'));
  if (p && Array.isArray(p.basket) && p.bag && p.stock) store.P = { ...store.P, ...p };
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

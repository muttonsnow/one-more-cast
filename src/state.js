// state.js — 存档（State.P）、本次下竿（State.E）与当前一轮操作（State.S）的唯一持有者。
// 只负责数据的生命周期与持久化；规则在 game.js / fight.js，界面在各 UI 模块。
// 约定：State.S 对象身份保持不变，resetState 原地清空后重填，供战斗引擎长期引用。
const State = (() => {
 // rod 存当前拿着的钓竿 id（默认姜太公之杆）；gear 存手竿四个槽位装着的部件 id（空串=基础件兜底）；parts 是背包里备用的部件 id 列表。
 const blank = () => ({
  carry:{bag:'moss',basket:'reed'}, coins: 100, region: -1, lakeLesson:'new', stock: [0, 4, 2, 1, 0, 0, 0, 0, 0], bait: 0,
  bag: { '麦粉': 3, '玉米粉': 2, '虾粉': 1, '秘制香料': 0, '韧线纤维': 0, '润滑油': 0, '鱼骨': 0, '羽毛': 0, '软木': 0 },
  drag: 2, rigs:{rod:profile()}, handKey:"rod", unlocks:{}, rod: "hand", gear: { float: '', hook: '', spool: '', pad: '' }, parts: [],
  smallReleased:0, basket: [], records: {}, lightestKg: {}, bestCm: {}, total: 0, muted: false, showStamina: true, showEnergy: true, gridV: 2, qteSpeed: 1
 });
 const store = { P: blank(), S: {}, E: null, saveOK: true };
 try {
  const p = JSON.parse(localStorage.getItem('lake-v3') ?? localStorage.getItem('lake-rig-prototype-v1'));
  if (p && Array.isArray(p.basket) && p.bag && p.stock) {
   const merged = { ...store.P, ...p, bag: { ...store.P.bag }, gear: { ...store.P.gear }, parts: [] };
   // 旧存档不强制教学，仍可从旧日湖航图主动开始。
   merged.lakeLesson=['new','skip','done'].includes(p.lakeLesson)?p.lakeLesson:'skip';
   merged.smallReleased=Number.isInteger(p.smallReleased)?Math.max(0,Math.min(15,p.smallReleased)):0;
   // 只恢复现有材料与对应槽位的配件，避免旧存档里的重复物品挤满网格。
   for (const key of Object.keys(merged.bag)) {
    const n = p.bag[key];
    if (Number.isSafeInteger(n) && n >= 0) merged.bag[key] = n;
   }
   for (const {key} of partSlots) {
    const id = p.gear?.[key], part = parts[id];
    if (typeof id === 'string' && part?.slot === key && part.tier > 0) merged.gear[key] = id;
   }
   // 旧存档迁移：旧的数字 rod 档位 → 韧线中杯、细刃钩 → 细刃小钩（只搬一次，之后不再保留旧字段）。
   if (!p.gear) {
    if (p.rod && !merged.gear.spool) merged.gear.spool = 'spoolB';
    if (p.hook && !merged.gear.hook) merged.gear.hook = 'hookA';
   }
   // 新字段 rod 存钓竿 id（bamboo/hand）；旧存档的数字 rod 或未知值一律回落到默认的姜太公之杆。
   if (typeof p.rod !== 'string' || !rods[p.rod]) merged.rod = rodDefault;
   delete merged.hook;
   const equipped=[...readRigs(merged,p)];
   if (Array.isArray(p.parts)) merged.parts = [...new Set(p.parts)].filter(id =>
    typeof id === 'string' && parts[id]?.tier > 0 && !equipped.includes(id));
   if (!merged.slots || typeof merged.slots !== 'object' || Array.isArray(merged.slots)) merged.slots = {};
   merged.basket = p.basket.filter(f => f && Number.isInteger(f.id) && species[f.id] &&
    Number.isFinite(f.kg) && f.kg > 0 && Number.isFinite(f.price) && f.price >= 0);
   merged.stock = store.P.stock.map((n,i) => Number.isSafeInteger(p.stock?.[i]) && p.stock[i]>=0 ? p.stock[i] : n);
   if(!p.rigs&&((p.sampleMask|p.streamFit|p.lakeFit)&32)){merged.stock[4]+=5;if(p.rod==='hand'&&(p.sampleMask&32))merged.bait=4}
   if (!Number.isInteger(merged.bait) || !merged.stock[merged.bait]) merged.bait = 0;
   merged.records = Object.fromEntries(Object.entries(p.records || {}).filter(([id,kg]) =>
    Number.isInteger(+id) && species[id] && Number.isFinite(kg) && kg > 0));
   // 保留旧档的解锁与最重纪录，缺失的最轻、最长纪录由下次钓获建立。
   merged.lightestKg = {};
   merged.bestCm = {};
   for (const [id,kg] of Object.entries(merged.records)) {
    const low=p.lightestKg?.[id];
    if (Number.isFinite(low) && low>0 && low<=kg) merged.lightestKg[id]=low;
    const cm=p.bestCm?.[id];
    if (Number.isInteger(cm) && cm===fishCm({id,kg,cm})) merged.bestCm[id]=cm;
   }
   // 控制台 QTE 转速倍率：1 = 原速，0.1–5；旧存档或非法值回落到 1。
   merged.qteSpeed = Number.isFinite(p.qteSpeed) && p.qteSpeed >= .1 && p.qteSpeed <= 5 ? p.qteSpeed : 1;
   store.P = merged;
  }
 } catch { store.saveOK = false }
 return {
  get P() { return store.P }, set P(v) { store.P = v },
  get S() { return store.S },
  get E() { return store.E }, set E(v) { store.E = v },
  get saveOK() { return store.saveOK }, set saveOK(v) { store.saveOK = v },
  // 控制台指定的目标只在当前游戏会话内有效，换图和重新抛竿不清空。
  targetFish: null,
  blank,
  save() { try { localStorage.setItem('lake-v3', JSON.stringify(store.P)) } catch { store.saveOK = false } },
  has: i => store.E.perks.includes(i),
  current: () => store.S.phase,
 };
})();

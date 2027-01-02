// data.js — 静态玩法数据：稀有度、鱼饵名、钓点、强化词条、卸力档位与钓竿四部件。只读。
// 围网只限制总条数。每页仍按鱼的体重和体型占格。
const NET_CAPACITY = 96;
const rarity = ['常见', '少见', '稀有', '传说'], baitNames = ['麦香饵', '玉米饵', '鲜虾饵', '活饵','麦雪','醉谷','血潮','鱼块','虾肉'];
// 真口漂相（四种）：weight 为出现权重；window 为读口窗口倍率（顿口短、黑漂最长）；
// dip 为浮漂下沉量（负数=送漂上浮，1=整支没入）；drift 为走漂时的横向漂移。
const biteKinds = {
 dun: { name: '顿口', weight: 36, window: .55, dip: .55, drift: 0, cue: '顿口！点水面提竿' },
 hei: { name: '黑漂', weight: 30, window: 1, dip: 1, drift: 0, cue: '黑漂！点水面提竿' },
 song: { name: '送漂', weight: 17, window: .8, dip: -.55, drift: 0, cue: '送漂！点水面提竿' },
 xie: { name: '走漂', weight: 17, window: .85, dip: .85, drift: .055, cue: '走漂！点水面提竿' }
};
// 假口（没鱼，拉杆只会空竿）：试饵轻顿 / 蹭线急沉急回 / 小杂鱼急点。
const falseKinds = { nibble: { weight: 40 }, scratch: { weight: 30 }, jitter: { weight: 30 } };
function pickKind(table, rnd = Math.random) {
 const keys = Object.keys(table), total = keys.reduce((a, k) => a + table[k].weight, 0);
 let n = rnd() * total;
 return keys.find(k => (n -= table[k].weight) < 0) || keys[0]
}
// 卸力档位：cap 为鱼把线拉过此张力时线杯开始打滑、自动出线的上限。
// 越松出线越多但更护线；越紧出线少、张力更高，猛冲时硬收线更容易断线。
const dragLevels = [
 { name: '松', cap: 42 },
 { name: '偏松', cap: 52 },
 { name: '适中', cap: 62 },
 { name: '偏紧', cap: 74 },
 { name: '紧', cap: 86 }
];
const dragDefault = 2;
// 钓竿四部件：漂座（浮漂·读口）、钩位（钓钩·刺鱼持鱼）、线杯（线圈·线强余量）、轮盖里的摩擦片（泄力手感）。
// 槽位空着时用 0 号基础件兜底；gain/cost 用于商店与制作台的文字说明，装配台改为图形化指标 partBars。
// look 是外观参数：漂尾长度/粗细/配色、钩门大小/线径、线杯满线厚/线色、垫片颜色、收放线音高。
const partSlots = [
 { key: 'float', name: '漂座', icon: 'bobber' },
 { key: 'hook', name: '钩位', icon: 'hook' },
 { key: 'spool', name: '线杯', icon: 'reel' },
 { key: 'pad', name: '摩擦片', icon: 'gear' }
];
const parts = {
 float0: { slot: 'float', name: '基础漂', tier: 0, source: '基础件', gain: '兜底不占背包，随时能钓', cost: '普通漂尾，读口与窗口都没加成', window: 0, chance: 0, look: { tip: 27, tailW: 2.3, c1: '#ffb347', c2: '#fff8d7' } },
 floatA: { slot: 'float', name: '听风漂', tier: 1, source: '商店', gain: '漂尾细长，提竿窗口 +0.35 秒', cost: '浪里漂相乱，咬钩率 −4%', window: .35, chance: -4, look: { tip: 34, tailW: 1.7, c1: '#53e9cd', c2: '#fff194', slim:true } },
 floatB: { slot: 'float', name: '半颗橘子', tier: 1, source: '商店', gain: '提竿窗口 +0.18 秒', cost: '漂尾中粗，轻口时咬钩率 −1%', window: .18, chance: -1, look: { tip: 25, tailW: 2.8, c1: '#ff912d', c2: '#ffea89', round:true } },
 floatC: { slot: 'float', name: '夜猫眼', tier: 2, source: '大鱼掉落', gain: '漂尾粗壮夜光，咬钩率 +6%', cost: '漂身重钝，提竿窗口 −0.18 秒', window: -.18, chance: 6, look: { tip: 22, tailW: 3.6, c1: '#b7f56a', c2: '#254a20', glow: true } },
 hook0: { slot: 'hook', name: '普通钩', tier: 0, source: '基础件', gain: '兜底不占背包，入口轻', cost: '钩条一般，4 kg 以上大鱼易拉直', chance: 0, qte: 0, dmg: 0, rating: 4, slack: 0, look: { form:'standard', scale: 1, wire: 1.5 } },
 hookA: { slot: 'hook', name: '蚊子牙', tier: 1, source: '商店', gain: '入口轻，咬钩率 +9%', cost: '钩条细，超过 3 kg 的鱼容易拉直', chance: 9, qte: .006, dmg: 0, rating: 3, slack: .08, look: { scale: .82, wire: 1.15, tint:'#a1e6fa', form:'midge' } },
 hookB: { slot: 'hook', name: '弯月钩', tier: 1, source: '商店', gain: '提竿绿区宽 12%，补竿更从容', cost: '钩门中规中矩，咬钩率 −2%', chance: -2, qte: .018, dmg: 1, rating: 7, slack: 0, look: { scale: 1, wire: 1.55, tint:'#ffbb5e', form:'crescent' } },
 floatD: { slot:'float', name:'芦苇梢', tier:2, source:'商店', gain:'细芯长尾，提竿多 0.45 秒', cost:'咬钩 −7%', window:.45, chance:-7, look:{tip:39,tailW:1.5,c1:'#ff7785',c2:'#fff5a7',slim:true} },
 floatE: { slot:'float', name:'守夜灯', tier:2, source:'商店', gain:'夜光粗尾，夜间提竿多 0.3 秒', cost:'白天少 0.1 秒', window:-.1, nightBonus:.4, chance:0, look:{tip:29,tailW:3.3,c1:'#70e7ff',c2:'#403b77',glow:true} },
 hookC: { slot: 'hook', name: '海怪门牙', tier: 2, source: '大鱼掉落', gain: '只钓 ≥5 kg，耐拉 12 kg', cost: '咬钩 −6%', minKg:5, chance: -6, qte: -.006, dmg: 2, rating: 12, slack: -.04, look: { scale: 1.22, wire: 2, tint:'#ff8456', form:'twin' } },
 spool0: { slot: 'spool', name: '基础线杯', tier: 0, source: '基础件', gain: '标准容量，收线均衡', cost: '断线阈值无加成', line: 1, metres: 120, speed: 1, look: { full: 24.5, thin: 2.5, line: '#ffe9ae', coil: '#8a6a34', snd: 1 } },
 spoolA: { slot: 'spool', name: '半勺浪', tier: 1, source: '商店', gain: '出线轻快，收线速度 +12%', cost: '容量小，断线阈值 −15%', line: .85, metres: 90, speed: 1.12, look: { full: 21.5, thin: 2, line: '#f6f9df', coil: '#98a077', snd: 1.12 } },
 spoolB: { slot: 'spool', name: '潮汐罐', tier: 1, source: '商店', gain: '断线阈值 +10%', cost: '收线速度 −4%', line: 1.1, metres: 135, speed: .96, look: { full: 24.5, thin: 2.6, line: '#ffe9ae', coil: '#8a6a34', snd: .95 } },
 spoolC: { slot: 'spool', name: '无底壶', tier: 2, source: '大鱼掉落', gain: '断线阈值 +25%', cost: '收线速度 −10%', line: 1.25, metres: 150, speed: .9, look: { full: 26, thin: 2.8, line: '#dbe8b3', coil: '#6f6a3d', snd: .84 } },
 pad0: { slot: 'pad', name: '基础摩擦片', tier: 0, source: '基础件', gain: '兜底不占背包，偏松到偏紧三档通用', cost: '松不到头也紧不到头，用不了 松/紧 档', levels: [1, 2, 3], slip: 1, heat: 1, fade: .06, look: { color: '#b98a4e', snd: 1 } },
 padA: { slot: 'pad', name: '软饼片', tier: 1, source: '商店', gain: '出线顺滑，猛冲不顿（打滑出线 +15%）', cost: '片薄易热，久顶易过热（热衰减 −8%）', levels: [0, 1, 2], slip: 1.15, heat: 1.45, fade: .08, look: { color: '#d0855e', snd: .86 } },
 padB: { slot: 'pad', name: '锅巴片', tier: 1, source: '商店', gain: '耐热好，热衰减 −30%', cost: '出线略涩（打滑出线 −8%），只到 偏紧', levels: [1, 2, 3], slip: .92, heat: .7, fade: .045, look: { color: '#7d8c95', snd: 1.05 } },
 padC: { slot: 'pad', name: '龙鳞片', tier: 2, source: '大鱼掉落', gain: '能锁到 紧 86%，耐热（热衰减 −45%）', cost: '片硬不顺（打滑出线 −20%），最低只到 适中', levels: [2, 3, 4], slip: .8, heat: .55, fade: .03, look: { color: '#3d5566', snd: 1.18 } }
};
// 制作台配方：四件进阶配件用鱼获拆出的材料做（韧线纤维做线杯、润滑油做摩擦片、鱼骨/羽毛/软木做钩和漂）。
const partRecipes = {
 floatA: { mats: [['软木', 2], ['羽毛', 1]] },
 hookA: { mats: [['鱼骨', 2], ['羽毛', 1]] },
 spoolA: { mats: [['韧线纤维', 2]] },
 padA: { mats: [['润滑油', 2]] }
};
// 配件卡的图形化指标：每个槽位取关键读数，按同槽四件的取值范围折算成 1–5 格。
// 界面只画格子与颜色，不再写长句：比基础件高＝绿，比基础件低＝橙，持平＝灰。
const partMetrics = {
 float: [['读口', p => p.window], ['入口', p => p.chance], ['醒目', p => p.look.tailW]],
 hook: [['入口', p => p.chance], ['绿区', p => p.qte * 1000], ['承重', p => p.rating], ['刺鱼', p => p.dmg]],
 spool: [['线强', p => p.line], ['容量', p => p.metres], ['收线', p => p.speed]],
 pad: [['顺滑', p => p.slip], ['耐热', p => -p.heat - p.fade * 10]]
};
function partBars(p) {
 const base = basePart(p.slot), ids = Object.keys(parts).filter(id => parts[id].slot === p.slot);
 return partMetrics[p.slot].map(([k, get]) => {
  const vals = ids.map(id => get(parts[id])), lo = Math.min(...vals), hi = Math.max(...vals);
  const v = get(p), n = hi === lo ? 3 : Math.max(1, Math.min(5, Math.round(1 + 4 * (v - lo) / (hi - lo))));
  return { k, n, d: Math.sign(v - get(base)) };
 });
}
const traits = [
 ['聚鱼窝', '缩短等鱼时间，偏食鱼更容易咬钩。'],
 ['大鱼追食', '小鱼引来大鱼时，松手 1 秒换钓。'],
 ['强韧鱼线', '收线时张力增长减少 25%。'],
 ['黄金水色', '金色鲤鱼出现权重变为原来的 6 倍。'],
 ['顺滑线轮', '收线速度提高 25%。'],
 ['观漂心得', '咬钩时多留 1.2 秒提竿。'],
 ['丰收', '本钓点新钓到的鱼估价提高 30%。'],
 ['深水钓法', '更容易遇到体型大的鱼。']
];
// —— 钓竿：姜太公之杆，愿者上钩。
// 手竿带线轮与摩擦片，可装配件并进入遛鱼。rodNow() 在调用时读 State.P.rod ——
const rods = {
 bamboo: { key: 'bamboo', name: '姜太公之杆', reel: false, rig: false, bite: { every: 720 } },
 hand: { key: 'hand', name: '手竿', reel: true, rig: true, bite: null }
};
const rodDefault = 'bamboo';
function rodNow() { return State.S?.loanGear ? rods.hand : rods[State.P.rod] || rods[rodDefault] }
// —— 部件查询：全部在调用时读 State.P，空槽或无效存档一律回退到对应基础件 ——
const slotMeta = key => partSlots.find(s => s.key === key);
function basePart(slot) { return parts[slot + '0'] }
function gearPart(slot,gear=State.P.gear) {
 const id = ((gear || {})[slot]), p = parts[id];
 return p && p.slot === slot ? p : basePart(slot)
}
// 手竿四槽（装配台与提示用，不看当前拿着哪根竿）。
function handGear(gear=State.P.gear) { return { float: gearPart('float',gear), hook: gearPart('hook',gear), spool: gearPart('spool',gear), pad: gearPart('pad',gear) } }
// 当前生效的四件：竹竿不能装配件，一律用基础件兜底；手竿才吃装配加成。
function gearNow() {
 if(State.S?.loanGear)return State.S.loanGear;
 if (!rodNow().rig) return { float: basePart('float'), hook: basePart('hook'), spool: basePart('spool'), pad: basePart('pad') };
 return fittedGear(handGear())
}
function ownsPart(id) {
 const p = parts[id]; if (!p) return false;
 return Object.values(State.P.rigs).some(r=>Object.values(r.gear).includes(id)) || (State.P.parts || []).includes(id) || partSlots.some(s => (State.P.gear || {})[s.key] === id)
}
// 当前摩擦片能覆盖的卸力档位；不在覆盖范围里的存档档位就近落到允许档。
// 可传入指定四件套（装配台里编辑手竿时传 handGear()，不受当前拿着的竹竿影响）。
function dragLevelsFor(G) { return (G || gearNow()).pad.levels }
function dragIndex(G) {
 const L = dragLevelsFor(G), i = State.S?.loanGear?2:Math.round(State.P.drag ?? dragDefault);
 return L.includes(i) ? i : L.reduce((a, b) => Math.abs(b - i) < Math.abs(a - i) ? b : a, L[0])
}
function nextDragIndex() { const L = dragLevelsFor(), i = dragIndex(); return L[(L.indexOf(i) + 1) % L.length] }
// 收放线音高：线杯越深线越粗音越低，摩擦片越硬棘轮声越脆。
function gearSound() { const G = gearNow(); return { reel: G.spool.look.snd || 1, click: G.pad.look.snd || 1 } }
// 抛竿前的一句话提醒：竹竿给一句愿者上钩的说明；手竿只在搭配里出现明显冲突或取舍时给一句，均衡搭配保持安静。
function rigHintFor(G) {
 if(G.rod?.smallOnly)return G.hook.minKg>G.rod.max?'飞鱼竿需换小钩':'只钓不足 1 kg 的鱼 · 刺中即上岸';
 const mm = (G.line||models.line[0]).mm;
 const hard = G.pad.levels.includes(4), loose = G.pad.levels.includes(0);
 const lightLine = mm < .20, heavyLine = mm >= .28, lightHook = G.hook.rating <= 3, heavyHook = G.hook.rating >= 12;
 const dull = G.float.window+(G.float.nightBonus||0)*DayNight.night() < 0;
 if(G.rod&&G.hook.minKg>=G.rod.max)return G.hook.minKg+' kg 起钓，这根竿会吃力';
 if (lightLine && hard) return '细线配硬片，大鱼猛冲易断线';
 if (heavyLine && lightHook) return '粗线配小钩，线还结实钩先被拉直';
 if (lightLine && lightHook) return '细线小钩，轻口清晰，碰到大鱼别恋战';
 if (G.spool.capacity < 45) return '粗线占杯，大鱼猛冲时留意余线';
 if (heavyLine && heavyHook && G.spool.metres>parts.spool0.metres && G.spool.speed<1) return '深杯重钩，回鱼时多收几圈';
 if (lightHook && dull) return '漂钝钩小，轻口鱼容易错过一口';
 if (heavyHook && dull) return '大钩配钝漂，入口慢还容易错过一口';
 if (dull) return '粗尾漂醒目但偏钝，提竿要更快';
 return '';
}
function rigHint() {
 if (!rodNow().rig) return '愿者上钩';
 return rigHintFor(gearNow())
}

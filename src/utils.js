// utils.js — 无状态的通用工具：数学、随机种子、季节与 DOM 查询。
// 不读写任何游戏状态，加载时不产生副作用。
const TAU = Math.PI * 2;
const clamp = (v, l = 0, h = 1) => Math.max(l, Math.min(v, h));
const lerp = (a, b, f) => a + (b - a) * f;
const $ = id => document.getElementById(id);
const upDown = d => d < 0 ? '上滑' : '下滑';
// 鱼被提上岸、随托鱼动画落到手里的时长（秒）：rules 的随机脱手与 Landing.paint 的上升段共用。
function handRise(kg) { return .29 + .15 * clamp(Math.sqrt(kg / 70)) }
// 千分之一的随机脱手鱼落到手里后至少停留的时间（秒）：留出看清渔获、点放入渔网的反应窗口。
const HAND_SLIP_HOLD = 4;
function handSlipAt(kg) { return handRise(kg) + HAND_SLIP_HOLD }
function randomSeed() { return Math.floor(Math.random() * 900000) + 100000 }
function seeded(n) { n = Math.imul(n ^ n >>> 16, 0x45d9f3b); n = Math.imul(n ^ n >>> 16, 0x45d9f3b); return ((n ^ n >>> 16) >>> 0) / 4294967296 }
function cnSeason() { let m = new Date(Date.now() + 8 * 3600000).getUTCMonth() + 1; return ['冬', '春', '夏', '秋'][Math.floor(m % 12 / 3)] }
// 白天/黑夜：按中国时间（UTC+8，不依赖设备时区）算当前时段与夜色强度，供画面罩色与 HUD 时段标签使用。
// 测试可用 DayNight.setHour(12) 固定为白天，避免像素断言随运行时间变化。
const DayNight = (() => {
 let override = null;
 function hour() {
  if (override !== null) return override;
  const d = new Date();
  return ((d.getUTCHours() + 8) % 24) + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600
 }
 function setHour(h) { override = h === null || h === undefined ? null : ((h % 24) + 24) % 24 }
 // 05:00–06:30 天亮，18:00–19:30 天黑；其余时段夜晚=1、白天=0。
 function night() {
  const h = hour();
  if (h >= 19.5 || h < 5) return 1;
  if (h < 6.5) return 1 - (h - 5) / 1.5;
  if (h < 18) return 0;
  return (h - 18) / 1.5
 }
 function phase() {
  const h = hour();
  if (h >= 5 && h < 6.5) return '清晨';
  if (h >= 6.5 && h < 17.5) return '白天';
  if (h >= 17.5 && h < 19.5) return '黄昏';
  return '夜晚'
 }
 function clock() {
  const h = hour(), hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0')
 }
 return { hour, setHour, night, phase, clock }
})();

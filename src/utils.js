// utils.js — 无状态的通用工具：数学、随机种子、季节与 DOM 查询。
// 不读写任何游戏状态，加载时不产生副作用。
const TAU = Math.PI * 2;
const clamp = (v, l = 0, h = 1) => Math.max(l, Math.min(v, h));
const lerp = (a, b, f) => a + (b - a) * f;
const $ = id => document.getElementById(id);
const upDown = d => d < 0 ? '上滑' : '下滑';
function randomSeed() { return Math.floor(Math.random() * 900000) + 100000 }
function seeded(n) { n = Math.imul(n ^ n >>> 16, 0x45d9f3b); n = Math.imul(n ^ n >>> 16, 0x45d9f3b); return ((n ^ n >>> 16) >>> 0) / 4294967296 }
function cnSeason() { let m = new Date(Date.now() + 8 * 3600000).getUTCMonth() + 1; return ['冬', '春', '夏', '秋'][Math.floor(m % 12 / 3)] }

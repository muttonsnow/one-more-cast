'use strict';
// Scenario functions are serialised with Function#toString and evaluated inside the
// page, so each one must be completely self-contained.
// `cur()` reads the live state record: State.{P,S,E} on refactored builds, globals on old ones.

function play(seed, seconds, sampleEvery, dumpFrom, dumpTo) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  const dt = 1 / 60;
  let a = (0x9e3779b9 ^ seed) | 0;
  Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { Object.defineProperty(Document.prototype, 'hidden', { get() { return true; }, configurable: true }); } catch (e) {}
  const audioLog = [];
  audio.play = function (n) { audioLog.push(n); };
  function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
  T = 0;
  enter(0, 4242);
  // 新版本的默认竿是姜太公之杆（竹竿，平均约 12 分钟一口、概率触发、命中即钓到、不遛鱼）：自动钓鱼回归改用手竿。
  if (typeof rods !== 'undefined') { cur().P.rod = 'hand'; if (typeof State !== 'undefined') State.save(); sync(); }
  T = 0;
  const trace = [], dumps = [], renders = {}, seen = {};
  const counts = { casts: 0, bites: 0, fights: 0, landed: 0, escaped: 0, offers: 0 };
  const N = Math.round(seconds / dt);
  let prevPhase = '';
  for (let i = 0; i < N; i++) {
    const s = cur().S, ph = s.phase;
    if (ph === 'fight' && prevPhase !== 'fight') counts.fights++;
    prevPhase = ph;
    if (page) {
      if (page === 'offer') { const b = document.querySelector('#panel [data-act="pick"]'); if (b) { act('pick', b.dataset.v); counts.offers++; } else act('close'); }
      else act('close');
    } else if (ph === 'ready') {
      if (s.age > 0.1) { cast(); counts.casts++; }
    } else if (ph === 'submerged') {
      if (s.age < s.limit) { liftRod(); counts.bites++; }
    } else if (ph === 'bite') {
      const q = s.q;
      if (q && s.age >= q.armed && s.age >= q.blocked) {
        if (q.zones) {
          let d = .5;
          for (const c of q.zones) { const a = Math.abs(q.turn - c); if (a < d) d = a; if (1 - a < d) d = 1 - a; }
          if (d <= q.half * 0.55) tapQTE();
        } else if (Math.abs(q.point - q.center) <= q.half * 0.55) tapQTE();
      }
    } else if (ph === 'fight') {
      if (s.stamina === 0) {
        if (!s.finished) { if (s.distance > 0.6) pushLine(1); else beginLift(); }
      } else if (s.follow) {
        pushLine(0);
      } else {
        moveRod(s.aimCenter);
        let drive = 0;
        if (s.tension < 48) drive = 1; else if (s.tension > 70) drive = -1;
        if (s.swim === 'warn' && s.tension > 58) drive = -0.6;
        if (s.swim === 'rush' && s.tension > 52) drive = -1;
        if (s.swim === 'return') drive = s.distance > 4 ? 1 : 0.5;
        pushLine(drive);
      }
    } else if (ph === 'escaped') {
      releaseLine(); counts.escaped++;
    } else if (ph === 'landed') {
      if (!s.slip && s.age > 0.25) { keep(); counts.landed++; }
    }
    tick(dt);
    const now = cur();
    if (!seen[now.S.phase]) {
      seen[now.S.phase] = 1;
      scene.width = 400; scene.height = 700;
      art.paint(ctx, 400, 700, 1, now.S, i * dt, now.E);
      renders[now.S.phase] = fnv(scene.toDataURL());
    }
    const dom = [page, $('tip').innerHTML, $('tip').className, $('tip').hidden, $('advice').textContent, $('advice').hidden,
      $('qCaption').textContent, $('qte').dataset.state || '', $('landed').innerHTML, $('toast').innerHTML, $('toast').hidden,
      $('hud').dataset.phase, $('hud').hidden, $('wheel').hidden, $('wheel').dataset.input || '', $('overlay').hidden,
      $('conditions').innerHTML, $('coins').innerHTML, $('climate').innerHTML];
    const rec = JSON.stringify([now.S, now.P, now.E, page, audioLog, dom]);
    if (i >= dumpFrom && i < dumpTo) dumps.push(i + ' ' + rec);
    trace.push(i % sampleEvery === 0 ? fnv(rec) : 0);
  }
  const end = cur();
  return {
    trace, dumps, renders, counts, audio: audioLog.join(','),
    final: JSON.stringify([end.P, end.S, end.E, page, $('landed').innerHTML, $('advice').textContent, $('tip').innerHTML]),
  };
}

function menus(seed) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  let a = (0x1234567 ^ seed) | 0;
  Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { Object.defineProperty(Document.prototype, 'hidden', { get() { return true; }, configurable: true }); } catch (e) {}
  const audioLog = [];
  audio.play = function (n) { audioLog.push(n); };
  function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
  T = 0;
  enter(0, 777);
  const out = [];
  function snap(tag) {
    const now = cur();
    const panel = $('panel');
    const canv = [...document.querySelectorAll('#panel canvas')].map(c => { try { return fnv(c.toDataURL()); } catch (e) { return -1; } });
    const rec = JSON.stringify([tag, page, pageArg, $('overlay').hidden, panel.innerHTML, $('toast').innerHTML, $('toast').hidden,
      $('hud').hidden, $('hud').dataset.phase, $('study').hidden, $('study').innerHTML, $('coins').innerHTML,
      now.P, now.E, now.S, audioLog, canv]);
    out.push([tag, rec.length, fnv(rec)]);
  }
  let P0 = cur().P, E0 = cur().E;
  P0.coins = 500; P0.stock = [5, 4, 2, 1];
  P0.bag = { '麦粉': 5, '玉米粉': 3, '虾粉': 2, '秘制香料': 1, '韧线纤维': 2, '润滑油': 2, '鱼骨': 1, '羽毛': 1, '软木': 1 };
  P0.bait = 1; P0.gear = { float: '', hook: '', spool: '', pad: '' }; P0.parts = ['hookA', 'padA']; P0.drag = 2;
  P0.basket = [{ id: 1, kg: 3.21, price: 26 }, { id: 0, kg: 0.42, price: 5 }, { id: 6, kg: 4.8, price: 120 }, { id: 7, kg: 9.3, price: 595 }];
  P0.records = { 1: 3.21, 0: 0.42, 6: 4.8 }; P0.total = 4; E0.caught = 2; E0.perks = [0, 3];
  snap('start');
  for (const k of ['map', 'bag', 'shop', 'bait', 'book', 'traits', 'basket', 'settings', 'help']) { openPage(k); snap('page:' + k); }
  openPage('book'); act('study', 1 * 3 + 1); snap('study1'); act('study', 7 * 3 + 2); snap('study2');
  act('unstudy'); snap('unstudy'); closePage(); snap('closed');
  openPage('split', 0); snap('split'); closePage(); snap('closed2');
  openPage('basket'); snap('basket0');
  const fishPieces = () => [...document.querySelectorAll('#gridTray .piece')];
  if (fishPieces()[0]) fishPieces()[0].click(); snap('pickFish');
  if ($('turnSlot') && !$('turnSlot').disabled) $('turnSlot').click(); snap('rotate0');
  if ($('tidy')) $('tidy').click(); snap('tidy0');
  if (!$('nextSlot').disabled) $('nextSlot').click(); snap('next0');
  if (!$('prevSlot').disabled) $('prevSlot').click(); snap('prev0');
  closePage(); snap('closed3');
  openPage('bag'); snap('bag1');
  const pieces = [...document.querySelectorAll('#gridTray .piece')];
  if (pieces[0]) pieces[0].click(); snap('selRod');
  if ($('turnSlot') && !$('turnSlot').disabled) $('turnSlot').click(); snap('rotRod');
  if ($('tidy')) $('tidy').click(); snap('tidyBag');
  closePage();
  openPage('shop'); act('buy', 0); snap('buy0'); act('buy', 0); snap('buy0b'); act('buy', 7); snap('buyFloat');
  act('buy', 8); snap('buyHookB'); act('buy', 7); snap('buyFloatAgain'); act('buy', 2); snap('buyLive'); act('buy', 8); snap('buyHookBAgain');
  act('equip', 2); snap('equip2'); act('equip', 0); snap('equip0'); act('equip', 3); snap('equip3');
  let P1 = cur().P;
  openPage('craft'); snap('craft0');
  act('build', 'hookA'); snap('buildOwned'); act('build', 'floatA'); snap('buildFloat'); act('build', 'floatA'); snap('buildFloatAgain');
  act('recipe', 2); snap('recipe2'); act('add'); snap('add1'); act('add'); snap('add2'); act('add'); snap('add3');
  act('spice'); snap('spice');
  act('stir'); snap('stir1'); act('stir'); snap('stir2'); act('stir'); snap('stir3'); act('stir'); snap('stir4');
  act('finish'); snap('finish');
  openPage('bag'); const rigPieces = [...document.querySelectorAll('#gridTray .piece')];
  const rodPiece = rigPieces.find(el => el.classList.contains('tool'));
  if (rodPiece) { rodPiece.click(); snap('rigOpen'); const fl = document.querySelector('#trayPop .rigSlot[data-v="float"]'); if (fl) { fl.click(); snap('rigFloatSlot'); } }
  openPage('basket'); act('sell', 0); snap('sell0'); act('salvage', 0); snap('salvage0'); act('sellAll'); snap('sellAll');
  openPage('map'); act('zone', 1); snap('ticket'); act('itinerary'); snap('mapReturn'); closePage();
  let E1 = cur().E, S1 = cur().S;
  E1.caught = 2; E1.perks = []; offerTraits(); snap('offer0');
  const pick = document.querySelector('#panel [data-act="pick"]'); if (pick) act('pick', pick.dataset.v); snap('picked');
  openPage('traits'); snap('traits2');
  act('sound'); snap('sound'); act('sound'); snap('soundBack');
  openPage('notice', '测试 <b>提示</b>'); snap('notice'); act('close'); snap('closed4');
  const end = cur();
  out.push(['audio', audioLog.join(',')]);
  out.push(['final', fnv(JSON.stringify([end.P, end.E, page, pageArg, end.S]))]);
  return { out };
}

// Mistake paths: skip the submerged strike (提竿晚了) on odd attempts and strike but
// never tap (没钩稳) on even ones, so the timeout branches of tick() must run.
function miss(seed, seconds) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  const dt = 1 / 60;
  let a = (0x51ed270b ^ seed) | 0;
  Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { Object.defineProperty(Document.prototype, 'hidden', { get() { return true; }, configurable: true }); } catch (e) {}
  const audioLog = [];
  audio.play = function (n) { audioLog.push(n); };
  function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
  T = 0;
  enter(0, 4242);
  if (typeof rods !== 'undefined') { cur().P.rod = 'hand'; if (typeof State !== 'undefined') State.save(); sync(); }
  T = 0;
  const trace = [], errors = [];
  const counts = { casts: 0, skips: 0, lateStrikes: 0 };
  let attempts = 0, prevPhase = '';
  const N = Math.round(seconds / dt);
  for (let i = 0; i < N; i++) {
    const s = cur().S, ph = s.phase;
    if (ph === 'submerged' && prevPhase !== 'submerged') attempts++;
    prevPhase = ph;
    try {
      if (page) act('close');
      else if (ph === 'ready') { if (s.age > 0.1) { cast(); counts.casts++; } }
      else if (ph === 'submerged') {
        // odd attempts: never lift the rod; even attempts: lift at once (hook → QTE) but never tap
        if (attempts % 2 === 0 && s.age < 0.05) { liftRod(); counts.lateStrikes++; }
        else if (attempts % 2 === 1 && s.age > s.limit - 0.02) counts.skips++;
      }
      tick(dt);
    } catch (e) { errors.push('tick ' + i + ': ' + (e && e.name) + ': ' + (e && e.message)); break; }
    const now = cur();
    const dom = [page, $('tip').innerHTML, $('tip').className, $('tip').hidden, $('advice').textContent, $('advice').hidden,
      $('qte').dataset.state || '', $('toast').innerHTML, $('toast').hidden, $('hud').dataset.phase, $('hud').hidden, $('overlay').hidden];
    trace.push(fnv(JSON.stringify([now.S, now.P, now.E, dom, audioLog])));
  }
  const end = cur();
  return { trace, counts, errors, audio: audioLog.join(','), final: JSON.stringify([end.P, end.S, end.E, page, $('toast').innerHTML, $('toast').hidden]) };
}

// Multiple regions over time, with no entrance or recurring fees.
function sites(seed) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  const dt = 1 / 60;
  let a = (0x9e3779b9 ^ seed) | 0;
  Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { Object.defineProperty(Document.prototype, 'hidden', { get() { return true; }, configurable: true }); } catch (e) {}
  const audioLog = [];
  audio.play = function (n) { audioLog.push(n); };
  function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
  const out = [], info = {};
  function snap(tag, extra) {
    const now = cur();
    const dom = [page, pageArg, $('toast').innerHTML, $('toast').hidden, $('overlay').hidden, $('panel').innerHTML,
      $('climate').innerHTML, $('location').getAttribute('aria-label'), $('hud').dataset.phase, $('hud').hidden, audioLog.join(',')];
    out.push([tag, fnv(JSON.stringify([now.P, now.E, now.S, dom, extra === undefined ? null : extra]))]);
  }
  for(const region of [-1,0,9]){
    T=0; enter(0,seed,region);
    for(let i=0;i<60*125;i++)tick(dt);
    info[region]=[cur().E.site,cur().P.coins,page];
    snap('region'+region);
  }
  return { out, info };
}

// Real-time boot check: leave the requestAnimationFrame loop running for a while and
// confirm the live game ticks, paints and stays exception-free.
async function boot(ms) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  await new Promise(r => setTimeout(r, ms));
  const st = cur(), s = st.S, e = st.E;
  scene.width = 400; scene.height = 700;
  art.paint(ctx, 400, 700, 1, s, 0.5, e);
  return {
    phase: s.phase, age: s.age > 0, played: e.played > 0, weather: e.weather, siteValid: typeof e.site === 'string' && e.site.length > 0,
    coins: st.P.coins, hudPhase: document.getElementById('hud').dataset.phase,
    hudVisible: !document.getElementById('hud').hidden, backdrop: document.getElementById('backdrop').width,
    canvasPainted: scene.toDataURL().length > 100000, title: document.title, parts: document.querySelectorAll('#hud button').length,
  };
}


// New-build only: verify the reel spool shows remaining line as wound thickness.
// Wound ring thickness = 2.5 + 22 * (maxDistance - distance) / maxDistance during fights,
// paid out from the cast onwards, and the wheel turns red under 3 m of spare line.
function gauge(seed, seconds) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  const dt = 1 / 60;
  let a = (0x9e3779b9 ^ seed) | 0;
  Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { Object.defineProperty(Document.prototype, 'hidden', { get() { return true; }, configurable: true }); } catch (e) {}
  const audioLog = [];
  audio.play = function (n) { audioLog.push(n); };
  T = 0; enter(0, 4242);
  if (typeof rods !== 'undefined') { cur().P.rod = 'hand'; if (typeof State !== 'undefined') State.save(); sync(); }
  T = 0;
  const N = Math.round(seconds / dt);
  const wheelEl = $('wheel'), woundEl = $('woundLine'), edgeEl = $('woundEdge'), hudEl = $('hud');
  const oldGaugeGone = !document.getElementById('lineGauge') && !document.getElementById('lineLeft');
  const errs = [];
  let prevPhase = '', fights = 0, fightFrames = 0, lowFrames = 0, minLeft = Infinity, maxLeft = 0, minThick = Infinity, maxThick = 0, samples = [];
  function expected(s) {
    const fight = s.phase === 'fight' && s.maxDistance > 0;
    const wet = fight || (rodNow().reel && ['waiting', 'approach', 'submerged', 'bite', 'hook'].includes(s.phase));
    const total = fight ? s.maxDistance : gearNow().spool.capacity;
    const left = wet ? Math.max(0, total - s.distance) : 0;
    const frac = wet ? clamp(left / total, 0, 1) : 1;
    const thick = 2.5 + 22 * frac, r = 20 + thick / 2, edge = 20 + thick - .7, low = wet && left < 3;
    const label = wet ? '线轮，余线约 ' + left.toFixed(1) + ' 米，顺时针收线，逆时针放线' : '线轮，顺时针收线，逆时针放线';
    return { left, thick, tuple: [thick.toFixed(2), r.toFixed(2), edge.toFixed(2), low ? '1' : '0', label].join('|') };
  }
  function actual() {
    return [woundEl.getAttribute('stroke-width'), woundEl.getAttribute('r'), edgeEl.getAttribute('r'), wheelEl.hasAttribute('data-low') ? '1' : '0', wheelEl.getAttribute('aria-label')].join('|');
  }
  for (let i = 0; i < N; i++) {
    const s = cur().S;
    if (s.phase === 'fight' && prevPhase !== 'fight') fights++;
    prevPhase = s.phase;
    if (page) {
      if (page === 'offer') { const b = document.querySelector('#panel [data-act="pick"]'); if (b) act('pick', b.dataset.v); else act('close'); }
      else act('close');
    } else if (s.phase === 'ready') {
      if (s.age > 0.1) cast();
    } else if (s.phase === 'submerged') {
      if (s.age < s.limit) liftRod();
    } else if (s.phase === 'bite') {
      const q = s.q;
      if (q && s.age >= q.armed && s.age >= q.blocked) {
        if (q.zones) {
          let d = .5;
          for (const c of q.zones) { const a = Math.abs(q.turn - c); if (a < d) d = a; if (1 - a < d) d = 1 - a; }
          if (d <= q.half * 0.55) tapQTE();
        } else if (Math.abs(q.point - q.center) <= q.half * 0.55) tapQTE();
      }
    } else if (s.phase === 'fight') {
      if (s.stamina === 0) {
        if (!s.finished) { if (s.distance > 0.6) pushLine(1); else beginLift(); }
      } else if (s.follow) {
        pushLine(0);
      } else {
        moveRod(s.aimCenter);
        let drive = 0;
        if (s.tension < 48) drive = 1; else if (s.tension > 70) drive = -1;
        if (s.swim === 'warn' && s.tension > 58) drive = -0.6;
        if (s.swim === 'rush' && s.tension > 52) drive = -1;
        if (s.swim === 'return') drive = s.distance > 4 ? 1 : 0.5;
        pushLine(drive);
      }
    } else if (s.phase === 'escaped') {
      releaseLine();
    } else if (s.phase === 'landed') {
      if (!s.slip && s.age > 0.25) keep();
    }
    tick(dt);
    const now = cur(), ph = now.S.phase;
    const e = expected(now.S);
    // Spool should match state every frame (full when not fighting, draining when fighting).
    if (actual() !== e.tuple) {
      if (errs.length < 20) errs.push('spool@' + i + ' phase=' + ph + ' exp=' + e.tuple + ' got=' + actual());
    }
    if (ph === 'fight' && !hudEl.hidden) {
      fightFrames++;
      if (e.left < minLeft) minLeft = e.left;
      if (e.left > maxLeft) maxLeft = e.left;
      if (e.thick < minThick) minThick = e.thick;
      if (e.thick > maxThick) maxThick = e.thick;
      if (e.left < 3) lowFrames++;
      if (i % 180 === 0 && samples.length < 8) samples.push([i, Math.round(e.left * 10) / 10, Math.round(e.thick * 100) / 100]);
    }
  }
  // Synthetic thresholds at a fixed state: 20 m capacity, 1.6 m spare -> red; 3.0 m spare -> normal.
  const s0 = cur().S, saved = { phase: s0.phase, maxDistance: s0.maxDistance, distance: s0.distance };
  s0.phase = 'fight'; s0.maxDistance = 20; s0.distance = 18.43; spoolHUD();
  const low = actual();
  s0.distance = 17; spoolHUD();
  const edge = actual();
  Object.assign(s0, saved); spoolHUD();
  return {
    frames: N, oldGaugeGone, fights, fightFrames, lowFrames,
    minLeft: Math.round(minLeft * 100) / 100, maxLeft: Math.round(maxLeft * 100) / 100,
    minThick: Math.round(minThick * 100) / 100, maxThick: Math.round(maxThick * 100) / 100,
    samples, errCount: errs.length, errors: errs,
    synthetic: { low: low, edge: edge },
  };
}

// New-build only: reproduce mobile Chrome dropping canvas backing stores when the tab is
// backgrounded. Wipe the cached lake layers (water sheet + foreground overlay) and pier
// offscreen canvases, the #backdrop and the main scene canvas, confirm the background goes
// blank, then fire visibilitychange (page visible) and require the rAF loop to rebuild
// everything — deterministic re-render at the same T/state must match baseline.
async function resume(seed) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const game = $('game');
  game.style.width = '400px'; game.style.height = '700px';
  sizeScene();
  enter(0, seed);
  await sleep(700);
  const phase = cur().S.phase;
  const lakeCvs = new Set(); let deckCv = null;
  const proto = CanvasRenderingContext2D.prototype, orig = proto.drawImage;
  proto.drawImage = function (src) {
    if (src instanceof HTMLCanvasElement) {
      if (src.height > 400) lakeCvs.add(src);
      else if (src.height > 100) deckCv = src;
    }
    return orig.apply(this, arguments);
  };
  T = 0.5;
  art.paint(ctx, 400, 700, 1, cur().S, 0.5, cur().E);
  proto.drawImage = orig;
  const px = (x, y) => { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]].join(','); };
  const baseHash = fnv(scene.toDataURL());
  const baseSky = px(6, 6), basePier = px(395, 695);
  // simulate the browser discarding backgrounded canvases' contents
  for (const cv of [...lakeCvs, deckCv]) {
    if (!cv) continue;
    const c2 = cv.getContext('2d');
    if (!c2) continue;
    c2.save(); c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, cv.width, cv.height); c2.restore();
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, scene.width, scene.height); ctx.restore();
  const bg = $('backdrop'), bctx = bg.getContext('2d');
  bctx.clearRect(0, 0, bg.width, bg.height);
  const lostBackdrop = bg.toDataURL().length;
  T = 0.5;
  art.paint(ctx, 400, 700, 1, cur().S, 0.5, cur().E);
  const lostHash = fnv(scene.toDataURL());
  const lostSky = px(6, 6), lostPier = px(395, 695);
  // page returns to the foreground
  document.dispatchEvent(new Event('visibilitychange'));
  await sleep(450);
  const liveHash = fnv(scene.toDataURL());
  const liveSky = px(6, 6), livePier = px(395, 695);
  const liveBackdrop = bg.toDataURL().length;
  // deterministic re-render at the same T/state as the baseline
  T = 0.5;
  art.paint(ctx, 400, 700, 1, cur().S, 0.5, cur().E);
  const backHash = fnv(scene.toDataURL());
  return {
    phase, captured: { lake: lakeCvs.size > 0, deck: !!deckCv, layers: lakeCvs.size }, baseHash, lostHash, liveHash, backHash,
    baseSky, basePier, lostSky, lostPier, liveSky, livePier, lostBackdrop, liveBackdrop,
  };
}

// New-build only: 点水面提竿 + 环形提竿 QTE。
// 等鱼/试探时点水面只是收竿；浮漂完全沉没（submerged）时点水面提竿（抬竿动画），
// 有鱼才进入环形判定（金针转进绿区时点屏幕）：绿区数随体重 1/2/3，手竿大鱼要点两次；
// 姜太公之杆（竹竿）没有线轮/摩擦片，命中一次直接钓到，不进遛鱼。
function qte(seed) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  const dt = 1 / 60;
  try { Object.defineProperty(Document.prototype, 'hidden', { get() { return true; }, configurable: true }); } catch (e) {}
  T = 0; enter(0, seed); T = 0;
  const S = cur().S, game = $('game'), qteEl = $('qte');
  // 新版本默认竿是竹竿：这一组先测手竿，竹竿单独测。
  cur().P.rod = 'hand'; State.save(); sync();
  const step = (n = 1) => { for (let i = 0; i < n; i++) { S.age += dt; moveQTE(dt); } };
  const tickN = (n = 1) => { for (let i = 0; i < n; i++) tick(dt); };
  const zDist = (q, t) => { let best = .5; for (const c of q.zones) { const d = Math.abs(t - c); if (d < best) best = d; if (1 - d < best) best = 1 - d; } return best; };
  const ev = (type, x, y) => game.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 1, clientX: x, clientY: y }));
  const tapAt = (x = 180, y = 300) => { ev('pointerdown', x, y); ev('pointerup', x, y); };
  // 1) 等鱼时点水面：只是收竿（不抬竿、不进 QTE）
  Object.assign(S, { phase: 'waiting', age: .2, limit: 3, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  sync();
  tapAt();
  const waitTap = { phase: S.phase, hookFish: !!S.hookFish, qteHidden: qteEl.hidden };
  // 2) 浮漂完全沉没（submerged）时手指按下水面 → 按下瞬间即判定提竿、直接进环形提竿 QTE（bite），
  //    不等抬手，浮漂也不再先上浮一截；随后的抬手不重复触发。
  Object.assign(S, { phase: 'submerged', age: .1, limit: 1, fish: { id: 1, kg: 3 }, biteKind: 'hei', distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  sync();
  const preDip = Motion.floatDip(S);
  ev('pointerdown', 180, 300);
  const pressLift = { phase: S.phase, hookFish: S.hookFish, qteHidden: qteEl.hidden };
  // 按住不抬手一段时间：提竿已按下的瞬间生效，按住时长不计入反应时间，也不会丢 QTE。
  tickN(6);
  const heldLift = { phase: S.phase, miss: S.q ? S.q.miss : null, hits: S.q ? S.q.hits : null, qteHidden: qteEl.hidden };
  ev('pointerup', 180, 300);
  const hookLift = { phase: S.phase, hookFish: S.hookFish, qteHidden: qteEl.hidden, sameDip: Math.abs(Motion.floatDip(S) - preDip) < 1e-9, hasLiftPoint: !!S.liftPoint, missAfterUp: S.q ? S.q.miss : null };
  tickN(40);
  const info = { hasArrow: !!$('qArrow'), qteHidden: qteEl.hidden, aria: qteEl.getAttribute('aria-label'), phase: S.phase,
    count: S.q.count, zones: S.q.zones.length, els: document.querySelectorAll('#qZones .q-zone').length, half: S.q.half,
    ring: !!qteEl.querySelector('.q-ring'), needle: !!$('qNeedle') };
  const finishLiftByTick = () => { tickN(Math.ceil(S.limit / dt) + 3); };
  // 3) 点在绿区外：记一次失误，不改变阶段
  step(8);
  for (let i = 0; i < 900 && zDist(S.q, S.q.turn) <= S.q.half + .08; i++) step();
  tapAt();
  const off = { hits: S.q.hits, miss: S.q.miss, phase: S.phase, state: qteEl.dataset.state };
  // 4) 点在绿区边缘：刺中后先播双手用力提竿动画（hook，圆环收起），动画结束再进遛鱼（fight）
  S.age = Math.max(S.age, S.q.armed, S.q.blocked) + .01;
  S.q.turn = (((S.q.zones[0] + S.q.half * .85) % 1) + 1) % 1;
  qteHUD();
  const weakEdge = zDist(S.q, S.q.turn) / S.q.half, weakState = qteEl.dataset.state;
  // 圆环命中同样在手指按下瞬间判定：只发 pointerdown 就应立刻进入提竿动画并收起圆环。
  ev('pointerdown', 180, 300);
  const weakLiftPhase = S.phase, weakLiftQteHidden = qteEl.hidden;
  ev('pointerup', 180, 300);
  finishLiftByTick();
  const weak = { ok: weakState === 'in', edge: weakEdge, state: weakState, liftPhase: weakLiftPhase, liftQteHidden: weakLiftQteHidden, phase: S.phase, stamina: S.stamina, kick: S.q ? S.q.kickPower : null };
  // 5) 点在绿区正中：完美提竿，起手优势最大
  Object.assign(S, { phase: 'submerged', hookFish: true, age: .5, limit: 1.2, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  beginBite();
  S.age = S.q.armed + .01;
  S.q.turn = S.q.zones[0];
  qteHUD();
  const strongState = qteEl.dataset.state;
  tapAt();
  const strongLiftPhase = S.phase, qteHiddenDuringLift = qteEl.hidden;
  finishLiftByTick();
  const strong = { ok: strongState === 'in', state: strongState, liftPhase: strongLiftPhase, phase: S.phase, stamina: S.stamina, kick: S.q ? S.q.kickPower : null };
  const qteHiddenAfter = qteHiddenDuringLift && qteEl.hidden;
  // 6) 大型鱼（≥5 kg）要连续点中两次；两次伤害累计；第二次点中后也是先提竿动画再进线轮遛鱼
  Object.assign(S, { phase: 'submerged', hookFish: true, age: .5, limit: 1.2, fish: { id: 2, kg: 8 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  beginBite();
  const pips = () => [...document.querySelectorAll('#qSteps>i')];
  const bigInfo = { need: S.q.need, count: S.q.count, zones: S.q.zones.length, els: document.querySelectorAll('#qZones .q-zone').length, pips: pips().length, half: S.q.half };
  S.age = Math.max(S.age, S.q.armed, S.q.blocked) + .01; S.q.turn = S.q.zones[0]; qteHUD(); tapAt();
  const bigFirst = { phase: S.phase, hits: S.q.hits, damage: S.q.damage, lit: pips().filter(p => p.classList.contains('hit')).length, zones: S.q.zones.length };
  S.age = Math.max(S.age, S.q.armed, S.q.blocked) + .01; S.q.turn = S.q.zones[0]; qteHUD(); tapAt();
  const bigLiftPhase = S.phase;
  finishLiftByTick();
  const bigSecond = { liftPhase: bigLiftPhase, phase: S.phase, hits: S.q.hits, damage: S.q.damage, stamina: S.stamina, wheelShown: !$('wheel').hidden, lit: pips().filter(p => p.classList.contains('hit')).length };
  // 7) 绿区数量只由体重决定：小型（<1 kg）1 个、中型（1–5 kg）2 个、大型（≥5 kg）3 个
  const zonesFor = kg => {
    Object.assign(S, { phase: 'hook', hookFish: true, age: .5, limit: .46, fish: { id: 0, kg }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
    beginBite();
    return { count: S.q.count, zones: S.q.zones.length, els: document.querySelectorAll('#qZones .q-zone').length, half: S.q.half, need: S.q.need };
  };
  const small = zonesFor(.5), mid = zonesFor(3), large = zonesFor(8);
  // 8) 只有带线轮的手竿才有线轮与摩擦片 UI；竹竿（姜太公之杆）整局都不显示
  Object.assign(S, { phase: 'waiting', age: .2, limit: 3, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  cur().P.rod = 'bamboo'; State.save(); sync();
  const bambooWait = { wheelHidden: $('wheel').hidden, dragHidden: $('hudDrag').hidden, rod: $('hud').dataset.rod, hudHidden: $('hud').hidden };
  cur().P.rod = 'hand'; State.save(); sync();
  const handWait = { wheelHidden: $('wheel').hidden, dragHidden: $('hudDrag').hidden, rod: $('hud').dataset.rod };
  // 9) 姜太公之杆：环形 QTE 点偏记失误；命中一次经双手提竿动画后直接钓到，不进遛鱼
  cur().P.rod = 'bamboo'; State.save(); sync();
  Object.assign(S, { phase: 'submerged', hookFish: true, age: .5, limit: 2.4, fish: { id: 2, kg: 8, price: 120 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  beginBite();
  const bambooQ = { need: S.q.need, count: S.q.count, zones: S.q.zones.length, els: document.querySelectorAll('#qZones .q-zone').length, half: S.q.half };
  S.age = Math.max(S.age, S.q.armed, S.q.blocked) + .01;
  S.q.turn = (((S.q.zones[0] + .5) % 1) + 1) % 1;
  qteHUD();
  const bambooSeek = qteEl.dataset.state;
  tapAt();
  const bambooMiss = { phase: S.phase, miss: S.q ? S.q.miss : null, state: qteEl.dataset.state };
  S.age = Math.max(S.age, S.q.armed, S.q.blocked) + .01;
  S.q.turn = S.q.zones[0];
  qteHUD();
  const bambooIn = qteEl.dataset.state;
  tapAt();
  const bambooLiftPhase = S.phase, bambooLiftQteHidden = qteEl.hidden;
  finishLiftByTick();
  const bamboo = { liftPhase: bambooLiftPhase, liftQteHidden: bambooLiftQteHidden, phase: S.phase, qGone: S.q === null, landedHidden: $('landed').hidden, hudHidden: $('hud').hidden,
    wheelHidden: $('wheel').hidden, dragHidden: $('hudDrag').hidden, landedName: species[S.fish.id].name,
    landedText: $('landed').textContent.replace(/\s+/g, ' ').trim() };
  return { waitTap, pressLift, heldLift, hookLift, info, off, weak, strong, qteHiddenAfter, big: { info: bigInfo, first: bigFirst, second: bigSecond },
    small, mid, large, bambooWait, handWait, bamboo: { q: bambooQ, seek: bambooSeek, miss: bambooMiss, in: bambooIn, end: bamboo },
    phase: S.phase, qteHidden: qteEl.hidden };
}

// 由纯文字控制台改金币、指定鲸鲨、免费换图后通过竹竿提竿和 QTE 真正钓到，入网即恢复随机。
function bigfish(seed) {
 audio.play=()=>{};
 State.P=State.blank();
 State.P.rod='bamboo';
 enter(0,seed);
 const click=(name,value)=>document.querySelector('#panel [data-act="'+name+'"]'+(value===undefined?'':'[data-v="'+value+'"]')).click();
 $('location').click();
 const maps=document.querySelectorAll('#panel [data-act="zone"]').length;
 const noFields=!/野钓|试钓|保护区|收费钓场|门票/.test($('panel').innerText);
 click('zone',9);
 const direct=page==='ticket'&&!$('panel').innerText.includes('门票');
 click('itinerary');click('zone',-1);
 $('settings').click();click('console');
 // 纯文字控制台：下拉选传送、输入框改金币与目标鱼、文本域改整份存档；没有旧卡片/鱼图 UI
 const warps=document.querySelectorAll('#warpSel option').length;
 const hasTextUi=!/toolsDesk|coinStep|fishSelect|stateJson/.test($('panel').innerHTML)&&!$('panel').querySelector('textarea')&&!!$('rodSel')&&!!$('dragSel')&&!!$('baitSel')&&!!$('coinAmount')&&!!$('targetInput')&&!!$('qteSpeedInput')&&!!$('rawDesk').querySelector('[data-bag="麦粉"]');
 // 金币：先输非法值看文字提示，再设为 10525
 const coinMsg=v=>{$('coinAmount').value=v;$('coinSet').click();return $('consoleMsg').textContent};
 const badCoin=coinMsg('abc');
 const badKeep=State.P.coins;
 const okCoin=coinMsg('10525');
 const coins=State.P.coins;
 // 目标鱼：编号或鱼名都能指定，留空恢复随机，填错鱼名不改变当前目标
 const setTarget=v=>{$('targetInput').value=v;$('targetSet').click();return State.targetFish};
 const zero=setTarget('0')===0;
 const picked=setTarget('鲸鲨')===species.findIndex(f=>f.name==='鲸鲨');
 const target=State.targetFish;
 $('targetInput').value='不存在的鱼';$('targetSet').click();
 const missing=State.targetFish===target&&$('consoleMsg').textContent.includes('找不到');
 setTarget('');
 const cleared=State.targetFish===null;
 setTarget('鲸鲨');
 // 表单属性：钓竿/卸力用下拉选项，材料数量用填空，备用配件用勾选；点保存修改后统一生效
 const saveAll=()=>{$('saveAll').click();return $('consoleMsg').textContent};
 const field=(sel)=>$('rawDesk').querySelector(sel);
 $('rodSel').value='hand';$('dragSel').value='4';$('qteSpeedInput').value='1.5';
 field('[data-bag="麦粉"]').value='7';field('[data-part="floatA"]').checked=true;
 const saveNote=saveAll();
 const formOk=State.P.rod==='hand'&&State.P.drag===4&&State.P.bag['麦粉']===7&&State.P.parts.includes('floatA')&&State.P.coins===10525&&State.P.qteSpeed===1.5&&page==='console';
 // 类型不对：数量填空清空后保存，只给文字提示且整份都不写入
 field('[data-bag="麦粉"]').value='';
 const badForm=saveAll();
 const badFormKeep=State.P.bag['麦粉']===7&&State.P.drag===4&&State.P.qteSpeed===1.5;
 // QTE 转速越界：0.1–5 之外只提示、不写入
 field('[data-bag="麦粉"]').value='7';$('qteSpeedInput').value='0';$('saveAll').click();
 const badQteMsg=$('consoleMsg').textContent,badQteKeep=State.P.qteSpeed===1.5;
 // 改回原值：手竿→姜太公之杆、卸力 2、QTE 转速 1、麦粉 3、取消勾选
 $('rodSel').value='bamboo';$('dragSel').value='2';$('qteSpeedInput').value='1';
 field('[data-bag="麦粉"]').value='3';field('[data-part="floatA"]').checked=false;
 saveAll();
 const formBack=State.P.rod==='bamboo'&&State.P.drag===2&&State.P.bag['麦粉']===3&&State.P.qteSpeed===1&&!State.P.parts.includes('floatA');
 // 传送：选择 9 号水域再点传送
 $('warpSel').value='9';$('warpGo').click();
 const snapshot={site:State.E.site,page,coins:State.P.coins,region:State.P.region,selected:State.targetFish===target};
 art.paint(ctx,400,700,1,State.S,.5,State.E);
 const renderLen=scene.toDataURL().length;
 const until=(p,n)=>{for(let i=0;i<n&&current()!==p;i++)tick(1/60);if(current()!==p)throw Error('expected '+p+', got '+current())};
 cast();until('submerged',240);
 State.P.qteSpeed=2;liftRod();
 const s=State.S;
 // 咬钩时读入 QTE 转速倍率：q.speed 应为标准角速度 × 2
 const qteBase=1.35/((State.P.total?1.48:1.62)-.16*fishLoad(s.fish));
 const qteRatio=+(s.q.speed/qteBase).toFixed(4);
 s.q.speed=qteBase;
 for(let i=0;i<160&&s.phase==='bite';i++){
  tick(1/60);
  if(s.age>s.q.armed&&s.q.zones.some(c=>Math.abs(c-s.q.turn)<.01))tapQTE()
 }
 until('landed',65);
 const hooked=species[s.fish.id].name;
 keep();
 return {maps,noFields,direct,warps,hasTextUi,badCoin,badKeep,okCoin,coins,zero,picked,missing,cleared,saveNote,formOk,badForm,badFormKeep,badQteMsg,badQteKeep,formBack,qteRatio,snapshot,renderLen,hooked,
  success:State.P.basket[0].id===target&&State.targetFish===null&&current()==='ready'};
}

// New-build only: the settings button opens the settings page with a stamina-bar switch.
// Toggling persists to State.P/localStorage, flips the switch's aria-checked and gates the
// five gold wraps drawn on the rod during a fight.
function settings(seed) {
 const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
 enter(0, 4242);
 const btn = $('settings');
 const hasBtn = !!btn && btn.dataset.act === 'settings';
 btn.click();
 const sw = () => $('panel').querySelector('[role="switch"]');
 const opened = { page, title: $('panel').querySelector('h2') ? $('panel').querySelector('h2').textContent : '', hasSwitch: !!sw() };
 const initial = { checked: sw() && sw().getAttribute('aria-checked'), value: cur().P.showStamina };
 sw().click();
 let saved = null; try { saved = JSON.parse(localStorage.getItem('lake-v3')).showStamina; } catch (e) {}
 const afterOff = { checked: sw() && sw().getAttribute('aria-checked'), value: cur().P.showStamina, saved };
 const fake = { phase: 'fight', stamina: 62, aim: 0, aimCenter: 0, band: .1, tension: 35, rushing: false, distance: 5, maxDistance: 9, fish: { id: 0, kg: .5 }, heavy: .2, tier: 0, load: .3, bendSide: 0, surge: 0, home: 0, swim: 'pull', paceAge: 0, runLength: 1, runWarning: 1, follow: 0, finished: false, finishTime: 0, counterFlash: 0, facing: 1, pulse: 0, age: 1, limit: 3, stow: null, target: 0, feedAge: 1, feedForce: 0, initial: 9, tries: 1, q: null };
 // Fake a mid-fight state and check the top instrument (steer rail only; stamina bar and old tension bar removed).
 Object.assign(cur().S, fake);
 const pressure = $('pressure'), ctl = $('control');
 cur().P.showStamina = true; sync(); battleHUD();
 const on = { pressureHidden: pressure.hidden,
  controlHidden: ctl.hidden, dir: ctl.dataset.dir, mode: pressure.dataset.mode,
  zoneLeft: $('zone').style.left, zoneWidth: $('zone').style.width, pinLeft: $('rodPin').style.left,
  energyShown: !$('energyRow').hidden, energyPct: $('energyVal').textContent, energyFill: $('energy').firstElementChild.style.transform,
  trackGone: !$('track'), arcGone: !$('tensionArc') && !$('tensionTrack') };
 cur().S.tension = 90; battleHUD();
 const danger = { mode: pressure.dataset.mode };
 cur().S.tension = 35;
 cur().P.showStamina = false; sync(); battleHUD();
 // 关掉顶部轨道后轨道隐藏，但体力条（默认显示）留在 #pressure 里。
 const off = { pressureHidden: pressure.hidden, controlHidden: ctl.hidden, energyHidden: $('energyRow').hidden };
 cur().P.showEnergy = false; sync(); battleHUD();
 const bothOff = { pressureHidden: pressure.hidden, controlHidden: ctl.hidden, energyHidden: $('energyRow').hidden };
 // 只关体力：轨道照常显示，体力条那一行隐藏。
 cur().P.showStamina = true; cur().P.showEnergy = false; sync(); battleHUD();
 const energyOff = { pressureHidden: pressure.hidden, controlHidden: ctl.hidden, energyHidden: $('energyRow').hidden };
 cur().P.showEnergy = true; cur().S.tension = 34;
 // 鱼体力耗尽或提鱼出水时，外层 #pressure 圆角框也一起隐藏，不残留空框在屏幕上。
 cur().P.showStamina = true;
 cur().S.stamina = 0; cur().S.tension = 34; sync(); battleHUD();
 const tired = { pressureHidden: pressure.hidden, pressureDisplay: getComputedStyle(pressure).display, controlHidden: ctl.hidden, mode: pressure.dataset.mode };
 cur().S.finished = true; battleHUD();
 const finished = { pressureHidden: pressure.hidden, controlHidden: ctl.hidden };
 cur().S.stamina = 62; cur().S.finished = false;
 cur().P.showStamina = false;
 cur().S.phase = 'ready'; // leave fight so the settings page can re-render on the next click
 sync();
 sw().click();
 const afterOn = { checked: sw() && sw().getAttribute('aria-checked'), value: cur().P.showStamina };
 return { hasBtn, opened, initial, afterOff, afterOn, on, danger, off, bothOff, energyOff, tired, finished };
}

// 控制台「显示体力」开关：默认勾选；取消保存后体力条隐藏并按存档持久化，再勾选恢复显示。
function energy(seed) {
 audio.play=()=>{};
 State.P=State.blank();
 enter(0,seed);
 $('settings').click();
 const btn=document.querySelector('#panel [data-act="console"]');
 if(!btn)return {missing:true,page};
 btn.click();
 const chk=()=>$('energyChk');
 const initial={page,present:!!chk(),checked:chk()?chk().checked:null,value:State.P.showEnergy};
 const fake={phase:'fight',stamina:40,aim:0,aimCenter:0,band:.1,tension:35,rushing:false,distance:5,maxDistance:9,fish:{id:0,kg:.5},heavy:.2,tier:0,load:.3,bendSide:0,surge:0,home:0,swim:'pull',paceAge:0,runLength:1,runWarning:1,follow:0,finished:false,finishTime:0,counterFlash:0,facing:1,pulse:0,age:1,limit:3,stow:null,target:0,feedAge:1,feedForce:0,initial:9,tries:1,q:null};
 chk().checked=false; $('saveAll').click();
 let saved=null; try{ saved=JSON.parse(localStorage.getItem('lake-v3')).showEnergy; }catch(e){}
 const off={value:State.P.showEnergy,saved,checked:chk()?chk().checked:null};
 Object.assign(State.S,fake); sync(); battleHUD();
 const hudOff={pressureHidden:$('pressure').hidden,controlHidden:$('control').hidden,energyHidden:$('energyRow').hidden};
 chk().checked=true; $('saveAll').click();
 const on={value:State.P.showEnergy,checked:chk()?chk().checked:null};
 Object.assign(State.S,fake); sync(); battleHUD();
 const hudOn={pressureHidden:$('pressure').hidden,controlHidden:$('control').hidden,energyHidden:$('energyRow').hidden,pct:$('energyVal').textContent,fill:$('energy').firstElementChild.style.transform,low:$('energyRow').dataset.low};
 State.S.phase='ready'; sync();
 return {initial,off,on,hudOff,hudOn};
}

// Trend cues: Motion.guideTrend predictions and charge water/rod-tip pre-swing.
// The rod-tip forecast arrow has been removed (it clashed with the solid gold arrow),
// so hiding the top HUD must no longer change the canvas.
function trend(seed) {
 const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
 enter(0, 4242);
 const mk = (over) => Object.assign({
  phase: 'fight', stamina: 62, aim: 0, aimCenter: -.49, band: .18, tension: 44, rushing: false,
  distance: 5, maxDistance: 12, fish: { id: 0, kg: 3 }, heavy: .5, tier: 1, load: .55, bendSide: 1,
  surge: 0, home: 0, swim: 'pull', paceAge: 0, runLength: 1, runWarning: .8, restTime: 1,
  follow: 0, finished: false, finishTime: 0, counterFlash: 0, facing: 1, pulse: 0, age: 1, limit: 3,
  stow: null, target: 0, feedAge: 1, feedForce: 0, initial: 9, tries: 1, q: null, dir: 1, fx: .5,
  turnAt: 99, nextRun: 99, dashSolved: false, runGap: 2, runFeed: .3, drift: .4, tempo: 1.2,
  requiredRuns: 1, heldRuns: 0, effort: 1, spark: 0, controlled: 0, noControl: 0, danger: 0,
  slack: 0, given: 0, braceTime: 0, runForce: 1, command: 0, power: 0, lastPull: 0, rodWork: 0,
 }, over);
 const trendOf = (over) => { const t = Motion.guideTrend(mk(over)); return t ? [t.kind, t.side, +t.urgency.toFixed(2)] : null; };
 const unit = {
  chargeNormal: trendOf({ swim: 'warn', dir: 1, fx: .5, paceAge: .2 }),
  chargeFlip: trendOf({ swim: 'warn', dir: 1, fx: .8, paceAge: .2 }),
  chargeLeftFlip: trendOf({ swim: 'warn', dir: -1, fx: .2, paceAge: .2 }),
  run: trendOf({ rushing: true, swim: 'pull', dir: 1, paceAge: .5, runLength: 1 }),
  runEnd: trendOf({ rushing: true, swim: 'pull', dir: 1, paceAge: .9, runLength: 1 }),
  back: trendOf({ swim: 'return', dir: -1 }),
  pullTurn: trendOf({ age: 1, turnAt: 1.3, nextRun: 99 }),
  pullPreempt: trendOf({ age: 1, turnAt: 1.3, nextRun: 1.2 }),
  drift: trendOf({ dir: 1 }),
  tired: trendOf({ stamina: 0, swim: 'warn' }),
 };
 const canvas = document.createElement('canvas'); canvas.width = 400; canvas.height = 700;
 const g = canvas.getContext('2d');
 const draw = (over) => {
  const st = cur().S; Object.assign(st, mk(over));
  art.paint(g, 400, 700, 1, st, .5, cur().E);
  return canvas.toDataURL();
 };
 cur().P.showStamina = true;
 const chargeRight = draw({ swim: 'warn', dir: 1, fx: .5, paceAge: .5, aim: -.1 });
 const chargeLeft = draw({ swim: 'warn', dir: -1, fx: .5, paceAge: .5, aim: .1 });
 const rushShot = draw({ rushing: true, swim: 'pull', dir: 1, paceAge: .5, aim: -.1 });
 const backShot = draw({ swim: 'return', dir: -1, paceAge: .2, aim: .1 });
 const rushOther = draw({ rushing: true, swim: 'pull', dir: -1, paceAge: .5, aim: .1 });
 cur().P.showStamina = false;
 const chargeRightHidden = draw({ swim: 'warn', dir: 1, fx: .5, paceAge: .5, aim: -.1 });
 cur().P.showStamina = true;
 // Restore live game to a harmless ready state so the running loop does not draw a fake fight.
 cur().S.phase = 'ready'; cur().S.age = 0; cur().P.showStamina = true; sync();
 return { unit, chargeDiffers: chargeRight !== chargeLeft, hiddenSame: chargeRight === chargeRightHidden,
  rushDiffers: rushShot !== rushOther,
  rushLen: rushShot.length, backLen: backShot.length, chargeLen: chargeRight.length,
  hasGuide: typeof Motion.guideTrend === 'function' };
}

// 钓鱼界面与手竿装配台里的卸力（drag）按钮：基础摩擦片只覆盖 偏松/适中/偏紧 三档并循环；
// 背包里未选手竿时点部件只会打开部件卡，不出现卸力按钮。
// 卸力不再有独立按钮：只在装配台点摩擦片槽位，在部件卡的档位条上点选 松/偏松/适中/偏紧/紧。
function drag(seed) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  enter(0, 4242);
  const audioLog = [];
  audio.play = function (n, g) { audioLog.push(n + ':' + (g ? (g.click || 1) : 1)); };
  cur().P.rod = 'hand'; // 手竿才有线轮与摩擦片
  cur().P.gear = { float: '', hook: '', spool: '', pad: '' };
  cur().P.parts = ['hookB', 'padA', 'padC']; cur().P.drag = 2;
  State.save(); sync();
  const saved = () => { try { return JSON.parse(localStorage.getItem('lake-v3')).drag; } catch (e) { return null; } };
  const out = {};
  // 静置时隐藏，抛竿后在摇轮附近调节卸力。
  const dragBtn = document.getElementById('hudDrag');
  out.hud = {
    pill: !!dragBtn,
    hiddenAtRest: dragBtn.hidden,
    inDeck: !!(dragBtn && dragBtn.closest('#deck')),
    deckAct: !!(dragBtn && dragBtn.dataset.act === 'drag'),
    text: dragBtn ? dragBtn.textContent.trim() : '',
    topActs: [...document.querySelectorAll('#top [data-act]')].map(e => e.dataset.act),
  };
  const hudEl = document.getElementById('hud');
  const readHud = () => ({
    label: dragBtn.getAttribute('aria-label'),
    pips: [...dragBtn.querySelectorAll('.padPips i')].map(i => i.classList.contains('on') ? 1 : 0).join(''),
    fill: dragBtn.querySelector('svg .washerFace')?.getAttribute('fill'),
    svg: !!dragBtn.querySelector('svg'),
    drag: cur().P.drag,
    saved: saved(),
    heat: dragBtn.dataset.heat || '',
  });
  cur().S.phase='waiting'; sync();
  // 基础摩擦片覆盖 偏松/适中/偏紧：默认适中 → 点一下偏紧 → 再点回偏松 → 再点回适中
  out.padHud0 = readHud();
  dragBtn.click(); out.padHud1 = readHud();
  dragBtn.click(); out.padHud2 = readHud();
  dragBtn.click(); out.padHud3 = readHud();
  // 发烫时图标边框跟着变黄/变红（和摇轮旁垫片同步）
  try {
    cur().S.padHeat = .5; battleHUD(); out.heatWarm = readHud().heat;
    cur().S.padHeat = .8; battleHUD(); out.heatHot = readHud().heat;
    cur().S.padHeat = 0; battleHUD(); out.heatCool = readHud().heat;
  } catch (e) { out.heatWarm = out.heatHot = out.heatCool = 'ERR:' + e.message; cur().S.padHeat = 0; }
  // 阶段表现：等鱼/遛鱼仍可点，提竿 QTE 时暂时变灰不可点
  const styleAt = ph => {
    const prev = hudEl.dataset.phase; hudEl.dataset.phase = ph;
    const cs = getComputedStyle(dragBtn);
    const r = cs.pointerEvents + '|' + cs.opacity + '|' + cs.borderRadius;
    hudEl.dataset.phase = prev; return r;
  };
  out.hudStyle = { ready: styleAt('ready'), waiting: styleAt('waiting'), fight: styleAt('fight'), bite: styleAt('bite'), submerged: styleAt('submerged') };
  const pop = () => document.getElementById('trayPop');
  const slot = key => pop().querySelector('[data-op="slot"][data-v="' + key + '"]');
  const range = () => {
    const box = pop().querySelector('.rigRange');
    return {
      live: !!(box && box.classList.contains('live')),
      aria: box ? box.getAttribute('aria-label') : '',
      items: box ? [...box.querySelectorAll('button, i')].map(el => ({
        tag: el.tagName.toLowerCase(), name: el.textContent.trim(), on: el.classList.contains('on'), cur: el.classList.contains('cur'),
        disabled: !!el.disabled, op: el.dataset.op || '',
      })) : [],
      value: cur().P.drag, saved: saved(),
    };
  };
  const step = i => {
    const b = pop().querySelector('.rigRange button[data-v="' + i + '"]');
    const disabled = b ? b.disabled : null;
    if (b && !b.disabled) b.click();
    return disabled;
  };
  releaseLine();openPage('bag');
  const pieces = () => [...document.querySelectorAll('#gridTray .piece')];
  const byName = n => pieces().find(el => (el.getAttribute('aria-label') || '').startsWith(n));
  // 1) 未选手竿时点备用摩擦片：档位条只是静态展示，没有可点的调档按钮
  pieces().find(el => el.classList.contains('pad')).click();
  out.spare = { hidden: pop().hidden, rig: pop().classList.contains('rig'), buttons: pop().querySelectorAll('.rigRange [data-op="dragset"]').length, range: range() };
  pieces().find(el => el.classList.contains('pad')).click();
  // 2) 点手竿 → 点基础片槽位：档位条变成可点的五档，基础片只亮 偏松/适中/偏紧
  byName(rodModels.rod.name).click();
  const compact = () => pop().querySelectorAll('[data-op="slot"]').length===6 && !pop().querySelector('.fitStats');
  out.compact = compact();
  slot('hook').click();
  const note = pop().querySelector('#fitNote');
  out.noteHidden = note.hidden;
  pop().querySelector('.fitName').click();
  out.noteShown = !note.hidden && !!note.textContent;
  slot('hook').click();
  out.refolded = compact();
  slot('pad').click();
  out.base0 = range();
  out.baseOff = step(0);  // 松 不在基础片覆盖范围：按钮禁用，点了不变
  out.base0b = range();
  out.baseTo3 = step(3); out.base3 = range();
  out.baseTo1 = step(1); out.base1 = range();
  // 3) 装碳纤硬片：档位条移到 适中/偏紧/紧（松/偏松禁用），点 紧 切到 86%，点 偏松 无效
  byName(parts.padC.name).click();
  out.oneTap = cur().P.gear.pad==='padC' && !byName(parts.padC.name)
    && !pop().querySelector('.fitActions [data-op="install"]');
  out.hard0 = range();
  out.hardOff = step(1); out.hard0b = range();
  out.hardTo4 = step(4); out.hard4 = range();
  out.hardTo2 = step(2); out.hard2 = range();
  // 4) 换装软薄摩擦片：档位条多出 松，点 松 切到 42%
  byName(parts.padA.name).click();
  out.swapped = cur().P.gear.pad==='padA' && !!byName(parts.padC.name)
    && !byName(parts.padA.name) && cur().P.parts.filter(id=>id==='padC').length===1;
  out.soft0 = range();
  out.softTo0 = step(0); out.soft = range();
  // 5) 竹竿（姜太公之杆）没有线轮与摩擦片：两样 UI 都隐藏，点卸力动作也不生效
  closePage();
  cur().S.phase = 'waiting'; cur().S.age = .2; cur().S.limit = 3;
  cur().P.rod = 'hand'; State.save(); sync();
  out.handWait = { dragHidden: dragBtn.hidden, wheelHidden: document.getElementById('wheel').hidden };
  cur().P.rod = 'bamboo'; State.save(); sync();
  const beforeBamboo = cur().P.drag;
  act('drag');
  out.bamboo = { dragHidden: dragBtn.hidden, wheelHidden: document.getElementById('wheel').hidden, rod: hudEl.dataset.rod, dragBefore: beforeBamboo, dragAfter: cur().P.drag };
  cur().P.rod = 'hand'; State.save(); sync();
  out.audio = audioLog.filter(Boolean).join(',');
  cur().P.gear = { float: '', hook: '', spool: '', pad: '' }; cur().P.parts = []; cur().P.drag = 2; cur().S.phase = 'ready'; State.save();
  return out;
}

// 手竿四槽装配台（图形化配装界面）：点部件→点槽位安装、点已装槽位卸下、拖进槽位安装、
// 部件卡用格条/来源徽章呈现；卸力在摩擦片卡的档位条上直接点选；背包满回滚。
async function rig(seed) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  const wait = () => new Promise(r => setTimeout(r, 0));
  enter(0, 4242);
  const audioLog = [];
  audio.play = function (n, g) { audioLog.push(n + ':' + (g ? (g.click || g.reel) : 1)); };
  const P = cur().P;
  P.rod = 'hand'; // 手竿才有四槽装配台与冲突提示
  P.coins = 500; P.gear = { float: '', hook: '', spool: '', pad: '' };
  P.parts = ['floatA', 'hookA', 'spoolA', 'padA', 'floatB', 'hookB', 'spoolB', 'padB', 'floatC', 'hookC', 'spoolC', 'padC'];
  P.drag = 2; State.save(); sync();
  const out = {};
  const pop = () => document.getElementById('trayPop');
  const pieces = () => [...document.querySelectorAll('#gridTray .piece')];
  const byName = name => pieces().find(el => (el.getAttribute('aria-label') || '').startsWith(name));
  const slot = key => pop().querySelector('.rigSlot[data-v="' + key + '"]');
  const SLOTS = ['float', 'hook', 'spool', 'pad'];
  const slotRead = () => Object.fromEntries(SLOTS.map(k => {
    const el = slot(k);
    return [k, { text: el ? el.textContent.replace(/\s+/g, ' ').trim() : '', base: el ? el.classList.contains('base') : null, on: el ? el.classList.contains('on') : null, want: el ? el.classList.contains('want') : null, sw: !!(el && el.querySelector('.rigSw')) }];
  }));
  const cardRead = () => {
    const c = pop().querySelector('.rigCard');
    if (!c) return null;
    const stat = s => ({ k: s.querySelector('i').textContent.trim(), n: s.querySelectorAll('s.on').length, d: s.classList.contains('up') ? 1 : s.classList.contains('down') ? -1 : 0 });
    return {
      text: c.textContent.replace(/\s+/g, ' ').trim(), base: c.classList.contains('base'),
      hasUnload: !!c.querySelector('.rigUnload'), unloadText: c.querySelector('.rigUnload') ? c.querySelector('.rigUnload').textContent.replace(/\s+/g, ' ').trim() : '',
      bars: [...c.querySelectorAll('.rigStat')].map(stat),
      rangeLive: !!c.querySelector('.rigRange.live'),
      range: [...c.querySelectorAll('.rigRange button, .rigRange i')].map(i => ({ tag: i.tagName.toLowerCase(), name: i.textContent.trim(), on: i.classList.contains('on'), cur: i.classList.contains('cur'), disabled: !!i.disabled, op: i.dataset.op || '' })),
      src: c.querySelector('.rigSrc') ? c.querySelector('.rigSrc').getAttribute('aria-label') : '',
      tier: c.querySelectorAll('.rigTier i').length,
      aria: c.getAttribute('aria-label') || '',
    };
  };
  const popRead = () => ({
    hidden: pop().hidden, rig: pop().classList.contains('rig'),
    slots: slotRead(), card: cardRead(),
    tip: pop().querySelector('.rigTip') ? pop().querySelector('.rigTip').textContent.replace(/\s+/g, ' ').trim() : '',
    hint: pop().querySelector('.rigHintInline') ? pop().querySelector('.rigHintInline').textContent.replace(/\s+/g, ' ').trim() : '',
    art: pop().querySelector('.rigArt') ? pop().querySelector('.rigArt').outerHTML : '',
    toast: $('toast').hidden ? '' : $('toast').textContent.trim(),
    rigHint: $('rigHint').hidden ? '' : $('rigHint').textContent.trim(),
    hasSteps: !!pop().querySelector('.rigStep, .pop-drag, #dragBtn'),
    gear: JSON.stringify(cur().P.gear), parts: cur().P.parts.join(','), drag: cur().P.drag,
    rodArt: byName('手竿') ? byName('手竿').innerHTML : '',
  });
  const dragBtn = i => {
    const b = pop().querySelector('.rigRange button[data-v="' + i + '"]');
    if (!b) return 'missing';
    if (b.disabled) return 'disabled';
    b.click(); return 'clicked';
  };
  openPage('bag');
  byName('手竿').click();
  out.open = popRead();
  // 1) 点背包部件：卡片换成格条指标 + 来源徽章；对应槽位高亮 want
  byName('细尾灵敏漂').click();
  out.pending = popRead();
  // 2) 点错槽位：提示只能装进漂座，待装状态不变
  slot('hook').click();
  out.wrongSlot = popRead();
  // 3) 点对应槽位装上：槽位去虚线、槽内小样/立竿图/背包竿图立刻变
  slot('float').click();
  out.installed = popRead();
  // 4) 再点已装槽位卸下：卡片变基础件（无卸下按钮），槽位回到基础件
  slot('float').click();
  out.unloaded = popRead();
  // 5) 拖拽安装：把中号韧钩拖到钩位
  out.dragState = {};
  {
    const el = byName('中号韧钩'), t = slot('hook').getBoundingClientRect(), r = el.getBoundingClientRect();
    const fire = (type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 7, clientX: x, clientY: y }));
    fire('pointerdown', r.left + 6, r.top + 6);
    fire('pointermove', r.left + 40, r.top + 40);
    fire('pointermove', t.left + t.width / 2, t.top + t.height / 2);
    out.dragState.dropHl = slot('hook').classList.contains('drop');
    fire('pointerup', t.left + t.width / 2, t.top + t.height / 2);
    out.dragState.after = popRead();
  }
  await wait(); // 拖拽结束会置 suppress 防抖，等一帧恢复再继续点按
  // 6) 点基础片槽位：卡片档位条变成可点的五档（偏松/适中/偏紧可用，松/紧禁用），没有卸下按钮
  slot('pad').click();
  out.padBase = popRead();
  out.baseTo3 = dragBtn(3);
  out.base3 = { drag: cur().P.drag, saved: JSON.parse(localStorage.getItem('lake-v3')).drag, card: cardRead() };
  // 7) 装碳纤硬片：档位条移到 适中/偏紧/紧；点 紧 切到 86%、点禁用的 松 无效、点 适中 回 62%
  byName('碳纤硬片').click();
  slot('pad').click();
  out.padHard = popRead();
  out.hardTo4 = dragBtn(4);
  out.hard4 = { drag: cur().P.drag, saved: JSON.parse(localStorage.getItem('lake-v3')).drag, card: cardRead() };
  out.hardOff = dragBtn(0);
  out.hard0 = { drag: cur().P.drag };
  out.hardTo2 = dragBtn(2);
  out.hard2 = { drag: cur().P.drag, card: cardRead() };
  // 8) 卸下碳纤硬片：回到基础片，档位落回基础片范围（卡片仍是可点的档位条）
  slot('pad').click();
  out.unloadPad = popRead();
  // 9) 装软薄摩擦片：档位条多出 松，点 松 切到 42%
  byName('软薄摩擦片').click();
  slot('pad').click();
  out.padSoft = popRead();
  out.softTo0 = dragBtn(0);
  out.soft0 = { drag: cur().P.drag, saved: JSON.parse(localStorage.getItem('lake-v3')).drag, card: cardRead() };
  // 10) 冲突搭配：换上细线浅杯 + 碳纤硬片 → 台内提醒条与湖面提示都给出同一句
  byName('细线浅杯').click();
  slot('spool').click();
  byName('碳纤硬片').click();
  slot('pad').click();
  out.conflict = popRead();
  closePage();
  out.hintConflict = { hidden: $('rigHint').hidden, text: $('rigHint').textContent.trim() };
  const G = JSON.parse(JSON.stringify(cur().P.gear));
  cur().P.gear = { float: '', hook: '', spool: '', pad: '' }; sync();
  out.hintBlank = { hidden: $('rigHint').hidden, text: $('rigHint').textContent.trim() };
  cur().P.gear = G; sync();
  // 11) 换线杯：线轮缠线厚度/线色立刻变
  cur().P.gear.spool = 'spoolC'; cur().S.phase = 'ready'; sync();
  out.spoolC = { line: $('woundLine').getAttribute('stroke'), coil: $('woundCoils').getAttribute('stroke'), width: $('woundLine').getAttribute('stroke-width'), padFill: $('padWasher').getAttribute('fill') };
  cur().P.gear.spool = 'spoolA'; sync();
  out.spoolA = { line: $('woundLine').getAttribute('stroke'), width: $('woundLine').getAttribute('stroke-width') };
  // 12) 背包满：卸下时背包放不下 → 回滚存档并提示先腾格子（临时让打包检查溢出）
  {
    cur().P.gear = { float: 'floatC', hook: '', spool: '', pad: '' };
    cur().P.parts = ['floatB']; cur().P.drag = 3; State.save();
    openPage('bag');
    byName('手竿').click();
    slot('float').click();
    const before = JSON.stringify(cur().P.gear) + ' | ' + cur().P.parts.join(',');
    const realBoard = createBoard;
    createBoard = o => o.pack ? { overflow: true } : realBoard(o);
    pop().querySelector('.rigUnload').click();
    createBoard = realBoard;
    out.fullRollback = {
      before, gear: JSON.stringify(cur().P.gear), parts: cur().P.parts.join(','),
      toast: $('toast').hidden ? '' : $('toast').textContent.trim(),
      savedGear: JSON.parse(localStorage.getItem('lake-v3')).gear.float,
    };
    pop().querySelector('.rigUnload').click();
    out.rollbackRecovered = { gear: JSON.stringify(cur().P.gear), parts: cur().P.parts.join(','), toast: $('toast').hidden ? '' : $('toast').textContent.trim() };
    closePage();
  }
  out.audio = audioLog.filter(Boolean).join(',');
  return out;
}

// 统一湖面透视：在水面层画出同一套投影，量出水纹圈与下潜漩涡在不同纵深下的实际屏幕半径/压扁/线宽。
// 下潜漩涡是唯一填充 rgba(8,38,52,…) 的椭圆；水纹圈取 ripple() 的两道主描边（#07405175 / #b5fff36e）。
function ripple(seed) {
 const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
 enter(0, 4242);
 const env = cur().E, w = 390, h = 844;
 const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
 const cx = cv.getContext('2d');
 const base = { phase: 'fight', stamina: 62, aim: 0, aimCenter: 0, band: .1, tension: 55, rushing: false, distance: 5, maxDistance: 20, dir: 1,
  fish: { id: 0, kg: .5 }, heavy: .5, tier: 0, load: .3, bendSide: 0, surge: 0, home: 0, swim: 'pull', paceAge: 0, runLength: 1, runWarning: 1,
  follow: 0, finished: false, finishTime: 0, counterFlash: 0, facing: 1, pulse: 0, age: 1.2, limit: 3, stow: null, target: 0, feedAge: 1,
  feedForce: 0, initial: 9, tries: 1, q: null, dive: 0, fx: .5, drift: 0, power: .2, tailTime: 0, landing: false, willBite: false };
 const read = (distance, dive, extra) => {
  const s = Object.assign({}, base, { distance, dive }, extra || {});
  const rec = []; let pend = [], pl = [];
  const P = CanvasRenderingContext2D.prototype, oE = P.ellipse, oF = P.fill, oS = P.stroke, oM = P.moveTo, oL = P.lineTo;
  const dF = Object.getOwnPropertyDescriptor(P, 'fillStyle'), dS = Object.getOwnPropertyDescriptor(P, 'strokeStyle');
  Object.defineProperty(P, 'fillStyle', { configurable: true, get: dF.get, set(v) { this.__rawFill = v; dF.set.call(this, v); } });
  Object.defineProperty(P, 'strokeStyle', { configurable: true, get: dS.get, set(v) { this.__rawStroke = v; dS.set.call(this, v); } });
  P.ellipse = function (x, y, rx, ry, rot, a0, a1) { const m = this.getTransform(); pend.push({ x, y, rx, ry, center: [m.e, m.f] }); return oE.apply(this, arguments); };
  P.moveTo = function (x, y) { pl = [[x, y]]; return oM.apply(this, arguments); };
  P.lineTo = function (x, y) { pl.push([x, y]); return oL.apply(this, arguments); };
  P.fill = function () { for (const p of pend) rec.push(Object.assign({ kind: 'fill', col: String(this.__rawFill) }, p)); pend = []; return oF.apply(this, arguments); };
  P.stroke = function () {
   for (const p of pend) rec.push(Object.assign({ kind: 'stroke', col: String(this.__rawStroke), lw: this.lineWidth }, p));
   if (pl.length > 1) rec.push({ kind: 'line', col: String(this.__rawStroke), lw: this.lineWidth, pts: pl });
   pend = []; pl = []; return oS.apply(this, arguments);
  };
  try { art.paint(cx, w, h, 1, s, 1.3 + (s.finishTime || 0), env); }
  finally {
    P.ellipse = oE; P.fill = oF; P.stroke = oS; P.moveTo = oM; P.lineTo = oL;
    Object.defineProperty(P, 'fillStyle', dF); Object.defineProperty(P, 'strokeStyle', dS);
  }
  const swirl = rec.filter(r => r.kind === 'fill' && /^rgba\(8,\s*38,\s*52/.test(r.col));
  const ring = rec.filter(r => r.kind === 'stroke' && (r.col.includes('07405175') || r.col.includes('b5fff36e')));
  const inner = rec.filter(r => r.kind === 'stroke' && r.col.includes('224,255,246')).map(r => +r.rx.toFixed(2));
  const wake = rec.filter(r => r.kind === 'line' && r.col.includes('234,255,248,.82'));
  const farEnds = wake.map(r => r.pts[r.pts.length - 1][0]);
  const maxBy = (arr, key) => arr.reduce((m, v) => v[key] > m ? v[key] : m, 0);
  const wakeDx = farEnds.length ? +(farEnds.reduce((a, b) => a + b, 0) / farEnds.length).toFixed(2) : 0;
  return {
   swirlRx: +maxBy(swirl, 'rx').toFixed(2), swirlRy: +maxBy(swirl, 'ry').toFixed(2), nSwirl: swirl.length,
   ringRx: +maxBy(ring, 'rx').toFixed(2), ringRy: +maxBy(ring, 'ry').toFixed(2), ringLw: +maxBy(ring, 'lw').toFixed(3), nRing: ring.length,
   inner, wakeN: wake.length, wakeDx, center: ring[0] && ring[0].center,
  };
 };
 return {
  quietRings: ['ready','casting','waiting','approach'].map(phase => read(6, 0, {
   phase, age: .6, limit: 1, willBite: false, falseKind: 'scratch',
  }).nRing),
  hookCenters: [0, .16, .44].map(age => read(6, 0, {
   phase: 'hook', hookFish: true, limit: .46, age, biteKind: 'xie',
   liftPoint: { x: .57, y: .52, bob: 1, dip: .85 },
  }).center),
  liftCenters: [0, .3, .6].map(finishTime => read(.6, 0, {
   stamina: 0, home: .8, finished: true, finishTime, fx: .62, surge: .01,
  }).center),
  near: read(1, 0), nearDive: read(1, 1), nearDiveTip: read(1, .03), mid: read(6.5, .5), far: read(18, 0), farDive: read(18, 1),
  swirl0: read(1, 1, { paceAge: 0 }), swirl1: read(1, 1, { paceAge: .14 }),
  calm: read(6, 1, { rushing: false, swim: 'pull', paceAge: .3 }),
  rushR: read(6, 1, { rushing: true, swim: 'rush', dir: 1, paceAge: .38, runLength: 1.2, runWarning: .7, surge: .052, heavy: .7 }),
  rushL: read(6, 1, { rushing: true, swim: 'rush', dir: -1, paceAge: .38, runLength: 1.2, runWarning: .7, surge: .052, heavy: .7 }),
 };
}

// 渔网满 96/96 时点水面抛竿会弹出渔网页；触屏随后补发的 click 会落到新页面同位置的鱼上，
// 必须被拦下来（不能"点水面顺手选中鱼/弹出拆解出售浮窗"），而之后正常点鱼仍要能选中。
function tapfull(seed) {
  try { Object.defineProperty(Document.prototype, 'hidden', { get() { return true; }, configurable: true }); } catch (e) {}
  T = 0; enter(0, seed); T = 0;
  const game = $('game'), S = State.S, box = game.getBoundingClientRect();
  const ev = (type, x, y) => game.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 1, clientX: x, clientY: y }));
  const cx = Math.round(box.left + box.width * .45), cy = Math.round(box.top + box.height * .42);
  const tapLake = () => { ev('pointerdown', cx, cy); ev('pointerup', cx, cy); };
  // 1) 渔网未满：点水面照常抛竿
  State.P.basket = []; State.P.gridV = 0; sync();
  tapLake();
  const normal = { phase: S.phase, page, overlayHidden: $('overlay').hidden };
  // 2) 渔网满：点水面弹出渔网页，同一次点击补发的 click 必须被吞掉
  enter(0, seed); T = 0;
  State.P.basket = Array.from({ length: 96 }, (_, i) => ({ id: 1, kg: 3.1 + i * .01, price: 26 }));
  State.P.gridV = 0; sync();
  tapLake();
  const opened = { phase: S.phase, page, overlayHidden: $('overlay').hidden, toast: $('toast').textContent.trim() };
  const hit = document.elementFromPoint(cx, cy);
  const piece = (hit && hit.closest('#gridTray .piece')) || document.querySelector('#gridTray .piece:not([hidden])');
  const fishUnder = !!(hit && hit.closest('#gridTray .piece'));
  if (piece) piece.click(); // 模拟触屏兼容事件补发的 click 落在鱼上
  const pop = $('trayPop');
  const afterGhost = { fishUnder, popVisible: pop ? !pop.hidden : null, selected: document.querySelectorAll('#gridTray .piece[aria-pressed=true]').length, page };
  // 3) 下一次正常点鱼（新 pointerdown 手势）仍能选中并弹出浮窗
  let afterTap = null;
  if (piece) {
    const r = piece.getBoundingClientRect(), px = Math.round(r.left + r.width / 2), py = Math.round(r.top + r.height / 2);
    piece.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerId: 1, clientX: px, clientY: py }));
    piece.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, button: 0, pointerId: 1, clientX: px, clientY: py }));
    piece.click();
    afterTap = { popVisible: pop ? !pop.hidden : null, selected: document.querySelectorAll('#gridTray .piece[aria-pressed=true]').length };
  }
  return { normal, opened, afterGhost, afterTap };
}

// 点水面提竿、环形 QTE 补竿、双手调卸力与装配台槽位回归。
function controls() {
  audio.init = audio.play = () => {};
  const state = State.S, root = $('game');
  // 浏览器不为脚本合成的触摸分配系统指针。
  root.setPointerCapture = () => {};
  const send = (type, x, y) => root.dispatchEvent(new PointerEvent(type, {
    bubbles: true, pointerType: 'touch', pointerId: 19, button: 0, clientX: x, clientY: y
  }));
  const check = (ok, message) => { if (!ok) throw new Error(message) };
  const zDist = (q, t) => { let best = .5; for (const c of q.zones) { const d = Math.abs(t - c); if (d < best) best = d; if (1 - d < best) best = 1 - d; } return best; };
  const tap = () => { send('pointerdown', 150, 300); send('pointerup', 150, 300); };
  for (const kind of ['dun','hei','song','xie']) {
    enter(0, 4242);
    State.P.rod = 'hand'; State.save(); // 手竿才有线轮与摩擦片
    // 滑动/取消手势不是点水面：待机时按下再取消不会抛竿
    send('pointerdown', 130, 430); send('pointercancel', 130, 220);
    check(current()==='ready','取消手势不应抛竿');
    Object.assign(state, {biteKind:kind, fish:{id:1,kg:8,price:64}, willBite:true});
    takeFloat();
    const beforeDrag = { kind: state.biteKind, limit: state.limit };
    $('hudDrag').click();
    check(current()==='submerged' && state.biteKind===beforeDrag.kind && state.limit===beforeDrag.limit, '切卸力丢漂相');
    // 浮漂完全沉没：手指按下瞬间即判定提竿（不等抬手）→ 直接进环形提竿 QTE
    send('pointerdown', 130, 430);
    check(current()==='bite' && state.hookFish && !$('qte').hidden, '按下瞬间应判定提竿 ' + kind);
    send('pointermove', 130, 426); send('pointerup', 130, 430);
    check(current()==='bite' && state.q.hits===0 && state.q.miss===0, '抬手不应重复触发提竿 ' + kind);
    openPage('bag');
    check(!page,'提竿判定中不应打开背包');
    tick(.2);
    check(current()==='bite','提竿 QTE 不应自动跳走');
    const q=state.q;
    check(q && q.zones.length===3 && q.need===2, '8 kg 大鱼应 3 个绿区并需补竿一次');
    // 指针在绿区外点：记一次失误，不改变阶段
    state.age=Math.max(state.age,q.armed,q.blocked)+.01;
    q.turn=((q.zones[0]+.5)%1+1)%1;
    qteHUD();
    check($('qte').dataset.state==='seek','绿区外误亮');
    tap();
    check(q.hits===0 && q.miss===1 && current()==='bite','绿区外点击应记失误');
    // 指针转进绿区：高亮与实际判定同步，点中算一次
    state.age=Math.max(state.age,q.armed,q.blocked)+.01;
    q.turn=q.zones[0];
    qteHUD();
    check($('qte').dataset.state==='in','高亮与实际判定不同步');
    tap();
    check(q.hits===1 && current()==='bite' && $('qte').dataset.state==='seek', '补竿区外误亮');
    // 第二轮：指针转进新绿区再点 → 进入遛鱼
    state.age=Math.max(state.age,q.armed,q.blocked)+.01;
    q.turn=q.zones[0];
    qteHUD();
    check($('qte').dataset.state==='in','第二轮高亮不同步');
    tap();
    check(current()==='hook' && $('qte').hidden, '补竿命中后应先播双手用力提竿动画并收起圆环');
    openPage('bag');
    check(!page,'双手提竿动画中不应打开背包');
    tick(.8);
    check(current()==='fight' && !$('wheel').hidden, '补竿提竿动画结束未进入线轮遛鱼');
    send('pointerdown', 100, 350); send('pointermove', 155, 350);
    const oldAim=state.aim;
    $('hudDrag').click();
    send('pointermove', 55, 350);
    check(state.aim<oldAim, '换卸力中断另一指控竿');
    send('pointerup', 55, 350);
  }
  enter(0,4242);
  State.P.rod = 'hand'; State.save(); sync();
  State.P.parts=['padC'];openPage('bag');
  const handPiece = [...document.querySelectorAll('.piece.tool')].find(el => (el.getAttribute('aria-label') || '').startsWith('手竿'));
  handPiece.click();
  const pad = document.querySelector('.piece.pad');
  const slot = () => document.querySelector('.rigSlot.p-pad').getBoundingClientRect();
  const fire = (type,x,y) => pad.dispatchEvent(new PointerEvent(type, {bubbles:true, pointerId:23, button:0, clientX:x,clientY:y}));
  const t = slot(), r=pad.getBoundingClientRect();
  fire('pointerdown', r.x+8,r.y+8); fire('pointermove',r.x+30,r.y+30);
  check(Math.abs(slot().y-t.y)<1, '拖动导致槽位跳动');
  fire('pointerup',t.x+t.width/2,t.y+t.height/2);
  check(State.P.gear.pad==='padC','装配失败');
  State.P.drag=4;
  const original=createBoard;
  try {
    createBoard=o=>o.pack?{overflow:true}:original(o);
    document.querySelector('.rigUnload').click();
    check(State.P.gear.pad==='padC' && State.P.drag===4, '卸下失败应恢复原装配和卸力');
  } finally { createBoard=original }
  return true;
}

// 姜太公之杆（默认竹竿）与手竿：背包浮窗、换竿、湖面 HUD 与画风（竹节小图）回归。
function rod(seed) {
  const cur = () => (typeof State !== 'undefined') ? State : { P: P, S: S, E: E };
  enter(0, 4242);
  const out = {};
  const P = cur().P;
  const pop = () => document.getElementById('trayPop');
  const pieces = () => [...document.querySelectorAll('#gridTray .piece')];
  const byName = n => pieces().find(el => (el.getAttribute('aria-label') || '').startsWith(n));
  const savedRod = () => { try { return JSON.parse(localStorage.getItem('lake-v3')).rod; } catch (e) { return null; } };
  const clean = s => s.replace(/\s+/g, ' ').trim();
  openPage('bag');
  // 1) 新档默认拿姜太公之杆：背包里两把竿，竹竿带 held，手竿不带
  const bPiece = byName('姜太公之杆'), hPiece = byName('手竿');
  out.initial = {
    rod: P.rod,
    bambooHeld: !!(bPiece && bPiece.classList.contains('held')),
    handHeld: !!(hPiece && hPiece.classList.contains('held')),
    bambooAria: bPiece ? bPiece.getAttribute('aria-label') : '',
    bambooArt: bPiece ? bPiece.innerHTML : '',
    handArt: hPiece ? hPiece.innerHTML : '',
  };
  // 2) 点姜太公之杆：竹竿说明浮窗（竹节小图 + 竹竿标签 + 平均 12 分钟一口的概率说明），没有装配台/槽位，当前使用不可再点
  bPiece.click();
  const bp = pop();
  const bBtn = bp.querySelector('button[data-act="rod"]');
  out.bambooPop = {
    hidden: bp.hidden, rig: bp.classList.contains('rig'),
    title: bp.querySelector('.pop-head strong') ? bp.querySelector('.pop-head strong').textContent : '',
    tag: bp.querySelector('.rodTag') ? bp.querySelector('.rodTag').textContent : '',
    slots: bp.querySelectorAll('.rigSlot').length,
    text: clean(bp.textContent),
    fig: bp.querySelector('.rodFig') ? bp.querySelector('.rodFig').innerHTML : '',
    btn: bBtn ? { v: bBtn.dataset.v, disabled: bBtn.disabled } : null,
    onText: bp.querySelector('.pop-acts button[disabled]') ? clean(bp.querySelector('.pop-acts button[disabled]').textContent) : '',
  };
  // 3) 点手竿：四槽装配台 + 换竿条（当前拿着姜太公之杆 → 换上手竿）
  hPiece.click();
  const swBtn = () => bp.querySelector('.rodSwitch button[data-act="rod"]');
  out.handPop = {
    rig: bp.classList.contains('rig'),
    slots: bp.querySelectorAll('.rigSlot').length,
    rodSwitch: bp.querySelector('.rodSwitch') ? clean(bp.querySelector('.rodSwitch').textContent) : '',
    switchV: swBtn() ? swBtn().dataset.v : '',
    art: bp.querySelector('.rigArt') ? bp.querySelector('.rigArt').outerHTML : '',
  };
  // 4) 换上手竿：立即存档、背包重绘（手竿 held / 竹竿不再 held），浮窗变为当前使用手竿
  swBtn().click();
  out.toHand = { rod: P.rod, saved: savedRod(), page, toast: clean($('toast').textContent), toastHidden: $('toast').hidden,
    handHeld: !!(byName('手竿') && byName('手竿').classList.contains('held')),
    bambooHeld: !!(byName('姜太公之杆') && byName('姜太公之杆').classList.contains('held')),
    bambooAria: byName('姜太公之杆') ? byName('姜太公之杆').getAttribute('aria-label') : '' };
  byName('手竿').click();
  const bp2 = pop(); // 换竿后 openPage('bag') 重建了托盘与浮窗
  out.handPopOn = {
    rodSwitch: bp2.querySelector('.rodSwitch') ? clean(bp2.querySelector('.rodSwitch').textContent) : '',
    hasBtn: !!bp2.querySelector('.rodSwitch button[data-act="rod"]'),
    on: !!bp2.querySelector('.rodSwitch .rodOn'),
  };
  byName('姜太公之杆').click();
  const offBtn = bp2.querySelector('.pop-acts button[data-act="rod"]');
  out.bambooPopOff = { btn: offBtn ? { v: offBtn.dataset.v, disabled: offBtn.disabled } : null, on: !!bp2.querySelector('.pop-acts button[disabled]') };
  // 5) 设为默认：换回竹竿
  if (offBtn) offBtn.click();
  out.toBamboo = { rod: P.rod, saved: savedRod(), toast: clean($('toast').textContent),
    handHeld: !!(byName('手竿') && byName('手竿').classList.contains('held')),
    bambooHeld: !!(byName('姜太公之杆') && byName('姜太公之杆').classList.contains('held')) };
  closePage();
  // 6) 湖面：竹竿时没有线轮与摩擦片，浮漂前的提醒说明愿者上钩；手竿两样都在；竿的画风不同
  const hud = $('hud'), wheelEl = $('wheel'), dragEl = $('hudDrag'), S = cur().S;
  const paint = () => { const cv = document.createElement('canvas'); cv.width = 400; cv.height = 700; art.paint(cv.getContext('2d'), 400, 700, 1, S, .5, cur().E); return cv.toDataURL(); };
  Object.assign(S, { phase: 'waiting', age: .2, limit: 3, fish: { id: 1, kg: 3 }, distance: 10, initial: 10, fx: .5, target: .2, tries: 1 });
  P.rod = 'bamboo'; State.save(); sync();
  out.lakeBamboo = { rod: hud.dataset.rod, wheelHidden: wheelEl.hidden, dragHidden: dragEl.hidden, shot: paint() };
  P.rod = 'hand'; State.save(); sync();
  out.lakeHand = { rod: hud.dataset.rod, wheelHidden: wheelEl.hidden, dragHidden: dragEl.hidden, shot: paint() };
  Object.assign(S, { phase: 'ready', age: 0, limit: 0, fish: null, tension: 0 });
  P.rod = 'bamboo'; State.save(); sync();
  out.hintBamboo = { hidden: $('rigHint').hidden, text: clean($('rigHint').textContent) };
  P.rod = 'hand'; State.save(); sync();
  out.hintHand = { hidden: $('rigHint').hidden, text: clean($('rigHint').textContent) };
  return out;
}

// 姜太公之杆（竹竿）：真实 rules + fight 集成——等鱼无假口；到点才有唯一真口（固定提竿窗口）；
// submerged 不提竿超时或 QTE 错过之后，鱼跑掉并重新按指数分布等下一口，绝不连续咬钩。
function bamboo() {
  const P = State.P, S = State.S;
  enter(0, 1234);
  P.rod = 'bamboo'; State.save(); closePage(); sync();
  if (S.phase !== 'ready') releaseLine();
  const origRandom = Math.random;
  const stepUntil = (pred, maxSteps = 20000) => {
    for (let i = 0; i < maxSteps && !pred(); i++) tick(.05);
    return pred();
  };
  try {
    Math.random = () => .5; // 第一次采样 biteAt = -ln(.5)*720 ≈ 499.07s
    cast();
    const firstBiteAt = S.biteAt;
    const phases = new Set();
    let maxDip = 0;
    for (let i = 0; i < 600; i++) { tick(.5); phases.add(S.phase); maxDip = Math.max(maxDip, Math.abs(Motion.floatDip(S))); }
    const quiet = { phases: [...phases].sort(), maxDip, phase: S.phase, willBite: !!S.willBite, firstBiteAt: +firstBiteAt.toFixed(2) };
    // 让咬钩时刻就在 0.5 秒后：应当进入 willBite=true 的真口 approach，再进入固定窗口的 submerged
    S.biteAt = S.biteWait + .5;
    const reachedApproach = stepUntil(() => S.phase === 'approach');
    const approachPhase = S.phase, realBite = S.willBite;
    const reachedSub = stepUntil(() => S.phase === 'submerged');
    const sub = { reached: reachedSub, phase: S.phase, limit: +S.limit.toFixed(3) };
    // 错过真口收回竿，必须手动重抛，才会重新采样等待时间。
    Math.random = () => .25;
    const returned = stepUntil(() => S.phase === 'ready', 60);
    const afterMiss = { returned, phase: S.phase, silent: $('toast').hidden };
    cast();stepUntil(() => S.phase === 'waiting',60);
    afterMiss.biteAt=+S.biteAt.toFixed(2);
    for (let i = 0; i < 120; i++) tick(.5);
    const after60s = { phase: S.phase, biteWait: +S.biteWait.toFixed(2), willBite: !!S.willBite };
    // 第二次真口提竿，让圆环判定超时。收竿后验证重新抛竿。
    S.biteAt = S.biteWait + .5;
    stepUntil(() => S.phase === 'submerged',120);
    liftRod();
    const reachedBite = stepUntil(() => S.phase === 'bite');
    const returnedFromQte = stepUntil(() => S.phase === 'ready',300);
    const afterQteMiss = { reached: reachedBite, returned: returnedFromQte, phase: S.phase, biteWait: S.biteWait };
    cast();afterQteMiss.biteAt=+S.biteAt.toFixed(2);
    releaseLine(); P.rod = 'bamboo'; State.save(); sync();
    // 顺手验证渔网上方不显示数量角标（aria-label 无障碍读数仍保留）
    P.basket = [{ id: 1, kg: 2, price: 20 }, { id: 2, kg: 1.5, price: 12 }]; sync();
    const badgeEl = document.getElementById('basketLabel');
    const basketBadge = { hidden: badgeEl ? badgeEl.hidden : null, text: badgeEl ? badgeEl.textContent : '', display: badgeEl ? getComputedStyle(badgeEl).display : 'missing', aria: document.getElementById('basketBtn').getAttribute('aria-label') };
    return { reachedApproach, quiet, approachPhase, realBite, sub, afterMiss, after60s, afterQteMiss, basketBadge };
  } finally {
    Math.random = origRandom;
  }
}

// Visit each shop, including after browsing a different water in the field guide.
function shops() {
  audio.play = () => {};
  const panel = $('panel');
  const query = selector => panel.querySelector(selector);
  const buy = () => query('[data-act="buy"]');
  const chosen = () => Number(buy().dataset.v);
  const pack = ({coins, stock, bag, parts}) => ({coins, stock:[...stock], bag:{...bag}, parts:[...parts]});
  const visits = [];
  for (let region = -1; region < waters.length; region++) {
    closePage();
    State.P = State.blank();
    State.P.region = region;
    enter(0, 4242, region);
    const {name, keeper, portrait, special} = localShop(region);
    const sku = 12 + region;
    State.P.coins = special.price - 1;
    if (region === -1) openPage('book', 3);
    openPage('shop');
    const initial=chosen();query('.shopPack').click();
    const visit = {
      region, name, keeper, portrait, special, initial,
      label: query('.shopName').textContent.trim(),
      merchant: query('.merchantName').textContent.trim(),
      picture: query('.keeperPic[data-portrait]').dataset.portrait,
      shelf: Array.from(panel.querySelectorAll('[data-act="inspect"]'), el => Number(el.dataset.v)).sort((a,b) => a-b),
      featured: chosen(), unaffordable: buy().disabled, before: pack(State.P)
    };
    act('buy', sku);
    visit.afterShort = pack(State.P);
    State.P.coins = 10000;
    act('inspect', 0);
    visit.funded = pack(State.P);
    for (const id of [region === -1 ? 12 : 11, 999]) {
      act('inspect', id);
      act('buy', id);
    }
    visit.afterInvalid = pack(State.P);
    visit.retained = chosen();
    act('inspect', sku);
    visit.reselected = chosen();
    buy().click();
    visit.awarded = pack(State.P);
    if (State.saveOK) visit.saved = pack(JSON.parse(localStorage.getItem('lake-v3')));
    visits.push(visit);
  }
  State.P = State.blank();
  State.P.region = State.E.region;
  State.P.bait = 2;
  openPage('bait'); openPage('shop');
  const bait = chosen();
  buy().click();
  query('.rackNav button:nth-child(2)').click();
  const first = chosen();
  query('.showArrow[data-v="-1"]').click();
  const last = chosen();
  query('.showArrow[data-v="1"]').click();
  const wrapped = chosen();
  query('.rackNav button:nth-child(3)').click();
  const slots = Array.from(panel.querySelectorAll('.slotNav button'),b=>b.textContent);
  query('.slotNav button:nth-child(5)').click();
  query('[data-act="inspect"][data-v="7"]').click();
  buy().click();
  const disabled = buy().disabled;
  act('buy', 7);
  return {visits, bait, first, last, wrapped, slots, disabled, basics: pack(State.P)};
}

// 随机脱手：千分之一的鱼落到手里后仍有 4 秒反应窗口（显示完整渔获与放生/入网按钮），
// 最后 1.5 秒按钮闪动并甩水声，没点才会转 escaped；这期间点入网仍可保住。
function slip(seed) {
 const plays=[];
 const play=n=>plays.push(n);
 audio.play=play;
 State.P=State.blank();
 enter(0,seed);
 const S=State.S;
 const orig=Math.random;
 const landFlee=()=>{
  Object.assign(S,{phase:'fight',age:1,stamina:0,finished:true,finishTime:.7,fish:{id:1,kg:3.2,price:26},aim:0});
  Math.random=()=>0;land();Math.random=orig;
 };
 landFlee();
 const atLand={phase:S.phase,slip:S.slip,escapeAt:S.escapeAt,struggleAt:String(S.struggleAt),
  html:$('landed').innerHTML,buttons:$('landed').querySelectorAll('button').length,name:species[S.fish.id].name};
 // 1 秒不点：仍在手里，按钮还在，没有水声
 let frames=0;
 while(frames<60){tick(1/60);frames++}
 const after1s={phase:S.phase,age:+S.age.toFixed(2),buttons:$('landed').querySelectorAll('button').length,
  flop:plays.includes('flop'),stillHasKeep:$('landed').innerHTML.includes('放入渔网')};
 // 挣扎提示开始：水声响起
 while(S.age<S.struggleAt+.05&&S.phase==='landed'){tick(1/60);frames++}
 const atWarn={phase:S.phase,flop:plays.includes('flop'),struggled:!!S.struggled};
 // 继续不点直到脱手
 while(S.phase!=='escaped'&&frames<400){tick(1/60);frames++}
 const after={phase:S.phase,frames,html:$('landed').innerHTML};
 releaseLine();
 const back=State.S.phase;
 // 同样抽中脱手的鱼，落到手后立刻点入网可以保住
 const basket0=State.P.basket.length,total0=State.P.total;
 plays.length=0;
 landFlee();
 const keepable={phase:S.phase,slip:S.slip,buttons:$('landed').querySelectorAll('button').length};
 while(S.age<1.2)tick(1/60);
 keep();
 const kept={phase:current(),basket:State.P.basket.length-basket0,total:State.P.total-total0};
 return {atLand,after1s,atWarn,after,back,keepable,kept};
}

// 控制台顶部版本信息：显示 版本 x.y.z · 构建 源码短哈希 · 构建日期，由 build.cjs 注入。
function version(seed) {
 audio.play=()=>{};
 State.P=State.blank();
 enter(0,seed);
 $('settings').click();
 const btn=document.querySelector('#panel [data-act="console"]');
 if(!btn)return {page,missing:true};
 btn.click();
 const el=$('appVersion'),panel=$('panel').innerText;
 const info=APP_VERSION;
 return {page,text:el?el.textContent:'',textFn:versionText(),build:info.build,date:info.date,
  top:el?Math.round(el.getBoundingClientRect().top):0,aboveCoins:!!el&&panel.indexOf('版本 ')<panel.indexOf('金币')};
}

module.exports = { controls, play, menus, miss, sites, boot, gauge, resume, qte, bigfish, settings, energy, trend, drag, rig, ripple, tapfull, rod, bamboo, shops, slip, version };

module.exports.atlas = function atlas(){
  const cells=()=>[...document.querySelectorAll('.fieldGrid [data-specimen]')];
  const index=()=>cells().map(n=>[+n.dataset.specimen,Number(n.querySelector('.fishNumber').textContent)]);
  const start=[State.E.region,State.P.coins],known=species.findIndex(f=>f.no===4);
  State.P.records[known]=species[known].min;
  openPage('map');document.querySelector('.atlasTabs [data-act=book]').click();
  const list=index(),numbers=new Map(list);
  const sequence=list.every(([id,no],i)=>no===i+1&&(species[id].no??no)===no);
  const locked=cells()[0];
  locked.click();
  const clue=!!document.querySelector('.fieldEntry .clue')&&!document.querySelector('.size-guide')&&!locked.textContent.includes(species[0].name);
  cells()[3].click();
  const name=document.querySelector('.entryTitle strong').textContent;
  document.querySelector('.size-guide button').click();
  const study=bookPreview?.fish.id===known;
  endPreview();
  const maps=[-1,...waters.keys()].map(region=>{
    document.querySelector('.fieldHead .inlet[data-v="'+region+'"]').click();
    const rows=index(),ids=chartIds(region);
    return rows.length===ids.length && new Set(rows.map(([i])=>i)).size===ids.length &&
      rows.every(([id,n],j)=>ids.includes(id)&&numbers.get(id)===n&&(!j||n>rows[j-1][1]));
  });
  document.querySelector('.allWaters').click();
  return {count:numbers.size,sequence,clue,name,study,maps,unchanged:start[0]===State.E.region&&start[1]===State.P.coins,back:index().length};
};

// 从真正的空存档首屏出发，不手动写入阶段、鱼获、体力或命中结果。
module.exports.lesson = async function lesson() {
  const s = State.S;
  const dt = 1 / 60;
  const coachShown = () => !!$('lessonCoach')?.getClientRects().length;
  const snapshot = () => ({
    phase: current(), active: !!s.lesson, status: State.P.lakeLesson,
    total: State.P.total, net: State.P.basket.length, best: State.P.records[0],
    released: State.P.smallReleased, coins: State.P.coins
  });
  const initial = { home: State.E.region === -1, active: !!s.lesson, coach: coachShown() };
  function click(selector) {
    const el = document.querySelector(selector);
    if (!el || el.disabled || !el.getClientRects().length) throw Error('Unavailable control: ' + selector);
    el.click();
  }
  function replay() {
    click('#location');
    click('#panel [data-act="lesson"]');
    if (page || !s.lesson || current() !== 'ready') throw Error('Map did not start the lesson');
  }
  function until(label, ok, seconds, drive) {
    for (let i = 0; i < seconds * 60; i++) {
      if (ok()) return;
      if (drive) drive();
      T += dt;
      tick(dt);
    }
    throw Error('Timed out at ' + label + ' in ' + current() + ', stamina ' + s.stamina);
  }
  function fishOnce() {
    lakeTap();
    until('float', () => current() === 'submerged', 16);
    lakeTap();
    until('green zone', () => current() === 'bite' && Fight.inZone(), 10);
    lakeTap();
    until('fight', () => current() === 'fight', 4);
    const reel = rodNow().reel;
    until('landing', () => current() === 'landed', 90, () => {
      moveRod(s.aimCenter);
      pushLine(s.stamina === 0 ? 1 : s.tension > 75 ? -.5 : 0);
    });
    return { reel, fish: species[s.fish.id].name, kg: s.fish.kg };
  }
  const first = fishOnce();
  keep();
  const kept = snapshot();
  const saved = JSON.parse(localStorage.getItem('lake-v3')).lakeLesson;

  // 用无渔轮的竹竿和有限的活饵重练，借用的渔具不应影响实际装备。
  State.P.rod = 'bamboo';
  State.P.bait = 3;
  State.save();
  sync();
  const gear = () => JSON.stringify([State.P.rod, State.P.rigs, State.P.gear, State.P.bait, State.P.stock, State.P.drag]);
  const before = gear();
  replay();
  const practice = fishOnce();
  Rules.releaseFish();
  const released = snapshot();
  replay();
  click('[data-act="skipLesson"]');
  return { initial, first, kept, saved, practice, released, skipped: snapshot(),
    restored: gear() === before && !rodNow().reel };
};


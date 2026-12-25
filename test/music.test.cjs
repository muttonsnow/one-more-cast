'use strict';
// End-to-end check of the CC0 lake ambience loop and CC BY idle instrumental music.
// Opens the built single-file index.html over file:// in headless Chrome with autoplay allowed,
// then verifies real <audio> loading/playback from assets/audio/, lazy music creation,
// slow fade-in during idle, track rotation, fade-out/pause on activity, mute and background sleep.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const htmlFile = path.join(root, 'index.html');
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean).find(p => fs.existsSync(p));

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function launch(profile) {
  const proc = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
    '--autoplay-policy=no-user-gesture-required',
    '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-sync', '--disable-component-update',
    '--user-data-dir=' + profile, '--remote-debugging-port=0', 'about:blank',
  ], { stdio: 'ignore' });
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 300 && !fs.existsSync(portFile); i++) await sleep(50);
  const port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
  for (let i = 0; i < 100; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find(t => t.type === 'page');
      if (page) return { proc, wsUrl: page.webSocketDebuggerUrl };
    } catch {}
    await sleep(50);
  }
  throw new Error('Chrome DevTools target not ready');
}

function scenario() {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ok = (cond, msg) => { if (!cond) throw new Error('ASSERT: ' + msg); };
  return (async () => {
    audio.init();
    const t0 = performance.now();
    await sleep(1200);
    const initial = audio.debug();
    ok(audio.on, 'sound should start enabled');
    ok(initial.lakeSrc, 'lake ambience element created');
    ok(/\.(ogg|wav)$/.test(initial.lakeSrc), 'lake src points to local ogg/wav: ' + initial.lakeSrc);
    const els = audio._els();
    ok(els.lake && els.lake.readyState >= 2 && !els.lake.error, 'lake audio decoded from local file (readyState=' + (els.lake && els.lake.readyState) + ')');
    ok(!els.lake.paused && els.lake.currentTime > 0, 'lake loop is actually playing');
    ok(initial.musicPaused === null && els.music.length === 0, 'idle music lazy-loaded: not fetched before idle');
    ok(initial.lakeVol >= 0 && initial.lakeVol <= 0.021, 'lake volume never exceeds the low cap while fading in (got ' + initial.lakeVol.toFixed(3) + ')');

    // Phase 1: ready (idle) -> music should start after ~2.5s and fade in over ~7s.
    phase('ready');
    await sleep(4200);
    const early = audio.debug();
    ok(early.musicSrc.indexOf('idle-meditation-impromptu-01.mp3') !== -1, 'first idle track is Meditation Impromptu 01');
    ok(early.musicPaused === false, 'idle music playing in ready phase');
    // 无头环境 sleep(4200) 可能因系统负载多跑一两秒，淡入进度按 7 秒线性推进，这里留足抖动余量。
    ok(early.musicEnv > 0.03 && early.musicEnv < 0.65 && early.musicVol < 0.14, 'early music fade-in still soft (env=' + early.musicEnv.toFixed(3) + ', vol=' + early.musicVol.toFixed(3) + ')');
    const m0 = audio._els().music[0];
    ok(m0 && !m0.error && m0.duration > 180, 'track 01 decoded, duration=' + (m0 && m0.duration));
    const ctA = m0.currentTime;
    await sleep(1500);
    ok(m0.currentTime - ctA > 0.8, 'music currentTime advances during playback');

    await sleep(8200);
    const settled = audio.debug();
    ok(settled.musicVol >= 0.18 && settled.musicVol <= 0.21, 'music reaches gentle target volume ~0.2 (got ' + settled.musicVol.toFixed(3) + ')');
    ok(settled.lakeVol >= 0 && settled.lakeVol <= 0.021 && els.lake.volume <= 0.021, 'lake ambience never exceeds gentle target ~0.02 instead of ramping to full volume (got lakeVol=' + settled.lakeVol.toFixed(3) + ', el.volume=' + els.lake.volume + ')');

    // Track rotation: finishing track 01 advances to track 02 and keeps playing.
    m0.dispatchEvent(new Event('ended'));
    await sleep(1800);
    const sw = audio.debug();
    ok(sw.musicIdx === 1 && sw.musicSrc.indexOf('idle-meditation-impromptu-02.mp3') !== -1, 'rotated to track 02');
    ok(sw.musicPaused === false && audio._els().music[1].currentTime > 0, 'track 02 playing from local MP3');
    ok(audio._els().music[0].paused === true, 'previous track paused after rotation');

    // Waiting phase is also idle when there is no input.
    phase('waiting', 999);
    heldKeys.add('Space'); // pretend active player input without touching reel motion
    await sleep(3000);
    const active = audio.debug();
    ok(active.musicPaused === true && active.musicVol === 0, 'music fades out and pauses once player operates');
    heldKeys.clear();

    // Waiting idle again resumes music after the idle delay.
    phase('waiting', 999);
    await sleep(4500);
    ok(audio.debug().musicPaused === false, 'music resumes when waiting quietly again');

    // Mute switch silences and pauses everything immediately; unmute brings lake back.
    audio.set(false);
    const off = audio.debug();
    ok(!off.enabled && els.lake.paused && audio._els().music.every(m => m.paused), 'mute pauses lake and music');
    audio.set(true);
    await sleep(1500);
    ok(audio.debug().enabled && !els.lake.paused, 'unmute resumes lake ambience');

    // Background sleep pauses media; returning to foreground resumes.
    audio.sleep();
    ok(els.lake.paused && audio._els().music.every(m => m.paused), 'sleep() pauses media');
    audio.init();
    await sleep(800);
    ok(!els.lake.paused, 'foreground init resumes lake');

    return { ok: true, lakeSrc: initial.lakeSrc, track1Dur: +m0.duration.toFixed(1), track2Dur: +(audio._els().music[1].duration || 0).toFixed(1), peakEarlyVol: +early.musicVol.toFixed(3), settledVol: +settled.musicVol.toFixed(3), elapsedMs: Math.round(performance.now() - t0) };
  })();
}

(async () => {
  assert(CHROME, 'No Chrome/Edge found; set CHROME_PATH');
  assert(fs.existsSync(htmlFile), 'run node src/build.cjs first');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'omc-music-'));
  let proc;
  try {
    const target = await launch(profile);
    proc = target.proc;
    const ws = new WebSocket(target.wsUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
    let seq = 0;
    const pending = new Map();
    const errors = [];
    ws.addEventListener('message', ev => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
      else if (m.method === 'Runtime.exceptionThrown') {
        const d = m.params.exceptionDetails;
        errors.push(d.exception ? (d.exception.description || d.exception.value) : d.text);
      } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
        errors.push('console.error: ' + m.params.args.map(a => a.value ?? a.description).join(' '));
      }
    });
    const send = (method, params = {}) => new Promise(res => {
      const id = ++seq;
      pending.set(id, res);
      ws.send(JSON.stringify({ id, method, params }));
    });
    await send('Runtime.enable');
    await send('Page.enable');
    await send('Page.navigate', { url: pathToFileURL(htmlFile).href });
    let booted = false;
    for (let i = 0; i < 200 && !booted; i++) {
      const r = await send('Runtime.evaluate', {
        expression: `document.readyState==='complete' && typeof audio==='object' && typeof phase==='function'`,
        returnByValue: true,
      });
      booted = !!(r.result && r.result.result && r.result.result.value);
      if (!booted) await sleep(50);
    }
    assert(booted, 'game did not boot');
    const expr = `(${scenario.toString()})()`;
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.exceptionDetails) {
      const d = r.result.exceptionDetails;
      throw new Error('scenario threw: ' + (d.exception ? (d.exception.description || d.exception.value) : d.text));
    }
    ws.close();
    assert.deepEqual(errors, [], 'runtime/console errors: ' + errors.join(' | '));
    assert(r.result.result.value && r.result.result.value.ok, 'scenario did not pass');
    console.log('music.test.cjs: CC0 lake loop, idle music lazy fade-in, rotation, activity fade-out, mute and background pause ok ->', JSON.stringify(r.result.result.value));
  } finally {
    try { proc && proc.kill(); } catch {}
    await sleep(200);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 }); } catch {}
  }
})().catch(e => { console.error(e.stack || String(e)); process.exit(1); });

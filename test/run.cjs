'use strict';
// Headless Chrome + CDP scenario runner.
// Usage: node test/run.cjs --html <index.html> --scenario play|menus [--args <json array>] [--out <json>]
// Prints the scenario result as JSON on stdout.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const scenarios = require('./scenarios.cjs');

const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean).find(p => fs.existsSync(p));

const sleep = ms => new Promise(r => setTimeout(r, ms));

function arg(name, fallback) {
  const i = process.argv.indexOf('--' + name);
  return i < 0 ? fallback : process.argv[i + 1];
}

async function launch(profile) {
  const proc = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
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

async function runScenario(htmlFile, fn, args) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'omc-cdp-'));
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
    await send('Page.navigate', { url: pathToFileURL(path.resolve(htmlFile)).href });
    let booted = false;
    for (let i = 0; i < 200 && !booted; i++) {
      const r = await send('Runtime.evaluate', {
        expression: `document.readyState==='complete' && typeof enter==='function' && typeof tick==='function' && typeof art==='object' && !!document.getElementById('scene')`,
        returnByValue: true,
      });
      booted = !!(r.result && r.result.result && r.result.result.value);
      if (!booted) await sleep(50);
    }
    if (!booted) throw new Error('game did not boot: ' + htmlFile);
    // 固定白天，避免白天/黑夜罩色让像素断言随运行时刻变化。
    await send('Runtime.evaluate', { expression: `typeof DayNight!=='undefined'&&DayNight.setHour(12)`, returnByValue: true });
    const expr = `(${fn.toString()})(${args.map(a => JSON.stringify(a)).join(',')})`;
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    const details = r.result && r.result.exceptionDetails;
    if (details) throw new Error('scenario threw: ' + (details.exception ? (details.exception.description || details.exception.value) : details.text));
    ws.close();
    return { ok: errors.length === 0, errors, result: r.result.result.value };
  } finally {
    try { proc && proc.kill(); } catch {}
    await sleep(200);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 }); } catch {}
  }
}

(async () => {
  const html = arg('html');
  const name = arg('scenario', 'play');
  const args = JSON.parse(arg('args', '[]'));
  const out = arg('out');
  if (!CHROME) throw new Error('No Chrome/Edge found; set CHROME_PATH');
  if (!scenarios[name]) throw new Error('Unknown scenario: ' + name);
  const res = await runScenario(html, scenarios[name], args);
  const text = JSON.stringify(res);
  if (out) fs.writeFileSync(out, text);
  else process.stdout.write(text);
})().catch(e => { console.error(e.stack || String(e)); process.exit(1); });

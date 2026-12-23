'use strict';
// Headless check for background recovery after the tab is backgrounded (new build only).
// Runs test/scenarios.cjs#resume in Chrome: wipes the cached lake/pier offscreen canvases and
// #backdrop like a discarded mobile backing store, then fires visibilitychange and requires
// the loop to rebuild the scene (sky, pier, deterministic re-render hash, blurred backdrop).
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'resume', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;

assert.equal(r.captured.lake, true, 'did not capture the cached lake canvas');
assert.equal(r.captured.deck, true, 'did not capture the cached pier canvas');

// Wiping the caches must visibly break the background (otherwise the test proves nothing).
assert.notEqual(r.lostHash, r.baseHash, 'blank caches did not change the frame');
assert.equal(r.lostSky, '0,0,0', 'sky should go black after the lake cache is wiped, got ' + r.lostSky);
assert.equal(r.lostPier, '0,0,0', 'pier should go black after the deck cache is wiped, got ' + r.lostPier);

// After visibilitychange the live loop must have repainted the sky and pier from rebuilt caches.
assert.equal(r.liveSky, r.baseSky, 'sky not restored on resume: ' + r.liveSky);
assert.equal(r.livePier, r.basePier, 'pier not restored on resume: ' + r.livePier);
assert.ok(r.liveBackdrop > 5000, 'backdrop not redrawn on resume: ' + r.liveBackdrop);
assert.ok(r.lostBackdrop < 2500, 'backdrop clear did not blank it: ' + r.lostBackdrop);

// A deterministic re-render at the same time/state must match the pre-loss baseline exactly.
assert.equal(r.backHash, r.baseHash, 'rebuilt scene differs from baseline');

console.log(`resume.test.cjs: sky ${r.baseSky} + pier ok after cache loss, live repaint restored, backdrop ${r.lostBackdrop}→${r.liveBackdrop} bytes, hash ${r.baseHash}`);

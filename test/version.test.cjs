'use strict';
// Browser regression: the console shows the current version / source-hash build stamp at the top.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const html = path.join(root, 'index.html');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', html, '--scenario', 'version', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;
assert.equal(r.page, 'console');
assert.match(r.build, /^[0-9a-f]{7}$/, 'build stamp is a 7-char source hash, not the raw placeholder: ' + r.build);
assert.match(r.date, /^\d{4}-\d{2}-\d{2}$/, 'build date injected: ' + r.date);
assert.match(r.text, /^版本 \d+\.\d+\.\d+ · 构建 [0-9a-f]{7} · \d{4}-\d{2}-\d{2}$/, 'version line format: ' + r.text);
assert.equal(r.text, r.textFn, 'DOM shows versionText()');
assert.ok(r.text.includes(r.build) && r.text.includes(r.date), 'line carries the injected stamp and date');
assert.ok(r.aboveCoins, 'version line sits at the top of the console above the fields');
assert.ok(fs.readFileSync(html, 'utf8').includes("build: '" + r.build + "'"), 'index.html embeds the same build stamp');
console.log('version.test.cjs: console shows version + build stamp ok');

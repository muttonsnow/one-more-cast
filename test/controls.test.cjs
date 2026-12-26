'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const res = JSON.parse(execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root,'index.html'), '--scenario','controls'
], {encoding:'utf8'}));
assert.equal(res.ok,true,res.errors.join(' | '));
assert.equal(res.result,true);

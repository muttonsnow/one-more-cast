'use strict';
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const assert=require('node:assert/strict');
const out=JSON.parse(execFileSync(process.execPath,[
  path.join(__dirname,'run.cjs'),'--html',path.join(__dirname,'..','index.html'),'--scenario','atlas'
],{encoding:'utf8'}));
assert.equal(out.ok,true,out.errors.join(' | '));
const r=out.result;
assert.equal(r.count,300);
assert.ok(r.sequence && r.clue && r.study && r.unchanged);
assert.equal(r.name,'青鱼');
assert.equal(r.maps.length,13);
assert.ok(r.maps.every(Boolean));
assert.equal(r.back,r.count);
console.log('book.test.cjs: 300 entries, 13 filters, silhouettes and preview OK');

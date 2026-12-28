'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');

const res = JSON.parse(execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(__dirname, '..', 'index.html'), '--scenario', 'shops'
], { encoding: 'utf8', maxBuffer: 1 << 26 }));
assert.equal(res.ok, true, res.errors.join(' | '));
const {visits, bait, flour, disabled, basics} = res.result;
assert.equal(visits.length, 13);
for (const field of ['label', 'merchant', 'picture']) {
  assert.equal(new Set(visits.map(v => v[field])).size, 13, 'distinct ' + field);
}
assert.equal(new Set(visits.map(v => v.special.name)).size, 13, 'unique local bundles');
for (const v of visits) {
  const sku = 12 + v.region;
  const msg = v.name + ' (' + v.region + ')';
  assert.ok(v.name && v.label.includes(v.name), msg);
  assert.ok(v.keeper && v.merchant.includes(v.keeper), msg);
  assert.equal(v.picture, String(v.portrait), msg);
  assert.deepEqual(v.shelf, [0,1,2,3,4,5,6,7,8,9,10,sku], msg);
  assert.equal(v.featured, sku, msg);
  assert.equal(v.unaffordable, true, msg);
  assert.deepEqual(v.afterShort, v.before, msg);
  assert.deepEqual(v.afterInvalid, v.funded, msg);
  assert.equal(v.retained, 0, msg);
  assert.equal(v.reselected, sku, msg);
  const {name, price, items} = v.special;
  assert.ok(name && Number.isSafeInteger(price) && price > 0 && items.length, msg);
  const expected = structuredClone(v.funded);
  expected.coins -= price;
  for (const [key, qty] of items) {
    const store = typeof key === 'number' ? expected.stock : expected.bag;
    assert.ok(Object.hasOwn(store, key) && Number.isSafeInteger(qty) && qty > 0, msg);
    store[key] += qty;
  }
  assert.deepEqual(v.awarded, expected, msg);
  if (v.saved) assert.deepEqual(v.saved, expected, msg + ' saved');
}
assert.equal(bait, 1);
assert.equal(flour, 3);
assert.equal(basics.stock[2], 7);
assert.equal(basics.bag['麦粉'], 5);
assert.deepEqual(basics.parts, ['floatB']);
assert.equal(disabled, true);
assert.equal(basics.coins, 100 - 13 - 3 - 45);

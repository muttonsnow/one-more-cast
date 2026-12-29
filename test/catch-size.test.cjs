'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const game = vm.createContext({});
game.window = game;
for (const name of ['utils', 'species', 'grid', 'landing']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../src', name + '.js'), 'utf8'), game);
}
const { species, fishCm, basketFootprint, createBoard } = game;
const landing = vm.runInContext('Landing', game);
const fish = (no, kg) => ({ id: species.findIndex(s => s.no === no), kg });
const size = f => {
  const { w, h } = basketFootprint(f);
  return [w, h];
};
for (const [id, sp] of species.entries()) {
  assert.deepEqual(size({ id, kg: .99 }), [1, 1]);
  let width = 0, height = 0;
  for (const kg of [1, 2, 5, 10, 20, 40, 60, 100, 150]) {
    const [w, h] = size({ id, kg });
    assert.ok(w >= width && h >= height && w <= 16 && h <= 16, sp.name);
    [width, height] = [w, h];
  }
  for (const kg of [sp.min, (sp.min + sp.max) / 2, sp.max]) {
    const f = { id, kg }, cm = fishCm(f);
    assert.ok(Number.isInteger(cm) && cm > 0, sp.name);
    assert.deepEqual(size(f), size({ ...f, cm: cm + 1 }));
    for (const [w, h] of [[390, 844], [365, 568]]) {
      const q = landing.layout(f, w, h), s = { fish: f };
      assert.ok(q.length > 0 && q.lo <= q.center && q.center <= q.hi);
      landing.move(s, w, h, w * 4);
      assert.equal(s.trophyPan, q.hi);
      landing.move(s, w, h, -w * 4);
      assert.equal(s.trophyPan, q.lo);
    }
  }
}
for (const [no, kg, w, h] of [
  [22,7,5,2], [76,2,7,1], [37,12,9,1], [15,20,10,2], [59,70,14,3],
  [88,80,11,4], [63,80,10,7], [95,110,13,5], [57,180,16,6]
]) assert.deepEqual(size(fish(no, kg)), [w, h]);

const catches = [fish(57,180), fish(57,180), fish(59,70), ...Array.from({length:22}, () => fish(1,.5))];
const board = pack => createBoard({
  cols: 16, rows: 16, fish: true, pack,
  items: catches.map(owner => ({ owner, key: 'slot', ...basketFootprint(owner) }))
});
const packed = board(true);
assert.equal(packed.count, 1);
assert.equal(packed.items.reduce((sum, a) => sum + a.w*a.h, 0), 256);
const slots = JSON.stringify(catches);
assert.equal(board(false).count, 1);
assert.equal(JSON.stringify(catches), slots);
console.log('catch-size.test.cjs: OK');

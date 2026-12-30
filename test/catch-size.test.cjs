'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const game = vm.createContext({});
game.window = game;
for (const name of ['utils', 'data', 'species', 'grid', 'landing']) {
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
  for (const kg of [.01, .5, .99, .999]) assert.deepEqual(size({ id, kg }), [2, 1]);
  let width = 2, height = 1;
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
  [76,1,5,1], [22,7,5,2], [76,2,7,1], [37,12,9,1], [15,20,10,2], [59,70,14,3],
  [88,80,11,4], [63,80,10,7], [95,110,13,5], [57,180,16,6]
]) assert.deepEqual(size(fish(no, kg)), [w, h]);

const catches = [fish(57,180), fish(57,180), fish(59,70), ...Array.from({length:11}, () => fish(1,.5))];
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
// 旧版满页的 22 条单格小鱼再读档时应自动避让，超出部分翻页。
catches.splice(3, 11, ...Array.from({length:22}, (_,i)=>({
  ...fish(1,.5),slot:i<6?[14+i%2,12+Math.floor(i/2),0,0]:[i-6,15,0,0]
})));
const migrated=board(false);
assert.equal(migrated.count,2);
assert.equal(migrated.items.length,25);
for(const a of migrated.items){
  assert.ok(migrated.fits(a,a.x,a.y,a.z));
  if(a.owner.kg<1)assert.equal(a.w*a.h,2);
}
const last=catches.at(-1);
last.slot=[15,14,1,1];
const vertical=board(false).items.at(-1);
assert.deepEqual([vertical.w,vertical.h],[1,2]);
assert.deepEqual(Array.from(last.slot),[15,14,1,1]);
// 满网大鱼会超过 32 页。手动调换末页鱼的位置后，读档不能按插入顺序重排。
const capacity=vm.runInContext('NET_CAPACITY',game);
catches.splice(0,catches.length,...Array.from({length:capacity},()=>fish(57,180)));
const full=board(true);
assert.equal(full.count,48);
const a=catches.at(-1),b=catches.at(-2);
[a.slot,b.slot]=[b.slot,a.slot];
const arranged=JSON.stringify(catches);
assert.equal(board(false).count,48);
assert.equal(JSON.stringify(catches),arranged);
console.log('catch-size.test.cjs: OK');

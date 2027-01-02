'use strict';
// Unit tests for the tray placement algorithm (src/grid.js) in plain Node.
// createBoard only works on plain items ({key,w,h,owner}) - no DOM, no State.
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const src = path.join(__dirname, '..', 'src');
const sandbox = { console, NET_CAPACITY: 96 };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(src, 'grid.js'), 'utf8'), sandbox, { filename: 'grid.js' });
const { createBoard } = sandbox;
assert.equal(typeof createBoard, 'function');
assert.equal(typeof sandbox.document, 'undefined');

function mk(key, w, h, owner = {}) { return { key, w, h, owner } }
function inside(b, a) { return a.x >= 0 && a.y >= 0 && a.x + a.w <= b.cols && a.y + a.h <= b.rows }
function assertValid(board) {
  for (const a of board.items) {
    assert.ok(Number.isInteger(a.x) && Number.isInteger(a.y) && Number.isInteger(a.z), `${a.key} unplaced`);
    assert.ok(inside(board, a), `${a.key} out of bounds: ${a.x},${a.y} ${a.w}x${a.h}`);
    assert.ok(Array.isArray(a.owner[a.key]) && a.owner[a.key].length === 4, `${a.key} owner coords missing`);
    assert.deepEqual(Array.from(a.owner[a.key]), [a.x, a.y, a.z, Number(a.h > a.w)]);
  }
  for (let i = 0; i < board.items.length; i++) for (let j = i + 1; j < board.items.length; j++) {
    const a = board.items[i], b = board.items[j];
    if (a.z !== b.z) continue;
    const overlap = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    assert.equal(overlap, false, `${a.key} overlaps ${b.key}`);
  }
}

// --- 1. bag layout: big pieces first, compact rows, every coordinate written back --------
{
  const slots = {};
  const items = [mk('rod', 3, 1, slots), mk('hook', 1, 1, slots), mk('b1', 2, 1, slots), mk('b2', 2, 1, slots), mk('b3', 2, 1, slots)];
  for (let i = 0; i < 6; i++) items.push(mk('m' + i, 1, 1, slots));
  const board = createBoard({ cols: 6, rows: 4, items, fish: false });
  assert.equal(board.count, 1);
  assert.equal(board.overflow, false);
  assertValid(board);
  const at = k => items.find(a => a.key === k);
  assert.deepEqual([at('rod').x, at('rod').y, at('rod').z], [0, 0, 0]);
  assert.deepEqual([at('b1').x, at('b1').y], [3, 0]);
  assert.deepEqual([at('b2').x, at('b2').y], [0, 1]);
  assert.deepEqual([at('b3').x, at('b3').y], [2, 1]);
  assert.deepEqual([at('hook').x, at('hook').y], [5, 0], 'first free cell scanning rows top-down');
  assert.deepEqual([at('m0').x, at('m0').y], [4, 1]);
  assert.deepEqual(Array.from(slots.rod), [0, 0, 0, 0]);
}

// --- 2. fish layout keeps insertion order; unsorted pieces are not reordered --------------
{
  const f1 = {}, f2 = {};
  const items = [mk('slot', 2, 1, f1), mk('slot', 4, 2, f2)];
  const board = createBoard({ cols: 8, rows: 8, items, fish: true });
  assertValid(board);
  assert.equal(board.count, 1);
  assert.deepEqual([f1.slot[0], f1.slot[1]], [0, 0]);
  assert.deepEqual([f2.slot[0], f2.slot[1]], [2, 0], 'the 4x2 fish slides in beside the small one');
  // pack=true sorts by footprint, so the big fish goes first
  const g1 = {}, g2 = {};
  const packed = createBoard({ cols: 8, rows: 8, items: [mk('slot', 2, 1, g1), mk('slot', 4, 2, g2)], fish: true, pack: true });
  assertValid(packed);
  assert.deepEqual([g2.slot[0], g2.slot[1]], [0, 0]);
  assert.deepEqual([g1.slot[0], g1.slot[1]], [4, 0]);
}

// --- 3. vertical gap: turn the piece before opening a new page ----------------------------
{
  const ownerA = {}, ownerB = {};
  const items = [mk('a', 2, 3, ownerA), mk('b', 2, 1, ownerB)];
  // a 2x3 piece fills columns 0-1 of a 3x3 tray; b only fits when turned into a 1x2 column
  const board = createBoard({ cols: 3, rows: 3, items, fish: false });
  assert.equal(board.overflow, false);
  assertValid(board);
  const b = items[1];
  assert.equal(b.w, 1); assert.equal(b.h, 2);
  assert.deepEqual([b.x, b.y, b.z], [2, 0, 0]);
  assert.deepEqual(Array.from(ownerB.b), [2, 0, 0, 1]);
}

// --- 4. saved coordinates: 4-value and bag 3-value honoured, fish 3-value migrated --------
{
  const slots = { rod: [3, 1, 0, 0], hook: [2, 1, 0], b1: [4, 3, 0, 0] };
  const items = [mk('rod', 3, 1, slots), mk('hook', 1, 1, slots), mk('b1', 2, 1, slots), mk('new', 1, 1, slots)];
  const board = createBoard({ cols: 6, rows: 4, items, fish: false });
  assertValid(board);
  assert.deepEqual([items[0].x, items[0].y], [3, 1], 'four-value slot keeps its place');
  assert.deepEqual([items[1].x, items[1].y], [2, 1], 'three-value bag slot keeps its place');
  assert.equal(slots.hook.length, 4, 'legacy slot is upgraded to four values');
  assert.deepEqual([items[2].x, items[2].y], [4, 3]);
  assert.ok(items[3].x !== undefined);
  // invalid saved positions fall back to packing
  const bad = { rod: [-1, 0, 0, 0], hook: [9, 9, 0, 0], b1: ['a', 0, 0, 0], b2: [1, 1, 999, 0] };
  const items2 = [mk('rod', 3, 1, bad), mk('hook', 1, 1, bad), mk('b1', 2, 1, bad), mk('b2', 1, 1, bad)];
  const b2 = createBoard({ cols: 6, rows: 4, items: items2, fish: false });
  assertValid(b2);
  assert.deepEqual([items2[0].x, items2[0].y, items2[0].z], [0, 0, 0], 'negative coord is ignored');
  assert.deepEqual([items2[1].x, items2[1].y], [5, 0], 'out-of-bounds hook is repacked');
  assert.equal(items2[2].z, 0, 'non-integer slot is repacked');
  assert.equal(items2[3].z, 0, 'invalid bag page is repacked');
  // legacy 3-value fish slots use another coordinate system: drop them and repack
  const fish = {}, fish2 = {};
  const fItems = [mk('slot', 2, 1, fish), mk('slot', 3, 2, fish2)];
  const fb = createBoard({ cols: 8, rows: 8, items: fItems, fish: true, pack: true });
  assertValid(fb);
  const fitems = createBoard({ cols: 8, rows: 8, items: [mk('slot', 2, 1, fish)], fish: true });
  assert.equal(fish.slot.length, 4, 'fish slots are always rewritten as four values');
  assert.ok(fitems.count === 1);
}

// --- 5. pages: fish trays overflow onto new pages, count follows compact() ----------------
{
  const items = [];
  for (let i = 0; i < 10; i++) items.push(mk('slot', 4, 2, {}));
  const board = createBoard({ cols: 8, rows: 8, items, fish: true });
  assertValid(board);
  assert.equal(board.count, 2);
  const pages = items.map(a => a.z);
  assert.equal(pages.filter(z => z === 0).length, 8);
  assert.equal(pages.filter(z => z === 1).length, 2);
  // a single item saved on page 4 is compressed to page 0 on load
  const f = { slot: [0, 0, 4, 0] };
  const single = createBoard({ cols: 8, rows: 8, items: [mk('slot', 2, 1, f)], fish: true });
  assert.equal(single.count, 1);
  assert.deepEqual(Array.from(f.slot), [0, 0, 0, 0]);
  // gaps between pages disappear; renumbering updates saved coordinates
  const f1 = { slot: [0, 0, 0, 0] }, f2 = { slot: [0, 0, 2, 0] };
  const gapped = createBoard({ cols: 8, rows: 8, items: [mk('slot', 2, 1, f1), mk('slot', 2, 1, f2)], fish: true });
  assert.equal(gapped.count, 2);
  assert.equal(f1.slot[2], 0);
  assert.equal(f2.slot[2], 1);
  // moving the second fish back onto page 0 merges the pages again
  gapped.place(gapped.items[1], 4, 0, 0);
  assert.equal(gapped.compact(), 1);
  assert.equal(f2.slot[2], 0);
}

// --- 6. fits(): bounds, overlaps, and the piece itself are handled correctly -------------
{
  const owner = {};
  const a = mk('a', 2, 2, owner), b = mk('b', 1, 1, owner);
  const board = createBoard({ cols: 6, rows: 4, items: [a, b], fish: false });
  board.place(a, 0, 0, 0);
  board.place(b, 3, 0, 0);
  assert.equal(board.fits(a, 0, 0, 0), true, 'a piece never collides with itself');
  assert.equal(board.fits(a, 1, 0, 0), true, 'self is ignored even when shifted');
  assert.equal(board.fits(b, 1, 1, 0), false, 'b overlaps a');
  assert.equal(board.fits(b, 6, 0, 0), false, 'past the right edge');
  assert.equal(board.fits(b, -1, 0, 0), false, 'negative x');
  assert.equal(board.fits(b, 0, 4, 0), false, 'past the bottom edge');
  assert.equal(board.fits(b, 5, 3, 0), true, 'bottom-right corner cell');
  assert.equal(board.fits(b, 3, 0, 0), true, 'occupied cell is free for b itself');
  assert.equal(board.fits(b, 0, 0, 1), true, 'other pages do not collide');
}

// --- 7. Whole items move to a second page in bags and nets -------------------------------
{
  // a 4x2 and a 2x2 piece fill a 6x2 bag; the third piece has nowhere to go
  const items = [mk('a', 4, 2), mk('b', 2, 2), mk('c', 2, 1)];
  const board = createBoard({ cols: 6, rows: 2, items, fish: false });
  assertValid(board);
  assert.equal(board.overflow, false);
  assert.equal(board.count, 2);
  assert.equal(items[2].z, 1, 'the extra item gets a second page');
  const restored=items.map(a=>mk(a.key,a.w,a.h,a.owner));
  assertValid(createBoard({cols:6,rows:2,items:restored}));
  assert.equal(restored[2].z,1,'second bag page survives reload');
  assert.equal(items[0].z, 0);
  assert.equal(items[1].z, 0);
  // the same tray as a fish basket simply opens a second page
  const fishBoard = createBoard({ cols: 6, rows: 2, items: [mk('slot', 4, 2, {}), mk('slot', 2, 2, {}), mk('slot', 2, 1, {})], fish: true });
  assert.equal(fishBoard.overflow, false);
  assert.equal(fishBoard.count, 2);
  assertValid(fishBoard);
  // packing still fails cleanly when the tray is genuinely too small
  const stillFull = createBoard({ cols: 6, rows: 2, items: [mk('a', 4, 2), mk('b', 2, 2), mk('d', 3, 3)], fish: false, pack: true });
  assert.equal(stillFull.overflow, true);
}

console.log('grid.test.cjs: all assertions passed');

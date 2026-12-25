'use strict';
// Headless check: a lake tap that opens the full-basket page must not also click a fish underneath.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = execFileSync(process.execPath, [
  path.join(__dirname, 'run.cjs'), '--html', path.join(root, 'index.html'), '--scenario', 'tapfull', '--args', '[4242]',
], { encoding: 'utf8', maxBuffer: 1 << 26 });
const res = JSON.parse(out);
assert.equal(res.ok, true, 'runtime errors: ' + res.errors.join(' | '));
const r = res.result;
assert.equal(r.normal.phase, 'casting', 'normal lake tap should still cast when the basket has room');
assert.equal(r.normal.page, '', 'normal lake tap should not open a page');
assert.equal(r.opened.page, 'basket', 'full basket tap should open the basket page');
assert.equal(r.opened.phase, 'ready', 'full basket tap should not cast');
assert.equal(r.opened.overlayHidden, false, 'basket page should be visible');
assert.ok(r.opened.toast.includes('32 / 32'), 'full basket toast should show 32 / 32: ' + r.opened.toast);
assert.equal(r.afterGhost.popVisible, false, 'trailing click from the same tap must not open the fish popover');
assert.equal(r.afterGhost.selected, 0, 'trailing click from the same tap must not select a fish');
assert.equal(r.afterGhost.page, 'basket', 'basket page stays open');
assert.equal(r.afterTap.popVisible, true, 'a deliberate tap on a fish still opens its popover');
assert.equal(r.afterTap.selected, 1, 'a deliberate tap on a fish still selects it');
console.log('tapfull.test.cjs: full-basket lake tap opens basket page without clicking a fish underneath ok (fish under finger: ' + r.afterGhost.fishUnder + ')');

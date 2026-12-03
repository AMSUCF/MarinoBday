const test = require('node:test'); const assert = require('node:assert');
const TM = require('./helpers').loadAll();
test('1080p uses a whole-number scale', () => {
  assert.deepStrictEqual(TM.scale.compute(1920, 1080), { scale: 3, cssW: 1920, cssH: 1080 });
});
test('1366x768 keeps the whole-number scale because it fills over 90%', () => {
  assert.deepStrictEqual(TM.scale.compute(1366, 768), { scale: 2, cssW: 1280, cssH: 720 });
});
test('1200x700 falls back to a fractional scale', () => {
  const r = TM.scale.compute(1200, 700);
  assert.ok(Math.abs(r.scale - 1.875) < 1e-9);
  assert.strictEqual(r.cssW, 1200);
  assert.strictEqual(r.cssH, 675);
});
test('1024x768 fills the width and keeps 16:9', () => {
  const r = TM.scale.compute(1024, 768);
  assert.ok(Math.abs(r.cssW - 1024) < 1 && Math.abs(r.cssW / r.cssH - 16 / 9) < 0.01);
});
test('a tiny window scales below 1 instead of cropping', () => {
  const r = TM.scale.compute(320, 200);
  assert.ok(r.scale < 1 && r.cssW <= 320 && r.cssH <= 200);
});

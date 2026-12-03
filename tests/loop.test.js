const test = require('node:test');
const assert = require('node:assert');
const { loadAll } = require('./helpers');
const TM = loadAll();

test('one sixtieth of a second is one step', () => {
  const r = TM.loop.advance(0, 1 / 60);
  assert.strictEqual(r.steps, 1);
  assert.ok(r.acc < 1e-6);
});

test('a 3 second stall runs at most 5 steps and drops the rest', () => {
  const r = TM.loop.advance(0, 3);
  assert.strictEqual(r.steps, 5);
  assert.strictEqual(r.acc, 0);
});

test('small remainders accumulate', () => {
  let acc = 0, total = 0;
  for (let i = 0; i < 60; i++) {
    const r = TM.loop.advance(acc, 0.004);
    acc = r.acc; total += r.steps;
  }
  assert.strictEqual(total, 14); // 0.24 s of frames is 14 whole steps
});

test('guard returns false when fn runs cleanly and true when it throws, passing the error on', () => {
  let seen = null;
  assert.strictEqual(TM.loop.guard(() => {}, () => { seen = 'x'; }), false);
  assert.strictEqual(seen, null);
  const boom = new Error('boom');
  assert.strictEqual(TM.loop.guard(() => { throw boom; }, (e) => { seen = e; }), true);
  assert.strictEqual(seen, boom);
  assert.strictEqual(TM.loop.guard(() => { throw boom; }), true, 'no handler is fine');
  assert.strictEqual(TM.loop.guard(() => { throw boom; }, () => { throw new Error('again'); }), true, 'a failing handler is contained');
});

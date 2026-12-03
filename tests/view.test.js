const test = require('node:test');
const assert = require('node:assert');
const { loadAll, fakeCtx } = require('./helpers');
const TM = loadAll();
const C = TM.C;
const IDLE = { left: false, right: false, jumpPressed: false, skip: false, restart: false };

test('the plain view draws every phase without throwing, and never uses fillText', () => {
  const ctx = fakeCtx();
  let used = false;
  ctx.fillText = () => { used = true; };
  const g = TM.game.create(TM.scenes);
  TM.view.draw(ctx, g, { time: 0 });
  TM.game.startAt(g, 0);
  TM.view.draw(ctx, g, { time: 1 });
  g.a.freeze = 0.5;
  TM.view.draw(ctx, g, { time: 1 });
  TM.game.step(g, Object.assign({}, IDLE, { skip: true }), C.DT);
  assert.strictEqual(g.phase, 'outro');
  TM.view.draw(ctx, g, { time: 2 });
  g.phase = 'finale'; g.phaseT = 5;
  TM.view.draw(ctx, g, { time: 3 });
  assert.strictEqual(used, false);
});

// Records the calls the view makes to one TM.ui function while drawing.
function spy(name, fn) {
  const calls = [], orig = TM.ui[name];
  TM.ui[name] = function () { calls.push(Array.from(arguments)); return orig.apply(this, arguments); };
  try { fn(); } finally { TM.ui[name] = orig; }
  return calls;
}

test('a speaker shows a bubble instead of a name caption; followers keep a faded one', () => {
  const g = TM.game.create(TM.scenes);
  TM.game.startAt(g, 0);
  const first = TM.scenes[0].a.people[0].id;
  const bubbles = spy('bubble', () => {
    const caps = spy('caption', () => TM.view.draw(fakeCtx(), g, { time: 0.5 }));
    assert.ok(!caps.some(c => c[1] === TM.cast[first].name), 'no caption while speaking');
  });
  assert.strictEqual(bubbles.filter(b => !b[4].bot)[0][1], TM.scenes[0].a.people[0].greet);
  assert.strictEqual(bubbles.filter(b => b[4].bot)[0][1], TM.scenes[0].b.people[0].greet);
  // once the line is gone the caption is back at full strength
  g.says.a = null;
  let caps = spy('caption', () => TM.view.draw(fakeCtx(), g, { time: 0.5 }));
  assert.strictEqual(caps.find(c => c[1] === TM.cast[first].name)[6], 1);
  // after delivery, a faded caption follows Mark
  g.a.people[0].done = true; g.a.crowd.push(first); g.says.a = null;
  caps = spy('caption', () => TM.view.draw(fakeCtx(), g, { time: 0.5 }));
  assert.strictEqual(caps.find(c => c[1] === TM.cast[first].name)[6], 0.5);
});

test('scene endings use the shutter on A and the reload sweep on B; a new scene fades in', () => {
  const g = TM.game.create(TM.scenes);
  TM.game.atOutro(g, 0, 0.5);
  const shut = spy('shutter', () => {
    const sweep = spy('reloadSweep', () => TM.view.draw(fakeCtx(), g, { time: 2 }));
    assert.strictEqual(sweep.length, 1);
    assert.strictEqual(sweep[0][1], 0.5);
  });
  assert.strictEqual(shut.length, 1);
  assert.strictEqual(shut[0][1], 0.5);
  assert.strictEqual(shut[0][2], TM.scenes[0].a.caption);
  TM.game.startAt(g, 1);
  const fades = spy('fade', () => TM.view.draw(fakeCtx(), g, { time: 0 }));
  assert.deepStrictEqual(fades.map(f => f[1]), [1]);
  for (let i = 0; i < 30; i++) TM.game.step(g, IDLE, C.DT);
  assert.strictEqual(spy('fade', () => TM.view.draw(fakeCtx(), g, { time: 0.5 })).length, 0);
});

test('the gap card shows only on the strip that fell', () => {
  const g = TM.game.create(TM.scenes);
  TM.game.startAt(g, 1);
  g.b.freeze = C.GAP_FREEZE / 2;
  const cards = spy('gapCard', () => TM.view.draw(fakeCtx(), g, { time: 1 }));
  assert.strictEqual(cards.length, 1);
  assert.ok(Math.abs(cards[0][1] - 0.5) < 1e-9);
});

test('the finale draws its photo line-ups for a minute and more', () => {
  const g = TM.game.create(TM.scenes);
  for (const s of [0, 1, 3.5, 5, 60, 120]) {
    TM.game.atFinale(g, s);
    const seen = [];
    const orig = TM.figures.draw;
    TM.figures.draw = function (ctx, id) { seen.push(id); return orig.apply(this, arguments); };
    let fin;
    try { fin = spy('finale', () => TM.view.draw(fakeCtx(), g, { time: s })); } finally { TM.figures.draw = orig; }
    assert.strictEqual(fin.length, 1);
    assert.strictEqual(fin[0][1], s);
    assert.deepStrictEqual(seen.slice().sort(), g.photo.a.concat(g.photo.b).sort());
  }
});

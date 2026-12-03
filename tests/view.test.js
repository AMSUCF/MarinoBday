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

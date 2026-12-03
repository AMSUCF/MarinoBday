const test = require('node:test');
const assert = require('node:assert');
const { loadAll } = require('./helpers');
const TM = loadAll();
const C = TM.C;

test('parse: R, L, J and _ tokens become per-frame inputs, jump only on the first frame', () => {
  const f = TM.script.parse('R2 RJ3 _1 L1');
  assert.strictEqual(f.length, 7);
  assert.deepStrictEqual([f[0].right, f[0].left, f[0].jumpPressed], [true, false, false]);
  assert.deepStrictEqual(f.slice(2, 5).map(x => x.jumpPressed), [true, false, false]);
  assert.deepStrictEqual([f[5].right, f[5].left], [false, false]);
  assert.deepStrictEqual([f[6].right, f[6].left], [false, true]);
  assert.throws(() => TM.script.parse('X3'), /bad script token/);
});

test('parse: every frame carries the menu flags, all off', () => {
  for (const f of TM.script.parse('RJ2 _1')) assert.deepStrictEqual([f.up, f.down, f.confirm], [false, false, false]);
});

test('demo: waits at the title, confirms Start once, then plays each solution and stops at the finale', () => {
  const g = TM.game.create(TM.scenes);
  const d = TM.script.demo();
  let frames = 0, confirmsAtTitle = 0;
  const marks = [];
  while (g.phase !== 'finale' && frames < 60 * 600) {
    const phaseBefore = g.phase;
    const input = TM.script.next(d, g);
    if (phaseBefore === 'title' && input.confirm) confirmsAtTitle++;
    if (phaseBefore === 'title') assert.ok(!input.up && !input.down, 'the demo leaves the selection on Start');
    TM.game.step(g, input, C.DT);
    frames++;
    if (g.phase === 'scene' && g.phaseT === C.DT) marks.push(g.index);
  }
  assert.strictEqual(g.phase, 'finale');
  assert.strictEqual(confirmsAtTitle, 1);
  assert.deepStrictEqual(marks, [0, 1, 2, 3, 4, 5, 6]);
  assert.ok(!g.assist, 'assist should never be needed');
  // the finale is left alone: no restart even after a long wait
  for (let i = 0; i < 60 * 30; i++) TM.game.step(g, TM.script.next(d, g), C.DT);
  assert.strictEqual(g.phase, 'finale');
});

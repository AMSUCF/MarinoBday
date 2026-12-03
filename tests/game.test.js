const test = require('node:test');
const assert = require('node:assert');
const { loadAll, runScript } = require('./helpers');
const TM = loadAll();
const C = TM.C;
const IDLE = { left: false, right: false, jumpPressed: false, skip: false, restart: false };
const JUMP = Object.assign({}, IDLE, { jumpPressed: true });
const SKIP = Object.assign({}, IDLE, { skip: true });
const RESTART = Object.assign({}, IDLE, { restart: true });
const types = (ev, ...t) => ev.filter(e => t.includes(e.type));

// Side: floor on row 10, M at column 1, then marks [[col, char]] on row 9.
function side(marks, ids, set) {
  const rows = [];
  for (let i = 0; i < 10; i++) rows.push('.'.repeat(40));
  rows.push('#'.repeat(40));
  const put = (r, c, ch) => { rows[r] = rows[r].slice(0, c) + ch + rows[r].slice(c + 1); };
  put(9, 1, 'M');
  for (const [c, ch] of marks) put(9, c, ch);
  return { rows, set, people: ids.map(id => ({ id, greet: 'hi', thanks: 'ty' })) };
}
// Easy on both sides: pickup at col 5, person at col 9.
function easy(n, idA, idB) {
  return { id: n, a: side([[5, 'h'], [9, '1']], [idA], 'a1'), b: side([[5, 'h'], [9, '1']], [idB], 'b1'), solution: 'R120' };
}
function begin(scenes) {
  const g = TM.game.create(scenes);
  TM.game.step(g, JUMP, C.DT);
  return g;
}
// Walk right until the scene ends (phase leaves 'scene'); returns the events.
function finish(g) {
  const ev = [];
  for (let i = 0; i < 600 && g.phase === 'scene'; i++) {
    ev.push(...TM.game.step(g, { left: false, right: true, jumpPressed: false }, C.DT));
  }
  return ev;
}
function frames(g, input, n) {
  const ev = [];
  for (let i = 0; i < n; i++) ev.push(...TM.game.step(g, input, C.DT));
  return ev;
}

test('title waits for jump, then scene 0 starts', () => {
  const g = TM.game.create([easy(1, 'ann', 'amy')]);
  assert.strictEqual(g.phase, 'title');
  assert.deepStrictEqual(frames(g, IDLE, 30), []);
  assert.strictEqual(g.phase, 'title');
  assert.strictEqual(g.a, null);
  const ev = TM.game.step(g, JUMP, C.DT);
  assert.deepStrictEqual(ev, [{ type: 'sceneStart', index: 0 }]);
  assert.strictEqual(g.phase, 'scene');
  assert.strictEqual(g.index, 0);
  assert.ok(g.a && g.b);
  assert.strictEqual(g.a.side, 'a');
  assert.strictEqual(g.b.side, 'b');
  assert.strictEqual(g.phaseT, 0);
  // the jump that starts the game is not passed to the strips
  assert.strictEqual(g.a.mark.vy, 0);
  assert.strictEqual(g.b.mark.vy, 0);
});

test('create does not mutate the scenes', () => {
  const scenes = [easy(1, 'ann', 'amy')];
  const snapshot = JSON.stringify(scenes);
  const g = begin(scenes);
  frames(g, Object.assign({}, IDLE, { right: true }), 200);
  TM.game.step(g, SKIP, C.DT);
  frames(g, IDLE, 300);
  assert.strictEqual(JSON.stringify(scenes), snapshot);
});

test('the same input moves both Marks, and a wall on one side desyncs them', () => {
  const sc = easy(1, 'ann', 'amy');
  sc.b = side([[5, 'h'], [9, '1'], [6, '#']], ['amy'], 'b1');
  const g = begin([sc]);
  assert.strictEqual(g.a.mark.x, g.b.mark.x);
  runScript(g, 'R60');
  assert.notStrictEqual(g.a.mark.x, g.b.mark.x);
  assert.ok(g.a.mark.x > g.b.mark.x);
});

test('the scene ends only when both strips are done', () => {
  const sc = easy(1, 'ann', 'amy');
  sc.b = side([[5, 'h'], [20, '1']], ['amy'], 'b1');
  const g = begin([sc]);
  let ev = frames(g, { left: false, right: true, jumpPressed: false }, 110);
  assert.strictEqual(g.a.done, true);
  assert.strictEqual(g.b.done, false);
  assert.strictEqual(g.phase, 'scene');
  assert.strictEqual(types(ev, 'sceneEnd').length, 0);
  ev = frames(g, { left: false, right: true, jumpPressed: false }, 120);
  assert.strictEqual(g.b.done, true);
  assert.deepStrictEqual(types(ev, 'sceneEnd'), [{ type: 'sceneEnd', index: 0 }]);
  assert.strictEqual(g.phase, 'outro');
});

test('outro lasts OUTRO seconds and ignores input', () => {
  const g = begin([easy(1, 'ann', 'amy'), easy(2, 'bob', 'ben')]);
  finish(g);
  assert.strictEqual(g.phase, 'outro');
  const n = Math.round(C.OUTRO * 60);
  const ev = [];
  for (let i = 0; i < n - 1; i++) ev.push(...TM.game.step(g, Object.assign({}, JUMP, { right: true }), C.DT));
  assert.strictEqual(g.phase, 'outro');
  assert.strictEqual(g.index, 0);
  ev.push(...TM.game.step(g, IDLE, C.DT));
  assert.strictEqual(g.phase, 'scene');
  assert.strictEqual(g.index, 1);
  assert.deepStrictEqual(ev, [{ type: 'sceneStart', index: 1 }]);
  assert.strictEqual(g.phaseT, 0);
});

test('crowds carry over to the next scene on both sides', () => {
  const g = begin([easy(1, 'ann', 'amy'), easy(2, 'bob', 'ben')]);
  finish(g);
  assert.deepStrictEqual(g.crowdA, ['ann']);
  assert.deepStrictEqual(g.crowdB, ['amy']);
  frames(g, IDLE, Math.round(C.OUTRO * 60));
  assert.strictEqual(g.index, 1);
  assert.deepStrictEqual(g.a.crowd, ['ann']);
  assert.deepStrictEqual(g.b.crowd, ['amy']);
  finish(g);
  assert.deepStrictEqual(g.crowdA, ['ann', 'bob']);
  assert.deepStrictEqual(g.crowdB, ['amy', 'ben']);
});

test('after the last scene the phase is finale', () => {
  const g = begin([easy(1, 'ann', 'amy')]);
  finish(g);
  assert.strictEqual(g.phase, 'outro');
  const ev = frames(g, IDLE, Math.round(C.OUTRO * 60));
  assert.strictEqual(g.phase, 'finale');
  assert.deepStrictEqual(ev, [{ type: 'finale' }]);
  assert.strictEqual(g.phaseT, 0);
});

test('assist turns on at 35 seconds and an idle player still finishes within 48', () => {
  const hard = (ids) => side([[10, 'h'], [14, '1'], [24, 'h'], [30, '2']], ids, 'a1');
  const sc = { id: 1, a: hard(['ann', 'bob']), b: hard(['amy', 'ben']), solution: '' };
  const g = begin([sc]);
  const n = Math.round(C.ASSIST_AT * 60);
  let ev = frames(g, IDLE, n - 1);
  assert.strictEqual(g.assist, false);
  assert.strictEqual(types(ev, 'assist').length, 0);
  ev = frames(g, IDLE, 1);
  assert.strictEqual(g.assist, true);
  assert.deepStrictEqual(types(ev, 'assist'), [{ type: 'assist' }]);
  let all = [], endFrame = -1;
  for (let i = n; i < 48 * 60 && endFrame < 0; i++) {
    const e = TM.game.step(g, IDLE, C.DT);
    all = all.concat(e);
    if (types(e, 'sceneEnd').length) endFrame = i + 1;
  }
  assert.ok(endFrame > 0, 'scene did not end within 48 seconds');
  assert.strictEqual(types(all, 'assist').length, 0, 'assist is emitted once');
  assert.strictEqual(g.phase, 'outro');
});

test('skip finishes the scene and puts everyone in the crowds', () => {
  const sc = {
    id: 1,
    a: side([[4, 'h'], [6, '1'], [20, 'h'], [24, '2']], ['ann', 'bob'], 'a1'),
    b: side([[4, 'h'], [6, '1'], [20, 'h'], [24, '2']], ['amy', 'ben'], 'b1'),
    solution: '',
  };
  const g = begin([sc]);
  // deliver the first person on both sides, then skip
  const right = { left: false, right: true, jumpPressed: false };
  let ev = [];
  for (let i = 0; i < 100 && !types(ev, 'deliver').length; i++) ev = frames(g, right, 1);
  assert.deepStrictEqual(g.a.crowd, ['ann']);
  ev = TM.game.step(g, SKIP, C.DT);
  assert.deepStrictEqual(ev, [{ type: 'sceneEnd', index: 0 }]);
  assert.strictEqual(g.phase, 'outro');
  assert.deepStrictEqual(g.crowdA, ['ann', 'bob']);
  assert.deepStrictEqual(g.crowdB, ['amy', 'ben']);
  assert.ok(g.a.done && g.b.done);
});

test('skip during outro does not skip a second scene', () => {
  const g = begin([easy(1, 'ann', 'amy'), easy(2, 'bob', 'ben')]);
  TM.game.step(g, SKIP, C.DT);
  assert.strictEqual(g.phase, 'outro');
  const before = JSON.stringify([g.crowdA, g.crowdB, g.index]);
  const ev = frames(g, SKIP, 10);
  assert.deepStrictEqual(ev, []);
  assert.strictEqual(g.phase, 'outro');
  assert.strictEqual(JSON.stringify([g.crowdA, g.crowdB, g.index]), before);
  frames(g, IDLE, Math.round(C.OUTRO * 60));
  assert.strictEqual(g.phase, 'scene');
  assert.strictEqual(g.index, 1);
  assert.deepStrictEqual(g.a.crowd, ['ann']);
  // skip at the title is ignored too
  const t = TM.game.create([easy(1, 'ann', 'amy')]);
  assert.deepStrictEqual(TM.game.step(t, SKIP, C.DT), []);
  assert.strictEqual(t.phase, 'title');
});

test('restart rebuilds the scene without duplicating crowd members', () => {
  const g = begin([easy(1, 'ann', 'amy'), easy(2, 'bob', 'ben')]);
  finish(g);
  frames(g, IDLE, Math.round(C.OUTRO * 60));
  assert.strictEqual(g.index, 1);
  runScript(g, 'R60');
  assert.strictEqual(g.a.carrying, true);
  frames(g, IDLE, 30);
  const x0 = g.a.mark.x;
  const ev = TM.game.step(g, RESTART, C.DT);
  assert.deepStrictEqual(ev, []);
  assert.strictEqual(g.phase, 'scene');
  assert.strictEqual(g.index, 1);
  assert.strictEqual(g.phaseT, 0);
  assert.strictEqual(g.assist, false);
  assert.deepStrictEqual(g.a.crowd, ['ann']);
  assert.deepStrictEqual(g.b.crowd, ['amy']);
  assert.strictEqual(g.a.carrying, false);
  assert.ok(g.a.people.every(p => !p.done));
  assert.ok(g.a.mark.x < x0);
  assert.deepStrictEqual(g.crowdA, ['ann']);
  finish(g);
  assert.deepStrictEqual(g.crowdA, ['ann', 'bob']);
});

test('finale ignores jump for 4 seconds, then reloads to title with empty crowds', () => {
  const g = begin([easy(1, 'ann', 'amy')]);
  finish(g);
  frames(g, IDLE, Math.round(C.OUTRO * 60));
  assert.strictEqual(g.phase, 'finale');
  const ev = frames(g, JUMP, 4 * 60 - 1);
  assert.deepStrictEqual(ev, []);
  assert.strictEqual(g.phase, 'finale');
  const last = TM.game.step(g, JUMP, C.DT);
  assert.deepStrictEqual(last, [{ type: 'reload' }]);
  assert.strictEqual(g.phase, 'title');
  assert.deepStrictEqual(g.crowdA, []);
  assert.deepStrictEqual(g.crowdB, []);
  assert.strictEqual(g.index, 0);
  // and the game can be played again from scene 0
  assert.deepStrictEqual(TM.game.step(g, JUMP, C.DT), [{ type: 'sceneStart', index: 0 }]);
  assert.deepStrictEqual(g.a.crowd, []);
});

test('startAt begins a scene with both crowds filled from earlier scenes in order', () => {
  const scenes = [easy(1, 'p1', 'q1'), easy(2, 'p2', 'q2'), easy(3, 'p3', 'q3')];
  const g = TM.game.create(scenes);
  TM.game.startAt(g, 2);
  assert.strictEqual(g.phase, 'scene');
  assert.strictEqual(g.index, 2);
  assert.deepStrictEqual(g.a.crowd, ['p1', 'p2']);
  assert.deepStrictEqual(g.b.crowd, ['q1', 'q2']);
  TM.game.startAt(g, 0);
  assert.deepStrictEqual(g.a.crowd, []);
});

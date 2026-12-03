const test = require('node:test');
const assert = require('node:assert');
const { loadAll, runScript } = require('./helpers');
const TM = loadAll();
const C = TM.C;
const IDLE = { left: false, right: false, jumpPressed: false, skip: false, restart: false };
const JUMP = Object.assign({}, IDLE, { jumpPressed: true });
// Space on the title: it confirms and, as in play, presses jump.
const START = Object.assign({}, IDLE, { jumpPressed: true, confirm: true });
const CONFIRM = Object.assign({}, IDLE, { confirm: true });
const UP = Object.assign({}, IDLE, { up: true });
const DOWN = Object.assign({}, IDLE, { down: true });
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
  TM.game.step(g, START, C.DT);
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

test('title waits for confirm on Start, then scene 0 starts', () => {
  const g = TM.game.create([easy(1, 'ann', 'amy')]);
  assert.strictEqual(g.phase, 'title');
  assert.deepStrictEqual(frames(g, IDLE, 30), []);
  assert.strictEqual(g.phase, 'title');
  assert.strictEqual(g.a, null);
  assert.deepStrictEqual(g.menu, { index: 0 });
  const ev = TM.game.step(g, START, C.DT);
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

test('finale ignores jump until the lock ends, then reloads to title with empty crowds', () => {
  assert.strictEqual(TM.game.FINALE_LOCK, 18);
  const g = begin([easy(1, 'ann', 'amy')]);
  finish(g);
  frames(g, IDLE, Math.round(C.OUTRO * 60));
  assert.strictEqual(g.phase, 'finale');
  const ev = frames(g, JUMP, Math.round(17.9 * 60));
  assert.deepStrictEqual(ev, []);
  assert.strictEqual(g.phase, 'finale');
  const ev2 = frames(g, JUMP, 6);
  assert.deepStrictEqual(ev2, [{ type: 'reload' }]);
  assert.strictEqual(g.phase, 'title');
  assert.deepStrictEqual(g.crowdA, []);
  assert.deepStrictEqual(g.crowdB, []);
  assert.strictEqual(g.index, 0);
});

test('after a reload the menu is back on Start and ignores confirm for a second, then scene 1 starts', () => {
  const g = begin([easy(1, 'ann', 'amy')]);
  finish(g);
  frames(g, IDLE, Math.round(C.OUTRO * 60));
  frames(g, IDLE, TM.game.FINALE_LOCK * 60);
  g.menu.index = 2;
  assert.deepStrictEqual(TM.game.step(g, JUMP, C.DT), [{ type: 'reload' }]);
  assert.strictEqual(g.menu.index, 0, 'Start selected again');
  frames(g, IDLE, 30 - 1);
  assert.deepStrictEqual(TM.game.step(g, START, C.DT), [], '0.5 s after the reload');
  assert.strictEqual(g.phase, 'title');
  frames(g, IDLE, 28);
  assert.deepStrictEqual(TM.game.step(g, START, C.DT), [], 'just before 1.0 s');
  assert.deepStrictEqual(TM.game.step(g, START, C.DT), [{ type: 'sceneStart', index: 0 }], 'at 1.0 s');
  assert.deepStrictEqual(g.a.crowd, []);
});

test('the title lock holds the toggles too, but not the selection', () => {
  const g = begin([easy(1, 'ann', 'amy')]);
  finish(g);
  frames(g, IDLE, Math.round(C.OUTRO * 60));
  frames(g, IDLE, TM.game.FINALE_LOCK * 60);
  TM.game.step(g, JUMP, C.DT);
  assert.deepStrictEqual(TM.game.step(g, DOWN, C.DT), [{ type: 'menuMove', index: 1 }]);
  assert.deepStrictEqual(TM.game.step(g, CONFIRM, C.DT), [], 'sound is not toggled during the lock');
  frames(g, IDLE, 60);
  assert.deepStrictEqual(TM.game.step(g, CONFIRM, C.DT), [{ type: 'menuToggle', item: 'sound' }]);
});

test('the very first title takes confirm at once', () => {
  const g = TM.game.create([easy(1, 'ann', 'amy')]);
  assert.deepStrictEqual(TM.game.step(g, CONFIRM, C.DT), [{ type: 'sceneStart', index: 0 }]);
});

test('down, down, down wraps back to Start; up from Start goes to Full screen', () => {
  const g = TM.game.create([easy(1, 'ann', 'amy')]);
  assert.deepStrictEqual(TM.game.step(g, DOWN, C.DT), [{ type: 'menuMove', index: 1 }]);
  assert.deepStrictEqual(TM.game.step(g, DOWN, C.DT), [{ type: 'menuMove', index: 2 }]);
  assert.deepStrictEqual(TM.game.step(g, DOWN, C.DT), [{ type: 'menuMove', index: 0 }]);
  assert.strictEqual(g.menu.index, 0);
  assert.deepStrictEqual(TM.game.step(g, UP, C.DT), [{ type: 'menuMove', index: 2 }]);
  assert.deepStrictEqual(TM.game.step(g, UP, C.DT), [{ type: 'menuMove', index: 1 }]);
  assert.deepStrictEqual(frames(g, IDLE, 10), []);
  assert.strictEqual(g.menu.index, 1);
  assert.strictEqual(g.phase, 'title');
});

test('confirm on Sound or Full screen emits a toggle and stays on the title', () => {
  const g = TM.game.create([easy(1, 'ann', 'amy')]);
  TM.game.step(g, DOWN, C.DT);
  assert.deepStrictEqual(TM.game.step(g, CONFIRM, C.DT), [{ type: 'menuToggle', item: 'sound' }]);
  assert.strictEqual(g.phase, 'title');
  assert.strictEqual(g.menu.index, 1);
  TM.game.step(g, DOWN, C.DT);
  assert.deepStrictEqual(TM.game.step(g, START, C.DT), [{ type: 'menuToggle', item: 'fullscreen' }], 'Space on Full screen');
  assert.strictEqual(g.phase, 'title');
  assert.strictEqual(g.a, null);
});

test('jump alone does not start the game from the title: ArrowUp only moves the selection', () => {
  const g = TM.game.create([easy(1, 'ann', 'amy')]);
  // ArrowUp sets jumpPressed and up together
  const ev = TM.game.step(g, Object.assign({}, IDLE, { jumpPressed: true, up: true }), C.DT);
  assert.deepStrictEqual(ev, [{ type: 'menuMove', index: 2 }]);
  assert.deepStrictEqual(frames(g, JUMP, 5), []);
  assert.strictEqual(g.phase, 'title');
});

test('confirm on Start begins scene 1 with neither Mark jumping on the first frame', () => {
  const g = TM.game.create([easy(1, 'ann', 'amy')]);
  TM.game.step(g, START, C.DT);
  assert.strictEqual(g.phase, 'scene');
  TM.game.step(g, IDLE, C.DT);
  assert.ok(g.a.mark.vy >= 0 && g.b.mark.vy >= 0, 'no jump carried into the scene');
  assert.ok(g.a.mark.onGround && g.b.mark.onGround);
});

test('a confirm and a move in the same step act on the item that was selected', () => {
  const g = TM.game.create([easy(1, 'ann', 'amy')]);
  TM.game.step(g, DOWN, C.DT);
  const ev = TM.game.step(g, Object.assign({}, IDLE, { confirm: true, down: true }), C.DT);
  assert.deepStrictEqual(ev, [{ type: 'menuToggle', item: 'sound' }, { type: 'menuMove', index: 2 }]);
  const h = TM.game.create([easy(1, 'ann', 'amy')]);
  assert.deepStrictEqual(TM.game.step(h, Object.assign({}, IDLE, { confirm: true, down: true }), C.DT), [{ type: 'sceneStart', index: 0 }]);
});

test('menuChoice says what a confirm would do now, or one step ahead; null outside the title or in the lock', () => {
  const g = TM.game.create([easy(1, 'ann', 'amy')]);
  assert.strictEqual(TM.game.menuChoice(g, C.DT), 'start');
  g.menu.index = 1;
  assert.strictEqual(TM.game.menuChoice(g, C.DT), 'sound');
  g.menu.index = 2;
  assert.strictEqual(TM.game.menuChoice(g, C.DT), 'fullscreen');
  // in the lock after a reload: the step that takes the press must be past it
  g.titleLock = TM.game.TITLE_LOCK;
  g.phaseT = TM.game.TITLE_LOCK - 2 * C.DT;
  assert.strictEqual(TM.game.menuChoice(g, C.DT), null);
  g.phaseT = TM.game.TITLE_LOCK - C.DT;
  assert.strictEqual(TM.game.menuChoice(g, C.DT), 'fullscreen');
  assert.strictEqual(TM.game.menuChoice(g, 0), null);
  TM.game.startAt(g, 0);
  assert.strictEqual(TM.game.menuChoice(g, C.DT), null);
});

test('menuParam reads ?menu=I,S,F for review shots, and refuses anything else', () => {
  assert.deepStrictEqual(TM.game.menuParam('0,1,0'), { index: 0, sound: true, fullscreen: false });
  assert.deepStrictEqual(TM.game.menuParam('2,0,1'), { index: 2, sound: false, fullscreen: true });
  assert.deepStrictEqual(TM.game.menuParam('1'), { index: 1, sound: true, fullscreen: false });
  for (const bad of [null, '', '3,1,1', '-1', 'x,1,0', '1,2,0']) assert.strictEqual(TM.game.menuParam(bad), null, String(bad));
});

test('scene start makes the first person on each side speak their greet line', () => {
  const sc = easy(1, 'ann', 'amy');
  sc.a.people[0].greet = 'Hello from A';
  sc.b.people[0].greet = 'Hello from B';
  const g = TM.game.create([sc]);
  assert.deepStrictEqual(g.says, { a: null, b: null });
  TM.game.step(g, START, C.DT);
  assert.deepStrictEqual(g.says.a, { id: 'ann', text: 'Hello from A', t: 0 });
  assert.deepStrictEqual(g.says.b, { id: 'amy', text: 'Hello from B', t: 0 });
  frames(g, IDLE, 30);
  assert.ok(Math.abs(g.says.a.t - 0.5) < 1e-9);
  // restart greets again
  TM.game.step(g, RESTART, C.DT);
  assert.strictEqual(g.says.a.t, 0);
  // startAt greets too
  const h = TM.game.create([sc]);
  TM.game.startAt(h, 0);
  assert.strictEqual(h.says.b.text, 'Hello from B');
});

test('delivering makes that person speak their thanks line', () => {
  const sc = easy(1, 'ann', 'amy');
  sc.a.people[0].thanks = 'Thank you, A';
  sc.b = side([[5, 'h'], [20, '1']], ['amy'], 'b1');
  const g = begin([sc]);
  let ev = [];
  for (let i = 0; i < 200 && !types(ev, 'deliver').length; i++) ev = frames(g, { left: false, right: true, jumpPressed: false }, 1);
  assert.deepStrictEqual(types(ev, 'deliver'), [{ type: 'deliver', side: 'a', id: 'ann' }]);
  assert.deepStrictEqual(g.says.a, { id: 'ann', text: 'Thank you, A', t: 0 });
});

test('a line expires after 1.5 + length/30 seconds', () => {
  const sc = easy(1, 'ann', 'amy');
  sc.a.people[0].greet = 'x'.repeat(30);   // 1.5 + 1 = 2.5 s
  sc.b.people[0].greet = 'y'.repeat(60);   // 1.5 + 2 = 3.5 s
  const g = begin([sc]);
  assert.strictEqual(TM.game.lineTime('x'.repeat(30)), 2.5);
  frames(g, IDLE, 2.5 * 60 - 1);
  assert.ok(g.says.a, 'A still speaking just before 2.5 s');
  frames(g, IDLE, 1);
  assert.strictEqual(g.says.a, null);
  assert.ok(g.says.b);
  frames(g, IDLE, 60);
  assert.strictEqual(g.says.b, null);
});

test('letters tick out at 30 per second and stop at the end of the line', () => {
  assert.strictEqual(TM.game.letters({ text: 'abcdef', t: 0 }), 0);
  assert.strictEqual(TM.game.letters({ text: 'abcdef', t: 0.1 }), 3);
  assert.strictEqual(TM.game.letters({ text: 'abcdef', t: 5 }), 6);
  assert.strictEqual(TM.game.letters({ text: 'À la', t: 1 }), 4);
  assert.strictEqual(TM.game.letters(null), 0);
});

test('a newer line replaces an older one', () => {
  const sc = easy(1, 'ann', 'amy');
  sc.a.people[0].greet = 'x'.repeat(90);   // long enough to still be showing at delivery
  const g = begin([sc]);
  assert.strictEqual(g.says.a.text.length, 90);
  let ev = [];
  for (let i = 0; i < 200 && !types(ev, 'deliver').length; i++) ev = frames(g, { left: false, right: true, jumpPressed: false }, 1);
  assert.strictEqual(g.says.a.text, 'ty');
});

test('coming near a quiet person who has not spoken makes them greet, once', () => {
  const sc = {
    id: 1,
    a: side([[4, 'h'], [6, '1'], [20, 'h'], [24, '2']], ['ann', 'bob'], 'a1'),
    b: side([[4, 'h'], [6, '1'], [20, 'h'], [24, '2']], ['amy', 'ben'], 'b1'),
    solution: '',
  };
  sc.a.people[1].greet = 'I am bob';
  const g = begin([sc]);
  assert.strictEqual(g.says.a.id, 'ann');
  const right = { left: false, right: true, jumpPressed: false };
  // walk until bob speaks; ann's lines come first and are never cut off by bob
  let spoke = -1;
  for (let i = 0; i < 600 && spoke < 0; i++) {
    const before = g.says.a;
    frames(g, right, 1);
    if (g.says.a && g.says.a.id === 'bob') {
      spoke = i;
      assert.strictEqual(before, null, 'bob waits until no line is showing');
      assert.ok(Math.abs(g.b.people[1].x - (g.b.mark.x + 5)) < 70 || Math.abs(g.a.people[1].x - (g.a.mark.x + 5)) < 70);
    }
  }
  assert.ok(spoke >= 0, 'bob greeted');
  assert.strictEqual(g.says.a.text, 'I am bob');
  // stand still until the line is gone: bob does not greet again
  frames(g, IDLE, 5 * 60);
  assert.strictEqual(g.says.a, null);
});

test('finale photo lists all 10 people on A (Mark included) and all 10 agents plus Mark on B', () => {
  const g = begin([easy(1, 'ann', 'amy')]);
  assert.strictEqual(g.photo, null);
  finish(g);
  frames(g, IDLE, Math.round(C.OUTRO * 60));
  assert.strictEqual(g.phase, 'finale');
  const castA = Object.keys(TM.cast).filter(id => TM.cast[id].side === 'a');
  const castB = Object.keys(TM.cast).filter(id => TM.cast[id].side === 'b');
  assert.strictEqual(castA.length, 10);
  assert.strictEqual(castB.length, 10);
  assert.deepStrictEqual(g.photo.a, ['alex', 'mark', 'john', 'hartmut', 'anastasia', 'nick', 'dene', 'deena', 'lyle', 'astrid']);
  assert.deepStrictEqual(g.photo.a.slice().sort(), castA.slice().sort());
  assert.strictEqual(g.photo.b.length, 11);
  assert.strictEqual(g.photo.b[5], 'mark');
  assert.deepStrictEqual(g.photo.b.filter(id => id !== 'mark').sort(), castB.slice().sort());
  assert.deepStrictEqual(g.says, { a: null, b: null });
  frames(g, IDLE, TM.game.FINALE_LOCK * 60);
  frames(g, IDLE, 4 * 60);
  TM.game.step(g, JUMP, C.DT);
  assert.strictEqual(g.phase, 'title');
  assert.strictEqual(g.photo, null);
});

test('atOutro shows a scene at a given moment of its outro', () => {
  const scenes = [easy(1, 'p1', 'q1'), easy(2, 'p2', 'q2'), easy(3, 'p3', 'q3')];
  const g = TM.game.create(scenes);
  TM.game.atOutro(g, 1, 0.5);
  assert.strictEqual(g.phase, 'outro');
  assert.strictEqual(g.index, 1);
  assert.ok(Math.abs(g.phaseT - C.OUTRO * 0.5) < 1e-9);
  assert.ok(g.a.done && g.b.done);
  assert.deepStrictEqual(g.crowdA, ['p1', 'p2']);
  assert.deepStrictEqual(g.crowdB, ['q1', 'q2']);
  TM.game.atOutro(g, 0, 7);
  assert.ok(Math.abs(g.phaseT - C.OUTRO) < 1e-9, 'p is clamped to 1');
  // stepping on from there behaves like a normal outro
  frames(g, IDLE, 1);
  assert.strictEqual(g.phase, 'scene');
  assert.strictEqual(g.index, 1);
});

test('atFinale shows the finale that many seconds in', () => {
  const scenes = [easy(1, 'p1', 'q1'), easy(2, 'p2', 'q2')];
  const g = TM.game.create(scenes);
  TM.game.atFinale(g, 5);
  assert.strictEqual(g.phase, 'finale');
  assert.strictEqual(g.phaseT, 5);
  assert.deepStrictEqual(g.crowdA, ['p1', 'p2']);
  assert.strictEqual(g.photo.a.length, 10);
  assert.strictEqual(g.index, 1);
  TM.game.atFinale(g, -3);
  assert.strictEqual(g.phaseT, 0);
  // the replay lock still counts from the start of the finale
  const ev = TM.game.step(g, JUMP, C.DT);
  assert.deepStrictEqual(ev, []);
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

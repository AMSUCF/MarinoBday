const test = require('node:test');
const assert = require('node:assert');
const { loadAll } = require('./helpers');
const TM = loadAll();
const C = TM.C;
const NONE = { left: false, right: false, jumpPressed: false };
const RIGHT = { left: false, right: true, jumpPressed: false };
const LEFT = { left: true, right: false, jumpPressed: false };

// Build a strip: floor on row 10, M at column 1 on row 9, extra marks via
// marks = [[col, char], ...] placed on row 9, holes = columns cut from the floor.
function mk(marks, people, holes, crowd) {
  const rows = [];
  for (let i = 0; i < 10; i++) rows.push('.'.repeat(40));
  rows.push('#'.repeat(40));
  const set = (r, c, ch) => { rows[r] = rows[r].slice(0, c) + ch + rows[r].slice(c + 1); };
  set(9, 1, 'M');
  for (const [c, ch] of marks) set(9, c, ch);
  for (const c of holes || []) set(10, c, '.');
  return TM.strip.create({ rows, people }, 'a', crowd || []);
}
function run(s, input, n, assist) {
  const ev = [];
  for (let i = 0; i < n; i++) ev.push(...TM.strip.step(s, input, C.DT, !!assist));
  return ev;
}
const types = (ev, ...t) => ev.filter(e => t.includes(e.type));

test('walking over a pickup then into a person delivers and finishes the strip', () => {
  const s = mk([[5, 'h'], [9, '1']], [{ id: 'john' }]);
  const ev = types(run(s, RIGHT, 120), 'pickup', 'deliver', 'done');
  assert.deepStrictEqual(ev, [
    { type: 'pickup', side: 'a' },
    { type: 'deliver', side: 'a', id: 'john' },
    { type: 'done', side: 'a' },
  ]);
  assert.strictEqual(s.done, true);
  assert.strictEqual(s.carrying, false);
  assert.strictEqual(s.people[0].done, true);
});

test('touching a person without a pickup does nothing', () => {
  const s = mk([[5, '1'], [30, 'h']], [{ id: 'john' }]);
  const ev = run(s, RIGHT, 90);
  assert.strictEqual(types(ev, 'deliver', 'pickup', 'done').length, 0);
  assert.ok(s.mark.x + s.mark.w > s.people[0].x, 'Mark should have walked through the person');
  assert.strictEqual(s.people[0].done, false);
  assert.strictEqual(s.carrying, false);
});

test('Mark carries one pickup at a time', () => {
  const s = mk([[5, 'h'], [6, 'h'], [20, '1'], [30, '2']], [{ id: 'john' }, { id: 'mary' }]);
  run(s, RIGHT, 80);
  assert.strictEqual(s.carrying, true);
  assert.strictEqual(s.pickups[0].taken, true);
  assert.strictEqual(s.pickups[1].taken, false);
  const ev = run(s, RIGHT, 120);
  assert.deepStrictEqual(types(ev, 'deliver'), [{ type: 'deliver', side: 'a', id: 'john' }]);
  assert.strictEqual(s.carrying, false);
  assert.strictEqual(s.pickups[1].taken, false);
  run(s, LEFT, 220);
  assert.strictEqual(s.pickups[1].taken, true);
  assert.strictEqual(s.carrying, true);
});

test('two people need two deliveries before done', () => {
  const s = mk([[4, 'h'], [6, '1'], [8, 'h'], [10, '2']], [{ id: 'john' }, { id: 'mary' }]);
  let ev = [];
  for (let i = 0; i < 300 && !types(ev, 'deliver').length; i++) ev = run(s, RIGHT, 1);
  assert.deepStrictEqual(types(ev, 'deliver'), [{ type: 'deliver', side: 'a', id: 'john' }]);
  assert.strictEqual(s.done, false);
  ev = run(s, RIGHT, 120);
  assert.deepStrictEqual(types(ev, 'deliver', 'done'), [
    { type: 'deliver', side: 'a', id: 'mary' },
    { type: 'done', side: 'a' },
  ]);
  assert.strictEqual(s.done, true);
});

test('a patrolling person stays within baseX ± dx', () => {
  const s = mk([[20, '1'], [30, 'h']], [{ id: 'john', patrol: { dx: 30, speed: 60 } }]);
  const p = s.people[0];
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < 600; i++) {
    TM.strip.step(s, NONE, C.DT, false);
    min = Math.min(min, p.x); max = Math.max(max, p.x);
  }
  assert.ok(min >= p.baseX - 30 - 1e-9, 'min=' + min);
  assert.ok(max <= p.baseX + 30 + 1e-9, 'max=' + max);
  assert.ok(max - min > 50, 'range=' + (max - min));
  assert.strictEqual(p.baseX, 20 * 16 + 8);
});

test('falling emits gap, returns Mark to the last safe ground and freezes input', () => {
  const s = mk([], [], [5, 6, 7, 8, 9, 10], null);
  let ev = [], gapAt = -1;
  for (let i = 0; i < 400 && gapAt < 0; i++) {
    const e = run(s, RIGHT, 1);
    if (types(e, 'gap').length) { gapAt = i; ev = e; }
  }
  assert.ok(gapAt >= 0, 'never fell');
  assert.strictEqual(ev.filter(e => e.type === 'gap').length, 1);
  assert.deepStrictEqual(ev.find(e => e.type === 'gap'), { type: 'gap', side: 'a' });
  const m = s.mark;
  assert.strictEqual(m.vx, 0);
  assert.strictEqual(m.vy, 0);
  assert.strictEqual(m.x + m.w / 2, s.lastSafe.x);
  assert.strictEqual(m.y + m.h, s.lastSafe.y);
  assert.ok(s.lastSafe.x < 5 * 16 + 16, 'lastSafe should be on ground before the gap: ' + s.lastSafe.x);
  assert.strictEqual(s.lastSafe.y, 160);
  assert.strictEqual(s.freeze, C.GAP_FREEZE);
  const x0 = m.x;
  run(s, RIGHT, 30);
  assert.strictEqual(m.x, x0, 'input should be ignored while frozen');
  run(s, RIGHT, 20);
  assert.ok(m.x > x0, 'input should work again after the freeze');
});

test('a delivered person joins the crowd and followerPos trails Mark', () => {
  const s = mk([[4, 'h'], [6, '1']], [{ id: 'john' }]);
  run(s, RIGHT, 80);
  assert.deepStrictEqual(s.crowd, ['john']);
  run(s, RIGHT, 40);
  const m = s.mark, cx = m.x + m.w / 2;
  const f0 = TM.strip.followerPos(s, 0);
  const f1 = TM.strip.followerPos(s, 1);
  assert.strictEqual(f0.x, s.trail[s.trail.length - 1 - C.FOLLOW_GAP].x);
  assert.strictEqual(f1.x, s.trail[s.trail.length - 1 - 2 * C.FOLLOW_GAP].x);
  assert.ok(f0.x < cx && f1.x < f0.x, 'followers should trail behind: ' + [cx, f0.x, f1.x]);
  assert.ok(cx - f0.x > 15 && cx - f0.x < 30, 'gap=' + (cx - f0.x));
  assert.strictEqual(f0.facing, 1);
  assert.strictEqual(f0.y, 160);
  const oldest = TM.strip.followerPos(s, 1000);
  assert.strictEqual(oldest.y, s.trail[0].y);
  assert.ok(oldest.x >= 8 && oldest.x <= s.trail[0].x);
});

test('crowd passed to create is kept and extended', () => {
  const given = ['mary'];
  const s = mk([[4, 'h'], [6, '1']], [{ id: 'john' }], null, given);
  assert.deepStrictEqual(s.crowd, ['mary']);
  run(s, RIGHT, 80);
  assert.deepStrictEqual(s.crowd, ['mary', 'john']);
});

test('with assist and no input the strip finishes within 12 seconds', () => {
  const s = mk([[10, 'h'], [14, '1'], [24, 'h'], [30, '2']],
    [{ id: 'john' }, { id: 'mary', patrol: { dx: 20, speed: 40 } }]);
  run(s, NONE, 720, true);
  assert.strictEqual(s.done, true);
  assert.strictEqual(s.people.every(p => p.done), true);
  assert.deepStrictEqual(s.crowd, ['john', 'mary']);
});

test('done is emitted exactly once', () => {
  const s = mk([[5, 'h'], [9, '1']], [{ id: 'john' }]);
  const ev = run(s, RIGHT, 120);
  const more = run(s, NONE, 120);
  assert.strictEqual(types(ev.concat(more), 'done').length, 1);
  assert.strictEqual(types(more, 'done').length, 0);
});

test('followerPos works straight after create and spreads a crowd behind Mark', () => {
  const s = mk([[5, 'M']], [], null, ['a1', 'b2', 'c3']);
  const cx = s.mark.x + s.mark.w / 2;
  const xs = [0, 1, 2].map(i => TM.strip.followerPos(s, i));
  assert.deepStrictEqual(xs.map(f => f.x), [cx - 9, cx - 18, cx - 27]);
  for (const f of xs) {
    assert.ok(f.x < cx && f.x >= 8 && f.x <= 632);
    assert.strictEqual(f.y, s.level.start.y);
    assert.strictEqual(f.facing, 1);
  }
});

test('spread followers keep their order after Mark runs right', () => {
  const s = mk([[5, 'M']], [], null, ['a1', 'b2', 'c3']);
  run(s, RIGHT, 120);
  const cx = s.mark.x + s.mark.w / 2;
  const xs = [0, 1, 2].map(i => TM.strip.followerPos(s, i).x);
  assert.ok(cx > xs[0] && xs[0] > xs[1] && xs[1] > xs[2], [cx].concat(xs).join(','));
});

test('followers near the left wall are clamped to x >= 8', () => {
  const s = mk([], [], null, ['a1', 'b2', 'c3']);
  for (let i = 0; i < 3; i++) assert.ok(TM.strip.followerPos(s, i).x >= 8);
  assert.strictEqual(TM.strip.followerPos(s, 2).x, 8);
});

test('a crowd of ten near the left wall spreads without piling up', () => {
  const s = mk([[2, 'M']], [], null, Array.from({ length: 10 }, (_, i) => 'p' + i));
  const xs = [];
  for (let i = 0; i < 10; i++) xs.push(TM.strip.followerPos(s, i).x);
  for (let i = 0; i < 10; i++) assert.ok(xs[i] >= 8, 'x=' + xs[i]);
  for (let i = 1; i < 10; i++) assert.ok(xs[i] < xs[i - 1], xs.join(','));
});

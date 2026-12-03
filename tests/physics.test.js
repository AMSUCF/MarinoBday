const test = require('node:test');
const assert = require('node:assert');
const { loadAll } = require('./helpers');
const TM = loadAll();
const C = TM.C;
const NONE = { left: false, right: false, jumpPressed: false };

function mk(edit) {
  const rows = [];
  for (let i = 0; i < 10; i++) rows.push('.'.repeat(40));
  rows.push('#'.repeat(40));
  rows[9] = 'M' + rows[9].slice(1);
  if (edit) edit(rows);
  return TM.level.parse(rows);
}
function setCell(rows, r, c, ch) { rows[r] = rows[r].slice(0, c) + ch + rows[r].slice(c + 1); }
function run(body, lv, input, n) {
  const res = [];
  for (let i = 0; i < n; i++) res.push(TM.physics.step(body, lv, input, C.DT));
  return res;
}

test('makeBody puts the given point at the bottom-centre', () => {
  const b = TM.physics.makeBody(40, 160);
  assert.deepStrictEqual(b, { x: 35, y: 134, vx: 0, vy: 0, w: 10, h: 26, onGround: false, facing: 1 });
});

test('a body dropped above the floor lands and rests on it', () => {
  const lv = mk();
  const b = TM.physics.makeBody(40, 60);
  const res = run(b, lv, NONE, 120);
  assert.strictEqual(b.onGround, true);
  assert.strictEqual(b.y + b.h, 160);
  assert.strictEqual(res.filter(r => r.landed).length, 1);
});

test('running right for one second moves about RUN pixels', () => {
  const lv = mk();
  const b = TM.physics.makeBody(40, 160);
  run(b, lv, NONE, 2);
  const x0 = b.x;
  run(b, lv, { left: false, right: true, jumpPressed: false }, 60);
  const dx = b.x - x0;
  assert.ok(dx > 105 && dx < 110.5, 'dx=' + dx);
  assert.strictEqual(b.facing, 1);
});

test('a wall stops horizontal movement', () => {
  const lv = mk(rows => { for (let r = 0; r < 10; r++) setCell(rows, r, 10, '#'); });
  const b = TM.physics.makeBody(40, 160);
  run(b, lv, { left: false, right: true, jumpPressed: false }, 120);
  assert.ok(b.x + b.w <= 160, 'right edge ' + (b.x + b.w));
  assert.ok(b.x + b.w > 158);
});

test('jump apex is between 45 and 52 pixels', () => {
  const lv = mk();
  const b = TM.physics.makeBody(40, 160);
  run(b, lv, NONE, 2);
  const floorY = b.y;
  const first = TM.physics.step(b, lv, { left: false, right: false, jumpPressed: true }, C.DT);
  assert.strictEqual(first.jumped, true);
  let minY = b.y;
  for (let i = 0; i < 80; i++) {
    TM.physics.step(b, lv, NONE, C.DT);
    minY = Math.min(minY, b.y);
  }
  const apex = floorY - minY;
  assert.ok(apex >= 45 && apex <= 52, 'apex=' + apex);
});

function runningJumpClears(gapTiles) {
  const lv = mk(rows => {
    for (let c = 10; c < 10 + gapTiles; c++) setCell(rows, 10, c, '.');
  });
  const b = TM.physics.makeBody(40, 160);
  const right = { left: false, right: true, jumpPressed: false };
  const jump = { left: false, right: true, jumpPressed: true };
  run(b, lv, right, 2);
  // run to the lip of the gap (right edge reaches column 10 start = 160)
  let guard = 0;
  while (b.x + b.w < 160 - 1 && guard++ < 600) TM.physics.step(b, lv, right, C.DT);
  TM.physics.step(b, lv, jump, C.DT);
  for (let i = 0; i < 200; i++) {
    const r = TM.physics.step(b, lv, right, C.DT);
    if (r.fell) return false;
    if (b.x > (10 + gapTiles) * 16 + 20 && b.onGround) return true;
  }
  return false;
}

test('a running jump clears a 3-tile gap but not a 6-tile gap', () => {
  assert.strictEqual(runningJumpClears(3), true);
  assert.strictEqual(runningJumpClears(6), false);
});

test('one-way platforms are solid from above and open from below', () => {
  // platform at row 7 (top y=112), columns 0-5
  const lv = mk(rows => { for (let c = 0; c < 6; c++) setCell(rows, 7, c, '='); });
  // from below: jump from the floor passes through
  const below = TM.physics.makeBody(40, 160);
  run(below, lv, NONE, 2);
  TM.physics.step(below, lv, { left: false, right: false, jumpPressed: true }, C.DT);
  let minY = below.y;
  for (let i = 0; i < 80; i++) { TM.physics.step(below, lv, NONE, C.DT); minY = Math.min(minY, below.y); }
  assert.ok(minY + below.h < 112 || below.onGround, 'did not pass up through');
  // body top went above platform top-bottom line (y 128) means it passed through
  assert.ok(minY < 128 - 1, 'minY=' + minY);
  // from above: dropped body rests on top
  const above = TM.physics.makeBody(40, 60);
  run(above, lv, NONE, 120);
  assert.strictEqual(above.onGround, true);
  assert.strictEqual(above.y + above.h, 112);
});

test('a bouncy tile launches higher than a jump', () => {
  const lv = mk(rows => { for (let c = 0; c < 6; c++) setCell(rows, 7, c, 'o'); });
  const b = TM.physics.makeBody(40, 60);
  let bounced = false, minY = Infinity, started = false;
  for (let i = 0; i < 200; i++) {
    const r = TM.physics.step(b, lv, NONE, C.DT);
    if (r.bounced) { bounced = true; started = true; minY = b.y; }
    else if (started) { minY = Math.min(minY, b.y); if (b.vy > 0) break; }
  }
  assert.strictEqual(bounced, true);
  const apex = (112 - b.h) - minY;
  assert.ok(apex > 85, 'apex=' + apex);
});

test('falling into a pit reports fell', () => {
  const lv = mk(rows => { for (let c = 4; c < 8; c++) setCell(rows, 10, c, '.'); });
  const b = TM.physics.makeBody(6 * 16 + 8, 100);
  let fell = false;
  for (let i = 0; i < 300 && !fell; i++) fell = TM.physics.step(b, lv, NONE, C.DT).fell;
  assert.strictEqual(fell, true);
  assert.ok(b.y > C.STRIP_H + 32);
});

test('jump only fires on jumpPressed while grounded (no double jump)', () => {
  const lv = mk();
  const b = TM.physics.makeBody(40, 160);
  run(b, lv, NONE, 2);
  const noPress = TM.physics.step(b, lv, NONE, C.DT);
  assert.strictEqual(noPress.jumped, false);
  const press = { left: false, right: false, jumpPressed: true };
  assert.strictEqual(TM.physics.step(b, lv, press, C.DT).jumped, true);
  run(b, lv, NONE, 5);
  assert.strictEqual(b.onGround, false);
  const vyBefore = b.vy;
  const air = TM.physics.step(b, lv, press, C.DT);
  assert.strictEqual(air.jumped, false);
  assert.ok(b.vy > vyBefore);
});

test('jumping up through a one-way platform lands on top of it', () => {
  const lv = mk(rows => { for (let c = 0; c < 6; c++) setCell(rows, 8, c, '='); });
  const b = TM.physics.makeBody(40, 160);
  run(b, lv, NONE, 2);
  TM.physics.step(b, lv, { left: false, right: false, jumpPressed: true }, C.DT);
  run(b, lv, NONE, 120);
  assert.strictEqual(b.onGround, true);
  assert.strictEqual(b.y + b.h, 128);
});

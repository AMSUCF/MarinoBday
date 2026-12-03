const test = require('node:test');
const assert = require('node:assert');
const { loadAll } = require('./helpers');
const TM = loadAll();

function blank() {
  const rows = [];
  for (let i = 0; i < 10; i++) rows.push('.'.repeat(40));
  rows.push('#'.repeat(40));
  return rows;
}
function put(rows, r, c, ch) {
  rows[r] = rows[r].slice(0, c) + ch + rows[r].slice(c + 1);
}

test('parse finds M at column 2 row 9 as start {x:40, y:160}', () => {
  const rows = blank();
  put(rows, 9, 2, 'M');
  const lv = TM.level.parse(rows);
  assert.deepStrictEqual(lv.start, { x: 40, y: 160 });
  assert.strictEqual(lv.tiles[9][2], '.');
  assert.strictEqual(lv.tiles.length, 11);
  assert.strictEqual(lv.tiles[0].length, 40);
});

test('parse reads pickups and people with bottom-centre positions', () => {
  const rows = blank();
  put(rows, 9, 2, 'M');
  put(rows, 5, 10, 'h');
  put(rows, 9, 30, '1');
  const lv = TM.level.parse(rows);
  assert.deepStrictEqual(lv.pickups, [{ x: 168, y: 96 }]);
  assert.deepStrictEqual(lv.people, [{ slot: 1, x: 488, y: 160 }]);
});

test('parse rejects 10 rows', () => {
  const rows = blank();
  put(rows, 9, 2, 'M');
  rows.pop();
  assert.throws(() => TM.level.parse(rows), /rows/);
});

test('parse rejects a row of 39 characters', () => {
  const rows = blank();
  put(rows, 9, 2, 'M');
  rows[3] = rows[3].slice(0, 39);
  assert.throws(() => TM.level.parse(rows), /39|columns|characters/);
});

test('parse rejects two h with one person', () => {
  const rows = blank();
  put(rows, 9, 2, 'M');
  put(rows, 5, 10, 'h');
  put(rows, 5, 12, 'h');
  put(rows, 9, 30, '1');
  assert.throws(() => TM.level.parse(rows), /pickup|people/);
});

test('parse rejects a level with no M and an unknown character', () => {
  assert.throws(() => TM.level.parse(blank()), /M/);
  const rows = blank();
  put(rows, 9, 2, 'M');
  put(rows, 4, 4, 'x');
  assert.throws(() => TM.level.parse(rows), /unknown/);
});

test('tileAt: sides are solid, above and below are empty', () => {
  const rows = blank();
  put(rows, 9, 2, 'M');
  const lv = TM.level.parse(rows);
  assert.strictEqual(TM.level.tileAt(lv, -1, 50), '#');
  assert.strictEqual(TM.level.tileAt(lv, 700, 50), '#');
  assert.strictEqual(TM.level.tileAt(lv, 50, 400), '.');
  assert.strictEqual(TM.level.tileAt(lv, 50, -5), '.');
  assert.strictEqual(TM.level.tileAt(lv, 50, 170), '#');
});

test('people are returned in slot order even when 2 is on an earlier row', () => {
  const rows = blank();
  put(rows, 9, 2, 'M');
  put(rows, 3, 10, 'h');
  put(rows, 3, 12, 'h');
  put(rows, 4, 20, '1');
  put(rows, 2, 30, '2');
  const lv = TM.level.parse(rows);
  assert.deepStrictEqual(lv.people.map(p => p.slot), [1, 2]);
  assert.strictEqual(lv.people[0].x, 328);
});

test('parse rejects a duplicate slot', () => {
  const rows = blank();
  put(rows, 9, 2, 'M');
  put(rows, 3, 10, 'h');
  put(rows, 3, 12, 'h');
  put(rows, 4, 20, '1');
  put(rows, 5, 30, '1');
  assert.throws(() => TM.level.parse(rows), /slot 1/);
});

test('parse rejects slot 2 without slot 1', () => {
  const rows = blank();
  put(rows, 9, 2, 'M');
  put(rows, 3, 10, 'h');
  put(rows, 4, 20, '2');
  assert.throws(() => TM.level.parse(rows), /slot 2 without slot 1/);
});

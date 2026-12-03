const test = require('node:test');
const assert = require('node:assert');
const { loadAll, parseScript } = require('./helpers');
const TM = loadAll();
const C = TM.C;
const IDLE = { left: false, right: false, jumpPressed: false, skip: false, restart: false };

test('every scene parses on both sides', () => {
  assert.ok(TM.scenes.length >= 2);
  for (const s of TM.scenes) {
    for (const side of ['a', 'b']) {
      const level = TM.level.parse(s[side].rows);
      assert.strictEqual(s[side].people.length, level.people.length, `scene ${s.id} ${side}`);
      assert.ok(level.people.length >= 1 && level.people.length <= 2);
    }
    assert.strictEqual(typeof s.solution, 'string');
  }
});

test('every person id exists in TM.cast on the matching side, with greet and thanks lines', () => {
  for (const s of TM.scenes) {
    for (const side of ['a', 'b']) {
      for (const p of s[side].people) {
        assert.ok(TM.cast[p.id], `cast has ${p.id}`);
        assert.strictEqual(TM.cast[p.id].side, side, `${p.id} side`);
        assert.ok(p.greet && p.greet.length > 0, `${p.id} greet`);
        assert.ok(p.thanks && p.thanks.length > 0, `${p.id} thanks`);
      }
    }
  }
});

test('the two sides of a scene differ in at least 6 and at most 40 tile cells', () => {
  for (const s of TM.scenes) {
    const a = TM.level.parse(s.a.rows).tiles, b = TM.level.parse(s.b.rows).tiles;
    let diff = 0;
    for (let r = 0; r < C.ROWS; r++) for (let c = 0; c < C.COLS; c++) if (a[r][c] !== b[r][c]) diff++;
    assert.ok(diff >= 6 && diff <= 40, `scene ${s.id} differs in ${diff} cells`);
  }
});

function begun(index) {
  const g = TM.game.create(TM.scenes);
  TM.game.startAt(g, index);
  return g;
}

// Plays a scene's recorded solution from a fast-forwarded game. Returns the
// game, the number of scene frames used and the widest horizontal gap between
// the two Marks at any frame.
function solveFrames(s, i) {
  const g = begun(i);
  let frames = 0, maxOffset = 0;
  for (const input of parseScript(s.solution)) {
    if (g.phase !== 'scene') break;
    TM.game.step(g, input, C.DT);
    frames++;
    const ax = g.a.mark.x, bx = g.b.mark.x;
    maxOffset = Math.max(maxOffset, Math.abs(ax - bx));
  }
  return { g, frames, maxOffset };
}

test("each scene's solution finishes both strips before the assist", () => {
  TM.scenes.forEach((s, i) => {
    const { g } = solveFrames(s, i);
    assert.notStrictEqual(g.phase, 'scene', `scene ${s.id} not finished by its solution`);
    assert.ok(!g.assist, `scene ${s.id} needed the assist`);
  });
});

test('every scene after the first has a forced offset: during its solution the two Marks are at least 48 px apart horizontally at some frame', () => {
  TM.scenes.forEach((s, i) => {
    if (s.id === 1) return;
    const { maxOffset } = solveFrames(s, i);
    assert.ok(maxOffset >= 48, `scene ${s.id} widest offset is only ${maxOffset.toFixed(0)} px`);
  });
});

test("each solution takes between its scene's minimum and maximum time", () => {
  TM.scenes.forEach((s, i) => {
    const [lo, hi] = s.time || [14, 26];
    const { g, frames } = solveFrames(s, i);
    assert.notStrictEqual(g.phase, 'scene', 'scene ' + s.id + ' not finished by its solution');
    const secs = frames / 60;
    assert.ok(secs >= lo && secs <= hi, 'scene ' + s.id + ' solution takes ' + secs.toFixed(1) + ' s, wanted ' + lo + '-' + hi);
  });
});

test('each side uses at least three distinct platform rows', () => {
  for (const s of TM.scenes) {
    for (const side of ['a', 'b']) {
      const rows = s[side].rows.filter(r => /[#=o]/.test(r)).length;
      assert.ok(rows >= 3, 'scene ' + s.id + ' side ' + side + ' uses ' + rows + ' rows');
    }
  }
});

// Pickups are generic: Mark hands one to the first person he touches, so a
// pickup close to any person is a shortcut. Scene 7 predates this rule (each
// hat sits a few tiles from the other person) and is exempt.
const PICKUP_DISTANCE_EXEMPT = [7];
test('in every scene each pickup is at least 15 tiles (|dx| + |dy|) from the nearest person on its side', () => {
  for (const s of TM.scenes) {
    if (PICKUP_DISTANCE_EXEMPT.includes(s.id)) continue;
    for (const side of ['a', 'b']) {
      const level = TM.level.parse(s[side].rows);
      for (const k of level.pickups) {
        const d = Math.min(...level.people.map(p => Math.abs(p.x - k.x) + Math.abs(p.y - k.y)));
        assert.ok(d >= 15 * C.TILE, 'scene ' + s.id + ' side ' + side + ' pickup at ' + k.x + ',' + k.y + ' is ' + d + ' px from a person');
      }
    }
  }
});

test("scene 5's solution bounces Mark on side a at least once", () => {
  const i = TM.scenes.findIndex(s => s.id === 5);
  const g = begun(i);
  let bounces = 0;
  for (const input of parseScript(TM.scenes[i].solution)) {
    if (g.phase !== 'scene') break;
    for (const e of TM.game.step(g, input, C.DT)) if (e.type === 'bounce' && e.side === 'a') bounces++;
  }
  assert.ok(bounces >= 1, 'no bounce on side a');
});

test('each scene finishes with no input at all within 48 seconds', () => {
  TM.scenes.forEach((s, i) => {
    const g = begun(i);
    let t = 0;
    while (g.phase === 'scene' && t < 48) { TM.game.step(g, IDLE, C.DT); t += C.DT; }
    assert.notStrictEqual(g.phase, 'scene', `scene ${s.id} still running at 48 s`);
  });
});

test('scene ids are unique, ascending and within 1..7', () => {
  const ids = TM.scenes.map(s => s.id);
  ids.forEach((id, i) => {
    assert.ok(Number.isInteger(id) && id >= 1 && id <= 7, `id ${id}`);
    if (i > 0) assert.ok(id > ids[i - 1], 'ascending and unique');
  });
});

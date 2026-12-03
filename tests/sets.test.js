const test = require('node:test');
const assert = require('node:assert');
const { loadAll, fakeCtx } = require('./helpers');
const TM = loadAll();

const TIMES = [0, 1, 9.7];
const MARKS = [0, 320, 639];
const LOOKS = ['paper', 'corp', 'term'];

// A stand-in ctx that counts fills and fails on non-integer rectangles or text.
function recordingCtx() {
  const ctx = fakeCtx();
  ctx.count = 0;
  ctx.fillRect = (x, y, w, h) => {
    for (const v of [x, y, w, h]) {
      if (!Number.isInteger(v)) throw new Error('non-integer fillRect ' + [x, y, w, h].join(','));
    }
    ctx.count++;
  };
  ctx.fillText = () => { throw new Error('fillText used'); };
  return ctx;
}

function stripFor(scene, side) {
  return TM.strip.create(scene[side], side, []);
}

test('every scene names a set that exists on each side', () => {
  assert.ok(TM.sets, 'TM.sets exists');
  for (const scene of TM.scenes) {
    for (const side of ['a', 'b']) {
      const name = scene[side].set;
      const set = TM.sets[name];
      assert.ok(set, 'scene ' + scene.id + ' side ' + side + ' names a missing set "' + name + '"');
      assert.strictEqual(typeof set.back, 'function', name + '.back');
      assert.strictEqual(typeof set.front, 'function', name + '.front');
      for (const key of ['solid', 'top', 'oneWay', 'ball']) {
        assert.strictEqual(typeof set.tile[key], 'string', name + '.tile.' + key);
      }
    }
  }
});

test('every set draws back and front at several times and Mark positions without throwing', () => {
  const scene = TM.scenes[0];
  for (const name of Object.keys(TM.sets)) {
    const set = TM.sets[name];
    const strip = stripFor(scene, name.charAt(0) === 'b' ? 'b' : 'a');
    for (const look of LOOKS) {
      for (const t of TIMES) {
        for (const markX of MARKS) {
          const ctx = recordingCtx();
          const env = { t, markX, look, bleed: {}, strip };
          set.back(ctx, env);
          assert.ok(ctx.count > 50, name + ' back draws a full backdrop (' + ctx.count + ' fills)');
          set.front(ctx, env);
        }
      }
    }
  }
});

test('the background crowd draws at several times without throwing', () => {
  for (const t of TIMES) {
    const ctx = recordingCtx();
    TM.crowd.draw(ctx, 100, 140, 6, { t, markX: 320, look: 'paper', bleed: {} });
    assert.ok(ctx.count > 0);
  }
});

test('tiles draw every tile kind with integer rectangles', () => {
  const level = TM.level.parse([
    '........................................',
    '........................................',
    '........................................',
    '........................................',
    '........................................',
    '........................................',
    '.......====.............................',
    '........................................',
    '..........................o.............',
    '.M.....................##...............',
    '###############...######################'
  ]);
  const ctx = recordingCtx();
  TM.draw.tiles(ctx, level, TM.sets.a1.tile);
  assert.ok(ctx.count > 40);
});

test('parallax is zero at the centre and bounded', () => {
  for (const f of [0, 0.02, 0.05, 0.1]) {
    assert.strictEqual(Math.abs(TM.draw.parallax(320, f)), 0);
    for (const x of [0, 100, 639, 640]) {
      const p = TM.draw.parallax(x, f);
      assert.ok(Number.isInteger(p), 'integer offset');
      assert.ok(Math.abs(p) <= Math.ceil(320 * f), 'bounded: ' + p + ' at f ' + f);
    }
  }
  assert.ok(TM.draw.parallax(639, 0.1) > 0 && TM.draw.parallax(0, 0.1) < 0, 'moves with Mark');
});

test('sway stays within its amount', () => {
  for (let t = 0; t < 20; t += 0.37) {
    const s = TM.draw.sway(t, 1.3, 3, 0.5);
    assert.ok(Math.abs(s) <= 3, 'sway ' + s);
  }
});

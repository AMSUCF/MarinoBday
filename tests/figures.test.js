const test = require('node:test');
const assert = require('node:assert');
const { loadAll, fakeCtx } = require('./helpers');
const TM = loadAll();

const POSES = ['idle', 'walk', 'jump', 'talk', 'react'];
const TIMES = [0, 0.5, 1.3, 7];

// A stand-in ctx that records every fillRect and fails on anything but integers.
function recordingCtx() {
  const ctx = fakeCtx();
  ctx.rects = [];
  ctx.fillRect = (x, y, w, h) => {
    for (const v of [x, y, w, h]) {
      if (!Number.isInteger(v)) throw new Error('non-integer fillRect ' + [x, y, w, h].join(','));
    }
    ctx.rects.push([x, y, w, h]);
  };
  ctx.fillText = () => { throw new Error('fillText used'); };
  return ctx;
}

test('every cast id has a figure', () => {
  for (const id of Object.keys(TM.cast)) assert.ok(TM.figures.has(id), id);
  assert.strictEqual(TM.figures.has('nobody'), false);
});

test('every figure draws in every pose, facing, hat and done state without throwing', () => {
  for (const id of Object.keys(TM.cast)) {
    for (const pose of POSES) {
      for (const t of TIMES) {
        for (const facing of [1, -1]) {
          for (const hat of [false, true]) {
            for (const done of [false, true]) {
              const ctx = recordingCtx();
              TM.figures.draw(ctx, id, 100.4, 150, { pose, t, facing, hat, done, lookAtX: 40, carrying: done });
              assert.ok(ctx.rects.length > 10, id + ' ' + pose + ' drew too little');
            }
          }
        }
      }
    }
  }
});

test('draw tolerates missing fields and unknown poses', () => {
  for (const id of Object.keys(TM.cast)) {
    const ctx = recordingCtx();
    TM.figures.draw(ctx, id, 50, 100);
    TM.figures.draw(ctx, id, 50, 100, {});
    TM.figures.draw(ctx, id, 50, 100, { pose: 'moonwalk', t: NaN });
    assert.ok(ctx.rects.length > 0, id);
  }
  assert.doesNotThrow(() => TM.figures.draw(recordingCtx(), 'nobody', 0, 0, {}));
});

test('figures stand on their feet: nothing is drawn below y', () => {
  for (const id of Object.keys(TM.cast)) {
    for (const pose of POSES) {
      const ctx = recordingCtx();
      TM.figures.draw(ctx, id, 100, 150, { pose, t: 1.3 });
      for (const [, y, , h] of ctx.rects) assert.ok(y + h <= 150, id + ' ' + pose + ' below feet');
    }
  }
});

test('a carrying figure reports where its hand is', () => {
  const ctx = recordingCtx();
  const hand = TM.figures.draw(ctx, 'mark', 100, 150, { pose: 'walk', t: 0.3, facing: 1, carrying: true });
  assert.ok(hand && Number.isFinite(hand.x) && Number.isFinite(hand.y));
  assert.ok(hand.x > 100, 'hand is in front when facing right');
  const back = TM.figures.draw(ctx, 'mark', 100, 150, { pose: 'idle', facing: -1, carrying: true });
  assert.ok(back.x < 100, 'hand is in front when facing left');
});

test('Astrid is taller than Lyle', () => assert.ok(TM.figures.height('astrid') > TM.figures.height('lyle')));

test('figures are between 14 and 34 pixels tall', () => {
  for (const id of Object.keys(TM.cast)) {
    const h = TM.figures.height(id);
    assert.ok(h >= 14 && h <= 34, id + ' is ' + h);
  }
  assert.ok(TM.figures.height('roomba') < 20 && TM.figures.height('keroppi') < 20);
  for (const id of Object.keys(TM.cast)) {
    if (TM.cast[id].kind === 'person') assert.ok(TM.figures.height(id) >= 26, id);
  }
});

test('a figure is drawn about as tall as its height says', () => {
  for (const id of Object.keys(TM.cast)) {
    const ctx = recordingCtx();
    TM.figures.draw(ctx, id, 100, 150, { pose: 'idle', t: 0 });
    const drawn = 150 - Math.min(...ctx.rects.map(r => r[1]));
    const extra = id === 'mark' ? 6 : 0; // Mark always wears the hat
    assert.ok(Math.abs(drawn - extra - TM.figures.height(id)) <= 2, id + ' drawn ' + drawn + ' tall');
  }
});

test('the view plays react for about a second after a delivery, and only then', () => {
  const poses = [];
  const orig = TM.figures.draw;
  TM.figures.draw = function (ctx, id, x, y, o) {
    if (id !== 'mark') poses.push(id + ':' + o.pose);
    return orig.apply(this, arguments);
  };
  try {
    const g = TM.game.create(TM.scenes);
    TM.game.startAt(g, 1); // starts with a crowd from scene 1, which must not react
    TM.view.draw(fakeCtx(), g, { time: 10 });
    assert.ok(poses.length > 0 && poses.every(p => !p.endsWith(':react')), poses.join(' '));
    const p = g.a.people[0];
    p.done = true; g.a.crowd.push(p.id);
    poses.length = 0;
    TM.view.draw(fakeCtx(), g, { time: 10.2 });
    assert.ok(poses.includes(p.id + ':react'), poses.join(' '));
    poses.length = 0;
    TM.view.draw(fakeCtx(), g, { time: 10.9 });
    assert.ok(poses.includes(p.id + ':react'));
    poses.length = 0;
    TM.view.draw(fakeCtx(), g, { time: 11.4 });
    assert.ok(!poses.includes(p.id + ':react'));
  } finally {
    TM.figures.draw = orig;
  }
});

test('hat and cursor draw at integer coordinates', () => {
  const ctx = recordingCtx();
  TM.figures.hat(ctx, 10.5, 20.2);
  const n = ctx.rects.length;
  assert.ok(n > 3);
  for (const t of TIMES) TM.figures.cursor(ctx, 30.7, 40, t);
  assert.ok(ctx.rects.length > n);
});

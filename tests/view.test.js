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

// Records the calls the view makes to one TM.ui function while drawing.
function spy(name, fn) {
  const calls = [], orig = TM.ui[name];
  TM.ui[name] = function () { calls.push(Array.from(arguments)); return orig.apply(this, arguments); };
  try { fn(); } finally { TM.ui[name] = orig; }
  return calls;
}

test('a speaker shows a bubble instead of a name caption; followers keep a faded one', () => {
  const g = TM.game.create(TM.scenes);
  TM.game.startAt(g, 0);
  const first = TM.scenes[0].a.people[0].id;
  const bubbles = spy('paintBubble', () => {
    const caps = spy('caption', () => TM.view.draw(fakeCtx(), g, { time: 0.5 }));
    assert.ok(!caps.some(c => c[1] === TM.cast[first].name), 'no caption while speaking');
  });
  assert.strictEqual(bubbles.filter(b => !b[2].bot)[0][1].lines.join(' '), TM.scenes[0].a.people[0].greet);
  assert.strictEqual(bubbles.filter(b => b[2].bot)[0][1].lines.join(' '), TM.scenes[0].b.people[0].greet);
  // once the line is gone the caption is back at full strength
  g.says.a = null;
  let caps = spy('caption', () => TM.view.draw(fakeCtx(), g, { time: 0.5 }));
  assert.strictEqual(caps.find(c => c[1] === TM.cast[first].name)[6], 1);
  // after delivery, a faded caption follows Mark
  g.a.people[0].done = true; g.a.crowd.push(first); g.says.a = null;
  caps = spy('caption', () => TM.view.draw(fakeCtx(), g, { time: 0.5 }));
  assert.strictEqual(caps.find(c => c[1] === TM.cast[first].name)[6], 0.5);
});

test('scene endings use the shutter on A and the reload sweep on B; a new scene fades in', () => {
  const g = TM.game.create(TM.scenes);
  TM.game.atOutro(g, 0, 0.5);
  const shut = spy('shutter', () => {
    const sweep = spy('reloadSweep', () => TM.view.draw(fakeCtx(), g, { time: 2 }));
    assert.strictEqual(sweep.length, 1);
    assert.strictEqual(sweep[0][1], 0.5);
  });
  assert.strictEqual(shut.length, 1);
  assert.strictEqual(shut[0][1], 0.5);
  assert.strictEqual(shut[0][2], TM.scenes[0].a.caption);
  TM.game.startAt(g, 1);
  const fades = spy('fade', () => TM.view.draw(fakeCtx(), g, { time: 0 }));
  assert.deepStrictEqual(fades.map(f => f[1]), [1]);
  for (let i = 0; i < 30; i++) TM.game.step(g, IDLE, C.DT);
  assert.strictEqual(spy('fade', () => TM.view.draw(fakeCtx(), g, { time: 0.5 })).length, 0);
});

test('the ticker runs on the divider in B\'s look during the title and scenes, over the fade, and not in the finale', () => {
  const g = TM.game.create(TM.scenes);
  let ticks = spy('ticker', () => TM.view.draw(fakeCtx(), g, { time: 3 }));
  assert.strictEqual(ticks.length, 1, 'title');
  assert.strictEqual(ticks[0][1], TM.text.ticker);
  assert.strictEqual(ticks[0][2], 3);
  assert.strictEqual(ticks[0][3], TM.looks.paper);
  TM.scenes.forEach((scene, i) => {
    TM.game.startAt(g, i);
    // the scene has just started, so it is fading in
    const order = [];
    ticks = spy('ticker', () => {
      const fades = spy('fade', () => {
        const origF = TM.ui.fade, origT = TM.ui.ticker;
        TM.ui.fade = function () { order.push('fade'); return origF.apply(this, arguments); };
        TM.ui.ticker = function () { order.push('ticker'); return origT.apply(this, arguments); };
        try { TM.view.draw(fakeCtx(), g, { time: 7 }); } finally { TM.ui.fade = origF; TM.ui.ticker = origT; }
      });
      assert.strictEqual(fades.length, 1, 'scene ' + scene.id + ' fades in');
    });
    assert.strictEqual(ticks.length, 1, 'scene ' + scene.id);
    assert.strictEqual(ticks[0][3], TM.looks[scene.b.look], 'scene ' + scene.id + ' look');
    assert.deepStrictEqual(order, ['fade', 'ticker'], 'scene ' + scene.id + ': the fade in does not cover it');
  });
  TM.game.atFinale(g, 5);
  assert.strictEqual(spy('ticker', () => TM.view.draw(fakeCtx(), g, { time: 5 })).length, 0, 'finale');
});

test('the title draws its menu with and without env.menu, passing the env and the game on', () => {
  const g = TM.game.create(TM.scenes);
  g.menu.index = 2;
  for (const env of [{ time: 1 }, { time: 1, menu: { sound: false, fullscreen: true } }]) {
    const calls = spy('title', () => TM.view.draw(fakeCtx(), g, env));
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0][1], 1);
    assert.strictEqual(calls[0][2], env);
    assert.strictEqual(calls[0][3], g);
  }
});

test('the gap card shows only on the strip that fell', () => {
  const g = TM.game.create(TM.scenes);
  TM.game.startAt(g, 1);
  g.b.freeze = C.GAP_FREEZE / 2;
  const cards = spy('gapCard', () => TM.view.draw(fakeCtx(), g, { time: 1 }));
  assert.strictEqual(cards.length, 1);
  assert.ok(Math.abs(cards[0][1] - 0.5) < 1e-9);
});

test('the finale draws its photo line-ups for a minute and more', () => {
  const g = TM.game.create(TM.scenes);
  for (const s of [0, 1, 3.5, 5, 60, 120]) {
    TM.game.atFinale(g, s);
    const seen = [];
    const orig = TM.figures.draw;
    TM.figures.draw = function (ctx, id) { seen.push(id); return orig.apply(this, arguments); };
    let fin;
    try { fin = spy('finale', () => TM.view.draw(fakeCtx(), g, { time: s })); } finally { TM.figures.draw = orig; }
    assert.strictEqual(fin.length, 1);
    assert.strictEqual(fin[0][1], s);
    assert.deepStrictEqual(seen.slice().sort(), g.photo.a.concat(g.photo.b).sort());
  }
});

// Where the finale puts everyone: [{ id, x, y }] for A, then for B.
function finalePlaces(seconds) {
  const g = TM.game.create(TM.scenes);
  TM.game.atFinale(g, seconds);
  const seen = [], orig = TM.figures.draw;
  TM.figures.draw = function (ctx, id, x, y) { seen.push({ id, x, y }); return orig.apply(this, arguments); };
  try { TM.view.draw(fakeCtx(), g, { time: seconds }); } finally { TM.figures.draw = orig; }
  return { a: seen.slice(0, g.photo.a.length), b: seen.slice(g.photo.a.length), g };
}

test('A\'s group photo keeps the four of the hat-stall photo together and clear of the signs', () => {
  const { a } = finalePlaces(60);
  assert.deepStrictEqual(a.slice(0, 4).map(p => p.id), ['alex', 'mark', 'john', 'hartmut']);
  const four = a.slice(0, 4).map(p => p.x);
  assert.ok(Math.max(...four) - Math.min(...four) <= 60, 'the four stand together');
  assert.ok(four.every((x, i) => i === 0 || x > four[i - 1]), 'in photo order, left to right');
  assert.ok((Math.min(...four) + Math.max(...four)) / 2 < C.W / 2, 'left of centre');
  // a7 at rest: the ARRÊT sign spans x 103-139, the Rue Saint-Paul sign x 226-292,
  // both at head height; a hatted head is 16 px wide
  for (const p of a) {
    for (const [l, r] of [[103, 139], [226, 292]]) assert.ok(p.x + 8 <= l || p.x - 8 >= r, `${p.id} at ${p.x} covers a sign`);
    assert.ok(p.x - 8 >= TM.ui.FINALE_FRAME.x + 4 && p.x + 8 <= TM.ui.FINALE_FRAME.x + TM.ui.FINALE_FRAME.w - 4, `${p.id} inside the photo`);
    const top = p.y - TM.figures.height(p.id) - 10;
    assert.ok(top >= TM.ui.FINALE_FRAME.y + 4 && p.y <= TM.ui.FINALE_FRAME.y + TM.ui.FINALE_FRAME.h - TM.ui.FINALE_FRAME.bottom, `${p.id} inside the photo`);
  }
});

test('B\'s class photo stands everyone on the stage, Mark front and centre', () => {
  const { b } = finalePlaces(60);
  const mark = b.find(p => p.id === 'mark');
  assert.strictEqual(mark.x, C.W / 2);
  for (const p of b) assert.ok(p.y < 144, `${p.id} is up on the stage`);
  assert.ok(Math.max(...b.map(p => p.y)) === mark.y, 'Mark in the front row');
});

test('no gap card is drawn during the scene-end outro, even for a frozen Mark', () => {
  const g = TM.game.create(TM.scenes);
  TM.game.startAt(g, 1);
  g.a.freeze = C.GAP_FREEZE / 2;
  g.b.freeze = C.GAP_FREEZE / 2;
  TM.game.step(g, Object.assign({}, IDLE, { skip: true }), C.DT);
  assert.strictEqual(g.phase, 'outro');
  g.a.freeze = g.b.freeze = C.GAP_FREEZE / 2;
  const cards = spy('gapCard', () => TM.view.draw(fakeCtx(), g, { time: 1 }));
  assert.strictEqual(cards.length, 0);
});

test('the toast count rises once every 7.3 s, as the glasses go up', () => {
  const K = TM.crowd;
  assert.strictEqual(K.toastsBegun(0), 0);
  assert.strictEqual(K.toastsBegun(5.99), 0);
  assert.strictEqual(K.toastsBegun(6.0), 1);
  assert.strictEqual(K.toastsBegun(7.29), 1);
  assert.strictEqual(K.toastsBegun(6.0 + 7.3), 2);
  assert.strictEqual(K.toastsBegun(6.0 + 7.3 * 5), 6);
  assert.deepStrictEqual(Object.keys(K.tableSets).sort(), ['a1', 'a6', 'b7']);
});

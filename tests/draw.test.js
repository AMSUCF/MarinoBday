const test = require('node:test');
const assert = require('node:assert');
const { loadAll, fakeCtx } = require('./helpers');
const TM = loadAll();
const D = TM.draw;

// A stand-in ctx that rasterises fills: pixel "x,y" -> "style@alpha" (last write wins).
function rasterCtx() {
  const ctx = fakeCtx();
  ctx.fillStyle = '#000';
  ctx.globalAlpha = 1;
  ctx.px = new Map();
  ctx.fills = 0;
  ctx.fillRect = (x, y, w, h) => {
    ctx.fills++;
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) ctx.px.set((x + i) + ',' + (y + j), ctx.fillStyle + '@' + ctx.globalAlpha);
  };
  return ctx;
}

function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

function scene(c) {
  D.rect(c, 0, 0, 3, 1, '#ff0000');
  D.rect(c, 3, 0, 2, 1, '#ff0000');          // touches the first: merged on record
  D.alpha(c, 0.5, () => D.rect(c, 1, 2, 2, 2, '#0000ff'));
  D.poly(c, [10, 10, 20, 10, 15, 18], '#00ff00');
  D.disc(c, 30, 10, 4, '#123456');
  TM.font.text(c, 'Ab', 40, 2, '#abcdef', 1);
}

test('replaying a recorded list gives the same pixels as drawing directly, at an offset', () => {
  const direct = rasterCtx();
  scene(direct);
  const list = D.record(scene);
  const rep = rasterCtx();
  D.replay(rep, list, 5, -2);
  assert.strictEqual(rep.px.size, direct.px.size);
  for (const [k, v] of direct.px) {
    const [x, y] = k.split(',').map(Number);
    assert.strictEqual(rep.px.get((x + 5) + ',' + (y - 2)), v, 'pixel ' + k);
  }
  assert.ok(rep.fills < direct.fills, 'runs of the same colour are merged (' + rep.fills + ' < ' + direct.fills + ')');
  assert.strictEqual(rep.globalAlpha, 1, 'alpha restored after replay');
});

test('a recorded layer that uses anything but fillStyle, globalAlpha and fillRect fails clearly', () => {
  assert.throws(() => D.record(c => { c.beginPath(); }), /beginPath/);
  assert.throws(() => D.record(c => { c.strokeStyle = '#fff'; }), /strokeStyle/);
});

test('tiles follow the legibility rulings: lit 3px tops, 6px one-way slabs, dark pits', () => {
  const level = TM.level.parse([
    '........................................',
    '........................................',
    '........................................',
    '........................................',
    '........................................',
    '........................................',
    '.......====.............................',
    '........................................',
    '........................................',
    '.M.....................##...............',
    '###############...######################'
  ]);
  for (const style of [TM.sets.a1.tile, TM.sets.a7.tile, TM.looks.tile('paper')]) {
    const c = rasterCtx();
    D.tiles(c, level, style);
    const at = (x, y) => (c.px.get(x + ',' + y) || '').split('@')[0];
    // a floor tile open to the sky: rows 0-2 lit, row 3 not; the top is lighter
    for (let y = 160; y < 163; y++) assert.strictEqual(at(4, y), style.top, 'lit top at y ' + y);
    assert.notStrictEqual(at(4, 163), style.top);
    assert.ok(lum(style.top) > lum(style.solid) + 0.15, 'top clearly lighter than solid');
    // a block under a block keeps no lit top
    assert.notStrictEqual(at(23 * 16 + 4, 160), style.top);
    // the one-way slab: at least 6px, lighter top, a shadow underneath
    const sx = 8 * 16 + 8;
    for (let y = 96; y < 102; y++) assert.ok([style.oneWay, style.oneTop].includes(at(sx, y)), 'slab at y ' + y);
    assert.strictEqual(at(sx, 96), style.oneTop);
    assert.strictEqual(at(sx, 101), style.oneWay);
    assert.ok(lum(style.oneTop) > lum(style.oneWay) + 0.15, 'slab top clearly lighter');
    assert.ok((c.px.get(sx + ',103') || '').endsWith('@0.35'), 'drop shadow under the slab');
    // the pit is dark
    assert.strictEqual(at(16 * 16 + 8, 168), style.pit);
    assert.ok(lum(style.pit) < 0.12, 'pit is dark');
  }
});

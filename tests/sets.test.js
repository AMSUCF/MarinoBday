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

// A stand-in ctx that rasterises fills into a map "x,y" -> "style@alpha".
function rasterCtx() {
  const ctx = fakeCtx();
  ctx.fillStyle = '#000';
  ctx.globalAlpha = 1;
  ctx.px = new Map();
  ctx.styles = new Set();
  ctx.fillRect = (x, y, w, h) => {
    ctx.styles.add(ctx.fillStyle);
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) ctx.px.set((x + i) + ',' + (y + j), ctx.fillStyle + '@' + ctx.globalAlpha);
  };
  return ctx;
}
function backAt(name, markX, look, t) {
  const ctx = rasterCtx();
  TM.sets[name].back(ctx, { t: t || 2, markX, look, bleed: {}, strip: null });
  return ctx;
}
function samePixels(a, b) {
  if (a.px.size !== b.px.size) return false;
  for (const [k, v] of a.px) if (b.px.get(k) !== v) return false;
  return true;
}

test('every look defines bg, sheet, ink, bot and link', () => {
  for (const look of LOOKS) {
    for (const key of ['bg', 'sheet', 'ink', 'bot', 'link']) {
      assert.match(TM.looks[look][key], /^#[0-9A-Fa-f]{6}$/, look + '.' + key);
    }
  }
});

test('the paper look uses the Journal colours exactly', () => {
  const p = TM.looks.paper;
  assert.deepStrictEqual([p.bg, p.sheet, p.ink, p.bot, p.link], ['#F5D9E1', '#FCEEF2', '#2A1E24', '#5A3DA6', '#990000']);
});

test('the seven scenes show B in paper, then corp, then term', () => {
  assert.deepStrictEqual(TM.scenes.map(s => s.b.look), ['paper', 'paper', 'paper', 'corp', 'corp', 'term', 'term']);
});

// Every string a B set puts on screen in one frame. The B set files are
// loaded again first, so nothing is left in their recorded-layer caches.
function stringsDrawn(scene, t) {
  const path = require('path');
  for (let n = 1; n <= 7; n++) {
    const file = path.join(__dirname, '..', 'src', 'render', 'sets', 'b' + n + '.js');
    delete require.cache[require.resolve(file)];
    require(file);
  }
  const seen = [], orig = TM.font.text;
  TM.font.text = function (ctx, str) { seen.push(String(str)); return orig.apply(this, arguments); };
  try {
    const set = TM.sets[scene.b.set], env = { t, markX: 320, look: scene.b.look, bleed: {}, strip: stripFor(scene, 'b') };
    set.back(fakeCtx(), env);
    set.front(fakeCtx(), env);
  } finally { TM.font.text = orig; }
  return seen;
}
const COUNTER = /^\d{1,3}(,\d{3})+$/;
function counterValue(strings) {
  const s = strings.find(x => COUNTER.test(x));
  return s ? Number(s.replace(/,/g, '')) : null;
}

test('each look dresses B its own way: FREEMIUM and a citation count in corp, the pipeline in term, once each', () => {
  for (const scene of TM.scenes) {
    const seen = stringsDrawn(scene, 2), look = scene.b.look;
    const count = s => seen.filter(x => x.indexOf(s) >= 0).length;
    const where = 'scene ' + scene.id + ' (' + look + ')';
    assert.strictEqual(count(TM.text.posters.freemium), look === 'corp' ? 1 : 0, where + ' FREEMIUM');
    assert.strictEqual(count(TM.text.posters.pipeline), look === 'term' ? 1 : 0, where + ' pipeline label');
    assert.strictEqual(counterValue(seen) !== null, look === 'corp', where + ' citation counter');
  }
});

test('the citation count climbs slowly as the scene goes on', () => {
  const scene = TM.scenes.find(s => s.b.look === 'corp');
  const early = counterValue(stringsDrawn(scene, 2)), late = counterValue(stringsDrawn(scene, 20));
  assert.ok(late > early, early + ' then ' + late);
  assert.ok(late - early <= 60, 'slowly: ' + (late - early) + ' in 18 s');
});

test('the look reaches the drawing of the B sets', () => {
  for (const name of ['b1', 'b7']) {
    const paper = backAt(name, 320, 'paper'), corp = backAt(name, 320, 'corp');
    assert.ok(paper.styles.has(TM.looks.paper.bg), name + ' paper draws the paper background');
    assert.ok(!corp.styles.has(TM.looks.paper.bg), name + ' corp does not');
    assert.ok(corp.styles.has(TM.looks.corp.bg), name + ' corp draws the corp background');
  }
});

test('the backdrop moves with Mark (parallax) and is steady when he is still', () => {
  for (const name of Object.keys(TM.sets)) {
    const look = name.charAt(0) === 'b' ? 'paper' : undefined;
    assert.ok(samePixels(backAt(name, 320, look), backAt(name, 320, look)), name + ' is deterministic');
    assert.ok(!samePixels(backAt(name, 0, look), backAt(name, 639, look)), name + ' shifts with markX');
  }
});

test('the title draws sets a1 and b1, the finale a7 and b7', () => {
  const calls = [];
  const saved = {};
  for (const name of Object.keys(TM.sets)) {
    saved[name] = TM.sets[name].back;
    TM.sets[name].back = function (ctx, env) { calls.push(name); return saved[name].call(this, ctx, env); };
  }
  try {
    const g = TM.game.create(TM.scenes);
    TM.view.draw(fakeCtx(), g, { time: 1 });
    assert.deepStrictEqual(calls.slice().sort(), ['a1', 'b1']);
    calls.length = 0;
    g.phase = 'finale'; g.phaseT = 5; g.crowdA = ['john']; g.crowdB = ['captcha'];
    TM.view.draw(fakeCtx(), g, { time: 2 });
    assert.deepStrictEqual(calls.slice().sort(), ['a7', 'b7']);
  } finally {
    for (const name of Object.keys(saved)) TM.sets[name].back = saved[name];
  }
});

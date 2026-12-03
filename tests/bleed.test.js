const test = require('node:test');
const assert = require('node:assert');
const { loadAll, fakeCtx } = require('./helpers');
const TM = loadAll();
const C = TM.C;

const KEYS = ['hatOnRoomba', 'pinkBallInB', 'pigSignInA', 'swappedBubble', 'themeSwap', 'namesOnBoard', 'hatsOnAgents'];
const PHASES = ['scene', 'outro'];

function on(b) { return KEYS.filter(k => b[k]); }

test('active always gives the same seven booleans, one cached object per scene and phase', () => {
  for (const phase of ['title', 'scene', 'outro', 'finale']) {
    for (let i = 0; i < 7; i++) {
      const b = TM.bleed.active(i, phase);
      assert.deepStrictEqual(Object.keys(b).sort(), KEYS.slice().sort());
      for (const k of KEYS) assert.strictEqual(typeof b[k], 'boolean', k);
      assert.strictEqual(TM.bleed.active(i, phase), b, 'cached');
      assert.ok(Object.isFrozen(b), 'frozen');
    }
  }
});

test('nothing bleeds in scenes 1 to 4', () => {
  for (let i = 0; i < 4; i++) {
    for (const phase of PHASES) assert.deepStrictEqual(on(TM.bleed.active(i, phase)), [], 'index ' + i + ' ' + phase);
  }
  for (let i = 0; i < 7; i++) assert.deepStrictEqual(on(TM.bleed.active(i, 'title')), [], 'title');
});

test('the crossings arrive by scene index', () => {
  const at = i => on(TM.bleed.active(i, 'scene')).sort();
  assert.deepStrictEqual(at(4), ['pigSignInA', 'pinkBallInB']);
  assert.deepStrictEqual(at(5), ['hatOnRoomba', 'namesOnBoard', 'pigSignInA', 'pinkBallInB', 'swappedBubble']);
  assert.deepStrictEqual(at(6), ['hatOnRoomba', 'namesOnBoard', 'pigSignInA', 'pinkBallInB', 'swappedBubble', 'themeSwap']);
  assert.deepStrictEqual(on(TM.bleed.active(6, 'finale')).sort(), KEYS.slice().sort());
  for (let i = 4; i < 7; i++) assert.deepStrictEqual(on(TM.bleed.active(i, 'outro')).sort(), at(i), 'an outro keeps its scene\'s crossings');
});

test('bleed only ever grows as the scene index rises', () => {
  for (const phase of PHASES) {
    for (let i = 1; i < 7; i++) {
      const before = TM.bleed.active(i - 1, phase), now = TM.bleed.active(i, phase);
      for (const k of KEYS) assert.ok(!before[k] || now[k], k + ' turned off at index ' + i);
    }
  }
  const fin = TM.bleed.active(6, 'finale');
  for (let i = 0; i < 7; i++) {
    const b = TM.bleed.active(i, 'scene');
    for (const k of KEYS) assert.ok(!b[k] || fin[k], k + ' missing from the finale');
  }
});

test('hatsOnAgents is true only in the finale', () => {
  for (let i = 0; i < 7; i++) {
    for (const phase of ['title', 'scene', 'outro']) assert.strictEqual(TM.bleed.active(i, phase).hatsOnAgents, false);
    assert.strictEqual(TM.bleed.active(i, 'finale').hatsOnAgents, true);
  }
});

test('the "all" override turns every crossing on anywhere, without touching the plain answers', () => {
  const plain = TM.bleed.active(1, 'scene');
  for (const phase of ['title', 'scene', 'outro', 'finale']) {
    assert.deepStrictEqual(on(TM.bleed.active(1, phase, 'all')).sort(), KEYS.slice().sort());
  }
  assert.deepStrictEqual(on(TM.bleed.active(1, 'scene')), []);
  assert.strictEqual(TM.bleed.active(1, 'scene'), plain);
  assert.deepStrictEqual(on(TM.bleed.active(1, 'scene', 'nonsense')), []);
});

test('the names and borrowed lines come from TM.text, first names only', () => {
  assert.deepStrictEqual(TM.text.crossings.names, ['Hartmut', 'Alex', 'John']);
  assert.ok(TM.text.crossings.lines.length >= 2);
  // each borrowed line is one an agent says somewhere in B
  const said = [];
  TM.scenes.forEach(s => s.b.people.forEach(p => { said.push(p.greet, p.thanks); }));
  for (const line of TM.text.crossings.lines) assert.ok(said.indexOf(line) >= 0, line);
});

// Records every figure the view draws as { id, side, hat }.
function figures(g, time, bleed) {
  const seen = [], orig = TM.figures.draw;
  TM.figures.draw = function (ctx, id, x, y, o) { seen.push({ id, y, hat: !!(o && o.hat) }); return orig.apply(this, arguments); };
  try { TM.view.draw(fakeCtx(), g, { time, bleed }); } finally { TM.figures.draw = orig; }
  return seen;
}

test('view draws every scene and the finale with bleed active without throwing', () => {
  const g = TM.game.create(TM.scenes);
  for (const bleed of [undefined, 'all']) {
    TM.view.draw(fakeCtx(), g, { time: 1, bleed });
    for (let i = 0; i < TM.scenes.length; i++) {
      TM.game.startAt(g, i);
      for (const t of [0.5, 8.5, 9.9, 30]) {
        g.phaseT = t;
        TM.view.draw(fakeCtx(), g, { time: t + 100, bleed });
      }
      TM.game.atOutro(g, i, 0.5);
      TM.view.draw(fakeCtx(), g, { time: 3, bleed });
    }
    for (const s of [0, 2, 5, 60]) {
      TM.game.atFinale(g, s);
      TM.view.draw(fakeCtx(), g, { time: s, bleed });
    }
  }
});

test('the Roomba in B\'s line wears the hat from scene 6; the agents all do in the finale', () => {
  const g = TM.game.create(TM.scenes);
  const roombaHat = i => {
    TM.game.startAt(g, i);
    const r = figures(g, 3).filter(f => f.id === 'roomba');
    assert.strictEqual(r.length, 1);
    return r[0].hat;
  };
  assert.strictEqual(roombaHat(4), false);
  assert.strictEqual(roombaHat(5), true);
  assert.strictEqual(roombaHat(6), true);
  TM.game.atFinale(g, 5);
  const seen = figures(g, 5), b = seen.slice(g.photo.a.length);
  assert.strictEqual(b.length, g.photo.b.length);
  for (const f of b) assert.ok(f.hat, f.id + ' wears the hat');
});

// The bot bubbles painted on strip A at scene index i, phaseT seconds in.
function botBubblesOnA(i, phaseT, bleed) {
  const g = TM.game.create(TM.scenes);
  TM.game.startAt(g, i);
  g.says = { a: null, b: null };
  g.phaseT = phaseT;
  const calls = [], orig = TM.ui.paintBubble;
  let side = null;
  const origLabel = TM.ui.label;
  // the label is the last thing drawn in each strip, so it tells A from B
  TM.ui.label = function (ctx, text) { side = text === TM.text.labelA ? 'a-done' : 'b-done'; return origLabel.apply(this, arguments); };
  TM.ui.paintBubble = function (ctx, box, o) { calls.push({ box, o, side }); return orig.apply(this, arguments); };
  try { TM.view.draw(fakeCtx(), g, { time: 200 + phaseT, bleed }); } finally { TM.ui.paintBubble = orig; TM.ui.label = origLabel; }
  return calls.filter(c => c.side === null && c.o.bot);
}

test('from scene 6 an agent\'s line shows over a bystander in A for two seconds, about eight seconds in', () => {
  for (const i of [5, 6]) {
    assert.strictEqual(botBubblesOnA(i, 7.9).length, 0, 'not yet at index ' + i);
    const shown = botBubblesOnA(i, 9);
    assert.strictEqual(shown.length, 1, 'shown at index ' + i);
    assert.ok(TM.text.crossings.lines.indexOf(shown[0].box.lines.join(' ')) >= 0, 'a borrowed line');
    assert.strictEqual(shown[0].o.look, TM.looks[TM.scenes[i].b.look], 'in B\'s look');
    assert.strictEqual(botBubblesOnA(i, 10.1).length, 0, 'gone at index ' + i);
  }
  assert.strictEqual(botBubblesOnA(4, 9).length, 0, 'not in scene 5');
  assert.strictEqual(botBubblesOnA(1, 9).length, 0, 'not in scene 2');
  assert.strictEqual(botBubblesOnA(4, 9, 'all').length, 1, 'forced by ?bleed=all');
});

// Every string the view puts on screen in one frame.
function textDrawn(g, time, bleed) {
  const seen = [], orig = TM.font.text;
  TM.font.text = function (ctx, str) { seen.push(String(str)); return orig.apply(this, arguments); };
  try { TM.view.draw(fakeCtx(), g, { time, bleed }); } finally { TM.font.text = orig; }
  return seen.join('\n');
}

test('the names turn up on B\'s boards from scene 6, and not before', () => {
  const g = TM.game.create(TM.scenes);
  const names = TM.text.crossings.names.join(' · ');
  for (let i = 0; i < 7; i++) {
    TM.game.startAt(g, i);
    g.says = { a: null, b: null };
    assert.strictEqual(textDrawn(g, 3).indexOf(names) >= 0, i >= 5, 'names at index ' + i);
  }
});

// The strings a set's moving layers draw in one frame (its static layers
// are recorded before, so only what depends on env shows).
function setText(name, bleed) {
  const scene = TM.scenes.find(s => s.a.set === name || s.b.set === name), side = scene.a.set === name ? 'a' : 'b';
  const set = TM.sets[name], env = { t: 3, markX: 320, look: scene.b.look, bleed, strip: TM.strip.create(scene[side], side, []) };
  set.back(fakeCtx(), env); set.front(fakeCtx(), env);
  const seen = [], orig = TM.font.text;
  TM.font.text = function (ctx, str) { seen.push(String(str)); return orig.apply(this, arguments); };
  try { set.back(fakeCtx(), env); set.front(fakeCtx(), env); } finally { TM.font.text = orig; }
  return seen.join(' ');
}

test('"Adapt | abilities" turns up in A and "MIND THE GAP" in B only with themeSwap', () => {
  const off = TM.bleed.active(5, 'scene'), swap = TM.bleed.active(6, 'scene');
  assert.ok(setText('a7', swap).indexOf(TM.text.posters.theme) >= 0);
  assert.ok(setText('a7', off).indexOf(TM.text.posters.theme) < 0);
  assert.ok(setText('b7', swap).indexOf(TM.text.gapCard[0]) >= 0);
  assert.ok(setText('b7', off).indexOf(TM.text.gapCard[0]) < 0);
});

// Every fill a set makes in one frame, as "style x y w h".
function setFills(name, bleed) {
  const scene = TM.scenes.find(s => s.a.set === name || s.b.set === name), side = scene.a.set === name ? 'a' : 'b';
  const set = TM.sets[name], env = { t: 3, markX: 320, look: scene.b.look, bleed, strip: TM.strip.create(scene[side], side, []) };
  const ctx = fakeCtx(), out = [];
  ctx.fillRect = (x, y, w, h) => out.push([ctx.fillStyle, x, y, w, h].join(' '));
  set.back(ctx, env); set.front(ctx, env);
  return out;
}

test('with nothing active the host sets draw exactly what they draw without a bleed, and more with it', () => {
  const none = TM.bleed.active(0, 'scene'), all = TM.bleed.active(0, 'scene', 'all');
  for (const name of ['a5', 'a6', 'a7', 'b6', 'b7']) {
    assert.deepStrictEqual(setFills(name, none), setFills(name, {}), name);
    assert.ok(setFills(name, all).length > setFills(name, none).length, name + ' hosts a crossing');
  }
});

// The borrowed bubble painted on A, and what else A shows, for scene index
// i at phaseT seconds with the game clock at time and Mark at markX (his
// followers strung out behind him, or bunched at his heels).
function borrowedScene(i, phaseT, time, markX, bunched) {
  const g = TM.game.create(TM.scenes);
  TM.game.startAt(g, i);
  g.says = { a: null, b: null };
  g.phaseT = phaseT;
  const s = g.a, m = s.mark;
  m.x = markX - m.w / 2;
  s.trail = [];
  for (let k = 0; k < 200; k++) s.trail.push({ x: bunched ? markX : Math.max(8, markX - 200 + k), y: m.y + m.h, facing: 1 });
  const boxes = [], painted = [], origF = TM.figures.draw, origC = TM.ui.caption, origP = TM.ui.paintBubble, origL = TM.ui.label;
  let done = false;
  TM.figures.draw = function (ctx, id, x, y, o) {
    if (!done) { const h = TM.figures.height(id) + (o && o.hat ? 7 : 0); boxes.push({ what: id, x: x - 8, y: y - h, w: 16, h }); }
    return origF.apply(this, arguments);
  };
  TM.ui.caption = function (ctx, text, cx, y) { if (!done) boxes.push(Object.assign({ what: text }, TM.ui.captionBox(text, cx, y))); return origC.apply(this, arguments); };
  TM.ui.paintBubble = function (ctx, box, o) { if (!done) (o.bot ? painted : boxes).push(box); return origP.apply(this, arguments); };
  TM.ui.label = function () { done = true; return origL.apply(this, arguments); };
  try { TM.view.draw(fakeCtx(), g, { time }); } finally { TM.figures.draw = origF; TM.ui.caption = origC; TM.ui.paintBubble = origP; TM.ui.label = origL; }
  return { painted, boxes };
}

test('the borrowed line stays with one stroller for its two seconds', () => {
  let checked = 0;
  for (let start = 100; start < 400; start += 7.3) {
    let last = null;
    for (let s = 0; s < 2; s += 0.25) {
      // Mark and his line far off to the right, so nothing gets in the way
      const { painted } = borrowedScene(6, 8 + s, start + s, 630, true);
      assert.strictEqual(painted.length, 1, 'shown at ' + start + ' + ' + s);
      const tx = painted[0].tx;
      // the tail follows one walking figure: a few px each quarter second
      if (last !== null) assert.ok(Math.abs(tx - last) <= 3, 'at ' + start + ' + ' + s + ': tail jumps from ' + last + ' to ' + tx);
      last = tx;
      checked++;
    }
  }
  assert.ok(checked > 100);
});

test('the borrowed bubble keeps clear of Mark, the people, the followers and the captions', () => {
  let shown = 0;
  for (const i of [5, 6]) {
    for (let markX = 20; markX < 640; markX += 30) {
      for (const time of [150, 211.7]) {
        const { painted, boxes } = borrowedScene(i, 9, time, markX);
        for (const b of painted) {
          shown++;
          for (const o of boxes) assert.ok(!TM.ui.overlaps(b, o), 'index ' + i + ' Mark at ' + markX + ': covers ' + o.what);
        }
      }
    }
  }
  assert.ok(shown > 20, 'it still shows most of the time (' + shown + ')');
});

test('the Notre-Dame banner sits wholly inside the finale photo and the scene', () => {
  const fills = [], ctx = fakeCtx(), near = 'abilities';
  const origT = TM.font.text;
  TM.font.text = function (c, str, x, y) { if (String(str) === near) fills.push({ x, y, w: TM.font.width(str, 1) }); return origT.apply(this, arguments); };
  try {
    for (const markX of [0, 320, 639]) {
      fills.length = 0;
      TM.sets.a7.back(ctx, { t: 3, markX, look: undefined, bleed: TM.bleed.active(6, 'scene'), strip: null });
      assert.strictEqual(fills.length, 1);
      const f = fills[0];
      assert.ok(f.x - 4 >= 0 && f.x + f.w + 4 <= C.W, 'in the strip with Mark at ' + markX);
      if (markX === 320) {
        const F = TM.ui.FINALE_FRAME;
        assert.ok(f.x - 4 >= F.x + F.side && f.x + f.w + 4 <= F.x + F.w - F.side, 'inside the photo frame');
      }
    }
  } finally { TM.font.text = origT; }
});

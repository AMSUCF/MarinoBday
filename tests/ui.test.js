const test = require('node:test');
const assert = require('node:assert');
const { loadAll, fakeCtx } = require('./helpers');
const TM = loadAll();
const C = TM.C;

// A ctx that records every fillRect, for bounds and pixel counts.
function recCtx() {
  const rects = [];
  const ctx = fakeCtx();
  ctx.globalAlpha = 1;
  ctx.fillRect = (x, y, w, h) => { rects.push({ x, y, w, h, c: ctx.fillStyle, a: ctx.globalAlpha }); };
  ctx.fillText = () => { throw new Error('fillText used'); };
  return { ctx, rects };
}

test('a bubble near the right edge is clamped inside the strip', () => {
  const b = TM.ui.bubbleBox('A line long enough to need some room', 630, 100, { maxW: 150 });
  assert.ok(b.x + b.w <= 636, `right edge ${b.x + b.w}`);
  assert.ok(b.x >= 4);
  const l = TM.ui.bubbleBox('A line long enough to need some room', 2, 100, { maxW: 150 });
  assert.ok(l.x >= 4, `left edge ${l.x}`);
});

test('a bubble near the top is clamped inside the strip', () => {
  const b = TM.ui.bubbleBox('Hello there, a line that wraps over two lines at least', 300, 3, { maxW: 150 });
  assert.ok(b.y >= 4, `top ${b.y}`);
  assert.ok(b.y + b.h <= C.STRIP_H - 4);
  const low = TM.ui.bubbleBox('Hi', 300, 400, { maxW: 150 });
  assert.ok(low.y + low.h <= C.STRIP_H - 4, 'never crosses the divider');
});

test('long text wraps to maxW', () => {
  const text = 'Three and a half kilobytes. The printer weighs more.';
  const b = TM.ui.bubbleBox(text, 320, 120, { maxW: 150 });
  assert.ok(b.lines.length >= 2);
  assert.ok(b.w <= 150, `width ${b.w}`);
  for (const line of b.lines) assert.ok(TM.font.width(line, 1) <= b.w - 8);
  assert.strictEqual(b.lines.join(' '), text);
  const one = TM.ui.bubbleBox('Hi', 320, 120, { maxW: 150 });
  assert.deepStrictEqual(one.lines, ['Hi']);
});

test('a bubble sits above its speaker, and shifts sideways off Mark', () => {
  const b = TM.ui.bubbleBox('Nice hat. Very you.', 320, 120, { maxW: 150 });
  assert.ok(b.y + b.h <= 120, 'above the head');
  assert.ok(b.x < 320 && b.x + b.w > 320, 'centred over the speaker');
  assert.ok(b.tx >= b.x && b.tx < b.x + b.w);
  const avoid = { x: 300, y: b.y - 4, w: 40, h: 60 };
  const s = TM.ui.bubbleBox('Nice hat. Very you.', 320, 120, { maxW: 150, avoid });
  const hit = s.x < avoid.x + avoid.w && s.x + s.w > avoid.x && s.y < avoid.y + avoid.h && s.y + s.h > avoid.y;
  assert.ok(!hit, 'does not cover Mark');
  assert.strictEqual(s.y, b.y, 'moved sideways, not up or down');
});

const bubble = (ctx, text, x, y, o) => TM.ui.paintBubble(ctx, TM.ui.bubbleBox(text, x, y, o), o);

test('a bubble draws only inside its strip, letters ticking out at 30 per second', () => {
  const count = (t, bot) => {
    const { ctx, rects } = recCtx();
    bubble(ctx, 'Prove you are not a human.', 630, 2, { t, bot, maxW: 150 });
    for (const r of rects) {
      assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= C.W && r.y + r.h <= C.STRIP_H, JSON.stringify(r));
    }
    return rects.length;
  };
  for (const bot of [false, true]) {
    const early = count(0.1, bot), later = count(0.5, bot), all = count(10, bot);
    assert.ok(early < later && later < all, `${bot}: ${early} ${later} ${all}`);
  }
});

test('a bubble wobbles by at most 1 px, and the bot bubble not at all', () => {
  const tops = new Set(), botTops = new Set();
  for (let t = 0; t < 3; t += 0.05) {
    tops.add(TM.ui.bubbleBox('Hello', 320, 120, { maxW: 150, t }).y);
    botTops.add(TM.ui.bubbleBox('Hello', 320, 120, { maxW: 150, t, bot: true }).y);
  }
  assert.ok(tops.size <= 2 && Math.max(...tops) - Math.min(...tops) <= 1, [...tops].join());
  assert.strictEqual(botTops.size, 1);
});

test('every ui function draws at p = 0, 0.5 and 1 without throwing', () => {
  const { ctx } = recCtx();
  for (const p of [0, 0.5, 1]) {
    TM.ui.label(ctx, 'MEMORY A', 6, 6, '#fff');
    TM.ui.caption(ctx, 'John', 320, 40, '#fff', '#000', 0.5);
    bubble(ctx, 'Hello', 320, 80, { t: p * 2, bot: false, maxW: 150 });
    bubble(ctx, 'Hello', 320, 80, { t: p * 2, bot: true, maxW: 150 });
    TM.ui.gapCard(ctx, p);
    TM.ui.shutter(ctx, p, 'IMG_20180816_150220.jpg');
    TM.ui.shutter(ctx, p);
    TM.ui.reloadSweep(ctx, p);
    TM.ui.reloadSweep(ctx, p, TM.looks.corp);
    TM.ui.fade(ctx, p);
    TM.ui.title(ctx, p * 10);
    TM.ui.finale(ctx, p * 10);
  }
});

test('the scene-end overlays stay in their strip and end dark', () => {
  for (const fn of [(ctx, p) => TM.ui.shutter(ctx, p, 'IMG.jpg'), (ctx, p) => TM.ui.reloadSweep(ctx, p)]) {
    for (const p of [0.3, 0.6, 0.8]) {
      const mid = recCtx();
      fn(mid.ctx, p);
      for (const r of mid.rects) assert.ok(r.y >= 0 && r.y + r.h <= C.STRIP_H, JSON.stringify(r));
    }
    const end = recCtx();
    fn(end.ctx, 1);
    const last = end.rects[end.rects.length - 1];
    assert.deepStrictEqual([last.x, last.y, last.w, last.h], [0, 0, C.W, C.STRIP_H]);
    assert.strictEqual(last.a, 1, 'fully dark at the end');
  }
  // the shutter starts with a white flash over the whole strip
  const s = recCtx();
  TM.ui.shutter(s.ctx, 0.01, 'IMG.jpg');
  assert.ok(s.rects.some(r => r.w === C.W && r.h === C.STRIP_H && /^#f/i.test(r.c) && r.a > 0.5));
});

test('every scene has a phone-style filename caption on side A', () => {
  for (const s of TM.scenes) {
    assert.strictEqual(typeof s.a.caption, 'string', `scene ${s.id} has no a.caption`);
    assert.match(s.a.caption, /^(MV)?IMG_2018\d{4}_\d{6}(_\d+)?\.jpg$/, `scene ${s.id}`);
  }
  assert.match(TM.text.finaleCaption, /^IMG_2018\d{4}_\d{6}\.jpg$/);
});

test('the reload bar runs from the left edge to its moving end, its button inside it', () => {
  const K = TM.looks.paper, S = TM.ui.SWEEP, barY = C.STRIP_H - S.barH;
  for (const p of [0.1, 0.2, 0.3]) {
    const { ctx, rects } = recCtx();
    TM.ui.reloadSweep(ctx, p);
    const end = Math.min(C.W, (C.W + S.band) * Math.min(1, p * C.OUTRO / S.seconds));
    const bar = rects.find(r => r.y === barY && r.h === S.barH && r.c === K.ink);
    assert.ok(bar, `bar drawn at p ${p}`);
    assert.strictEqual(bar.x, 0);
    assert.ok(Math.abs(bar.x + bar.w - end) <= 1, `bar ends at ${bar.x + bar.w}, expected ${end}`);
    const marks = rects.filter(r => r.y >= barY && r.c === K.sheet);
    assert.ok(marks.length > 20, 'icon and word drawn');
    for (const m of marks) assert.ok(m.x >= 0 && m.x + m.w <= bar.x + bar.w, `button pixel ${JSON.stringify(m)} off the bar`);
  }
});

test('the ticker has at least 20 lines, in capitals the pixel font can set inside 7 rows, with no em or en dash', () => {
  const lines = TM.text.ticker;
  assert.ok(lines.length >= 20, lines.length + ' lines');
  for (const line of lines) {
    assert.ok(line.indexOf('—') < 0, 'em dash in "' + line + '"');
    assert.ok(line.indexOf('–') < 0, 'en dash in "' + line + '"');
    for (const ch of Array.from(line.toUpperCase())) {
      assert.ok(TM.font.has(ch), '"' + ch + '" from "' + line + '" is not in the font');
      assert.ok(TM.font.glyphs[ch].length <= 7, '"' + ch + '" from "' + line + '" hangs below the baseline');
    }
  }
});

test('no ticker line names either memory', () => {
  for (const line of TM.text.ticker) {
    assert.ok(!/memory\s*[ab]\b/i.test(line), 'names a memory: "' + line + '"');
  }
});

test('where the ticker loops, the next copy follows at the usual gap, without overlap', () => {
  const S = TM.ui.TICKER, K = TM.looks.paper;
  let total = 0;
  for (const line of TM.text.ticker) total += TM.font.width(line.toUpperCase(), 1) + S.gap;
  // just short of one full loop, so the second copy is on screen; a second
  // earlier the end of the list shows too
  for (const back of [0.5, 1.5]) {
    const t = total / S.speed - back, seam = total - Math.floor((t * S.speed) % total);
    assert.ok(seam > 0 && seam < 60, 'seam on screen at x ' + seam);
    const { ctx, rects } = recCtx(), hits = new Map(), cols = new Set();
    TM.ui.ticker(ctx, TM.text.ticker, t, K);
    for (const r of rects) {
      if (r.c !== K.sheet) continue;
      for (let x = r.x; x < r.x + r.w; x++) {
        for (let y = r.y; y < r.y + r.h; y++) {
          const k = x + ',' + y;
          hits.set(k, (hits.get(k) || 0) + 1);
        }
        if (x >= 0 && x < C.W) cols.add(x);
      }
    }
    for (const [k, n] of hits) assert.strictEqual(n, 1, 'glyph pixel ' + k + ' drawn ' + n + ' times');
    assert.ok(cols.has(seam), 'the second copy starts at x ' + seam);
    // the separator diamond sits in the middle of the gap before the seam
    assert.ok(rects.some(r => r.c === K.bot && r.x > seam - S.gap && r.x < seam), 'a separator at the seam');
    // no blank stretch wider than a separator gap plus a glyph's blank side columns
    const lit = [...cols].sort((p, q) => p - q);
    for (let i = 1; i < lit.length; i++) {
      assert.ok(lit[i] - lit[i - 1] - 1 <= S.gap + 6, 'blank from x ' + (lit[i - 1] + 1) + ' to ' + (lit[i] - 1));
    }
    if (seam > S.gap + 6) {
      // the end of the list shows, a normal separator gap before the seam
      const before = lit.filter(x => x < seam).pop();
      assert.ok(before !== undefined, 'the end of the list shows before the seam');
      assert.ok(seam - before - 1 >= S.gap - 6 && seam - before - 1 <= S.gap + 6, 'seam gap ' + (seam - before - 1));
    }
  }
});

test('the ticker fills the divider band in the look\'s colours and draws nothing outside it', () => {
  for (const name of TM.looks.names) {
    const K = TM.looks[name];
    for (const t of [0, 1.5, 37, 400]) {
      const { ctx, rects } = recCtx();
      TM.ui.ticker(ctx, TM.text.ticker, t, K);
      assert.ok(rects.some(r => r.x <= 0 && r.x + r.w >= C.W && r.y === C.STRIP_H && r.h === C.DIV && r.c === K.ink), name + ': the bar');
      assert.ok(rects.filter(r => r.c === K.sheet).length > 50, name + ': the text');
      assert.ok(rects.some(r => r.c === K.bot), name + ': a separator');
      for (const r of rects) {
        assert.ok(r.y >= C.STRIP_H && r.y + r.h <= C.STRIP_H + C.DIV, name + ' outside the band: ' + JSON.stringify(r));
        assert.ok([K.ink, K.sheet, K.bot].indexOf(r.c) >= 0, name + ' colour ' + r.c);
      }
    }
  }
});

test('the ticker scrolls right to left at 30 px a second', () => {
  const lit = t => {
    const { ctx, rects } = recCtx(), on = new Set();
    TM.ui.ticker(ctx, TM.text.ticker, t, TM.looks.paper);
    for (const r of rects) {
      if (r.c !== TM.looks.paper.sheet) continue;
      for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++) if (x >= 0 && x < C.W) on.add(x + ',' + y);
    }
    return on;
  };
  for (const t0 of [0, 12, 250]) {
    const a = lit(t0), b = lit(t0 + 1);
    let n = 0;
    for (const k of b) {
      const [x, y] = k.split(',').map(Number);
      if (x + 30 >= C.W) continue;
      assert.ok(a.has((x + 30) + ',' + y), 'at ' + t0 + ' s, ' + k + ' was at x + 30 a second earlier');
      n++;
    }
    assert.ok(n > 100, 'enough text compared: ' + n);
  }
});

test('the reload icon is a 9 px ring with a gap and an arrowhead, in one colour', () => {
  const { ctx, rects } = recCtx();
  TM.ui.reloadIcon(ctx, 100, 50, '#123456');
  assert.ok(rects.length > 0);
  const lit = new Set();
  for (const r of rects) {
    assert.strictEqual(r.c, '#123456');
    for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++) lit.add((x - 100) + ',' + (y - 50));
  }
  for (const k of lit) {
    const [x, y] = k.split(',').map(Number);
    assert.ok(x >= 0 && x < 9 && y >= 0 && y < 9, `pixel ${k} outside 9x9`);
  }
  // closed at the bottom and left, open on the right just under the arrowhead
  assert.ok(lit.has('4,8') && lit.has('0,5'));
  assert.ok(!lit.has('8,3') && !lit.has('7,3'));
  assert.ok(lit.size >= 24 && lit.size <= 40, `${lit.size} pixels`);
});

// ---- the title menu ---------------------------------------------------------

const BAND = { y0: C.STRIP_H, y1: C.STRIP_H + C.DIV };   // the ticker's divider band
const inScreen = b => b.x >= 0 && b.y >= 0 && b.x + b.w <= C.W && b.y + b.h <= C.H;
const onBand = b => b.y < BAND.y1 && b.y + b.h > BAND.y0;
const hit = (p, q) => p.x < q.x + q.w && p.x + p.w > q.x && p.y < q.y + q.h && p.y + p.h > q.y;

test('menuLayout lists Start, Sound and Full screen in order, the chosen one selected, apart and on screen', () => {
  for (const index of [0, 1, 2]) {
    const L = TM.ui.menuLayout({ menu: { sound: true, fullscreen: false } }, { menu: { index } });
    assert.strictEqual(L.items.length, 3);
    assert.deepStrictEqual(L.items.map(it => it.label), [TM.text.menu.start, TM.text.menu.soundOn, TM.text.menu.fullOff]);
    assert.deepStrictEqual(L.items.map(it => it.selected), [0, 1, 2].map(i => i === index));
    for (let i = 0; i < 3; i++) {
      const it = L.items[i];
      assert.ok(inScreen(it), JSON.stringify(it));
      assert.ok(it.w >= TM.font.width(it.label, 2) && it.h >= 14, 'items are set at scale 2');
      if (i > 0) assert.ok(it.y > L.items[i - 1].y, 'top to bottom');
      for (let j = 0; j < i; j++) assert.ok(!hit(it, L.items[j]), 'items ' + j + ' and ' + i + ' overlap');
    }
    // the hat sits just left of the selected item, on its line
    const sel = L.items[index];
    assert.ok(L.hat.x < sel.x && L.hat.x > sel.x - 40, 'hat beside the item');
    assert.ok(L.hat.y >= sel.y && L.hat.y <= sel.y + sel.h + 2, 'hat on the item\'s line');
  }
});

test('the Sound and Full screen labels follow env.menu, and default to sound on, full screen off', () => {
  const M = TM.text.menu, labels = menu => TM.ui.menuLayout({ menu }, { menu: { index: 0 } }).items.map(it => it.label);
  assert.deepStrictEqual(labels({ sound: true, fullscreen: true }), [M.start, 'Sound: on', 'Full screen: on']);
  assert.deepStrictEqual(labels({ sound: false, fullscreen: false }), [M.start, 'Sound: off', 'Full screen: off']);
  assert.deepStrictEqual(TM.ui.menuLayout({}, null).items.map(it => it.label), [M.start, 'Sound: on', 'Full screen: off']);
  assert.deepStrictEqual(TM.ui.menuLayout(undefined, undefined).items.map(it => it.selected), [true, false, false]);
});

test('everything on the title screen stays on screen and off the ticker band', () => {
  const L = TM.ui.menuLayout({ menu: { sound: false, fullscreen: true } }, { menu: { index: 2 } });
  const all = [L.title, L.hatBox].concat(L.items, L.panels, L.pieces);
  assert.ok(L.pieces.length > 20, 'keys and lines laid out');
  for (const b of all) {
    assert.ok(inScreen(b), 'off screen: ' + JSON.stringify(b));
    assert.ok(!onBand(b), 'on the ticker band: ' + JSON.stringify(b));
  }
  // the menu is in strip A, the controls and the three lines in strip B
  for (const it of L.items) assert.ok(it.y + it.h <= BAND.y0);
  for (const p of L.pieces.filter(p => p.group === 'controls' || p.group === 'how')) assert.ok(p.y >= BAND.y1, JSON.stringify(p));
  // no two pieces overlap
  for (let i = 0; i < L.pieces.length; i++) {
    for (let j = 0; j < i; j++) assert.ok(!hit(L.pieces[i], L.pieces[j]), JSON.stringify([L.pieces[j], L.pieces[i]]));
  }
});

test('the control overview shows the four lines of keys as drawn key caps, each with its meaning', () => {
  const L = TM.ui.menuLayout({}, null), M = TM.text.menu;
  const rows = [0, 1, 2, 3].map(r => L.pieces.filter(p => p.group === 'controls' && p.row === r));
  const keys = r => rows[r].filter(p => p.kind === 'key').map(p => p.icon || p.label);
  const words = r => rows[r].filter(p => p.kind === 'text').map(p => p.text);
  assert.deepStrictEqual(keys(0), ['left', 'right', M.keys.a, M.keys.d]);
  assert.deepStrictEqual(keys(1), [M.keys.space, 'up', M.keys.w]);
  assert.deepStrictEqual(keys(2), [M.keys.f, M.keys.m]);
  assert.deepStrictEqual(keys(3), [M.keys.shift, M.keys.n, M.keys.shift, M.keys.r]);
  assert.ok(words(0).includes(M.does.move));
  assert.ok(words(1).includes(M.does.jump));
  assert.ok(words(2).includes(M.does.fullscreen) && words(2).includes(M.does.mute));
  assert.ok(words(3).includes(M.does.skip) && words(3).includes(M.does.restart));
  assert.strictEqual(words(3).filter(w => w === M.plus).length, 2, 'Shift + N and Shift + R');
  // the meaning sits beside its keys on the same line
  for (const r of rows) {
    const ys = new Set(r.filter(p => p.kind === 'key').map(p => p.y));
    assert.strictEqual(ys.size, 1, 'one line of keys');
  }
  const how = L.pieces.filter(p => p.group === 'how').map(p => p.text);
  assert.deepStrictEqual(how, M.how);
  const hint = L.pieces.filter(p => p.group === 'hint');
  assert.ok(hint.some(p => p.kind === 'key' && p.label === M.keys.space), 'the menu says what Space does');
});

test('key caps: Space is wide, Shift medium, a letter small; each has a light face, a darker lower edge and a highlight', () => {
  const M = TM.text.menu, w = l => TM.ui.keycapWidth(l);
  assert.ok(w(M.keys.space) > w(M.keys.shift) && w(M.keys.shift) > w(M.keys.n), [w(M.keys.space), w(M.keys.shift), w(M.keys.n)].join());
  for (const label of [M.keys.n, M.keys.space, { icon: 'left' }, { icon: 'up' }]) {
    const { ctx, rects } = recCtx();
    const width = TM.ui.keycap(ctx, 100, 200, label);
    assert.strictEqual(width, TM.ui.keycapWidth(label));
    const K = TM.ui.KEYCAP;
    for (const r of rects) {
      assert.ok(r.x >= 100 && r.x + r.w <= 100 + width && r.y >= 200 && r.y + r.h <= 200 + K.h, JSON.stringify(r));
    }
    assert.ok(rects.some(r => r.c === K.face), 'face');
    assert.ok(rects.some(r => r.c === K.edge && r.y >= 200 + K.h - K.edgeH), 'lower edge');
    assert.ok(rects.some(r => r.c === K.hi && r.h === 1), '1 px highlight');
    assert.ok(rects.filter(r => r.c === K.ink).length >= 4, 'a legend or an icon');
  }
});

test('the arrow icons point their way', () => {
  const ink = icon => {
    const { ctx, rects } = recCtx(), K = TM.ui.KEYCAP;
    TM.ui.keycap(ctx, 0, 0, { icon });
    const px = [];
    for (const r of rects.filter(r => r.c === K.ink)) for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++) px.push([x, y]);
    return px;
  };
  // the tip (the single lit pixel at the far end) is on the arrow's side
  const ext = (px, f) => px.map(f);
  const L = ink('left'), R = ink('right'), U = ink('up'), D = ink('down');
  const minX = px => Math.min(...ext(px, p => p[0])), maxX = px => Math.max(...ext(px, p => p[0]));
  const minY = px => Math.min(...ext(px, p => p[1])), maxY = px => Math.max(...ext(px, p => p[1]));
  const count = (px, f, v) => px.filter(p => f(p) === v).length;
  assert.strictEqual(count(L, p => p[0], minX(L)), 1, 'left tip');
  assert.ok(count(L, p => p[0], maxX(L)) > 1 && count(R, p => p[0], minX(R)) > 1, 'the tail end is broad');
  assert.ok(count(U, p => p[1], maxY(U)) > 1 && count(D, p => p[1], minY(D)) > 1, 'the tail end is broad');
  assert.strictEqual(count(R, p => p[0], maxX(R)), 1, 'right tip');
  assert.strictEqual(count(U, p => p[1], minY(U)), 1, 'up tip');
  assert.strictEqual(count(D, p => p[1], maxY(D)), 1, 'down tip');
});

test('every menu string is in the font, with no em dash, neither banned word and neither memory named', () => {
  const banned = new RegExp('\\b(' + ['fa' + 'ke', 're' + 'al'].join('|') + ')\\b', 'i');
  const strings = [];
  const walk = v => { if (typeof v === 'string') strings.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(TM.text.menu);
  assert.ok(strings.length >= 20, strings.length + ' strings');
  for (const s of strings) {
    for (const ch of Array.from(s)) assert.ok(TM.font.has(ch), '"' + ch + '" from "' + s + '" is not in the font');
    assert.ok(s.indexOf('—') < 0, 'em dash in "' + s + '"');
    assert.ok(!banned.test(s), 'banned word in "' + s + '"');
    assert.ok(!/memory\s*[ab]\b/i.test(s), 'names a memory: "' + s + '"');
  }
  const M = TM.text.menu;
  assert.deepStrictEqual([M.start, M.soundOn, M.soundOff, M.fullOn, M.fullOff],
    ['Start', 'Sound: on', 'Sound: off', 'Full screen: on', 'Full screen: off']);
  assert.deepStrictEqual(M.how, [
    'One keyboard moves Mark in both memories at once.',
    'In each scene, pick something up and bring it to whoever is waiting.',
    'You cannot lose. Fall in a gap and you pop back. Help arrives if a scene runs long.'
  ]);
});

test('the title draws the same pixels count at every moment: nothing flashes, the hat bobs 1 px', () => {
  const env = { time: 0, menu: { sound: true, fullscreen: false } }, game = { menu: { index: 1 } };
  const counts = new Set();
  for (let t = 0; t < 3; t += 0.1) {
    const { ctx, rects } = recCtx();
    TM.ui.title(ctx, t, env, game);
    counts.add(rects.length);
  }
  assert.strictEqual(counts.size, 1, [...counts].join());
  const bobs = new Set();
  for (let t = 0; t < 3; t += 0.05) bobs.add(TM.ui.menuBob(t));
  assert.deepStrictEqual([...bobs].sort(), [0, 1]);
  // the title draws with or without its env and game
  const { ctx } = recCtx();
  TM.ui.title(ctx, 1);
  TM.ui.title(ctx, 1, {}, {});
  TM.ui.title(ctx, 1, { menu: { sound: false, fullscreen: true } }, { menu: { index: 2 } });
});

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

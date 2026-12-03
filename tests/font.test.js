const test = require('node:test');
const assert = require('node:assert');
const { loadAll, fakeCtx, allStrings } = require('./helpers');
const TM = loadAll();

test('every printable ASCII character has a glyph', () => {
  for (let c = 32; c <= 126; c++) assert.ok(TM.font.has(String.fromCharCode(c)), 'missing ' + String.fromCharCode(c));
});

test('accents and symbols used by the two conferences have glyphs', () => {
  const samples = ['ATTENTION À LA MARCHE', 'ARRÊT', 'Où est la marche', '⟳ Reload', 'Adapt | abilities', '·', '…',
    'ÀÂÇÉÈÊÎÔÛàâçéèêîôùû’“”–'];
  for (const s of samples) for (const ch of s) assert.ok(TM.font.has(ch), 'missing ' + ch + ' in ' + s);
});

test('there is no em dash glyph', () => assert.equal(TM.font.has('—'), false));

test('every on-screen string is made of characters the font has', () => {
  const all = allStrings(TM);
  assert.ok(all.length > 20);
  for (const s of all) for (const ch of s) assert.ok(TM.font.has(ch), `no glyph for "${ch}" in "${s}"`);
});

test('no on-screen string contains an em dash', () => {
  for (const s of allStrings(TM)) assert.ok(!s.includes('—'), s);
});

test('every glyph is 7 rows of 5 pixels', () => {
  for (const [ch, g] of Object.entries(TM.font.glyphs)) {
    assert.equal(g.length, 7, ch);
    for (const row of g) assert.match(row, /^[#.]{5}$/, ch);
  }
});

test('no two glyphs are identical', () => {
  const seen = new Map();
  for (const [ch, g] of Object.entries(TM.font.glyphs)) {
    const k = g.join('/');
    assert.ok(!seen.has(k), `"${ch}" duplicates "${seen.get(k)}"`);
    seen.set(k, ch);
  }
});

test('width counts 6 pixels per character minus the last gap', () => {
  assert.equal(TM.font.width('ABC'), 17);
  assert.equal(TM.font.width('ABC', 2), 34);
  assert.equal(TM.font.width(''), 0);
});

test('wrap never returns a line wider than maxWidth', () => {
  const s = 'Conferring Nothing Since Forever and also Education with a point, billable';
  for (const w of [60, 100, 150]) {
    const lines = TM.font.wrap(s, w);
    assert.ok(lines.length > 1);
    for (const l of lines) assert.ok(TM.font.width(l) <= w, `"${l}" is ${TM.font.width(l)} > ${w}`);
    assert.equal(lines.join(' '), s);
  }
  for (const l of TM.font.wrap('Supercalifragilisticexpialidocious', 40, 1)) assert.ok(TM.font.width(l) <= 40);
  for (const l of TM.font.wrap('two words here', 70, 2)) assert.ok(TM.font.width(l, 2) <= 70);
});

test('text draws without throwing on a stub context', () => {
  TM.font.text(fakeCtx(), 'Hello, ÀÉ ⟳ ☃', 3, 4, '#fff', 2);
});

test('text fills lit pixels at integer coordinates scaled by the scale', () => {
  const rects = [];
  const ctx = { fillStyle: null, fillRect: (...a) => rects.push(a) };
  TM.font.text(ctx, 'I', 10, 20, '#abc', 3);
  assert.equal(ctx.fillStyle, '#abc');
  assert.ok(rects.length > 0);
  for (const r of rects) {
    assert.ok(r.every(Number.isInteger));
    assert.equal(r[2], 3);
    assert.equal(r[3], 3);
    assert.ok(r[0] >= 10 && r[0] < 10 + 15 && r[1] >= 20 && r[1] < 20 + 21);
  }
});

test('an unknown character draws as a hollow box', () => {
  const rects = [];
  const ctx = { fillStyle: null, fillRect: (...a) => rects.push(a) };
  TM.font.text(ctx, '☃', 0, 0, '#fff', 1);
  assert.ok(rects.length >= 16);
});

test('shared text has the required strings', () => {
  const t = TM.text;
  assert.equal(t.title, 'TWO MEMORIES OF MARK MARINO');
  assert.equal(t.labelA, 'MEMORY A');
  assert.equal(t.labelB, 'MEMORY B');
  assert.deepEqual(t.gapCard, ['MIND THE GAP', 'ATTENTION À LA MARCHE']);
  assert.equal(t.birthday, 'HAPPY BIRTHDAY, MARK');
  assert.equal(t.replay, 'Is a "Long Playthrough" Still a Replay?');
  assert.equal(t.pressSpace, 'press space');
  assert.ok(t.ticker.length >= 16);
  for (const k of ['congress', 'congressSub', 'deseve', 'heartbeats', 'youreOn', 'nanowatt', 'andromeda', 'quilt',
    'karaokeSong', 'wobbles', 'theme', 'rooms', 'taxi', 'tuktuk', 'coaches', 'lateBreaking', 'closing']) {
    assert.ok(t.posters[k] !== undefined, 'poster ' + k);
  }
});

test('allStrings skips layout keys and tolerates missing cast and scenes', () => {
  const sample = { text: { a: 'x', rows: ['SKIP'], list: [{ id: 'SKIP', t: 'y' }] } };
  assert.deepEqual(allStrings(sample), ['x', 'y']);
});

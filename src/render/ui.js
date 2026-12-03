(function (root) { var TM = root.TM = root.TM || {};
  var C = TM.C;

  // The interface over the play: strip labels and name captions, speech
  // bubbles, the gap card, the two scene endings (A's camera shutter, B's
  // reload sweep), the title and the finale. Everything is flat fillRects and
  // the pixel font. Strip-level pieces draw in strip-local coordinates
  // (0-639 x 0-175); title, fade and finale draw on the whole screen.

  var PAD_X = 4, LINE = 10, TAIL = 4, EDGE = 4, PER_S = 30;
  var SHUT = { flash: 0.12, fade: 2.2, dark: 2.75 };          // seconds into the outro
  // the replay prompt appears when the game starts listening for it
  var FINALE = { fadeIn: 0.5, shot: 1.6, sweep: 2.3, birthday: 3.4, prompt: TM.game.FINALE_LOCK };
  var SWEEP_S = 1.3, BAND = 150, BAR_H = 14;

  var PAPER = '#fff8e8', INK = '#2a2430', SHADOW = '#000000';
  var EMBLEM_RED = '#de3b2c', EMBLEM_WHITE = '#f7f5ef', EMBLEM_PINK = '#f2a79e';
  var PHOTO_WHITE = '#f6f3ec', PHOTO_INK = '#6a645c';
  var STRAW = '#eedc9a', BAND_C = '#2a211c';

  function F() { return TM.font; }
  function R(ctx, x, y, w, h, c) { TM.draw.rect(ctx, x, y, w, h, c); }
  function alpha(ctx, a, fn) { if (a > 0) TM.draw.alpha(ctx, Math.min(1, a), fn); }
  function chars(s) { return Array.from(String(s)); }
  function look(K) { return K || TM.looks.paper; }

  // ---- labels and captions --------------------------------------------------

  function label(ctx, text, x, y, color) { F().text(ctx, text, x, y, color || '#ffffff', 1); }

  // Centred on cx but kept inside the strip; an optional 1px shadow so it
  // reads against the backdrop, and an optional strength (0-1).
  function captionBox(text, cx, y) {
    var w = F().width(text, 1);
    return { x: Math.max(2, Math.min(C.W - 2 - w, Math.round(cx - w / 2))), y: y, w: w + 1, h: 9 };
  }
  // plate (optional): a dark backing so the name reads over busy signage.
  function caption(ctx, text, cx, y, color, shadow, strength, plate) {
    var x = captionBox(text, cx, y).x;
    alpha(ctx, strength === undefined ? 1 : strength, function () {
      if (plate) alpha(ctx, 0.78, function () { R(ctx, x - 2, y - 1, F().width(text, 1) + 4, 9, plate); });
      if (shadow) F().text(ctx, text, x + 1, y + 1, shadow, 1);
      F().text(ctx, text, x, y, color || '#ffffff', 1);
    });
  }

  function centred(ctx, text, cx, y, color, scale) {
    F().text(ctx, text, Math.round(cx - F().width(text, scale) / 2), y, color, scale);
  }

  // ---- speech bubbles -------------------------------------------------------

  function overlaps(b, r) {
    return b.x < r.x + r.w && b.x + b.w > r.x && b.y < r.y + r.h && b.y + b.h > r.y;
  }

  // Layout of a bubble for a speaker whose head top is at (x, y): above the
  // head, at least EDGE px inside the strip, moved sideways off o.avoid (Mark)
  // when it can be. The A bubble bobs 1 px; the bot bubble holds still.
  function bubbleBox(text, x, y, o) {
    o = o || {};
    var maxW = o.maxW || 150;
    var lines = F().wrap(text, maxW - PAD_X * 2, 1), tw = 0;
    for (var i = 0; i < lines.length; i++) tw = Math.max(tw, F().width(lines[i], 1));
    var w = tw + PAD_X * 2, h = lines.length * LINE + 4;
    var bob = o.bot ? 0 : Math.floor((o.t || 0) * 1.6) % 2;
    var minX = EDGE, maxX = C.W - EDGE - w;
    var bx = Math.max(minX, Math.min(maxX, Math.round(x - w / 2)));
    var by = Math.max(EDGE, Math.min(C.STRIP_H - EDGE - h, Math.round(y - TAIL - h) + bob));
    var box = { x: bx, y: by, w: w, h: h };
    if (o.avoid && overlaps(box, o.avoid)) {
      var left = o.avoid.x - 2 - w, right = o.avoid.x + o.avoid.w + 2, best = null;
      [left, right].forEach(function (cx) {
        if (cx < minX || cx > maxX) return;
        if (best === null || Math.abs(cx - bx) < Math.abs(best - bx)) best = cx;
      });
      if (best !== null) bx = best;
    }
    var tx = Math.max(bx + 3, Math.min(bx + w - 4, Math.round(x)));
    return { x: bx, y: by, w: w, h: h, lines: lines, tx: tx, ty: Math.round(y) };
  }

  // Paints a bubble already laid out by bubbleBox (with the same o): a small
  // round-cornered paper bubble (A) or a square bot panel (B). Letters tick
  // out at 30 a second; the bot panel keeps a blinking cursor.
  function paintBubble(ctx, b, o) {
    o = o || {};
    var bot = !!o.bot, K = look(o.look);
    var fill = bot ? K.bot : PAPER, ink = bot ? K.sheet : INK;
    var tail = b.y + b.h <= b.ty - 2;
    alpha(ctx, 0.3, function () {
      if (bot) R(ctx, b.x + 1, b.y + 1, b.w, b.h, SHADOW);
      else { R(ctx, b.x + 2, b.y + 1, b.w - 3, b.h, SHADOW); R(ctx, b.x + 1, b.y + 3, b.w, b.h - 4, SHADOW); }
    });
    if (bot) {
      R(ctx, b.x, b.y, b.w, b.h, fill);
      R(ctx, b.x, b.y, b.w, 1, ink);
      if (tail) R(ctx, b.tx - 1, b.y + b.h, 2, TAIL - 1, fill);
    } else {
      R(ctx, b.x + 2, b.y, b.w - 4, b.h, fill);
      R(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, fill);
      R(ctx, b.x, b.y + 2, b.w, b.h - 4, fill);
      if (tail) {
        R(ctx, b.tx - 2, b.y + b.h, 4, 1, fill);
        R(ctx, b.tx - 1, b.y + b.h + 1, 2, 1, fill);
        R(ctx, b.tx, b.y + b.h + 2, 1, 1, fill);
      }
    }
    var left = Math.floor((o.t || 0) * PER_S + 1e-9), cx = b.x + PAD_X, cy = b.y + 3;
    for (var i = 0; i < b.lines.length && left > 0; i++) {
      var cs = chars(b.lines[i]), part = cs.length <= left ? b.lines[i] : cs.slice(0, left).join('');
      left -= cs.length;
      F().text(ctx, part, b.x + PAD_X, b.y + 3 + i * LINE, ink, 1);
      cx = b.x + PAD_X + F().width(part, 1) + 1;
      cy = b.y + 3 + i * LINE;
      if (left <= 0) break;
    }
    if (bot) {
      // While letters are still coming (the loop stopped part-way through a
      // line, so left < 0, or none has shown yet) the cursor stays lit, like
      // a terminal typing; once the line is whole it blinks.
      var ticking = left < 0 || Math.floor((o.t || 0) * PER_S) < 1;
      if (ticking || Math.floor((o.t || 0) * 2.5) % 2 === 0) {
        if (cx + 4 > b.x + b.w - 1) { cx = b.x + PAD_X; cy += LINE; }
        if (cy + 7 <= b.y + b.h) R(ctx, cx, cy, 3, 7, ink);
      }
    }
  }

  // ---- the gap card ---------------------------------------------------------

  // The conference emblem's isometric M block, simplified, centred on (cx, cy).
  function mBlock(ctx, cx, cy, col, depth) {
    function M(dx, dy, c) {
      var mx = cx - 6 + dx, my = cy - 7 + dy;
      R(ctx, mx, my, 3, 14, c);
      R(ctx, mx + 10, my, 3, 14, c);
      TM.draw.poly(ctx, [mx, my, mx + 3, my, mx + 8, my + 8, mx + 5, my + 8], c);
      TM.draw.poly(ctx, [mx + 10, my, mx + 13, my, mx + 8, my + 8, mx + 5, my + 8], c);
    }
    M(2, -2, depth);
    M(0, 0, col);
  }

  // p runs 0-1 over the strip's freeze: the card drops in, holds, fades.
  function gapCard(ctx, p) {
    p = Math.max(0, Math.min(1, p));
    var lines = TM.text.gapCard, big = F().width(lines[0], 2), small = F().width(lines[1], 1);
    var tw = Math.max(big, small), w = 12 + 34 + 10 + tw + 12, h = 46;
    var x = Math.round(C.W / 2 - w / 2), y = 30 - (p < 0.1 ? 6 - Math.floor(p * 60) : 0);
    var a = p > 0.85 ? (1 - p) / 0.15 : 1;
    alpha(ctx, a, function () {
      alpha(ctx, 0.35, function () { R(ctx, x + 2, y + 2, w, h, SHADOW); });
      R(ctx, x, y, w, h, EMBLEM_WHITE);
      R(ctx, x, y + h - 2, w, 2, '#d8d4c8');
      var ex = x + 12 + 17, ey = y + h / 2 - 1;
      TM.draw.disc(ctx, ex, ey, 17, EMBLEM_RED);
      TM.draw.disc(ctx, ex, ey, 15, EMBLEM_WHITE);
      mBlock(ctx, ex, ey + 1, EMBLEM_RED, EMBLEM_PINK);
      var tx = x + 12 + 34 + 10;
      F().text(ctx, lines[0], tx + Math.round((tw - big) / 2), y + 10, EMBLEM_RED, 2);
      F().text(ctx, lines[1], tx + Math.round((tw - small) / 2), y + 30, EMBLEM_RED, 1);
    });
  }

  // ---- scene endings --------------------------------------------------------

  function darken(ctx, a) {
    if (a <= 0) return;
    if (a >= 1) { ctx.globalAlpha = 1; R(ctx, 0, 0, C.W, C.STRIP_H, '#000000'); return; }
    alpha(ctx, a, function () { R(ctx, 0, 0, C.W, C.STRIP_H, '#000000'); });
  }

  // The photo: a white print border round a window onto the frozen strip,
  // the strip outside it dimmed, and the filename on the bottom border. A
  // scene's photo keeps the whole floor line (feet stand at y 160); the
  // finale's group photo is smaller, its line-up standing at y 144.
  var FRAME = { x: 2, y: 2, w: 636, h: 174, side: 3, bottom: 16 };
  var FINALE_FRAME = { x: 64, y: 6, w: 512, h: 154, side: 4, bottom: 16 };
  function photo(ctx, caption, dim, frame) {
    var f = frame || FRAME, x2 = f.x + f.w, y2 = f.y + f.h;
    alpha(ctx, dim, function () {
      R(ctx, 0, 0, C.W, f.y, SHADOW);
      R(ctx, 0, y2, C.W, C.STRIP_H - y2, SHADOW);
      R(ctx, 0, f.y, f.x, f.h, SHADOW);
      R(ctx, x2, f.y, C.W - x2, f.h, SHADOW);
    });
    alpha(ctx, 0.4, function () {
      if (y2 + 2 <= C.STRIP_H) R(ctx, f.x + 2, y2, f.w, 2, SHADOW);
      R(ctx, x2, f.y + 2, 2, Math.min(f.h, C.STRIP_H - f.y - 2), SHADOW);
    });
    R(ctx, f.x, f.y, f.w, f.side, PHOTO_WHITE);
    R(ctx, f.x, y2 - f.bottom, f.w, f.bottom, PHOTO_WHITE);
    R(ctx, f.x, f.y, f.side, f.h, PHOTO_WHITE);
    R(ctx, x2 - f.side, f.y, f.side, f.h, PHOTO_WHITE);
    if (caption) centred(ctx, caption, C.W / 2, y2 - f.bottom + 5, PHOTO_INK, 1);
  }

  function flash(ctx, s) {
    if (s < 0 || s >= SHUT.flash) return;
    var a = s < SHUT.flash / 2 ? 1 : (SHUT.flash - s) / (SHUT.flash / 2);
    alpha(ctx, a, function () { R(ctx, 0, 0, C.W, C.STRIP_H, '#ffffff'); });
  }

  // A's scene end; p runs 0-1 over the outro. Drawn over the frozen strip.
  function shutter(ctx, p, caption) {
    var s = Math.max(0, Math.min(1, p)) * C.OUTRO;
    photo(ctx, caption, 0.65 * Math.min(1, s / 0.4));
    flash(ctx, s);
    darken(ctx, (s - SHUT.fade) / (SHUT.dark - SHUT.fade));
  }

  // The reload arrow, drawn here rather than with the font's glyph so it
  // reads as a circular arrow at 1x: an open ring with the arrowhead at the
  // top of the gap, pointing clockwise. (x, y) is the top left of its 9x9.
  var ICON = [
    '.....#...',
    '.....##..',
    '..######.',
    '.#...##..',
    '#....#...',
    '#.......#',
    '#.......#',
    '.#.....#.',
    '..#####..'
  ];
  function reloadIcon(ctx, x, y, color) {
    ctx.fillStyle = color;
    for (var r = 0; r < ICON.length; r++) {
      for (var c = 0; c < ICON[r].length; c++) {
        if (ICON[r].charAt(c) !== '#') continue;
        var run = 1;
        while (ICON[r].charAt(c + run) === '#') run++;
        ctx.fillRect(Math.round(x) + c, Math.round(y) + r, run, 1);
        c += run - 1;
      }
    }
  }
  var ICON_W = 9, ICON_GAP = 3;
  function buttonWidth() { return ICON_W + ICON_GAP + F().width(TM.text.reload, 1); }

  // The Journal's dark bar along the bottom of the strip, from the left edge
  // to `right`, with the reload button riding on its right end.
  function bar(ctx, right, K) {
    var y = C.STRIP_H - BAR_H, end = Math.max(0, Math.min(C.W, Math.round(right))), bw = buttonWidth();
    R(ctx, 0, y, end, BAR_H, K.ink);
    if (end >= bw + 16) {
      var bx = end - bw - 8;
      reloadIcon(ctx, bx, y + 2, K.sheet);
      F().text(ctx, TM.text.reload, bx + ICON_W + ICON_GAP, y + 4, K.sheet, 1);
    }
    return y;
  }

  // The reload band: a blank page with placeholder lines between from and to.
  function band(ctx, from, to, K) {
    var x0 = Math.max(0, Math.round(from)), x1 = Math.min(C.W, Math.round(to));
    if (x1 <= x0) return;
    var hB = C.STRIP_H - BAR_H;
    R(ctx, x0, 0, x1 - x0, hB, K.sheet);
    for (var row = 0, y = 22; y < hB - 10; y += 14, row++) {
      var lx = 24 + (row % 3) * 16, lw = 180 + ((row * 97) % 260);
      var a = Math.max(x0, lx), b = Math.min(x1, lx + lw);
      if (b > a) R(ctx, a, y, b - a, 5, row === 0 ? K.shade : K.rule);
    }
    R(ctx, x0, 0, x1 - x0, 1, K.rule);
    if (to <= C.W) R(ctx, x1 - 2, 0, 2, hB, K.ink);
  }

  function sweepAt(ctx, s, K) {
    var e = (C.W + BAND) * Math.min(1, Math.max(0, s) / SWEEP_S);
    band(ctx, e - BAND, e, K);
    bar(ctx, Math.min(C.W, e), K);
  }

  // B's scene end; p runs 0-1 over the outro. The band wipes the page blank
  // and the strip comes back behind it, then the docked bar holds and fades.
  function reloadSweep(ctx, p, K) {
    K = look(K);
    var s = Math.max(0, Math.min(1, p)) * C.OUTRO;
    sweepAt(ctx, s, K);
    darken(ctx, (s - SHUT.fade) / (SHUT.dark - SHUT.fade));
  }

  // ---- the ticker -----------------------------------------------------------

  // Memory B's news ticker, its sticky header bar: one line of capitals on
  // the 8 px divider band (whole-screen coordinates), scrolling right to left
  // at TICK.speed px a second, a small diamond in the look's bot colour
  // between lines. Capitals fill glyph rows 0-6, so they sit inside the band
  // with a row to spare below, against B's top edge (A's floor above is
  // dark everywhere). The lines are measured once per list.
  var TICK = { speed: 30, gap: 21 };
  var tickMemo = { lines: null, items: [], total: 0 };
  function tickerItems(lines) {
    if (tickMemo.lines !== lines) {
      var items = [], total = 0;
      for (var i = 0; i < lines.length; i++) {
        var s = String(lines[i]).toUpperCase(), w = F().width(s, 1);
        items.push({ s: s, x: total, w: w });
        total += w + TICK.gap;
      }
      tickMemo = { lines: lines, items: items, total: total };
    }
    return tickMemo;
  }
  function diamond(ctx, cx, y, c) {
    R(ctx, cx, y + 1, 1, 1, c);
    R(ctx, cx - 1, y + 2, 3, 1, c);
    R(ctx, cx - 2, y + 3, 5, 1, c);
    R(ctx, cx - 1, y + 4, 3, 1, c);
    R(ctx, cx, y + 5, 1, 1, c);
  }
  function ticker(ctx, lines, t, K) {
    K = look(K);
    var y = C.STRIP_H, T = tickerItems(lines || []);
    R(ctx, 0, y, C.W, C.DIV, K.ink);
    if (T.total <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y, C.W, C.DIV);
    ctx.clip();
    var off = Math.floor((Math.max(0, t || 0) * TICK.speed) % T.total);
    for (var base = -off; base < C.W; base += T.total) {
      for (var i = 0; i < T.items.length; i++) {
        var it = T.items[i], x = base + it.x;
        if (x >= C.W) break;
        if (x + it.w + TICK.gap <= 0) continue;
        F().text(ctx, it.s, x, y, K.sheet, 1);
        diamond(ctx, x + it.w + Math.floor(TICK.gap / 2), y, K.bot);
      }
    }
    ctx.restore();
  }

  // ---- whole screen ---------------------------------------------------------

  function fade(ctx, a) {
    a = Math.max(0, Math.min(1, a));
    if (a > 0) alpha(ctx, a, function () { R(ctx, 0, 0, C.W, C.H, '#000000'); });
  }

  // ---- the title menu -------------------------------------------------------

  // A key cap: a light face with a 1 px highlight along its top, a darker
  // lower edge, the corners nipped off, and its legend in the pixel font, or
  // for the arrow keys a drawn arrow. label: a string, or { icon: 'left' |
  // 'right' | 'up' | 'down' }. (x, y) is the top left; returns the width.
  var KEYCAP = {
    h: 14, faceH: 11, edgeH: 3, letter: 15, space: 56, pad: 10,
    face: '#efe6d2', hi: '#fffbf2', edge: '#a3917a', ink: '#2a2430'
  };
  // The up arrow, 7x7; the others are it turned.
  var ARROW = ['...#...', '..###..', '.#####.', '#######', '..###..', '..###..', '..###..'];
  function arrowLit(icon, r, c) {
    var n = ARROW.length - 1;
    if (icon === 'down') r = n - r;
    else if (icon === 'left') { var t = r; r = c; c = t; }
    else if (icon === 'right') { var u = r; r = n - c; c = u; }
    return ARROW[r].charAt(c) === '#';
  }
  function keycapWidth(label, o) {
    if (o && o.w) return o.w;
    if (label && label.icon) return KEYCAP.letter;
    if (label === TM.text.menu.keys.space) return KEYCAP.space;
    return Math.max(KEYCAP.letter, F().width(label, 1) + KEYCAP.pad);
  }
  function keycap(ctx, x, y, label, o) {
    var K = KEYCAP, w = keycapWidth(label, o);
    x = Math.round(x); y = Math.round(y);
    R(ctx, x + 1, y, w - 2, 1, K.hi);
    R(ctx, x, y + 1, w, K.faceH - 1, K.face);
    R(ctx, x, y + K.faceH, w, K.edgeH - 1, K.edge);
    R(ctx, x + 1, y + K.h - 1, w - 2, 1, K.edge);
    if (label && label.icon) {
      var ix = x + Math.floor((w - 7) / 2), iy = y + 2;
      ctx.fillStyle = K.ink;
      for (var r = 0; r < 7; r++) {
        for (var c = 0; c < 7; c++) if (arrowLit(label.icon, r, c)) ctx.fillRect(ix + c, iy + r, 1, 1);
      }
    } else {
      F().text(ctx, label, x + Math.round((w - F().width(label, 1)) / 2), y + 2, K.ink, 1);
    }
    return w;
  }

  // Where everything on the title goes. Strip A: the title, then the menu
  // on a plate with the hint for its keys. Strip B: the control overview as
  // four lines of key caps (keys right-aligned on a gutter, what they do
  // beside them; the third and fourth lines carry a second pair in a second
  // column), then under a rule the three lines on how it works.
  // Nothing goes on the divider band, where the ticker runs.
  var MENU_C = {
    dim: 0.5, plate: '#140f0c', plateA: 0.93, rim: '#7a6040',
    on: '#ffeeb0', off: '#968b7a', said: '#f3ead8', soft: '#a99d89', how: '#e8dcc4', shade: '#3a2a1a'
  };
  var TITLE_Y = 16, ITEM_Y = 58, ITEM_PITCH = 24, HINT_Y = 134, HAT_W = 36;
  var ROW_Y = C.B_TOP + 16, ROW_PITCH = 21, HOW_Y = C.B_TOP + 113, HOW_PITCH = 14;
  var staticMenu = null;

  function menuStatic() {
    if (staticMenu) return staticMenu;
    var M = TM.text.menu, Kk = M.keys, pieces = [], panels = [];
    function K(l) { return { kind: 'key', label: l }; }
    function I(icon) { return { kind: 'key', icon: icon }; }
    function T(s) { return { kind: 'text', text: s, tone: 'soft' }; }
    function tokenW(tk) { return tk.kind === 'key' ? keycapWidth(tk.icon ? { icon: tk.icon } : tk.label) : F().width(tk.text, 1); }
    function gapBefore(prev, tk) { return prev && prev.kind === 'key' && tk.kind === 'key' ? 2 : 4; }
    function runW(tokens) {
      var w = 0;
      for (var i = 0; i < tokens.length; i++) w += (i ? gapBefore(tokens[i - 1], tokens[i]) : 0) + tokenW(tokens[i]);
      return w;
    }
    // Lays a run of tokens from x on a line of key caps at y.
    function place(tokens, x, y, group, row) {
      for (var i = 0; i < tokens.length; i++) {
        var tk = tokens[i];
        if (i) x += gapBefore(tokens[i - 1], tk);
        var w = tokenW(tk), p = { kind: tk.kind, group: group, row: row, x: x, w: w };
        if (tk.kind === 'key') { p.y = y; p.h = KEYCAP.h; if (tk.icon) p.icon = tk.icon; else p.label = tk.label; }
        else { p.y = y + 2; p.h = 9; p.text = tk.text; p.tone = tk.tone; }
        pieces.push(p);
        x += w;
      }
      return x;
    }

    // the hint under the menu: what the keys do here
    var hint = [[I('up'), I('down'), Object.assign(T(M.hint.move), { tone: 'said' })],
      [K(Kk.space), T(M.or), K(Kk.enter), Object.assign(T(M.hint.choose), { tone: 'said' })]];
    var hw = runW(hint[0].slice(0, 2)) + 6 + tokenW(hint[0][2]) + 20 + runW(hint[1].slice(0, 3)) + 6 + tokenW(hint[1][3]);
    var hx = Math.round(C.W / 2 - hw / 2);
    hx = place(hint[0].slice(0, 2), hx, HINT_Y, 'hint', 0) + 6;
    hx = place([hint[0][2]], hx, HINT_Y, 'hint', 0) + 20;
    hx = place(hint[1].slice(0, 3), hx, HINT_Y, 'hint', 0) + 6;
    place([hint[1][3]], hx, HINT_Y, 'hint', 0);

    // the four lines of controls: [keys, what they do] pairs
    var D = M.does, lines = [
      [[[I('left'), I('right'), T(M.or), K(Kk.a), K(Kk.d)], D.move]],
      [[[K(Kk.space), T(M.or), I('up'), T(M.or), K(Kk.w)], D.jump]],
      [[[K(Kk.f)], D.fullscreen], [[K(Kk.m)], D.mute]],
      [[[K(Kk.shift), T(M.plus), K(Kk.n)], D.skip], [[K(Kk.shift), T(M.plus), K(Kk.r)], D.restart]]
    ];
    var cols = [{ keys: 0, does: 0 }, { keys: 0, does: 0 }], GAP = 8, COL_GAP = 28;
    lines.forEach(function (line) {
      line.forEach(function (pair, c) {
        cols[c].keys = Math.max(cols[c].keys, runW(pair[0]));
        cols[c].does = Math.max(cols[c].does, F().width(pair[1], 1));
      });
    });
    var total = cols[0].keys + GAP + cols[0].does + COL_GAP + cols[1].keys + GAP + cols[1].does;
    var gutter = [Math.round(C.W / 2 - total / 2) + cols[0].keys];
    gutter.push(gutter[0] + GAP + cols[0].does + COL_GAP + cols[1].keys);
    lines.forEach(function (line, r) {
      var y = ROW_Y + r * ROW_PITCH;
      line.forEach(function (pair, c) {
        place(pair[0], gutter[c] - runW(pair[0]), y, 'controls', r);
        place([Object.assign(T(pair[1]), { tone: 'said' })], gutter[c] + GAP, y, 'controls', r);
      });
    });

    // how it works
    var howW = 0;
    M.how.forEach(function (s, i) {
      var w = F().width(s, 1);
      howW = Math.max(howW, w);
      pieces.push({ kind: 'text', group: 'how', row: i, text: s, tone: 'how', x: Math.round(C.W / 2 - w / 2), y: HOW_Y + i * HOW_PITCH, w: w, h: 9 });
    });

    // the plates: the menu and its hint; the controls and how it works
    var mw = Math.max(hw, HAT_W + menuItemsW()) + 40;
    panels.push({ x: Math.round(C.W / 2 - mw / 2), y: ITEM_Y - 12, w: mw, h: HINT_Y + KEYCAP.h + 10 - (ITEM_Y - 12) });
    var bw = Math.max(total, howW) + 40;
    var by = ROW_Y - 10, rule = Math.round((ROW_Y + 3 * ROW_PITCH + KEYCAP.h + HOW_Y) / 2);
    panels.push({ x: Math.round(C.W / 2 - bw / 2), y: by, w: bw, h: HOW_Y + 2 * HOW_PITCH + 9 + 10 - by, rule: rule });

    staticMenu = { pieces: pieces, panels: panels };
    return staticMenu;
  }

  // The widest the menu's items can be, so the column holds still when a
  // label changes.
  function menuItemsW() {
    var M = TM.text.menu, w = 0;
    [M.start, M.soundOn, M.soundOff, M.fullOn, M.fullOff].forEach(function (s) { w = Math.max(w, F().width(s, 2)); });
    return w;
  }

  // Pure: the title screen laid out for env.menu ({ sound, fullscreen },
  // missing: sound on, full screen off) and game.menu.index (missing: 0).
  // items: the three entries, top to bottom; hat: where the marker's brim
  // sits (2x, bob not included) and hatBox the space it takes; panels and
  // pieces: the plates, key caps and lines of text.
  function menuLayout(env, game) {
    var M = TM.text.menu, st = menuStatic();
    var m = (env && env.menu) || {}, sound = m.sound !== false, full = !!m.fullscreen;
    var index = game && game.menu ? game.menu.index : 0;
    var labels = [M.start, sound ? M.soundOn : M.soundOff, full ? M.fullOn : M.fullOff];
    var x = Math.round(C.W / 2 - (HAT_W + menuItemsW()) / 2) + HAT_W, items = [];
    for (var i = 0; i < labels.length; i++) {
      items.push({ label: labels[i], x: x, y: ITEM_Y + i * ITEM_PITCH, w: F().width(labels[i], 2), h: 14, selected: i === index });
    }
    var sel = items[index] || items[0];
    var hat = { x: sel.x - 21, y: sel.y + 15 };
    var tw = F().width(TM.text.title, 3);
    return {
      title: { x: Math.round(C.W / 2 - tw / 2), y: TITLE_Y, w: tw + 2, h: 23 },
      items: items, hat: hat, hatBox: { x: hat.x - 14, y: hat.y - 14, w: 28, h: 15 },
      panels: st.panels, pieces: st.pieces
    };
  }

  // The marker's bob: 0 or 1 px, a little under twice a second.
  function menuBob(t) { return Math.floor((t || 0) * 1.6) % 2; }

  // A plate with its corners nipped off, a 1 px rim, and a rule across it
  // at p.rule when it holds two blocks.
  function plate(ctx, p) {
    alpha(ctx, MENU_C.plateA, function () {
      R(ctx, p.x + 1, p.y + 1, p.w - 2, p.h - 2, MENU_C.plate);
    });
    R(ctx, p.x + 2, p.y, p.w - 4, 1, MENU_C.rim);
    R(ctx, p.x + 2, p.y + p.h - 1, p.w - 4, 1, MENU_C.rim);
    R(ctx, p.x, p.y + 2, 1, p.h - 4, MENU_C.rim);
    R(ctx, p.x + p.w - 1, p.y + 2, 1, p.h - 4, MENU_C.rim);
    R(ctx, p.x + 1, p.y + 1, 1, 1, MENU_C.rim);
    R(ctx, p.x + p.w - 2, p.y + 1, 1, 1, MENU_C.rim);
    R(ctx, p.x + 1, p.y + p.h - 2, 1, 1, MENU_C.rim);
    R(ctx, p.x + p.w - 2, p.y + p.h - 2, 1, 1, MENU_C.rim);
    if (p.rule) R(ctx, p.x + 12, p.rule, p.w - 24, 1, MENU_C.rim);
  }

  // The start-up menu over the two dimmed scene-1 sets (the view draws
  // those first, and the ticker after). Nothing blinks; the hat bobs.
  function title(ctx, t, env, game) {
    var L = menuLayout(env, game), i;
    alpha(ctx, MENU_C.dim, function () { R(ctx, 0, 0, C.W, C.H, '#000000'); });
    R(ctx, 0, C.STRIP_H, C.W, C.DIV, '#000000');
    for (i = 0; i < L.panels.length; i++) plate(ctx, L.panels[i]);
    F().text(ctx, TM.text.title, L.title.x + 2, L.title.y + 2, MENU_C.shade, 3);
    F().text(ctx, TM.text.title, L.title.x, L.title.y, STRAW, 3);
    for (i = 0; i < L.items.length; i++) {
      var it = L.items[i];
      F().text(ctx, it.label, it.x, it.y, it.selected ? MENU_C.on : MENU_C.off, 2);
    }
    ctx.save();
    ctx.translate(L.hat.x, L.hat.y + menuBob(t));
    ctx.scale(2, 2);
    TM.figures.hat(ctx, 0, 0);
    ctx.restore();
    for (i = 0; i < L.pieces.length; i++) {
      var p = L.pieces[i];
      if (p.kind === 'key') keycap(ctx, p.x, p.y, p.icon ? { icon: p.icon } : p.label);
      else F().text(ctx, p.text, p.x, p.y, MENU_C[p.tone] || MENU_C.said, 1);
    }
  }

  function inStrip(ctx, side, fn) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, side === 'a' ? 0 : C.B_TOP, C.W, C.STRIP_H);
    ctx.clip();
    ctx.translate(0, side === 'a' ? 0 : C.B_TOP);
    fn();
    ctx.restore();
  }

  // B's graduation stage in front of the masthead: two risers (the back row
  // stands at RISER.back, the front row at RISER.front; the floor is y 144)
  // in the strip's platform colours, and the banner hung from the masthead
  // rule. The JOURNAL letters and the pig seal stay in view above them. The
  // view draws it before the line-up.
  var RISER = { front: 128, back: 112 };
  function stage(ctx, K) {
    K = look(K);
    var T = TM.looks.tile(), floor = 144;
    function step(x0, x1, top, face, lip) {
      alpha(ctx, 0.35, function () { R(ctx, x0 + 3, top + 3, x1 - x0, floor - top - 3, T.shadow); });
      R(ctx, x0, top, x1 - x0, floor - top, face);
      R(ctx, x0, top, x1 - x0, 3, lip);
      for (var sx = x0 + 40; sx < x1 - 8; sx += 80) R(ctx, sx, top + 5, 1, floor - top - 5, T.seam);
    }
    step(88, C.W - 88, RISER.back, T.solid, T.top);
    step(112, C.W - 112, RISER.front, T.oneWay, T.oneTop);
    banner(ctx, K);
  }

  function banner(ctx, K) {
    var txt = TM.text.posters.gradaition, w = F().width(txt, 2) + 28, x = Math.round(C.W / 2 - w / 2), y = 18;
    R(ctx, x + 10, 4, 1, y - 4, K.ink); R(ctx, x + w - 11, 4, 1, y - 4, K.ink);
    R(ctx, x, y, w, 26, K.bot);
    R(ctx, x, y + 26, w, 2, K.ink);
    TM.draw.poly(ctx, [x, y + 26, x + 8, y + 26, x, y + 34], K.bot);
    TM.draw.poly(ctx, [x + w, y + 26, x + w - 8, y + 26, x + w, y + 34], K.bot);
    R(ctx, x + 3, y + 3, w - 6, 1, K.sheet);
    R(ctx, x + 3, y + 22, w - 6, 1, K.sheet);
    centred(ctx, txt, C.W / 2, y + 7, K.sheet, 2);
  }

  // The finale's overlays at t seconds (the view draws both line-ups first):
  // A's shutter and photo, B's banner and reload bar, the birthday line on
  // the divider, and when the finale lock ends the replay prompt on B's bar.
  function finale(ctx, t, K) {
    K = look(K);
    t = Math.max(0, t || 0);
    inStrip(ctx, 'a', function () {
      if (t >= FINALE.shot) {
        var s = t - FINALE.shot;
        photo(ctx, TM.text.finaleCaption, 0.65 * Math.min(1, s / 0.4), FINALE_FRAME);
        flash(ctx, s);
      }
    });
    inStrip(ctx, 'b', function () {
      if (t >= FINALE.sweep) sweepAt(ctx, t - FINALE.sweep, K);
      if (t >= FINALE.prompt) {
        var y = C.STRIP_H - BAR_H + 4;
        F().text(ctx, TM.text.replay, 8, y, K.sheet, 1);
        if (Math.floor((t - FINALE.prompt) * 2) % 2 === 0) {
          var ps = TM.text.pressSpace;
          F().text(ctx, ps, C.W - 8 - buttonWidth() - 14 - F().width(ps, 1), y, STRAW, 1);
        }
      }
    });
    if (t >= FINALE.birthday) {
      var txt = TM.text.birthday, n = chars(txt).length;
      var shown = Math.min(n, Math.floor((t - FINALE.birthday) * PER_S) + 1);
      var tw = F().width(txt, 3), w = tw + 28, h = 37, x = Math.round(C.W / 2 - w / 2);
      var y = C.STRIP_H + C.DIV / 2 - Math.floor(h / 2), part = chars(txt).slice(0, shown).join('');
      alpha(ctx, 0.4, function () { R(ctx, x + 2, y + 2, w, h, SHADOW); });
      R(ctx, x, y, w, h, STRAW);
      R(ctx, x, y + 2, w, 3, BAND_C);
      R(ctx, x, y + h - 5, w, 3, BAND_C);
      F().text(ctx, part, x + 14, y + 9, '#c9a85a', 3);
      F().text(ctx, part, x + 14, y + 8, BAND_C, 3);
    }
    fade(ctx, 1 - t / FINALE.fadeIn);
  }

  TM.ui = {
    label: label, caption: caption, captionBox: captionBox, overlaps: overlaps,
    bubbleBox: bubbleBox, paintBubble: paintBubble, gapCard: gapCard, reloadIcon: reloadIcon,
    shutter: shutter, reloadSweep: reloadSweep, fade: fade, title: title, finale: finale, stage: stage, ticker: ticker,
    menuLayout: menuLayout, menuBob: menuBob, keycap: keycap, keycapWidth: keycapWidth, KEYCAP: KEYCAP,
    FINALE: FINALE, FINALE_FRAME: FINALE_FRAME, SCENE_FADE: 0.5, RISER: RISER, TICKER: TICK,
    SWEEP: { seconds: SWEEP_S, band: BAND, barH: BAR_H }
  };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

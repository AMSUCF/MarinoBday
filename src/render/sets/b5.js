(function (root) { var TM = root.TM = root.TM || {};

  // Memory B, scene 5: a sheet of the Journal's pink paper as a place,
  // framed by the corporate rebrand. Layers, back to front: the blue-grey
  // viewer with its teal stripe and toolbar; the pink page (ruled lines, a
  // red margin rule, the running head, two columns of body text, margin notes
  // in the bot's hand, "Fig. 1" of a canopy of pink balls, a FREEMIUM tag,
  // the folio). In front: the headline type painted over the two high
  // walkways, the footnotes under their ledges, the drop cap painted over its
  // tiles, and things that move (a caret, a highlighter, a note being
  // written).

  // This set's colours on top of TM.looks (bg, sheet, ink, bot, link, rule, shade).
  var EXTRAS = {
    paper: { page: '#F5D9E1', pageRule: '#ebc4d1', pageInk: '#2A1E24', purple: '#5A3DA6', red: '#990000', faint: '#d6a8b8', orange: '#f39a4a', ball: '#ff4f9a' }
  };

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  var PX0 = 20, PX1 = 620, PY0 = 18;     // the page
  var MARGIN = 92;                       // the red margin rule
  var NOTES = [[26, 40, 0], [26, 70, 2], [26, 104, 1]];
  // The note the bot is writing, every prefix made once.
  var TYPING = [];
  for (var i = 0; i <= P.marginNotes[0].length; i++) TYPING.push(P.marginNotes[0].slice(0, i));

  // The viewer around the page.
  function viewer(c, K) {
    R(c, -20, 0, 680, 176, K.bg);
    R(c, -20, 15, 680, 2, K.bot);
    for (var k = 0; k < 4; k++) R(c, 560 + k * 16, 4, 8, 5, K.shade);
    R(c, 500, 4, 48, 5, K.sheet);
  }

  // Body text as words: short bars on the ruled lines.
  function words(c, color, x0, x1, y, seed) {
    var x = x0;
    while (x < x1 - 6) {
      var w = 6 + ((seed * 7 + x * 3) % 22);
      if (x + w > x1) w = x1 - x;
      R(c, x, y, w, 2, color);
      x += w + 4;
      seed++;
    }
  }

  function page(c, K) {
    R(c, PX0 + 3, PY0 + 3, PX1 - PX0, 160, K.shade);
    R(c, PX0, PY0, PX1 - PX0, 160, K.page);
    for (var y = PY0 + 22; y < 160; y += 12) R(c, PX0, y, PX1 - PX0, 1, K.pageRule);
    R(c, MARGIN, PY0, 1, 142, K.red);
    // the running head
    TM.font.text(c, P.journal, MARGIN + 8, PY0 + 4, K.pageInk, 1);
    R(c, MARGIN + 8, PY0 + 14, TM.font.width(P.journal, 1), 1, K.pageInk);
    // body text in two columns, left clear where the drop cap and the
    // headline sit; the faint ink keeps it behind the walkways
    for (y = PY0 + 30; y < 156; y += 12) {
      if (y < 84) { words(c, K.faint, 270, 440, y, y); continue; }
      words(c, K.faint, y > 108 ? 246 : MARGIN + 8, 300, y, y);
      words(c, K.faint, 318, 488, y + 1, y * 3);
    }
    // Fig. 1: a little canopy of pink balls over a street
    var fx = 98, fy = 84, k;
    R(c, fx, fy, 40, 30, K.sheet);
    R(c, fx + 2, fy + 2, 36, 20, '#f2b88a');
    for (k = 0; k < 9; k++) { R(c, fx + 4 + k * 4, fy + 6 + (k % 2), 2, 2, K.ball); R(c, fx + 5 + k * 4, fy + 12 + ((k + 1) % 2), 2, 2, K.ball); }
    R(c, fx + 16, fy + 16, 8, 6, '#9a7470');
    TM.font.text(c, P.fig, fx + 2, fy + 23, K.pageInk, 1);
    // the FREEMIUM tag pinned to the corner
    var fw = TM.font.width(P.freemium, 1) + 8;
    R(c, PX1 - fw - 8, PY0 + 4, fw, 12, K.bot);
    TM.font.text(c, P.freemium, PX1 - fw - 4, PY0 + 6, K.sheet, 1);
    D.disc(c, PX1 - fw - 8, PY0 + 4, 2, K.orange);
    // margin notes in the bot's hand, with their marks
    for (k = 0; k < NOTES.length; k++) {
      var n = NOTES[k], s = P.marginNotes[n[2]];
      TM.font.text(c, s, n[0], n[1], K.purple, 1);
      R(c, n[0], n[1] + 10, TM.font.width(s, 1), 1, K.purple);
    }
    R(c, 66, 50, 22, 1, K.purple); R(c, 86, 48, 2, 5, K.purple);
    // the folio
    TM.font.text(c, P.folio, 540, 150, K.pageInk, 1);
  }

  // The headline, painted over the high walkways as solid bars of type.
  function headline(ctx, K, level) {
    var rows = level.tiles, n = 0;
    for (var r = 0; r < rows.length - 1; r++) {
      var run = 0;
      for (var c = 0; c <= rows[r].length; c++) {
        if (c < rows[r].length && rows[r][c] === '=' && r < 5) { run++; continue; }
        if (run >= 5) {
          var x = (c - run) * 16, w = run * 16, y = r * 16, s = P.headline[n++] || '';
          R(ctx, x, y, w, 18, K.pageInk);
          R(ctx, x, y, w, 2, K.bot);
          TM.font.text(ctx, s, Math.round(x + w / 2 - TM.font.width(s, 2) / 2), y + 3, K.page, 2);
        }
        run = 0;
      }
    }
  }

  // The footnotes, set under each low ledge.
  function footnotes(ctx, K, level) {
    var rows = level.tiles, n = 0;
    for (var r = 5; r < rows.length - 1; r++) {
      var run = 0;
      for (var c = 0; c <= rows[r].length; c++) {
        if (c < rows[r].length && rows[r][c] === '=') { run++; continue; }
        if (run) {
          var s = P.footnotes[n++ % P.footnotes.length], w = TM.font.width(s, 1);
          // set under the ledge, flush right on the left of the page
          var x = c * 16 < 200 ? c * 16 - w : Math.min((c - run) * 16, 636 - w);
          TM.font.text(ctx, s, x, r * 16 + 10, K.pageInk, 1);
        }
        run = 0;
      }
    }
  }

  // The drop cap, painted over its tiles: a tall serif I in the Journal's red.
  function dropCap(ctx, K, level) {
    var rows = level.tiles, last = rows.length - 1;
    for (var c = 0; c < rows[0].length; c++) {
      for (var r = 0; r < last; r++) {
        if (rows[r][c] !== '#' || (r > 0 && rows[r - 1][c] === '#')) continue;
        var h = 0;
        while (r + h < last && rows[r + h][c] === '#') h++;
        var x = c * 16, y = r * 16, H = h * 16;
        R(ctx, x, y, 16, H, K.page);
        R(ctx, x, y, 16, 5, K.red);
        R(ctx, x + 3, y + 5, 10, H - 10, K.red);
        R(ctx, x, y + H - 5, 16, 5, K.red);
        R(ctx, x + 1, y, 14, 1, '#c84a4a');
        R(ctx, x + 11, y + 5, 2, H - 10, '#7a0000');
      }
    }
  }

  // A caret blinks after the last word; a highlighter sweeps a line; the
  // bot writes its next note letter by letter.
  function moving(ctx, K, t, ox) {
    if (Math.floor(t * 2) % 2) R(ctx, ox + 302, PY0 + 102, 1, 9, K.purple);
    var p = (t % 5) / 5;
    var old = typeof ctx.globalAlpha === 'number' ? ctx.globalAlpha : 1;
    ctx.globalAlpha = old * 0.35;
    R(ctx, ox + 318, PY0 + 113, Math.round(150 * Math.min(1, p * 1.4)), 6, K.bot);
    ctx.globalAlpha = old;
    var n = TYPING.length - 1, len = Math.floor(t * 4) % (n + 8);
    TM.font.text(ctx, TYPING[Math.min(len, n)], ox + 560, PY0 + 22, K.purple, 1);
  }

  TM.sets.define('b5', {
    label: '#1d2a36', caption: '#2A1E24', captionShadow: '#FCEEF2', greet: '#1f6a8a',
    tile: TM.looks.tile('corp'),
    palette: function (look) { return TM.looks.extend(look, EXTRAS); },
    layers: function () {
      return [
        { factor: 0.005, draw: viewer },
        { factor: 0.015, draw: page, after: function (ctx, env, K, ox) { moving(ctx, K, env.t || 0, ox); } }
      ];
    },
    frontLayers: function () {
      return [{ factor: 0, after: function (ctx, env, K) {
        if (!env.strip) return;
        headline(ctx, K, env.strip.level);
        footnotes(ctx, K, env.strip.level);
        dropCap(ctx, K, env.strip.level);
      } }];
    }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

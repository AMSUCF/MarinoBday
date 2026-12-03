(function (root) { var TM = root.TM = root.TM || {};

  // Memory B, scene 6: the commencement stage, as the Journal's terminal
  // phase draws it: tan and red on dark, scanlines, monospaced type. Layers,
  // back to front: the dark hall with a faint grid (the look's dressing puts
  // "UNDERACADEMY // PIPELINE" in the corner) and a prompt typing itself; the red drapes
  // behind the stage (dithered folds, rhyming with A's velvet), the "Closing
  // and Awards" banner and the "PhuD GradAItion" bunting swaying on its
  // string; the side wall thumping to the stadium next door, and
  // mortarboards tossed in the air; the rows of empty folding chairs, which
  // the terminal sets as rows of the letter h; the spotlight pools behind
  // the duet, the stage skirt, a table of paper cups holding rolled degrees,
  // and scanlines over everything. In front: the spotlights' beams and the
  // lectern painted over its tile.

  // This set's colours on top of TM.looks (bg, sheet, ink, bot, link, rule, shade).
  var EXTRAS = {
    paper: { hall: '#2a1e24', hall2: '#3e2c36', drape: '#7a2a4a', chair: '#c9a6b6', chairD: '#7a5a6a', glow: '#fff3c4', gold: '#f3c04a' },
    corp: { hall: '#16202a', hall2: '#26343f', drape: '#1f5a6a', chair: '#9fb0bf', chairD: '#5a6a78', glow: '#f2fbff', gold: '#e8c04a' },
    term: { hall: '#1c120a', hall2: '#36241a', drape: '#7a1c14', chair: '#b8a47a', chairD: '#6e5c3e', glow: '#ffe08a', gold: '#e8b84a' }
  };

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  function centred(c, str, cx, y, color, scale) { TM.font.text(c, str, cx - Math.floor(TM.font.width(str, scale || 1) / 2), y, color, scale || 1); }

  var SX0 = 146, SX1 = 412;            // the drapes behind the stage
  var FLAGS = [152, 408, 13];          // bunting: left x, right x, y at the ends
  var SPOTS = [216, 360];              // the two singers' marks
  var CUPS = [406, 160];               // the table of cups by the front row: x, floor y

  // The dark hall: a faint grid, the corner label.
  function hall(c, K) {
    R(c, -20, 0, 680, 176, K.hall);
    R(c, -20, 0, 680, 3, K.ink);
    // a faint terminal grid on the back wall
    D.alpha(c, 0.25, function () {
      for (var x = -16; x < 660; x += 32) R(c, x, 8, 1, 152, K.hall2);
      for (var y = 24; y < 160; y += 32) R(c, -20, y, 680, 1, K.hall2);
    });
    // (the "UNDERACADEMY // PIPELINE" header in the corner is the term
    // look's dressing, drawn by the set kit)
  }

  // Scanlines over the whole back wall, recorded once.
  function scan(c, K) {
    D.alpha(c, 0.22, function () { for (var y = 1; y < 176; y += 3) R(c, -20, y, 680, 1, K.ink); });
  }

  // The drapes behind the stage, in dithered red folds; the proscenium,
  // the banner.
  function drapes(c, K) {
    R(c, SX0, 8, SX1 - SX0, 104, K.drape);
    for (var x = SX0; x < SX1; x += 11) {
      R(c, x, 8, 2, 104, K.hall);
      for (var y = 8; y < 112; y += 2) { R(c, x + 2 + (y >> 1) % 2, y, 1, 1, K.hall); R(c, x + 7 + (y >> 1) % 2, y, 1, 1, K.bot); }
      R(c, x + 6, 8, 1, 104, K.bot);
    }
    // the proscenium in tan
    R(c, SX0 - 8, 4, SX1 - SX0 + 16, 4, K.shade);
    R(c, SX0 - 8, 4, 4, 108, K.shade); R(c, SX1 + 4, 4, 4, 108, K.shade);
    R(c, SX0 - 7, 4, 1, 108, K.sheet); R(c, SX1 + 5, 4, 1, 108, K.sheet);
    // the banner
    var bw = TM.font.width(P.closing, 1) + 16, bx = 280 - bw / 2;
    R(c, bx + 2, 34, bw, 14, K.ink);
    R(c, bx, 32, bw, 14, K.bot);
    R(c, bx, 32, bw, 1, K.gold);
    R(c, bx, 45, bw, 1, K.gold);
    R(c, bx - 3, 32, 3, 14, K.sheet); R(c, bx + bw, 32, 3, 14, K.sheet);
    centred(c, P.closing, 280, 35, K.sheet);
    R(c, bx + 10, 8, 1, 24, K.shade); R(c, bx + bw - 11, 8, 1, 24, K.shade);
  }

  // The bunting, one letter per pennant, swaying on its string.
  function bunting(ctx, K, t, ox) {
    var s = P.gradaition, n = s.length, x0 = FLAGS[0], x1 = FLAGS[1], step = (x1 - x0) / (n - 1);
    for (var x = x0; x <= x1; x += 4) {
      var u = (x - x0) / (x1 - x0);
      R(ctx, ox + x, FLAGS[2] + Math.round(Math.sin(u * Math.PI) * 8), 4, 1, K.shade);
    }
    for (var i = 0; i < n; i++) {
      var ch = s.charAt(i);
      var fx = Math.round(x0 + i * step), v = (fx - x0) / (x1 - x0);
      var fy = FLAGS[2] + 1 + Math.round(Math.sin(v * Math.PI) * 8), sw = D.sway(t, 2.1, 1, i * 0.9);
      if (ch === ' ') continue;
      var col = i % 2 ? K.sheet : K.bg, ink = i % 2 ? K.bot : K.ink;
      R(ctx, ox + fx - 5 + sw, fy, 11, 10, col);
      R(ctx, ox + fx - 5 + sw, fy + 10, 4, 2, col); R(ctx, ox + fx + 2 + sw, fy + 10, 4, 2, col);
      TM.font.text(ctx, ch, ox + fx - 2 + sw, fy + 1, ink, 1);
    }
  }

  // A crossing (env.bleed.namesOnBoard): a placard hung under the banner
  // naming the ceremony's chairs, Hartmut, Alex and John.
  function chairsCard(ctx, K, ox) {
    var s = TM.bleed.names(), w = TM.font.width(s, 1) + 8, x = ox + 280 - Math.floor(w / 2), y = 50;
    R(ctx, x + 12, 46, 1, 4, K.shade); R(ctx, x + w - 13, 46, 1, 4, K.shade);
    R(ctx, x, y, w, 11, K.hall2);
    R(ctx, x, y + 10, w, 1, K.ink);
    TM.font.text(ctx, s, x + 4, y + 2, K.shade, 1);
  }

  // The prompt types itself out and the cursor blinks.
  function prompt(ctx, K, t, ox) {
    var s = P.prompt, n = Math.min(s.length, Math.floor((t % 9) * 8)), x = ox + 6, y = 20;
    TM.font.text(ctx, s.slice(0, n), x, y, K.bg, 1);
    if (Math.floor(t * 2.5) % 2 === 0) R(ctx, x + TM.font.width(s.slice(0, n), 1) + 1, y, 5, 8, K.bot);
  }

  // The side wall, thumping: the stadium next door is having a better night.
  function wall(c, K) {
    R(c, 600, 74, 44, 86, K.hall2);
    R(c, 600, 74, 2, 86, K.shade);
    R(c, 608, 120, 28, 40, K.ink);
    R(c, 610, 122, 24, 38, K.hall);
    R(c, 630, 140, 2, 4, K.gold);
  }
  function thump(ctx, K, t, ox) {
    var beat = (t * 2.2) % 1, kick = beat < 0.12 ? 1 : 0;
    // a notice pinned to the wall jumps on the beat
    R(ctx, ox + 612, 88 - kick, 18, 22, K.sheet);
    R(ctx, ox + 614, 91 - kick, 14, 1, K.bot);
    for (var k = 0; k < 4; k++) R(ctx, ox + 614, 95 + k * 3 - kick, 8 + (k * 5) % 6, 1, K.shade);
    R(ctx, ox + 620, 87 - kick, 2, 2, K.bot);
    if (beat < 0.35) {
      var a = beat / 0.35;
      for (k = 0; k < 3; k++) R(ctx, ox + 596 - k * 4 - Math.round(a * 4), 98 + k * 2, 1, 14 - k * 4, K.rule);
      R(ctx, ox + 604, 76 + Math.round(a * 20), 1, 1, K.rule);
      R(ctx, ox + 624, 78 + Math.round(a * 26), 1, 1, K.rule);
    }
  }

  // Mortarboards tossed in the air right of the stage, turning over (kept
  // clear of the cursors at the walkways' ends).
  var CAPS = [[446, 46, 1.2], [494, 34, 3.3], [544, 48, 0.6]];
  function caps(ctx, K, t, ox) {
    for (var i = 0; i < CAPS.length; i++) {
      var c = CAPS[i], ph = t * 1.4 + c[2], up = Math.abs(Math.sin(ph));
      var x = ox + c[0] + D.sway(t, 0.7, 3, i), y = Math.round(c[1] - up * 16), flip = Math.floor(ph / (Math.PI / 2)) % 2;
      if (flip) {
        R(ctx, x - 5, y, 11, 2, K.bg); R(ctx, x - 4, y, 9, 1, K.sheet);
        R(ctx, x - 3, y + 2, 7, 3, K.shade);
        R(ctx, x, y + 1, 1, 1, K.bot); R(ctx, x + 1, y + 1, 4, 1, K.bot); R(ctx, x + 5, y + 2, 1, 4, K.bot);
      } else {
        R(ctx, x - 3, y - 2, 7, 3, K.shade);
        R(ctx, x - 5, y + 1, 11, 2, K.bg); R(ctx, x - 4, y + 1, 9, 1, K.sheet);
        R(ctx, x, y + 1, 1, 1, K.bot); R(ctx, x - 5, y + 2, 1, 4, K.bot);
      }
    }
  }

  // The stage skirt, the table of degrees in paper cups, the folding chairs.
  function floor(c, K) {
    R(c, 160, 118, 224, 42, K.hall2);
    for (var x = 160; x < 384; x += 8) R(c, x + 3, 118, 1, 42, K.ink);
    R(c, 160, 118, 224, 2, K.ink);
    // the table: a tan cloth, cups, each holding a rolled degree with a red ribbon
    var tx = CUPS[0], ty = CUPS[1];
    R(c, tx, ty - 16, 34, 2, K.sheet);
    R(c, tx + 1, ty - 14, 32, 5, K.shade);
    R(c, tx + 3, ty - 9, 2, 9, K.chairD); R(c, tx + 29, ty - 9, 2, 9, K.chairD);
    ty -= 8;
    for (var i = 0; i < 3; i++) {
      var cx = tx + 3 + i * 10, lean = i - 1;
      // the rolled degree, leaning, tied with a red ribbon
      R(c, cx + 2 + lean, ty - 26, 3, 6, K.sheet);
      R(c, cx + 2, ty - 20, 3, 6, K.sheet);
      R(c, cx + 2, ty - 21, 3, 2, K.bot);
      R(c, cx + 2 + lean, ty - 27, 3, 1, K.shade);
      // the paper cup: a rim, a red band, tapering to the cloth
      R(c, cx, ty - 17, 7, 1, K.sheet);
      R(c, cx, ty - 16, 7, 3, K.bg);
      R(c, cx + 1, ty - 13, 5, 2, K.bot);
      R(c, cx + 1, ty - 11, 5, 3, K.bg);
    }
  }
  function chairs(c, K) {
    var x;
    for (x = -12; x < 660; x += 14) TM.font.text(c, 'h', x, 140, K.chairD, 1);
    for (x = -8; x < 660; x += 22) {
      if ((x > 150 && x < 380) || (x > 390 && x < 446)) continue;
      TM.font.text(c, 'h', x, 146, K.chair, 2);
    }
  }

  // Two spotlights on the singers' marks: pools of light on the drapes
  // behind them (so the red squiggle reads on red) and beams from above.
  function pools(c, K) {
    for (var i = 0; i < SPOTS.length; i++) {
      D.alpha(c, 0.45, function () { D.disc(c, SPOTS[i], 98, 17, K.glow); });
      D.alpha(c, 0.35, function () { D.disc(c, SPOTS[i], 98, 12, K.sheet); });
    }
  }
  function spots(c, K) {
    for (var i = 0; i < SPOTS.length; i++) {
      D.lightCone(c, SPOTS[i], 46, 40, 66, K.glow, 0.1);
      D.alpha(c, 0.25, function () { R(c, SPOTS[i] - 16, 110, 32, 2, K.glow); });
    }
  }

  // The lectern, painted over its tile: a tan stand, the seal, a gooseneck mic.
  function lectern(ctx, K, level) {
    var rows = level.tiles, last = rows.length - 1;
    for (var r = 0; r < last; r++) {
      for (var c = 0; c < rows[r].length; c++) {
        if (rows[r][c] !== '#') continue;
        var x = c * 16, y = r * 16;
        R(ctx, x - 1, y, 18, 4, K.sheet);
        R(ctx, x - 1, y + 3, 18, 1, K.ink);
        R(ctx, x + 1, y + 4, 14, 12, K.bg);
        R(ctx, x + 1, y + 4, 2, 12, K.shade);
        D.disc(ctx, x + 9, y + 9, 3, K.bot);
        R(ctx, x + 8, y + 8, 2, 2, K.gold);
        R(ctx, x + 13, y - 6, 1, 6, K.shade); R(ctx, x + 11, y - 7, 3, 1, K.shade); R(ctx, x + 10, y - 8, 2, 2, K.bot);
      }
    }
  }

  TM.sets.define('b6', {
    label: '#e0cfa6', caption: '#efe3c4', captionShadow: '#1c120a', greet: '#ff9a7a',
    tile: TM.looks.tile('term'),
    palette: function (look) { return TM.looks.extend(look, EXTRAS); },
    dress: true,
    layers: function () {
      return [
        { factor: 0, draw: hall, after: function (ctx, env, K, ox) { prompt(ctx, K, env.t || 0, ox); } },
        { factor: 0.01, draw: drapes, after: function (ctx, env, K, ox) {
          bunting(ctx, K, env.t || 0, ox);
          if (env.bleed && env.bleed.namesOnBoard) chairsCard(ctx, K, ox);
        } },
        { factor: 0.03, draw: wall, after: function (ctx, env, K, ox) {
          thump(ctx, K, env.t || 0, ox);
          caps(ctx, K, env.t || 0, ox);
        } },
        { factor: 0.04, draw: chairs },
        { factor: 0, draw: function (c, K) { pools(c, K); floor(c, K); scan(c, K); } }
      ];
    },
    frontLayers: function () {
      return [{ factor: 0, draw: spots, after: function (ctx, env, K) { if (env.strip) lectern(ctx, K, env.strip.level); } }];
    }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

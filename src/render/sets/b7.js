(function (root) { var TM = root.TM = root.TM || {};

  // Memory B, scene 7: the Journal's masthead as a place, at dinner time.
  // Layers, back to front: the sky (the page on paper, a dark screen at
  // dusk in the terminal look the scene plays in) with its masthead rules
  // and a low evening sun; the masthead's serif letters standing as buildings, lit
  // windows and doors in their stems, with the upside-down pig seal hung
  // between them and a string of lanterns; the canal with a long-tail boat
  // going by; the quay with the coach board and the banquet table. In front:
  // lamp glow.

  // This set's colours on top of TM.looks (bg, sheet, ink, bot, link, rule, shade).
  // On paper the sky is the page; in the terminal look (where the scene
  // plays) it is dusk, a dark screen with a faint grid, and the masthead's
  // letters stand in tan with their windows lit, red lanterns between them.
  var EXTRAS = {
    paper: { sky: '#F5D9E1', skyRule: '#ebc4d1', grid: null, mast: '#2A1E24', post: '#2A1E24',
      letter: '#c99aae', letterS: '#b3859a', sun: '#f7b0a0', water: '#9d8fc4', waterL: '#c9bfe6', lamp: '#ffd98a', pig: '#f4a6b8', pigD: '#d97a92' },
    corp: { sky: '#c9d3dc', skyRule: '#b9c5cf', grid: null, mast: '#1d2a36', post: '#1d2a36',
      letter: '#8fa3b5', letterS: '#7a8ea1', sun: '#9fd6d2', water: '#4f7f96', waterL: '#9cc3d3', lamp: '#e8fbff', pig: '#f4a6b8', pigD: '#d97a92' },
    term: { sky: '#1c120a', skyRule: '#2a1c12', grid: '#2a1c12', mast: '#e0cfa6', post: '#8a7350',
      letter: '#b89868', letterS: '#7c6444', sun: '#c8402a', water: '#2e2418', waterL: '#a8946a', lamp: '#ffd27a', pig: '#f4a6b8', pigD: '#d97a92' }
  };

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  var TOP = 28, H = 92, LW = 64; // masthead letter box
  var XS = [30, 116, 202, 288, 374, 460, 546];
  var POSTS = [100, 340, 560]; // quay lamp posts

  // An elliptical ring (or one half of it) from scanlines.
  function ring(c, cx, cy, rx, ry, irx, iry, color, half) {
    c.fillStyle = color;
    for (var y = -ry; y < ry; y++) {
      if (half === 'bottom' && y < 0) continue;
      var sy = y + 0.5, ow = Math.round(rx * Math.sqrt(Math.max(0, 1 - (sy * sy) / (ry * ry))));
      var iw = Math.abs(sy) < iry ? Math.round(irx * Math.sqrt(1 - (sy * sy) / (iry * iry))) : 0;
      if (half === 'right') {
        if (iw > 0) c.fillRect(Math.round(cx + iw), cy + y, ow - iw, 1);
        else c.fillRect(Math.round(cx), cy + y, ow, 1);
      } else if (iw > 0) {
        c.fillRect(Math.round(cx - ow), cy + y, ow - iw, 1);
        c.fillRect(Math.round(cx + iw), cy + y, ow - iw, 1);
      } else c.fillRect(Math.round(cx - ow), cy + y, ow * 2, 1);
    }
  }

  // The seven letters of the masthead; each returns where its windows go.
  var GLYPHS = {
    J: function (c, x, K) {
      R(c, x + 14, TOP, 42, 5, K.letter);
      R(c, x + 34, TOP, 14, H - 20, K.letter);
      ring(c, x + 26, TOP + H - 24, 22, 24, 9, 16, K.letter, 'bottom');
      D.disc(c, x + 10, TOP + H - 22, 7, K.letter);
      return [[x + 39, 40], [x + 39, 56], [x + 39, 72], [x + 39, 88]];
    },
    O: function (c, x, K) {
      ring(c, x + 32, TOP + H / 2, 32, H / 2, 19, H / 2 - 6, K.letter);
      return [[x + 4, 62], [x + 4, 78], [x + 55, 62], [x + 55, 78]];
    },
    U: function (c, x, K) {
      R(c, x + 4, TOP, 14, H - 26, K.letter);
      R(c, x + 50, TOP, 6, H - 26, K.letter);
      ring(c, x + 30, TOP + H - 28, 26, 28, 12, 22, K.letter, 'bottom');
      R(c, x, TOP, 22, 5, K.letter); R(c, x + 44, TOP, 18, 5, K.letter);
      return [[x + 9, 40], [x + 9, 56], [x + 9, 72]];
    },
    R: function (c, x, K) {
      R(c, x + 4, TOP, 14, H, K.letter);
      ring(c, x + 18, TOP + 24, 28, 24, 15, 17, K.letter, 'right');
      D.poly(c, [x + 26, TOP + 44, x + 39, TOP + 44, x + 64, TOP + H, x + 50, TOP + H], K.letter);
      R(c, x, TOP, 24, 5, K.letter); R(c, x, TOP + H - 5, 24, 5, K.letter);
      return [[x + 9, 44], [x + 9, 60], [x + 9, 76], [x + 9, 92], [x + 9, 104]];
    },
    N: function (c, x, K) {
      R(c, x + 4, TOP, 6, H, K.letter);
      R(c, x + 52, TOP, 6, H, K.letter);
      D.poly(c, [x + 4, TOP, x + 19, TOP, x + 58, TOP + H, x + 43, TOP + H], K.letter);
      R(c, x, TOP, 18, 5, K.letter); R(c, x + 46, TOP, 18, 5, K.letter); R(c, x, TOP + H - 5, 16, 5, K.letter);
      return [[x + 20, 50], [x + 30, 70], [x + 40, 90]];
    },
    A: function (c, x, K) {
      D.poly(c, [x + 28, TOP, x + 34, TOP, x + 9, TOP + H, x + 3, TOP + H], K.letter);
      D.poly(c, [x + 28, TOP, x + 42, TOP, x + 64, TOP + H, x + 50, TOP + H], K.letter);
      R(c, x + 12, TOP + 56, 42, 5, K.letter);
      R(c, x - 2, TOP + H - 5, 18, 5, K.letter); R(c, x + 44, TOP + H - 5, 22, 5, K.letter);
      return [[x + 44, 64], [x + 50, 80], [x + 55, 96]];
    },
    L: function (c, x, K) {
      R(c, x + 4, TOP, 14, H, K.letter);
      R(c, x + 4, TOP + H - 8, 52, 8, K.letter);
      R(c, x + 52, TOP + H - 18, 6, 18, K.letter);
      R(c, x, TOP, 24, 5, K.letter);
      return [[x + 9, 44], [x + 9, 60], [x + 9, 76]];
    }
  };
  var WORD = 'JOURNAL';

  function sky(c, K) {
    {
      R(c, 0, 0, 640, 176, K.sky);
      if (K.grid) for (var x = 16; x < 640; x += 32) R(c, x, 6, 1, 112, K.grid);
      for (var y = 46; y < 120; y += 10) R(c, 0, y, 640, 1, K.skyRule);
      D.alpha(c, 0.4, function () { D.disc(c, 424, 74, 30, K.sun); });
      D.disc(c, 424, 74, 18, K.sun);
      // the masthead's rules
      R(c, 0, 0, 640, 1, K.mast);
      R(c, 0, 2, 640, 2, K.link);
    }
  }

  function letters(c, K) {
    {
      var wins = [];
      for (var i = 0; i < WORD.length; i++) {
        var w = GLYPHS[WORD.charAt(i)](c, XS[i], K);
        for (var k = 0; k < w.length; k++) wins.push(w[k]);
      }
      // the shaded sides of the thick strokes
      for (i = 0; i < WORD.length; i++) R(c, XS[i] + 4, TOP + H, 60, 2, K.letterS);
      // windows, some lit
      for (i = 0; i < wins.length; i++) {
        var lit = (i * 5) % 3 !== 0;
        R(c, wins[i][0], wins[i][1], 4, 6, lit ? K.lamp : K.letterS);
        R(c, wins[i][0], wins[i][1] + 6, 4, 1, K.letterS);
      }
      // doors at the foot of J, R and L
      var doors = [XS[0] + 37, XS[3] + 7, XS[6] + 7];
      for (i = 0; i < doors.length; i++) {
        R(c, doors[i], TOP + H - 12, 8, 12, K.lamp);
        R(c, doors[i], TOP + H - 13, 8, 1, K.letterS);
      }
      // the coach board on two posts
      var lines = TM.font.wrap(P.coaches, 114, 1), bx = 494, by = 42, bh = lines.length * 11 + 7;
      R(c, bx + 8, by + bh, 2, 136 - by - bh, K.post);
      R(c, bx + 116, by + bh, 2, 136 - by - bh, K.post);
      R(c, bx, by, 126, bh, K.sheet);
      R(c, bx, by, 126, 2, K.ink);
      R(c, bx, by + bh - 2, 126, 2, K.link);
      for (i = 0; i < lines.length; i++) TM.font.text(c, lines[i], bx + 5, by + 5 + i * 11, i === 0 ? K.ink : K.bot, 1);
    }
  }

  // The canal and the quay.
  function quay(c, K) {
    {
      R(c, -40, 118, 720, 2, K.letterS);
      R(c, -40, 120, 720, 16, K.water);
      R(c, -40, 136, 720, 24, K.shade);
      R(c, -40, 136, 720, 2, K.sheet);
      for (var x = -40; x < 680; x += 20) R(c, x, 138, 1, 22, K.rule);
      // lamp posts on the quay
      var posts = POSTS;
      for (var i = 0; i < posts.length; i++) {
        R(c, posts[i], 104, 2, 46, K.post);
        R(c, posts[i] - 3, 98, 8, 6, K.post);
        R(c, posts[i] - 2, 99, 6, 4, K.lamp);
      }
    }
  }

  // The UnderAcademy seal: an upside-down pig in a ring, wobbling.
  function pig(ctx, K, t, ox) {
    var cx = ox + 105, cy = 34 + D.sway(t, 1.1, 1, 0);
    D.disc(ctx, cx, cy, 18, K.link);
    D.disc(ctx, cx, cy, 16, K.sheet);
    D.disc(ctx, cx, cy, 15, K.link);
    D.disc(ctx, cx, cy, 14, K.sheet);
    var body = K.pig, dark = K.pigD;
    R(ctx, cx - 7, cy - 3, 15, 8, body);
    R(ctx, cx - 6, cy - 4, 13, 10, body);
    // legs in the air
    R(ctx, cx - 5, cy - 8, 2, 4, dark); R(ctx, cx - 1, cy - 8, 2, 4, dark);
    R(ctx, cx + 2, cy - 8, 2, 4, dark); R(ctx, cx + 5, cy - 8, 2, 4, dark);
    // head below and to the left, snout, ear hanging down, eye
    D.disc(ctx, cx - 8, cy + 4, 4, body);
    R(ctx, cx - 14, cy + 3, 3, 4, dark);
    R(ctx, cx - 14, cy + 4, 1, 1, K.ink); R(ctx, cx - 14, cy + 6, 1, 1, K.ink);
    R(ctx, cx - 7, cy + 8, 3, 3, dark);
    R(ctx, cx - 9, cy + 3, 1, 1, K.ink);
    // curly tail
    R(ctx, cx + 8, cy - 1, 2, 1, dark); R(ctx, cx + 9, cy - 3, 1, 2, dark); R(ctx, cx + 8, cy - 4, 1, 1, dark);
  }

  // Crossings. env.bleed.namesOnBoard: the coach board grows a line at the
  // foot for Hartmut, Alex and John (redrawn whole over the recorded one,
  // a little taller and wider). env.bleed.themeSwap: a small red sign on the
  // middle quay lamp post, "MIND THE GAP".
  var BOARD = null;  // the coach board's lines, wrapped once
  function namesBoard(ctx, K, ox) {
    if (!BOARD) BOARD = TM.font.wrap(P.coaches, 114, 1);
    var n = BOARD.length + 1, bh = n * 11 + 7, by = 82 - bh, bx = ox + 484, bw = 136;
    R(ctx, bx, by, bw, bh, K.sheet);
    R(ctx, bx, by, bw, 2, K.ink);
    R(ctx, bx, by + bh - 2, bw, 2, K.link);
    for (var i = 0; i < BOARD.length; i++) TM.font.text(ctx, BOARD[i], bx + 5, by + 5 + i * 11, i === 0 ? K.ink : K.bot, 1);
    TM.font.text(ctx, TM.bleed.names(), bx + 5, by + 5 + BOARD.length * 11, K.bot, 1);
  }
  var GAP_RED = '#de3b2c', GAP_WHITE = '#f7f5ef';
  function gapSign(ctx, ox) {
    var s = TM.text.gapCard[0], w = TM.font.width(s, 1) + 8, x = ox + POSTS[1] + 1 - Math.floor(w / 2), y = 112;
    R(ctx, x, y, w, 11, GAP_RED);
    R(ctx, x + 1, y + 1, w - 2, 1, '#f2a79e');
    TM.font.text(ctx, s, x + 4, y + 2, GAP_WHITE, 1);
  }

  function lanterns(ctx, K, t, ox) {
    var a = 96, b = 546;
    for (var x = a; x < b; x += 4) {
      var u = (x - a) / (b - a);
      R(ctx, ox + x, Math.round(34 + Math.sin(u * Math.PI) * 12), 4, 1, K.post);
    }
    for (var k = 0; k < 9; k++) {
      var lx = a + 25 + k * 50, u2 = (lx - a) / (b - a), ly = Math.round(34 + Math.sin(u2 * Math.PI) * 12) + 1;
      var sw = D.sway(t, 1.8 + k * 0.15, 1, k);
      R(ctx, ox + lx + sw, ly, 1, 2, K.post);
      R(ctx, ox + lx - 3 + sw, ly + 2, 7, 6, k % 2 ? K.link : K.bot);
      R(ctx, ox + lx - 1 + sw, ly + 4, 3, 2, K.lamp);
    }
  }

  // The long-tail boat on Khlong Saen Saep, passing right to left.
  function boat(ctx, K, t, ox) {
    var x = ox + 700 - ((t * 16) % 860), y = 130;
    D.poly(ctx, [x, y - 6, x + 6, y, x + 70, y, x + 74, y - 6], '#6a3a2a');
    R(ctx, x + 4, y - 7, 68, 2, '#8a5a3a');
    R(ctx, x + 14, y - 22, 46, 3, K.link);
    R(ctx, x + 16, y - 19, 2, 12, K.ink); R(ctx, x + 56, y - 19, 2, 12, K.ink);
    for (var k = 0; k < 5; k++) {
      R(ctx, x + 21 + k * 7, y - 14, 5, 6, k % 2 ? K.bot : K.sheet);
      R(ctx, x + 22 + k * 7, y - 18, 3, 4, '#e8b48e');
    }
    // the long tail and its spray
    R(ctx, x + 74, y - 8, 16, 1, K.ink);
    var f = Math.floor(t * 12) % 2;
    R(ctx, x + 90, y - 9 - f, 3, 3, K.waterL);
    R(ctx, x + 93 + f, y - 6, 4, 1, K.waterL);
  }

  function ripples(ctx, K, t, ox) {
    for (var i = 0; i < 9; i++) {
      var x = ox + ((i * 83 + t * 6) % 720) - 40;
      R(ctx, x, 124 + (i % 3) * 4, 10, 1, K.waterL);
    }
  }

  TM.sets.define('b7', {
    label: { paper: '#2A1E24', corp: '#1d2a36', term: '#e0cfa6' },
    caption: { paper: '#2A1E24', corp: '#1d2a36', term: '#efe3c4' },
    captionShadow: { paper: '#FCEEF2', corp: '#eef3f6', term: '#1c120a' },
    captionPlate: { paper: '', corp: '', term: '#1c120a' },
    greet: '#5A3DA6',
    tile: TM.looks.tile('term'),
    palette: function (look) { return TM.looks.extend(look, EXTRAS); },
    dress: true,
    layers: function () {
      return [
        { factor: 0, draw: sky },
        { factor: 0.03, draw: letters, after: function (ctx, env, K, ox) {
          lanterns(ctx, K, env.t || 0, ox);
          pig(ctx, K, env.t || 0, ox);
          if (env.bleed && env.bleed.namesOnBoard) namesBoard(ctx, K, ox);
        } },
        { factor: 0.05, draw: quay, after: function (ctx, env, K, ox) {
          ripples(ctx, K, env.t || 0, ox);
          boat(ctx, K, env.t || 0, ox);
          R(ctx, ox - 40, 136, 720, 2, K.sheet); // the boat slides behind the quay edge
          if (env.bleed && env.bleed.themeSwap) gapSign(ctx, ox);
          TM.crowd.draw(ctx, 192 + ox, 146, 7, env, { top: K.sheet, edge: K.link, cloth: K.sheet, leg: K.ink });
        } }
      ];
    },
    // The quay lamps' glow, flickering.
    frontLayers: function () {
      return [{ factor: 0.05, after: function (ctx, env, K, ox) {
        for (var i = 0; i < POSTS.length; i++) {
          var flick = Math.floor((env.t || 0) * 7 + i * 3) % 5 === 0 ? 0.18 : 0.24;
          D.glow(ctx, ox + POSTS[i] + 1, 101, 12, K.lamp, flick);
        }
      } }];
    }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

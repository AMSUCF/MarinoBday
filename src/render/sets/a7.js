(function (root) { var TM = root.TM = root.TM || {};

  // Memory A, scene 7: from Old Montreal into Chinatown in the low sun.
  // Layers, back to front: the evening sky and the low sun; Notre-Dame's two
  // towers and the far roofs; the river glimpse with the green bridge and a
  // white boat going by; the Bonsecours chapel (green copper spire, gold
  // statue, red doors open on the ship models hanging inside) on the left and
  // Chinatown on the right (red-framed brick, a stone corner building, a
  // yellow sign, red lantern strings, the Mrs. Wobbles poster); then the
  // street with the hat stall under its tarp. In front: low sun rays and dust.

  var SKY = '#8cb8dc', SKY_M = '#f0c98f', SKY_L = '#f6a96a', SUN = '#fff1c4', GOLD = '#ffd36a';
  var STONE = '#d9b993', STONE_S = '#9c8270', WIN = '#3e3a48', COPPER = '#5fae8e', COPPER_D = '#3f7f6a';
  var RED = '#c43a2e', BRICK = '#9a4a38', RIVER = '#3e6f9a', RIVER_L = '#8fb8d0', TARP = '#b8ad9c', WHITE = '#f4ead8';
  var DARK = '#2a2430';

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  // Text centred on cx.
  function centred(c, str, cx, y, color) { TM.font.text(c, str, cx - Math.floor(TM.font.width(str, 1) / 2), y, color, 1); }
  // Per-frame positions, kept out of the draw calls.
  var SPANS = [[430, 650, 10]];
  var STROLLERS = [[470, 8, '#4f7fb8', '#1f1a1a'], [620, -6, '#e8e0d0', '#8a5a30'], [300, 5, '#c0504d', '#3a2a22']];


  function sky(c) {
    R(c, 0, 0, 640, 176, SKY);
    R(c, 0, 52, 640, 30, SKY_M);
    R(c, 0, 82, 640, 94, SKY_L);
    D.alpha(c, 0.35, function () { D.disc(c, 362, 92, 26, SUN); });
    D.alpha(c, 0.5, function () { D.disc(c, 362, 92, 16, SUN); });
    D.disc(c, 362, 92, 9, SUN);
  }

  // Notre-Dame's towers and the far roofs, in shadow against the sky.
  function far(c) {
    var FAR = '#b48a86';
    R(c, -40, 104, 720, 60, FAR);
    var DEEP = '#8e6a6c', LIT = '#d6ae9a';
    function lancet(x, y, w, h) {
      R(c, x, y, w, h, DEEP);
      D.poly(c, [x, y, x + w / 2, y - w, x + w, y], DEEP);
    }
    function tower(x, w, top) {
      R(c, x, top, w, 130, FAR);
      R(c, x + w - 3, top, 3, 130, LIT);
      for (var k = 0; k < w; k += 6) R(c, x + k, top - 4, 3, 4, FAR);
      D.poly(c, [x - 2, top, x + 1, top - 12, x + 4, top], FAR);
      D.poly(c, [x + w - 4, top, x + w - 1, top - 12, x + w + 2, top], LIT);
      R(c, x - 2, top + 16, w + 4, 2, LIT);
      lancet(x + 6, top + 28, 6, 18);
      lancet(x + w - 12, top + 28, 6, 18);
      D.disc(c, x + w / 2, top + 64, 6, DEEP);
      D.disc(c, x + w / 2, top + 64, 2, FAR);
      R(c, x - 2, top + 76, w + 4, 2, LIT);
    }
    tower(18, 30, 26);
    tower(96, 30, 30);
    R(c, 46, 62, 52, 60, FAR);
    for (var k = 0; k < 48; k += 8) R(c, 48 + k, 58, 4, 4, FAR);
    R(c, 70, 48, 2, 10, FAR); R(c, 67, 51, 8, 2, FAR);
    lancet(58, 84, 8, 22); lancet(80, 84, 8, 22);
    R(c, 220, 96, 60, 20, FAR);
    R(c, 470, 92, 50, 20, FAR);
    R(c, 560, 84, 30, 30, FAR);
  }

  // The river between the old town and Chinatown: bridge, far shore, water.
  function river(c) {
    var x0 = 268, x1 = 440;
    R(c, x0, 116, x1 - x0, 44, RIVER);
    R(c, x0, 112, x1 - x0, 5, COPPER_D);
    for (var x = x0; x < x1; x += 8) R(c, x, 108 + ((x / 8) % 3), 6, 5, COPPER_D);
    // the green bridge, far off down the river: thin, small and hazy
    var BR = '#86ad98';
    R(c, x0, 105, x1 - x0, 1, BR);
    for (x = x0; x < x1; x += 8) {
      R(c, x, 100, 1, 5, BR);
      R(c, x + 1, 101, 2, 1, BR); R(c, x + 3, 102, 2, 1, BR); R(c, x + 5, 103, 2, 1, BR);
    }
    R(c, x0, 99, x1 - x0, 1, BR);
    D.poly(c, [330, 99, 345, 90, 360, 99], BR);
    R(c, 344, 90, 2, 10, BR);
    R(c, 310, 106, 3, 6, COPPER_D);
    R(c, 380, 106, 3, 6, COPPER_D);
    // sun on the water
    R(c, 350, 120, 24, 2, SUN);
    R(c, 344, 126, 34, 2, GOLD);
    R(c, 352, 132, 20, 1, GOLD);
  }

  // The Bonsecours chapel on the left half.
  function chapel(c) {
    var x = 140;
    R(c, x, 70, 120, 92, STONE);
    D.poly(c, [x - 2, 72, x + 60, 40, x + 122, 72], STONE_S);
    D.poly(c, [x + 8, 72, x + 60, 46, x + 112, 72], STONE);
    // the tower and the green copper spire
    R(c, x + 44, 28, 32, 44, STONE_S);
    R(c, x + 46, 30, 28, 40, '#b8a08c');
    R(c, x + 48, 18, 24, 12, COPPER);
    for (var k = 0; k < 4; k++) R(c, x + 50 + k * 6, 21, 3, 6, COPPER_D);
    D.poly(c, [x + 48, 18, x + 60, -10, x + 72, 18], COPPER);
    D.poly(c, [x + 60, -10, x + 60, 18, x + 72, 18], COPPER_D);
    // side bell towers
    R(c, x + 4, 50, 16, 24, '#e6d2b6');
    D.poly(c, [x + 4, 50, x + 12, 34, x + 20, 50], '#e6d2b6');
    R(c, x + 100, 50, 16, 24, '#e6d2b6');
    D.poly(c, [x + 100, 50, x + 108, 34, x + 116, 50], '#e6d2b6');
    R(c, x + 9, 56, 6, 10, WIN);
    R(c, x + 105, 56, 6, 10, WIN);
    // round windows and the gold statue in its arch
    D.disc(c, x + 26, 92, 6, STONE_S); D.disc(c, x + 26, 92, 4, WIN);
    D.disc(c, x + 94, 92, 6, STONE_S); D.disc(c, x + 94, 92, 4, WIN);
    R(c, x + 52, 74, 16, 26, STONE_S);
    D.disc(c, x + 60, 74, 8, STONE_S);
    R(c, x + 54, 76, 12, 24, WIN);
    R(c, x + 57, 78, 6, 16, GOLD);
    R(c, x + 58, 75, 4, 4, GOLD);
    R(c, x + 55, 92, 10, 3, GOLD);
    // pediment over the door
    D.poly(c, [x + 36, 112, x + 60, 100, x + 84, 112], STONE_S);
    // the open red doors with the lit interior
    R(c, x + 44, 116, 32, 46, RED);
    D.disc(c, x + 60, 116, 16, RED);
    R(c, x + 50, 112, 20, 50, '#ffcf7a');
    D.disc(c, x + 60, 114, 10, '#ffcf7a');
    R(c, x + 44, 120, 6, 40, '#8c2620');
    R(c, x + 70, 120, 6, 40, '#8c2620');
    // stone courses
    for (var y = 80; y < 160; y += 10) { R(c, x, y, 36, 1, STONE_S); R(c, x + 84, y, 36, 1, STONE_S); }
    // the street sign
    R(c, x + 118, 104, 2, 4, DARK);
    R(c, x + 86, 108, 66, 20, '#7a2a3a');
    var rue = TM.font.wrap(P.rueSaintPaul, 60, 1);
    for (var n = 0; n < rue.length; n++) centred(c, rue[n], x + 119, 110 + n * 9, WHITE);
  }

  // Chinatown on the right half.
  function chinatown(c) {
    // red-framed brick building with block lettering high up, as in the photo
    R(c, 440, 32, 122, 130, BRICK);
    for (var y = 36; y < 160; y += 4) for (var x = 440 + (y % 8 === 0 ? 0 : 4); x < 562; x += 8) R(c, x, y, 1, 1, '#844030');
    centred(c, 'GOLDEN', 501, 36, STONE);
    centred(c, 'GAP', 501, 46, STONE);
    // the Mrs. Wobbles poster
    var lines = TM.font.wrap(P.wobbles, 100, 1), px = 448, py = 58, ph = lines.length * 9 + 8;
    R(c, px, py, 106, ph, '#f6e7c8');
    R(c, px, py, 106, 2, '#f08a2a');
    for (var k = 0; k < lines.length; k++) TM.font.text(c, lines[k], px + 3, py + 5 + k * 9, '#6a2a1a', 1);
    var hx = px + 60, hy = py + ph - 2;
    D.disc(c, hx, hy - 6, 5, '#f08a2a');
    R(c, hx - 7, hy - 6, 15, 6, '#f08a2a');
    D.poly(c, [hx - 9, hy - 6, hx, hy - 12, hx + 9, hy - 6], '#3f7f3a');
    R(c, hx - 1, hy - 4, 3, 4, DARK);
    R(c, hx + 4, hy - 5, 2, 2, '#ffe08a');
    D.disc(c, hx + 22, hy - 5, 4, '#f08a2a');
    R(c, hx + 22, hy - 10, 2, 2, '#3f7f3a');
    // red-framed windows below
    R(c, 450, 104, 102, 28, RED);
    R(c, 452, 106, 98, 24, WIN);
    R(c, 484, 106, 2, 24, RED); R(c, 518, 106, 2, 24, RED);
    for (k = 0; k < 3; k++) R(c, 458 + k * 34, 112, 8, 4, '#5a5a6a');
    // the grey stone corner building
    R(c, 562, 24, 100, 138, '#c9c2b6');
    R(c, 558, 20, 108, 5, DARK);
    for (k = 0; k < 9; k++) R(c, 562 + k * 12, 25, 6, 3, '#8a8478');
    for (var r = 0; r < 2; r++) {
      for (k = 0; k < 2; k++) {
        R(c, 578 + k * 36, 36 + r * 34, 14, 20, '#6a4a3a');
        R(c, 580 + k * 36, 38 + r * 34, 10, 16, '#a9c6d6');
        R(c, 580 + k * 36, 46 + r * 34, 10, 1, '#6a4a3a');
        R(c, 576 + k * 36, 56 + r * 34, 18, 2, '#8a8478');
      }
    }
    R(c, 590, 53, 4, 3, '#f2c230');
    // yellow vertical sign
    R(c, 556, 48, 14, 60, '#f2c230');
    R(c, 556, 48, 14, 2, RED); R(c, 556, 106, 14, 2, RED);
    var sign = 'HATS';
    for (k = 0; k < sign.length; k++) TM.font.text(c, sign.charAt(k), 561, 54 + k * 12, RED, 1);
  }

  // The street: pavement behind the playfield, hat stall, bollards.
  function street(c) {
    R(c, -40, 150, 720, 10, '#b08a72');
    for (var x = -40; x < 680; x += 18) R(c, x, 150, 1, 10, '#9a7462');
    // the hat stall under a slumped tarp
    var sx = 580;
    R(c, sx, 112, 2, 48, DARK);
    R(c, sx + 56, 112, 2, 48, DARK);
    D.poly(c, [sx - 10, 116, sx + 4, 100, sx + 30, 104, sx + 56, 96, sx + 70, 114, sx + 50, 110, sx + 28, 116, sx + 8, 112], TARP);
    D.poly(c, [sx + 4, 100, sx + 30, 104, sx + 28, 116, sx + 8, 112], '#a39886');
    R(c, sx + 2, 132, 54, 28, '#6a4a3a');
    R(c, sx + 2, 132, 54, 3, '#8a6a4a');
    // stacks of straw fedoras on the stall
    for (var k = 0; k < 3; k++) {
      for (var j = 0; j < 2; j++) TM.figures.hat(c, sx + 12 + k * 16, 132 - j * 5);
    }
    R(c, sx + 6, 118, 46, 1, DARK);
    for (k = 0; k < 4; k++) TM.figures.hat(c, sx + 12 + k * 11, 126);
  }

  // Sun rays, recorded once at low alpha.
  function rays(c) {
    D.alpha(c, 0.07, function () {
      D.poly(c, [362, 92, 120, 176, 190, 176], SUN);
      D.poly(c, [362, 92, 250, 176, 300, 176], SUN);
      D.poly(c, [362, 92, 560, 176, 620, 176], SUN);
    });
  }


  function birds(ctx, t) {
    for (var i = 0; i < 4; i++) {
      var x = ((t * (14 + i * 3) + i * 170) % 760) - 60, y = 40 + i * 7 + D.sway(t, 1.5, 2, i);
      var up = Math.floor(t * 5 + i) % 2;
      R(ctx, x - 3, y - up, 3, 1, DARK);
      R(ctx, x + 1, y - up, 3, 1, DARK);
      R(ctx, x, y + 1 - up, 1, 1, DARK);
    }
  }

  function boat(ctx, t, ox) {
    var x = ox + 440 - ((t * 9) % 220), y = 140;
    R(ctx, x, y, 26, 4, WHITE);
    R(ctx, x + 2, y + 4, 22, 2, '#c9c2b6');
    R(ctx, x + 6, y - 5, 12, 5, WHITE);
    R(ctx, x + 8, y - 4, 8, 2, RIVER);
    R(ctx, x + 26, y + 4, 10, 1, RIVER_L);
    R(ctx, x + 30, y + 2, 8, 1, RIVER_L);
    R(ctx, x + 34, y + 5, 6, 1, RIVER_L);
  }

  // Ship models hanging inside the chapel door, swinging slightly.
  function ships(ctx, t, ox) {
    var x = ox + 200, s = D.sway(t, 1.2, 1, 0);
    R(ctx, x - 6, 112, 1, 10, '#b07a3a');
    R(ctx, x + 6, 112, 1, 8, '#b07a3a');
    R(ctx, x - 10 + s, 122, 10, 3, '#8a4a2a');
    R(ctx, x - 8 + s, 125, 6, 1, '#8a4a2a');
    R(ctx, x - 6 + s, 116, 1, 6, WHITE);
    R(ctx, x + 2 - s, 120, 9, 3, '#7a3a2a');
    R(ctx, x + 6 - s, 115, 1, 5, WHITE);
    D.glow(ctx, x, 118, 8, '#ffe8a8', 0.25);
  }

  // Strings of red lanterns across the Chinatown street, swaying.
  function lanterns(ctx, t, ox) {
    var spans = SPANS;
    for (var s = 0; s < spans.length; s++) {
      var a = spans[s][0], b = spans[s][1], y0 = spans[s][2];
      for (var x = a; x < b; x += 4) {
        var u = (x - a) / (b - a);
        R(ctx, ox + x, Math.round(y0 + Math.sin(u * Math.PI) * 8), 4, 1, DARK);
      }
      for (var k = 0; k < 7; k++) {
        var lx = a + 14 + k * 30, u2 = (lx - a) / (b - a), ly = Math.round(y0 + Math.sin(u2 * Math.PI) * 8) + 2;
        var sw = D.sway(t, 2 + k * 0.2, 1, k);
        R(ctx, ox + lx + sw, ly, 1, 2, DARK);
        R(ctx, ox + lx - 3 + sw, ly + 2, 7, 7, RED);
        R(ctx, ox + lx - 2 + sw, ly + 1, 5, 1, GOLD);
        R(ctx, ox + lx - 2 + sw, ly + 9, 5, 1, GOLD);
        R(ctx, ox + lx - 1 + sw, ly + 4, 1, 3, '#e86a4a');
      }
    }
  }

  // The ARRÊT sign by the chapel.
  function stopSign(ctx) {
    var x = 120, y = 104;
    R(ctx, x, y + 20, 2, 28, DARK);
    D.poly(ctx, [x - 11, y, x + 13, y, x + 19, y + 6, x + 19, y + 16, x + 13, y + 22, x - 11, y + 22, x - 17, y + 16, x - 17, y + 6], WHITE);
    D.poly(ctx, [x - 10, y + 1, x + 12, y + 1, x + 18, y + 7, x + 18, y + 15, x + 12, y + 21, x - 10, y + 21, x - 16, y + 15, x - 16, y + 7], RED);
    centred(ctx, P.arret, x + 1, y + 8, WHITE);
  }

  // People strolling in Chinatown, and a flower bed by the chapel.
  function strollers(ctx, t, ox) {
    var list = STROLLERS;
    for (var i = 0; i < list.length; i++) {
      var p = list[i], x = Math.round(ox + ((p[0] + t * p[1]) % 760 + 760) % 760 - 60), y = 152, step = Math.floor(t * 5 + i) % 2;
      R(ctx, x - 2, y - 15, 5, 5, '#e8b48e');
      R(ctx, x - 2, y - 16, 5, 2, p[3]);
      R(ctx, x - 3, y - 10, 7, 7, p[2]);
      R(ctx, x - 2 + step, y - 3, 2, 3, DARK);
      R(ctx, x + 1 - step, y - 3, 2, 3, DARK);
      if (i === 0) R(ctx, x + 4, y - 9, 3, 5, RED);
    }
  }

  function flowers(c) {
    R(c, 262, 146, 40, 6, '#5a5a62');
    R(c, 262, 146, 40, 1, '#8a8a92');
    for (var k = 0; k < 9; k++) {
      R(c, 264 + k * 4, 141 + (k % 2), 3, 5, COPPER_D);
      R(c, 264 + k * 4, 139 + (k % 2), 3, 3, [RED, GOLD, WHITE, '#e86a9a'][k % 4]);
    }
  }

  // Crossings. env.bleed.pigSignInA: a round shop sign with the Journal's
  // upside-down pig on the brick building, right of its lettering.
  // env.bleed.themeSwap: a small banner in the other conference's colours,
  // "Adapt | abilities", hung across Notre-Dame's front and right tower (in
  // the far layer's haze), where the finale's photo frame (x 64-576) keeps
  // it whole.
  function pigSign(ctx, ox) {
    var x = ox + 540, y = 46;
    R(ctx, x - 1, y - 10, 3, 2, DARK);
    TM.bleed.pig(ctx, x, y, DARK, WHITE);
  }
  var THEME = null;   // the banner's lines, wrapped once
  function themeBanner(ctx, ox) {
    if (!THEME) THEME = TM.font.wrap(P.theme, 56, 1);
    var x = ox + 70, y = 52, w = 60, h = THEME.length * 9 + 5;
    R(ctx, x, y, w, h, '#4a62a0');
    R(ctx, x, y, w, 1, '#e8a070'); R(ctx, x, y + h - 1, w, 1, '#e8a070');
    for (var k = 0; k < THEME.length; k++) centred(ctx, THEME[k], x + w / 2, y + 3 + k * 9, '#ffbcd8');
  }

  // Where a stroller's head is, for a line borrowed from B (the view shows
  // it over them). The stroller is picked from where they all were at
  // pickT (the game clock when the line began), so the line stays with one
  // of them: the first then in view, or else the one nearest the middle.
  function strollerX(p, t) { return ((p[0] + t * p[1]) % 760 + 760) % 760 - 60; }
  var AT = { x: 0, top: 136 };
  function bystander(env, pickT) {
    var t = env.t || 0, at = pickT === undefined ? t : pickT, pick = 0, best = Infinity;
    for (var i = 0; i < STROLLERS.length; i++) {
      var x0 = strollerX(STROLLERS[i], at);
      if (x0 > 30 && x0 < 610) { pick = i; break; }
      if (Math.abs(x0 - 320) < best) { best = Math.abs(x0 - 320); pick = i; }
    }
    AT.x = Math.round(D.shift(env.markX, 0.065) + strollerX(STROLLERS[pick], t));
    return AT;
  }

  function motes(ctx, env) {
    var t = env.t || 0;
    for (var i = 0; i < 8; i++) {
      var p = (t * 0.05 + i / 8) % 1;
      R(ctx, 80 + i * 66 + D.sway(t, 0.8, 6, i), 150 - p * 120, 1, 1, SUN);
    }
  }

  var set = TM.sets.define('a7', {
    label: '#2a2430', caption: '#ffffff', captionShadow: '#2a2430', greet: '#fff1c4',
    tile: {
      solid: '#4a3a40', top: '#f0b070', seam: '#3c2e34', oneWay: '#2f6d5a', oneTop: '#8fe0b8',
      shadow: '#1a1418', ball: RED, ballHi: '#ffd0c0', pit: '#120c10', pitEdge: '#3c2e34'
    },
    layers: function () {
      return [
        { factor: 0, draw: sky, after: function (ctx, env) { birds(ctx, env.t || 0); } },
        { factor: 0.012, draw: far, after: function (ctx, env, K, ox) { if (env.bleed && env.bleed.themeSwap) themeBanner(ctx, ox); } },
        { factor: 0.025, draw: river, after: function (ctx, env, K, ox) {
          var t = env.t || 0;
          boat(ctx, t, ox);
          // water glints flicker
          if (Math.floor(t * 3) % 2) R(ctx, ox + 340, 138, 6, 1, SUN); else R(ctx, ox + 372, 136, 5, 1, SUN);
        } },
        { factor: 0.045, draw: chapel, after: function (ctx, env, K, ox) { ships(ctx, env.t || 0, ox); } },
        { factor: 0.045, draw: chinatown, after: function (ctx, env, K, ox) {
          lanterns(ctx, env.t || 0, ox);
          if (env.bleed && env.bleed.pigSignInA) pigSign(ctx, ox);
        } },
        { factor: 0.065, draw: function (c) { street(c); flowers(c); stopSign(c); },
          after: function (ctx, env, K, ox) { strollers(ctx, env.t || 0, ox); } }
      ];
    },
    // Low sun rays and rising dust.
    frontLayers: function () { return [{ factor: 0, draw: rays, after: motes }]; }
  });
  set.bystander = bystander;
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

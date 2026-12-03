(function (root) { var TM = root.TM = root.TM || {};

  // Memory A, scene 1: Place Jacques-Cartier on an August morning. Layers,
  // back to front: sky and sun; a hazy skyline with the market dome; the
  // stone and brick facades round the square with Nelson's column; the
  // square itself (green kiosks, blue umbrellas, a cafe terrace with the
  // background table, a calèche going by); the big tree and its bench.
  // In front: falling leaves and sun shafts through the tree.

  var SKY = '#86cdf2', SKY_L = '#b7e2f6', HAZE = '#a3c4d4', WHITE = '#f7f1e3';
  var STONE = '#d9d0bc', STONE_S = '#ada593', WIN = '#4a5664', BRICK = '#b24e3c';
  var COPPER = '#6aae94', LEAF_D = '#2c6a3b', LEAF = '#4a9443', LEAF_L = '#86c45a';
  var TRUNK = '#5a3f2e', KIOSK = '#2a6a4c', UMB = '#3b62a6', RED = '#cf3b31', GOLD = '#ffe39a';

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  // Per-frame positions, kept out of the draw calls.
  var CLOUDS = [[40, 30, 1], [300, 18, 0.7], [520, 46, 1.2]];
  var UMBRELLAS = [214, 290];
  var PIGEONS = [236, 252, 468, 560, 586];


  function windows(c, x0, y0, cols, rows, dx, dy, w, h) {
    for (var r = 0; r < rows; r++) {
      for (var k = 0; k < cols; k++) {
        var x = x0 + k * dx, y = y0 + r * dy;
        R(c, x - 1, y - 1, w + 2, 1, STONE_S);
        R(c, x, y, w, h, WIN);
        R(c, x + Math.floor(w / 2), y, 1, h, STONE_S);
        R(c, x - 1, y + h, w + 2, 1, WHITE);
      }
    }
  }

  function sky(c) {
    R(c, 0, 0, 640, 176, SKY);
    R(c, 0, 64, 640, 112, SKY_L);
    D.alpha(c, 0.35, function () { D.disc(c, 604, 26, 17, GOLD); });
    D.disc(c, 604, 26, 8, '#fff6d6');
  }

  // Hazy far skyline: the market's dome, roofs, a far tower.
  function far(c) {
    R(c, -40, 92, 720, 70, HAZE);
    R(c, 10, 74, 120, 30, HAZE);
    D.disc(c, 70, 72, 18, HAZE);
    R(c, 68, 48, 4, 8, HAZE);
    R(c, 160, 80, 70, 20, HAZE);
    R(c, 280, 70, 40, 30, HAZE);
    R(c, 292, 56, 16, 16, HAZE);
    D.poly(c, [292, 56, 300, 44, 308, 56], HAZE);
    R(c, 470, 78, 90, 20, HAZE);
    R(c, 600, 84, 80, 16, HAZE);
    for (var x = 20; x < 120; x += 10) R(c, x, 80, 4, 5, SKY_L);
    for (x = 166; x < 226; x += 9) R(c, x, 86, 3, 4, SKY_L);
  }

  function facades(c) {
    // left: brick, mostly behind the tree
    R(c, -40, 52, 170, 110, BRICK);
    R(c, -40, 48, 170, 4, STONE_S);
    windows(c, -26, 60, 6, 4, 26, 22, 7, 11);
    // a lower stone house with a copper mansard and dormers
    R(c, 130, 64, 120, 98, STONE);
    D.poly(c, [126, 66, 136, 52, 244, 52, 254, 66], COPPER);
    for (var x = 146; x < 240; x += 30) {
      R(c, x, 44, 10, 10, STONE);
      D.poly(c, [x - 2, 45, x + 5, 38, x + 12, 45], COPPER);
      R(c, x + 3, 46, 4, 6, WIN);
    }
    windows(c, 142, 74, 5, 3, 22, 24, 7, 12);
    // narrow red brick
    R(c, 250, 48, 56, 114, BRICK);
    R(c, 248, 44, 60, 4, STONE_S);
    windows(c, 258, 56, 3, 4, 16, 22, 7, 11);
    // stone block behind the column
    R(c, 306, 60, 114, 102, STONE_S);
    windows(c, 316, 70, 5, 3, 22, 24, 8, 12);
    // the grand stone building on the right with three dormers
    R(c, 420, 32, 260, 130, STONE);
    R(c, 416, 28, 268, 4, STONE_S);
    R(c, 420, 32, 260, 2, WHITE);
    D.poly(c, [420, 28, 430, 16, 680, 16, 680, 28], '#7f8a8f');
    for (x = 450; x < 680; x += 64) {
      R(c, x, 4, 20, 14, STONE);
      D.poly(c, [x - 3, 6, x + 10, -2, x + 23, 6], '#7f8a8f');
      R(c, x + 6, 7, 8, 9, WIN);
    }
    R(c, 420, 34, 260, 3, STONE_S);
    windows(c, 430, 42, 13, 4, 19, 18, 7, 10);
    // shopfronts along the bottom of the right building
    R(c, 420, 116, 260, 46, '#c9bfa8');
    for (x = 428; x < 680; x += 52) { R(c, x, 128, 30, 34, WIN); R(c, x + 2, 130, 26, 12, '#6f7f8c'); }
    // Nelson's column
    R(c, 376, 136, 22, 26, STONE);
    R(c, 374, 134, 26, 3, WHITE);
    R(c, 380, 120, 14, 14, STONE_S);
    R(c, 384, 38, 6, 82, STONE);
    R(c, 384, 38, 2, 82, WHITE);
    R(c, 382, 34, 10, 4, STONE_S);
    R(c, 385, 24, 4, 10, '#7f8a8f');
    R(c, 384, 21, 6, 3, '#7f8a8f');
    // the square's name on the grand building
    var name = TM.font.wrap(P.placeJC, 90, 1);
    R(c, 526, 92, 98, 19, '#7a2a3a');
    for (var n = 0; n < name.length; n++) TM.font.text(c, name[n], 526 + Math.floor((98 - TM.font.width(name[n], 1)) / 2), 93 + n * 9, WHITE, 1);
  }

  // The square: ground, kiosks, umbrellas, terrace, planters, lamp posts.
  function square(c) {
    R(c, -40, 140, 720, 22, '#c4bba6');
    for (var x = -40; x < 680; x += 14) R(c, x, 150 + ((x / 14) % 2) * 4, 1, 4, STONE_S);
    R(c, -40, 146, 720, 1, STONE_S);
    R(c, -40, 154, 720, 1, STONE_S);
    // the tree's shadow and the shade of the facades on the square
    R(c, -40, 144, 230, 16, '#aea58f');
    R(c, -40, 140, 720, 3, '#b3aa95');
    // the green kiosks
    for (var k = 0; k < 3; k++) {
      var kx = 160 + k * 62;
      R(c, kx, 118, 52, 34, KIOSK);
      D.poly(c, [kx - 4, 120, kx + 6, 108, kx + 46, 108, kx + 56, 120], LEAF_D);
      R(c, kx + 4, 124, 44, 16, '#20302a');
      for (var j = 0; j < 7; j++) R(c, kx + 6 + j * 6, 128 + (j % 2) * 5, 3, 4, j % 3 === 0 ? RED : j % 3 === 1 ? GOLD : WHITE);
      R(c, kx + 4, 141, 44, 2, LEAF_D);
    }
    var signs = ['GLACE', 'ÉRABLE', 'CRÊPES'];
    for (k = 0; k < 3; k++) {
      var sx = 160 + k * 62 + 26 - TM.font.width(signs[k], 1) / 2;
      R(c, sx - 3, 111, TM.font.width(signs[k], 1) + 6, 11, '#22262a');
      TM.font.text(c, signs[k], sx, 113, WHITE, 1);
    }
    // a print rack in front of the last kiosk
    R(c, 340, 124, 18, 26, '#22262a');
    for (j = 0; j < 6; j++) R(c, 342 + (j % 2) * 8, 126 + Math.floor(j / 2) * 8, 6, 6, j % 2 ? WHITE : STONE);
    // flower planters
    R(c, 566, 140, 50, 12, KIOSK);
    for (j = 0; j < 12; j++) { R(c, 568 + j * 4, 134 + (j % 3), 3, 6, LEAF); R(c, 568 + j * 4, 132 + (j % 3), 3, 3, [RED, GOLD, WHITE, RED][j % 4]); }
    R(c, 104, 142, 30, 10, KIOSK);
    for (j = 0; j < 7; j++) { R(c, 106 + j * 4, 136 + (j % 2), 3, 6, LEAF); R(c, 106 + j * 4, 134 + (j % 2), 3, 3, j % 2 ? GOLD : RED); }
    // lamp posts
    var lamps = [146, 418, 630];
    for (j = 0; j < lamps.length; j++) {
      var lx = lamps[j];
      R(c, lx, 108, 2, 44, '#262b30');
      R(c, lx - 2, 150, 6, 2, '#262b30');
      R(c, lx - 3, 100, 8, 8, '#262b30');
      R(c, lx - 2, 102, 6, 5, '#f2e6b8');
      R(c, lx - 1, 97, 4, 3, '#262b30');
      // a hanging basket of flowers
      R(c, lx + 2, 112, 6, 1, '#262b30');
      R(c, lx + 4, 113, 1, 3, '#262b30');
      D.disc(c, lx + 5, 119, 4, LEAF_D);
      R(c, lx + 2, 116, 2, 2, RED); R(c, lx + 6, 117, 2, 2, '#e86a9a'); R(c, lx + 4, 120, 2, 2, GOLD);
    }
    // cafe terrace under a red awning
    R(c, 440, 112, 108, 4, RED);
    D.poly(c, [436, 116, 552, 116, 548, 124, 440, 124], RED);
    for (x = 440; x < 548; x += 12) R(c, x, 116, 6, 8, WHITE);
    R(c, 442, 124, 2, 30, '#262b30');
    R(c, 544, 124, 2, 30, '#262b30');
    // flagpole
    R(c, 600, 60, 2, 92, '#e8e4dc');
    R(c, 599, 58, 4, 2, GOLD);
  }

  function tree(c) {
    // trunk and branches
    R(c, 60, 84, 12, 78, TRUNK);
    R(c, 56, 152, 20, 10, TRUNK);
    D.poly(c, [62, 96, 30, 62, 36, 58, 66, 90], TRUNK);
    D.poly(c, [70, 92, 112, 56, 116, 62, 72, 100], TRUNK);
    D.poly(c, [66, 86, 70, 40, 76, 40, 72, 88], TRUNK);
    // canopy: dark mass, mid clumps, light tips
    var clumps = [
      [-6, 58, 22], [28, 46, 20], [62, 40, 24], [98, 40, 24], [130, 54, 22], [154, 70, 16],
      [8, 80, 20], [40, 70, 22], [84, 68, 22], [118, 80, 18], [-14, 92, 14], [60, 86, 16]
    ];
    var i, k;
    for (i = 0; i < clumps.length; i++) D.disc(c, clumps[i][0], clumps[i][1], clumps[i][2], LEAF_D);
    for (i = 0; i < clumps.length; i++) D.disc(c, clumps[i][0] - 4, clumps[i][1] - 5, clumps[i][2] - 9, LEAF);
    for (i = 0; i < clumps.length; i++) {
      for (k = 0; k < 5; k++) {
        R(c, clumps[i][0] - 10 + ((k * 37 + i * 11) % 20), clumps[i][1] - 14 + ((k * 23 + i * 7) % 16), 3, 2, LEAF_L);
      }
    }
    // gaps of sky through the leaves
    var holes = [[30, 60], [74, 52], [104, 70], [10, 70], [130, 64]];
    for (i = 0; i < holes.length; i++) R(c, holes[i][0], holes[i][1], 3, 2, SKY_L);
    // a bench under the tree with someone reading the paper
    var bx = 74;
    R(c, bx, 142, 36, 2, TRUNK);
    R(c, bx, 147, 36, 2, TRUNK);
    R(c, bx + 2, 149, 2, 11, '#262b30');
    R(c, bx + 32, 149, 2, 11, '#262b30');
    R(c, bx + 8, 131, 9, 12, '#7d4b8a');
    R(c, bx + 10, 124, 6, 7, '#e8b48e');
    R(c, bx + 9, 123, 8, 3, '#9a9a98');
    R(c, bx + 16, 129, 12, 10, WHITE);
    for (k = 0; k < 4; k++) R(c, bx + 18, 131 + k * 2, 8, 1, STONE_S);
    R(c, bx + 8, 143, 9, 4, '#3a4a6a');
    R(c, bx + 12, 147, 3, 13, '#3a4a6a');
  }

  function clouds(ctx, t) {
    var list = CLOUDS;
    for (var i = 0; i < list.length; i++) {
      var x = ((list[i][0] + t * 3 * list[i][2]) % 760) - 60, y = list[i][1];
      R(ctx, x, y, 34, 6, WHITE);
      D.disc(ctx, x + 10, y, 6, WHITE);
      D.disc(ctx, x + 22, y - 2, 8, WHITE);
      R(ctx, x + 4, y + 5, 28, 1, SKY_L);
    }
  }

  // A cat on a windowsill of the brick building, tail swishing.
  function cat(ctx, ox, t) {
    var x = ox + 290, y = 111;
    R(ctx, x, y - 6, 8, 6, '#2a2226');
    R(ctx, x + 5, y - 9, 4, 4, '#2a2226');
    R(ctx, x + 5, y - 10, 1, 1, '#2a2226');
    R(ctx, x + 8, y - 10, 1, 1, '#2a2226');
    R(ctx, x + 6, y - 8, 1, 1, GOLD);
    var sw = D.sway(t, 2.2, 2, 0);
    R(ctx, x - 2, y - 3 + sw, 2, 4 - sw, '#2a2226');
  }

  function flag(ctx, ox, t) {
    for (var k = 0; k < 6; k++) {
      var y = 62 + D.sway(t, 5, 1, k * 0.9);
      R(ctx, ox + 602 + k * 4, y, 4, 14, UMB);
    }
    var y2 = 62 + D.sway(t, 5, 1, 2 * 0.9);
    R(ctx, ox + 602, y2 + 6, 24, 2, WHITE);
    R(ctx, ox + 611, y2, 2, 14, WHITE);
  }

  function umbrellas(ctx, ox, t) {
    var list = UMBRELLAS;
    for (var i = 0; i < list.length; i++) {
      var x = ox + list[i], f = D.sway(t, 3, 1, i * 2);
      R(ctx, x, 106, 2, 46, TRUNK);
      D.poly(ctx, [x - 20, 112, x - 10, 102, x + 12, 102, x + 22, 112], UMB);
      for (var k = 0; k < 5; k++) R(ctx, x - 19 + k * 9, 112, 5, 2 + (k % 2 ? f : 0), k % 2 ? UMB : WHITE);
      R(ctx, x - 6, 106, 14, 1, '#5d82c2');
    }
  }

  // The awning valance on the right building ripples.
  function awnings(ctx, ox, t) {
    for (var x = 430; x < 680; x += 52) {
      R(ctx, ox + x - 4, 118, 38, 6, RED);
      for (var k = 0; k < 6; k++) {
        R(ctx, ox + x - 4 + k * 6 + 1, 124, 4, 2 + Math.max(0, D.sway(t, 4, 1, k + x)), k % 2 ? RED : WHITE);
      }
    }
  }

  function walker(ctx, x, y, t, shirt, hair) {
    var step = Math.floor(t * 6) % 2;
    R(ctx, x - 2, y - 14, 5, 5, '#e8b48e');
    R(ctx, x - 2, y - 15, 5, 2, hair);
    R(ctx, x - 3, y - 9, 7, 6, shirt);
    R(ctx, x - 2 + step, y - 3, 2, 3, '#3a3a4a');
    R(ctx, x + 1 - step, y - 3, 2, 3, '#3a3a4a');
  }

  function caleche(ctx, x, t) {
    var y = 152, step = Math.floor(t * 4) % 2;
    // horse
    R(ctx, x + 24, y - 14, 16, 8, '#f1ead8');
    R(ctx, x + 38, y - 20, 5, 8, '#f1ead8');
    R(ctx, x + 41, y - 18, 5, 4, '#f1ead8');
    R(ctx, x + 37, y - 22, 3, 4, '#6a4a3a');
    R(ctx, x + 26 + step, y - 6, 2, 6, '#d8cfbd');
    R(ctx, x + 36 - step, y - 6, 2, 6, '#d8cfbd');
    R(ctx, x + 22, y - 13, 3, 6, '#d8cfbd');
    // carriage with red wheels and a driver
    R(ctx, x, y - 16, 24, 10, '#22262a');
    R(ctx, x + 2, y - 24, 10, 8, '#22262a');
    R(ctx, x + 4, y - 30, 5, 6, '#e8b48e');
    R(ctx, x + 3, y - 32, 7, 2, '#22262a');
    D.disc(ctx, x + 6, y - 4, 4, RED);
    D.disc(ctx, x + 19, y - 3, 3, RED);
    R(ctx, x + 6, y - 4, 1, 1, '#22262a');
    R(ctx, x + 19, y - 3, 1, 1, '#22262a');
  }

  // Pigeons on the pavement flap up out of Mark's way while he is close.
  function pigeons(ctx, markX, t) {
    var list = PIGEONS;
    for (var i = 0; i < list.length; i++) {
      var px = list[i], d = px - markX, near = Math.abs(d) < 34;
      var y = 160, x = px, flap = Math.floor(t * 12 + i) % 2;
      if (near) { y -= 10 + (i % 3) * 3; x += d > 0 ? 6 : -6; }
      var face = (Math.floor(t / 1.6 + i) % 2) ? 1 : -1;
      var peck = !near && ((t * 2 + i * 0.7) % 1.7) < 0.25 ? 2 : 0;
      R(ctx, x - 3, y - 4, 7, 4, '#8a8f9c');
      R(ctx, face > 0 ? x - 4 : x + 3, y - 4, 2, 2, '#6c7180'); // tail
      R(ctx, x + face * 3 - (face < 0 ? 2 : 0), y - 7 + peck, 3, 3, '#6c7180');
      R(ctx, x + face * 3 + (face > 0 ? 2 : -3), y - 6 + peck, 1, 1, '#e3a13a');
      if (near) R(ctx, x - 4, y - 7 - flap * 2, 9, 2, '#b8bcc6');
      else { R(ctx, x - 1, y, 1, 1, '#e3a13a'); R(ctx, x + 1, y, 1, 1, '#e3a13a'); }
    }
  }

  // Leaves drifting down out of the tree.
  function leaves(ctx, env) {
    var t = env.t || 0;
    for (var i = 0; i < 6; i++) {
      var p = (t * 0.12 + i / 6) % 1;
      var x = 20 + i * 34 + p * 140 + D.sway(t, 2 + i * 0.3, 5, i);
      var y = 40 + p * 120;
      R(ctx, x, y, 3, 2, i % 2 ? LEAF_L : LEAF);
      R(ctx, x + 1, y + 2, 1, 1, i % 2 ? LEAF : LEAF_D);
    }
  }

  TM.sets.define('a1', {
    label: '#1f3550', caption: '#ffffff', captionShadow: '#1f3550', greet: '#fff2b0',
    tile: {
      solid: '#59606a', top: '#d6ccb4', seam: '#4b515a', oneWay: '#9a6238', oneTop: '#f0b468',
      shadow: '#1e1a24', ball: RED, ballHi: '#ffd0c0', pit: '#120e16', pitEdge: '#3a3f48'
    },
    layers: function () {
      return [
        { factor: 0, draw: sky, after: function (ctx, env) { clouds(ctx, env.t || 0); } },
        { factor: 0.015, draw: far },
        { factor: 0.035, draw: facades, after: function (ctx, env, K, ox) { cat(ctx, ox, env.t || 0); awnings(ctx, ox, env.t || 0); } },
        { factor: 0.06, draw: square, after: function (ctx, env, K, ox) {
          var t = env.t || 0;
          flag(ctx, ox, t);
          umbrellas(ctx, ox, t);
          caleche(ctx, Math.round(((t * 12 + 200) % 820) - 90 + ox), t);
          walker(ctx, Math.round(ox + 380 + ((t * 9) % 120) - 60), 152, t, '#d89a3a', '#3a2a22');
          walker(ctx, Math.round(ox + 120 - ((t * 7) % 80) + 40), 154, t + 0.3, '#4f7fb8', '#d8c08a');
          TM.crowd.draw(ctx, 448 + ox, 142, 6, env, { top: '#d8b07a', edge: '#8a5530', leg: '#3a2a22' });
        } },
        { factor: 0.09, draw: tree, after: function (ctx, env, K, ox) {
          // a few clumps of the canopy stir
          for (var i = 0; i < 5; i++) R(ctx, ox + 14 + i * 28 + D.sway(env.t || 0, 1.4, 1, i * 1.3), 42 + (i % 2) * 16, 6, 3, LEAF_L);
        } },
        { factor: 0, after: function (ctx, env) { pigeons(ctx, env.markX, env.t || 0); } }
      ];
    },
    // Sun shafts through the tree, and falling leaves.
    frontLayers: function () {
      return [{
        factor: 0,
        draw: function (c) {
          D.lightCone(c, 120, 20, 40, 140, GOLD, 0.10);
          D.lightCone(c, 40, 40, 30, 120, GOLD, 0.08);
        },
        after: leaves
      }];
    }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

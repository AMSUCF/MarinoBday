(function (root) { var TM = root.TM = root.TM || {};

  // Memory A, scene 5: Sainte-Catherine at golden hour, under strings of pink
  // balls. Layers, back to front: the evening sky with the sun low at the
  // end of the street; the far towers and the street running off toward the
  // sun under its canopy of balls; the two buildings (the left one with
  // Anastasia's balcony and her QR-code quilt "Blocked Connections" hanging
  // as a banner over the Café Rebond, the right one with its balconies, a
  // record shop and the rainbow flag); the swaying strings of balls; the
  // street (the lamp post with the "Saint-André" sign, a terrasse, strollers,
  // a pigeon). The two bouncy balls hang on the low string that dips into
  // the street. In front: golden light from the sun and drifting motes.

  var SKY1 = '#7f8ed0', SKY2 = '#c39ac4', SKY3 = '#f4aa88', SKY4 = '#ffd38e', SUN = '#fff3c6';
  var FAR = '#a97a98', LEFT = '#6a5a6a', LEFT_L = '#7c6a7a', RIGHT = '#8a7480', RIGHT_D = '#6e5a66';
  var GOLD = '#ffcf7a', PINK = '#ff4f9a', PINK_D = '#d8468a', PINK_F = '#e88ab4', INK = '#2a2030';
  var PAVE = '#9a7470', WHITE = '#fff4e6', TEAL = '#3aa8a0', YELLOW = '#f2c230';
  var RAINBOW = ['#e8403a', '#f39a3a', '#f2d23a', '#4ab05a', '#3a6ad8', '#8a4ab8'];

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  function centred(c, str, cx, y, color) { TM.font.text(c, str, cx - Math.floor(TM.font.width(str, 1) / 2), y, color, 1); }

  var SUNX = 346, SUNY = 112;          // the sun at the end of the street
  var QX = 22, QY = 28;                // the quilt
  var LX = 344;                        // the lamp post with the street sign
  var FLAG = [420, 50];                // where the flag's pole meets the wall
  // Strings of balls across the street: [y at the ends, sag, spacing, radius, colour]
  var STRINGS = [[22, 8, 22, 2, PINK_F], [38, 12, 26, 3, PINK_D], [21, 22, 30, 3, PINK]];
  var STROLLERS = [[80, 9, '#3a6ad8', '#2a1a1a'], [520, -7, '#e8e0d0', '#c9a070'], [300, 6, '#4ab05a', '#5a3a2a']];

  function sky(c) {
    R(c, 0, 0, 640, 44, SKY1);
    R(c, 0, 44, 640, 30, SKY2);
    R(c, 0, 74, 640, 30, SKY3);
    R(c, 0, 104, 640, 72, SKY4);
    D.alpha(c, 0.35, function () { D.disc(c, SUNX, SUNY, 24, SUN); });
    D.alpha(c, 0.5, function () { D.disc(c, SUNX, SUNY, 15, SUN); });
    D.disc(c, SUNX, SUNY, 9, SUN);
    // pink-lit clouds
    R(c, 300, 52, 60, 6, '#f6c0c8'); R(c, 312, 48, 30, 4, '#f6c0c8'); R(c, 380, 70, 40, 4, '#ffd8c0');
  }

  // The far towers, and the street running off to the sun under its canopy.
  function far(c) {
    R(c, 276, 78, 20, 60, FAR); R(c, 300, 90, 16, 50, FAR); R(c, 382, 84, 24, 56, FAR); R(c, 404, 96, 14, 44, FAR);
    for (var y = 82; y < 136; y += 6) { R(c, 280, y, 2, 2, GOLD); R(c, 388, y + 3, 2, 2, GOLD); }
    // the street, narrowing toward the sun
    D.poly(c, [250, 160, 440, 160, 352, 124, 340, 124], PAVE);
    D.poly(c, [338, 160, 354, 160, 347, 124, 345, 124], '#b08884');
    // the far canopy: rows of dots shrinking toward the sun
    for (var r = 0; r < 7; r++) {
      var yy = 120 - r * 9, half = 14 + r * 14;
      for (var x = SUNX - half; x <= SUNX + half; x += 4 + r) R(c, x, yy + ((x >> 2) % 2), r > 3 ? 2 : 1, r > 3 ? 2 : 1, PINK_F);
    }
  }

  // The left building, Anastasia's balcony front, the quilt and the café.
  function left(c) {
    R(c, -20, 16, 292, 144, LEFT);
    R(c, -20, 16, 292, 3, LEFT_L);
    R(c, 268, 16, 4, 144, '#5a4a5a');
    // windows catching the gold
    for (var row = 0; row < 3; row++) {
      for (var k = 0; k < 4; k++) {
        var wx = 132 + k * 34, wy = 24 + row * 36;
        if (row === 1) continue; // the balcony floor
        R(c, wx, wy, 20, 24, '#3a3040');
        R(c, wx + 2, wy + 2, 16, 20, (k + row) % 3 ? '#e8b080' : GOLD);
        R(c, wx + 9, wy + 2, 2, 20, '#3a3040');
      }
    }
    // the balcony's back wall: a glass door, a planter of geraniums
    R(c, 210, 34, 18, 30, '#3a3040'); R(c, 212, 36, 14, 28, '#c89090');
    R(c, 154, 56, 22, 8, '#8a4a3a');
    for (k = 0; k < 5; k++) R(c, 156 + k * 4, 52 + (k % 2), 3, 3, k % 2 ? '#e8403a' : '#ff8a8a');
    // the quilt: QR blocks in patchwork, hung from a rod
    R(c, QX - 4, QY - 3, 94, 2, INK);
    var colours = [PINK, TEAL, YELLOW, '#8a4ab8', '#f39a3a'];
    for (var by = 0; by < 4; by++) {
      for (var bx = 0; bx < 4; bx++) {
        var x0 = QX + bx * 22, y0 = QY + by * 19;
        R(c, x0, y0, 22, 19, colours[(bx + by * 2) % colours.length]);
        R(c, x0 + 3, y0 + 3, 16, 13, WHITE);
        // finder squares and a scatter of modules
        R(c, x0 + 4, y0 + 4, 4, 4, INK); R(c, x0 + 14, y0 + 4, 4, 4, INK); R(c, x0 + 4, y0 + 11, 4, 4, INK);
        R(c, x0 + 5, y0 + 5, 2, 2, WHITE); R(c, x0 + 15, y0 + 5, 2, 2, WHITE); R(c, x0 + 5, y0 + 12, 2, 2, WHITE);
        for (var m = 0; m < 6; m++) R(c, x0 + 10 + ((m * 3 + bx) % 8), y0 + 9 + ((m * 5 + by) % 6), 2, 2, INK);
      }
    }
    for (k = 0; k < 5; k++) R(c, QX + k * 22 - 1, QY - 1, 2, 3, INK);
    var lw = TM.font.width(P.quilt, 1) + 8;
    R(c, QX + 44 - lw / 2, QY + 80, lw, 11, WHITE);
    R(c, QX + 44 - lw / 2, QY + 80, 2, 11, PINK);
    centred(c, P.quilt, QX + 45, QY + 82, INK);
    // the Café Rebond: a striped awning, the sign, the window
    R(c, 6, 124, 120, 36, '#3a3040');
    R(c, 10, 134, 112, 22, '#f2c88a');
    for (k = 0; k < 4; k++) R(c, 12 + k * 28, 136, 24, 18, k % 2 ? '#f6d8a0' : '#e8b070');
    for (k = 0; k < 10; k++) R(c, 4 + k * 12, 122, 12, 6, k % 2 ? WHITE : PINK);
    for (k = 0; k < 10; k++) R(c, 4 + k * 12 + 2, 128, 8, 2, k % 2 ? WHITE : PINK);
    var cw = TM.font.width(P.cafe, 1) + 6;
    R(c, 88 - cw / 2, 140, cw, 11, INK);
    centred(c, P.cafe, 88, 142, GOLD);
  }

  // The right building: balconies (the walkways), a record shop, more windows.
  function right(c) {
    R(c, 420, 8, 240, 152, RIGHT);
    R(c, 420, 8, 4, 152, GOLD);
    R(c, 424, 8, 2, 152, '#c89a7a');
    for (var row = 0; row < 2; row++) {
      for (var k = 0; k < 5; k++) {
        var wx = 436 + k * 40, wy = 20 + row * 48;
        R(c, wx, wy, 26, 30, RIGHT_D);
        R(c, wx + 2, wy + 2, 22, 26, k % 2 ? '#d8a8a0' : '#f0c090');
        R(c, wx + 2, wy + 14, 22, 1, RIGHT_D);
      }
    }
    // the record shop
    R(c, 432, 116, 136, 44, '#3a3040');
    R(c, 436, 128, 128, 28, '#6a5aa0');
    for (k = 0; k < 6; k++) { D.disc(c, 448 + k * 20, 142, 7, INK); D.disc(c, 448 + k * 20, 142, 2, k % 2 ? YELLOW : PINK); }
    var dw = TM.font.width(P.disquaire, 1) + 8;
    R(c, 500 - dw / 2, 116, dw, 11, YELLOW);
    centred(c, P.disquaire, 500, 118, INK);
  }

  // Strings of balls: catenary-ish curves across the whole street.
  function strings(ctx, t, ox, which) {
    var s = STRINGS[which], sway = D.sway(t, 0.9 + which * 0.2, 1, which);
    for (var x = -20; x < 660; x += s[2]) {
      var u = (x + 20) / 680, y = Math.round(s[0] + Math.sin(u * Math.PI) * s[1]) + sway;
      R(ctx, ox + x, y - s[3] - 2, 1, 2, '#f4e0e8');
      D.disc(ctx, ox + x, y, s[3], s[4]);
      if (s[3] > 2) R(ctx, ox + x - 1, y - 1, 1, 1, '#ffd0e4');
    }
    for (x = -20; x < 660; x += 8) {
      var v = (x + 20) / 680;
      R(ctx, ox + x, Math.round(s[0] + Math.sin(v * Math.PI) * s[1]) + sway - s[3] - 2, 8, 1, '#f4e0e8');
    }
  }

  // The low string that dips into the street and holds the bouncy balls.
  function lowString(c) {
    for (var x = 120; x < 420; x += 4) {
      var u = (x - 120) / 300, y = Math.round(100 + Math.sin(u * Math.PI) * 30);
      R(c, x, y, 4, 1, '#f4e0e8');
      if (x % 24 === 0 && (x < 248 || x > 296)) { D.disc(c, x, y + 4, 3, PINK_D); R(c, x - 1, y + 2, 1, 1, '#ffd0e4'); }
    }
  }

  // The lamp post and the Saint-André street sign; a terrasse by the café.
  function street(c) {
    R(c, -40, 150, 720, 10, PAVE);
    for (var x = -40; x < 680; x += 20) R(c, x, 150, 1, 10, '#8a6464');
    // lamp post
    R(c, LX, 78, 3, 72, INK);
    R(c, LX - 6, 74, 15, 4, INK);
    R(c, LX - 4, 78, 11, 3, GOLD);
    var sw = TM.font.width(P.saintAndre, 1) + 8;
    R(c, LX + 1 - sw / 2, 96, sw, 12, '#2a4a8a');
    R(c, LX + 2 - sw / 2, 97, sw - 2, 1, '#ffffff');
    centred(c, P.saintAndre, LX + 1, 99, '#ffffff');
    // terrasse: two bistro tables and chairs under the quilt
    for (var k = 0; k < 2; k++) {
      var tx = 150 + k * 56;
      R(c, tx - 8, 138, 16, 2, '#c8c0b8'); R(c, tx - 1, 140, 2, 10, INK); R(c, tx - 4, 149, 8, 1, INK);
      R(c, tx - 16, 140, 6, 2, '#c84a3a'); R(c, tx - 16, 142, 1, 8, '#c84a3a'); R(c, tx - 11, 136, 1, 14, '#c84a3a');
      R(c, tx - 4, 133, 3, 5, WHITE);
    }
  }

  // The rainbow flag ripples on its pole.
  function flag(ctx, t, ox) {
    var x0 = ox + FLAG[0], y0 = FLAG[1];
    R(ctx, x0 - 36, y0 + 1, 36, 2, INK);
    for (var i = 0; i < 9; i++) {
      var x = x0 - 36 + i * 4, dy = D.sway(t * 3, 1, 1, i * 0.8);
      for (var b = 0; b < RAINBOW.length; b++) R(ctx, x, y0 + 4 + b * 3 + dy, 4, 3, RAINBOW[b]);
    }
  }

  // People strolling on the far pavement.
  function strollers(ctx, t, ox) {
    for (var i = 0; i < STROLLERS.length; i++) {
      var p = STROLLERS[i], x = Math.round(ox + ((p[0] + t * p[1]) % 760 + 760) % 760 - 60), y = 152, step = Math.floor(t * 5 + i) % 2;
      R(ctx, x - 2, y - 17, 5, 5, '#e8b48e');
      R(ctx, x - 2, y - 18, 5, 2, p[3]);
      R(ctx, x - 3, y - 12, 7, 8, p[2]);
      R(ctx, x - 2 + step, y - 4, 2, 4, INK);
      R(ctx, x + 1 - step, y - 4, 2, 4, INK);
      if (i === 1) { R(ctx, x + 4, y - 11, 2, 6, PINK); }
    }
  }

  // A pigeon on the pavement that flaps off when Mark comes near.
  function pigeon(ctx, t, mx) {
    var x = 392, near = Math.abs(mx - x) < 48, up = near ? Math.min(30, Math.floor((t * 40) % 60)) : 0;
    var y = 156 - up, flap = near && Math.floor(t * 10) % 2;
    R(ctx, x, y - 4, 7, 4, '#8a8e9a');
    R(ctx, x + 6, y - 6, 3, 3, '#6a6e7a'); R(ctx, x + 9, y - 5, 1, 1, '#e0a040');
    if (near) R(ctx, x + 1, y - 6 - flap * 2, 5, 2, '#b0b4c0');
    else { R(ctx, x + 2, y, 1, 2, '#c06040'); R(ctx, x + 4, y, 1, 2, '#c06040'); }
  }

  // A crossing (env.bleed.pigSignInA): a round shop sign hung from a bracket
  // on the right building, beside the record shop, with the Journal's
  // upside-down pig on it.
  function pigSign(ctx, ox) {
    var x = ox + 604, y = 111;
    R(ctx, x - 9, 97, 2, 6, INK);
    R(ctx, x - 9, 100, 17, 1, INK);
    R(ctx, x - 3, 101, 1, 3, INK); R(ctx, x + 3, 101, 1, 3, INK);
    TM.bleed.pig(ctx, x, y, INK, WHITE);
  }

  // Where a stroller's head is, for a line borrowed from B (the view shows
  // it over them). The stroller is picked from where they all were at
  // pickT (the game clock when the line began), so the line stays with one
  // of them: the first then in view, or else the one nearest the middle.
  function strollerX(p, t) { return ((p[0] + t * p[1]) % 760 + 760) % 760 - 60; }
  var AT = { x: 0, top: 134 };
  function bystander(env, pickT) {
    var t = env.t || 0, at = pickT === undefined ? t : pickT, pick = 0, best = Infinity;
    for (var i = 0; i < STROLLERS.length; i++) {
      var x0 = strollerX(STROLLERS[i], at);
      if (x0 > 30 && x0 < 610) { pick = i; break; }
      if (Math.abs(x0 - 320) < best) { best = Math.abs(x0 - 320); pick = i; }
    }
    AT.x = Math.round(D.shift(env.markX, 0.05) + strollerX(STROLLERS[pick], t));
    return AT;
  }

  // The sun's light down the street.
  function rays(c) {
    D.alpha(c, 0.08, function () {
      D.poly(c, [SUNX, SUNY, 150, 176, 230, 176], SUN);
      D.poly(c, [SUNX, SUNY, 400, 176, 470, 176], SUN);
      D.poly(c, [SUNX, SUNY, 0, 120, 0, 150], SUN);
    });
  }
  // Motes in the light, and a glint on each bouncy ball now and then.
  function motes(ctx, env) {
    var t = env.t || 0;
    for (var i = 0; i < 8; i++) {
      var p = (t * 0.05 + i / 8) % 1;
      R(ctx, Math.round(SUNX - 160 + i * 44 + D.sway(t, 0.8, 5, i)), Math.round(150 - p * 120), 1, 1, SUN);
    }
    var s = env.strip;
    if (!s) return;
    var rows = s.level.tiles;
    for (var r = 0; r < rows.length; r++) {
      for (var c = 0; c < rows[r].length; c++) {
        if (rows[r][c] !== 'o') continue;
        if (Math.floor(t * 2 + c) % 4 === 0) { R(ctx, c * 16 + 11, r * 16 + 3, 1, 3, '#ffffff'); R(ctx, c * 16 + 10, r * 16 + 4, 3, 1, '#ffffff'); }
      }
    }
  }

  var set = TM.sets.define('a5', {
    label: '#2a2030', caption: '#ffffff', captionShadow: '#2a2030', greet: '#fff3c6',
    tile: {
      solid: '#5a4652', top: '#e0a080', seam: '#4a3844', oneWay: '#2e2632', oneTop: GOLD,
      shadow: '#1e1620', ball: PINK, ballHi: '#ffe0ee', pit: '#1a1218', pitEdge: '#4a3844'
    },
    layers: function () {
      return [
        { factor: 0, draw: sky },
        { factor: 0.012, draw: far, after: function (ctx, env, K, ox) { strings(ctx, env.t || 0, ox, 0); } },
        { factor: 0.03, draw: function (c) { left(c); right(c); }, after: function (ctx, env, K, ox) {
          var t = env.t || 0;
          flag(ctx, t, ox);
          if (env.bleed && env.bleed.pigSignInA) pigSign(ctx, ox);
          strings(ctx, t, ox, 1);
        } },
        { factor: 0.05, draw: street, after: function (ctx, env, K, ox) {
          var t = env.t || 0;
          strollers(ctx, t, ox);
          strings(ctx, t, ox, 2);
        } },
        { factor: 0, draw: lowString, after: function (ctx, env) { pigeon(ctx, env.t || 0, env.markX); } }
      ];
    },
    frontLayers: function () { return [{ factor: 0, draw: rays, after: motes }]; }
  });
  set.bystander = bystander;
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

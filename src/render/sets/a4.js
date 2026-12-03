(function (root) { var TM = root.TM = root.TM || {};

  // Memory A, scene 4: a conference room in afternoon light. Layers, back to
  // front: the cream wall under the ceiling panels, with sun patches from the
  // windows; the windows themselves, half-blinded, on Montreal roofs and a
  // pigeon on the sill; the wall's things (Deena's slide "Andromeda and
  // Eliza" on its pull-down screen, the schedule board with the four gap
  // titles, the clock, a plant); the audience on black chairs, heads turning;
  // the props on the conference table. In front: the projector's beam with
  // dust in it, the slanting sunlight, and the table painted over its tiles.

  var WALL = '#efe1c6', WALL_S = '#dcc8a4', WALL_D = '#c4ab84', CEIL = '#d8c9ad', LIGHT = '#fff6dc';
  var SUN = '#ffd98a', SKY = '#a9d3ee', ROOF = '#7f8c94', COPPER = '#6aa58a', RED = '#c8463c';
  var CHAIR = '#2e2a30', WOOD = '#c89a5c', WOOD_D = '#7a4e2c', INK = '#2a1e1a', BLUE = '#3a5a9a', GREEN = '#5a8a4a';

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  function centred(c, str, cx, y, color) { TM.font.text(c, str, cx - Math.floor(TM.font.width(str, 1) / 2), y, color, 1); }

  var SX = 100, SY = 16, SW = 136, SH = 44;   // the slide, above ELIZA in B
  var WX = 522, WY = 18, WW = 112, WH = 70;   // the windows
  var BX = 262, BY = 16, BW = 120;            // the schedule board
  var CX = 436, CY = 32;                      // the clock
  var LENS = [284, 136];                      // the projector on the table
  // Audience: x, hair, top, faces (1 right, -1 left), extra (0 none, 1 laptop, 2 cup, 3 hand up)
  var SEATS = [[40, '#3a2a22', '#4f7fb8', -1, 0], [70, '#c9c5bd', '#6a8f4e', -1, 2], [100, '#8a5a30', '#c0504d', -1, 1],
    [428, '#1f1a1a', '#e8e0d0', -1, 3], [460, '#d8b070', '#8a5aa0', -1, 0], [492, '#5a3a2a', '#4a6a8a', -1, 1], [540, '#2a2a2a', '#c08a3a', -1, 2]];

  // The wall, the ceiling and its panels, the wainscot, sun on the wall.
  function wall(c) {
    R(c, -20, 0, 680, 176, WALL);
    R(c, -20, 0, 680, 12, CEIL);
    R(c, -20, 12, 680, 2, WALL_D);
    // the panels start clear of the strip label in the top left
    for (var x = 100; x < 640; x += 120) { R(c, x, 3, 56, 6, LIGHT); R(c, x, 8, 56, 1, WALL_D); }
    R(c, -20, 118, 680, 32, WALL_S);
    R(c, -20, 118, 680, 2, WALL_D);
    for (x = 0; x < 660; x += 48) R(c, x, 122, 1, 26, WALL_D);
    R(c, -20, 150, 680, 10, '#8a6a58');
    R(c, -20, 150, 680, 1, '#a88a72');
    // afternoon sun falling through the windows onto the wall
    D.alpha(c, 0.22, function () {
      D.poly(c, [WX - 20, WY + 6, WX + 30, WY + 6, WX - 60, 150, WX - 150, 150], SUN);
      D.poly(c, [WX + 46, WY + 6, WX + 96, WY + 6, WX + 4, 150, WX - 86, 150], SUN);
    });
  }

  // The windows: sky, roofs and a copper dome outside, blinds half down.
  function windows(c) {
    R(c, WX - 4, WY - 4, WW + 8, WH + 8, '#f8f0e0');
    R(c, WX, WY, WW, WH, SKY);
    R(c, WX, WY + 44, WW, 26, ROOF);
    R(c, WX + 10, WY + 36, 22, 10, '#b8a898');
    D.poly(c, [WX + 50, WY + 44, WX + 62, WY + 30, WX + 74, WY + 44], COPPER);
    R(c, WX + 61, WY + 24, 2, 6, COPPER);
    R(c, WX + 82, WY + 32, 26, 14, '#d9c4a8');
    for (var k = 0; k < 4; k++) R(c, WX + 86 + k * 6, WY + 36, 3, 4, '#5a6a78');
    D.disc(c, WX + 96, WY + 12, 5, '#fff4c8');
    R(c, WX + 6, WY + 8, 16, 3, '#ffffff'); R(c, WX + 10, WY + 6, 8, 2, '#ffffff');
    // the blinds, down to a third, then the bars of the frame
    for (var y = WY; y < WY + 22; y += 3) R(c, WX, y, WW, 2, '#f4ead4');
    R(c, WX, WY + 22, WW, 1, WALL_D);
    R(c, WX + WW / 2 - 1, WY, 3, WH, '#f8f0e0');
    R(c, WX, WY + WH - 2, WW, 2, '#f8f0e0');
    R(c, WX - 6, WY + WH + 4, WW + 12, 3, WALL_D);
  }

  // Deena's slide, the schedule board, the clock face and a potted plant.
  function things(c) {
    // the pull-down screen and its bar
    R(c, SX - 6, SY - 4, SW + 12, 3, '#6a6a72');
    R(c, SX - 2, SY - 1, SW + 4, SH + 4, '#e2ddd0');
    R(c, SX, SY, SW, SH, LIGHT);
    centred(c, P.andromeda, SX + SW / 2, SY + 4, BLUE);
    R(c, SX + 18, SY + 13, SW - 36, 1, RED);
    // the galaxy on the left of the slide: a tilted spiral of dots
    var gx = SX + 30, gy = SY + 29;
    D.poly(c, [gx - 16, gy + 2, gx, gy - 6, gx + 16, gy - 2, gx, gy + 6], '#dde4f4');
    D.disc(c, gx, gy, 3, '#f6e7b0');
    for (var i = 0; i < 14; i++) {
      var a = i * 0.7, r = 3 + i;
      R(c, Math.round(gx + Math.cos(a) * r), Math.round(gy + Math.sin(a) * r * 0.4), 1, 1, i % 3 ? BLUE : '#8a6ac8');
    }
    // the chat on the right of the slide: two bubbles and a cursor
    var bx = SX + 74;
    R(c, bx, SY + 19, 46, 9, '#dde4f4');
    R(c, bx + 3, SY + 22, 28, 2, BLUE);
    R(c, bx + 10, SY + 31, 48, 9, '#f6dcd6');
    R(c, bx + 13, SY + 34, 22, 2, RED);
    R(c, SX + SW / 2 - 1, SY + SH + 3, 3, 4, '#6a6a72');
    // the schedule board
    var lines = [], k;
    for (k = 0; k < P.schedule.length; k++) {
      var w = TM.font.wrap(P.schedule[k], BW - 8, 1);
      for (var j = 0; j < w.length; j++) lines.push([j === 0 ? k : -1, w[j]]);
    }
    var bh = lines.length * 9 + 15;
    R(c, BX - 2, BY - 2, BW + 4, bh + 4, WOOD_D);
    R(c, BX, BY, BW, bh, '#fbf6ea');
    R(c, BX, BY, BW, 11, RED);
    centred(c, P.scheduleHead, BX + BW / 2, BY + 2, '#ffffff');
    for (k = 0; k < lines.length; k++) {
      var ly = BY + 14 + k * 9;
      if (lines[k][0] >= 0) { R(c, BX + 2, ly + 2, 2, 2, RED); if (k) R(c, BX + 4, ly - 1, BW - 8, 1, WALL_S); }
      TM.font.text(c, lines[k][1], BX + 5, ly, INK, 1);
    }
    // the clock
    D.disc(c, CX, CY, 9, INK);
    D.disc(c, CX, CY, 8, '#ffffff');
    for (k = 0; k < 4; k++) R(c, CX + [0, 6, 0, -7][k], CY + [-7, 0, 6, 0][k], 1, 1, INK);
    // a potted plant under the middle walkway
    var px = 232;
    R(c, px, 138, 14, 12, '#b86a3a');
    R(c, px, 138, 14, 2, '#d88a5a');
    for (k = 0; k < 6; k++) D.poly(c, [px + 6, 138, px - 2 + k * 3, 112 + (k % 3) * 6, px + 3 + k * 2, 138], k % 2 ? GREEN : '#4a7a3a');
    // the exit sign, the projector's cable to the wall, a coffee urn
    R(c, 466, 18, 38, 11, '#2a8a4a');
    centred(c, P.sortie, 485, 20, '#ffffff');
    R(c, LENS[0] - 12, 142, 1, 8, INK); R(c, 258, 149, LENS[0] - 270, 1, INK); R(c, 256, 140, 3, 4, '#ffffff');
    var ux = 166;
    R(c, ux, 136, 44, 3, WOOD); R(c, ux + 2, 139, 2, 11, CHAIR); R(c, ux + 40, 139, 2, 11, CHAIR);
    R(c, ux + 6, 124, 10, 12, '#b8b8c0'); R(c, ux + 8, 122, 6, 2, '#8a8a92'); R(c, ux + 16, 130, 3, 2, '#8a8a92');
    for (k = 0; k < 3; k++) { R(c, ux + 22 + k * 6, 131, 4, 5, '#ffffff'); R(c, ux + 22 + k * 6, 131, 4, 1, '#8a5a30'); }
    // a poster under the left walkway: Où est la marche / Where is the step ?
    var pl = TM.font.wrap(P.background[4], 68, 1), ph = pl.length * 9 + 8;
    R(c, 8, 72, 76, ph, '#ffffff');
    R(c, 8, 72, 3, ph, RED);
    for (k = 0; k < pl.length; k++) TM.font.text(c, pl[k], 14, 76 + k * 9, INK, 1);
  }

  // The audience, chair backs to us, faces toward the slide.
  function chairs(c) {
    for (var i = 0; i < SEATS.length; i++) {
      var x = SEATS[i][0];
      R(c, x - 6, 140, 14, 10, CHAIR);
      R(c, x + 6, 132, 3, 18, CHAIR);
      R(c, x - 6, 150, 2, 10, CHAIR); R(c, x + 6, 150, 2, 10, CHAIR);
    }
  }
  function audience(ctx, t, mx, ox) {
    for (var i = 0; i < SEATS.length; i++) {
      var s = SEATS[i], x = ox + s[0], near = Math.abs(mx - x) < 50;
      var f = near ? (mx > x ? 1 : -1) : s[3], nod = Math.floor(t * 0.8 + i * 1.3) % 5 === 0 ? 1 : 0;
      R(ctx, x - 4, 129, 9, 12, s[2]);
      R(ctx, x - 1 + f, 129, 1, 6, RED);
      R(ctx, x - 3, 120 + nod, 7, 8, '#e0b08e');
      R(ctx, x - 3, 119 + nod, 7, 3, s[1]);
      R(ctx, x + (f > 0 ? -3 : 2), 120 + nod, 2, 6, s[1]);
      R(ctx, x + (f > 0 ? 2 : -2), 123 + nod, 1, 1, INK);
      if (s[4] === 1) { R(ctx, x - 6, 134, 10, 6, '#a9abb0'); R(ctx, x - 5, 135, 8, 4, Math.floor(t * 3 + i) % 4 ? '#bfe0f4' : '#ffffff'); }
      if (s[4] === 2) { R(ctx, x + 5, 133, 3, 4, '#ffffff'); R(ctx, x + 5, 133, 3, 1, '#8a5a30'); }
      if (s[4] === 3 && Math.floor(t / 2.5) % 3 === 1) { R(ctx, x - 5, 108, 2, 14, '#e0b08e'); R(ctx, x - 6, 106, 4, 3, '#e0b08e'); }
    }
  }

  // The props on the conference table: the microphone lying on its side,
  // the projector at the left end, a water jug and a programme.
  function props(c) {
    R(c, LENS[0] - 10, 136, 18, 8, '#3a3a42');
    R(c, LENS[0] - 10, 136, 18, 2, '#5a5a64');
    D.disc(c, LENS[0] - 4, 140, 2, '#9ab8d8');
    R(c, 296, 140, 12, 4, '#1e1e22'); D.disc(c, 309, 141, 3, '#2e2e34'); R(c, 300, 139, 4, 1, '#c0c0c8');
    R(c, 314, 134, 5, 10, '#d8eef4'); R(c, 314, 138, 5, 6, '#a8d0e0');
    R(c, 292, 143, 10, 1, '#ffffff');
  }

  // The second hand ticks; the slide's pointer dot wanders.
  function clock(ctx, t, ox) {
    var a = Math.floor(t) * Math.PI / 30 - Math.PI / 2;
    for (var r = 1; r < 7; r++) R(ctx, ox + CX + Math.round(Math.cos(a) * r), CY + Math.round(Math.sin(a) * r), 1, 1, RED);
    for (r = 1; r < 5; r++) R(ctx, ox + CX - Math.round(r * 0.7), CY - Math.round(r * 0.7), 1, 1, INK);
    R(ctx, ox + CX, CY, 1, 1, INK);
  }
  function pointer(ctx, t, ox) {
    var p = (t * 0.3) % 1, x = ox + SX + 20 + Math.round(p * 90), y = SY + 26 + D.sway(t, 1.7, 5, 0);
    R(ctx, x, y, 2, 2, '#ff3030');
  }

  // A pigeon on the outside sill that turns its head and hops when Mark is near.
  function pigeon(ctx, t, mx, ox) {
    var x = ox + WX + 26, near = Math.abs(mx - x) < 60, y = WY + WH - 6 - (near && Math.floor(t * 6) % 2 ? 2 : 0);
    R(ctx, x, y, 7, 4, '#8a8e9a'); R(ctx, x + (near ? 6 : -1), y - 2, 3, 3, '#6a6e7a');
    R(ctx, x + (near ? 8 : -2), y - 1, 1, 1, '#e0a040');
    R(ctx, x + 2, y + 4, 1, 2, '#c06040'); R(ctx, x + 4, y + 4, 1, 2, '#c06040');
  }

  // The projector's beam onto the slide and the sunlight, recorded.
  function light(c) {
    D.alpha(c, 0.1, function () { D.poly(c, [LENS[0] - 6, LENS[1] + 2, LENS[0] - 2, LENS[1] + 6, SX + SW, SY, SX, SY, SX, SY + SH], LIGHT); });
    D.alpha(c, 0.1, function () {
      D.poly(c, [WX - 4, WY + 24, WX + 52, WY + 24, WX - 30, 160, WX - 110, 160], SUN);
      D.poly(c, [WX + 58, WY + 24, WX + 112, WY + 24, WX + 40, 160, WX - 30, 160], SUN);
    });
  }
  // Dust turning in the beam and in the sun.
  function motes(ctx, t) {
    for (var i = 0; i < 10; i++) {
      var p = (t * 0.06 + i / 10) % 1;
      var x = Math.round(LENS[0] - 10 - p * 150 + D.sway(t, 0.7, 3, i)), y = Math.round(LENS[1] - p * 90 + ((i * 7) % 12) - 6);
      R(ctx, x, y, 1, 1, '#ffffff');
    }
    for (i = 0; i < 6; i++) {
      var q = (t * 0.04 + i / 6) % 1;
      R(ctx, Math.round(WX - 10 - q * 80 + D.sway(t, 0.9, 4, i)), Math.round(WY + 40 + q * 100), 1, 1, '#fff4c8');
    }
  }

  // The conference table, painted over its tiles: a light oak top, dark
  // legs and a modesty panel.
  function table(ctx, level) {
    var rows = level.tiles, r = rows.length - 2, run = 0;
    for (var k = 0; k <= rows[r].length; k++) {
      if (k < rows[r].length && rows[r][k] === '#') { run++; continue; }
      if (run) {
        var x = (k - run) * 16, w = run * 16;
        R(ctx, x - 2, 144, w + 4, 4, WOOD);
        R(ctx, x - 2, 144, w + 4, 1, '#e8c088');
        R(ctx, x, 148, w, 12, '#3a3236');
        R(ctx, x + 2, 148, w - 4, 7, '#4a4046');
        R(ctx, x, 148, 3, 12, CHAIR); R(ctx, x + w - 3, 148, 3, 12, CHAIR);
      }
      run = 0;
    }
  }

  TM.sets.define('a4', {
    label: INK, caption: INK, captionShadow: '#fff6dc', greet: '#8a2a1a',
    tile: {
      solid: '#6a4e48', top: '#a87a62', seam: '#5a4038', oneWay: WOOD_D, oneTop: '#f2c58a',
      shadow: '#2a1810', ball: RED, ballHi: '#ffd0c0', pit: '#1a1210', pitEdge: '#5a4038'
    },
    layers: function () {
      return [
        { factor: 0, draw: wall },
        { factor: 0.012, draw: windows, after: function (ctx, env, K, ox) { pigeon(ctx, env.t || 0, env.markX, ox); } },
        { factor: 0.02, draw: things, after: function (ctx, env, K, ox) {
          var t = env.t || 0;
          clock(ctx, t, ox);
          pointer(ctx, t, ox);
        } },
        { factor: 0.04, draw: chairs, after: function (ctx, env, K, ox) { audience(ctx, env.t || 0, env.markX, ox); } },
        { factor: 0, draw: props }
      ];
    },
    frontLayers: function () {
      return [{ factor: 0, draw: light, after: function (ctx, env) {
        motes(ctx, env.t || 0);
        if (env.strip) table(ctx, env.strip.level);
      } }];
    }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

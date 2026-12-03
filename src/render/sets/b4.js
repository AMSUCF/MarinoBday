(function (root) { var TM = root.TM = root.TM || {};

  // Memory B, scene 4: the emerita office, after the Journal's corporate
  // rebrand. Layers, back to front: the striped wall under a teal brand
  // stripe; the wall's things (the framed diploma that confers nothing, the
  // uptime display, the rebrand poster with its FREEMIUM badge, the brass
  // plate "MIT, 1966" under ELIZA's shelf, a security camera that follows
  // Mark); the furniture (the couch, a ficus, teletype paper trailing from
  // ELIZA's shelf down the wall and across the floor); a consultant walking
  // by. In front: pendant lamps and their light, and the bookcase painted
  // over its tiles.

  // This set's colours on top of TM.looks (bg, sheet, ink, bot, link, rule, shade).
  var EXTRAS = {
    paper: { brass: '#c8a050', brassD: '#6a4a18', wood: '#7a5a44', leaf: '#4f8a5a', leafD: '#3a6a44', tty: '#fbf8ef', orange: '#f39a4a', couch: '#3e5a6a', lamp: '#fff6d8' }
  };

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  function centred(c, str, cx, y, color) { TM.font.text(c, str, cx - Math.floor(TM.font.width(str, 1) / 2), y, color, 1); }

  var LAMPS = [96, 330, 486];
  var CAM = [404, 18];          // the security camera
  var PX = 168;                 // ELIZA's shelf: the brass plate hangs here
  var TX = 98;                  // and the teletype paper comes down here
  var FX = 474;                 // the ficus
  var COLON_X = 400 + TM.font.width(P.uptime.split(':')[0], 1); // the uptime display's colon

  // The wall: pale stripes, the ceiling, the teal brand stripe, the floor line.
  function room(c, K) {
    R(c, -20, 0, 680, 176, K.bg);
    for (var x = -20; x < 660; x += 24) R(c, x, 16, 8, 134, K.rule);
    R(c, -20, 0, 680, 13, K.shade);
    R(c, -20, 13, 680, 3, K.bot);
    R(c, -20, 116, 680, 2, K.shade);
    R(c, -20, 150, 680, 10, K.shade);
    R(c, -20, 150, 680, 1, K.ink);
  }

  function wall(c, K) {
    var k;
    // the diploma that confers nothing, with two smaller ones beside it
    var dx = 262, dy = 22, dw = 104, dh = 40;
    R(c, dx - 3, dy - 3, dw + 6, dh + 6, K.brassD);
    R(c, dx - 1, dy - 1, dw + 2, dh + 2, K.brass);
    R(c, dx, dy, dw, dh, K.tty);
    centred(c, P.diploma, dx + dw / 2, dy + 8, K.ink);
    for (k = 0; k < 3; k++) R(c, dx + 16 + k * 4, dy + 21 + k * 4, dw - 50 - k * 8, 1, K.rule);
    D.disc(c, dx + dw - 16, dy + 28, 6, K.link);
    R(c, dx + dw - 19, dy + 33, 2, 6, K.link); R(c, dx + dw - 14, dy + 33, 2, 6, K.link);
    D.disc(c, dx + dw - 16, dy + 28, 3, K.brass);
    for (k = 0; k < 2; k++) {
      var sx = dx + dw + 10, sy = dy + 2 + k * 22;
      R(c, sx - 2, sy - 2, 22, 18, K.brassD);
      R(c, sx, sy, 18, 14, K.tty);
      R(c, sx + 3, sy + 4, 12, 1, K.ink); R(c, sx + 3, sy + 8, 8, 1, K.rule);
      D.disc(c, sx + 13, sy + 10, 2, K.link);
    }
    // the uptime display, ELIZA's since 1966
    var uw = TM.font.width(P.uptime, 1) + 8;
    R(c, 396, 32, uw, 13, K.ink);
    TM.font.text(c, P.uptime, 400, 34, K.bot, 1);
    // the rebrand poster with its FREEMIUM badge
    var px = 528, py = 20, pw = 100, ph = 60; // its foot clears the cursor on the walkway below
    R(c, px, py, pw, ph, K.link);
    R(c, px, py + ph - 14, pw, 14, K.bot);
    var jl = TM.font.wrap(P.journal, pw - 10, 1);
    for (k = 0; k < jl.length; k++) TM.font.text(c, jl[k], px + 5, py + 5 + k * 10, K.sheet, 1);
    var cx = px + pw - 30, cy = py + ph - 20;
    for (k = 0; k < 8; k++) {
      var a = k * Math.PI / 4;
      D.poly(c, [cx, cy, cx + Math.cos(a - 0.3) * 13, cy + Math.sin(a - 0.3) * 13, cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, cx + Math.cos(a + 0.3) * 13, cy + Math.sin(a + 0.3) * 13], K.orange);
    }
    D.disc(c, cx, cy, 13, K.orange);
    var fw = TM.font.width(P.freemium, 1);
    R(c, cx - fw / 2 - 2, cy - 5, fw + 4, 11, K.sheet);
    TM.font.text(c, P.freemium, cx - fw / 2, cy - 3, K.ink, 1);
    // the brass plate under ELIZA's shelf
    var mw = TM.font.width(P.mit, 1) + 10;
    R(c, PX - mw / 2 - 1, 73, mw + 2, 14, K.brassD);
    R(c, PX - mw / 2, 74, mw, 12, K.brass);
    R(c, PX - mw / 2, 74, mw, 1, '#f0d890');
    centred(c, P.mit, PX, 76, K.brassD);
    // the camera's bracket
    R(c, CAM[0] - 1, 16, 3, 6, K.ink);
  }

  // The couch and the ficus.
  function furniture(c, K) {
    var k;
    // a therapist's couch, of course
    R(c, 190, 132, 74, 14, K.couch);
    R(c, 190, 124, 14, 22, K.couch);
    R(c, 192, 126, 10, 2, '#5a7a8a');
    R(c, 204, 130, 58, 2, '#5a7a8a');
    for (k = 0; k < 3; k++) R(c, 214 + k * 16, 134, 1, 6, '#2e4652');
    R(c, 194, 146, 3, 4, K.ink); R(c, 258, 146, 3, 4, K.ink);
    R(c, 192, 120, 10, 6, K.tty); R(c, 193, 121, 8, 1, K.rule);
    // a filing cabinet with a mug on it
    R(c, 18, 104, 38, 46, K.shade);
    R(c, 18, 104, 38, 2, K.sheet);
    for (k = 0; k < 3; k++) { R(c, 21, 108 + k * 14, 32, 12, K.rule); R(c, 31, 112 + k * 14, 12, 2, K.ink); R(c, 33, 109 + k * 14, 8, 2, K.sheet); }
    R(c, 26, 96, 7, 8, K.sheet); R(c, 33, 98, 2, 4, K.sheet); R(c, 26, 99, 7, 1, K.bot);
    // the ficus in its pot
    R(c, FX - 8, 136, 16, 14, K.wood);
    R(c, FX - 9, 134, 18, 3, K.ink);
    R(c, FX - 1, 96, 2, 40, K.wood);
  }

  // The teletype paper: down the wall from ELIZA's shelf, then across the
  // floor. It stays with the shelf, so it does not slide.
  function paper(c, K) {
    R(c, TX, 70, 9, 80, K.tty);
    for (var y = 74; y < 150; y += 12) { R(c, TX, y, 9, 1, K.rule); R(c, TX + 2, y + 4, 4, 1, K.ink); }
    for (var x = TX; x < 560; x += 26) {
      R(c, x, 152, 26, 6, K.tty);
      R(c, x, 152, 1, 6, K.rule);
      R(c, x + 4, 154, 6 + (x * 7) % 12, 1, K.ink);
    }
  }

  // The ficus's leaves sway; the paper's loose end lifts in a draft.
  function leaves(ctx, K, t, ox) {
    for (var i = 0; i < 9; i++) {
      var lx = ox + FX - 14 + (i * 7) % 28, ly = 84 + (i * 11) % 34 + D.sway(t, 1.2, 1, i);
      R(ctx, lx, ly, 6, 4, i % 2 ? K.leaf : K.leafD);
    }
  }
  function looseEnd(ctx, K, t) {
    var lift = Math.max(0, D.sway(t, 1.5, 2, 0));
    R(ctx, 560, 152 - lift, 8, 6, K.tty);
    R(ctx, 568, 154 - lift * 2, 4, 4, K.tty);
  }

  // The camera turns to Mark and its light blinks.
  function camera(ctx, K, t, mx, ox) {
    var x = ox + CAM[0], dir = mx < x ? -1 : 1;
    R(ctx, x - 6, 21, 13, 7, K.sheet);
    R(ctx, x - 6, 27, 13, 1, K.shade);
    R(ctx, x + (dir > 0 ? 6 : -9), 22, 4, 5, K.ink);
    if (Math.floor(t * 2) % 2) R(ctx, x + (dir > 0 ? -4 : 3), 23, 2, 2, '#e04040');
  }

  // The uptime colon blinks; the poster's badge throbs.
  function blink(ctx, K, t, ox) {
    if (Math.floor(t * 2) % 2) R(ctx, ox + COLON_X, 34, 4, 9, K.ink);
    var s = Math.floor(t * 3) % 6 === 0 ? 1 : 0;
    if (s) R(ctx, ox + 598 - 14, 52, 28, 1, K.sheet);
  }

  // A consultant crosses the office with a tablet.
  function walker(ctx, K, t, ox) {
    var x = Math.round(ox + ((t * 16 + 300) % 760) - 60), y = 150, step = Math.floor(t * 5) % 2;
    R(ctx, x - 3, y - 25, 7, 7, '#e0b08e');
    R(ctx, x - 3, y - 26, 7, 3, '#2a2a2a');
    R(ctx, x + 2, y - 23, 1, 1, K.ink);
    R(ctx, x - 4, y - 18, 9, 11, K.ink);
    R(ctx, x - 1, y - 18, 3, 4, K.sheet);
    R(ctx, x + 4, y - 15, 4, 6, K.bot);
    R(ctx, x - 3 + step, y - 7, 3, 7, K.couch);
    R(ctx, x + 1 - step, y - 7, 3, 7, K.couch);
  }

  // Pendant lamps and their light.
  function lamps(c, K) {
    for (var i = 0; i < LAMPS.length; i++) {
      var x = LAMPS[i];
      R(c, x, 16, 1, 6, K.ink);
      D.poly(c, [x - 6, 27, x - 2, 22, x + 3, 22, x + 7, 27], K.bot);
      R(c, x - 2, 27, 5, 1, K.lamp);
      D.lightCone(c, x, 28, 70, 122, K.lamp, 0.14);
    }
  }

  // The bookcase, painted over its tiles: a wooden carcass with shelves of
  // bound volumes, the top left clear to stand on.
  var SPINES = ['link', 'bot', 'brass', 'couch', 'ink', 'orange'];
  function bookcase(ctx, K, level) {
    var rows = level.tiles, last = rows.length - 1, r, k;
    for (k = 0; k < rows[0].length; k++) {
      for (r = 0; r < last; r++) {
        if (rows[r][k] !== '#' || (r > 0 && rows[r - 1][k] === '#')) continue;
        var h = 0;
        while (r + h < last && rows[r + h][k] === '#') h++;
        var x = k * 16, y = r * 16, H = h * 16;
        R(ctx, x, y, 16, H, K.wood);
        R(ctx, x, y, 16, 3, K.brass);
        for (var s = 0; s < h; s++) {
          var sy = y + 4 + s * 16;
          for (var b = 0; b < 4; b++) R(ctx, x + 2 + b * 3, sy + (b % 2), 2, 10 - (b % 2), K[SPINES[(s * 4 + b + k) % SPINES.length]]);
          R(ctx, x + 1, sy + 10, 14, 2, '#5a4030');
        }
        R(ctx, x, y, 1, H, '#5a4030'); R(ctx, x + 15, y, 1, H, '#5a4030');
      }
    }
  }

  TM.sets.define('b4', {
    label: '#1d2a36', caption: '#1d2a36', captionShadow: '#eef3f6', greet: '#1f6a8a',
    tile: TM.looks.tile('corp'),
    palette: function (look) { return TM.looks.extend(look, EXTRAS); },
    dress: { badge: false }, // the rebrand poster carries the FREEMIUM badge
    layers: function () {
      return [
        { factor: 0.01, draw: room },
        { factor: 0.02, draw: wall, after: function (ctx, env, K, ox) {
          var t = env.t || 0;
          camera(ctx, K, t, env.markX, ox);
          blink(ctx, K, t, ox);
        } },
        { factor: 0, draw: paper, after: function (ctx, env, K) { looseEnd(ctx, K, env.t || 0); } },
        { factor: 0.035, draw: furniture, after: function (ctx, env, K, ox) { leaves(ctx, K, env.t || 0, ox); } },
        { factor: 0.05, after: function (ctx, env, K, ox) { walker(ctx, K, env.t || 0, ox); } }
      ];
    },
    frontLayers: function () {
      return [{ factor: 0, draw: lamps, after: function (ctx, env, K) {
        if (env.strip) bookcase(ctx, K, env.strip.level);
      } }];
    }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

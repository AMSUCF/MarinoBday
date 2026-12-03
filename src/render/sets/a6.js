(function (root) { var TM = root.TM = root.TM || {};

  // Memory A, scene 6: karaoke at night. Layers, back to front: the dark
  // room (acoustic panels, the bar's shelves of bottles in red light, the
  // "Micro Ouvert" neon); the red velvet curtain behind the stage under its
  // truss of red strip lights, with the mirror ball turning and throwing
  // slow dots across everything; the lyric screen hung from the truss
  // ("Towards E-Lit's #1 Hit", a bouncing ball over a line of dashes) and
  // the blue stage light; the long table of people raising glasses under
  // warm lamps and a few more standing by the bar; the stage skirt and the
  // wedge monitors on the deck. In front: the lamps' warm glow and the PA
  // stack painted over its tiles.

  var BG = '#140609', DARK = '#220a10', PANEL = '#1b080c', CURT_D = '#5e0a16', CURT = '#a8142a', CURT_L = '#e02a3a';
  var LED = '#ff4a3a', BULB = '#ffd2b0', BLUE = '#3a5aff', BLUE_L = '#a8c0ff', ORANGE = '#ff8a2a', AMBER = '#ffc870';
  var SILVER = '#d4d4e2', GREY = '#5a5866', SCREEN = '#0e1230', WHITE = '#ffffff', BLACK = '#0a0a0c', PINK = '#ff6ab0';

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  function centred(c, str, cx, y, color) { TM.font.text(c, str, cx - Math.floor(TM.font.width(str, 1) / 2), y, color, 1); }

  var CX0 = 146, CX1 = 412;            // the curtain
  var BALL = [428, 30];                // the mirror ball
  var SCR = [192, 14, 176, 42];        // the lyric screen: x, y, w, h
  var LAMP = [150, 12];                // the blue stage light on the truss
  var PENDANTS = [36, 80];             // lamps over the long table
  var WORDS = [3, 5, 2, 4, 3, 2];      // the lyric line: dashes per word
  var STANDING = [[532, '#4f7fb8', '#3a2a22'], [566, '#d89a3a', '#9a9a98'], [606, '#6a8f4e', '#1f1a1a']];

  // The room: acoustic panels, the bar's shelves, the neon.
  function room(c) {
    R(c, 0, 0, 640, 176, BG);
    R(c, 0, 0, 640, 6, '#0c0305');
    for (var x = 4; x < 640; x += 22) R(c, x, 8, 18, 150, PANEL);
    for (x = 4; x < 640; x += 22) R(c, x, 8, 18, 1, DARK);
    // the bar's back shelves, in red light
    R(c, 492, 70, 148, 72, '#2a0a10');
    D.alpha(c, 0.35, function () { R(c, 492, 70, 148, 72, '#6a1018'); });
    for (var s = 0; s < 3; s++) {
      var sy = 86 + s * 18;
      R(c, 496, sy, 144, 2, '#7a1c22');
      for (var b = 0; b < 16; b++) {
        var bx = 500 + b * 9, h = 7 + ((b * 5 + s * 3) % 5), col = ['#2e4a22', '#5a3218', '#8a7444', '#24304a', '#6a2222'][(b + s * 2) % 5];
        if (s === 0 && bx > 560) break;
        R(c, bx, sy - h, 4, h, col);
        R(c, bx + 1, sy - h - 2, 2, 2, col);
        if (b % 2) R(c, bx, sy - h + 2, 1, 2, '#c8605a');
      }
    }
    // the neon over the bar: pink tube letters in two lines on a dark board
    var words = P.microOuvert.split(' ');
    R(c, 574, 70, 62, 26, '#1a0610');
    D.alpha(c, 0.25, function () { R(c, 570, 66, 70, 34, PINK); });
    R(c, 576, 72, 58, 22, '#1a0610');
    centred(c, words[0], 605, 74, PINK);
    centred(c, words[1], 605, 84, PINK);
    // a second short strip of red lights on the left, tilted like a lighting bar
    for (var i = 0; i < 7; i++) { R(c, 18 + i * 9, 42 - i * 2, 7, 3, '#2a1014'); R(c, 20 + i * 9, 43 - i * 2, 2, 2, LED); }
  }

  // The velvet curtain behind the stage, its folds, the truss of strip lights.
  function curtain(c) {
    R(c, CX0, 8, CX1 - CX0, 104, CURT);
    for (var x = CX0; x < CX1; x += 11) {
      R(c, x, 8, 3, 104, CURT_D);
      R(c, x + 6, 8, 2, 104, CURT_L);
      R(c, x + 8, 8, 1, 104, '#c81e30');
    }
    // the hem gathers in scallops at the deck
    for (x = CX0; x < CX1; x += 11) R(c, x + 2, 108, 7, 4, CURT_D);
    // the truss and its strip lights
    R(c, CX0 - 8, 4, CX1 - CX0 + 16, 4, '#2a2a30');
    for (x = CX0 - 6; x < CX1 + 6; x += 6) R(c, x, 5, 3, 1, GREY);
    for (x = CX0 - 4; x < CX1 + 4; x += 8) {
      R(c, x, 8, 4, 2, '#3a1418');
      R(c, x + 1, 9, 2, 2, LED);
    }
    // a red wash from the strip lights down the top of the curtain
    D.alpha(c, 0.18, function () { R(c, CX0, 10, CX1 - CX0, 18, '#ff6a5a'); });
    // the mirror ball's cord and the blue lamp's yoke
    R(c, BALL[0], 0, 1, BALL[1] - 9, GREY);
  }

  // The lyric screen hung from the truss, and the blue stage light's beam.
  function screen(c) {
    var x = SCR[0], y = SCR[1], w = SCR[2], h = SCR[3];
    R(c, x + 20, 8, 1, y - 8, GREY); R(c, x + w - 21, 8, 1, y - 8, GREY);
    R(c, x - 3, y - 3, w + 6, h + 6, BLACK);
    R(c, x, y, w, h, SCREEN);
    R(c, x, y, w, 1, '#1e2650');
    centred(c, P.karaokeSong, x + w / 2, y + 4, AMBER);
    R(c, x + 10, y + 15, w - 20, 1, '#2a3266');
    // a little drawn note at each end of the title
    R(c, x + 6, y + 5, 1, 6, WHITE); R(c, x + 7, y + 5, 2, 1, WHITE); D.disc(c, x + 5, y + 11, 1, WHITE);
    R(c, x + w - 9, y + 5, 1, 6, WHITE); R(c, x + w - 8, y + 5, 2, 1, WHITE); D.disc(c, x + w - 10, y + 11, 1, WHITE);
    // the stage light: a can on the truss end and its blue beam onto the stage
    R(c, LAMP[0] - 4, LAMP[1] - 4, 9, 7, '#2a2a30');
    R(c, LAMP[0] - 3, LAMP[1] + 2, 7, 2, BLUE_L);
    D.alpha(c, 0.16, function () { D.poly(c, [LAMP[0] - 3, LAMP[1] + 4, LAMP[0] + 4, LAMP[1] + 4, 262, 112, 170, 112], BLUE); });
    D.alpha(c, 0.12, function () { D.poly(c, [LAMP[0] - 1, LAMP[1] + 4, LAMP[0] + 2, LAMP[1] + 4, 232, 112, 196, 112], BLUE_L); });
  }

  // The words of the lyric line as placeholder dashes; the sung part turns
  // amber and a ball bounces from word to word.
  function lyric(ctx, t, ox) {
    var x0 = ox + SCR[0] + 16, y = SCR[1] + 28, p = (t % 6) / 6, total = 0, i, k;
    for (i = 0; i < WORDS.length; i++) total += WORDS[i];
    var lit = Math.floor(p * (total + WORDS.length)), n = 0, x = x0, ballX = x0, ballW = 0;
    for (i = 0; i < WORDS.length; i++) {
      var wx = x;
      for (k = 0; k < WORDS[i]; k++) { R(ctx, x, y, 4, 2, n < lit ? AMBER : WHITE); x += 6; n++; }
      if (n - WORDS[i] <= lit && lit < n + 1) { ballX = wx; ballW = x - wx; }
      x += 8; n++;
    }
    var f = (p * (total + WORDS.length)) % 1, by = y - 4 - Math.round(Math.sin(f * Math.PI) * 6);
    D.disc(ctx, Math.round(ballX + ballW / 2), by, 2, PINK);
    // the progress bar along the bottom of the screen
    R(ctx, ox + SCR[0] + 10, SCR[1] + 37, Math.round((SCR[2] - 20) * p), 1, '#4a5aa0');
  }

  // The strip lights chase now and then.
  function chase(ctx, t, ox) {
    var n = Math.floor((CX1 - CX0 + 8) / 8), k = Math.floor(t * 9) % (n + 20);
    if (k < n) { R(ctx, ox + CX0 - 3 + k * 8, 9, 2, 2, BULB); D.glow(ctx, ox + CX0 - 2 + k * 8, 10, 4, LED, 0.4); }
  }

  // The mirror ball: facets that turn, and slow dots of light everywhere.
  function mirror(ctx, t, ox) {
    var cx = ox + BALL[0], cy = BALL[1], turn = Math.floor(t * 3);
    D.disc(ctx, cx, cy, 9, GREY);
    for (var y = -8; y <= 8; y += 3) {
      var half = Math.floor(Math.sqrt(81 - y * y));
      for (var x = -half; x < half; x += 3) {
        if (((x + y + turn * 3) / 3 & 3) === 0) R(ctx, cx + x, cy + y, 2, 2, WHITE);
        else if (((x - y + turn) & 7) < 3) R(ctx, cx + x, cy + y, 2, 2, SILVER);
      }
    }
    R(ctx, cx - 1, cy - 11, 3, 2, '#2a2a30');
  }
  function dots(ctx, t) {
    var old = ctx.globalAlpha;
    ctx.globalAlpha = old * 0.75;
    for (var i = 0; i < 18; i++) {
      var dx = ((i * 97 + t * (8 + (i % 3) * 3)) % 700) - 30, dy = 18 + ((i * 53) % 130) + D.sway(t, 0.5, 3, i);
      R(ctx, Math.round(dx), Math.round(dy), 2, 2, i % 3 === 0 ? BLUE_L : i % 3 === 1 ? '#ffd0e4' : WHITE);
    }
    ctx.globalAlpha = old;
  }

  // The stage skirt under the deck, the wedge monitors, cables and a setlist.
  function stage(c) {
    // a follow spot's pool on the curtain behind Astrid
    D.alpha(c, 0.3, function () { D.disc(c, 360, 97, 17, '#ffd0c0'); });
    D.alpha(c, 0.25, function () { D.disc(c, 360, 97, 12, '#fff0e8'); });
    // a stool by the stage with the song book and request slips
    R(c, 404, 138, 18, 3, '#6a2a14'); R(c, 405, 141, 2, 19, '#2a0e0a'); R(c, 419, 141, 2, 19, '#2a0e0a'); R(c, 406, 150, 14, 1, '#2a0e0a');
    R(c, 406, 133, 14, 5, '#1e2a6a'); R(c, 406, 133, 14, 1, '#3a4aa0'); R(c, 412, 133, 1, 5, AMBER);
    R(c, 424, 156, 4, 2, WHITE); R(c, 431, 157, 4, 2, '#ffe8c0');
    R(c, 440, 150, 6, 10, '#c8e0ea'); R(c, 440, 152, 6, 1, WHITE); R(c, 441, 155, 2, 2, '#5aa05a');
    R(c, 160, 118, 224, 42, '#3a0810');
    for (var x = 160; x < 384; x += 8) { R(c, x, 118, 2, 42, '#2a0610'); R(c, x + 5, 118, 1, 42, '#4e0e18'); }
    R(c, 160, 118, 224, 2, '#1a0408');
    // wedge monitors facing the singers
    var wedges = [248, 304];
    for (var i = 0; i < wedges.length; i++) {
      var wx = wedges[i];
      D.poly(c, [wx, 112, wx + 20, 112, wx + 16, 102, wx + 4, 104], BLACK);
      R(c, wx + 6, 105, 9, 5, '#26262c');
      for (var g = 0; g < 4; g++) R(c, wx + 7 + g * 2, 106, 1, 3, GREY);
    }
    // the cables snake across the deck to the wedges
    R(c, 222, 110, 26, 1, BLACK); R(c, 324, 110, 32, 1, BLACK);
    // a setlist taped to the deck, a glass by the wedge
    R(c, 276, 108, 8, 4, WHITE); R(c, 277, 109, 5, 1, GREY);
    R(c, 296, 106, 3, 6, '#e8a83a'); R(c, 296, 105, 3, 1, '#fff4d8');
  }

  // The long table under its lamps, the people standing by the bar.
  function lamps(c) {
    for (var i = 0; i < PENDANTS.length; i++) {
      var x = PENDANTS[i];
      R(c, x, 70, 1, 28, '#2a2a30');
      D.poly(c, [x - 6, 104, x + 7, 104, x + 3, 98, x - 2, 98], '#3a2a20');
      R(c, x - 3, 104, 7, 2, AMBER);
    }
  }
  function standing(ctx, t, ox) {
    for (var i = 0; i < STANDING.length; i++) {
      var s = STANDING[i], x = ox + s[0], y = 160, sw = D.sway(t, 2.2, 1, i * 1.3);
      var toast = (t % 7.3) > 6.0;
      R(ctx, x - 4 + sw, y - 30, 8, 7, '#e8b48e');
      R(ctx, x - 4 + sw, y - 31, 8, 3, s[2]);
      R(ctx, x - 5 + sw, y - 23, 11, 13, s[1]);
      R(ctx, x - 4, y - 10, 4, 10, '#2a2030'); R(ctx, x + 1, y - 10, 4, 10, '#2a2030');
      if (toast) { R(ctx, x + 6 + sw, y - 34, 2, 12, s[1]); R(ctx, x + 6 + sw, y - 39, 3, 5, AMBER); }
      else { R(ctx, x + 6, y - 20, 2, 8, s[1]); R(ctx, x + 6, y - 22, 3, 5, AMBER); }
    }
  }

  // A crossing (env.bleed.pigSignInA): a sticker on the bar's back panel
  // under the bottom shelf, the Journal's upside-down pig.
  function pigSticker(ctx) { TM.bleed.pig(ctx, 510, 133, '#c8605a', '#fff0e0'); }

  // Where a head at the long table is, for a line borrowed from B (the
  // view shows it over them): the fifth seat.
  var AT = { x: 0, top: 125 };
  function bystander(env) {
    AT.x = D.shift(env.markX, 0.04) + 4 + 8 + 4 * 15;
    return AT;
  }

  // Warm light from the lamps over the table and the bar.
  function warm(c) {
    for (var i = 0; i < PENDANTS.length; i++) {
      D.glow(c, PENDANTS[i], 104, 10, AMBER, 0.25);
      D.lightCone(c, PENDANTS[i], 106, 70, 42, ORANGE, 0.1);
    }
    D.alpha(c, 0.08, function () { R(c, 500, 118, 140, 42, ORANGE); });
  }

  // The PA stack, painted over its tiles: two cabinets with cones.
  function stack(ctx, t, level) {
    var rows = level.tiles, last = rows.length - 1, thump = Math.floor(t * 4) % 2;
    for (var c = 0; c < rows[0].length; c++) {
      for (var r = 0; r < last; r++) {
        if (rows[r][c] !== '#' || (r > 0 && rows[r - 1][c] === '#') || (c > 0 && rows[r][c - 1] === '#')) continue;
        var w = 0, h = 0;
        while (c + w < rows[0].length && rows[r][c + w] === '#') w++;
        while (r + h < last && rows[r + h][c] === '#') h++;
        var x = c * 16, y = r * 16, W = w * 16, H = h * 16;
        R(ctx, x, y, W, H, '#16161a');
        R(ctx, x, y, W, 3, '#e06a4a');
        for (var k = 0; k < Math.floor(H / 24); k++) {
          var cy = y + 4 + k * 24;
          R(ctx, x + 2, cy, W - 4, 21, '#222228');
          D.disc(ctx, x + W / 2, cy + 11, 7 + (k === 1 ? thump : 0), '#34343c');
          D.disc(ctx, x + W / 2, cy + 11, 3, '#0e0e10');
          R(ctx, x + 3, cy + 1, 2, 2, GREY); R(ctx, x + W - 5, cy + 1, 2, 2, GREY);
        }
        R(ctx, x, y + H - 2, W, 2, '#0a0a0c');
      }
    }
  }

  var set = TM.sets.define('a6', {
    label: '#ffd2b0', caption: '#ffffff', captionShadow: '#140609', greet: '#ffd070',
    tile: {
      solid: '#3a1418', top: '#e0583e', seam: '#260c10', oneWay: '#5a1c1a', oneTop: '#ffb070',
      shadow: '#000000', ball: PINK, ballHi: '#ffe0ee', pit: '#060203', pitEdge: '#260c10'
    },
    layers: function () {
      return [
        { factor: 0, draw: room, after: function (ctx, env) { if (env.bleed && env.bleed.pigSignInA) pigSticker(ctx); } },
        { factor: 0.01, draw: curtain, after: function (ctx, env, K, ox) {
          chase(ctx, env.t || 0, ox);
          mirror(ctx, env.t || 0, ox);
        } },
        { factor: 0.02, draw: screen, after: function (ctx, env, K, ox) { lyric(ctx, env.t || 0, ox); } },
        { factor: 0.04, draw: lamps, after: function (ctx, env, K, ox) {
          var t = env.t || 0;
          TM.crowd.draw(ctx, ox + 4, 146, 9, env, { top: '#c8783a', edge: '#6a2a14', leg: '#2a0e0a' });
          standing(ctx, t, ox);
        } },
        { factor: 0, draw: stage, after: function (ctx, env) { dots(ctx, env.t || 0); } }
      ];
    },
    frontLayers: function () {
      return [{ factor: 0.04, draw: warm }, { factor: 0, after: function (ctx, env) {
        if (env.strip) stack(ctx, env.t || 0, env.strip.level);
      } }];
    }
  });
  set.bystander = bystander;
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

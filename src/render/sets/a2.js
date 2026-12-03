(function (root) { var TM = root.TM = root.TM || {};

  // Memory A, scene 2: the UQAM doorway at noon. Layers, back to front: the
  // high blue sky; the old church steeple and roofs over the pavilion; the
  // pavilion itself (a concrete block pillar carrying the red "Mind the Gap"
  // emblem, the tall glass wall with the doors and the DeSève sign, a
  // corrugated column, the lower wing with the "Congress of Fakery" banner);
  // the street side reflected in the glass, sliding as Mark moves; then the
  // pavement with its lamp, bike rack, planter and passers-by. In front: the
  // glare of noon on the glass and a flyer blowing past.

  var SKY = '#4fa8e8', SKY_L = '#8ccbf2', CLOUD = '#f4f9ff';
  var CON = '#cdc8bc', CON_M = '#aba699', CON_D = '#86827a', STEEPLE = '#9aa0a8';
  var GLASS = '#3d6a88', GLASS_L = '#86b9d6', GLASS_D = '#24394c', FRAME = '#8f959c';
  var LEAF = '#4c8a46', LEAF_L = '#86c05c', RED = '#de3b2c', RED_D = '#a8261d', WHITE = '#f7f5ef';
  var INK = '#22252b', PAVE = '#a3a5aa', GOLD = '#ffe9a0';

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  var bannerBottom = 0; // set when the building layer is recorded
  var GX = 152, GW = 318, GY = 40, GB = 150; // the glass wall
  var CLOUDS = [[60, 20, 1], [330, 10, 0.6], [560, 26, 1.3]];
  var WALKERS = [[90, 11, '#c0504d', '#3a2a22', 1], [420, -8, '#e8e0d0', '#8a5a30', 0], [250, 6, '#4f7fb8', '#d8c08a', 1]];
  var INSIDE = [[0, 7, '#6a8f4e'], [160, -5, '#d89a3a']];

  function sky(c) {
    R(c, 0, 0, 640, 176, SKY);
    R(c, 0, 30, 640, 146, SKY_L);
    R(c, 0, 26, 640, 2, SKY_L);
    D.alpha(c, 0.3, function () { D.disc(c, 250, -6, 18, GOLD); });
    D.alpha(c, 0.5, function () { D.disc(c, 250, -6, 10, GOLD); });
  }

  // The old church steeple behind the pavilion, and far roofs.
  function far(c) {
    R(c, -40, 26, 720, 20, STEEPLE);
    for (var x = -40; x < 680; x += 26) R(c, x, 22 + (x % 3) * 2, 18, 6, STEEPLE);
    var sx = 372;
    R(c, sx, 4, 22, 40, STEEPLE);
    D.poly(c, [sx - 2, 6, sx + 11, -26, sx + 24, 6], '#5f8f80');
    D.poly(c, [sx + 11, -26, sx + 11, 6, sx + 24, 6], '#4a7366');
    R(c, sx + 7, 12, 8, 12, '#6a7280');
    D.disc(c, sx + 11, 12, 4, '#6a7280');
    R(c, sx + 10, 14, 2, 8, STEEPLE);
    for (var k = 0; k < 3; k++) R(c, sx - 4 + k * 12, 2, 4, 6, STEEPLE);
    // the clock face
    D.disc(c, sx + 11, 30, 5, WHITE);
    R(c, sx + 11, 27, 1, 4, INK); R(c, sx + 11, 30, 3, 1, INK);
  }

  // The emblem: a red ring with the M block, the two lines curving round it.
  function emblem(c, cx, cy) {
    R(c, cx - 70, cy - 38, 140, 76, WHITE);
    R(c, cx - 70, cy + 36, 140, 2, '#d8d4c8');
    D.disc(c, cx, cy, 21, RED);
    D.disc(c, cx, cy, 19, WHITE);
    // the M as an isometric block: side faces dark, front face red
    var mx = cx - 9, my = cy - 10;
    function M(dx, dy, col) {
      R(c, mx + dx, my + dy, 4, 20, col);
      R(c, mx + 14 + dx, my + dy, 4, 20, col);
      D.poly(c, [mx + dx, my + dy, mx + 4 + dx, my + dy, mx + 11 + dx, my + 10 + dy, mx + 7 + dx, my + 10 + dy], col);
      D.poly(c, [mx + 14 + dx, my + dy, mx + 18 + dx, my + dy, mx + 11 + dx, my + 10 + dy, mx + 7 + dx, my + 10 + dy], col);
    }
    M(3, -3, '#f2a79e');
    M(0, 0, RED);
    R(c, mx + 1, my + 1, 2, 18, '#f06a5c');
    var lines = TM.text.gapCard;
    arch(c, lines[1], cx, cy, -1, 6);
    arch(c, lines[0], cx, cy, 1, 8);
  }
  function arch(c, str, cx, cy, side, step) {
    var n = Array.from(str).length, w = (n - 1) * step + 5;
    for (var i = 0; i < n; i++) {
      var x = cx - w / 2 + i * step, u = (x + 2.5 - cx) / 74;
      var y = cy + side * Math.round(26 * Math.sqrt(Math.max(0, 1 - u * u)) + 4) - 3;
      TM.font.text(c, Array.from(str)[i], Math.round(x), y, RED, 1);
    }
  }

  function building(c) {
    // the fascia over everything
    R(c, -40, 32, 720, 8, CON_M);
    R(c, -40, 32, 720, 1, CON);
    // left: the concrete block pillar
    R(c, -40, 14, 192, 136, CON);
    for (var y = 22; y < 150; y += 10) {
      R(c, -40, y, 192, 1, CON_M);
      for (var x = -40 + ((y / 10) % 2) * 15; x < 152; x += 30) R(c, x, y + 1, 1, 9, CON_M);
    }
    R(c, 146, 14, 6, 136, CON_D);
    R(c, -40, 14, 192, 2, CON_M);
    emblem(c, 78, 54);
    // the glass wall: panes, transom, mullions
    R(c, GX, GY, GW, 3, FRAME);
    R(c, GX, 112, GW, 1, '#5a7f99');
    for (var k = 0; k <= 4; k++) R(c, GX + k * 78, GY, 4, GB - GY, FRAME);
    // the DeSève sign over the doors
    var sign = P.deseve.split(' · ');
    var sw = Math.max(TM.font.width(sign[0], 1), TM.font.width(sign[1], 1)) + 10;
    var sx = 232 + 40 - sw / 2;
    R(c, sx, 74, sw, 22, INK);
    R(c, sx, 74, sw, 1, '#4a4f58');
    TM.font.text(c, sign[0], sx + 5, 76, WHITE, 1);
    TM.font.text(c, sign[1], sx + sw / 2 - TM.font.width(sign[1], 1) / 2, 86, GOLD, 1);
    // the doors: two leaves with push bars
    R(c, 234, 99, 76, 51, GLASS_D);
    R(c, 271, 99, 2, 51, FRAME);
    R(c, 250, 122, 18, 2, FRAME); R(c, 276, 122, 18, 2, FRAME);
    R(c, 234, 148, 76, 2, FRAME);
    // the security camera
    R(c, 300, 66, 2, 6, INK); R(c, 296, 71, 9, 5, '#e8e8e8'); R(c, 297, 74, 3, 2, INK);
    // corrugated column
    R(c, 470, 14, 30, 136, CON);
    for (y = 16; y < 150; y += 4) R(c, 470, y, 30, 2, CON_M);
    R(c, 470, 14, 2, 136, CON_D); R(c, 498, 14, 2, 136, CON_D);
    R(c, 482, 60, 2, 2, INK); R(c, 482, 100, 2, 2, INK);
    // the lower wing on the right, more glass
    R(c, 500, 40, 180, 20, CON_M);
    R(c, 500, 60, 6, 90, CON_M);
    R(c, 500, 58, 180, 2, CON_D);
    for (k = 0; k < 4; k++) R(c, 506 + k * 46, 60, 3, 90, FRAME);
    R(c, 506, 104, 134, 2, FRAME);
    // the Congress of Fakery banner across the wing's top
    var bw = 186, bx = 440, by = 6;
    var sub = TM.font.wrap(P.congressSub, bw - 10, 1), bh = 13 + sub.length * 9 + 2;
    R(c, bx + 4, 0, 1, by, INK); R(c, bx + bw - 5, 0, 1, by, INK);
    R(c, bx, by, bw, bh, '#fff7e0');
    R(c, bx, by, bw, 11, RED);
    TM.font.text(c, P.congress, bx + bw / 2 - TM.font.width(P.congress, 1) / 2, by + 2, WHITE, 1);
    for (k = 0; k < sub.length; k++) TM.font.text(c, sub[k], bx + 5, by + 13 + k * 9, INK, 1);
    bannerBottom = by + bh;
    // the pavement behind the play: checker-plate slabs
    R(c, -40, 150, 720, 10, PAVE);
    for (x = -40; x < 680; x += 24) {
      R(c, x, 150, 1, 10, '#8c8e94');
      if ((x / 24) % 2) for (var j = 0; j < 4; j++) R(c, x + 3 + j * 5, 152 + (j % 2) * 3, 3, 1, '#b8babf');
    }
  }

  // What the glass reflects: the trees and stone of the street behind the
  // viewer, and the stairs inside. Drawn through the panes with its own
  // parallax so it slides as Mark walks.
  function reflect(c) {
    R(c, 80, GY, 640, GB - GY, GLASS);
    R(c, 80, GY, 640, 40, GLASS_L);
    R(c, 80, 62, 640, 3, '#a9cde0');
    R(c, 80, 70, 640, 10, '#a9cde0');
    // far stone roofs across the street, and a second tree row on the right
    R(c, 470, 70, 120, 80, '#6f8799');
    for (var y0 = 78; y0 < 140; y0 += 14) for (var x0 = 476; x0 < 586; x0 += 16) R(c, x0, y0, 7, 9, GLASS_D);
    D.disc(c, 610, 92, 24, '#3f7a5a'); D.disc(c, 604, 86, 14, '#66a070');
    D.disc(c, 660, 88, 22, '#3f7a5a');
    // stone building across the street
    R(c, 110, 54, 120, 96, '#7d93a4');
    for (var y = 62; y < 140; y += 16) for (var x = 118; x < 226; x += 20) R(c, x, y, 8, 10, GLASS_D);
    // trees
    var trees = [[250, 84, 26], [300, 78, 22], [360, 90, 28], [430, 82, 24]];
    for (var i = 0; i < trees.length; i++) {
      D.disc(c, trees[i][0], trees[i][1], trees[i][2], '#3f7a5a');
      D.disc(c, trees[i][0] - 5, trees[i][1] - 6, trees[i][2] - 10, '#66a070');
      R(c, trees[i][0] - 1, trees[i][1] + 10, 3, 60, '#3a4a4a');
    }
    // the stairs inside, climbing to the right
    for (i = 0; i < 9; i++) R(c, 330 + i * 12, 140 - i * 8, 14, 3, '#5d7f96');
    // a hanging lantern inside
    R(c, 400, GY, 1, 18, INK); R(c, 396, 58, 9, 10, INK); R(c, 398, 60, 5, 6, GOLD);
  }

  // Street furniture on the pavement: lamp post, bike rack, planter, bin.
  function street(c) {
    // the lamp post (the lantern from the photo)
    var lx = 196;
    R(c, lx, 104, 3, 48, INK); R(c, lx - 3, 150, 9, 2, INK);
    R(c, lx - 5, 92, 13, 3, INK); R(c, lx - 4, 95, 11, 9, INK); R(c, lx - 2, 96, 7, 7, '#fff3c8');
    R(c, lx - 1, 88, 5, 4, INK);
    // planter with grasses by the pillar
    R(c, 6, 138, 40, 12, CON_D); R(c, 6, 138, 40, 2, CON_M);
    for (var k = 0; k < 10; k++) D.poly(c, [8 + k * 4, 138, 10 + k * 4 + (k % 3) - 1, 124 + (k % 2) * 4, 11 + k * 4, 138], k % 2 ? LEAF : LEAF_L);
    // a bike locked to a rack
    var bx = 388;
    R(c, bx, 136, 30, 2, FRAME); R(c, bx, 136, 2, 14, FRAME); R(c, bx + 28, 136, 2, 14, FRAME);
    D.disc(c, bx + 4, 144, 6, INK); D.disc(c, bx + 4, 144, 4, PAVE);
    D.disc(c, bx + 26, 144, 6, INK); D.disc(c, bx + 26, 144, 4, PAVE);
    D.poly(c, [bx + 4, 144, bx + 12, 134, bx + 22, 134, bx + 26, 144, bx + 15, 144], RED);
    D.poly(c, [bx + 7, 144, bx + 13, 136, bx + 21, 136, bx + 23, 144, bx + 15, 142], PAVE);
    R(c, bx + 10, 130, 6, 2, INK); R(c, bx + 21, 130, 2, 5, INK);
    // a bin by the column
    R(c, 446, 132, 14, 18, '#3d6a4a'); R(c, 445, 130, 16, 3, '#2f523a'); R(c, 450, 136, 6, 4, WHITE);
    // a coffee cup left on the planter's edge
    R(c, 38, 133, 4, 5, WHITE); R(c, 38, 132, 4, 1, '#6a4a3a');
  }

  function clouds(ctx, t) {
    for (var i = 0; i < CLOUDS.length; i++) {
      var cl = CLOUDS[i], x = Math.round(((cl[0] + t * 4 * cl[2]) % 760) - 60), y = cl[1];
      R(ctx, x, y, 30, 5, CLOUD);
      D.disc(ctx, x + 9, y, 5, CLOUD);
      D.disc(ctx, x + 20, y - 1, 7, CLOUD);
    }
  }

  // People inside crossing behind the glass, seen as shapes.
  function inside(ctx, t, ox) {
    for (var i = 0; i < INSIDE.length; i++) {
      var p = INSIDE[i], x = Math.round(ox + GX + ((p[0] + t * p[1]) % 340 + 340) % 340 - 10), y = 148;
      var step = Math.floor(t * 5 + i) % 2;
      R(ctx, x - 2, y - 22, 6, 6, '#24394c');
      R(ctx, x - 3, y - 16, 8, 10, p[2]);
      R(ctx, x - 2 + step, y - 6, 2, 6, '#24394c');
      R(ctx, x + 2 - step, y - 6, 2, 6, '#24394c');
    }
  }

  // One door leaf swings open now and then.
  function door(ctx, t, ox) {
    var c = (t % 7.5), open = c > 5.5 && c < 7 ? Math.min(1, (c - 5.5) * 4, (7 - c) * 4) : 0;
    if (open > 0) {
      var w = Math.round(36 * (1 - open * 0.7));
      R(ctx, ox + 236, 99, 35, 49, '#1a2733');
      R(ctx, ox + 236, 99, w, 49, GLASS_D);
      R(ctx, ox + 236 + w - 2, 99, 2, 49, FRAME);
      R(ctx, ox + 236, 110, 6, 30, '#ffe6a8');
    }
  }

  function walkers(ctx, t, ox) {
    for (var i = 0; i < WALKERS.length; i++) {
      var p = WALKERS[i], x = Math.round(ox + ((p[0] + t * p[1]) % 760 + 760) % 760 - 60), y = 152;
      var step = Math.floor(t * 6 + i) % 2, dir = p[1] > 0 ? 1 : -1;
      R(ctx, x - 2, y - 17, 5, 5, '#e8b48e');
      R(ctx, x - 2, y - 18, 5, 2, p[3]);
      R(ctx, x - 3, y - 12, 7, 8, p[2]);
      if (p[4]) { R(ctx, x - 1, y - 12, 1, 4, RED); R(ctx, x, y - 8, 2, 2, WHITE); } // lanyard
      R(ctx, x - 2 + step, y - 4, 2, 4, INK);
      R(ctx, x + 1 - step, y - 4, 2, 4, INK);
      if (i === 1) { R(ctx, x + dir * 4, y - 11, 3, 4, WHITE); R(ctx, x + dir * 4, y - 12, 3, 1, '#6a4a3a'); }
    }
  }

  // A pigeon on the planter's edge that hops off when Mark comes close.
  function pigeon(ctx, mx, t, ox) {
    var px = ox + 30, near = Math.abs(mx - px) < 40;
    var x = px + (near ? 8 : 0), y = near ? 120 - Math.floor(t * 8) % 2 * 2 : 138;
    var face = near ? 1 : (Math.floor(t / 1.8) % 2 ? 1 : -1);
    R(ctx, x - 3, y - 4, 7, 4, '#8a8f9c');
    R(ctx, x + face * 3 - (face < 0 ? 2 : 0), y - 7, 3, 3, '#6c7180');
    R(ctx, x + face * 3 + (face > 0 ? 2 : -3), y - 6, 1, 1, '#e3a13a');
    if (near) R(ctx, x - 4, y - 6 - Math.floor(t * 12) % 2 * 2, 9, 2, '#b8bcc6');
  }

  // Noon glare sweeping over the glass, and a flyer blowing along.
  function glare(ctx, env) {
    var t = env.t || 0, g = Math.round(GX + ((env.markX || 0) * 0.4) % GW);
    D.alpha(ctx, 0.12, function () {
      D.poly(ctx, [g, GY, g + 14, GY, g - 30, GB, g - 44, GB], WHITE);
      D.poly(ctx, [g + 22, GY, g + 26, GY, g - 18, GB, g - 22, GB], WHITE);
    });
    var p = (t * 0.07) % 1, fx = Math.round(-20 + p * 700), fy = Math.round(150 - Math.abs(Math.sin(t * 2.3)) * 18);
    R(ctx, fx, fy, 5, 4, WHITE);
    R(ctx, fx + 1, fy + 1, 3, 1, RED);
  }

  // The reflections slide against the building, seen through its panes.
  var REFLECT = -0.05, WALL = 0.03;

  TM.sets.define('a2', {
    label: '#1d3a5a', caption: '#ffffff', captionShadow: '#1d2a3a', greet: '#fff2b0',
    tile: {
      solid: '#555960', top: '#e4dfd2', seam: '#474a51', oneWay: '#353b44', oneTop: '#f2eee4',
      shadow: '#1c2028', ball: RED, ballHi: '#ffd0c0', pit: '#0f0d12', pitEdge: '#3a3d45'
    },
    layers: function () {
      return [
        { factor: 0, draw: sky, after: function (ctx, env) { clouds(ctx, env.t || 0); } },
        { factor: 0.015, draw: far },
        { factor: REFLECT, clip: [GX, GY, GW, GB - GY, WALL], draw: reflect, after: function (ctx, env) {
          inside(ctx, env.t || 0, D.shift(env.markX, WALL));
        } },
        { factor: REFLECT, clip: [506, 60, 140, 90, WALL], draw: reflect },
        { factor: WALL, draw: building, after: function (ctx, env, K, ox) {
          var t = env.t || 0;
          door(ctx, t, ox);
          // the banner's lower edge ripples
          for (var k = 0; k < 11; k++) R(ctx, ox + 442 + k * 16, bannerBottom + Math.max(0, D.sway(t, 3, 1, k)), 14, 1, '#e8dcc0');
        } },
        { factor: 0.06, draw: street, after: function (ctx, env, K, ox) {
          walkers(ctx, env.t || 0, ox);
          pigeon(ctx, env.markX, env.t || 0, ox);
        } }
      ];
    },
    frontLayers: function () { return [{ factor: 0, after: glare }]; }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

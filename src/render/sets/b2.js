(function (root) { var TM = root.TM = root.TM || {};

  // Memory B, scene 2: under the couch, where the Roomba does its fieldwork.
  // Layers, back to front: the couch's underside (fabric, webbing, springs)
  // over the dim space beneath, the wall's baseboard and outlet far behind;
  // the cable runs and the power strip along the back; the lost things on
  // the floor (pens, a coin, a paperclip, a crumpled program, a button) and
  // the lanyard hanging from the frame with its badge; dust bunnies and the
  // Roomba's "Floor Studies" notice. In front: daylight slanting in under
  // the skirt with dust in it, and the couch leg's turned wood over its tiles.

  // This set's colours on top of TM.looks (bg, sheet, ink, bot, link, rule, shade).
  var EXTRAS = {
    paper: { dim1: '#e8c4d0', dim2: '#d7aabb', couch: '#4a3044', couchL: '#6c4a64', wood: '#8a5a44', dust: '#b8a2ad', pen: '#2b3fd6', gold: '#f3c04a', light: '#fff3c4', orange: '#f39a4a' },
    corp: { dim1: '#bcc7d1', dim2: '#a5b2bf', couch: '#2a3644', couchL: '#465466', wood: '#6a5a4a', dust: '#9aa6b2', pen: '#2b3fd6', gold: '#e8c04a', light: '#f2fbff', orange: '#f39a4a' },
    term: { dim1: '#d6c399', dim2: '#c4ad80', couch: '#3a2418', couchL: '#5a3a28', wood: '#7a4a2a', dust: '#a89878', pen: '#2b3fd6', gold: '#e8b84a', light: '#fff0c0', orange: '#f39a4a' }
  };

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  var BUNNIES = [[276, 0], [452, 1], [612, 2]];
  var LEG_X = 448, LEG_Y = 112; // the couch leg's tiles (cols 28-29, rows 7-9)

  // The couch's underside and the dim space beneath it.
  function under(c, K) {
    R(c, -20, 0, 680, 176, K.dim1);
    R(c, -20, 24, 680, 40, K.dim2);
    R(c, -20, 64, 680, 6, K.shade);
    // the far wall, its baseboard and an outlet
    R(c, -20, 118, 680, 32, K.shade);
    R(c, -20, 118, 680, 1, K.dim2);
    R(c, -20, 140, 680, 10, K.dim1);
    R(c, -20, 140, 680, 1, K.rule);
    R(c, 520, 122, 14, 14, K.sheet); R(c, 524, 125, 2, 4, K.ink); R(c, 529, 125, 2, 4, K.ink);
    R(c, 524, 131, 7, 2, K.ink);
  }

  // The couch's underside overhead: fabric, webbing, springs, the frame.
  function couch(c, K) {
    R(c, -20, 0, 680, 20, K.couch);
    for (var x = -40; x < 680; x += 40) {
      D.poly(c, [x, 0, x + 8, 0, x + 30, 20, x + 22, 20], K.couchL);
    }
    // coil springs peeking between the straps
    for (x = 112; x < 660; x += 96) {
      for (var k = 0; k < 4; k++) R(c, x + (k % 2) * 4, 6 + k * 3, 8, 1, K.dust);
    }
    // the frame rail with staples
    R(c, -20, 20, 680, 5, K.wood);
    R(c, -20, 24, 680, 1, K.ink);
    for (x = -6; x < 660; x += 34) R(c, x, 21, 4, 1, K.sheet);
    // stuffing poking out where the webbing has torn
    var tufts = [[214, 0], [470, 1]];
    for (var i = 0; i < tufts.length; i++) {
      var tx = tufts[i][0];
      D.disc(c, tx, 28, 6, K.sheet); D.disc(c, tx + 7, 31, 4, K.sheet); D.disc(c, tx - 6, 30, 3, K.sheet);
      R(c, tx - 3, 33, 6, 1, K.rule);
    }
    // a tag sewn to the underside
    R(c, 584, 25, 20, 14, K.sheet); R(c, 587, 29, 14, 1, K.rule); R(c, 587, 32, 10, 1, K.rule);
  }

  // Cable runs and the power strip along the back.
  function cables(c, K) {
    R(c, 0, 134, 640, 3, K.ink);
    R(c, 120, 131, 400, 2, K.couch);
    for (var x = 40; x < 640; x += 90) { R(c, x, 132, 3, 6, K.sheet); }
    // a cord climbing up to the couch (a lamp somewhere above)
    R(c, 612, 25, 3, 112, K.couch);
    R(c, 610, 60, 7, 3, K.sheet);
    // the power strip with three plugs
    R(c, 540, 140, 64, 10, K.sheet); R(c, 540, 148, 64, 2, K.rule);
    R(c, 548, 136, 8, 6, K.ink); R(c, 566, 136, 8, 6, K.couch); R(c, 584, 136, 8, 6, K.ink);
    R(c, 551, 128, 2, 8, K.ink); R(c, 587, 126, 2, 10, K.ink);
  }

  // The lost things, huge from down here: a pen, a coin on its edge, a
  // paperclip leaning on the wall, a crumpled program, a sock, a button; and
  // the Roomba's Floor Studies tent card.
  function lost(c, K) {
    // a paperclip standing against the wall on the left
    var px = 16, py = 58;
    R(c, px, py, 3, 84, K.dust); R(c, px + 22, py + 6, 3, 78, K.dust);
    R(c, px, py, 25, 3, K.dust); R(c, px + 6, py + 10, 3, 70, K.dust);
    R(c, px + 14, py + 10, 3, 64, K.dust); R(c, px + 6, py + 10, 11, 3, K.dust);
    R(c, px + 6, py + 78, 19, 3, K.dust); R(c, px, py + 82, 3, 0, K.dust);
    R(c, px + 1, py + 1, 1, 82, K.sheet);
    // the long pen lying along the back, cap, clip and ink window
    R(c, 186, 132, 150, 14, K.pen);
    R(c, 186, 132, 150, 3, '#6a7aff');
    R(c, 186, 144, 150, 2, K.ink);
    D.poly(c, [336, 132, 356, 139, 336, 146], K.sheet);
    R(c, 354, 138, 4, 2, K.ink);
    R(c, 166, 130, 22, 18, K.ink);
    R(c, 170, 126, 28, 4, K.ink);
    R(c, 230, 136, 30, 4, '#8a9aff');
    // a coin on its edge, leaning on the wall
    D.disc(c, 404, 128, 22, K.orange);
    D.disc(c, 404, 128, 19, K.gold);
    D.disc(c, 404, 128, 11, K.orange);
    D.disc(c, 404, 128, 9, K.gold);
    R(c, 403, 122, 3, 12, K.orange); R(c, 401, 123, 2, 2, K.orange); R(c, 400, 133, 9, 2, K.orange);
    R(c, 392, 112, 6, 3, K.sheet);
    // a crumpled program, some of its lines still showing
    D.disc(c, 500, 132, 17, K.sheet);
    D.poly(c, [484, 126, 492, 112, 500, 120], K.sheet);
    D.poly(c, [506, 116, 516, 122, 510, 128], K.rule);
    R(c, 488, 126, 20, 1, K.rule); R(c, 490, 131, 18, 2, K.bot); R(c, 486, 136, 24, 1, K.rule);
    R(c, 492, 141, 14, 1, K.rule); R(c, 502, 124, 8, 2, K.link);
    // a striped sock
    R(c, 104, 144, 30, 7, K.sheet); D.disc(c, 104, 147, 4, K.sheet);
    for (var k = 0; k < 4; k++) R(c, 112 + k * 6, 144, 2, 7, K.link);
    R(c, 130, 140, 8, 11, K.sheet); R(c, 130, 140, 8, 2, K.link);
    // a button and a bottle cap
    D.disc(c, 300, 150, 6, K.bot); R(c, 297, 148, 2, 2, K.sheet); R(c, 302, 148, 2, 2, K.sheet);
    R(c, 436, 146, 14, 6, K.orange); R(c, 436, 146, 14, 1, K.sheet);
    for (k = 0; k < 4; k++) R(c, 437 + k * 4, 151, 2, 1, K.ink);
    // crumbs
    var crumbs = [[150, 152], [158, 150], [232, 153], [318, 151], [540, 153], [470, 152]];
    for (var i = 0; i < crumbs.length; i++) R(c, crumbs[i][0], crumbs[i][1], 2, 2, K.orange);
    // the Roomba's field notice, pinned up over its beat
    var tw = TM.font.width(P.floorStudies, 1) + 10, tx = 132, ty = 104;
    R(c, tx + 2, ty + 2, tw, 17, K.dim2);
    R(c, tx, ty, tw, 17, K.sheet);
    R(c, tx, ty, tw, 2, K.bot);
    TM.font.text(c, P.floorStudies, tx + 5, ty + 5, K.ink, 1);
    R(c, tx + tw / 2 - 1, ty - 1, 3, 3, K.link);
  }

  // The lanyard looped over a staple, its badge turning slowly.
  function lanyard(ctx, K, t, ox) {
    var sw = D.sway(t, 1.3, 2, 0), x = ox + 90 + sw;
    D.poly(ctx, [ox + 70, 25, ox + 74, 25, x + 2, 62, x - 2, 62], K.bot);
    D.poly(ctx, [ox + 108, 25, ox + 112, 25, x + 2, 62, x - 2, 62], K.bot);
    for (var k = 0; k < 4; k++) R(ctx, ox + 74 + k * 4 + Math.round(sw * k / 4), 32 + k * 8, 2, 1, K.sheet);
    R(ctx, x - 2, 60, 5, 4, K.ink);
    var turn = Math.floor(t / 2.2) % 4 === 3;
    var w = turn ? 6 : 68;
    R(ctx, x - w / 2, 64, w, 24, turn ? K.ink : K.sheet);
    if (!turn) {
      R(ctx, x - 34, 64, 68, 6, K.bot);
      TM.font.text(ctx, P.badge, x - TM.font.width(P.badge, 1) / 2, 72, K.ink, 1);
      R(ctx, x - 24, 82, 48, 1, K.rule);
    }
  }

  // A spider lowering itself on a thread from the frame, and back up.
  function spider(ctx, K, t, ox) {
    var x = ox + 318, len = 14 + Math.round((Math.sin(t * 0.9) + 1) * 12);
    R(ctx, x, 25, 1, len, K.ink);
    var y = 25 + len;
    R(ctx, x - 2, y, 5, 4, K.ink);
    var f = Math.floor(t * 6) % 2;
    R(ctx, x - 4, y + 1 - f, 2, 1, K.ink); R(ctx, x + 3, y + 1 - f, 2, 1, K.ink);
    R(ctx, x - 4, y + 3 + f, 2, 1, K.ink); R(ctx, x + 3, y + 3 + f, 2, 1, K.ink);
    R(ctx, x - 1, y + 1, 1, 1, K.sheet); R(ctx, x + 1, y + 1, 1, 1, K.sheet);
  }

  // Dust bunnies quiver, and roll away a little when Mark comes near.
  function bunnies(ctx, K, mx, t, ox) {
    for (var i = 0; i < BUNNIES.length; i++) {
      var bx = BUNNIES[i][0] + ox, d = bx - mx, near = Math.abs(d) < 46;
      var x = bx + (near ? (d > 0 ? 10 : -10) : 0), y = 152 - (near ? Math.floor(t * 10 + i) % 2 : 0);
      var q = Math.floor(t * 3 + i) % 2;
      D.disc(ctx, x, y - 7, 8, K.dust);
      R(ctx, x - 11, y - 8 + q, 3, 1, K.dust); R(ctx, x + 9, y - 9 - q, 3, 1, K.dust);
      R(ctx, x - 4, y - 17, 1, 3, K.dust); R(ctx, x + 3, y - 17 + q, 1, 3, K.dust); R(ctx, x - 9, y - 13, 2, 1, K.dust);
      var bl = ((t + i * 1.3) % 4) < 0.15;
      R(ctx, x - 3, y - 9 + (bl ? 1 : 0), 2, bl ? 1 : 2, K.ink); R(ctx, x + 2, y - 9 + (bl ? 1 : 0), 2, bl ? 1 : 2, K.ink);
    }
  }

  function led(ctx, K, t, ox) {
    R(ctx, ox + 596, 143, 3, 2, Math.floor(t * 1.5) % 2 ? K.orange : K.rule);
  }

  // Daylight slanting in under the skirt, and the couch leg's turned wood
  // with a brass foot, inside its own tiles only.
  function light(c, K) {
    D.alpha(c, 0.16, function () {
      D.poly(c, [0, 25, 70, 25, 250, 160, 120, 160], K.light);
      D.poly(c, [600, 25, 640, 25, 640, 160, 520, 160], K.light);
    });
    var x = LEG_X;
    R(c, x + 4, LEG_Y + 3, 24, 45, K.wood);
    R(c, x + 4, LEG_Y + 3, 4, 45, K.couchL);
    for (var i = 0; i < 3; i++) R(c, x + 2, LEG_Y + 12 + i * 11, 28, 3, K.couch);
    R(c, x + 6, LEG_Y + 40, 20, 8, K.gold);
    R(c, x + 6, LEG_Y + 40, 20, 1, K.sheet);
  }

  // Dust motes turning in the light.
  function motes(ctx, env, K) {
    var t = env.t || 0;
    for (var i = 0; i < 9; i++) {
      var p = (t * 0.04 + i / 9) % 1;
      R(ctx, Math.round(40 + i * 18 + p * 60 + D.sway(t, 0.7, 4, i)), Math.round(40 + p * 110), 1, 1, K.light);
    }
  }

  TM.sets.define('b2', {
    label: '#FCEEF2', caption: '#2A1E24', captionShadow: '#FCEEF2', greet: '#5A3DA6',
    tile: TM.looks.tile('paper'),
    palette: function (look) { return TM.looks.extend(look, EXTRAS); },
    dress: true,
    layers: function () {
      return [
        { factor: 0.01, draw: under },
        { factor: 0.025, draw: cables, after: function (ctx, env, K, ox) { led(ctx, K, env.t || 0, ox); } },
        { factor: 0.04, draw: couch, after: function (ctx, env, K, ox) {
          spider(ctx, K, env.t || 0, ox);
          lanyard(ctx, K, env.t || 0, ox);
        } },
        { factor: 0.05, draw: lost, after: function (ctx, env, K, ox) { bunnies(ctx, K, env.markX, env.t || 0, ox); } }
      ];
    },
    frontLayers: function () { return [{ factor: 0, draw: light, after: motes }]; }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

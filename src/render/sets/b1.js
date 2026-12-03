(function (root) { var TM = root.TM = root.TM || {};

  // Memory B, scene 1: the Sri Sattha Building lobby, drawn as if the Journal
  // had printed it. Layers, back to front: the street seen through the glass
  // (towers, palms, the skytrain going by); the paper wall with its ruled
  // lines, the glazing, columns, the building's name over the reception desk,
  // the "Adapt | abilities" banner, the taxi sign, the room directory and the
  // lift to the 2nd floor; then the notice board with the tuk-tuk sheet,
  // plants, a water cooler and a bench. In front: pendant lamps and their light.

  // This set's colours on top of TM.looks (bg, sheet, ink, bot, link, rule, shade).
  var EXTRAS = {
    paper: { sky: '#e6f1f2', city: '#c4b3c9', leaf: '#6f9a7c', blue: '#2b3fd6', orange: '#f39a4a', pink: '#ff3d8b', glow: '#fff3c4' },
    corp: { sky: '#e4eef3', city: '#9fb0bf', leaf: '#4f8f86', blue: '#2b3fd6', orange: '#f39a4a', pink: '#ff3d8b', glow: '#f2fbff' },
    term: { sky: '#f2e6c8', city: '#c2a878', leaf: '#7a8a4a', blue: '#2b3fd6', orange: '#f39a4a', pink: '#ff3d8b', glow: '#fff0c0' }
  };

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  var GX = 146, GY = 20, GW = 258, GH = 126; // the glazed wall, in wall coordinates
  // Per-frame positions, kept out of the draw calls.
  var FANS = [260, 520];
  var LAMPS = [60, 300, 396];


  // The street through the glass: sky, towers, palms, the skytrain viaduct.
  function street(c, K) {
    {
      R(c, GX - 10, GY, GW + 20, GH, K.sky);
      var towers = [[146, 60, 20], [168, 44, 16], [188, 70, 26], [218, 52, 14], [236, 38, 22], [262, 64, 18],
        [284, 48, 24], [312, 72, 16], [332, 40, 20], [356, 58, 30], [390, 50, 20]];
      for (var i = 0; i < towers.length; i++) {
        var tw = towers[i];
        R(c, tw[0], tw[1], tw[2], GY + GH - tw[1], K.city);
        for (var y = tw[1] + 4; y < 112; y += 6) for (var x = tw[0] + 3; x < tw[0] + tw[2] - 3; x += 5) R(c, x, y, 2, 3, K.sky);
      }
      var palms = [168, 258, 350];
      for (i = 0; i < palms.length; i++) {
        var px = palms[i];
        R(c, px, 104, 3, 44, K.leaf);
        D.poly(c, [px + 1, 102, px - 16, 110, px - 12, 106], K.leaf);
        D.poly(c, [px + 1, 102, px + 18, 110, px + 14, 105], K.leaf);
        D.poly(c, [px + 1, 102, px - 10, 96, px - 3, 96], K.leaf);
        D.poly(c, [px + 1, 102, px + 12, 94, px + 6, 96], K.leaf);
      }
      R(c, GX - 10, 80, GW + 20, 5, K.shade);
      for (x = 160; x < 420; x += 60) R(c, x, 85, 6, 61, K.shade);
    }
  }

  function wall(c, K) {
    {
      // the wall with a window cut in it (drawn round the glass)
      R(c, -20, 0, 680, GY, K.bg);
      R(c, -20, GY, GX + 20, 176 - GY, K.bg);
      R(c, GX + GW, GY, 680 - GX - GW, 176 - GY, K.bg);
      R(c, GX, GY + GH, GW, 176 - GY - GH, K.bg);
      for (var y = 30; y < 160; y += 12) {
        R(c, -20, y, GX + 20, 1, K.rule);
        R(c, GX + GW, y, 680 - GX - GW, 1, K.rule);
      }
      R(c, -20, 0, 680, 16, K.shade);
      R(c, -20, 16, 680, 2, K.rule);
      for (var x = 100; x < 640; x += 90) R(c, x, 4, 24, 3, K.sheet);
      // glazing
      R(c, GX, GY, GW, 3, K.ink);
      R(c, GX, GY + GH - 2, GW, 3, K.ink);
      for (x = GX; x <= GX + GW - 2; x += 43) R(c, x, GY, 2, GH, K.ink);
      // columns
      var cols = [116, 404];
      for (var i = 0; i < cols.length; i++) {
        R(c, cols[i], 18, 26, 142, K.sheet);
        R(c, cols[i] + 20, 18, 6, 142, K.shade);
        R(c, cols[i] - 2, 18, 30, 4, K.shade);
      }
      // the theme banner, after the exhibition page
      var bx = 12, by = 24, bw = 98, bh = 66;
      R(c, bx + 10, 18, 1, 6, K.ink); R(c, bx + bw - 11, 18, 1, 6, K.ink);
      R(c, bx, by, bw, bh, K.blue);
      for (y = 0; y < 22; y++) {
        var half = Math.floor(Math.sqrt(22 * 22 - (21 - y) * (21 - y)));
        R(c, bx + bw - half, by + y, half, 1, K.orange);
      }
      var lines = TM.font.wrap(P.theme, bw - 12, 1);
      for (i = 0; i < lines.length; i++) {
        TM.font.text(c, lines[i], bx + 6, by + 28 + i * 11, '#ffffff', 1);
        var bar = lines[i].indexOf('|');
        if (bar >= 0) TM.font.text(c, '|', bx + 6 + bar * 6, by + 28 + i * 11, K.pink, 1);
      }
      R(c, bx + 6, by + 54, 30, 2, K.orange);
      R(c, bx + 6, by + 58, 18, 2, K.pink);
      // building name over the reception desk
      TM.font.text(c, P.building, 8, 100, K.ink, 1);
      R(c, 8, 109, TM.font.width(P.building, 1), 1, K.link);
      // reception desk, kept low and pale so it never reads as a ledge
      R(c, 4, 140, 104, 20, K.shade);
      R(c, 4, 140, 104, 1, K.rule);
      R(c, 12, 146, 88, 1, K.rule);
      R(c, 70, 132, 14, 8, K.ink);
      R(c, 86, 136, 6, 4, K.sheet);
      // the taxi sign, hanging from the ceiling
      var taxi = TM.font.wrap(P.taxi, 120, 1), tw = 0;
      for (i = 0; i < taxi.length; i++) tw = Math.max(tw, TM.font.width(taxi[i], 1));
      var tx = 440, ty = 26;
      R(c, tx + 6, 18, 1, 4, K.ink); R(c, tx + tw - 6, 18, 1, 4, K.ink);
      R(c, tx - 5, ty - 4, tw + 10, taxi.length * 11 + 5, K.sheet);
      R(c, tx - 5, ty - 4, 3, taxi.length * 11 + 5, K.link);
      for (i = 0; i < taxi.length; i++) TM.font.text(c, taxi[i], tx, ty + i * 11, i === 0 ? K.link : K.ink, 1);
      // directory of rooms
      var dx = 432, dy = 68;
      R(c, dx, dy, 68, 50, K.ink);
      TM.font.text(c, P.roomsHeader, dx + Math.floor((68 - TM.font.width(P.roomsHeader, 1)) / 2), dy + 4, K.sheet, 1);
      R(c, dx + 6, dy + 12, 58, 1, K.bot);
      for (i = 0; i < P.rooms.length; i++) {
        TM.font.text(c, P.rooms[i], dx + 6, dy + 16 + i * 11, K.sheet, 1);
        TM.font.text(c, i === 0 ? '<' : '>', dx + 56, dy + 16 + i * 11, K.orange, 1);
      }
      // the lift to the 2nd floor
      R(c, 564, 44, TM.font.width(P.floor, 1) + 8, 12, K.bot);
      TM.font.text(c, P.floor, 568, 46, K.sheet, 1);
      var lx = 570;
      R(c, lx, 74, 48, 86, K.ink);
      R(c, lx + 4, 78, 19, 82, K.sky);
      R(c, lx + 25, 78, 19, 82, K.sky);
      R(c, lx + 21, 112, 1, 8, K.ink); R(c, lx + 26, 112, 1, 8, K.ink);
      R(c, lx + 14, 60, 20, 11, K.ink);
      // lobby floor behind the playfield
      R(c, -20, 150, 680, 10, K.shade);
      for (x = 0; x < 660; x += 32) R(c, x, 150, 1, 10, K.rule);
    }
  }

  // Notice board, plants, a water cooler, a bench with laptops and coffee.
  function props(c, K) {
    {
      R(c, 504, 74, 62, 70, K.shade);
      R(c, 504, 74, 62, 2, K.ink);
      R(c, 504, 142, 62, 2, K.ink);
      R(c, 504, 76, 2, 66, K.ink); R(c, 564, 76, 2, 66, K.ink);
      var pots = [[438, 144], [162, 144]];
      for (var i = 0; i < pots.length; i++) {
        var p = pots[i];
        R(c, p[0] - 6, p[1], 13, 16, K.link);
        R(c, p[0] - 7, p[1], 15, 3, K.ink);
        D.poly(c, [p[0], p[1], p[0] - 14, p[1] - 18, p[0] - 8, p[1] - 20], K.leaf);
        D.poly(c, [p[0], p[1], p[0] + 14, p[1] - 20, p[0] + 8, p[1] - 24], K.leaf);
        D.poly(c, [p[0], p[1], p[0] - 4, p[1] - 28, p[0] + 3, p[1] - 26], K.leaf);
      }
      R(c, 548, 146, 12, 14, K.sheet);
      R(c, 549, 132, 10, 14, K.sky);
      R(c, 551, 130, 6, 2, K.bot);
      R(c, 552, 150, 4, 2, K.link);
      R(c, 190, 148, 70, 3, K.shade);
      R(c, 194, 151, 2, 9, K.ink); R(c, 254, 151, 2, 9, K.ink);
      R(c, 202, 142, 12, 6, K.ink); R(c, 203, 143, 10, 4, K.sky);
      R(c, 222, 143, 4, 5, K.sheet); R(c, 222, 143, 4, 1, K.link);
      R(c, 236, 142, 12, 6, K.ink); R(c, 237, 143, 10, 4, K.bot);
      // the tuk-tuk sign-up sheet, pinned to the board
      var x = 508, y = 80, sheet = TM.font.wrap(P.tuktuk, 54, 1);
      R(c, x, y, 54, 58, K.sheet);
      R(c, x + 25, y - 1, 4, 3, K.link);
      for (i = 0; i < sheet.length; i++) TM.font.text(c, sheet[i], x + 2, y + 3 + i * 10, i < 2 ? K.ink : K.bot, 1);
      var base = y + 6 + sheet.length * 10;
      for (var k = 0; base + k * 5 < y + 56; k++) {
        R(c, x + 3, base + k * 5, 48, 1, K.rule);
        if (k < 2) R(c, x + 5 + k * 4, base + k * 5 - 2, 12 + k * 5, 2, K.bot);
      }
    }
  }

  function skytrain(ctx, K, t, ox) {
    var x = ox + ((t * 40) % 700) - 200;
    // muted, so it never reads as something to stand on
    R(ctx, x, 71, 120, 9, K.sheet);
    R(ctx, x, 77, 120, 2, K.rule);
    for (var k = 0; k < 10; k++) R(ctx, x + 4 + k * 12, 72, 7, 4, K.city);
    R(ctx, x + 116, 73, 3, 3, K.orange);
  }

  // The lift's floor number ticks between 1 and 2 with an arrow.
  function lift(ctx, K, t, ox) {
    var up = Math.floor(t / 2.5) % 2 === 0;
    TM.font.text(ctx, up ? '^' : 'v', ox + 587, 62, K.orange, 1);
    TM.font.text(ctx, up ? '2' : '1', ox + 595, 62, K.orange, 1);
  }

  // The sheet's bottom corner lifts in the draught.
  function sheetCorner(ctx, K, t, ox) {
    var x = ox + 508, y = 80, flap = Math.max(0, D.sway(t, 3.1, 2, 0));
    R(ctx, x + 48, y + 52 - flap, 6, 6 + flap, K.sheet);
    R(ctx, x + 48, y + 58, 6, flap, K.shade);
  }

  function deskScreen(ctx, K, t, ox) {
    var x = ox + 71, y = 133;
    R(ctx, x, y, 12, 6, K.sky);
    var w = 2 + (Math.floor(t * 3) % 8);
    R(ctx, x + 1, y + 1, w, 1, K.bot);
    R(ctx, x + 1, y + 3, 9 - Math.min(8, w), 1, K.orange);
  }

  function fans(ctx, K, t) {
    var list = FANS;
    for (var i = 0; i < list.length; i++) {
      var x = list[i], ph = Math.floor(t * 10 + i) % 3;
      R(ctx, x, 7, 2, 4, K.bg);
      R(ctx, x - 2, 10, 6, 3, K.bg);
      var w = [16, 9, 4][ph];
      R(ctx, x + 1 - w, 11, w * 2, 1, K.bg);
    }
  }

  // Conference people crossing the lobby: lanyards, a coffee, a laptop.
  var PEOPLE = [[0, 22, '#e8b48e', '#3a2a22', 0], [260, -17, '#a8714f', '#1f1a1a', 1], [520, 13, '#f1c7a5', '#d8c08a', 2]];
  function attendees(ctx, K, t) {
    for (var i = 0; i < PEOPLE.length; i++) {
      var p = PEOPLE[i], dir = p[1] > 0 ? 1 : -1;
      var x = Math.round(((p[0] + t * p[1]) % 760 + 760) % 760 - 60), y = 152, step = Math.floor(t * 5 + i) % 2;
      var shirt = [K.bot, K.link, K.city][p[4]];
      R(ctx, x - 3, y - 20, 7, 7, p[2]);
      R(ctx, x - 3, y - 21, 7, 3, p[3]);
      R(ctx, x + (dir > 0 ? 2 : -2), y - 18, 1, 1, K.ink);
      R(ctx, x - 4, y - 13, 9, 9, shirt);
      R(ctx, x - 1, y - 13, 1, 5, K.orange);
      R(ctx, x + 1, y - 13, 1, 5, K.orange);
      R(ctx, x - 1, y - 8, 3, 3, K.sheet);
      R(ctx, x - 3 + step, y - 4, 3, 4, K.ink);
      R(ctx, x + 1 - step, y - 4, 3, 4, K.ink);
      if (p[4] === 0) { R(ctx, x + dir * 5, y - 10, 3, 4, K.sheet); R(ctx, x + dir * 5, y - 10, 3, 1, K.link); }
      if (p[4] === 1) R(ctx, x + dir * 4, y - 11, 2, 8, K.ink);
    }
  }

  // Pendant lamps and their pools of light.
  function lamps(c, K) {
    for (var i = 0; i < LAMPS.length; i++) {
      var x = LAMPS[i];
      R(c, x, 16, 1, 12, K.ink);
      R(c, x - 4, 28, 9, 4, K.ink);
      R(c, x - 2, 32, 5, 1, K.glow);
      D.lightCone(c, x, 33, 70, 127, K.glow, 0.14);
    }
  }

  TM.sets.define('b1', {
    label: '#2A1E24', caption: '#2A1E24', captionShadow: '#FCEEF2', greet: '#5A3DA6',
    tile: TM.looks.tile('paper'),
    palette: function (look) { return TM.looks.extend(look, EXTRAS); },
    dress: true,
    layers: function () {
      return [
        { factor: 0.01, clip: [GX, GY, GW, GH, 0.025], draw: street,
          after: function (ctx, env, K, ox) { skytrain(ctx, K, env.t || 0, ox); } },
        { factor: 0.025, draw: wall,
          after: function (ctx, env, K, ox) { lift(ctx, K, env.t || 0, ox); deskScreen(ctx, K, env.t || 0, ox); } },
        { factor: 0, after: function (ctx, env, K) { fans(ctx, K, env.t || 0); attendees(ctx, K, env.t || 0); } },
        { factor: 0.045, draw: props, after: function (ctx, env, K, ox) { sheetCorner(ctx, K, env.t || 0, ox); } }
      ];
    },
    frontLayers: function () { return [{ factor: 0, draw: lamps }]; }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

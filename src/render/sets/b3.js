(function (root) { var TM = root.TM = root.TM || {};

  // Memory B, scene 3: the exhibition hall on the 2nd floor, as the Journal
  // would print it. Layers, back to front: the ruled paper wall under the
  // ceiling track; the works on the wall (the "Adapt | abilities" banner,
  // the Hermeneutic Machine with its turning gear, the Journal's screen
  // reloading itself over plinth 26, the Grand Hotel poster over 27, a small
  // screen over 25) with their labels; the Late-Breaking Works trolley;
  // visitors with lanyards. In front: pendant lamps and their light, the
  // plinths painted with their numbers, and Reviewer 2.1's stack of papers.

  // This set's colours on top of TM.looks (bg, sheet, ink, bot, link, rule, shade).
  var EXTRAS = {
    paper: { blue: '#2b3fd6', orange: '#f39a4a', pink: '#ff3d8b', glow: '#fff3c4', night: '#3a2a5e' },
    corp: { blue: '#2b3fd6', orange: '#f39a4a', pink: '#ff3d8b', glow: '#f2fbff', night: '#1d2a46' },
    term: { blue: '#2b3fd6', orange: '#f39a4a', pink: '#ff3d8b', glow: '#fff0c0', night: '#3a2418' }
  };

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  var LAMPS = [120, 330, 520];
  var JX = 216, JY = 110, JW = 56, JH = 36;   // the Journal's screen
  var HX = 272, HY = 16;                     // the Hermeneutic Machine
  var WALKERS = [[40, 14, 0], [400, -11, 1]];

  function card(c, K, lines, x, y, w) {
    R(c, x, y, w, lines.length * 9 + 4, K.sheet);
    R(c, x, y, 2, lines.length * 9 + 4, K.link);
    for (var i = 0; i < lines.length; i++) TM.font.text(c, lines[i], x + 5, y + 2 + i * 9, K.ink, 1);
  }

  // The room: ruled paper walls, the ceiling and its track, the floor line.
  function room(c, K) {
    R(c, -20, 0, 680, 176, K.bg);
    for (var y = 28; y < 150; y += 12) R(c, -20, y, 680, 1, K.rule);
    R(c, -20, 0, 680, 14, K.shade);
    R(c, -20, 14, 680, 2, K.ink);
    for (var x = 40; x < 640; x += 80) R(c, x, 4, 24, 3, K.sheet);
    R(c, -20, 150, 680, 10, K.shade);
    for (x = 0; x < 660; x += 40) R(c, x, 150, 1, 10, K.rule);
  }

  function wall(c, K) {
    var y, x;
    // the theme banner, after the exhibition page
    var bx = 8, by = 22, bw = 86, bh = 62;
    R(c, bx, by, bw, bh, K.blue);
    for (y = 0; y < 20; y++) {
      var half = Math.floor(Math.sqrt(20 * 20 - (19 - y) * (19 - y)));
      R(c, bx + bw - half, by + y, half, 1, K.orange);
    }
    var lines = TM.font.wrap(P.theme, bw - 10, 1);
    for (var i = 0; i < lines.length; i++) {
      TM.font.text(c, lines[i], bx + 5, by + 26 + i * 11, '#ffffff', 1);
      var bar = lines[i].indexOf('|');
      if (bar >= 0) TM.font.text(c, '|', bx + 5 + bar * 6, by + 26 + i * 11, K.pink, 1);
    }
    R(c, bx + 5, by + 52, 26, 2, K.orange);
    // the floor sign
    var fw = TM.font.width(P.floor, 1) + 8;
    R(c, 566, 16, 1, 6, K.ink); R(c, 566 + fw - 8, 16, 1, 6, K.ink);
    R(c, 560, 22, fw, 12, K.bot);
    TM.font.text(c, P.floor, 564, 24, K.sheet, 1);
    // 25: a small screen with its label
    R(c, 80, 100, 38, 26, K.ink);
    R(c, 82, 102, 34, 22, K.night);
    card(c, K, [P.plinths[0]], 66, 130, TM.font.width(P.plinths[0], 1) + 8);
    // 26: the Journal's screen on the wall, its label under the shelf
    R(c, JX - 2, JY - 2, JW + 4, JH + 4, K.ink);
    card(c, K, TM.font.wrap(P.journal, 72, 1), 122, 80, 78);
    R(c, JX + JW / 2 - 6, JY + JH + 2, 12, 4, K.ink);
    // 27: The Grand Hotel Galactic Center, a framed poster
    var gx = 432, gy = 76;
    R(c, gx - 2, gy - 2, 66, 30, K.ink);
    R(c, gx, gy, 62, 26, K.night);
    for (i = 0; i < 3; i++) R(c, gx + 12 + i * 2, gy + 12 - i, 18 - i * 4, 1, K.pink);
    D.disc(c, gx + 22, gy + 11, 3, K.glow);
    R(c, gx + 36, gy + 8, 16, 18, K.orange);
    R(c, gx + 40, gy + 4, 8, 4, K.orange);
    for (i = 0; i < 6; i++) R(c, gx + 38 + (i % 3) * 4, gy + 11 + Math.floor(i / 3) * 6, 2, 3, K.glow);
    card(c, K, TM.font.wrap(P.plinths[1], 90, 1), 424, 106, 92);
    // the Hermeneutic Machine: a framed diagram of wheels and arrows
    R(c, HX - 2, HY + 2, 150, 38, K.ink);
    R(c, HX, HY + 4, 146, 34, K.sheet);
    for (i = 0; i < 3; i++) {
      R(c, HX + 8 + i * 30, HY + 20, 20, 3, K.bot);
      D.poly(c, [HX + 28 + i * 30, HY + 17, HX + 34 + i * 30, HY + 21, HX + 28 + i * 30, HY + 25], K.bot);
    }
    R(c, HX + 8, HY + 31, 96, 1, K.rule);
    card(c, K, TM.font.wrap(P.plinths[2], 140, 1), HX - 2, HY + 44, 150);
  }

  // The Late-Breaking Works trolley under the shelf, its tag on the side.
  function trolley(c, K) {
    var x = 284, w = 86, lines = TM.font.wrap(P.lateBreaking, w - 6, 1);
    // stacks of papers on the top shelf
    for (var i = 0; i < 4; i++) {
      var h = 6 + (i * 5) % 8;
      R(c, x + 3 + i * 20, 118 - h, 17, h, K.sheet);
      for (var k = 0; k < h; k += 2) R(c, x + 3 + i * 20, 118 - h + k, 17, 1, K.rule);
      R(c, x + 5 + i * 20, 118 - h, 6, 1, K.link);
    }
    R(c, x, 118, w, 3, K.ink);
    R(c, x + w - 2, 104, 2, 14, K.ink); R(c, x + w - 8, 104, 8, 2, K.ink);
    // the side panel with the tag
    R(c, x, 121, w, lines.length * 9 + 4, K.sheet);
    R(c, x, 121, 2, lines.length * 9 + 4, K.bot);
    for (i = 0; i < lines.length; i++) TM.font.text(c, lines[i], x + 4, 123 + i * 9, K.ink, 1);
    var by = 125 + lines.length * 9;
    R(c, x, by, w, 2, K.ink);
    D.disc(c, x + 6, by + 4, 2, K.ink); D.disc(c, x + w - 6, by + 4, 2, K.ink);
  }

  // The Journal's page on its screen: lines rewrite themselves and the
  // reload bar sweeps across.
  function journal(ctx, K, t, ox) {
    var x = ox + JX, y = JY, n = Math.floor(t / 2.4);
    R(ctx, x, y, JW, JH, K.bg);
    R(ctx, x, y, JW, 7, K.ink);
    R(ctx, x + 3, y + 2, 20, 2, K.link);
    R(ctx, x + 4, y + 10, 9, 7, K.bot);
    TM.font.text(ctx, P.plinthNumbers[1], x + 16, y + 10, K.blue, 1);
    for (var i = 0; i < 3; i++) R(ctx, x + 4, y + 20 + i * 4, 22 + ((n * 7 + i * 11) % 26), 2, i === 1 ? K.link : K.ink);
    var sweep = (t % 2.4) / 2.4;
    R(ctx, x, y + JH - 4, Math.round(JW * sweep), 3, K.bot);
    if (sweep > 0.9) R(ctx, x, y + 8, JW, JH - 12, K.sheet);
  }

  // The small screen over 25, showing a slow pulse.
  function small(ctx, K, t, ox) {
    var p = Math.floor(t * 2) % 6;
    R(ctx, ox + 86 + p * 4, 112, 4, 4, K.pink);
    R(ctx, ox + 110 - p * 4, 106, 2, 2, K.glow);
  }

  // A wheel turning in the Hermeneutic Machine.
  function gear(ctx, K, t, ox) {
    var cx = ox + HX + 128, cy = HY + 21, a = t * 1.5;
    D.disc(ctx, cx, cy, 8, K.bot);
    D.disc(ctx, cx, cy, 3, K.sheet);
    for (var i = 0; i < 6; i++) {
      var u = a + i * Math.PI / 3;
      R(ctx, Math.round(cx + Math.cos(u) * 10) - 1, Math.round(cy + Math.sin(u) * 10) - 1, 3, 3, K.bot);
    }
    var b = -a * 1.6;
    D.disc(ctx, cx - 16, cy + 6, 5, K.link);
    R(ctx, Math.round(cx - 16 + Math.cos(b) * 3), Math.round(cy + 6 + Math.sin(b) * 3), 1, 1, K.sheet);
  }

  function stars(ctx, K, t, ox) {
    for (var i = 0; i < 5; i++) {
      if (Math.floor(t * 3 + i * 1.7) % 3 === 0) continue;
      R(ctx, ox + 436 + (i * 11) % 30, 79 + (i * 7) % 20, 1, 1, K.glow);
    }
  }

  // Visitors with lanyards, one carrying a coffee.
  function walkers(ctx, K, t, ox) {
    for (var i = 0; i < WALKERS.length; i++) {
      var p = WALKERS[i], dir = p[1] > 0 ? 1 : -1;
      var x = Math.round(ox + ((p[0] + t * p[1]) % 760 + 760) % 760 - 60), y = 152, step = Math.floor(t * 5 + i) % 2;
      R(ctx, x - 3, y - 20, 7, 7, i ? '#a8714f' : '#f1c7a5');
      R(ctx, x - 3, y - 21, 7, 3, i ? '#1f1a1a' : '#8a5a30');
      R(ctx, x + (dir > 0 ? 2 : -2), y - 18, 1, 1, K.ink);
      R(ctx, x - 4, y - 13, 9, 9, i ? K.bot : K.link);
      R(ctx, x - 1, y - 13, 1, 5, K.orange); R(ctx, x + 1, y - 13, 1, 5, K.orange);
      R(ctx, x - 1, y - 8, 3, 3, K.sheet);
      R(ctx, x - 3 + step, y - 4, 3, 4, K.ink);
      R(ctx, x + 1 - step, y - 4, 3, 4, K.ink);
      if (i === 0) { R(ctx, x + dir * 5, y - 10, 3, 4, K.sheet); R(ctx, x + dir * 5, y - 10, 3, 1, K.link); }
    }
  }

  // The plinths, painted over their tiles with their numbers.
  function plinths(ctx, K, level) {
    var rows = level.tiles, last = rows.length - 1, n = 0, r, k;
    for (k = 0; k < rows[0].length; k++) {
      for (r = 0; r < last; r++) {
        if (rows[r][k] !== '#' || (r > 0 && rows[r - 1][k] === '#')) continue;
        if (k > 0 && rows[r][k - 1] === '#') continue; // drawn with its left half
        var w = 1, h = 0;
        while (k + w < rows[r].length && rows[r][k + w] === '#') w++;
        while (r + h < last && rows[r + h][k] === '#') h++;
        var x = k * 16, y = r * 16, W = w * 16, H = h * 16;
        R(ctx, x, y + 3, W, H - 3, K.sheet);
        R(ctx, x + W - 3, y + 3, 3, H - 3, K.shade);
        R(ctx, x, y + H - 2, W, 2, K.shade);
        var num = P.plinthNumbers[n++] || '';
        TM.font.text(ctx, num, x + W / 2 - TM.font.width(num, 1) / 2 - 1, y + Math.min(8, H - 10), K.bot, 1);
      }
    }
  }

  // Reviewer 2.1's stack, held at the side while the reviewer waits.
  function stack(ctx, K, env) {
    var s = env.strip;
    if (!s) return;
    for (var i = 0; i < s.people.length; i++) {
      var p = s.people[i];
      if (p.id !== 'reviewer' || p.done) continue;
      var f = env.markX < p.x ? -1 : 1, x = Math.round(p.x + f * 12) - 5, y = Math.round(p.y);
      var lean = D.sway(env.t || 0, 1.7, 1, 0);
      for (var k = 0; k < 7; k++) {
        R(ctx, x + (k % 2) + (k > 3 ? lean : 0), y - 4 - k * 3, 11, 3, K.sheet);
        R(ctx, x + (k % 2) + (k > 3 ? lean : 0), y - 2 - k * 3, 11, 1, K.rule);
      }
      R(ctx, x + 2 + lean, y - 25, 7, 2, K.link);
    }
  }

  // Pendant lamps and their pools of light.
  function lamps(c, K) {
    for (var i = 0; i < LAMPS.length; i++) {
      var x = LAMPS[i];
      R(c, x, 16, 1, 8, K.ink);
      R(c, x - 4, 24, 9, 4, K.ink);
      R(c, x - 2, 28, 5, 1, K.glow);
      D.lightCone(c, x, 29, 80, 131, K.glow, 0.13);
    }
  }

  TM.sets.define('b3', {
    label: '#2A1E24', caption: '#2A1E24', captionShadow: '#FCEEF2', greet: '#5A3DA6',
    tile: TM.looks.tile('paper'),
    palette: function (look) { return TM.looks.extend(look, EXTRAS); },
    dress: true,
    layers: function () {
      return [
        { factor: 0.01, draw: room },
        { factor: 0.025, draw: wall, after: function (ctx, env, K, ox) {
          var t = env.t || 0;
          journal(ctx, K, t, ox);
          small(ctx, K, t, ox);
          gear(ctx, K, t, ox);
          stars(ctx, K, t, ox);
        } },
        { factor: 0.045, after: function (ctx, env, K, ox) { walkers(ctx, K, env.t || 0, ox); } },
        // the trolley stays with the wall so it never slides under plinth 27
        { factor: 0.025, draw: trolley }
      ];
    },
    frontLayers: function () {
      return [{ factor: 0, draw: lamps, after: function (ctx, env, K) {
        if (env.strip) plinths(ctx, K, env.strip.level);
        stack(ctx, K, env);
      } }];
    }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

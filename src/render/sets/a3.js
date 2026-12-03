(function (root) { var TM = root.TM = root.TM || {};

  // Memory A, scene 3: the exhibition gallery, cool and dim, lit by its
  // screens. Layers, back to front: the dark ceiling with its track lights;
  // the far wall with the projected slide and the blue cables; the works
  // (the HeartBeats LED box that Dene points at, the "You're On" screen on
  // its table, the Nanowatt plinth with the beige computer, its CRT and the
  // printer parked beside it); then visitors standing about. In front: the
  // projector beam and spotlight cones with dust in them, the screens' glow,
  // and the gallery plinths and partition painted over their tiles.

  var WALL = '#24263a', WALL_L = '#2e3148', WALL_D = '#1a1b29', FLOOR_B = '#3a3c50';
  var PLINTH = '#e9e6df', PLINTH_S = '#b9b5ab', SLIDE = '#8fd4ee', SLIDE_D = '#4f9cc4';
  var LED_R = '#ff4d4d', LED_B = '#4d7dff', GREEN = '#5cf08a', SCREEN = '#0e1318';
  var BEIGE = '#d9c9a0', BEIGE_D = '#a89870', CABLE = '#3aaee0', INK = '#111117', SPOT = '#fff2cc';

  var D = TM.draw, R = D.rect, P = TM.text.posters;
  var SPOTS = [[60, 52], [296, 110], [456, 76], [600, 40]];
  var VISITORS = [[236, '#6a8f4e', '#3a2a22', 1], [596, '#8a5aa0', '#d8c08a', -1], [150, '#c0504d', '#1f1a1a', 1]];
  var YX = 408, YY = 74, YW = 98, YH = 50; // the You're On monitor
  var LEDX = 56, LEDY = 56;               // the HeartBeats box

  function wall(c) {
    R(c, -20, 0, 680, 176, WALL);
    // pools of light on the wall from the spots
    for (var i = 0; i < SPOTS.length; i++) D.disc(c, SPOTS[i][0], SPOTS[i][1] + 30, 30, WALL_L);
    // the back floor line
    R(c, -40, 150, 720, 10, FLOOR_B);
    R(c, -40, 150, 720, 1, '#4a4d66');
    // the projected slide over the LED box
    R(c, 92, 16, 120, 26, SLIDE);
    for (var k = 0; k < 2; k++) R(c, 100, 21 + k * 7, 70 + (k * 23) % 40, 3, SLIDE_D);
    R(c, 178, 36, 26, 2, SLIDE_D);
    // blue cables in loops on the wall, held by clips
    var cx = 520;
    R(c, cx, 22, 120, 3, CABLE);
    R(c, cx, 22, 3, 16, CABLE);
    R(c, cx, 36, 90, 3, CABLE);
    R(c, cx + 88, 36, 3, 18, CABLE);
    R(c, cx + 88, 52, 40, 3, CABLE);
    for (k = 0; k < 5; k++) R(c, cx + 10 + k * 24, 21, 3, 5, INK);
    // a third work: a framed print on the right wall
    R(c, 588, 64, 40, 28, PLINTH);
    R(c, 591, 67, 34, 22, '#c0504d');
    D.disc(c, 608, 78, 7, '#f2c230');
    R(c, 591, 84, 34, 5, '#2a2c3e');
  }

  // The LED box, the You're On table and the Nanowatt plinth.
  function works(c) {
    // HeartBeats: a metal box on the wall, a cable trailing to the floor
    R(c, LEDX - 2, LEDY - 2, 24, 34, '#8a8f9c');
    R(c, LEDX, LEDY, 20, 30, '#6c7180');
    R(c, LEDX + 20, LEDY - 2, 3, 34, '#4a4f5c');
    for (var k = 0; k < 4; k++) R(c, LEDX - 1, LEDY + 2 + k * 8, 1, 1, '#c8a040');
    R(c, LEDX + 10, LEDY + 32, 1, 10, INK);
    R(c, LEDX + 9, LEDY + 42, 1, 30, INK);
    R(c, LEDX + 10, LEDY + 72, 1, 30, INK);
    R(c, LEDX + 11, LEDY + 102, 12, 1, INK);
    var lw = TM.font.width(P.heartbeats, 1) + 6;
    R(c, 82, 78, lw, 11, PLINTH);
    TM.font.text(c, P.heartbeats, 85, 80, INK, 1);
    // You're On: monitor on a stand, table with headphones and a mouse
    R(c, YX - 6, 132, YW + 12, 18, PLINTH);
    R(c, YX - 6, 132, YW + 12, 2, '#ffffff');
    R(c, YX - 6, 146, YW + 12, 4, PLINTH_S);
    R(c, YX + YW / 2 - 8, YY + YH, 16, 6, '#9a9ea8');
    R(c, YX + YW / 2 - 12, 130, 24, 2, '#9a9ea8');
    R(c, YX - 2, YY - 2, YW + 4, YH + 4, INK);
    R(c, YX + YW / 2, YY - 1, 1, 1, '#2a8a4a');
    D.disc(c, YX + 8, 128, 4, INK); D.disc(c, YX + 8, 128, 2, PLINTH_S);
    D.disc(c, YX + 18, 128, 4, INK); D.disc(c, YX + 18, 128, 2, PLINTH_S);
    R(c, YX + 8, 122, 11, 2, INK);
    R(c, YX + 80, 127, 6, 4, '#ffffff');
    R(c, YX + 82, 120, 1, 7, '#ffffff');
    var yw = TM.font.width(P.youreOn, 1) + 6;
    R(c, YX + YW - yw + 4, 137, yw, 9, '#ffffff');
    TM.font.text(c, P.youreOn, YX + YW - yw + 7, 138, INK, 1);
    // Nanowatt: plinth, beige computer, a small CRT, the printer beside it
    var nx = 254;
    R(c, nx, 130, 52, 20, PLINTH);
    R(c, nx, 130, 52, 2, '#ffffff');
    R(c, nx + 46, 130, 6, 20, PLINTH_S);
    R(c, nx + 4, 124, 36, 6, BEIGE);
    R(c, nx + 4, 122, 36, 2, BEIGE_D);
    for (k = 0; k < 8; k++) R(c, nx + 6 + k * 4, 125, 3, 1, '#5a5040');
    for (k = 0; k < 7; k++) R(c, nx + 8 + k * 4, 127, 3, 1, '#5a5040');
    R(c, nx + 34, 125, 4, 2, '#c05030');
    R(c, nx + 8, 104, 34, 18, BEIGE_D);
    R(c, nx + 10, 106, 30, 14, '#1a2a1c');
    R(c, nx + 14, 122, 22, 2, BEIGE_D);
    var nw = TM.font.width(P.nanowatt, 1) + 4;
    R(c, nx + 26 - nw / 2, 138, nw, 9, '#ffffff');
    TM.font.text(c, P.nanowatt, nx + 28 - nw / 2, 139, INK, 1);
    // the printer, parked
    var px = 316;
    R(c, px, 136, 30, 14, '#a9abb0');
    R(c, px + 2, 134, 26, 2, '#cfd1d5');
    for (k = 0; k < 5; k++) R(c, px + 3 + k * 3, 140, 2, 7, '#7f8187');
    R(c, px + 22, 140, 6, 2, '#4a4c52');
    R(c, px + 6, 131, 16, 3, '#f4f4f0');
  }

  // The ceiling and its track, overhead and still.
  function ceiling(c) {
    R(c, 0, 0, 640, 12, WALL_D);
    R(c, 0, 12, 640, 2, '#3a3d55');
    for (var x = 20; x < 640; x += 64) R(c, x, 4, 30, 2, '#2a2c3e');
  }

  // The LEDs pulse like a heartbeat: lub, dub, rest, sweeping up the box.
  function leds(ctx, t, ox) {
    var beat = t % 1.1, lub = beat < 0.12, dub = beat > 0.22 && beat < 0.34;
    for (var r = 0; r < 6; r++) {
      for (var k = 0; k < 3; k++) {
        var on = (r + k + Math.floor(t * 4)) % 3;
        var col = [LED_R, LED_B, PLINTH][(r + k) % 3];
        if (!lub && !dub && on === 0) col = '#3a3f4c';
        R(ctx, ox + LEDX + 3 + k * 6, LEDY + 3 + r * 4 + 1, 3, 2, col);
      }
    }
    if (lub || dub) D.glow(ctx, ox + LEDX + 10, LEDY + 15, 18, lub ? LED_R : LED_B, 0.18);
  }

  // The slide text changes now and then.
  function slide(ctx, t, ox) {
    var n = Math.floor(t / 3.3) % 3;
    R(ctx, ox + 100 + ((n * 17) % 30), 36, 18 + n * 6, 1, SLIDE_D);
  }

  // You're On: idle bars wander; within 60px of Mark it finds a face.
  function youreOn(ctx, t, mx, ox) {
    var x = ox + YX, y = YY, near = Math.abs(mx - (ox + YX + YW / 2)) < 60;
    R(ctx, x, y, YW, YH, SCREEN);
    // the camera's view, a pale room
    R(ctx, x, y + 10, YW, 30, '#1c2630');
    R(ctx, x + 60, y + 12, 18, 26, '#2c3a46');
    var labels = P.readout;
    for (var i = 0; i < 2; i++) {
      var by = y + 12 + i * 11, full = near ? (i === 0 ? 0.999 : 0.7 + 0.25 * Math.abs(Math.sin(t * 9))) : 0.25 + 0.2 * Math.abs(Math.sin(t * 1.3 + i * 2));
      R(ctx, x + 2, by, YW - 4, 9, '#3a4652');
      R(ctx, x + 2, by, Math.round((YW - 4) * full), 9, GREEN);
      TM.font.text(ctx, labels[i], x + 4, by + 1, INK, 1);
    }
    // the five small emotion bars along the bottom right
    for (i = 0; i < 5; i++) {
      var h = near ? (i === 0 ? 12 : 1 + (Math.floor(t * 7 + i) % 3)) : 1 + Math.floor((Math.sin(t * 2 + i) + 1) * 2);
      R(ctx, x + 56 + i * 8, y + YH - 2 - h, 5, h, GREEN);
    }
    if (near) {
      var fw = TM.font.width(P.faceDetected, 1) + 4;
      R(ctx, x + YW - fw - 1, y + 1, fw, 10, '#e8ecef');
      TM.font.text(ctx, P.faceDetected, x + YW - fw + 1, y + 2, INK, 1);
      TM.font.text(ctx, P.joy, x + 3, y + YH - 10, '#ffffff', 1);
    } else {
      TM.font.text(ctx, P.youreOn, x + 3, y + 2, '#7a8a94', 1);
    }
  }

  // Nanowatt's CRT scrolls chunky lines of text, a cursor blinking.
  function crt(ctx, t, ox) {
    var x = ox + 264, y = 106, s = Math.floor(t * 3);
    for (var r = 0; r < 4; r++) {
      var line = s + r, w = 4 + ((line * 7) % 5) * 4;
      for (var k = 0; k < w; k += 4) if (((line * 13 + k) % 11) !== 3) R(ctx, x + 2 + k, y + 1 + r * 3, 3, 2, GREEN);
    }
    if (Math.floor(t * 2) % 2) R(ctx, x + 22, y + 10, 3, 2, GREEN);
  }

  // Visitors stand looking at the works, shifting their weight.
  function visitors(ctx, t, ox) {
    for (var i = 0; i < VISITORS.length; i++) {
      var v = VISITORS[i], x = ox + v[0] + D.sway(t, 0.6, 1, i * 2), y = 150, f = v[3];
      R(ctx, x - 3, y - 25, 7, 7, '#c99a7a');
      R(ctx, x - 3, y - 26, 7, 3, v[2]);
      R(ctx, x + (f > 0 ? 3 : -4), y - 22, 1, 1, INK);
      R(ctx, x - 4, y - 18, 9, 11, v[1]);
      R(ctx, x - 1, y - 18, 1, 6, '#e8e0d0');
      R(ctx, x - 3, y - 7, 3, 7, '#2a2c3e');
      R(ctx, x + 1, y - 7, 3, 7, '#2a2c3e');
      if (i === 2 && Math.floor(t / 3) % 2) { R(ctx, x + f * 4, y - 26, 3, 5, INK); R(ctx, x + f * 4, y - 25, 3, 3, SLIDE); }
    }
  }

  // The plinths and the partition, painted over their own tiles: white
  // with a lit top and a shaded side; the tall one gets a wall label.
  function furniture(ctx, level) {
    var rows = level.tiles, last = rows.length - 1, r, k;
    for (k = 0; k < rows[0].length; k++) {
      for (r = 0; r < last; r++) {
        if (rows[r][k] !== '#' || (r > 0 && rows[r - 1][k] === '#')) continue;
        var h = 0;
        while (r + h < last && rows[r + h][k] === '#') h++;
        var x = k * 16, y = r * 16;
        var edge = k + 1 >= rows[r].length || rows[r][k + 1] !== '#';
        R(ctx, x, y, 16, h * 16, PLINTH);
        if (edge) R(ctx, x + 13, y, 3, h * 16, PLINTH_S);
        R(ctx, x, y, 16, 3, '#ffffff');
        R(ctx, x, y + 3, 16, 1, PLINTH_S);
        R(ctx, x, y + h * 16 - 3, 16, 3, PLINTH_S);
        if (h >= 3) {
          R(ctx, x + 3, y + 14, 8, 6, '#ffffff');
          R(ctx, x + 4, y + 16, 6, 1, INK); R(ctx, x + 4, y + 18, 4, 1, INK);
        }
      }
    }
  }

  // The projector beam onto the slide, and the track spots with their cones.
  function lights(c) {
    D.alpha(c, 0.08, function () { D.poly(c, [300, 14, 308, 14, 212, 42, 92, 16], SLIDE); });
    R(c, 300, 12, 10, 5, '#3a3d55');
    for (var i = 0; i < SPOTS.length; i++) {
      var sx = SPOTS[i][0];
      R(c, sx - 2, 12, 5, 6, '#4a4d66');
      R(c, sx - 1, 18, 3, 1, SPOT);
      D.lightCone(c, sx, 19, 54, SPOTS[i][1], SPOT, 0.06);
    }
  }

  // Dust turning in the projector beam.
  function motes(ctx, env) {
    var t = env.t || 0;
    for (var i = 0; i < 7; i++) {
      var p = (t * 0.05 + i / 7) % 1;
      R(ctx, Math.round(100 + i * 26 + D.sway(t, 0.6, 3, i)), Math.round(18 + p * 22), 1, 1, '#ffffff');
    }
  }

  TM.sets.define('a3', {
    label: '#c9d4ff', caption: '#ffffff', captionShadow: '#0e0f18', greet: '#fff2b0',
    tile: {
      solid: '#34364a', top: '#8a8fa8', seam: '#2a2c3e', oneWay: '#cfccc4', oneTop: '#ffffff',
      shadow: '#05050a', ball: LED_R, ballHi: '#ffd0c0', pit: '#08080c', pitEdge: '#2a2c3e'
    },
    layers: function () {
      return [
        { factor: 0.02, draw: wall, after: function (ctx, env, K, ox) { slide(ctx, env.t || 0, ox); } },
        { factor: 0, draw: ceiling },
        { factor: 0.04, draw: works, after: function (ctx, env, K, ox) {
          var t = env.t || 0;
          leds(ctx, t, ox);
          youreOn(ctx, t, env.markX, ox);
          crt(ctx, t, ox);
        } },
        { factor: 0.06, after: function (ctx, env, K, ox) { visitors(ctx, env.t || 0, ox); } }
      ];
    },
    frontLayers: function () {
      return [
        { factor: 0.04, after: function (ctx, env, K, ox) { D.glow(ctx, ox + YX + YW / 2, YY + YH / 2, 46, GREEN, 0.05); } },
        { factor: 0, draw: lights, after: function (ctx, env) {
          motes(ctx, env);
          if (env.strip) furniture(ctx, env.strip.level);
        } }
      ];
    }
  });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

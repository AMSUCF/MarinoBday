(function (root) { var TM = root.TM = root.TM || {};

  // Procedural pixel figures. Every figure is drawn from its feet centre with
  // ctx.fillRect at integer coordinates, in a local space where y grows down
  // from the feet (so the body is at negative y) and +x is the way it faces.

  var POSES = { idle: 1, walk: 1, jump: 1, talk: 1, react: 1 };
  var DEFS = {};

  // ---- kit -----------------------------------------------------------------

  function Kit(ctx, ox, oy, f) { this.ctx = ctx; this.ox = ox; this.oy = oy; this.f = f; }
  Kit.prototype.r = function (x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w <= 0 || h <= 0) return;
    this.ctx.fillStyle = c;
    this.ctx.fillRect(this.f === 1 ? this.ox + x : this.ox - x - w, this.oy + y, w, h);
  };
  Kit.prototype.p = function (x, y, c) { this.r(x, y, 1, 1, c); };
  // A kit moved dx forward and dy down.
  Kit.prototype.at = function (dx, dy) {
    return new Kit(this.ctx, this.ox + this.f * Math.round(dx), this.oy + Math.round(dy), this.f);
  };
  // A pixel disc of radius rad centred on the pixel (cx, cy).
  Kit.prototype.disc = function (cx, cy, rad, c) {
    for (var dy = -rad; dy <= rad; dy++) {
      var half = Math.floor(Math.sqrt((rad + 0.5) * (rad + 0.5) - dy * dy));
      this.r(cx - half, cy + dy, half * 2 + 1, 1, c);
    }
  };
  // Screen position of a local point.
  Kit.prototype.screen = function (x, y) {
    return { x: this.f === 1 ? this.ox + x : this.ox - x, y: this.oy + y };
  };
  function kit(ctx, x, y, facing) { return new Kit(ctx, Math.round(x), Math.round(y), facing === -1 ? -1 : 1); }

  function hash(id) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973;
    return h;
  }
  function cyc(t, period) { return ((t % period) + period) % period; }

  // ---- shared pieces ---------------------------------------------------------

  var STRAW = '#eedc9a', STRAW_D = '#cbb36c', STRAW_S = '#e0ca85', BAND = '#2a211c';

  // The straw fedora; (cx, by) is the middle of the underside of the brim.
  // tilt raises the front half of the brim and pushes the crown forward.
  function hatShape(k, cx, by, tilt) {
    var s = tilt ? 1 : 0;
    k.r(cx - 7, by - 2, 7, 1, STRAW);
    k.r(cx, by - 2 - s, 7, 1, STRAW);
    k.r(cx - 6, by - 1, 6, 1, STRAW_D);
    k.r(cx, by - 1 - s, 6, 1, STRAW_D);
    k.r(cx - 4 + s, by - 6 - s, 8, 3, STRAW);
    k.r(cx - 4 + s, by - 6 - s, 2, 3, STRAW_D);
    k.p(cx + 1 + s, by - 5 - s, STRAW_S);
    k.p(cx - 1 + s, by - 4 - s, STRAW_S);
    k.r(cx - 4 + s, by - 3 - s, 8, 1, BAND);
    k.r(cx - 3 + s, by - 7 - s, 6, 1, STRAW);
    k.r(cx - 1 + s, by - 7 - s, 2, 1, STRAW_D);
  }

  function hat(ctx, x, y) { hatShape(kit(ctx, x, y, 1), 0, 0, 0); }

  var CUR_ON = '#8f4dff', CUR_HI = '#c9a6ff', CUR_OFF = '#5b34a8', CUR_GLOW = '#e2d2ff';

  // The prompt cursor pickup; (x, y) is the bottom centre. It blinks between
  // lit and dim so it never vanishes.
  function cursor(ctx, x, y, t) {
    var k = kit(ctx, x, y, 1), on = Math.floor((t || 0) * 2.5) % 2 === 0;
    if (on) {
      k.r(-3, -12, 6, 1, CUR_GLOW);
      k.r(-3, -2, 6, 1, CUR_GLOW);
      k.r(-4, -11, 1, 9, CUR_GLOW);
      k.r(3, -11, 1, 9, CUR_GLOW);
    }
    k.r(-3, -11, 6, 9, on ? CUR_ON : CUR_OFF);
    k.r(-3, -11, 1, 9, on ? CUR_HI : CUR_ON);
    k.r(-5, -6, 1, 1, on ? CUR_ON : CUR_OFF);
    k.r(-6, -7, 1, 1, on ? CUR_ON : CUR_OFF);
    k.r(-6, -5, 1, 1, on ? CUR_ON : CUR_OFF);
  }

  // The recruited badge: a small purple tile with a blinking cursor bar.
  function badge(k, x, y, t) {
    var on = Math.floor(t * 2.5) % 2 === 0;
    k.r(x, y + 1, 6, 5, '#5a3da6');
    k.r(x + 1, y, 4, 7, '#5a3da6');
    k.r(x + 2, y + 1, 2, 5, on ? '#efe4ff' : '#8f6fe0');
  }

  var WHITE = '#fbf7f0', INK = '#241c28';

  // One eye at (x, y): w x h white with a pupil that looks forward, back or
  // up; closed when blinking, a raised line when happy. o.lid covers rows.
  function eye(k, x, y, st, o) {
    var w = o.w || 2, h = o.h || 3, pc = o.pupil || INK;
    if (st.happy) {
      k.r(x, y + 1, w, 1, pc);
      if (w >= 3) { k.p(x, y + 2, pc); k.p(x + w - 1, y + 2, pc); }
      else k.p(o.back ? x + w - 1 : x, y + 2, pc);
      return;
    }
    if (st.blink) { k.r(x, y + h - 1, w, 1, pc); return; }
    k.r(x, y, w, h, o.white || WHITE);
    var px = st.look > 0 ? x + w - 1 : st.look < 0 ? x : x + (w >> 1);
    var ph = Math.max(1, h - 1), py = o.up ? y : y + h - ph;
    k.r(px, py, o.pw || 1, ph, pc);
    if (o.lid) k.r(x, y, w, o.lid, o.lidColor);
  }
  function eyes(k, x1, x2, y, st, o) {
    eye(k, x1, y, st, Object.assign({ back: true }, o));
    eye(k, x2, y, st, o);
  }

  // ---- people ----------------------------------------------------------------

  // Arm poses as segments [u, v, w, h, part] from the shoulder: u outward
  // (forward for the front arm), v down. part 0 upper arm, 1 forearm, 2 hand.
  // n is the arm's drop length for 'down'; e is a small pose variation.
  var ARMS = {
    down: function (n, e) { return [[0, 0, 2, 4, 0], [e, 4, 2, n - 6, 1], [e, n - 2, 2, 2, 2]]; },
    hip: function () { return [[0, 0, 2, 2, 0], [1, 2, 2, 2, 0], [2, 4, 2, 1, 1], [1, 5, 2, 1, 1], [0, 6, 2, 1, 1], [-1, 6, 2, 2, 2]]; },
    up: function () { return [[0, 0, 2, 2, 0], [1, -2, 2, 2, 0], [2, -8, 2, 6, 1], [2, -10, 2, 2, 2]]; },
    point: function (n, e) {
      return [[0, -1, 2, 3, 0], [1, -3, 2, 2, 1], [2, -5, 2, 2, 1], [3 + e, -6 - e, 2, 2, 2], [5 + e, -7 - e, 1, 1, 2]];
    },
    present: function () { return [[0, 0, 2, 3, 0], [1, 3, 4, 2, 1], [5, 2, 2, 2, 2]]; },
    thumb: function (n, e) { return [[0, 0, 2, 3, 0], [1, 2, 2, 2, 1], [2, -e, 2, 2, 2], [2, -2 - e, 1, 2, 2]]; },
    thumbOut: function (n) { return [[0, 0, 2, 4, 0], [0, 4, 2, n - 6, 1], [1, n - 2, 2, 2, 2], [3, n - 4, 1, 2, 2]]; },
    selfie: function (n, e) { return [[0, -1, 2, 3, 0], [2, -3, 2, 2, 1], [3, -5 - e, 2, 2, 1], [5, -6 - e, 2, 2, 2]]; },
    phone: function () { return [[0, 0, 2, 3, 0], [0, -3, 2, 3, 1], [-1, -5, 2, 2, 2]]; },
    gesture: function (n, e) { return [[0, 0, 2, 3, 0], [1, -2 + e, 2, 3, 1], [2, -4 + e, 2, 2, 2], [4, -4 + e, 1, 1, 2]]; },
    mic: function (n, e) { return [[0, 0, 2, 3, 0], [0, 1 + e, 2, 2, 1], [0, -1 + e, 2, 2, 2]]; },
    hold: function () { return [[0, 0, 2, 5, 0], [0, 5, 2, 1, 1], [-1, 5, 2, 2, 2]]; },
    out: function () { return [[0, -1, 2, 2, 0], [1, -3, 2, 2, 1], [2, -5, 2, 2, 2]]; }
  };

  // Draws one arm; s is 1 for the front arm, -1 for the back one (mirrored
  // about its own column). Returns the hand centre in local coordinates.
  function arm(k, s, pose, ax, ay, n, e, d) {
    var segs = (ARMS[pose] || ARMS.down)(n, e || 0), hand = null;
    for (var i = 0; i < segs.length; i++) {
      var g = segs[i], x = s === 1 ? ax + g[0] : ax + 2 - g[0] - g[2];
      var c = g[4] === 2 ? d.skin : g[4] === 1 ? (d.sleeve === 'long' ? d.top : d.skin) : (d.sleeve === 'none' ? d.skin : d.top);
      if (g[4] === 0 && d.sleeveColor) c = d.sleeveColor;
      k.r(x, ay + g[1], g[2], g[3], c);
      if (g[4] === 2 && !hand) hand = { x: x + (g[2] >> 1), y: ay + g[1] };
    }
    return hand;
  }

  function legs(k, st, d) {
    var L = d.legH, lw = d.lw || 3, bx = -lw, fx = 1, bl = 0, fl = 0, bd = 0, fd = 0;
    if (st.pose === 'walk') {
      var f = st.frame;
      if (f === 0 || f === 2) { bd = -1; fd = 1; }
      else if (f === 1) fl = 1;
      else bl = 1;
    } else if (st.pose === 'jump') { fl = 3; fd = 1; bd = -1; }
    function leg(x, lift) {
      k.r(x, -L - 0, lw, L - 1 - lift, d.legs);
      k.r(x, -1 - lift, lw + 1, 1, d.shoes);
    }
    leg(bx + bd, bl);
    leg(fx + fd, fl);
  }

  function torso(k, d, tx0, ty, bw, T, L) {
    if (d.skirt) {
      var n = d.skirtLen || 4;
      for (var i = 0; i < n; i++) {
        var fl = Math.min(2, (i + 1) >> 1);
        k.r(tx0 - fl, ty + T + i, bw + fl * 2, 1, i === n - 1 ? (d.skirtHem || d.skirt) : d.skirt);
      }
    }
    k.r(tx0 + 1, ty, bw - 2, 1, d.top);
    k.r(tx0, ty + 1, bw, T - 1, d.top);
    if (d.pattern) d.pattern(k, tx0, ty, bw, T, d);
    if (d.belt) { k.r(tx0, ty + T - 1, bw, 1, d.belt); k.p(0, ty + T - 1, '#c9ac5a'); }
  }

  function face(k, st, d, hy) {
    var sk = d.skin;
    k.r(-4, hy, 8, 1, sk);
    k.r(-5, hy + 1, 10, 7, sk);
    k.r(-4, hy + 8, 8, 1, sk);
    k.r(-6, hy + 4, 1, 2, d.skinShade || sk);
    if (d.glasses !== 'sun') {
      eyes(k, -2, 2, hy + 4, st, { white: d.eyeWhite || WHITE });
    }
    k.p(1, hy + 6, d.skinShade || sk);
    // mouth
    var mc = d.lips || '#9c4a44';
    if (st.happy) { k.r(-1, hy + 7, 3, 1, '#6a2228'); k.r(0, hy + 8, 2, 1, '#6a2228'); }
    else if (st.pose === 'talk' && Math.floor(st.t * 7) % 2 === 0) k.r(0, hy + 7, 2, 2, '#6a2228');
    else if (d.grin) { k.r(-1, hy + 7, 4, 1, mc); }
    else k.r(0, hy + 7, 2, 1, mc);
    if (d.cheek) { k.p(-4, hy + 7, d.cheek); k.p(4, hy + 7, d.cheek); }
  }

  var GLASSES = {
    frame: function (k, hy, c) { k.r(-3, hy + 3, 8, 1, c); k.p(-3, hy + 4, c); k.p(4, hy + 4, c); k.r(0, hy + 4, 2, 1, c); },
    thick: function (k, hy, c) { k.r(-3, hy + 3, 8, 1, c); k.r(-3, hy + 4, 1, 3, c); k.r(0, hy + 4, 2, 1, c); k.r(4, hy + 4, 1, 3, c); },
    thin: function (k, hy, c) { k.r(-3, hy + 3, 3, 1, c); k.r(2, hy + 3, 3, 1, c); k.r(0, hy + 4, 2, 1, c); },
    sun: function (k, hy, c, st) {
      k.r(-3, hy + 3, 8, 1, c);
      k.r(-3, hy + 4, 3, 3, '#26232c'); k.r(2, hy + 4, 3, 3, '#26232c'); k.r(0, hy + 4, 2, 1, '#26232c');
      if (!st.blink) {
        var gx = st.look < 0 ? 0 : st.look > 0 ? 2 : 1;
        k.p(-3 + gx, hy + 4, '#8d8aa4'); k.p(2 + gx, hy + 4, '#8d8aa4');
      }
    }
  };

  // Draws a person from its data (see PEOPLE). Returns hat and hand points.
  function person(k, st, d) {
    var L = d.legH, T = d.torsoH, bw = d.bw;
    var tx0 = -(bw >> 1), ty = -(L + T), hy = ty - 9;
    var pose = st.pose, sig = {};
    if (d.idle && (pose === 'idle' || pose === 'talk')) sig = d.idle(st) || {};
    var ux = sig.ux || 0, uy = sig.uy || 0;
    if (pose === 'walk' && st.frame % 2 === 1) uy -= 1;
    if (pose === 'jump') uy -= 1;

    var front = sig.front || 'down', back = sig.back || 'down', fe = sig.fe || 0, be = sig.be || 0;
    if (pose === 'walk') {
      var sw = st.frame === 0 ? 1 : st.frame === 2 ? -1 : 0;
      front = 'down'; back = 'down'; fe = sw; be = sw;
    } else if (pose === 'jump') { front = 'out'; back = 'down'; be = 1; }
    else if (pose === 'react') { front = 'up'; back = 'down'; be = 1; }
    if (d.holds && d.holds(st) && pose !== 'react') { front = 'hold'; back = 'hold'; }
    if (st.carrying) front = 'present';

    legs(k, st, d);
    var u = k.at(ux, uy), hk = u.at(sig.lean || 0, 0);
    var ax = tx0 + bw - 1, bx = tx0 - 1, ay = ty + 1, n = T;
    var parts = { tx0: tx0, ty: ty, hy: hy, bw: bw, T: T, L: L };

    if (d.hairBack) d.hairBack(hk, d, hy, st);
    if (d.behind) d.behind(u, st, parts);
    var hb = arm(u, -1, back, bx, ay, n, be, d);
    torso(u, d, tx0, ty, bw, T, L);
    if (d.over) d.over(u, st, parts);
    face(hk, st, d, hy);
    if (d.beard) d.beard(hk, hy, st);
    d.hair(hk, d, hy, st);
    if (d.glasses) GLASSES[d.glasses](hk, hy, d.frames || INK, st);
    var hf = arm(u, 1, front, ax, ay, n, fe, d);
    parts.front = hf; parts.back = hb; parts.frontPose = front;
    if (d.extra) d.extra(u, st, parts);
    return {
      hat: { x: ux + (sig.lean || 0), y: uy + hy + 2 },
      hand: hf ? { x: hf.x + ux, y: hf.y + uy } : null
    };
  }

  function bagStrap(k, tx0, ty, bw, T, c) {
    for (var i = 0; i < T; i++) k.p(tx0 + bw - 2 - Math.round(i * (bw - 2) / T), ty + i, c);
  }

  function blink3(t, p) { return Math.floor(t / p) % 2 === 0; }

  var PEOPLE = {
    mark: {
      legH: 8, torsoH: 10, bw: 8, hairUp: 1,
      skin: '#e9b994', skinShade: '#d49e7a', top: '#8fb0e6', sleeve: 'long', legs: '#56637f', shoes: '#1d1d22',
      belt: '#2a2626', glasses: 'frame', frames: '#2b2626', eyeWhite: '#d6dee8',
      hc: '#8a8a88', hh: '#a8a8a4',
      pattern: function (k, x0, ty, bw, T) {
        for (var x = x0 + 1; x < x0 + bw; x += 2) k.r(x, ty + 1, 1, T - 2, '#c6d8f6');
        k.r(0, ty + 2, 1, T - 3, '#e6eefc');
        k.p(-2, ty + 1, '#eef3fd'); k.p(1, ty + 1, '#eef3fd');
        k.r(x0 + bw - 3, ty + 3, 2, 2, '#7a9bd4');
      },
      beard: function (k, hy) {
        var g = '#c2c0b8', gd = '#9d9b94';
        k.r(-5, hy + 4, 1, 4, g); k.r(4, hy + 5, 1, 3, g);
        k.r(-4, hy + 7, 8, 2, g); k.r(-3, hy + 9, 6, 1, g); k.r(-1, hy + 10, 3, 1, gd);
        k.r(-1, hy + 7, 4, 1, gd); k.r(0, hy + 8, 2, 1, '#6a3a36');
        k.p(-3, hy + 8, gd); k.p(2, hy + 9, gd);
      },
      hair: function (k, d, hy) {
        k.r(-5, hy - 1, 10, 3, d.hc); k.r(-5, hy + 2, 2, 3, d.hc); k.r(4, hy + 2, 1, 2, d.hc);
        k.r(-3, hy - 1, 4, 1, d.hh);
      },
      idle: function (st) {
        if (st.pose === 'talk') return { front: 'gesture', fe: Math.floor(st.t * 3) % 2 };
        return { back: 'hip' };
      }
    },

    john: {
      legH: 10, torsoH: 11, bw: 8, hairUp: 1,
      skin: '#f1c6a4', skinShade: '#dcaa88', top: '#e9dfc8', sleeve: 'short', legs: '#c7b084', shoes: '#6b4a2c',
      glasses: 'sun', frames: '#5a3c26', grin: true, lips: '#8a3a36',
      hc: '#7a5030', hh: '#946640',
      pattern: function (k, x0, ty, bw, T) {
        for (var x = x0 + 1; x < x0 + bw; x += 3) k.r(x, ty + 1, 1, T - 1, '#9a6650');
        for (var y = ty + 2; y < ty + T; y += 3) k.r(x0, y, bw, 1, '#4d5d7e');
        for (x = x0 + 1; x < x0 + bw; x += 3) for (y = ty + 2; y < ty + T; y += 3) k.p(x, y, '#3a3040');
        k.r(-1, ty, 2, 1, '#f6efe0');
        k.r(x0 + bw - 3, ty, 1, T - 2, '#1c1c20');
      },
      hair: function (k, d, hy) {
        k.r(-5, hy - 1, 10, 2, d.hc); k.r(-5, hy + 1, 2, 3, d.hc); k.r(-1, hy + 1, 5, 1, d.hc);
        k.r(-3, hy - 1, 4, 1, d.hh);
      },
      idle: function (st) {
        return { front: 'selfie', fe: cyc(st.t, 1.6) < 0.8 ? 0 : 1 };
      },
      extra: function (k, st, p) {
        if (p.frontPose !== 'selfie' || !p.front) return;
        var hx = p.front.x, hy = p.front.y;
        k.r(hx, hy - 4, 2, 4, '#202026');
        k.p(hx, hy - 4, '#5a5a6a');
        if (cyc(st.t, 2.6) < 0.12) { k.r(hx - 1, hy - 6, 4, 1, '#ffffff'); k.r(hx + 2, hy - 5, 1, 2, '#ffffff'); }
      }
    },

    nick: {
      legH: 9, torsoH: 10, bw: 8, hairUp: 2,
      skin: '#f0c2a2', skinShade: '#d8a684', top: '#7d8088', sleeve: 'long', legs: '#24242b', shoes: '#0f0f12',
      hc: '#2a2420', hh: '#4a3e36',
      pattern: function (k, x0, ty, bw, T) {
        k.r(-1, ty, 2, 5, '#4f7fd0');
        k.r(-2, ty + 1, 1, 4, '#62656e'); k.r(1, ty + 1, 1, 4, '#62656e');
        k.p(0, ty + 6, '#55585f'); k.p(0, ty + 8, '#55585f');
        k.r(x0 + bw - 3, ty + 5, 2, 1, '#62656e');
      },
      behind: function (k, st, p) {
        k.r(p.tx0 - 3, p.ty + p.T - 4, 4, 5, '#1b1b1f');
        k.p(p.tx0 - 2, p.ty + p.T - 3, '#55555c');
      },
      over: function (k, st, p) { bagStrap(k, p.tx0, p.ty, p.bw, p.T - 3, '#151518'); },
      hair: function (k, d, hy) {
        k.r(-5, hy, 10, 2, d.hc); k.r(-4, hy - 1, 8, 1, d.hc); k.r(0, hy - 2, 4, 1, d.hc);
        k.r(-5, hy + 2, 2, 2, d.hc); k.r(4, hy + 2, 1, 1, d.hc);
        k.r(-3, hy - 1, 3, 1, d.hh);
      },
      holds: function (st) { return !st.done; },
      extra: function (k, st, p) {
        if (p.frontPose !== 'hold') return;
        // the grey printer, shifted in his arms now and then
        var c = cyc(st.t, 1.7), lift = st.pose === 'walk' ? (st.frame % 2) : (c < 0.25 ? -1 : 0);
        var tilt = st.pose !== 'walk' && c >= 0.25 && c < 0.9 ? 1 : 0;
        var x0 = -6, y0 = p.ty + 3 + lift;
        k.r(x0, y0 + 1, 12, 6, '#a9abb0');
        k.r(x0 + 1 - tilt, y0, 10, 1, '#cfd1d5');
        k.r(x0, y0 + 1, 12, 1, '#c2c4c8');
        for (var i = 0; i < 4; i++) k.r(x0 + 1 + i * 2, y0 + 3, 1, 3, '#7f8187');
        k.r(x0 + 8, y0 + 3, 3, 1, '#4a4c52');
        k.r(x0 + 8, y0 + 5, 3, 1, '#c2c4c8');
        k.r(x0 - 1, y0 + 3, 2, 2, '#f0c2a2');
        k.r(x0 + 11, y0 + 4, 2, 2, '#f0c2a2');
        k.r(x0 + 4, y0 + 7, 1, 2, '#202024');
        k.r(x0 + 3, y0 + 9, 2, 1, '#f4f4f0');
      }
    },

    dene: {
      legH: 8, torsoH: 10, bw: 8, hairUp: 2,
      skin: '#f2c4a6', skinShade: '#daa686', top: '#d4e6a4', sleeve: 'none', legs: '#454050', shoes: '#2b2b30',
      lips: '#c8323a',
      hc: '#d68c4c', hh: '#eab274', hl: '#b06a34',
      pattern: function (k, x0, ty, bw, T) {
        k.r(-1, ty, 1, 5, '#222226'); k.r(-2, ty + 5, 3, 3, '#f4f2ea'); k.p(-1, ty + 6, '#9a9aa4');
      },
      over: function (k, st, p) {
        k.r(p.tx0 - 1, p.ty, 3, p.T + 3, '#efe7cf');
        k.r(p.tx0 - 1, p.ty + 2, 1, p.T + 1, '#d9cfb2');
        k.p(p.tx0, p.ty + p.T + 3, '#d9cfb2'); k.p(p.tx0 - 1, p.ty + p.T + 3, '#efe7cf');
      },
      hairBack: function (k, d, hy, st) {
        var sw = Math.round(Math.sin(st.t * 2 + 1) * 0.6);
        k.r(-7, hy + 1, 13, 9, d.hc);
        k.r(-7 + sw, hy + 10, 12, 6, d.hc);
        k.r(-6 + sw, hy + 16, 3, 1, d.hc); k.r(-1 + sw, hy + 16, 4, 1, d.hc);
        for (var i = 0; i < 14; i += 3) { k.p(-8 + (i % 2) + (i > 8 ? sw : 0), hy + 3 + i, d.hc); k.p(-5 + sw, hy + 6 + i % 9, d.hl); }
        k.p(5 + sw, hy + 11, d.hl); k.p(2 + sw, hy + 14, d.hl);
      },
      hair: function (k, d, hy) {
        k.r(-6, hy - 2, 12, 4, d.hc); k.r(-4, hy - 3 + 1, 8, 1, d.hc);
        k.r(-7, hy, 2, 9, d.hc); k.r(4, hy + 1, 2, 3, d.hc); k.r(5, hy + 4, 1, 5, d.hc);
        k.r(-5, hy + 2, 4, 1, d.hc);
        k.r(-3, hy - 2, 4, 1, d.hh); k.p(4, hy + 2, d.hh); k.p(-6, hy + 3, d.hh); k.p(5, hy + 6, d.hl);
      },
      idle: function (st) {
        return { front: 'point', fe: cyc(st.t, 0.9) < 0.3 ? 1 : 0 };
      }
    },

    deena: {
      legH: 8, torsoH: 10, bw: 8, hairUp: 2,
      skin: '#dfae8c', skinShade: '#c79574', top: '#c8463c', sleeve: 'short', sleeveColor: '#d4544a', legs: '#dfae8c', shoes: '#3a2a26',
      skirt: '#9a4a3c', skirtHem: '#7a3630', skirtLen: 6,
      glasses: 'thin', frames: '#b89a5c',
      hc: '#c9c5bd', hh: '#e4e0d8', hl: '#a29e96',
      pattern: function (k, x0, ty, bw, T) {
        k.r(-2, ty, 4, 1, '#a8382f');
        k.r(x0 - 1, ty, 2, 3, '#d4544a'); k.r(x0 + bw - 1, ty, 2, 3, '#d4544a');
        k.r(-2, ty + 1, 1, 6, '#1e1e22'); k.r(-3, ty + 7, 3, 3, '#f4f2ea'); k.p(-2, ty + 8, '#5a5a66');
        k.r(x0, ty + T - 2, bw, 2, '#9a4a3c');
        k.p(x0 + 1, ty + T + 1, '#d08a70'); k.p(x0 + 4, ty + T + 2, '#d08a70'); k.p(x0 + 6, ty + T, '#d08a70');
        k.p(x0 + 2, ty + T + 4, '#d08a70'); k.p(x0 + 7, ty + T + 3, '#6a2c28'); k.p(x0 - 1, ty + T + 4, '#d08a70');
      },
      hairBack: function (k, d, hy) {
        k.r(-7, hy + 1, 13, 13, d.hc);
        for (var i = 0; i < 12; i += 2) { k.p(-8, hy + 2 + i, d.hc); k.p(6, hy + 3 + i, d.hc); }
        k.r(-6, hy + 14, 2, 1, d.hc); k.r(-2, hy + 14, 2, 1, d.hc); k.r(2, hy + 14, 2, 1, d.hc);
        for (i = 0; i < 12; i += 3) { k.p(-6 + (i % 2), hy + 4 + i, d.hl); k.p(4, hy + 5 + i, d.hl); }
      },
      hair: function (k, d, hy) {
        k.r(-6, hy - 2, 12, 4, d.hc);
        k.p(-1, hy - 2, d.hl); k.p(-1, hy - 1, d.hl);
        k.r(-7, hy, 2, 10, d.hc); k.r(4, hy + 2, 2, 9, d.hc);
        k.p(6, hy + 3, d.hc); k.p(6, hy + 6, d.hc); k.p(6, hy + 9, d.hc);
        k.p(-8, hy + 2, d.hc); k.p(-8, hy + 6, d.hc);
        k.p(-4, hy - 1, d.hh); k.p(2, hy - 1, d.hh); k.p(5, hy + 4, d.hl); k.p(5, hy + 8, d.hl);
        k.p(-6, hy + 5, d.hl); k.p(-6, hy + 8, d.hh);
      },
      idle: function (st) {
        var fast = st.pose === 'talk' ? 4 : 1.6;
        return { back: 'hip', front: Math.floor(st.t * fast) % 2 ? 'gesture' : 'present', fe: 0 };
      }
    },

    anastasia: {
      legH: 8, torsoH: 9, bw: 8, hairUp: 2,
      skin: '#f3cfb6', skinShade: '#dcb196', top: '#25304f', sleeve: 'long', legs: '#2c2c3a', shoes: '#1a1a20',
      hc: '#d65a6e', hh: '#ee8f9c', hl: '#a83c52',
      pattern: function (k, x0, ty, bw, T) {
        k.r(-2, ty, 4, 1, '#3a4670');
        k.r(x0 + bw - 3, ty, 1, T - 1, '#121218');
      },
      hair: function (k, d, hy) {
        k.r(-6, hy - 1, 12, 3, d.hc); k.r(-5, hy - 2, 9, 1, d.hc);
        k.r(-1, hy + 2, 6, 1, d.hc); k.p(4, hy + 3, d.hc);
        k.r(-6, hy + 2, 3, 5, d.hc); k.r(-6, hy + 7, 2, 1, d.hl);
        k.r(-3, hy - 2, 4, 1, d.hh); k.p(1, hy, d.hh); k.p(3, hy + 1, d.hh); k.p(-5, hy + 4, d.hl);
      },
      idle: function (st) {
        if (st.pose === 'talk') return { front: 'gesture', fe: Math.floor(st.t * 3) % 2 };
        var c = cyc(st.t, 3.2);
        return { front: c < 0.9 ? 'present' : 'phone' };
      },
      extra: function (k, st, p) {
        if (!p.front) return;
        if (p.frontPose === 'phone') {
          k.r(p.front.x - 2, p.front.y - 2, 3, 4, '#2a2a32');
          k.p(p.front.x - 2, p.front.y - 2, '#8a8aa0');
          var c = cyc(st.t, 3.2);
          if (c > 2.1 && c < 2.22) { k.r(p.front.x - 3, p.front.y - 4, 5, 1, '#ffffff'); k.p(p.front.x + 1, p.front.y - 5, '#ffffff'); }
        } else if (p.frontPose === 'present') {
          k.r(p.front.x, p.front.y - 1, 2, 3, '#2a2a32');
        }
      }
    },

    lyle: {
      legH: 7, torsoH: 9, bw: 9, hairUp: 1,
      skin: '#eec0a0', skinShade: '#d6a484', top: '#f4a9cb', sleeve: 'short', legs: '#eec0a0', shoes: '#2a1e24',
      skirt: '#f4a9cb', skirtHem: '#e08ab2', skirtLen: 5,
      glasses: 'thin', frames: '#3a2a2a', cheek: '#e89a8e',
      hc: '#4a2c20', hh: '#6a4232', hl: '#341e16',
      pattern: function (k, x0, ty, bw, T) {
        var W = '#fde8f2', P = '#c94784';
        k.r(-2, ty, 4, 2, '#eec0a0'); k.p(-1, ty + 2, '#eec0a0');
        for (var y = ty + 2; y < ty + T + 4; y += 4) {
          for (var x = x0 + ((y >> 2) % 2 ? 0 : 2) - 1; x < x0 + bw; x += 4) {
            k.p(x, y, W); k.p(x + 1, y, W); k.p(x - 1 < x0 - 1 ? x : x - 1, y + 1, W); k.p(x + 1, y + 2, W); k.p(x + 2, y + 1, P);
          }
        }
      },
      hairBack: function (k, d, hy) { k.r(-8, hy - 1, 3, 4, d.hc); k.r(-7, hy - 2, 2, 1, d.hc); k.p(-7, hy, d.hh); },
      hair: function (k, d, hy) {
        k.r(-5, hy - 1, 10, 3, d.hc); k.r(-5, hy + 2, 2, 3, d.hc); k.r(4, hy + 2, 1, 2, d.hc);
        k.r(-2, hy - 1, 4, 1, d.hh); k.p(-3, hy + 1, d.hl);
      },
      idle: function (st) {
        return { front: 'mic', ux: Math.round(Math.sin(st.t * 2.4) * 1.2), fe: st.pose === 'talk' ? Math.floor(st.t * 6) % 2 : 0 };
      },
      extra: micExtra
    },

    astrid: {
      legH: 10, torsoH: 12, bw: 8, hairUp: 1,
      skin: '#f2c8aa', skinShade: '#daac8c', top: '#323f8c', sleeve: 'short', legs: '#f2c8aa', shoes: '#2a2030',
      skirt: '#323f8c', skirtHem: '#27326e', skirtLen: 5,
      glasses: 'thin', frames: '#5a2e22',
      hc: '#a8502e', hh: '#c86c42', hl: '#803a22',
      pattern: function (k, x0, ty, bw, T) {
        for (var y = ty + 2; y < ty + T + 5; y += 2) {
          for (var x = x0 + 1 + ((y >> 1) % 2) * 2; x < x0 + bw - 1; x += 4) k.p(x, y, '#b8c6f6');
        }
        k.r(-2, ty, 1, 2, '#d4a64a'); k.r(1, ty, 1, 2, '#d4a64a'); k.r(-1, ty + 2, 2, 1, '#d4a64a');
        k.r(-1, ty, 2, 2, '#f2c8aa');
      },
      hair: function (k, d, hy) {
        k.r(-6, hy - 1, 12, 3, d.hc); k.r(-4, hy + 2, 9, 1, d.hc);
        k.r(-6, hy + 2, 2, 7, d.hc); k.r(4, hy + 2, 2, 5, d.hc);
        k.r(-3, hy - 1, 4, 1, d.hh); k.p(-6, hy + 8, d.hl); k.p(5, hy + 6, d.hl); k.p(0, hy + 2, d.hl);
      },
      idle: function (st) {
        return { front: 'mic', fe: 2, ux: Math.round(Math.sin(st.t * 2.4 + 1.6) * 1.2) };
      },
      extra: micExtra
    },

    alex: {
      legH: 10, torsoH: 10, bw: 8, hairUp: 1,
      skin: '#f0c6a8', skinShade: '#d8aa8a', top: '#f4f2ec', sleeve: 'short', legs: '#3d5f93', shoes: '#5a3e2a',
      hc: '#a07a52', hh: '#bb9468',
      pattern: function (k, x0, ty, bw, T) {
        // a sheet of green writing-paper squares across the front
        k.r(x0 + 1, ty + 2, bw - 2, T - 3, '#6cbf8c');
        for (var y = ty + 3; y < ty + T - 1; y += 2) {
          for (var x = x0 + 2; x < x0 + bw - 1; x += 2) k.p(x, y, '#f4f2ec');
        }
      },
      behind: function (k, st, p) {
        var sw = st.pose === 'walk' ? (st.frame === 0 ? -1 : st.frame === 2 ? 1 : 0) : 0;
        k.r(p.tx0 - 3 + sw, p.ty + p.T - 3, 4, 4, '#1e1e24'); k.p(p.tx0 - 2 + sw, p.ty + p.T - 2, '#77777f');
      },
      over: function (k, st, p) { bagStrap(k, p.tx0, p.ty, p.bw, p.T, '#1a1a1e'); },
      hair: function (k, d, hy) {
        k.r(-4, hy - 1, 7, 1, d.hc); k.r(-5, hy, 4, 1, d.hc); k.r(-5, hy + 1, 2, 3, d.hc); k.r(3, hy, 2, 1, d.hc);
        k.p(4, hy + 1, d.hc); k.p(4, hy + 2, d.hc); k.r(-3, hy - 1, 3, 1, d.hh);
      },
      idle: function (st) {
        if (st.pose === 'talk') return { front: 'gesture', fe: Math.floor(st.t * 3) % 2 };
        return { front: 'thumb', fe: cyc(st.t, 1.4) < 0.2 ? 1 : 0 };
      }
    },

    hartmut: {
      legH: 9, torsoH: 10, bw: 9, hairUp: 2,
      skin: '#e8b291', skinShade: '#cf9674', top: '#5b3a2b', sleeve: 'short', legs: '#2a2b33', shoes: '#1a1a1e',
      glasses: 'thick', frames: '#141414',
      hc: '#b08a50', hh: '#c8a468', hl: '#8a6a3a',
      pattern: function (k, x0, ty, bw, T) {
        var B = '#a8d4f0', D = '#2e2018';
        k.r(-3, ty + 2, 6, 5, B); k.r(-2, ty + 1, 4, 1, B); k.p(-4, ty + 3, B); k.p(-4, ty + 5, B); k.p(3, ty + 4, B); k.p(1, ty + 7, B);
        k.p(0, ty + 2, D);
        k.r(-2, ty + 3, 4, 1, D);
        k.p(-2, ty + 4, D); k.p(1, ty + 4, D);
        k.r(-2, ty + 5, 4, 1, D); k.p(0, ty + 5, '#f2d23c');
        k.p(-2, ty + 6, D); k.p(1, ty + 6, D);
      },
      behind: function (k, st, p) { k.r(p.tx0 - 2, p.ty + 1, 3, 7, '#c33a33'); k.p(p.tx0 - 2, p.ty + 1, '#a22a26'); },
      over: function (k, st, p) { k.r(p.tx0 + 1, p.ty, 1, 3, '#2a1a1a'); },
      beard: function (k, hy) {
        var s = '#b88a62';
        k.p(-4, hy + 7, s); k.p(-2, hy + 8, s); k.p(3, hy + 7, s); k.p(1, hy + 8, s); k.p(-1, hy + 8, s); k.p(-5, hy + 6, s);
      },
      hair: function (k, d, hy) {
        k.r(-5, hy - 1, 10, 3, d.hc);
        k.p(-4, hy - 2, d.hc); k.p(-1, hy - 2, d.hc); k.p(2, hy - 2, d.hc);
        k.r(1, hy + 2, 3, 1, d.hc); k.p(3, hy + 3, d.hc);
        k.r(-5, hy + 2, 2, 3, d.hc);
        k.p(-2, hy - 1, d.hh); k.p(1, hy, d.hh); k.p(-4, hy + 1, d.hl);
      },
      idle: function (st) {
        if (st.pose === 'talk') return { front: 'gesture', lean: 1, fe: Math.floor(st.t * 3) % 2 };
        return { front: 'thumbOut', lean: 1, ux: cyc(st.t, 2.2) < 1.1 ? 0 : 1 };
      }
    }
  };

  function micExtra(k, st, p) {
    if (p.frontPose !== 'mic' || !p.front) return;
    var x = p.front.x, y = p.front.y;
    k.r(x - 1, y - 3, 2, 3, '#1c1c22'); k.p(x - 1, y - 3, '#55555e');
    k.r(x, y + 2, 1, 3, '#1c1c22');
  }

  function personDef(id, d) {
    return {
      kind: 'person', height: d.legH + d.torsoH + 9 + (d.hairUp || 0),
      draw: function (k, st) { return person(k, st, d); }
    };
  }

  // ---- public ----------------------------------------------------------------

  function define(id, def) { DEFS[id] = def; }
  function has(id) { return Object.prototype.hasOwnProperty.call(DEFS, id); }
  function height(id) { return has(id) ? DEFS[id].height : 0; }

  // Draws figure id with its feet centre at (x, y). Returns the screen
  // position of the front hand when o.carrying, otherwise null.
  function draw(ctx, id, x, y, o) {
    if (!has(id)) return null;
    var def = DEFS[id];
    o = o || {};
    var pose = POSES[o.pose] ? o.pose : 'idle';
    var t = typeof o.t === 'number' && isFinite(o.t) ? o.t : 0;
    var facing = o.facing === -1 ? -1 : 1;
    var ph = (hash(id) % 100) / 31;
    var look = 0;
    if (typeof o.lookAtX === 'number' && isFinite(o.lookAtX)) {
      var dx = o.lookAtX - x;
      look = Math.abs(dx) < 4 ? 0 : (dx * facing > 0 ? 1 : -1);
    }
    var st = {
      id: id, pose: pose, t: t, facing: facing, frame: Math.floor(t * 8) % 4, ph: ph, look: look,
      blink: cyc(t + ph, 3.4) < 0.13, happy: pose === 'react',
      hat: id === 'mark' || !!o.hat, done: !!o.done, carrying: !!o.carrying
    };
    var wx = 0, wy = 0;
    if (pose === 'react') {
      var q = Math.floor(t * 12) % 4;
      wx = q < 2 ? -1 : 1;
      wy = -[0, 1, 2, 1][q];
    }
    var k = kit(ctx, x + wx, y + wy, facing);
    var res = def.draw(k, st) || {};
    if (st.hat && res.hat) {
      if (pose === 'react') hatShape(k, res.hat.x + 1, res.hat.y - 2, 1);
      else hatShape(k, res.hat.x, res.hat.y, 0);
    }
    if (st.done && def.badge) badge(k, def.badge.x, def.badge.y, t);
    if (st.carrying) {
      var h = res.hand || { x: 6, y: -def.height / 2 };
      return k.screen(Math.round(h.x), Math.round(h.y));
    }
    return null;
  }

  TM.figures = {
    has: has, draw: draw, hat: hat, cursor: cursor, height: height, define: define,
    kit: { make: kit, eyes: eyes, eye: eye, hatShape: hatShape, cyc: cyc, WHITE: WHITE, INK: INK }
  };
  for (var pid in PEOPLE) define(pid, personDef(pid, PEOPLE[pid]));

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

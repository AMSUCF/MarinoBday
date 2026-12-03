(function (root) { var TM = root.TM = root.TM || {};

  // The agents of memory B, drawn with the figure kit: each is a small machine
  // with the same big eyes as the people, and its own signature idle.

  var F = TM.figures, K = F.kit, eyes = K.eyes, cyc = K.cyc;

  function walkBob(st) { return st.pose === 'walk' && st.frame % 2 === 1 ? -1 : 0; }
  function talking(st) { return st.pose === 'talk' && Math.floor(st.t * 7) % 2 === 0; }
  function lifts(st) {
    if (st.pose !== 'walk') return [0, 0];
    return [st.frame === 3 ? 1 : 0, st.frame === 1 ? 1 : 0];
  }

  var AGENTS = {
    // A squinting checkbox panel on legs.
    captcha: {
      height: 22, badge: { x: 6, y: -26 },
      draw: function (k, st) {
        var L = lifts(st), c = cyc(st.t + st.ph, 3), sus = st.pose === 'idle' && c > 2 && c < 2.8;
        k.r(-4, -7, 2, 6 - L[0], '#4a4a55'); k.r(-5, -1 - L[0], 3, 1, '#2e2e38');
        k.r(2, -7, 2, 6 - L[1], '#4a4a55'); k.r(2, -1 - L[1], 3, 1, '#2e2e38');
        var b = k.at(sus ? 1 : 0, walkBob(st));
        b.r(-7, -21, 16, 15, '#a3aabf');
        b.r(-8, -22, 16, 15, '#f7f7fa');
        b.r(-8, -22, 16, 1, '#e2e5ee');
        var BR = '#4d5366';
        b.p(-7, -21, BR); b.r(-6, -20, 3, 1, BR);
        b.r(1, -20, 3, 1, BR); b.p(4, -21, BR);
        var lid = st.pose === 'talk' ? 0 : 1;
        eyes(b, -6, 1, -19, st, { w: 3, h: 2, lid: sus ? 2 : lid, lidColor: '#f7f7fa' });
        b.r(-6, -15, 5, 5, '#c3c8d6'); b.r(-5, -14, 3, 3, '#ffffff');
        if (st.done || st.happy) {
          var G = '#2fae5a';
          b.p(-5, -13, G); b.p(-4, -12, G); b.p(-3, -13, G); b.p(-2, -14, G); b.p(-1, -15, G); b.p(0, -16, G);
        }
        var n = st.pose === 'talk' ? 2 + Math.floor(st.t * 8) % 5 : 6;
        b.r(1, -14, n, 1, '#8a90a0'); b.r(1, -12, 4, 1, '#8a90a0');
        var m = talking(st) ? 1 : 0;
        for (var x = -4; x <= 2; x++) b.p(x, -10 + ((x + m) & 1), '#5a6a9a');
        return { hat: { x: sus ? 1 : 0, y: -20 + walkBob(st) } };
      }
    },

    // A disc that bumps into things and sulks about it.
    roomba: {
      height: 14, badge: { x: 6, y: -15 },
      draw: function (k, st) {
        var c = cyc(st.t + st.ph, 3.2), dx = 0, bump = false, sulk = false;
        if (st.pose === 'idle') {
          if (c < 1) dx = Math.floor(c * 4);
          else if (c < 1.3) { dx = 4 + (Math.floor(c * 30) % 2); bump = true; }
          else if (c < 2.9) { dx = Math.max(0, 4 - Math.floor((c - 1.3) * 3)); sulk = true; }
        }
        var b = k.at(dx - 2, 0);
        var TOP = '#6a6d7a', HI = '#8a8e9c', SIDE = '#33353e';
        b.r(-5, -9, 10, 1, TOP); b.r(-7, -8, 14, 1, TOP); b.r(-8, -7, 16, 2, TOP);
        b.r(-4, -9, 5, 1, HI); b.r(-1, -8, 3, 1, '#c8ccd6');
        b.r(-8, -5, 16, 4, SIDE); b.r(-7, -1, 14, 1, '#25262d');
        b.r(5, -5, 3, 4, '#24252b');
        var spin = st.pose === 'walk' ? st.frame % 2 : 0;
        b.r(-6, -1, 3, 1, '#121216'); b.r(3, -1, 3, 1, '#121216');
        b.p(-6 + spin, -1, '#55555e'); b.p(3 + spin, -1, '#55555e');
        eyes(b, -2, 2, -5, st, { w: 2, h: 3, lid: sulk ? 2 : 0, lidColor: SIDE });
        var light = sulk ? '#e04848' : (st.pose === 'talk' && talking(st) ? '#ffffff' : '#5ad06a');
        if (sulk) { b.r(-6, -11, 1, 2, HI); b.p(-7, -12, HI); b.p(-8, -12, light); }
        else { b.r(-6, -13, 1, 4, HI); b.p(-6, -14, light); }
        if (bump) { b.p(9, -6, '#fff2a0'); b.p(10, -8, '#fff2a0'); b.p(10, -4, '#fff2a0'); }
        return { hat: { x: dx - 2, y: -7 } };
      }
    },

    // A tall red-pen stamp machine that sighs.
    reviewer: {
      height: 30, badge: { x: 8, y: -33 },
      draw: function (k, st) {
        var c = cyc(st.t + st.ph, 4.2), sigh = st.pose === 'idle' && c > 2.8 && c < 3.9;
        var w = st.pose === 'walk' ? st.frame % 2 : 0;
        k.r(-5, -2, 2, 2, '#2a2a2e'); k.r(3, -2, 2, 2, '#2a2a2e');
        k.p(-5 + w, -1, '#5a5a62'); k.p(3 + w, -1, '#5a5a62');
        var b = k.at(0, (sigh ? 1 : 0) + walkBob(st));
        b.r(-6, -3, 12, 1, '#8e8678');
        b.r(-5, -30, 10, 3, '#cfc6b0');
        b.r(-6, -27, 12, 24, '#ded6c4'); b.r(4, -27, 2, 24, '#c4bba6');
        b.r(-4, -25, 8, 6, '#30403a');
        eyes(b, -3, 1, -24, st, { w: 2, h: 2, white: '#e8f4e0', pupil: '#1a2420', lid: sigh ? 2 : 1, lidColor: '#30403a' });
        if (st.pose === 'talk' && talking(st)) b.r(-2, -21, 4, 2, '#8ab8a0');
        else b.r(-2, -20, 4, 1, '#8ab8a0');
        // paper with red marks coming out of the chest slot
        b.r(-4, -16, 8, 1, '#3a3630');
        b.r(-3, -15, 6, 5, '#fbfaf4');
        b.p(-2, -14, '#d23a30'); b.r(0, -13, 2, 1, '#d23a30'); b.p(-1, -11, '#d23a30'); b.p(1, -11, '#d23a30');
        b.r(-5, -8, 10, 1, '#c4bba6'); b.r(-1, -6, 2, 1, '#8e8678');
        // the red pen, scribbling when it talks
        var pj = st.pose === 'talk' ? Math.floor(st.t * 8) % 2 : 0;
        b.r(6, -17, 3, 1, '#8e8678');
        b.r(8 + pj, -25, 2, 1, '#8e1e18'); b.r(8 + pj, -24, 2, 6, '#d23a30'); b.p(9 + pj, -23, '#f4f0e8'); b.p(8 + pj, -18, '#3a1010');
        // the stamp, thumping when it talks
        var sj = st.pose === 'talk' ? (Math.floor(st.t * 5) % 2) * 2 : 0;
        b.r(-8, -18, 2, 1, '#8e8678');
        b.r(-10, -22 + sj, 2, 3, '#b8302a'); b.r(-11, -19 + sj, 4, 2, '#3a2a28'); b.r(-11, -17 + sj, 4, 1, '#d23a30');
        if (sigh) {
          var up = Math.floor((c - 2.8) * 5);
          b.p(3, -21 - up, '#ffffff'); b.p(4, -22 - up, '#ffffff'); b.p(3, -23 - up, '#f0f0f0');
        }
        return { hat: { x: 0, y: -28 + (sigh ? 1 : 0) + walkBob(st) } };
      }
    },

    // A 1966 teletype with a shawl.
    eliza: {
      height: 24, badge: { x: 8, y: -27 },
      draw: function (k, st) {
        var L = lifts(st), tilt = st.pose === 'talk' ? 1 : (cyc(st.t + st.ph, 3.6) > 2.6 ? 1 : 0);
        k.r(-6, -7, 2, 7 - L[0], '#5a4a3c'); k.r(4, -7, 2, 7 - L[1], '#5a4a3c'); k.r(-5, -4, 10, 1, '#4a3c30');
        var b = k.at(0, walkBob(st));
        var p = b.at(tilt, 0);
        p.r(-5, -24, 10, 6, '#fbf8ef');
        var s = st.pose === 'talk' ? Math.floor(st.t * 4) % 2 : 0;
        for (var i = 0; i < 3; i++) p.r(-4, -23 + i * 2 - s, 4 + (i * 3) % 5, 1, '#7a6a5a');
        b.r(-6, -18, 12, 1, '#3a3430');
        b.r(-8, -17, 16, 10, '#e3d7b4'); b.r(-8, -8, 16, 1, '#c9bc96');
        b.r(-6, -10, 13, 2, '#8c8270');
        var kp = st.pose === 'talk' ? Math.floor(st.t * 9) % 6 : -1;
        for (var x = 0; x < 6; x++) {
          b.p(-5 + x * 2, x === kp ? -9 : -10, '#f2ead2');
          b.p(-4 + x * 2, -9, '#d8ceb4');
        }
        var GOLD = '#c8a060';
        eyes(b, -4, 1, -14, st, { w: 2, h: 2 });
        b.r(-5, -15, 4, 1, GOLD); b.r(0, -15, 4, 1, GOLD); b.p(-1, -14, GOLD); b.p(-5, -14, GOLD); b.p(3, -14, GOLD);
        b.r(-2, -11, 3, 1, '#9a6a5a'); b.p(-3, -12, '#9a6a5a'); b.p(1, -12, '#9a6a5a');
        // the shawl
        var S = '#b96a92', SL = '#e09bbb';
        b.r(-9, -17, 18, 2, S); b.r(-9, -15, 3, 4, S); b.r(6, -15, 3, 4, S);
        for (x = -9; x < 9; x += 2) b.p(x, -16, SL);
        b.p(-8, -13, SL); b.p(7, -13, SL);
        b.p(-9, -11, S); b.p(-7, -11, S); b.p(6, -11, S); b.p(8, -11, S);
        return { hat: { x: tilt, y: -23 + walkBob(st) } };
      }
    },

    // A teletype peering over its own top.
    parry: {
      height: 22, badge: { x: 7, y: -26 },
      draw: function (k, st) {
        var L = lifts(st), c = cyc(st.t + st.ph, 2.4);
        var peek = st.pose === 'talk' ? -1 : (c < 1.6 ? 0 : 1);
        var shake = st.pose === 'talk' ? (Math.floor(st.t * 14) % 2) : 0;
        k.r(-6, -7, 2, 7 - L[0], '#3a3e46'); k.r(4, -7, 2, 7 - L[1], '#3a3e46'); k.r(-5, -4, 10, 1, '#2e3138');
        var b = k.at(shake, walkBob(st));
        var h = b.at(0, peek);
        h.r(-5, -20, 10, 4, '#3a3e46');
        var dart = st.pose === 'idle' ? (Math.floor((st.t + st.ph) / 0.7) % 3) - 1 : st.look;
        var est = Object.assign({}, st, { look: dart });
        eyes(h, -3, 1, -19, est, { w: 2, h: 3 });
        if (!st.blink && !st.happy) { h.p(-2, -19, '#3a3e46'); h.p(1, -19, '#3a3e46'); }
        b.r(-8, -16, 16, 1, '#959ca6');
        b.r(-8, -15, 16, 8, '#7f8791'); b.r(-8, -8, 16, 1, '#646b75');
        b.r(-7, -17, 2, 2, '#5a616b'); b.r(5, -17, 2, 2, '#5a616b');
        b.r(-6, -11, 13, 2, '#4a4f58');
        for (var x = 0; x < 6; x++) b.p(-5 + x * 2, -11, '#c8ccd2');
        b.r(-3, -14, 6, 1, '#646b75');
        // fan-fold paper spilling down its back
        b.r(-10, -15, 2, 9, '#f2f0e6'); b.p(-10, -12, '#c8c6bc'); b.p(-10, -9, '#c8c6bc'); b.r(-11, -7, 2, 2, '#f2f0e6');
        return { hat: { x: 0, y: -20 + peek + walkBob(st) } };
      }
    },

    // A small green frog built around one soft round dot.
    keroppi: {
      height: 14, badge: { x: 7, y: -17 },
      draw: function (k, st) {
        var G = '#58b454', GD = '#3f9440', GL = '#7ccc6a';
        var hop = st.pose === 'walk' ? [0, 1, 2, 1][st.frame] : 0;
        k.r(-7, -1, 4, 1, GD); k.r(3, -1, 4, 1, GD);
        var b = k.at(0, -hop);
        b.r(-3, -10, 6, 1, G); b.r(-5, -9, 10, 1, G); b.r(-6, -8, 12, 6, G); b.r(-5, -2, 10, 1, GD);
        b.r(-6, -3, 2, 1, GD); b.r(4, -3, 2, 1, GD);
        b.r(-6, -13, 4, 2, G); b.r(2, -13, 4, 2, G); b.r(-5, -14, 2, 1, G); b.r(3, -14, 2, 1, G);
        b.p(-5, -14, GL); b.p(3, -14, GL);
        // eyes: dark beads with a highlight that looks
        var E = '#1e2a1c';
        [-5, 3].forEach(function (ex) {
          if (st.happy) { b.r(ex, -13, 2, 1, E); return; }
          if (st.blink) { b.r(ex, -12, 2, 1, GD); return; }
          b.r(ex, -13, 2, 2, E);
          b.p(st.look < 0 ? ex : ex + 1, -13, '#ffffff');
        });
        // the dot: pulses slowly, wobbles when it speaks
        var c = cyc(st.t + st.ph, 1.6), wob = 0, rad = c < 0.5 ? 3 : 2;
        if (st.pose === 'talk') { rad = Math.floor(st.t * 8) % 2 ? 3 : 2; wob = Math.floor(st.t * 6) % 3 - 1; }
        if (st.happy) rad = 3;
        b.disc(wob, -6, 3, '#bfe6a8');
        b.disc(wob, -6, rad, '#fffdf2');
        return { hat: { x: -1, y: -14 - hop } };
      }
    },

    // A text field that finishes its own gestures.
    autocomplete: {
      height: 18, badge: { x: 8, y: -22 },
      draw: function (k, st) {
        var L = lifts(st);
        k.r(-5, -7, 1, 6 - L[0], '#4a4e62'); k.r(-6, -1 - L[0], 2, 1, '#2e3040');
        k.r(4, -7, 1, 6 - L[1], '#4a4e62'); k.r(4, -1 - L[1], 2, 1, '#2e3040');
        var b = k.at(0, walkBob(st));
        b.r(-8, -17, 18, 10, '#b9bdd0');
        b.r(-9, -18, 18, 10, '#fdfdff');
        b.r(-9, -18, 18, 1, '#dfe2f2');
        b.r(-8, -16, 7, 5, '#e3e5f5');
        eyes(b, -7, -4, -15, st, { w: 2, h: 3, white: '#ffffff' });
        var speed = st.pose === 'talk' ? 3 : 1.2, n = Math.floor(cyc(st.t * speed, 3) * 3);
        var typed = Math.min(n, 7);
        b.r(0, -15, 7, 1, '#c3c7d6'); b.r(0, -12, 6, 1, '#c3c7d6');
        b.r(0, -15, Math.min(typed, 7), 1, '#3b3b48');
        if (n > 7) b.r(0, -12, Math.min(n - 7, 6), 1, '#3b3b48');
        var cx = n > 7 ? Math.min(n - 7, 6) : Math.min(typed, 7), cy = n > 7 ? -14 : -17;
        if (Math.floor(st.t * 3) % 2 === 0) b.r(cx, cy, 1, 4, '#5a3da6');
        // the arm starts a gesture and a pale ghost finishes it
        var ARM = [
          function (c) { b.r(9, -13, 1, 5, c); b.r(9, -8, 2, 1, c); },
          function (c) { b.r(9, -13, 4, 1, c); b.r(13, -14, 1, 2, c); },
          function (c) { b.r(9, -17, 1, 5, c); b.r(10, -18, 1, 2, c); }
        ];
        var a = Math.floor(cyc(st.t, 1.8) / 0.6) % 3;
        if (st.pose === 'walk') a = 0;
        if (st.happy) a = 2;
        ARM[(a + 1) % 3]('#d4d8e6');
        ARM[a]('#4a4e62');
        b.r(-10, -13, 1, 5, '#4a4e62');
        return { hat: { x: -3, y: -18 + walkBob(st) } };
      }
    },

    // A red squiggle underline with eyes.
    spellchecker: {
      height: 16, badge: { x: -6, y: -18 },
      draw: function (k, st) {
        var R = '#e0302e', RD = '#b01e22';
        var off = Math.floor(st.t * (st.pose === 'walk' ? 12 : 3));
        for (var x = -12; x <= 5; x++) k.r(x, -2 + [0, -1, -2, -1][(x + off) & 3], 1, 2, R);
        var flash = st.pose === 'talk' && Math.floor(st.t * 4) % 2 === 0;
        var W = flash ? R : '#4a3a4a';
        k.r(-11, -9, 2, 3, W); k.r(-8, -11, 2, 5, W); k.r(-5, -8, 2, 2, W); k.r(-2, -8, 2, 2, W); k.r(1, -10, 1, 4, W);
        var bob = st.pose === 'walk' ? (st.frame % 2) : 0, jab = st.pose === 'talk' ? Math.floor(st.t * 6) % 2 : 0;
        k.r(5, -8, 2, 5, R);
        var h = k.at(jab, -bob);
        h.r(4, -14, 7, 5, R); h.r(5, -15, 5, 1, R); h.p(7, -16, RD); h.p(6, -10, RD);
        eyes(h, 5, 8, -14, st, { w: 2, h: 3 });
        return { hat: { x: 7 + jab, y: -14 - bob } };
      }
    },

    // A boxy self-important console.
    underacadomatic: {
      height: 26, badge: { x: 10, y: -27 },
      draw: function (k, st) {
        var c = cyc(st.t + st.ph, 3), puff = st.pose === 'idle' && c > 1.5 && c < 2.4 ? -1 : 0;
        k.r(-12, -1, 24, 1, '#2a3040');
        var b = k.at(0, walkBob(st));
        b.r(-11, -12, 22, 11, '#56678a'); b.r(-11, -13, 22, 2, '#7a8bac');
        var LC = ['#e84a4a', '#5ad06a', '#f0c040'], sp = st.pose === 'talk' ? 10 : 3;
        for (var i = 0; i < 10; i++) b.p(-9 + i * 2, -12, LC[(i + Math.floor(st.t * sp)) % 3]);
        b.r(-8, -9, 3, 3, '#c9d0e0'); b.p(-7, -8, '#2a3040'); b.p(-7 + (Math.floor(st.t * 2) % 2), -9, '#2a3040');
        b.r(-3, -7, 6, 1, '#3e4c68'); b.r(-3, -5, 6, 1, '#3e4c68');
        b.r(7, -11, 2, 2, '#c0303a'); b.r(7, -9, 2, 2, '#e0b040'); b.p(7, -9, '#f6d870');
        var t = b.at(0, puff);
        t.r(-8, -23, 16, 10, '#46557a');
        var SP = [[0, -1], [1, 0], [0, 1], [-1, 0]], rot = Math.floor(st.t * 8) % 4;
        [-4, 4].forEach(function (ex) {
          if (st.blink || st.happy) { t.r(ex - 2, st.happy ? -20 : -18, 5, 1, '#d9dde8'); return; }
          t.disc(ex, -19, 2, '#d9dde8');
          var q = st.pose === 'talk' ? SP[rot] : [st.look, 1];
          t.r(ex + q[0], -19 + q[1], 1, 1, '#2a2f3c');
          t.r(ex - 2, -21, 5, 2, '#46557a');
        });
        t.r(-7, -22, 5, 1, '#2a3040'); t.r(2, -22, 5, 1, '#2a3040');
        t.r(-2, -17, 4, st.pose === 'talk' && talking(st) ? 2 : 1, '#2a3040');
        t.r(-3, -15, 6, 2, '#e0b040'); t.r(-2, -14, 4, 1, '#b08820');
        t.r(0, -25, 1, 2, '#8a96b0'); t.r(-1, -26, 3, 1, '#e0b040');
        return { hat: { x: 0, y: -22 + puff + walkBob(st) } };
      }
    },

    // A wilting kiosk.
    unit42: {
      height: 28, badge: { x: 4, y: -13 },
      draw: function (k, st) {
        var c = cyc(st.t + st.ph, 4), d = c < 3.2 ? Math.floor(c / 0.8) : 0;
        if (st.pose === 'walk') d = 1 + (st.frame % 2);
        if (st.pose === 'talk') d = 1;
        if (st.happy) d = 0;
        var shake = st.pose === 'talk' ? Math.floor(st.t * 12) % 2 : 0;
        k.r(-5, -2, 10, 2, '#3a4a48'); k.r(-6, -1, 12, 1, '#2c3836');
        k.r(-1, -14, 2, 12, '#7a8a86'); k.r(-1, -10, 2, 1, '#e05050');
        k.r(-1 + (d > 0 ? 1 : 0), -17 + d, 2, 3, '#7a8a86');
        if (d > 1) k.r(1, -16 + d, d, 2, '#7a8a86');
        var hx = d * 2 + shake, hy = -28 + d * 2;
        k.r(hx - 6, hy, 12, 10, '#4f9a8e'); k.r(hx - 6, hy + 9, 12, 1, '#3e7d72');
        var scr = st.pose === 'talk' && talking(st) ? '#c8e4da' : '#d8efe6';
        k.r(hx - 5, hy + 1, 10, 7, scr);
        var P = '#2f5a52';
        eyes(k, hx - 3, hx + 1, hy + 3, st, { w: 2, h: 2, white: scr, pupil: P, lid: d > 1 ? 1 : 0, lidColor: scr });
        if (!st.happy) {
          k.r(hx - 3, hy + 2, 2, 1, P); k.p(hx - 4, hy + 3, P); k.r(hx + 1, hy + 2, 2, 1, P); k.p(hx + 3, hy + 3, P);
          k.r(hx - 1, hy + 6, 2, 1, P); k.p(hx - 2, hy + 7, P); k.p(hx + 1, hy + 7, P);
        } else { k.r(hx - 2, hy + 6, 4, 1, P); k.p(hx - 3, hy + 5, P); k.p(hx + 2, hy + 5, P); }
        k.p(hx - 3, hy + 8, '#e0f4ee'); k.p(hx - 2, hy + 8, '#e0f4ee'); k.p(hx + 1, hy + 8, '#e0f4ee');
        if (st.pose === 'idle') k.p(hx + 6, hy + 2 + Math.floor(c * 3) % 6, '#8ac8f0');
        return { hat: { x: hx, y: hy + 1 } };
      }
    }
  };

  for (var id in AGENTS) {
    F.define(id, { kind: 'agent', height: AGENTS[id].height, badge: AGENTS[id].badge, draw: AGENTS[id].draw });
  }

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

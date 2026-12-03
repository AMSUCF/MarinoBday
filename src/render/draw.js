(function (root) { var TM = root.TM = root.TM || {};

  // Every shape here is built from integer fillRects, so edges stay crisp
  // pixels at any canvas scale: flat cut-paper colour, no anti-aliasing.

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Filled polygon from a flat list [x0, y0, x1, y1, ...], scanned one pixel
  // row at a time (sampled at the row's centre, even-odd rule).
  var xs = [];
  function byNumber(a, b) { return a - b; }
  function poly(ctx, pts, color) {
    var n = pts.length >> 1, i, minY = Infinity, maxY = -Infinity;
    for (i = 0; i < n; i++) { minY = Math.min(minY, pts[i * 2 + 1]); maxY = Math.max(maxY, pts[i * 2 + 1]); }
    ctx.fillStyle = color;
    for (var y = Math.floor(minY); y < Math.ceil(maxY); y++) {
      var sy = y + 0.5, k = 0;
      for (i = 0; i < n; i++) {
        var x1 = pts[i * 2], y1 = pts[i * 2 + 1], j = (i + 1) % n, x2 = pts[j * 2], y2 = pts[j * 2 + 1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) xs[k++] = x1 + (sy - y1) * (x2 - x1) / (y2 - y1);
      }
      xs.length = k;
      xs.sort(byNumber);
      for (i = 0; i + 1 < k; i += 2) {
        var a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
        if (b > a) ctx.fillRect(a, y, b - a, 1);
      }
    }
  }

  // A pixel disc of radius r centred on the pixel (cx, cy).
  function disc(ctx, cx, cy, r, color) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    ctx.fillStyle = color;
    for (var dy = -r; dy <= r; dy++) {
      var half = Math.floor(Math.sqrt((r + 0.5) * (r + 0.5) - dy * dy));
      ctx.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
    }
  }

  function baseAlpha(ctx) { return typeof ctx.globalAlpha === 'number' ? ctx.globalAlpha : 1; }
  function withAlpha(ctx, alpha, fn) {
    var old = baseAlpha(ctx);
    ctx.globalAlpha = old * alpha;
    fn();
    ctx.globalAlpha = old;
  }

  // A beam of light from a lamp at (x, y), widening to w at h below it,
  // in flat 2px steps at the given alpha.
  function lightCone(ctx, x, y, w, h, color, alpha) {
    var old = baseAlpha(ctx);
    ctx.globalAlpha = old * alpha;
    ctx.fillStyle = color;
    var top = Math.max(2, Math.round(w / 6));
    for (var dy = 0; dy < h; dy += 2) {
      var cw = Math.round(top + (w - top) * dy / h);
      ctx.fillRect(Math.round(x - cw / 2), Math.round(y + dy), cw, Math.min(2, Math.round(h - dy)));
    }
    ctx.globalAlpha = old;
  }

  // A soft round glow: two stacked flat discs.
  function glow(ctx, x, y, r, color, alpha) {
    var old = baseAlpha(ctx);
    ctx.globalAlpha = old * alpha;
    disc(ctx, x, y, r, color);
    disc(ctx, x, y, Math.round(r * 0.6), color);
    ctx.globalAlpha = old;
  }

  // How far a backdrop layer shifts as Mark moves away from the centre.
  // Layers are drawn at x - parallax(markX, factor), so near layers slide
  // further than far ones.
  function parallax(markX, factor) {
    var p = Math.round((markX - 320) * factor);
    return p === 0 ? 0 : p;
  }

  // A gentle whole-pixel oscillation for leaves, flags and lanterns.
  function sway(t, speed, amount, phase) {
    var s = Math.round(Math.sin(t * speed + (phase || 0)) * amount);
    return s === 0 ? 0 : s;
  }

  // The x offset to add to a layer drawn at this parallax factor. This is
  // the one place the sign convention lives: layers slide against Mark.
  function shift(markX, factor) {
    var s = -parallax(markX, factor);
    return s === 0 ? 0 : s;
  }

  // Static geometry: run fn once against a recording ctx and keep the list of
  // fills, merging runs of same-coloured pixels on a row. replay() redraws the
  // list at an offset each frame without allocating. A recorded layer may only
  // set fillStyle and globalAlpha and call fillRect (everything in this file,
  // TM.font.text and TM.figures.hat do only that); anything else throws.
  var RECORDABLE = { fillStyle: 1, globalAlpha: 1, fillRect: 1 };
  function record(fn) {
    var list = [], style = '#000', alpha = 1;
    var rc = {
      get fillStyle() { return style; }, set fillStyle(v) { style = v; },
      get globalAlpha() { return alpha; }, set globalAlpha(v) { alpha = v; },
      fillRect: function (x, y, w, h) {
        var last = list.length - 6;
        if (last >= 0 && list[last + 4] === style && list[last + 5] === alpha &&
            list[last + 1] === y && list[last + 3] === h && list[last] + list[last + 2] === x) {
          list[last + 2] += w;
          return;
        }
        list.push(x, y, w, h, style, alpha);
      }
    };
    if (typeof Proxy !== 'undefined') {
      var refuse = function (prop) {
        throw new Error('TM.draw.record: a recorded layer may only set fillStyle/globalAlpha and call fillRect, not "' + String(prop) + '"');
      };
      rc = new Proxy(rc, {
        get: function (target, prop) {
          if (typeof prop === 'symbol' || RECORDABLE[prop]) return target[prop];
          return refuse(prop);
        },
        set: function (target, prop, value) {
          if (prop === 'fillStyle' || prop === 'globalAlpha') { target[prop] = value; return true; }
          return refuse(prop);
        }
      });
    }
    fn(rc);
    return list;
  }
  function replay(ctx, list, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    var style = null, alpha = 1, base = typeof ctx.globalAlpha === 'number' ? ctx.globalAlpha : 1;
    for (var i = 0; i < list.length; i += 6) {
      if (list[i + 4] !== style) { style = list[i + 4]; ctx.fillStyle = style; }
      if (list[i + 5] !== alpha) { alpha = list[i + 5]; ctx.globalAlpha = base * alpha; }
      ctx.fillRect(list[i] + dx, list[i + 1] + dy, list[i + 2], list[i + 3]);
    }
    if (alpha !== 1) ctx.globalAlpha = base;
  }

  // The level's tiles. style = { solid, top, oneWay, ball } plus optional
  // { seam, oneTop, shadow, pit, pitEdge, ballHi }. Solid tiles get a lighter
  // 3px top where open to the sky; one-way platforms are 6px slabs with a
  // lighter top and a drop shadow; pits in the floor row are dark shafts.
  function tiles(ctx, level, style) {
    var T = 16, rows = level.tiles, R = rows.length, Cn = rows[0].length, r, c, ch;
    var seam = style.seam, oneTop = style.oneTop || style.top, shadow = style.shadow || '#000';
    for (r = 0; r < R; r++) {
      for (c = 0; c < Cn; c++) {
        ch = rows[r][c];
        var x = c * T, y = r * T;
        if (ch === '#') {
          rect(ctx, x, y, T, T, style.solid);
          if (seam) {
            rect(ctx, x + T - 1, y + 3, 1, T - 3, seam);
            rect(ctx, x, y + 9, T, 1, seam);
            rect(ctx, x + 7, y + 10, 1, T - 10, seam);
          }
          if (r === 0 || rows[r - 1][c] !== '#') rect(ctx, x, y, T, 3, style.top);
        } else if (ch === '=') {
          var left = c === 0 || rows[r][c - 1] !== '=', right = c === Cn - 1 || rows[r][c + 1] !== '=';
          var old = baseAlpha(ctx);
          ctx.globalAlpha = old * 0.35;
          rect(ctx, x + (left ? 2 : 0), y + 6, T - (left ? 2 : 0) - (right ? 2 : 0), 3, shadow);
          ctx.globalAlpha = old;
          rect(ctx, x, y, T, 6, style.oneWay);
          rect(ctx, x, y, T, 2, oneTop);
          if (left) { rect(ctx, x + 2, y + 6, 2, 4, style.oneWay); }
          if (right) { rect(ctx, x + T - 4, y + 6, 2, 4, style.oneWay); }
          if (seam && !right) rect(ctx, x + T - 1, y + 2, 1, 4, seam);
        } else if (ch === 'o') {
          disc(ctx, x + 8, y + 9, 6, style.ball);
          if (style.ballHi) rect(ctx, x + 5, y + 5, 3, 2, style.ballHi);
        } else if (ch === '.' && r === R - 1) {
          rect(ctx, x, y, T, T, style.pit || '#0b0710');
          if (c > 0 && rows[r][c - 1] === '#') rect(ctx, x, y, 2, T, style.pitEdge || style.solid);
          if (c < Cn - 1 && rows[r][c + 1] === '#') rect(ctx, x + T - 2, y, 2, T, style.pitEdge || style.solid);
        }
      }
    }
  }

  TM.draw = {
    rect: rect, poly: poly, disc: disc, lightCone: lightCone, glow: glow,
    parallax: parallax, shift: shift, sway: sway, tiles: tiles, record: record, replay: replay, alpha: withAlpha
  };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

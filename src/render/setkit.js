(function (root) { var TM = root.TM = root.TM || {};

  // How to write a set
  // ------------------
  // A set is one strip's scenery for one scene: TM.sets[name] = { tile, back(ctx, env),
  // front(ctx, env) }, which the view draws behind and in front of the play. Build it with
  //
  //   TM.sets.define('a9', {
  //     tile: { solid, top, oneWay, ball, ...optional seam, oneTop, shadow, pit, pitEdge, ballHi },
  //     palette: function (look) { return K; },          // optional; B sets: TM.looks.extend(look, extras)
  //     layers: function (K) { return [                   // back to front
  //       { factor: 0, draw: function (c, K) {...} },     // static: recorded once per look
  //       { factor: 0.04, draw: ..., after: function (ctx, env, K, ox) {...} },  // + moving things
  //       { factor: 0.04, clip: [x, y, w, h, clipFactor], draw: ... }            // seen through a window
  //     ]; },
  //     frontLayers: function (K) { return [...]; },     // optional, same shape, drawn over the play
  //     label, caption, captionShadow, greet               // optional colours for the view's text
  //   });
  //
  // - Coordinates are strip-local: x 0-639, y 0-175; the floor's top is y 160.
  // - factor is the layer's parallax: 0 for the sky, about 0.01-0.1 nearer in.
  //   The kit adds TM.draw.shift(markX, factor) to x for you, in draw (via
  //   replay) and as ox in after; never compute the sign yourself. A layer
  //   slides up to 320 * factor px either way, so give it that much margin.
  // - draw(c, K) is recorded: it may only set c.fillStyle and c.globalAlpha
  //   and call c.fillRect. TM.draw.rect/poly/disc/glow/lightCone/alpha,
  //   TM.font.text/wrap and TM.figures.hat are all fine; anything else throws.
  //   Wrap or measure text there, once, never per frame.
  // - after(ctx, env, K, ox) runs every frame right after its layer, at the
  //   same offset ox: put what moves there (env.t seconds, env.markX). Keep
  //   it cheap: no large arrays, no text measuring beyond TM.font.width.
  // - K is palette(look) (memoised per look); without a palette it is {}.
  // - Sign text comes from TM.text.posters; centre it with TM.font.width.
  // - Keep the top-left 80x14 clear (the strip label), keep rows 0-1 calm
  //   (captions and bubbles), and keep backdrop ledges off the platform tiers.

  var D = TM.draw;

  function define(name, spec) {
    var cache = {};

    function recordLayers(list, K) {
      return (list || []).map(function (l) {
        return {
          factor: l.factor || 0,
          list: l.draw ? D.record(function (c) { l.draw(c, K); }) : null,
          after: l.after || null,
          clip: l.clip || null
        };
      });
    }

    function built(look) {
      var key = spec.palette ? TM.looks.name(look) : '-';
      if (!cache[key]) {
        var K = spec.palette ? spec.palette(key) : {};
        cache[key] = { K: K, back: recordLayers(spec.layers && spec.layers(K), K), front: recordLayers(spec.frontLayers && spec.frontLayers(K), K) };
      }
      return cache[key];
    }

    function run(ctx, env, K, layers) {
      for (var i = 0; i < layers.length; i++) {
        var l = layers[i], ox = D.shift(env.markX, l.factor);
        if (l.clip) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(l.clip[0] + D.shift(env.markX, l.clip[4] || 0), l.clip[1], l.clip[2], l.clip[3]);
          ctx.clip();
        }
        if (l.list) D.replay(ctx, l.list, ox, 0);
        if (l.after) l.after(ctx, env, K, ox);
        if (l.clip) ctx.restore();
      }
    }

    var set = {
      tile: spec.tile,
      back: function (ctx, env) { var b = built(env.look); run(ctx, env, b.K, b.back); },
      front: function (ctx, env) { var b = built(env.look); run(ctx, env, b.K, b.front); }
    };
    ['label', 'caption', 'captionShadow', 'greet'].forEach(function (k) { if (spec[k]) set[k] = spec[k]; });
    TM.sets[name] = set;
    return set;
  }

  TM.sets = TM.sets || {};
  // Not enumerable, so Object.keys(TM.sets) lists only sets.
  Object.defineProperty(TM.sets, 'define', { value: define, enumerable: false, configurable: true });
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

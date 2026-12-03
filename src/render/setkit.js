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
  //     label, caption, captionShadow, greet               // optional colours for the view's text,
  //                                                        // each one colour or { paper, corp, term }
  //     dress: true                                        // B sets: the look's corner dressing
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
  // - dress: B's look dresses the top-right corner (y 1-15, about the right
  //   200 px), drawn over the back layers by dress() below, so a set never
  //   draws these itself: corp a FREEMIUM badge and a citation count, term
  //   the "UNDERACADEMY // PIPELINE" header, paper nothing; only while a
  //   scene plays (env.strip set), not behind the title or finale. A set whose
  //   scenery already carries a FREEMIUM badge passes dress: { badge: false }.

  var D = TM.draw;

  // ---- the looks' corner dressing ----------------------------------------------

  var DRESS = { right: 634, top: 2, orange: '#f39a4a', up: '#4fc08a', base: 1204, rate: 1.25 };

  // The citation count after t seconds of a scene: it only ever goes up.
  function citations(t) { return DRESS.base + Math.floor(Math.max(0, t || 0) * DRESS.rate); }
  function thousands(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  // corp: the FREEMIUM badge (unless the set has its own) and the count,
  // stock-style, its arrow and number flashing green as it ticks up.
  function corpDress(ctx, K, t, badge) {
    var F = TM.font, P = TM.text.posters, R = D.rect, x = DRESS.right, y = DRESS.top;
    if (badge) {
      var fw = F.width(P.freemium, 1);
      x -= fw + 8;
      R(ctx, x, y, fw + 8, 11, DRESS.orange);
      R(ctx, x, y + 10, fw + 8, 1, K.link);
      F.text(ctx, P.freemium, x + 4, y + 2, K.ink, 1);
      x -= 4;
    }
    var num = thousands(citations(t)), nw = F.width(num, 1), lw = F.width(P.citations, 1);
    var fresh = ((Math.max(0, t || 0) * DRESS.rate) % 1) < 0.25;
    var w = 4 + lw + 5 + nw + 4 + 5 + 4;
    x -= w;
    R(ctx, x, y, w, 11, K.ink);
    F.text(ctx, P.citations, x + 4, y + 2, K.shade, 1);
    F.text(ctx, num, x + 4 + lw + 5, y + 2, fresh ? DRESS.up : K.sheet, 1);
    var ax = x + w - 9, c = fresh ? DRESS.up : K.bot;
    R(ctx, ax + 2, y + 3, 1, 1, c); R(ctx, ax + 1, y + 4, 3, 1, c); R(ctx, ax, y + 5, 5, 1, c);
    R(ctx, ax + 2, y + 6, 1, 3, c);
  }

  // term: the pipeline's header on a dark tab, underlined in red.
  function termDress(ctx, K) {
    var F = TM.font, s = TM.text.posters.pipeline, pw = F.width(s, 1), x = DRESS.right - 2 - pw;
    D.rect(ctx, x - 4, DRESS.top - 1, pw + 8, 14, K.ink);
    F.text(ctx, s, x, DRESS.top + 2, K.bg, 1);
    D.rect(ctx, x, DRESS.top + 11, pw, 1, K.bot);
  }

  function dress(ctx, look, t, K, opts) {
    var key = TM.looks.name(look);
    if (key === 'corp') corpDress(ctx, K, t, !(opts && opts.badge === false));
    else if (key === 'term') termDress(ctx, K);
  }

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
      back: function (ctx, env) {
        var b = built(env.look);
        run(ctx, env, b.K, b.back);
        // part of a scene's interface: not behind the title or the finale
        // (no strip there; the birthday line would cut the corner in two)
        if (spec.dress && env.strip) dress(ctx, env.look, env.t, b.K, spec.dress);
      },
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

(function (root) { var TM = root.TM = root.TM || {};

  // Memory B's three looks, as the strip "improves itself": the Journal's
  // pink paper (scenes 1-3), the corporate blue-grey and teal rebrand
  // (scenes 4-5), the tan and red terminal (scenes 6-7). Every look defines
  // at least bg, sheet, ink, bot and link; sets add their own keys with
  // TM.looks.extend.
  var looks = {
    paper: { bg: '#F5D9E1', sheet: '#FCEEF2', ink: '#2A1E24', bot: '#5A3DA6', link: '#990000', rule: '#ebc4d1', shade: '#dfb6c4' },
    corp: { bg: '#c9d3dc', sheet: '#eef3f6', ink: '#1d2a36', bot: '#1f8a8a', link: '#1f5fa8', rule: '#b9c5cf', shade: '#aab7c3' },
    term: { bg: '#e0cfa6', sheet: '#efe3c4', ink: '#2a1a10', bot: '#b0281e', link: '#b0281e', rule: '#d2bf92', shade: '#c8b384' }
  };

  // Memory B's tiles: plum blocks with a purple top, purple one-way slabs with
  // a lavender top. They read on the pink, the blue-grey and the tan.
  var TILE = {
    solid: '#3a2a3e', top: '#8a6fd0', seam: '#2c1f30', oneWay: '#5A3DA6', oneTop: '#b9a6ee',
    shadow: '#2A1E24', ball: '#ff3d8b', ballHi: '#ffd0e4', pit: '#140c12', pitEdge: '#2c1f30'
  };

  function name(look) { return Object.prototype.hasOwnProperty.call(looks, look) ? look : 'paper'; }

  // The base palette of a look with a set's own keys for that look on top:
  // extras = { paper: {...}, corp: {...}, term: {...} } (missing looks fall
  // back to paper's extras).
  function extend(look, extras) {
    var key = name(look), out = {}, k, own = extras && (extras[key] || extras.paper);
    for (k in looks[key]) out[k] = looks[key][k];
    if (own) for (k in own) out[k] = own[k];
    return out;
  }

  // Helpers are not enumerable, so Object.keys(TM.looks) lists only looks.
  function hidden(obj, key, value) { Object.defineProperty(obj, key, { value: value, enumerable: false }); }
  hidden(looks, 'names', ['paper', 'corp', 'term']);
  hidden(looks, 'name', name);
  hidden(looks, 'extend', extend);
  hidden(looks, 'tile', function () { return TILE; });

  TM.looks = looks;
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

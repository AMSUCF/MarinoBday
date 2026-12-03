(function (root) { var TM = root.TM = root.TM || {};
  TM.scale = {
    // Whole-number scale when it fills at least 90% of the best fit, else the exact fit.
    compute: function (winW, winH) {
      var C = TM.C;
      var fit = Math.min(winW / C.W, winH / C.H);
      var whole = Math.floor(fit);
      var scale = (whole >= 1 && whole / fit >= 0.9) ? whole : fit;
      return { scale: scale, cssW: C.W * scale, cssH: C.H * scale };
    }
  };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

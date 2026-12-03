(function (root) { var TM = root.TM = root.TM || {};
  var MAX_STEPS = 5;

  function advance(acc, elapsed) {
    acc += elapsed;
    var steps = 0;
    // The small epsilon keeps 1/60 s from rounding down to zero steps.
    while (acc >= TM.C.DT - 1e-9 && steps < MAX_STEPS) { acc -= TM.C.DT; steps++; }
    if (steps === MAX_STEPS && acc >= TM.C.DT - 1e-9) acc = 0;
    if (acc < 0) acc = 0;
    return { steps: steps, acc: acc };
  }

  // Runs fn; if it throws, hands the error to onError and returns true, so one
  // bad frame cannot stop the show.
  function guard(fn, onError) {
    try { fn(); return false; } catch (e) {
      try { if (onError) onError(e); } catch (e2) { /* nothing more to do */ }
      return true;
    }
  }

  TM.loop = { advance: advance, guard: guard };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

(function (root) { var TM = root.TM = root.TM || {};
  TM.C = {
    W: 640, H: 360, STRIP_H: 176, DIV: 8, B_TOP: 184, TILE: 16, COLS: 40, ROWS: 11,
    DT: 1 / 60, RUN: 110, GRAV: 900, JUMP: 300, BOUNCE: 420, MAXFALL: 420,
    BODY_W: 10, BODY_H: 26, ASSIST_AT: 35, ASSIST_SPEED: 240, OUTRO: 3.0,
    GAP_FREEZE: 0.6, FOLLOW_GAP: 12
  };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

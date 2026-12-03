(function (root) { var TM = root.TM = root.TM || {};
  var C = TM.C;
  var EPS = 1e-6;

  function makeBody(x, y) {
    return { x: x - C.BODY_W / 2, y: y - C.BODY_H, vx: 0, vy: 0,
      w: C.BODY_W, h: C.BODY_H, onGround: false, facing: 1 };
  }

  function tile(level, c, r) { return TM.level.tileAt(level, c * C.TILE, r * C.TILE); }

  function step(body, level, input, dt) {
    var res = { jumped: false, landed: false, bounced: false, fell: false };
    var T = C.TILE;
    var dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    body.vx = dir * C.RUN;
    if (dir) body.facing = dir;
    var wasGround = body.onGround;
    if (input.jumpPressed && wasGround) {
      body.vy = -C.JUMP;
      res.jumped = true;
    }
    body.vy = Math.min(body.vy + C.GRAV * dt, C.MAXFALL);

    // X axis against solid tiles only
    body.x += body.vx * dt;
    var r0 = Math.floor((body.y + EPS) / T), r1 = Math.floor((body.y + body.h - EPS) / T);
    var c0 = Math.floor(body.x / T), c1 = Math.floor((body.x + body.w - EPS) / T);
    for (var r = r0; r <= r1; r++) {
      for (var c = c0; c <= c1; c++) {
        if (tile(level, c, r) !== '#') continue;
        if (body.vx > 0) body.x = c * T - body.w;
        else if (body.vx < 0) body.x = (c + 1) * T;
        c0 = Math.floor(body.x / T); c1 = Math.floor((body.x + body.w - EPS) / T);
      }
    }

    // Y axis
    var prevBottom = body.y + body.h;
    body.y += body.vy * dt;
    body.onGround = false;
    c0 = Math.floor(body.x / T); c1 = Math.floor((body.x + body.w - EPS) / T);
    if (body.vy >= 0) {
      var bottom = body.y + body.h;
      var row = Math.floor(bottom / T);
      var landedOn = null;
      for (var c2 = c0; c2 <= c1 && !landedOn; c2++) {
        var t = tile(level, c2, row);
        if (t === '.') continue;
        var top = row * T;
        if (t === '#' || prevBottom <= top + EPS) landedOn = t;
      }
      if (landedOn) {
        body.y = row * T - body.h;
        if (landedOn === 'o') {
          body.vy = -C.BOUNCE;
          res.bounced = true;
        } else {
          body.vy = 0;
          body.onGround = true;
          if (!wasGround) res.landed = true;
        }
      }
    } else {
      var rt = Math.floor(body.y / T);
      for (var c3 = c0; c3 <= c1; c3++) {
        if (tile(level, c3, rt) === '#') {
          body.y = (rt + 1) * T;
          body.vy = 0;
          break;
        }
      }
    }

    if (body.y > C.STRIP_H + 32) res.fell = true;
    return res;
  }

  TM.physics = { makeBody: makeBody, step: step };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

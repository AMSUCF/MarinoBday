(function (root) { var TM = root.TM = root.TM || {};
  var C = TM.C;
  var NO_INPUT = { left: false, right: false, jumpPressed: false };
  var TRAIL_MAX = C.FOLLOW_GAP * 16 + 2;

  function create(sideDef, side, crowd) {
    var level = TM.level.parse(sideDef.rows);
    var mark = TM.physics.makeBody(level.start.x, level.start.y);
    var people = level.people.map(function (p, i) {
      var def = sideDef.people[i] || {};
      return { id: def.id, x: p.x, y: p.y, baseX: p.x, dir: 1, done: false, patrol: def.patrol || null };
    });
    return {
      side: side, level: level, mark: mark, carrying: false,
      pickups: level.pickups.map(function (p) { return { x: p.x, y: p.y, taken: false }; }),
      people: people, crowd: (crowd || []).slice(),
      trail: [{ x: mark.x + mark.w / 2, y: mark.y + mark.h, facing: mark.facing }],
      lastSafe: { x: level.start.x, y: level.start.y },
      freeze: 0, done: false
    };
  }

  function overlaps(b, left, top, right, bottom) {
    return b.x < right && b.x + b.w > left && b.y < bottom && b.y + b.h > top;
  }
  function touchesPickup(b, p) { return overlaps(b, p.x - 6, p.y - 14, p.x + 6, p.y - 2); }
  function touchesPerson(b, p) {
    return overlaps(b, p.x - C.BODY_W / 2, p.y - C.BODY_H, p.x + C.BODY_W / 2, p.y);
  }

  function moveToward(obj, tx, ty, dist) {
    var dx = tx - obj.x, dy = ty - obj.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d <= dist) { obj.x = tx; obj.y = ty; }
    else { obj.x += dx / d * dist; obj.y += dy / d * dist; }
  }

  function nearest(list, b, filter) {
    var best = null, bd = Infinity, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    for (var i = 0; i < list.length; i++) {
      if (!filter(list[i])) continue;
      var dx = list[i].x - cx, dy = list[i].y - cy, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = list[i]; }
    }
    return best;
  }

  function step(strip, input, dt, assist) {
    var events = [], side = strip.side, b = strip.mark;
    function emit(type, id) {
      var e = { type: type, side: side };
      if (id !== undefined) e.id = id;
      events.push(e);
    }

    if (strip.freeze > 0) strip.freeze -= dt;
    var res = TM.physics.step(b, strip.level, strip.freeze > 0 ? NO_INPUT : input, dt);
    if (res.jumped) emit('jump');
    if (res.landed) emit('land');
    if (res.bounced) emit('bounce');
    if (res.fell) {
      emit('gap');
      b.x = strip.lastSafe.x - b.w / 2;
      b.y = strip.lastSafe.y - b.h;
      b.vx = 0; b.vy = 0;
      strip.freeze = C.GAP_FREEZE;
    }

    strip.trail.push({ x: b.x + b.w / 2, y: b.y + b.h, facing: b.facing });
    if (strip.trail.length > TRAIL_MAX) strip.trail.shift();

    if (b.onGround) {
      var under = TM.level.tileAt(strip.level, b.x + b.w / 2, b.y + b.h + 1);
      if (under === '#' || under === '=') strip.lastSafe = { x: b.x + b.w / 2, y: b.y + b.h };
    }

    var i, p;
    for (i = 0; i < strip.people.length; i++) {
      p = strip.people[i];
      if (p.done || !p.patrol || assist) continue;
      p.x += p.dir * p.patrol.speed * dt;
      if (p.x >= p.baseX + p.patrol.dx) { p.x = p.baseX + p.patrol.dx; p.dir = -1; }
      else if (p.x <= p.baseX - p.patrol.dx) { p.x = p.baseX - p.patrol.dx; p.dir = 1; }
    }
    if (assist) {
      var reach = C.ASSIST_SPEED * dt;
      if (!strip.carrying) {
        var pk = nearest(strip.pickups, b, function (q) { return !q.taken; });
        if (pk) moveToward(pk, b.x + b.w / 2, b.y + b.h / 2 + 8, reach);
      } else {
        var pr = nearest(strip.people, b, function (q) { return !q.done; });
        if (pr) moveToward(pr, b.x + b.w / 2, b.y + b.h, reach);
      }
    }

    if (!strip.carrying) {
      for (i = 0; i < strip.pickups.length; i++) {
        if (!strip.pickups[i].taken && touchesPickup(b, strip.pickups[i])) {
          strip.pickups[i].taken = true;
          strip.carrying = true;
          emit('pickup');
          break;
        }
      }
    }
    if (strip.carrying) {
      for (i = 0; i < strip.people.length; i++) {
        p = strip.people[i];
        if (!p.done && touchesPerson(b, p)) {
          p.done = true;
          strip.carrying = false;
          strip.crowd.push(p.id);
          emit('deliver', p.id);
          break;
        }
      }
    }

    if (!strip.done && strip.people.every(function (q) { return q.done; })) {
      strip.done = true;
      emit('done');
    }
    return events;
  }

  var FOLLOW_SPREAD = 9;

  function followerPos(strip, i) {
    var idx = strip.trail.length - 1 - C.FOLLOW_GAP * (i + 1);
    if (idx < 0) idx = 0;
    var t = strip.trail[idx];
    var m = strip.mark, cx = m.x + m.w / 2;
    var room = m.facing === 1 ? cx - 8 : C.W - 8 - cx;
    var step = Math.min(FOLLOW_SPREAD, room / Math.max(1, strip.crowd.length));
    var off = step * (i + 1);
    if (Math.abs(t.x - cx) < off) {
      return { x: Math.max(8, Math.min(C.W - 8, cx - m.facing * off)), y: t.y, facing: t.facing };
    }
    return { x: t.x, y: t.y, facing: t.facing };
  }

  TM.strip = { create: create, step: step, followerPos: followerPos };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

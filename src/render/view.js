(function (root) { var TM = root.TM = root.TM || {};
  var C = TM.C;

  // Plain placeholder look: flat blocks and rectangles, one palette per strip.
  var LOOK = {
    a: { bg: '#14204a', solid: '#c9a66b', oneway: '#e8d29a', bounce: '#e86a9a', label: '#e8d29a' },
    b: { bg: '#3a1a3e', solid: '#8a6fd0', oneway: '#b9a6ee', bounce: '#e86a9a', label: '#b9a6ee' }
  };
  var INK = '#ffffff';

  function drawText(ctx, str, x, y, color, scale) {
    TM.font.text(ctx, str, x, y, color, scale);
  }
  function centered(ctx, str, cx, y, color, scale) {
    drawText(ctx, str, cx - TM.font.width(str, scale || 1) / 2, y, color, scale);
  }
  // Centred on cx but kept inside the strip.
  function caption(ctx, str, cx, y, color) {
    var w = TM.font.width(str, 1);
    var x = Math.max(2, Math.min(C.W - 2 - w, cx - w / 2));
    drawText(ctx, str, x, y, color, 1);
  }

  // When each follower joined, per strip, so it can react for a second. The
  // crowd a strip starts with joined in an earlier scene and does not react.
  var REACT = 1.0;
  // Called every time a strip is drawn, before anyone can join on screen.
  var joined = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function joinTimes(strip) {
    if (!joined) return Object.create(null);
    var m = joined.get(strip);
    if (!m) {
      m = Object.create(null);
      for (var i = 0; i < strip.crowd.length; i++) m[strip.crowd[i]] = -Infinity;
      joined.set(strip, m);
    }
    return m;
  }

  function markPose(b) {
    if (!b.onGround) return 'jump';
    return b.vx !== 0 ? 'walk' : 'idle';
  }

  // Follower i walks while its point on Mark's trail is moving.
  function followerPose(strip, i) {
    var tr = strip.trail, idx = tr.length - 1 - C.FOLLOW_GAP * (i + 1);
    if (idx < 1) return 'idle';
    var a = tr[idx], b = tr[idx - 1];
    if (Math.abs(a.y - b.y) > 0.5) return 'jump';
    return Math.abs(a.x - b.x) > 0.01 ? 'walk' : 'idle';
  }

  function personById(scene, side, id) {
    var list = scene[side].people;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function nameOf(id) { return TM.cast[id] ? TM.cast[id].name : id; }

  function drawStrip(ctx, strip, side, scene, game, env) {
    var look = LOOK[side], oy = side === 'a' ? 0 : C.B_TOP, T = C.TILE;
    var times = joinTimes(strip);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, oy, C.W, C.STRIP_H);
    ctx.clip();
    ctx.translate(0, oy);
    TM.draw.rect(ctx, 0, 0, C.W, C.STRIP_H, look.bg);

    var r, c, ch, i, p;
    for (r = 0; r < C.ROWS; r++) {
      for (c = 0; c < C.COLS; c++) {
        ch = strip.level.tiles[r][c];
        if (ch === '#') TM.draw.rect(ctx, c * T, r * T, T, T, look.solid);
        else if (ch === '=') TM.draw.rect(ctx, c * T, r * T, T, 4, look.oneway);
        else if (ch === 'o') TM.draw.rect(ctx, c * T, r * T + 4, T, T - 4, look.bounce);
      }
    }

    for (i = 0; i < strip.pickups.length; i++) {
      p = strip.pickups[i];
      if (p.taken) continue;
      var bob = Math.round(Math.sin(env.time * 4 + i) * 2);
      if (side === 'a') TM.figures.hat(ctx, p.x, p.y - 3 + bob);
      else TM.figures.cursor(ctx, p.x, p.y - 2 + bob, env.time);
    }

    var mk = strip.mark, mx = mk.x + mk.w / 2;
    for (i = 0; i < strip.people.length; i++) {
      p = strip.people[i];
      if (p.done) continue; // now in the crowd behind Mark
      var def = personById(scene, side, p.id);
      var near = def && Math.abs(p.x - mx) < 70;
      var pose = p.patrol ? 'walk' : near ? 'talk' : 'idle';
      var facing = p.patrol ? p.dir : (mx < p.x ? -1 : 1);
      TM.figures.draw(ctx, p.id, p.x, p.y, { pose: pose, t: env.time, facing: facing, lookAtX: mx });
      var top = p.y - TM.figures.height(p.id);
      caption(ctx, nameOf(p.id), p.x, top - 12, INK);
      if (near) caption(ctx, def.greet, p.x, top - 23, look.label);
    }

    for (i = strip.crowd.length - 1; i >= 0; i--) {
      var f = TM.strip.followerPos(strip, i), id = strip.crowd[i];
      if (!(id in times)) times[id] = env.time;
      var react = env.time - times[id] < REACT;
      TM.figures.draw(ctx, id, f.x, f.y, {
        pose: react ? 'react' : followerPose(strip, i), t: env.time, facing: f.facing,
        hat: side === 'a', done: true
      });
    }

    var hand = TM.figures.draw(ctx, 'mark', mx, mk.y + mk.h, {
      pose: markPose(mk), t: env.time, facing: mk.facing, hat: true, carrying: strip.carrying
    });
    if (strip.carrying && hand) {
      if (side === 'a') TM.figures.hat(ctx, hand.x + mk.facing * 3, hand.y);
      else TM.figures.cursor(ctx, hand.x, hand.y, env.time);
    }

    drawText(ctx, side === 'a' ? TM.text.labelA : TM.text.labelB, 6, 6, look.label, 1);

    if (strip.freeze > 0) {
      TM.draw.rect(ctx, C.W / 2 - 110, 50, 220, 52, '#000');
      centered(ctx, TM.text.gapCard[0], C.W / 2, 60, INK, 2);
      centered(ctx, TM.text.gapCard[1], C.W / 2, 82, INK, 1);
    }
    ctx.restore();
  }

  function drawScene(ctx, game, env) {
    var scene = game.scenes[game.index];
    drawStrip(ctx, game.a, 'a', scene, game, env);
    drawStrip(ctx, game.b, 'b', scene, game, env);
    TM.draw.rect(ctx, 0, C.STRIP_H, C.W, C.DIV, '#000');
    if (game.phase === 'outro') {
      ['a', 'b'].forEach(function (side) {
        var strip = game[side], id = strip.crowd[strip.crowd.length - 1];
        var def = id && personById(scene, side, id);
        if (def) {
          var oy = side === 'a' ? 0 : C.B_TOP;
          var line = nameOf(id) + ': ' + def.thanks;
          var lw = TM.font.width(line, 1);
          TM.draw.rect(ctx, C.W / 2 - lw / 2 - 4, oy + 28, lw + 8, TM.font.lineHeight + 4, '#000');
          centered(ctx, line, C.W / 2, oy + 30, INK, 1);
        }
      });
    }
  }

  function drawTitle(ctx, game, env) {
    TM.draw.rect(ctx, 0, 0, C.W, C.STRIP_H, LOOK.a.bg);
    TM.draw.rect(ctx, 0, C.STRIP_H, C.W, C.DIV, '#000');
    TM.draw.rect(ctx, 0, C.B_TOP, C.W, C.STRIP_H, LOOK.b.bg);
    centered(ctx, TM.text.title, C.W / 2, 110, INK, 3);
    centered(ctx, TM.text.controls, C.W / 2, 240, '#cccccc', 1);
    if (Math.floor(env.time * 2) % 2 === 0) centered(ctx, TM.text.pressSpace, C.W / 2, 262, INK, 2);
  }

  function drawFinale(ctx, game, env) {
    ['a', 'b'].forEach(function (side) {
      var look = LOOK[side], oy = side === 'a' ? 0 : C.B_TOP, crowd = game[side === 'a' ? 'crowdA' : 'crowdB'];
      TM.draw.rect(ctx, 0, oy, C.W, C.STRIP_H, look.bg);
      TM.draw.rect(ctx, 0, oy + 160, C.W, 16, look.solid);
      var n = crowd.length + 1, x0 = C.W / 2 - (n - 1) * 20;
      for (var i = 0; i < n; i++) {
        var x = x0 + i * 40, id = i === 0 ? 'mark' : crowd[i - 1];
        TM.figures.draw(ctx, id, x, oy + 160, { pose: 'idle', t: env.time, facing: 1, hat: true, done: i > 0 });
        if (i > 0) caption(ctx, nameOf(id), x, oy + 160 - TM.figures.height(id) - 16 - (i % 2) * TM.font.lineHeight, INK);
      }
      drawText(ctx, side === 'a' ? TM.text.labelA : TM.text.labelB, 6, oy + 6, look.label, 1);
    });
    TM.draw.rect(ctx, 0, C.STRIP_H, C.W, C.DIV, '#000');
    TM.draw.rect(ctx, 0, 160, C.W, 30, '#000');
    centered(ctx, TM.text.birthday, C.W / 2, 163, INK, 2);
    if (game.phaseT >= 4) centered(ctx, TM.text.replay, C.W / 2, 179, '#b9a6ee', 1);
  }

  function draw(ctx, game, env) {
    if (game.phase === 'title') drawTitle(ctx, game, env);
    else if (game.phase === 'finale') drawFinale(ctx, game, env);
    else drawScene(ctx, game, env);
  }

  TM.view = { draw: draw };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

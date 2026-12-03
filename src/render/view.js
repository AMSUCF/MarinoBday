(function (root) { var TM = root.TM = root.TM || {};
  var C = TM.C;

  // Plain placeholder look: flat blocks and rectangles, one palette per strip.
  var LOOK = {
    a: { bg: '#14204a', solid: '#c9a66b', oneway: '#e8d29a', bounce: '#e86a9a', person: '#e8c9a0', pickup: '#e8d29a', label: '#e8d29a' },
    b: { bg: '#3a1a3e', solid: '#8a6fd0', oneway: '#b9a6ee', bounce: '#e86a9a', person: '#7be0c8', pickup: '#b06cff', label: '#b9a6ee' }
  };
  var MARK = '#5b8fd9';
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

  function drawFigure(ctx, x, y, facing, color) {
    var w = C.BODY_W, h = C.BODY_H;
    TM.draw.rect(ctx, x - w / 2, y - h, w, h, color);
    TM.draw.rect(ctx, x - w / 2 + (facing >= 0 ? 6 : 1), y - h + 5, 3, 3, '#000');
  }

  function personById(scene, side, id) {
    var list = scene[side].people;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function nameOf(id) { return TM.cast[id] ? TM.cast[id].name : id; }

  function drawStrip(ctx, strip, side, scene, game, env) {
    var look = LOOK[side], oy = side === 'a' ? 0 : C.B_TOP, T = C.TILE;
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
      if (side === 'a') {
        TM.draw.rect(ctx, p.x - 6, p.y - 6 + bob, 12, 3, look.pickup);
        TM.draw.rect(ctx, p.x - 3, p.y - 10 + bob, 6, 4, look.pickup);
      } else if (Math.floor(env.time * 2) % 2 === 0) {
        TM.draw.rect(ctx, p.x - 2, p.y - 12 + bob, 4, 10, look.pickup);
      }
    }

    for (i = 0; i < strip.people.length; i++) {
      p = strip.people[i];
      if (p.done) continue; // now in the crowd behind Mark
      drawFigure(ctx, p.x, p.y, -1, look.person);
      caption(ctx, nameOf(p.id), p.x, p.y - C.BODY_H - 14, INK);
      var def = personById(scene, side, p.id);
      var m = strip.mark;
      if (def && Math.abs(p.x - (m.x + m.w / 2)) < 70) {
        caption(ctx, def.greet, p.x, p.y - C.BODY_H - 25, look.label);
      }
    }

    for (i = 0; i < strip.crowd.length; i++) {
      var f = TM.strip.followerPos(strip, i);
      drawFigure(ctx, f.x, f.y, f.facing, look.person);
      TM.draw.rect(ctx, f.x - 6, f.y - C.BODY_H - 3, 12, 3, look.pickup);
    }

    var mk = strip.mark;
    drawFigure(ctx, mk.x + mk.w / 2, mk.y + mk.h, mk.facing, MARK);
    TM.draw.rect(ctx, mk.x + mk.w / 2 - 6, mk.y - 3, 12, 3, '#e8d29a');
    if (strip.carrying) {
      if (side === 'a') TM.draw.rect(ctx, mk.x + mk.w / 2 - 5, mk.y - 8, 10, 4, look.pickup);
      else TM.draw.rect(ctx, mk.x + mk.w / 2 - 2, mk.y - 14, 4, 10, look.pickup);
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
        var x = x0 + i * 40;
        drawFigure(ctx, x, oy + 160, 1, i === 0 ? MARK : look.person);
        TM.draw.rect(ctx, x - 6, oy + 160 - C.BODY_H - 3, 12, 3, look.pickup);
        if (i > 0) caption(ctx, nameOf(crowd[i - 1]), x, oy + 160 - C.BODY_H - 13 - (i % 2) * TM.font.lineHeight, INK);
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

(function (root) { var TM = root.TM = root.TM || {};
  var C = TM.C;

  // Flat fallback colours for a strip whose scene has no set yet.
  var LOOK = {
    a: { bg: '#14204a', solid: '#c9a66b', oneway: '#e8d29a', bounce: '#e86a9a', label: '#e8d29a' },
    b: { bg: '#3a1a3e', solid: '#8a6fd0', oneway: '#b9a6ee', bounce: '#e86a9a', label: '#b9a6ee' }
  };
  var INK = '#ffffff';
  var MAX_W = 150;     // speech bubble width
  var HAT_H = 7;       // a hat adds this much above the head
  var BALL_F = 0.02;   // the parallax of the ball that drifts through B

  // This frame's crossings (TM.bleed.active), set by draw(): the sets get it
  // as env.bleed; the view uses it for hats, the ball and the borrowed line.
  var bleedNow = TM.bleed.active(0, 'title');
  // Who wears the straw fedora in a strip's line behind Mark.
  function hatted(side, id) { return side === 'a' || (bleedNow.hatOnRoomba && id === 'roomba'); }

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

  function nameOf(id) { return TM.cast[id] ? TM.cast[id].name : id; }

  // Where a person stands and the top of their head (hat included), whether
  // they are still waiting or already following Mark.
  function whereIs(strip, side, id) {
    var i, p;
    for (i = 0; i < strip.people.length; i++) {
      p = strip.people[i];
      if (p.id === id && !p.done) return { x: p.x, top: p.y - TM.figures.height(id) };
    }
    i = strip.crowd.indexOf(id);
    if (i < 0) return null;
    var f = TM.strip.followerPos(strip, i);
    return { x: f.x, top: f.y - TM.figures.height(id) - (hatted(side, id) ? HAT_H : 0) };
  }

  // Mark's figure with his hat, for bubbles to keep clear of.
  function markBox(strip) {
    var mk = strip.mark, h = TM.figures.height('mark') + HAT_H + 2;
    return { x: mk.x - 4, y: mk.y + mk.h - h, w: mk.w + 8, h: h };
  }

  function lookB(scene) { return TM.looks[TM.looks.name(scene && scene.b.look)]; }

  // One env object per strip, refilled every frame (no per-frame allocation).
  var ENV = { a: { t: 0, markX: 320, look: undefined, bleed: {}, strip: null },
              b: { t: 0, markX: 320, look: 'paper', bleed: {}, strip: null } };
  function setEnv(side, scene, t, markX, strip) {
    var e = ENV[side];
    e.t = t; e.markX = markX; e.strip = strip; e.bleed = bleedNow;
    e.look = side === 'b' ? ((scene && scene.b.look) || 'paper') : undefined;
    return e;
  }
  function setFor(scene, side) { return scene && TM.sets ? TM.sets[scene[side].set] : null; }
  // A set's text colour (label, caption, captionShadow): one colour, or one
  // per look as { paper, corp, term } (a missing look takes paper's).
  function setColor(set, key, look) {
    var v = set && set[key];
    if (v && typeof v === 'object') return v[TM.looks.name(look)] || v.paper;
    return v;
  }

  // A level that is only a two-tile floor, for the finale's group photos:
  // everyone stands at y 144, clear of the birthday line and B's bar.
  var FINALE_FEET = 144;
  var floorLevel = null;
  function finaleFloor() {
    if (!floorLevel) {
      var rows = [];
      for (var r = 0; r < C.ROWS; r++) rows.push(new Array(C.COLS + 1).join(r >= C.ROWS - 2 ? '#' : '.'));
      floorLevel = { tiles: rows.map(function (row) { return row.split(''); }) };
    }
    return floorLevel;
  }

  function clipStrip(ctx, side) {
    var oy = side === 'a' ? 0 : C.B_TOP;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, oy, C.W, C.STRIP_H);
    ctx.clip();
    ctx.translate(0, oy);
  }

  function plainTiles(ctx, strip, look) {
    var T = C.TILE, r, c, ch;
    TM.draw.rect(ctx, 0, 0, C.W, C.STRIP_H, look.bg);
    for (r = 0; r < C.ROWS; r++) {
      for (c = 0; c < C.COLS; c++) {
        ch = strip.level.tiles[r][c];
        if (ch === '#') TM.draw.rect(ctx, c * T, r * T, T, T, look.solid);
        else if (ch === '=') TM.draw.rect(ctx, c * T, r * T, T, 4, look.oneway);
        else if (ch === 'o') TM.draw.rect(ctx, c * T, r * T + 4, T, T - 4, look.bounce);
      }
    }
  }

  // One strip of a scene. `time` drives every animation, so a strip frozen
  // for its scene ending simply gets a time that stops; `after` draws the
  // ending over it, inside the strip.
  function drawStrip(ctx, strip, side, scene, game, time, after, frozen) {
    var times = joinTimes(strip), set = setFor(scene, side);
    var mk = strip.mark, mx = mk.x + mk.w / 2;
    var senv = setEnv(side, scene, time, mx, strip);
    clipStrip(ctx, side);

    var i, p;
    if (set) {
      set.back(ctx, senv);
      if (side === 'b' && bleedNow.pinkBallInB) TM.bleed.ball(ctx, time, TM.draw.shift(mx, BALL_F));
      TM.draw.tiles(ctx, strip.level, set.tile);
    } else plainTiles(ctx, strip, LOOK[side]);

    for (i = 0; i < strip.pickups.length; i++) {
      p = strip.pickups[i];
      if (p.taken) continue;
      var bob = Math.round(Math.sin(time * 4 + i) * 2);
      if (side === 'a') TM.figures.hat(ctx, p.x, p.y - 3 + bob);
      else TM.figures.cursor(ctx, p.x, p.y - 2 + bob, time);
    }

    var says = game.says ? game.says[side] : null, speaking = says ? says.id : null;
    for (i = 0; i < strip.people.length; i++) {
      p = strip.people[i];
      if (p.done) continue; // now in the crowd behind Mark
      var near = Math.abs(p.x - mx) < TM.game.NEAR;
      var pose = p.patrol ? 'walk' : (near || p.id === speaking) ? 'talk' : 'idle';
      var facing = p.patrol ? p.dir : (mx < p.x ? -1 : 1);
      TM.figures.draw(ctx, p.id, p.x, p.y, { pose: pose, t: time, facing: facing, lookAtX: mx });
    }

    for (i = strip.crowd.length - 1; i >= 0; i--) {
      var f = TM.strip.followerPos(strip, i), id = strip.crowd[i];
      if (!(id in times)) times[id] = time;
      var react = time - times[id] < REACT;
      TM.figures.draw(ctx, id, f.x, f.y, {
        pose: react ? 'react' : followerPose(strip, i), t: time, facing: f.facing,
        hat: hatted(side, id), done: true
      });
    }

    var hand = TM.figures.draw(ctx, 'mark', mx, mk.y + mk.h, {
      pose: markPose(mk), t: time, facing: mk.facing, hat: true, carrying: strip.carrying
    });
    if (strip.carrying && hand) {
      if (side === 'a') TM.figures.hat(ctx, hand.x + mk.facing * 3, hand.y);
      else TM.figures.cursor(ctx, hand.x, hand.y, time);
    }

    if (set) set.front(ctx, senv);

    // Name captions: hidden while that person speaks; at half strength once
    // they follow Mark, and then only where they overlap nothing else.
    var who = says && whereIs(strip, side, says.id), bo = null, bbox = null;
    used.length = 0;
    if (who) {
      // in a frozen ending the line shows whole
      bo = { t: frozen ? Math.max(says.t, 60) : says.t, bot: side === 'b', maxW: MAX_W, avoid: markBox(strip), look: side === 'b' ? lookB(scene) : null };
      bbox = TM.ui.bubbleBox(says.text, who.x, who.top - 2, bo);
      used.push(bbox);
    }
    var ink = setColor(set, 'caption', senv.look) || INK, sh = setColor(set, 'captionShadow', senv.look);
    for (i = 0; i < strip.people.length; i++) {
      p = strip.people[i];
      if (!p.done && p.id !== speaking) nameCaption(ctx, strip, side, p.id, ink, sh, false);
    }
    for (i = 0; i < strip.people.length; i++) {
      p = strip.people[i];
      if (p.done && p.id !== speaking) nameCaption(ctx, strip, side, p.id, ink, sh, true);
    }
    if (bbox) TM.ui.paintBubble(ctx, bbox, bo);
    if (side === 'a' && game.phase === 'scene') borrowedLine(ctx, set, senv, game, scene, strip, time);

    if (strip.freeze > 0) TM.ui.gapCard(ctx, 1 - strip.freeze / C.GAP_FREEZE);
    TM.ui.label(ctx, side === 'a' ? TM.text.labelA : TM.text.labelB, 6, 6, setColor(set, 'label', senv.look) || LOOK[side].label);
    if (after) after();
    ctx.restore();
  }

  // A crossing: once a scene, LINE.at seconds in, one of B's agents' lines
  // shows in B's bot style over a bystander in A's backdrop for LINE.hold
  // seconds. It runs on the scene's clock here, so the logic never knows.
  // The set's bystander(env, pickT) says where: it picks its figure from
  // where things stood at LINE.at seconds (pickT, the game clock then), so
  // the line stays with one figure. The bubble keeps clear of everything the
  // strip already shows (the speaker's bubble, the captions, the label,
  // Mark, the people waiting and the followers): centred over the bystander
  // or off to one side with its tail still on them, and lifted above
  // whatever is in the way with its tail drawn down to the head; where none
  // of that is clear it waits.
  var TAIL = 4;        // a bubble's tail, as TM.ui draws it
  var borrowO = { t: 0, bot: true, maxW: MAX_W, avoid: null, look: null };
  function borrowedLine(ctx, set, senv, game, scene, strip, time) {
    var L = TM.bleed.LINE, s = game.phaseT - L.at;
    if (!bleedNow.swappedBubble || !set || !set.bystander || s < 0 || s >= L.hold) return;
    var at = set.bystander(senv, Math.round((time - s) * 60) / 60);
    if (!at) return;
    borrowO.t = s; borrowO.look = lookB(scene);
    var text = TM.bleed.lineFor(game.index), head = at.top - 2, box = null, half = 0;
    for (var k = 0; k < 3; k++) {
      var y = head;
      for (var lift = 0; lift < 3; lift++) {
        box = TM.ui.bubbleBox(text, at.x + (k === 0 ? 0 : k === 1 ? -half : half), y, borrowO);
        if (k === 0 && lift === 0) half = box.w / 2 - 8;
        box.tx = Math.max(box.x + 3, Math.min(box.x + box.w - 4, Math.round(at.x)));
        var top = blocker(box, strip);
        if (top === null) {
          TM.ui.paintBubble(ctx, box, borrowO);
          var from = box.y + box.h + TAIL - 1;
          if (head > from) TM.draw.rect(ctx, box.tx - 1, from, 2, head - from, borrowO.look.bot);
          return;
        }
        if (top - 2 + TAIL >= y) break;   // lifting would not get it clear
        y = top - 2 + TAIL;
      }
    }
  }

  function hits(b, x, y, w, h) { return b.x < x + w && b.x + b.w > x && b.y < y + h && b.y + b.h > y; }
  // The highest top of whatever a box on strip A would cover: the bubble
  // and captions drawn this frame, the label, Mark with his hat, the people
  // waiting and the hatted followers. null when it covers nothing.
  var probe = null, top = null;
  function hit(x, y, w, h) { if (hits(probe, x, y, w, h) && (top === null || y < top)) top = y; }
  function blocker(box, strip) {
    var k, p, h, mk = strip.mark, mh = TM.figures.height('mark') + HAT_H + 2;
    probe = box; top = null;
    for (k = 0; k < used.length; k++) hit(used[k].x, used[k].y, used[k].w, used[k].h);
    hit(0, 0, 80, 14);
    hit(mk.x - 4, mk.y + mk.h - mh, mk.w + 8, mh);
    for (k = 0; k < strip.people.length; k++) {
      p = strip.people[k];
      if (p.done) continue;
      h = TM.figures.height(p.id);
      hit(p.x - 8, p.y - h, 16, h);
    }
    for (k = 0; k < strip.crowd.length; k++) {
      p = TM.strip.followerPos(strip, k);
      h = TM.figures.height(strip.crowd[k]) + HAT_H;
      hit(p.x - 8, p.y - h, 16, h);
    }
    return top;
  }

  // The boxes already taken this frame by the bubble and the name captions.
  var used = [];
  // A name over a person's head; a faded one (a follower's) is left out
  // where it would overlap something already drawn.
  function nameCaption(ctx, strip, side, id, ink, shadow, faded) {
    var at = whereIs(strip, side, id);
    if (!at) return;
    var box = TM.ui.captionBox(nameOf(id), at.x, at.top - 12);
    if (faded) {
      for (var k = 0; k < used.length; k++) if (TM.ui.overlaps(box, used[k])) return;
    }
    used.push(box);
    TM.ui.caption(ctx, nameOf(id), at.x, at.top - 12, ink, shadow, faded ? 0.5 : 1);
  }

  // A set's backdrop for the title or finale, clipped to its strip.
  function backdrop(ctx, scene, side, t, fn) {
    var set = setFor(scene, side);
    clipStrip(ctx, side);
    var senv = setEnv(side, scene, t, C.W / 2, null);
    if (set) set.back(ctx, senv);
    else TM.draw.rect(ctx, 0, 0, C.W, C.STRIP_H, LOOK[side].bg);
    if (fn) fn(set, senv);
    else if (set) set.front(ctx, senv);
    ctx.restore();
  }

  function sceneById(game, id) {
    for (var i = 0; i < game.scenes.length; i++) if (game.scenes[i].id === id) return game.scenes[i];
    return game.scenes[id === 1 ? 0 : game.scenes.length - 1];
  }

  function drawScene(ctx, game, env) {
    var scene = game.scenes[game.index], out = game.phase === 'outro';
    var p = out ? game.phaseT / C.OUTRO : 0;
    // the outro freezes both strips at the moment the scene ended
    var time = out ? Math.max(0, env.time - game.phaseT) : env.time;
    drawStrip(ctx, game.a, 'a', scene, game, time, out && function () { TM.ui.shutter(ctx, p, scene.a.caption); }, out);
    drawStrip(ctx, game.b, 'b', scene, game, time, out && function () { TM.ui.reloadSweep(ctx, p, lookB(scene)); }, out);
    var dark = game.phase === 'scene' ? 1 - game.phaseT / TM.ui.SCENE_FADE : 0;
    if (dark > 1e-6) TM.ui.fade(ctx, dark);
    // B's ticker on the divider, over the fade: the news runs through the
    // cuts between scenes, in the look of the scene on screen
    TM.ui.ticker(ctx, TM.text.ticker, env.time, lookB(scene));
  }

  function drawTitle(ctx, game, env) {
    var first = sceneById(game, 1);
    backdrop(ctx, first, 'a', env.time);
    backdrop(ctx, first, 'b', env.time);
    TM.ui.title(ctx, env.time);
    TM.ui.ticker(ctx, TM.text.ticker, env.time, lookB(first));
  }

  // A's group photo in the Chinatown set at rest. The four of the hat-stall
  // photo (Alex, Mark, John, Hartmut) stand shoulder to shoulder in the gap
  // between the ARRÊT sign (x 103-139) and the Rue Saint-Paul sign (x
  // 226-292), the other six spread out right of the chapel, so no head hides
  // a sign. Everyone turns toward the middle of their group.
  var PHOTO_A_X = [155, 173, 191, 209, 316, 358, 400, 442, 484, 526];
  function groupPhoto(ids) {
    var n = ids.length, gap = Math.min(46, 460 / Math.max(1, n - 1)), out = [];
    for (var i = 0; i < n; i++) {
      var x = n === PHOTO_A_X.length ? PHOTO_A_X[i] : Math.round(C.W / 2 + (i - (n - 1) / 2) * gap);
      var mid = n === PHOTO_A_X.length ? (i < 4 ? 182 : 421) : C.W / 2;
      out.push({ id: ids[i], x: x, y: FINALE_FEET, facing: x < mid ? 1 : -1 });
    }
    return out;
  }

  // B's class photo on the stage: the four shortest agents on the front
  // riser with Mark in the middle, the other six on the back riser,
  // staggered between them. Back row first, so the front row stands before it.
  function classPhoto(ids) {
    var others = ids.filter(function (id) { return id !== 'mark'; });
    var short = others.slice().sort(function (p, q) { return TM.figures.height(p) - TM.figures.height(q); }).slice(0, 4);
    var front = others.filter(function (id) { return short.indexOf(id) >= 0; });
    var back = others.filter(function (id) { return short.indexOf(id) < 0; });
    if (ids.indexOf('mark') >= 0) front.splice(Math.floor(front.length / 2), 0, 'mark');
    var out = [], step = 80;
    function row(list, y) {
      list.forEach(function (id, i) {
        var x = C.W / 2 + Math.round((i - (list.length - 1) / 2) * step);
        out.push({ id: id, x: x, y: y, facing: x < C.W / 2 ? 1 : -1 });
      });
    }
    row(back, TM.ui.RISER.back);
    row(front, TM.ui.RISER.front);
    return out;
  }

  function lineup(ctx, ids, side, t) {
    var places = side === 'b' ? classPhoto(ids) : groupPhoto(ids);
    for (var i = 0; i < places.length; i++) {
      var q = places[i], id = q.id;
      TM.figures.draw(ctx, id, q.x, q.y, {
        pose: side === 'a' ? 'react' : 'idle', t: t + i * 0.37, facing: q.facing, lookAtX: C.W / 2,
        hat: side === 'a' || id === 'mark' || bleedNow.hatsOnAgents, done: side === 'a' && id !== 'mark'
      });
    }
  }

  function drawFinale(ctx, game, env) {
    var last = sceneById(game, 7), t = game.phaseT, shot = TM.ui.FINALE.shot;
    var photo = game.photo || { a: ['mark'].concat(game.crowdA), b: ['mark'].concat(game.crowdB) };
    // A freezes when the shutter goes; B keeps breathing under its banner
    var times = { a: t < shot ? env.time : env.time - (t - shot), b: env.time };
    ['a', 'b'].forEach(function (side) {
      backdrop(ctx, last, side, times[side], function (set, senv) {
        if (set) TM.draw.tiles(ctx, finaleFloor(), set.tile);
        else TM.draw.rect(ctx, 0, FINALE_FEET, C.W, C.STRIP_H - FINALE_FEET, LOOK[side].solid);
        if (side === 'b' && bleedNow.pinkBallInB) TM.bleed.ball(ctx, times.b, 0);
        if (side === 'b') TM.ui.stage(ctx, lookB(last));
        lineup(ctx, photo[side], side, times[side]);
        // B's lamps and glows would fall on the backdrop sheet, so only A
        // keeps its foreground
        if (set && side === 'a') set.front(ctx, senv);
        TM.ui.label(ctx, side === 'a' ? TM.text.labelA : TM.text.labelB, 6, 6, setColor(set, 'label', senv.look) || LOOK[side].label);
      });
    });
    TM.draw.rect(ctx, 0, C.STRIP_H, C.W, C.DIV, '#000');
    TM.ui.finale(ctx, t, lookB(last));
  }

  // env: { time } and, for review, bleed: 'all' (?bleed=all) to force
  // every crossing on.
  function draw(ctx, game, env) {
    bleedNow = TM.bleed.active(game.index, game.phase, env && env.bleed);
    if (game.phase === 'title') drawTitle(ctx, game, env);
    else if (game.phase === 'finale') drawFinale(ctx, game, env);
    else drawScene(ctx, game, env);
  }

  TM.view = { draw: draw };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

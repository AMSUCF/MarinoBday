(function (root) { var TM = root.TM = root.TM || {};
  var C = TM.C;
  var EPS = 1e-9;
  var FINALE_LOCK = 4;

  function create(scenes) {
    return {
      scenes: scenes, phase: 'title', index: 0, a: null, b: null,
      t: 0, phaseT: 0, assist: false, crowdA: [], crowdB: []
    };
  }

  function startScene(game, index, events) {
    var scene = game.scenes[index];
    game.index = index;
    game.a = TM.strip.create(scene.a, 'a', game.crowdA);
    game.b = TM.strip.create(scene.b, 'b', game.crowdB);
    game.phase = 'scene';
    game.phaseT = 0;
    game.assist = false;
    if (events) events.push({ type: 'sceneStart', index: index });
  }

  function endScene(game, events) {
    game.crowdA = game.a.crowd.slice();
    game.crowdB = game.b.crowd.slice();
    game.phase = 'outro';
    game.phaseT = 0;
    events.push({ type: 'sceneEnd', index: game.index });
  }

  function finishAll(strip) {
    strip.people.forEach(function (p) {
      if (!p.done) { p.done = true; strip.crowd.push(p.id); }
    });
    strip.carrying = false;
    strip.done = true;
  }

  function step(game, input, dt) {
    var events = [];
    game.t += dt;

    if (game.phase === 'title') {
      if (input.jumpPressed) startScene(game, 0, events);
      return events;
    }

    if (game.phase === 'scene') {
      if (input.restart) {
        startScene(game, game.index);
        return events;
      }
      if (input.skip) {
        finishAll(game.a);
        finishAll(game.b);
        endScene(game, events);
        return events;
      }
      game.phaseT += dt;
      if (!game.assist && game.phaseT >= C.ASSIST_AT - EPS) {
        game.assist = true;
        events.push({ type: 'assist' });
      }
      var ea = TM.strip.step(game.a, input, dt, game.assist);
      var eb = TM.strip.step(game.b, input, dt, game.assist);
      events = ea.concat(eb, events);
      if (game.a.done && game.b.done) endScene(game, events);
      return events;
    }

    if (game.phase === 'outro') {
      game.phaseT += dt;
      if (game.phaseT >= C.OUTRO - EPS) {
        if (game.index + 1 < game.scenes.length) {
          startScene(game, game.index + 1, events);
        } else {
          game.phase = 'finale';
          game.phaseT = 0;
          events.push({ type: 'finale' });
        }
      }
      return events;
    }

    if (game.phase === 'finale') {
      game.phaseT += dt;
      if (game.phaseT >= FINALE_LOCK - EPS && input.jumpPressed) {
        game.phase = 'title';
        game.phaseT = 0;
        game.index = 0;
        game.a = null; game.b = null;
        game.assist = false;
        game.crowdA = []; game.crowdB = [];
        events.push({ type: 'reload' });
      }
      return events;
    }
    return events;
  }

  // Begin at scene sceneIndex (0-based) with both crowds filled as if every
  // earlier scene had been completed.
  function startAt(game, sceneIndex) {
    game.crowdA = []; game.crowdB = [];
    for (var i = 0; i < sceneIndex; i++) {
      game.scenes[i].a.people.forEach(function (p) { game.crowdA.push(p.id); });
      game.scenes[i].b.people.forEach(function (p) { game.crowdB.push(p.id); });
    }
    startScene(game, sceneIndex);
  }

  TM.game = { create: create, step: step, startAt: startAt };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

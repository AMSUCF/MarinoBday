(function (root) { var TM = root.TM = root.TM || {};
  var C = TM.C;
  var EPS = 1e-9;
  var FINALE_LOCK = 18;   // seconds before the finale takes a jump: the line and the tune play out
  var TITLE_LOCK = 1.0;   // the title ignores confirm this long after a reload, so a double tap cannot start scene 1
  var LETTERS_PER_S = 30;
  var NEAR = 70;   // how close Mark comes before a quiet person greets him
  // The title menu, top to bottom. The game only says which was chosen: main
  // turns sound and full screen on and off.
  var MENU = ['start', 'sound', 'fullscreen'];

  // The group photos at the finale. A: the four of the hat-stall photo in its
  // order, then everyone else. B: Mark in the middle of the ten agents.
  var PHOTO_A = ['alex', 'mark', 'john', 'hartmut', 'anastasia', 'nick', 'dene', 'deena', 'lyle', 'astrid'];
  var PHOTO_B = ['captcha', 'roomba', 'reviewer', 'eliza', 'parry', 'mark',
    'keroppi', 'autocomplete', 'spellchecker', 'underacadomatic', 'unit42'];

  function create(scenes) {
    return {
      scenes: scenes, phase: 'title', titleLock: 0, menu: { index: 0 }, index: 0, a: null, b: null,
      t: 0, phaseT: 0, assist: false, crowdA: [], crowdB: [],
      says: { a: null, b: null }, greeted: { a: {}, b: {} }, photo: null
    };
  }

  // How long a line stays up, and how many of its letters show after t seconds.
  function lineTime(text) { return 1.5 + Array.from(text).length / LETTERS_PER_S; }
  function letters(line) {
    if (!line) return 0;
    return Math.min(Array.from(line.text).length, Math.floor(line.t * LETTERS_PER_S + EPS));
  }

  function personDef(game, side, id) {
    var list = game.scenes[game.index][side].people;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  // A newer line replaces an older one.
  function say(game, side, id, key) {
    var def = personDef(game, side, id);
    if (!def || !def[key]) return;
    game.says[side] = { id: id, text: def[key], t: 0 };
    if (key === 'greet') game.greeted[side][id] = true;
  }

  function startScene(game, index, events) {
    var scene = game.scenes[index];
    game.index = index;
    game.a = TM.strip.create(scene.a, 'a', game.crowdA);
    game.b = TM.strip.create(scene.b, 'b', game.crowdB);
    game.phase = 'scene';
    game.phaseT = 0;
    game.assist = false;
    game.says = { a: null, b: null };
    game.greeted = { a: {}, b: {} };
    ['a', 'b'].forEach(function (side) {
      var first = scene[side].people[0];
      if (first) say(game, side, first.id, 'greet');
    });
    if (events) events.push({ type: 'sceneStart', index: index });
  }

  function endScene(game, events) {
    game.crowdA = game.a.crowd.slice();
    game.crowdB = game.b.crowd.slice();
    game.phase = 'outro';
    game.phaseT = 0;
    events.push({ type: 'sceneEnd', index: game.index });
  }

  function enterFinale(game) {
    game.phase = 'finale';
    game.phaseT = 0;
    game.says = { a: null, b: null };
    game.photo = { a: PHOTO_A.slice(), b: PHOTO_B.slice() };
  }

  function finishAll(strip) {
    strip.people.forEach(function (p) {
      if (!p.done) { p.done = true; strip.crowd.push(p.id); }
    });
    strip.carrying = false;
    strip.done = true;
  }

  // Lines age; deliveries bring thanks; a person who has not spoken yet
  // greets Mark when he comes near and nobody on that side is talking.
  function updateSays(game, events, dt) {
    var side, line, i;
    for (side in game.says) {
      line = game.says[side];
      if (line) {
        line.t += dt;
        if (line.t >= lineTime(line.text) - EPS) game.says[side] = null;
      }
    }
    for (i = 0; i < events.length; i++) {
      if (events[i].type === 'deliver') say(game, events[i].side, events[i].id, 'thanks');
    }
    ['a', 'b'].forEach(function (s) {
      if (game.says[s]) return;
      var strip = game[s], mx = strip.mark.x + strip.mark.w / 2;
      for (var j = 0; j < strip.people.length; j++) {
        var p = strip.people[j];
        if (!p.done && !game.greeted[s][p.id] && Math.abs(p.x - mx) < NEAR) {
          say(game, s, p.id, 'greet');
          return;
        }
      }
    });
  }

  // What a confirm on the title would choose ('start', 'sound', 'fullscreen'),
  // or null outside the title and during the lock after a reload. ahead: the
  // seconds until the step that will take the press (main asks from its key
  // handler, a step early, so full screen opens inside the key press).
  function menuChoice(game, ahead) {
    if (game.phase !== 'title' || game.phaseT + (ahead || 0) < game.titleLock - EPS) return null;
    return MENU[game.menu.index] || null;
  }

  // The title: a confirm acts on the item selected before this step's move,
  // so it matches what main saw when the key went down. Jump alone does
  // nothing here, and the confirm that starts scene 1 is not passed on.
  function title(game, input, events) {
    var choice = input.confirm ? menuChoice(game, 0) : null;
    if (choice === 'start') { startScene(game, 0, events); return; }
    if (choice) events.push({ type: 'menuToggle', item: choice });
    var move = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (move) {
      game.menu.index = (game.menu.index + move + MENU.length) % MENU.length;
      events.push({ type: 'menuMove', index: game.menu.index });
    }
  }

  function step(game, input, dt) {
    var events = [];
    game.t += dt;

    if (game.phase === 'title') {
      game.phaseT += dt;
      title(game, input, events);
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
      updateSays(game, events, dt);
      if (game.a.done && game.b.done) endScene(game, events);
      return events;
    }

    if (game.phase === 'outro') {
      game.phaseT += dt;
      if (game.phaseT >= C.OUTRO - EPS) {
        if (game.index + 1 < game.scenes.length) {
          startScene(game, game.index + 1, events);
        } else {
          enterFinale(game);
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
        game.titleLock = TITLE_LOCK;
        game.menu.index = 0;
        game.index = 0;
        game.a = null; game.b = null;
        game.assist = false;
        game.crowdA = []; game.crowdB = [];
        game.says = { a: null, b: null };
        game.photo = null;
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

  function clamp01(p) { return Math.max(0, Math.min(1, +p || 0)); }

  // Debug views: scene sceneIndex finished and p (0-1) of the way through its
  // outro; or the finale `seconds` in, with every scene done.
  function atOutro(game, sceneIndex, p) {
    startAt(game, sceneIndex);
    finishAll(game.a);
    finishAll(game.b);
    endScene(game, []);
    game.phaseT = C.OUTRO * clamp01(p);
  }
  function atFinale(game, seconds) {
    startAt(game, game.scenes.length - 1);
    finishAll(game.a);
    finishAll(game.b);
    endScene(game, []);
    enterFinale(game);
    game.phaseT = Math.max(0, +seconds || 0);
  }

  // Debug: ?menu=I,S,F shows the title with item I (0-2) selected, sound
  // on (1) or off (0) and the full screen label on (1) or off (0). Missing
  // parts take the start-up values; anything malformed gives null.
  function menuParam(str) {
    if (str === null || str === undefined || !/^[0-2](,[01](,[01])?)?$/.test(String(str))) return null;
    var p = String(str).split(',');
    return { index: +p[0], sound: p[1] !== '0', fullscreen: p[2] === '1' };
  }

  TM.game = {
    create: create, step: step, startAt: startAt, atOutro: atOutro, atFinale: atFinale,
    menuChoice: menuChoice, menuParam: menuParam, MENU: MENU,
    lineTime: lineTime, letters: letters, FINALE_LOCK: FINALE_LOCK, TITLE_LOCK: TITLE_LOCK, NEAR: NEAR
  };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

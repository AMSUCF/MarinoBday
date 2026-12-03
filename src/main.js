(function (root) { var TM = root.TM = root.TM || {};
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  var C = TM.C;

  var params = new URLSearchParams(window.location.search);

  // Review page: ?cast (or ?cast=N for page N) lines up every figure at 3x in
  // each state on mid-grey, animated; ?still=SECONDS freezes it.
  if (params.has('cast')) {
    var CAST_COLS = [
      { label: 'idle', o: { pose: 'idle' } },
      { label: 'walk', o: { pose: 'walk' }, turn: true },
      { label: 'talk', o: { pose: 'talk' } },
      { label: 'react', o: { pose: 'react', hat: true, done: true } },
      { label: 'jump', o: { pose: 'jump' } },
      { label: 'hat', o: { pose: 'idle', hat: true } },
      { label: 'done', o: { pose: 'idle', done: true } }
    ];
    var castIds = Object.keys(TM.cast), PER = 3, pages = Math.ceil(castIds.length / PER);
    var page = Math.min(pages, Math.max(1, parseInt(params.get('cast'), 10) || 1));
    var drawCast = function (t) {
      var LEFT = 92, CW = 78, TOP = 14, RH = 115;
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, C.W, C.H);
      TM.font.text(ctx, 'CAST ' + page + '/' + pages, 4, 1, '#ffffff', 1);
      CAST_COLS.forEach(function (col, c) {
        TM.font.text(ctx, col.label, LEFT + c * CW + CW / 2 - TM.font.width(col.label, 1) / 2, 1, '#e8e8e8', 1);
      });
      castIds.slice((page - 1) * PER, page * PER).forEach(function (id, r) {
        var top = TOP + r * RH, feet = top + RH - 8;
        TM.font.wrap(TM.cast[id].name, LEFT - 8, 1).forEach(function (line, i) {
          TM.font.text(ctx, line, 4, top + 40 + i * TM.font.lineHeight, '#ffffff', 1);
        });
        TM.font.text(ctx, 'h ' + TM.figures.height(id), 4, top + 80, '#d0d0d0', 1);
        CAST_COLS.forEach(function (col, c) {
          var cx = LEFT + c * CW + CW / 2;
          var o = { t: t, facing: col.turn && Math.floor(t / 2) % 2 ? -1 : 1, lookAtX: Math.round(Math.sin(t * 0.8) * 30) };
          for (var key in col.o) o[key] = col.o[key];
          var carry = id === 'mark' && col.label === 'done';
          if (carry) o.carrying = true;
          ctx.fillStyle = '#6c6c6c';
          ctx.fillRect(cx - 36, feet, 72, 2);
          ctx.save();
          ctx.translate(cx, feet);
          ctx.scale(3, 3);
          var hand = TM.figures.draw(ctx, id, 0, 0, o);
          if (carry && hand) TM.figures.hat(ctx, hand.x + o.facing * 3, hand.y);
          ctx.restore();
        });
      });
    };
    window.addEventListener('resize', resize);
    resize();
    var castStill = parseFloat(params.get('still'));
    if (!isNaN(castStill)) { drawCast(castStill); return; }
    var castStart = null;
    var castFrame = function (now) {
      if (castStart === null) castStart = now;
      drawCast((now - castStart) / 1000);
      window.requestAnimationFrame(castFrame);
    };
    window.requestAnimationFrame(castFrame);
    return;
  }

  var game = TM.game.create(TM.scenes);
  var input = TM.input.create();
  var NO_INPUT = { left: false, right: false, jumpPressed: false, up: false, down: false, confirm: false,
    skip: false, restart: false, mute: false, fullscreen: false };

  // Debug: ?scene=N starts in the scene whose id is N (the Nth scene once all
  // seven exist) with the crowds of every earlier scene.
  var sceneParam = parseInt(params.get('scene'), 10);
  for (var si = 0; si < TM.scenes.length; si++) {
    if (TM.scenes[si].id === sceneParam) TM.game.startAt(game, si);
  }

  function resize() {
    var r = TM.scale.compute(window.innerWidth, window.innerHeight);
    canvas.style.width = r.cssW + 'px';
    canvas.style.height = r.cssH + 'px';
  }

  function toggleFullscreen() {
    var el = canvas.parentElement;
    var p = null;
    if (document.fullscreenElement) p = document.exitFullscreen();
    else if (el.requestFullscreen) p = el.requestFullscreen();
    if (p && p.catch) p.catch(function () {});
  }

  // Browsers only start audio after a key press or click, so it is created on the first one.
  var audioStarted = false;
  function wakeAudio() {
    if (!audioStarted) {
      audioStarted = true;
      TM.audio.init(window.AudioContext || window.webkitAudioContext);
      TM.audio.music(tuneFor());
    }
    TM.audio.resume();
  }
  // F and M act here, in the key handler: full screen needs a user gesture in
  // stricter browsers, and a held key must not toggle twice. So does the
  // title menu's Full screen: when the step that takes this press will
  // choose it (TM.game.menuChoice, one step ahead), full screen toggles here
  // and only here; the menuToggle event that step emits only plays a sound.
  // A second confirm key in the same frame is one press to the game, so it
  // does not toggle again.
  window.addEventListener('keydown', function (ev) {
    if (TM.input.isModified(ev)) return;   // Ctrl+R and friends belong to the browser
    if (TM.input.handles(ev.code)) ev.preventDefault();
    wakeAudio();
    if (!ev.repeat && !input.held[ev.code]) {
      if (ev.code === 'KeyF') toggleFullscreen();
      else if (ev.code === 'KeyM') TM.audio.setMuted(!TM.audio.muted());
      else if (TM.input.isConfirm(ev.code) && !input.confirm && TM.game.menuChoice(game, C.DT) === 'fullscreen') toggleFullscreen();
    }
    TM.input.keydown(input, ev.code, ev.shiftKey);
  });
  window.addEventListener('mousedown', wakeAudio);
  window.addEventListener('keyup', function (ev) {
    // Releases are always fed through so a key held before Ctrl cannot stick.
    if (!TM.input.isModified(ev) && TM.input.handles(ev.code)) ev.preventDefault();
    TM.input.keyup(input, ev.code);
  });
  window.addEventListener('blur', function () { TM.input.blur(input); });
  window.addEventListener('resize', resize);
  document.addEventListener('fullscreenchange', resize);
  resize();

  var gameTime = 0;

  // Debug: with ?scene=N, ?outro=P (0-1) shows that scene's ending P of the
  // way through; ?finale=SECONDS shows the finale that many seconds in.
  var outroParam = parseFloat(params.get('outro'));
  if (!isNaN(outroParam) && game.phase === 'scene') {
    TM.game.atOutro(game, game.index, outroParam);
    gameTime = game.phaseT;
  }
  var finaleParam = parseFloat(params.get('finale'));
  if (!isNaN(finaleParam)) {
    TM.game.atFinale(game, finaleParam);
    gameTime = game.phaseT;
  }

  // Speech blips: every third letter of a line as it ticks out, at a pitch
  // that belongs to the speaker.
  var spoken = { a: 0, b: 0 }, lastLine = { a: null, b: null };
  function voice(id) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997;
    return 0.75 + (h % 11) * 0.06;
  }
  function blips(side) {
    var line = game.says ? game.says[side] : null;
    if (line !== lastLine[side]) { lastLine[side] = line; spoken[side] = 0; }
    if (!line || game.phase !== 'scene') return;
    var n = TM.game.letters(line);
    while (spoken[side] < n) {
      spoken[side]++;
      if (spoken[side] % 3 === 1) TM.audio.sfx('blip', { side: side, pitch: voice(line.id) });
    }
  }
  // The finale's camera on A and reload on B, as they happen on screen.
  function finaleCues(before) {
    if (game.phase !== 'finale') return;
    var F = TM.ui.FINALE, now = game.phaseT;
    if (before < F.shot && now >= F.shot) TM.audio.sfx('shutter', { side: 'a' });
    if (before < F.sweep && now >= F.sweep) TM.audio.sfx('reload', { side: 'b' });
  }

  // The background table: a clink at each toast on the side that shows it, and
  // in scene 6 a very quiet murmur every 5 s, all timed by the scene's clock.
  var MURMUR_EVERY = 5, cueStrip = null, lastToast = 0, lastMurmur = 0;
  function tableCues() {
    if (game.phase !== 'scene') { cueStrip = null; return; }
    var scene = game.scenes[game.index], t = gameTime + C.DT;
    var toasts = TM.crowd.toastsBegun(t), murmurs = Math.floor(t / MURMUR_EVERY);
    if (cueStrip !== game.a) { cueStrip = game.a; lastToast = toasts; lastMurmur = murmurs; return; }
    ['a', 'b'].forEach(function (side) {
      if (!TM.crowd.tableSets[scene[side].set]) return;
      if (toasts > lastToast) TM.audio.sfx('clink', { side: side, vol: 0.5 });
      if (scene.id === 6 && murmurs > lastMurmur) TM.audio.sfx('murmur', { side: side, vol: 0.4 });
    });
    lastToast = toasts; lastMurmur = murmurs;
  }

  var STEP_EVERY = 0.22;
  var stepTimer = { a: 0, b: 0 }, lastX = { a: null, b: null };
  function footsteps(side) {
    var strip = game[side];
    if (game.phase !== 'scene' || !strip) { lastX[side] = null; stepTimer[side] = 0; return; }
    var m = strip.mark;
    var moving = TM.audio.shouldStep(lastX[side], m.x, m.onGround, strip.freeze > 0);
    lastX[side] = m.x;
    if (!moving) { stepTimer[side] = 0; return; }
    stepTimer[side] -= C.DT;
    if (stepTimer[side] <= 0) {
      stepTimer[side] += STEP_EVERY;
      TM.audio.sfx('step', { side: side });
    }
  }
  // The tune for where the game is: 'title', 's' + the scene's id, or 'finale'.
  function tuneFor() {
    if (game.phase === 'title') return 'title';
    if (game.phase === 'finale') return 'finale';
    return 's' + game.scenes[game.index].id;
  }
  // The title menu's Sound item. It switches before the events play, so
  // turning sound on is heard and turning it off is silent.
  function menuToggles(events) {
    for (var e = 0; e < events.length; e++) {
      if (events[e].type === 'menuToggle' && events[e].item === 'sound') TM.audio.setMuted(!TM.audio.muted());
    }
  }
  function tick(inp) {
    var before = game.phase === 'finale' ? game.phaseT : -1;
    var events = TM.game.step(game, inp, C.DT);
    menuToggles(events);
    TM.audio.onEvents(events);
    for (var e = 0; e < events.length; e++) {
      var type = events[e].type;
      if (type === 'sceneStart' || type === 'finale' || type === 'reload') TM.audio.music(tuneFor());
    }
    footsteps('a');
    footsteps('b');
    blips('a');
    blips('b');
    finaleCues(before);
    tableCues();
    gameTime += C.DT;
  }
  // Debug: ?bleed=all shows every crossing between the strips in any scene.
  // ?menu=I,S,F (with ?still for shots) selects title item I (0-2), turns
  // sound on (1) or off (0) and shows the Full screen label on (1) or off
  // (0) without entering full screen.
  var menuFix = TM.game.menuParam(params.get('menu'));
  if (menuFix) {
    game.menu.index = menuFix.index;
    TM.audio.setMuted(!menuFix.sound);
  }
  // The menu's labels follow the sound and full screen as they are, however
  // they were switched (the menu, M, F, or Esc leaving full screen).
  var viewEnv = { time: 0, bleed: params.get('bleed'), menu: { sound: true, fullscreen: false } };
  function paint() {
    viewEnv.time = gameTime;
    viewEnv.menu.sound = !TM.audio.muted();
    viewEnv.menu.fullscreen = menuFix ? menuFix.fullscreen : !!document.fullscreenElement;
    TM.view.draw(ctx, game, viewEnv);
  }

  // Debug: ?still=SECONDS advances with no input, draws one frame and stops.
  var still = parseFloat(params.get('still'));
  if (!isNaN(still)) {
    var n = Math.round(still / C.DT);
    for (var i = 0; i < n; i++) tick(NO_INPUT);
    paint();
    return;
  }

  // Debug: ?demo=1 plays every scene's recorded solution by itself through the
  // same tick() as keyboard input and stops at the finale; &speed=N runs N
  // steps per animation frame. It logs its progress to the console.
  var demo = params.get('demo') === '1' ? TM.script.demo() : null;
  var demoSpeed = Math.max(1, parseInt(params.get('speed'), 10) || 1);
  var demoPhase = null, demoWall0 = null;
  if (demo) {
    audioStarted = true;
    TM.audio.init(window.AudioContext || window.webkitAudioContext);
    TM.audio.music(tuneFor());
  }
  function demoLog() {
    var tag = game.phase + (game.phase === 'scene' ? ' ' + game.scenes[game.index].id : '');
    if (tag === demoPhase) return;
    demoPhase = tag;
    if (demoWall0 === null) demoWall0 = Date.now();
    console.log('demo: ' + tag + ' game ' + gameTime.toFixed(2) + ' s wall ' + ((Date.now() - demoWall0) / 1000).toFixed(2) + ' s');
  }

  // One failing frame must not stop the show: the next frame is requested
  // first, the steps and the paint are guarded, and each distinct error is
  // logged once. A failed paint can leave the canvas half-restored, so its
  // state is reset.
  var reported = {};
  function report(e) {
    var msg = String(e && e.message || e);
    if (reported[msg]) return;
    reported[msg] = true;
    console.error(e);
  }
  function resetCanvas() {
    if (ctx.reset) ctx.reset();
    else canvas.width = canvas.width;
    ctx.imageSmoothingEnabled = false;
  }
  var acc = 0, last = null;
  function frame(now) {
    window.requestAnimationFrame(frame);
    if (last === null) last = now;
    var r = demo && demoSpeed > 1 ? { steps: demoSpeed, acc: 0 } : TM.loop.advance(acc, (now - last) / 1000);
    last = now;
    acc = r.acc;
    TM.loop.guard(function () {
      for (var i = 0; i < r.steps; i++) {
        tick(demo ? TM.script.next(demo, game) : TM.input.sample(input));
        if (demo) demoLog();
      }
      TM.audio.tick();
    }, report);
    TM.loop.guard(paint, function (e) { report(e); resetCanvas(); });
  }
  window.requestAnimationFrame(frame);
})(typeof globalThis !== 'undefined' ? globalThis : this);

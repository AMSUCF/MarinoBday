(function (root) { var TM = root.TM = root.TM || {};
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  var C = TM.C;

  var params = new URLSearchParams(window.location.search);
  var game = TM.game.create(TM.scenes);
  var input = TM.input.create();
  var NO_INPUT = { left: false, right: false, jumpPressed: false, skip: false, restart: false, mute: false, fullscreen: false };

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
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
  }

  window.addEventListener('keydown', function (ev) {
    if (TM.input.handles(ev.code)) ev.preventDefault();
    TM.input.keydown(input, ev.code);
  });
  window.addEventListener('keyup', function (ev) {
    if (TM.input.handles(ev.code)) ev.preventDefault();
    TM.input.keyup(input, ev.code);
  });
  window.addEventListener('blur', function () { TM.input.blur(input); });
  window.addEventListener('resize', resize);
  document.addEventListener('fullscreenchange', resize);
  resize();

  var gameTime = 0;
  function tick(inp) {
    if (inp.fullscreen) toggleFullscreen();
    TM.game.step(game, inp, C.DT);
    gameTime += C.DT;
  }
  function paint() { TM.view.draw(ctx, game, { time: gameTime }); }

  // Debug: ?still=SECONDS advances with no input, draws one frame and stops.
  var still = parseFloat(params.get('still'));
  if (!isNaN(still)) {
    var n = Math.round(still / C.DT);
    for (var i = 0; i < n; i++) tick(NO_INPUT);
    paint();
    return;
  }

  var acc = 0, last = null;
  function frame(now) {
    if (last === null) last = now;
    var r = TM.loop.advance(acc, (now - last) / 1000);
    last = now;
    acc = r.acc;
    for (var i = 0; i < r.steps; i++) tick(TM.input.sample(input));
    paint();
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
})(typeof globalThis !== 'undefined' ? globalThis : this);

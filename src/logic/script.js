(function (root) { var TM = root.TM = root.TM || {};
  var TITLE_WAIT = 2;   // seconds the demo lingers on the title before choosing Start

  // Script tokens: letters then a frame count. R right, L left, J jump pressed
  // on the token's first frame, _ nothing. "RJ1" is one frame of right with jump.
  function parse(str) {
    var out = [], toks = String(str).trim().split(/\s+/);
    for (var t = 0; t < toks.length; t++) {
      if (!toks[t]) continue;
      var m = /^([RLJ_]+)(\d+)$/.exec(toks[t]);
      if (!m) throw new Error('bad script token: ' + toks[t]);
      var n = parseInt(m[2], 10);
      for (var i = 0; i < n; i++) {
        out.push({
          left: m[1].indexOf('L') >= 0, right: m[1].indexOf('R') >= 0,
          jumpPressed: i === 0 && m[1].indexOf('J') >= 0, up: false, down: false, confirm: false,
          skip: false, restart: false, mute: false, fullscreen: false
        });
      }
    }
    return out;
  }

  var IDLE = { left: false, right: false, jumpPressed: false, up: false, down: false, confirm: false,
    skip: false, restart: false, mute: false, fullscreen: false };
  // Start is selected when the title appears, so a confirm starts scene 1.
  var CONFIRM = { left: false, right: false, jumpPressed: false, up: false, down: false, confirm: true,
    skip: false, restart: false, mute: false, fullscreen: false };

  // Demo player: one call to next() per game step gives that step's input.
  // Title: wait, then confirm. Scene: the recorded solution. Outro, finale: idle.
  function demo() { return { frames: [], i: 0, was: null, wait: 0 }; }
  function next(d, game) {
    var phase = game.phase;
    var input = IDLE;
    if (phase === 'title') {
      d.wait += TM.C.DT;
      if (d.wait >= TITLE_WAIT) input = CONFIRM;
    } else if (phase === 'scene') {
      if (d.was !== 'scene') { d.frames = parse(game.scenes[game.index].solution); d.i = 0; }
      if (d.i < d.frames.length) input = d.frames[d.i++];
    }
    d.was = phase;
    return input;
  }

  TM.script = { parse: parse, demo: demo, next: next, TITLE_WAIT: TITLE_WAIT };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

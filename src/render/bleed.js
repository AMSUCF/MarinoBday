(function (root) { var TM = root.TM = root.TM || {};

  // Crossings: from scene 5 on, small things from each memory turn up in the
  // other, and nothing on screen ever remarks on them.
  //
  // TM.bleed.active(sceneIndex, phase, override) says which are on. It is
  // pure and gives the same seven booleans every time, as one object cached
  // per (sceneIndex, phase), so the view can ask every frame. override 'all'
  // (the ?bleed=all review view) turns every crossing on anywhere. The view
  // passes the answer to both strips' sets as env.bleed (they read it only in
  // their after hooks, never in recorded layers) and uses it itself for the
  // figures, the drifting ball and the borrowed line.
  //
  //   pinkBallInB    from scene 5   a pink ball off A's street canopy drifts across B
  //   pigSignInA     from scene 5   the Journal's upside-down pig on a sign in A (a5, a6, a7)
  //   hatOnRoomba    from scene 6   the Roomba in B's line wears the straw fedora
  //   swappedBubble  from scene 6   an agent's line over a bystander in A, once, about 8 s in
  //   namesOnBoard   from scene 6   Hartmut, Alex and John on a board in B (b6, b7)
  //   themeSwap      from scene 7   "Adapt | abilities" in A, "MIND THE GAP" in B
  //   hatsOnAgents   finale only    every agent in B's line-up wears the fedora

  var KEYS = ['hatOnRoomba', 'pinkBallInB', 'pigSignInA', 'swappedBubble', 'themeSwap', 'namesOnBoard', 'hatsOnAgents'];
  // The scene index (0-based) from which each one is on; the finale has all.
  var FROM = { pinkBallInB: 4, pigSignInA: 4, hatOnRoomba: 5, swappedBubble: 5, namesOnBoard: 5, themeSwap: 6, hatsOnAgents: Infinity };

  var cache = Object.create(null);
  function build(index, all) {
    var out = {};
    for (var i = 0; i < KEYS.length; i++) out[KEYS[i]] = all || index >= FROM[KEYS[i]];
    return out;
  }

  function active(sceneIndex, phase, override) {
    var key, index = -1, all = override === 'all';
    if (all) key = 'all';
    else if (phase === 'finale') key = 'finale';
    else {
      if (phase === 'scene' || phase === 'outro') index = Math.floor(+sceneIndex);
      if (!(index >= 0)) index = -1;
      key = String(index);
    }
    if (!cache[key]) cache[key] = Object.freeze(build(index, all || key === 'finale'));
    return cache[key];
  }

  // ---- drawing helpers the view and the host sets share ---------------------

  var D = TM.draw;
  var PIG = '#f4a6b8', PIG_D = '#c0607e', PIG_INK = '#2a1e24';

  // The Journal's seal, small: an upside-down pig, legs in the air and head
  // hanging low on the left, in a ring of colour `rim` on a disc of `face`,
  // centred on (cx, cy); 17 px across.
  function pig(ctx, cx, cy, rim, face) {
    var R = D.rect;
    D.disc(ctx, cx, cy, 8, rim);
    D.disc(ctx, cx, cy, 7, face);
    // the body, belly up
    R(ctx, cx - 3, cy - 2, 8, 4, PIG);
    R(ctx, cx - 2, cy - 3, 6, 6, PIG);
    // four legs in the air and a curl of tail
    R(ctx, cx - 2, cy - 5, 1, 2, PIG_D); R(ctx, cx, cy - 5, 1, 2, PIG_D);
    R(ctx, cx + 2, cy - 5, 1, 2, PIG_D); R(ctx, cx + 4, cy - 4, 1, 2, PIG_D);
    R(ctx, cx + 5, cy - 1, 1, 1, PIG_D); R(ctx, cx + 6, cy - 2, 1, 1, PIG_D);
    // the head, low on the left: snout, eye, an ear hanging down
    R(ctx, cx - 6, cy, 4, 4, PIG);
    R(ctx, cx - 7, cy + 1, 1, 2, PIG_D);
    R(ctx, cx - 5, cy + 1, 1, 1, PIG_INK);
    R(ctx, cx - 4, cy + 4, 2, 1, PIG_D);
  }

  // One pink ball off A's canopy, drifting slowly left to right high in B on
  // a barely visible string. t is the game's clock, so it keeps drifting
  // through the cuts; ox is its layer's parallax offset. It stays below the
  // strip's label and corner (y 15 and up, string included) and above the
  // upper tier's cursors.
  var BALL = { y: 30, speed: 5, start: 150, loop: 760, pink: '#ff4f9a', hi: '#ffd0e4', string: '#f4e0e8' };
  function ball(ctx, t, ox) {
    var x = Math.round(ox + ((BALL.start + t * BALL.speed) % BALL.loop) - 60);
    var y = BALL.y + D.sway(t, 0.45, 3, 0), lean = D.sway(t, 0.8, 1, 1);
    var old = typeof ctx.globalAlpha === 'number' ? ctx.globalAlpha : 1;
    ctx.globalAlpha = old * 0.3;
    D.rect(ctx, x, y - 7, 1, 3, BALL.string);
    D.rect(ctx, x + lean, y - 12, 1, 5, BALL.string);
    ctx.globalAlpha = old;
    D.disc(ctx, x, y, 3, BALL.pink);
    D.rect(ctx, x - 1, y - 1, 1, 1, BALL.hi);
  }

  // The borrowed line in A: when it shows (seconds into the scene) and which
  // of TM.text.crossings.lines it is for a scene.
  var LINE = { at: 8, hold: 2 };
  function lineFor(sceneIndex) {
    var lines = TM.text.crossings.lines;
    return lines[((sceneIndex % lines.length) + lines.length) % lines.length];
  }

  // The three names as one board line, joined once.
  var namesLine = null;
  function names() { return namesLine || (namesLine = TM.text.crossings.names.join(' · ')); }

  TM.bleed = { active: active, KEYS: KEYS, pig: pig, ball: ball, BALL: BALL, LINE: LINE, lineFor: lineFor, names: names };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

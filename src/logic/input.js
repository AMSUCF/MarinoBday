(function (root) { var TM = root.TM = root.TM || {};
  var LEFT = ['ArrowLeft', 'KeyA'];
  var RIGHT = ['ArrowRight', 'KeyD'];
  var JUMP = ['Space', 'ArrowUp', 'KeyW'];
  var ONESHOT = { KeyN: 'skip', KeyR: 'restart', KeyM: 'mute', KeyF: 'fullscreen' };

  function create() {
    return { held: {}, jump: false, skip: false, restart: false, mute: false, fullscreen: false };
  }

  // N and R sit beside the play keys, so they count only with Shift held.
  var NEEDS_SHIFT = { KeyN: true, KeyR: true };

  // shift: whether Shift was held when the key went down.
  function keydown(state, code, shift) {
    if (state.held[code]) return;
    state.held[code] = true;
    if (JUMP.indexOf(code) >= 0) state.jump = true;
    else if (ONESHOT[code] && (!NEEDS_SHIFT[code] || shift)) state[ONESHOT[code]] = true;
  }

  function keyup(state, code) { state.held[code] = false; }

  function blur(state) {
    state.held = {};
    state.jump = state.skip = state.restart = state.mute = state.fullscreen = false;
  }

  function anyHeld(state, codes) {
    return codes.some(function (c) { return state.held[c]; });
  }

  function sample(state) {
    var out = {
      left: anyHeld(state, LEFT), right: anyHeld(state, RIGHT),
      jumpPressed: state.jump, skip: state.skip, restart: state.restart,
      mute: state.mute, fullscreen: state.fullscreen
    };
    state.jump = state.skip = state.restart = state.mute = state.fullscreen = false;
    return out;
  }

  function handles(code) {
    return LEFT.indexOf(code) >= 0 || RIGHT.indexOf(code) >= 0 ||
      JUMP.indexOf(code) >= 0 || !!ONESHOT[code];
  }

  // True when a key event belongs to the browser (Ctrl+R, Cmd+L, Alt+Left) and
  // must be neither blocked nor fed to the game.
  function isModified(ev) { return !!(ev && (ev.ctrlKey || ev.metaKey || ev.altKey)); }

  TM.input = { create: create, keydown: keydown, keyup: keyup, blur: blur, sample: sample, handles: handles, isModified: isModified };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

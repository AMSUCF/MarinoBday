(function (root) { var TM = root.TM = root.TM || {};
  var LEFT = ['ArrowLeft', 'KeyA'];
  var RIGHT = ['ArrowRight', 'KeyD'];
  var JUMP = ['Space', 'ArrowUp', 'KeyW'];
  // The title menu's keys. Up and Space also jump in play; each press sets
  // every flag it belongs to, and the phase decides which one counts.
  var UP = ['ArrowUp', 'KeyW'];
  var DOWN = ['ArrowDown', 'KeyS'];
  var CONFIRM = ['Space', 'Enter', 'NumpadEnter'];
  var ONESHOT = { KeyN: 'skip', KeyR: 'restart', KeyM: 'mute', KeyF: 'fullscreen' };
  var FLAGS = ['jump', 'up', 'down', 'confirm', 'skip', 'restart', 'mute', 'fullscreen'];

  function clear(state) { for (var i = 0; i < FLAGS.length; i++) state[FLAGS[i]] = false; }

  function create() {
    var s = { held: {} };
    clear(s);
    return s;
  }

  // N and R sit beside the play keys, so they count only with Shift held.
  var NEEDS_SHIFT = { KeyN: true, KeyR: true };

  // shift: whether Shift was held when the key went down.
  function keydown(state, code, shift) {
    if (state.held[code]) return;
    state.held[code] = true;
    if (JUMP.indexOf(code) >= 0) state.jump = true;
    if (UP.indexOf(code) >= 0) state.up = true;
    if (DOWN.indexOf(code) >= 0) state.down = true;
    if (CONFIRM.indexOf(code) >= 0) state.confirm = true;
    if (ONESHOT[code] && (!NEEDS_SHIFT[code] || shift)) state[ONESHOT[code]] = true;
  }

  function keyup(state, code) { state.held[code] = false; }

  function blur(state) {
    state.held = {};
    clear(state);
  }

  function anyHeld(state, codes) {
    return codes.some(function (c) { return state.held[c]; });
  }

  function sample(state) {
    var out = {
      left: anyHeld(state, LEFT), right: anyHeld(state, RIGHT),
      jumpPressed: state.jump, up: state.up, down: state.down, confirm: state.confirm,
      skip: state.skip, restart: state.restart, mute: state.mute, fullscreen: state.fullscreen
    };
    clear(state);
    return out;
  }

  function handles(code) {
    return LEFT.indexOf(code) >= 0 || RIGHT.indexOf(code) >= 0 || JUMP.indexOf(code) >= 0 ||
      DOWN.indexOf(code) >= 0 || CONFIRM.indexOf(code) >= 0 || !!ONESHOT[code];
  }

  function isConfirm(code) { return CONFIRM.indexOf(code) >= 0; }

  // True when a key event belongs to the browser (Ctrl+R, Cmd+L, Alt+Left) and
  // must be neither blocked nor fed to the game.
  function isModified(ev) { return !!(ev && (ev.ctrlKey || ev.metaKey || ev.altKey)); }

  TM.input = {
    create: create, keydown: keydown, keyup: keyup, blur: blur, sample: sample, handles: handles,
    isConfirm: isConfirm, isModified: isModified
  };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

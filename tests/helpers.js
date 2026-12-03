const path = require('path');

// Every file under src/ except main.js, in the order listed in index.html.
// Later tasks append to this list.
const SRC_FILES = [
  'src/const.js',
  'src/logic/scale.js',
  'src/logic/level.js',
  'src/logic/physics.js',
  'src/logic/strip.js',
  'src/logic/game.js',
  'src/render/font.js',
  'src/data/text.js',
  'src/logic/input.js',
  'src/logic/loop.js',
  'src/data/cast.js',
  'src/data/scenes/s1.js',
  'src/data/scenes/s2.js',
  'src/data/scenes/s3.js',
  'src/data/scenes/s7.js',
  'src/render/draw.js',
  'src/render/figures.js',
  'src/render/agents.js',
  'src/render/crowd.js',
  'src/render/looks.js',
  'src/render/setkit.js',
  'src/render/sets/a1.js',
  'src/render/sets/a2.js',
  'src/render/sets/a3.js',
  'src/render/sets/a7.js',
  'src/render/sets/b1.js',
  'src/render/sets/b2.js',
  'src/render/sets/b3.js',
  'src/render/sets/b7.js',
  'src/render/view.js',
];

function loadAll() {
  let TM;
  for (const f of SRC_FILES) TM = require(path.join(__dirname, '..', f));
  return TM;
}

function fakeCtx() {
  const fn = function () {};
  return new Proxy({}, {
    get(target, prop) {
      if (prop === 'measureText') return () => ({ width: 0 });
      if (prop in target) return target[prop];
      return fn;
    },
    set(target, prop, value) { target[prop] = value; return true; },
  });
}

// Script tokens: letters then a frame count. R right, L left, J jump pressed on
// the token's first frame, _ nothing. "RJ1" is one frame of right with jump.
function parseScript(str) {
  const out = [];
  for (const tok of str.trim().split(/\s+/).filter(Boolean)) {
    const m = /^([RLJ_]+)(\d+)$/.exec(tok);
    if (!m) throw new Error('bad script token: ' + tok);
    const n = parseInt(m[2], 10);
    for (let i = 0; i < n; i++) {
      out.push({
        left: m[1].includes('L'), right: m[1].includes('R'),
        jumpPressed: i === 0 && m[1].includes('J'), skip: false, restart: false,
      });
    }
  }
  return out;
}

function runScript(game, str) {
  const TM = loadAll();
  const events = [];
  for (const input of parseScript(str)) events.push(...TM.game.step(game, input, TM.C.DT));
  return events;
}

// Every string shown on screen: walks TM.text, TM.cast and TM.scenes (the last
// two arrive in later tasks), skipping keys that hold layout or ids.
const SKIP_KEYS = new Set(['rows', 'solution', 'set', 'look', 'id']);
function allStrings(TM) {
  const out = [];
  const walk = v => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') {
      for (const k of Object.keys(v)) if (!SKIP_KEYS.has(k)) walk(v[k]);
    }
  };
  for (const root of [TM.text, TM.cast, TM.scenes]) if (root !== undefined) walk(root);
  return out;
}

module.exports = { SRC_FILES, loadAll, fakeCtx, parseScript, runScript, allStrings };

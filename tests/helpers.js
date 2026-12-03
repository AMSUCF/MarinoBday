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
  'src/data/scenes/s4.js',
  'src/data/scenes/s5.js',
  'src/data/scenes/s6.js',
  'src/data/scenes/s7.js',
  'src/render/draw.js',
  'src/render/figures.js',
  'src/render/agents.js',
  'src/render/crowd.js',
  'src/render/looks.js',
  'src/render/bleed.js',
  'src/render/setkit.js',
  'src/render/sets/a1.js',
  'src/render/sets/a2.js',
  'src/render/sets/a3.js',
  'src/render/sets/a4.js',
  'src/render/sets/a5.js',
  'src/render/sets/a6.js',
  'src/render/sets/a7.js',
  'src/render/sets/b1.js',
  'src/render/sets/b2.js',
  'src/render/sets/b3.js',
  'src/render/sets/b4.js',
  'src/render/sets/b5.js',
  'src/render/sets/b6.js',
  'src/render/sets/b7.js',
  'src/render/ui.js',
  'src/render/view.js',
  'src/audio/synth.js',
  'src/audio/sfx.js',
  'src/audio/music.js',
];

function loadAll() {
  let TM;
  for (const f of SRC_FILES) TM = require(path.join(__dirname, '..', f));
  return TM;
}

// Records every node a synth creates, so audio tests can check what was
// scheduled. Params log each scheduling call in `calls` as { fn, v, t }.
function stubAudio() {
  const nodes = [];
  const param = (v) => {
    const p = { value: v, calls: [] };
    for (const fn of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime']) {
      p[fn] = (val, t) => { p.calls.push({ fn, v: val, t }); return p; };
    }
    return p;
  };
  const node = (kind, extra) => {
    const n = Object.assign({ kind, connections: [] }, extra);
    n.connect = (dest) => { n.connections.push(dest); return dest; };
    n.disconnect = () => {};
    nodes.push(n);
    return n;
  };
  const source = (kind, extra) => {
    const n = node(kind, extra);
    n.started = []; n.stopped = [];
    n.start = (t) => { n.started.push(t === undefined ? 0 : t); };
    n.stop = (t) => { n.stopped.push(t === undefined ? 0 : t); };
    return n;
  };
  const ctx = {
    currentTime: 1, sampleRate: 8000, state: 'running', destination: { kind: 'destination' },
    resume() { ctx.state = 'running'; return Promise.resolve(); },
    createGain() { return node('gain', { gain: param(1) }); },
    createDynamicsCompressor() { return node('compressor', { threshold: param(-24), knee: param(30), ratio: param(12), attack: param(0.003), release: param(0.25) }); },
    createStereoPanner() { return node('panner', { pan: param(0) }); },
    createBiquadFilter() { return node('filter', { type: 'lowpass', frequency: param(350), Q: param(1) }); },
    createOscillator() { return source('oscillator', { type: 'sine', frequency: param(440), detune: param(0) }); },
    createBufferSource() { return source('bufferSource', { buffer: null, loop: false }); },
    createBuffer(ch, len, rate) { const d = new Float32Array(len); return { numberOfChannels: ch, length: len, sampleRate: rate, getChannelData: () => d }; },
  };
  const Cls = function () { return ctx; };
  return { Cls, ctx, nodes, sources: () => nodes.filter(n => n.start) };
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

module.exports = { SRC_FILES, stubAudio, loadAll, fakeCtx, parseScript, runScript, allStrings };

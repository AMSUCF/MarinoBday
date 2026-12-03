const test = require('node:test');
const assert = require('node:assert');
const { loadAll, stubAudio } = require('./helpers');

// Every public function, called with awkward arguments, must be a no-op.
function pokeEverything(A) {
  A.resume();
  A.setMuted(true);
  A.setMuted(false);
  assert.strictEqual(typeof A.muted(), 'boolean');
  assert.strictEqual(typeof A.now(), 'number');
  A.tone({ type: 'sine', freq: 440, dur: 0.1, gain: 0.1 });
  A.noise({ dur: 0.1, gain: 0.1 });
  for (const name of A.SFX) A.sfx(name, { side: 'a' });
  A.sfx('nonsense');
  A.onEvents([{ type: 'jump', side: 'a' }, { type: 'pickup', side: 'b' }, { type: 'finale' }]);
  A.onEvents(undefined);
}

test('init without an AudioContext returns false and nothing throws afterwards', () => {
  const A = loadAll().audio;
  assert.strictEqual(A.init(undefined), false);
  pokeEverything(A);
});

test('every function is a safe no-op before init', () => {
  const A = loadAll().audio;
  pokeEverything(A);
});

test('init with a class whose constructor throws returns false', () => {
  const A = loadAll().audio;
  assert.strictEqual(A.init(function () { throw new Error('no audio here'); }), false);
  pokeEverything(A);
});

test('with a stub AudioContext, sfx creates and starts at least one source node', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  assert.strictEqual(A.init(stub.Cls), true);
  A.sfx('jump', { side: 'a' });
  const sources = stub.sources();
  assert.ok(sources.length >= 1);
  assert.ok(sources.every(n => n.started.length === 1), 'every source is started');
});

test('muted sfx starts no nodes, and unmuting brings sound back', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  A.init(stub.Cls);
  A.setMuted(true);
  assert.strictEqual(A.muted(), true);
  A.sfx('jump', { side: 'b' });
  A.tone({ type: 'sine', freq: 300, dur: 0.1, gain: 0.1 });
  A.noise({ dur: 0.1, gain: 0.1 });
  assert.strictEqual(stub.sources().length, 0);
  A.setMuted(false);
  A.sfx('jump', { side: 'b' });
  assert.ok(stub.sources().length >= 1);
});

test('every SFX name plays against the stub, with sane envelopes', () => {
  const T = loadAll();
  const A = T.audio;
  const stub = stubAudio();
  A.init(stub.Cls);
  assert.deepStrictEqual(A.SFX.slice().sort(), ['applause', 'assist', 'blip', 'bounce', 'clink', 'cursor', 'gap',
    'hat', 'hatOn', 'jump', 'land', 'murmur', 'recruit', 'reload', 'shutter', 'step'].sort());
  for (const name of A.SFX) {
    for (const side of ['a', 'b']) {
      const before = stub.sources().length;
      assert.doesNotThrow(() => A.sfx(name, { side, pitch: 1.3 }), name);
      const made = stub.sources().slice(before);
      assert.ok(made.length >= 1 && made.length <= 5, name + ' uses 1 to 5 voices, got ' + made.length);
      for (const n of made) {
        assert.strictEqual(n.stopped.length, 1, name + ': every source is stopped');
        assert.ok(n.stopped[0] > n.started[0], name + ': stop is after start');
      }
    }
  }
  for (const g of stub.nodes.filter(n => n.kind === 'gain').slice(1)) {
    for (const c of g.gain.calls) assert.ok(c.v >= 0 && c.v <= 1, 'gain value in range: ' + c.v);
  }
  for (const o of stub.nodes.filter(n => n.kind === 'oscillator')) {
    for (const c of o.frequency.calls) assert.ok(c.v > 0, 'frequency positive: ' + c.v);
  }
  for (const n of stub.nodes) {
    for (const key of ['gain', 'frequency']) {
      if (!n[key]) continue;
      for (const c of n[key].calls) {
        if (c.fn === 'exponentialRampToValueAtTime') assert.ok(c.v > 0, 'exponential ramp target positive');
      }
    }
  }
});

test('master gain is moderate and a compressor sits after it', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  A.init(stub.Cls);
  const master = stub.nodes.find(n => n.kind === 'gain');
  const comp = stub.nodes.find(n => n.kind === 'compressor');
  assert.ok(master && comp);
  assert.ok(master.gain.value > 0 && master.gain.value <= 0.6);
  assert.ok(master.connections.includes(comp));
  assert.ok(comp.connections.includes(stub.ctx.destination));
});

test('side a pans left and side b pans right', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  A.init(stub.Cls);
  A.sfx('jump', { side: 'a' });
  A.sfx('jump', { side: 'b' });
  const pans = stub.nodes.filter(n => n.kind === 'panner').map(n => n.pan.value);
  assert.ok(pans.includes(-0.35) && pans.includes(0.35));
});

test('onEvents plays hat on side a and cursor on side b for pickup events', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  A.init(stub.Cls);
  const played = [];
  const orig = A.sfx;
  A.sfx = function (name, o) { played.push([name, o && o.side]); return orig(name, o); };
  A.onEvents([{ type: 'pickup', side: 'a' }, { type: 'pickup', side: 'b' }]);
  A.sfx = orig;
  assert.deepStrictEqual(played, [['hat', 'a'], ['cursor', 'b']]);
});

test('onEvents maps every game event, and ignores unknown ones', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  A.init(stub.Cls);
  const played = [];
  const orig = A.sfx;
  A.sfx = function (name, o) { played.push(name + (o && o.side ? ':' + o.side : '')); };
  A.onEvents([
    { type: 'jump', side: 'a' }, { type: 'land', side: 'b' }, { type: 'bounce', side: 'a' },
    { type: 'deliver', side: 'a', id: 'x' }, { type: 'deliver', side: 'b', id: 'y' },
    { type: 'gap', side: 'b' }, { type: 'sceneEnd', index: 0 }, { type: 'assist' },
    { type: 'finale' }, { type: 'done', side: 'a' }, { type: 'sceneStart', index: 1 }
  ]);
  A.sfx = orig;
  assert.deepStrictEqual(played, ['jump:a', 'land:b', 'bounce:a', 'hatOn:a', 'recruit:b', 'gap:b',
    'shutter', 'reload', 'assist', 'applause']);
});

test('the title menu blips on a move and plays the soft hat sound on a toggle', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  A.init(stub.Cls);
  const played = [];
  const orig = A.sfx;
  A.sfx = function (name) { played.push(name); };
  A.onEvents([{ type: 'menuMove', index: 1 }, { type: 'menuToggle', item: 'sound' }, { type: 'menuToggle', item: 'fullscreen' }]);
  A.sfx = orig;
  assert.deepStrictEqual(played, ['blip', 'hat', 'hat']);
});

test('a suspended context schedules nothing, and running again brings sound back', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  A.init(stub.Cls);
  for (const state of ['suspended', 'interrupted', 'closed']) {
    stub.ctx.state = state;
    A.sfx('jump', { side: 'a' });
    A.tone({ type: 'sine', freq: 300, dur: 0.1, gain: 0.1 });
    A.noise({ dur: 0.1, gain: 0.1 });
    assert.strictEqual(stub.sources().length, 0, state);
  }
  stub.ctx.state = 'running';
  A.sfx('jump', { side: 'a' });
  assert.ok(stub.sources().length >= 1);
});

test('a context with no state property counts as running', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  A.init(stub.Cls);
  delete stub.ctx.state;
  A.sfx('jump', { side: 'a' });
  assert.ok(stub.sources().length >= 1);
});

test('without createStereoPanner effects still play, unpanned', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  delete stub.ctx.createStereoPanner;
  assert.strictEqual(A.init(stub.Cls), true);
  assert.doesNotThrow(() => A.sfx('jump', { side: 'a' }));
  assert.ok(stub.sources().length >= 1);
});

test('without createDynamicsCompressor init still succeeds and master goes to the destination', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  delete stub.ctx.createDynamicsCompressor;
  assert.strictEqual(A.init(stub.Cls), true);
  const master = stub.nodes.find(n => n.kind === 'gain');
  assert.ok(master.connections.includes(stub.ctx.destination));
  A.sfx('land', { side: 'b' });
  assert.ok(stub.sources().length >= 1);
});

test('init failing partway closes the context it made and stays silent', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  let closed = 0;
  stub.ctx.close = () => { closed++; return Promise.resolve(); };
  stub.ctx.createBuffer = () => { throw new Error('no buffers'); };
  assert.strictEqual(A.init(stub.Cls), false);
  assert.strictEqual(closed, 1);
  A.sfx('jump', { side: 'a' });
  assert.strictEqual(stub.sources().length, 0);
});

test('a voice works when the oscillator has no detune param', () => {
  const A = loadAll().audio;
  const stub = stubAudio();
  const orig = stub.ctx.createOscillator;
  stub.ctx.createOscillator = () => { const o = orig(); delete o.detune; return o; };
  A.init(stub.Cls);
  A.tone({ type: 'sine', freq: 300, dur: 0.1, gain: 0.1, detune: 10 });
  assert.strictEqual(stub.sources().length, 1);
  assert.strictEqual(stub.sources()[0].started.length, 1);
});

test('shouldStep follows actual movement on the ground, not input', () => {
  const A = loadAll().audio;
  assert.strictEqual(A.shouldStep(10, 11.5, true, false), true);
  assert.strictEqual(A.shouldStep(10, 10, true, false), false, 'pushing against a wall');
  assert.strictEqual(A.shouldStep(10, 10.1, true, false), false);
  assert.strictEqual(A.shouldStep(10, 11.5, false, false), false, 'in the air');
  assert.strictEqual(A.shouldStep(10, 11.5, true, true), false, 'frozen after a fall');
  assert.strictEqual(A.shouldStep(null, 11.5, true, false), false, 'no previous position');
  assert.strictEqual(A.shouldStep(10, 200, true, false), false, 'a respawn is not a step');
});

test('sfx with a vol plays quieter than the same effect without, and the level resets', () => {
  const peak = (opt) => {
    const stub = stubAudio();
    const A = loadAll().audio;
    A.init(stub.Cls);
    A.sfx('clink', opt);
    return Math.max(...stub.nodes.filter(n => n.kind === 'gain').slice(1).flatMap(g => g.gain.calls.map(c => c.v)));
  };
  const loud = peak({ side: 'a' }), quiet = peak({ side: 'a', vol: 0.25 });
  assert.ok(quiet > 0 && quiet < loud * 0.5, quiet + ' vs ' + loud);
  assert.ok(Math.abs(peak({ side: 'a', vol: 0 }) - loud) < 1e-9, 'vol 0 or missing means normal');
});

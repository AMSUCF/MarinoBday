const test = require('node:test');
const assert = require('node:assert');
const { loadAll, stubAudio } = require('./helpers');

const KEYS = ['title', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 'finale'];
const VOICE_NAMES = ['pluck', 'pad', 'reed', 'bass', 'bell', 'modem'];

// Tests in this file share one TM, so the audio clock only ever moves forward.
let clock = 1;
function freshStub(A) {
  const stub = stubAudio();
  stub.ctx.currentTime = clock;
  A.init(stub.Cls);
  return stub;
}
const LOOKAHEAD = 0.25;
// Every start a tick makes lies in [now, now + look-ahead].
function assertWindow(made, now) {
  for (const s of made) {
    assert.ok(s.started[0] >= now - 1e-9, 'nothing starts in the past: ' + (s.started[0] - now));
    assert.ok(s.started[0] <= now + LOOKAHEAD + 0.001, 'nothing starts beyond the look-ahead: ' + (s.started[0] - now));
  }
}
function run(A, stub, seconds) {
  for (let i = 0; i < Math.round(seconds * 60); i++) {
    clock += 1 / 60;
    stub.ctx.currentTime = clock;
    const before = stub.sources().length;
    A.tick();
    assertWindow(stub.sources().slice(before), clock);
  }
}

test('music() before init does nothing; with the stub it schedules notes on tick', () => {
  const A = loadAll().audio;
  assert.doesNotThrow(() => { A.music('title'); A.tick(); A.tick(); });
  assert.strictEqual(A.now(), 0);
  const stub = freshStub(A);
  run(A, stub, 1);
  const sources = stub.sources();
  assert.ok(sources.length > 0, 'notes were scheduled');
  for (const s of sources) {
    assert.strictEqual(s.started.length, 1);
    assert.ok(s.stopped[0] > s.started[0]);
  }
  const pans = stub.nodes.filter(n => n.kind === 'panner').map(n => n.pan.value);
  assert.ok(pans.includes(-0.3) && pans.includes(0.3), 'A pans left and B right');
});

test('every scene id has a tune, plus title and finale', () => {
  const T = loadAll();
  for (const key of KEYS) assert.ok(T.audio.TUNES[key], key);
  for (const scene of T.scenes) assert.ok(T.audio.TUNES['s' + scene.id], 'scene ' + scene.id);
});

test('every tune has at least one track per side and all notes fall inside its bars', () => {
  const { TUNES } = loadAll().audio;
  for (const key of KEYS) {
    const t = TUNES[key];
    assert.ok(t.bpm > 0 && t.bars >= 4 && t.beats >= 3, key);
    assert.ok(t.loop >= 0 && t.loop < t.bars, key + ': the loop bar is inside the tune');
    assert.ok(t.a.length >= 1 && t.b.length >= 1, key + ' has both sides');
    for (const tr of t.a.concat(t.b)) {
      assert.ok(VOICE_NAMES.includes(tr.voice), key + ': voice ' + tr.voice);
      assert.ok(tr.notes.length > 0, key + ': empty track');
      for (const [beat, , beats] of tr.notes) {
        assert.ok(beat >= 0 && beats > 0 && beat + beats <= t.bars * t.beats + 1e-9, key + ': note at beat ' + beat);
      }
    }
  }
});

test('all midi notes are between 36 and 96', () => {
  const { TUNES } = loadAll().audio;
  for (const key of KEYS) {
    for (const tr of TUNES[key].a.concat(TUNES[key].b)) {
      for (const n of tr.notes) assert.ok(Number.isInteger(n[1]) && n[1] >= 36 && n[1] <= 96, key + ': midi ' + n[1]);
    }
  }
});

test('the finale opens with the Happy Birthday intervals', () => {
  const { TUNES } = loadAll().audio;
  const melody = TUNES.finale.a[0].notes.slice().sort((x, y) => x[0] - y[0]);
  const first = melody[0][1];
  assert.deepStrictEqual(melody.slice(0, 6).map(n => n[1] - first), [0, 0, 2, 0, 5, 4]);
});

test('notesBetween loops each tune, and the finale loops from its loop bar', () => {
  const A = loadAll().audio;
  const ms = v => Math.round(v * 1000) + 0;   // + 0 turns -0 into 0
  const shape = ns => ns.map(n => [n.side, n.voice, n.midi, ms(n.t), ms(n.dur)]);
  for (const key of KEYS) {
    const t = A.TUNES[key];
    const spb = 60 / t.bpm, len = t.bars * t.beats * spb, from = t.loop * t.beats * spb;
    const firstPass = A.notesBetween(key, from, from + 2).map(n => Object.assign({}, n, { t: n.t - from }));
    const secondPass = A.notesBetween(key, len, len + 2).map(n => Object.assign({}, n, { t: n.t - len }));
    const thirdPass = A.notesBetween(key, 2 * len - from, 2 * len - from + 2).map(n => Object.assign({}, n, { t: n.t - (2 * len - from) }));
    assert.ok(firstPass.length > 0, key);
    assert.deepStrictEqual(shape(secondPass), shape(firstPass), key + ' second pass');
    assert.deepStrictEqual(shape(thirdPass), shape(firstPass), key + ' third pass');
  }
  assert.ok(A.TUNES.finale.loop > 0, 'the finale plays its opening once');
  const whole = A.notesBetween('s1', 0, 1000);
  for (let i = 1; i < whole.length; i++) assert.ok(whole[i].t >= whole[i - 1].t, 'sorted by time');
  assert.deepStrictEqual(A.notesBetween('nonsense', 0, 10), []);
});

test('switching tunes leaves musicKey at the new key', () => {
  const A = loadAll().audio;
  const stub = freshStub(A);
  A.music('s1');
  assert.strictEqual(A.musicKey(), 's1');
  run(A, stub, 2);
  A.music('s5');
  assert.strictEqual(A.musicKey(), 's5');
  A.music('nonsense');
  assert.strictEqual(A.musicKey(), 's5');
  A.music('s6');
  A.music('finale');
  assert.strictEqual(A.musicKey(), 'finale');
  const before = stub.sources().length;
  run(A, stub, 3);
  assert.ok(stub.sources().length > before, 'the new tune plays');
});

test('a long gap between ticks schedules only the look-ahead window, never late notes', () => {
  const A = loadAll().audio;
  const stub = freshStub(A);
  A.music('s2');
  run(A, stub, 1);
  clock += 30;                      // the tab was hidden for half a minute
  stub.ctx.currentTime = clock;
  const before = stub.sources().length;
  A.tick();
  const made = stub.sources().slice(before);
  assert.ok(made.length > 0 && made.length < 40, 'a small window of notes, got ' + made.length);
  assertWindow(made, clock);
});

// Records every note the scheduler plays as { key, at }: play() asks
// notesBetween for one tune's window and then voices exactly those notes.
function recordNotes(A) {
  const log = [], origNB = A.notesBetween, origV = Object.assign({}, A.VOICES);
  let key = null;
  A.notesBetween = function (k, t0, t1) { key = k; return origNB(k, t0, t1); };
  for (const v of Object.keys(origV)) {
    A.VOICES[v] = function (midi, t0, dur, pan, level) { log.push({ key, at: A.now() + t0 }); return origV[v](midi, t0, dur, pan, level); };
  }
  return { log, restore() { A.notesBetween = origNB; Object.assign(A.VOICES, origV); } };
}

test('a tune change never overlaps notes the old tune already queued, and lands within a second', () => {
  const A = loadAll().audio;
  const stub = freshStub(A);
  const rec = recordNotes(A);
  try {
    A.music('s1');
    run(A, stub, 1.5);                 // whatever played before has finished by now
    rec.log.length = 0;
    run(A, stub, 0.8);
    const calledAt = clock;
    A.music('s2');
    run(A, stub, 3);
    const oldStarts = rec.log.filter(n => n.key === 's1').map(n => n.at);
    const newStarts = rec.log.filter(n => n.key === 's2').map(n => n.at);
    assert.ok(oldStarts.length > 0 && newStarts.length > 0);
    const firstNew = Math.min(...newStarts);
    assert.ok(firstNew - calledAt <= 1 + 1e-9, 'the new tune starts within 1 s, took ' + (firstNew - calledAt));
    for (const t of oldStarts) assert.ok(t < firstNew - 1e-9, 'old note at ' + (t - calledAt) + ' s overlaps the new tune at ' + (firstNew - calledAt));
  } finally {
    rec.restore();
  }
});

test('a suspended context schedules nothing, and resuming brings no burst', () => {
  const A = loadAll().audio;
  const stub = freshStub(A);
  A.music('s5');
  run(A, stub, 1);
  stub.ctx.state = 'suspended';         // a suspended context's clock stands still
  const before = stub.sources().length;
  for (let i = 0; i < 120; i++) A.tick();
  assert.strictEqual(stub.sources().length, before, 'nothing scheduled while suspended');
  stub.ctx.state = 'running';
  clock += 1 / 60;
  stub.ctx.currentTime = clock;
  A.tick();
  const made = stub.sources().slice(before);
  assert.ok(made.length < 40, 'no burst, got ' + made.length);
  assertWindow(made, clock);
  run(A, stub, 2);
  assert.ok(stub.sources().length > before, 'music carries on after resuming');
});

test('muted music schedules nothing, and unmuting brings it back', () => {
  const A = loadAll().audio;
  const stub = freshStub(A);
  A.music('s3');
  A.setMuted(true);
  run(A, stub, 3);
  assert.strictEqual(stub.sources().length, 0);
  A.setMuted(false);
  run(A, stub, 3);
  assert.ok(stub.sources().length > 0);
});

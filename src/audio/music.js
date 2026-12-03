(function (root) { var TM = root.TM = root.TM || {};
  // Generated music. Every tune has an A line (the "human" voices: reed, pluck,
  // bell) panned left and a B line (the "machine" voices: modem, pad, bass)
  // panned right, in the same key and tempo. A look-ahead scheduler driven by
  // tick() plays the current tune in a loop through tone() and noise(), so it
  // is silent while muted and a no-op without audio.
  var A = TM.audio = TM.audio || {};

  var PAN = { a: -0.3, b: 0.3 };
  var LEVEL = 0.6;        // overall music level: the mix sits at about a third of the effects
  var LOOKAHEAD = 0.25;   // seconds scheduled ahead of now()
  var LATE = 0.1;         // notes further in the past than this are skipped
  var FADE = 1;           // tune changes land within this many seconds
  var LEAD = 0.05;        // small gap before the first note of a new tune

  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  // Voices: (midi, t0 seconds from now, duration seconds, pan, level) -> tone/noise.
  var VOICES = {
    // Two triangle reeds a few cents apart beat like an accordion's musette.
    reed: function (m, t, d, p, k) {
      var f = hz(m), o = { freq: f, t0: t, dur: d * 0.92, attack: 0.05, release: 0.12, pan: p };
      A.tone(set(o, { type: 'triangle', gain: 0.02 * k, detune: -7 }));
      A.tone(set(o, { type: 'triangle', gain: 0.02 * k, detune: 7 }));
      A.tone(set(o, { type: 'square', gain: 0.004 * k }));
    },
    pluck: function (m, t, d, p, k) {
      var f = hz(m);
      A.tone({ type: 'triangle', freq: f, t0: t, dur: Math.min(d, 0.06), gain: 0.045 * k, attack: 0.004, release: Math.min(0.5, 0.15 + d * 0.5), pan: p });
      A.tone({ type: 'sine', freq: f * 2, t0: t, dur: 0.02, gain: 0.01 * k, attack: 0.003, release: 0.12, pan: p });
    },
    bell: function (m, t, d, p, k) {
      var f = hz(m);
      A.tone({ type: 'sine', freq: f, t0: t, dur: 0.04, gain: 0.032 * k, attack: 0.004, release: Math.min(1.6, 0.6 + d * 0.5), pan: p });
      A.tone({ type: 'sine', freq: f * 2.76, t0: t, dur: 0.02, gain: 0.007 * k, attack: 0.003, release: 0.35, pan: p });
    },
    pad: function (m, t, d, p, k) {
      var f = hz(m), o = { type: 'triangle', freq: f, t0: t, dur: d, gain: 0.009 * k, attack: Math.min(0.35, d / 3), release: 0.5, pan: p };
      A.tone(set(o, { detune: -5 }));
      A.tone(set(o, { detune: 5 }));
    },
    bass: function (m, t, d, p, k) {
      var f = hz(m);
      A.tone({ type: 'triangle', freq: f, t0: t, dur: d * 0.85, gain: 0.026 * k, attack: 0.012, release: 0.12, pan: p });
      A.tone({ type: 'sine', freq: f, t0: t, dur: d * 0.85, gain: 0.016 * k, attack: 0.012, release: 0.12, pan: p });
    },
    // A soft square with a faint line-noise tick: a polite dial-up voice that
    // always lets go a little early, so it sounds slightly rigid.
    modem: function (m, t, d, p, k) {
      A.tone({ type: 'square', freq: hz(m), t0: t, dur: Math.max(0.04, d * 0.55), gain: 0.011 * k, attack: 0.006, release: 0.04, pan: p });
      A.noise({ t0: t, dur: 0.012, gain: 0.004 * k, attack: 0.002, release: 0.02, highpass: 2500, lowpass: 6000, pan: p });
    }
  };

  function set(base, extra) {
    var o = {}, key;
    for (key in base) o[key] = base[key];
    for (key in extra) o[key] = extra[key];
    return o;
  }

  // Scores: "c5/1 d5 e5/2 | f3+a3+c4/4 r/1". A token is a pitch (or chord joined
  // with +) or r for a rest, with an optional /beats that carries over to the
  // following tokens. A | must fall on a bar line, which catches miscounts.
  var STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  function midiOf(name) {
    var m = /^([a-g])(#|b)?(\d)$/.exec(name);
    if (!m) throw new Error('music: bad pitch ' + name);
    return 12 * (Number(m[3]) + 1) + STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function parse(score, perBar, where) {
    var notes = [], at = 0, len = 1;
    score.split(/\s+/).forEach(function (tok) {
      if (!tok) return;
      if (tok === '|') {
        if (Math.abs(at / perBar - Math.round(at / perBar)) > 1e-9) throw new Error('music: ' + where + ' bar line at beat ' + at);
        return;
      }
      var parts = tok.split('/');
      if (parts.length > 1) len = Number(parts[1]);
      if (parts[0] !== 'r') parts[0].split('+').forEach(function (p) { notes.push([at, midiOf(p), len]); });
      at += len;
    });
    return notes;
  }

  // o: { bpm, beats (per bar), bars, loop? (bar the loop returns to), wobble? (semitones) }
  function tune(key, o, a, b) {
    var t = { bpm: o.bpm, beats: o.beats, bars: o.bars, loop: o.loop || 0, wobble: o.wobble || 0 };
    var track = function (side) {
      return function (pair) { return { voice: pair[0], notes: parse(pair[1], o.beats, key + '.' + side + '.' + pair[0]) }; };
    };
    t.a = a.map(track('a'));
    t.b = b.map(track('b'));
    TUNES[key] = t;
  }

  var TUNES = {};

  // Title: a short gentle vamp in F, I vi IV V.
  tune('title', { bpm: 80, beats: 4, bars: 4 }, [
    ['pluck', 'a4/1 c5 f5 c5 | a4 c5 e5 c5 | bb4 d5 f5 d5 | c5 e5 g5/2']
  ], [
    ['pad', 'f3+a3+c4/4 | e3+a3+c4 | d3+f3+bb3 | e3+g3+c4'],
    ['bass', 'f2/2 c3 | a2 e2 | bb2 f2 | c3 g2'],
    ['modem', 'r/2 a4/1 r | r/2 c5/1 r | r/2 d5/1 r | r/2 e5/1 r']
  ]);

  // Scene 1, the morning plaza: a small accordion waltz in G. The modem plays
  // the oom-pah-pah's "pah pah", very evenly.
  tune('s1', { bpm: 112, beats: 3, bars: 8 }, [
    ['reed', 'd5/2 b4/1 | e5/1 d5 b4 | c5/1.5 b4/0.5 a4/1 | a4/3 | d5/2 b4/1 | g5/1 f#5 e5 | c5/1 e5 d5 | g4/3'],
    ['pluck', 'r/3 | r/3 | r/3 | r/1 f#5/0.5 e5 d5/1 | r/3 | r/3 | r/3 | r/1 g4/0.5 b4 d5/1']
  ], [
    ['bass', 'g2/1 r/2 | e2/1 r/2 | c3/1 r/2 | d2/1 r/2 | g2/1 r/2 | e2/1 r/2 | a2/1 r/1 d2/1 | g2/1 r/2'],
    ['modem', 'r/1 b3+d4 b3+d4 | r b3+e4 b3+e4 | r c4+e4 c4+e4 | r c4+f#4 c4+f#4 | r b3+d4 b3+d4 | r b3+e4 b3+e4 | r c4+e4 c4+f#4 | r b3+d4 b3+d4']
  ]);

  // Scene 2, hauling the printer: brisk eighths in D minor over a walking bass,
  // the modem ticking on the off-beats like a print head. C sharp and the
  // bass's B natural are borrowed from the melodic minor.
  tune('s2', { bpm: 138, beats: 4, bars: 8 }, [
    ['pluck', 'd5/0.5 f5 a5 f5 d5/1 a4 | d5/0.5 f5 bb5 f5 d5/1 bb4 | bb4/0.5 d5 g5 d5 bb4/1 d5 | e5/0.5 c#5 e5 a5 g5/1 e5 |' +
      ' f5/0.5 e5 d5 e5 f5/1 a5 | bb5/0.5 a5 g5 f5 d5/1 f5 | g5/0.5 f5 e5 d5 bb4/1 d5 | e5/1 g5 e5 c#5']
  ], [
    ['bass', 'd3/1 a2 f2 a2 | bb2 c3 d3 f3 | g2 a2 bb2 d3 | a2 c#3 e3 a2 | d3 c3 bb2 a2 | bb2 c3 d3 bb2 | g2 bb2 d3 g2 | a2 b2 c#3 e3'],
    ['modem', 'r/0.5 a3+d4 r a3+d4 r a3+d4 r a3+d4 | r bb3+d4 r bb3+d4 r bb3+d4 r bb3+d4 | r bb3+d4 r bb3+d4 r bb3+d4 r bb3+d4 | r c#4+e4 r c#4+e4 r c#4+e4 r c#4+e4 |' +
      ' r a3+d4 r a3+d4 r a3+d4 r a3+d4 | r bb3+d4 r bb3+d4 r bb3+d4 r bb3+d4 | r bb3+d4 r bb3+d4 r bb3+d4 r bb3+d4 | r c#4+e4 r c#4+e4 r c#4+e4 r c#4+e4']
  ]);

  // Scene 3, the gallery: hushed bells on A; on B, the hold music of the
  // Office of Automated Disappointment, in E flat, politely on loop.
  tune('s3', { bpm: 76, beats: 4, bars: 4 }, [
    ['bell', 'g5/1.5 bb5/0.5 eb6/2 | d6/1 c6 g5/2 | c6/1.5 bb5/0.5 ab5/2 | g5/1 f5 bb5/2']
  ], [
    ['pad', 'eb3+g3+bb3/4 | c3+eb3+g3 | ab2+c3+eb3 | bb2+d3+f3'],
    ['bass', 'eb2/2 bb2 | c2 g2 | ab2 eb2 | bb2 f2'],
    ['modem', 'g4/1 bb4 g4/0.5 f4 eb4/1 | g4/1 c5 bb4/0.5 g4 eb4/1 | ab4/1 c5 bb4/0.5 ab4 c5/1 | f4/1 g4/0.5 ab4 bb4/2']
  ]);

  // Scene 4, the talk: a lecture-hall hush on A (a slow reed, held breath);
  // on B a patient figure keeps asking the same gentle, rising question.
  tune('s4', { bpm: 72, beats: 4, bars: 4 }, [
    ['reed', 'e5/3 d5/1 | c5/2 a4 | g4/2 e5 | d5/4']
  ], [
    ['pad', 'e3+a3+c4/4 | f3+a3+c4 | e3+g3+c4 | d3+g3+b3'],
    ['bass', 'a2/4 | f2 | c3 | g2'],
    ['modem', 'r/2 e4/0.5 e4 d4 c4 | d4/0.5 a4/1.5 r/2 | r/2 g4/0.5 g4 f4 e4 | f4/0.5 c5/1.5 r/2']
  ]);

  // Scene 5, under the pink balls: the happiest tune, in D. The pluck leaps
  // like a bounce, the bass hops octaves, the modem skanks on the off-beats.
  tune('s5', { bpm: 128, beats: 4, bars: 8 }, [
    ['pluck', 'a4/0.5 d5 r f#5 a5/1 f#5 | b5/0.5 a5 f#5/1 d5 b4 | g5/0.5 f#5 e5 d5 b4/1 d5 | e5/1.5 c#5/0.5 a4/1 r |' +
      ' a4/0.5 d5 r f#5 a5/1 d6 | c#6/0.5 a5 f#5/1 c#5 e5 | b4/0.5 d5 g5/1 c#5/0.5 e5 a5/1 | d6/1 a5/0.5 f#5 d5/2']
  ], [
    ['bass', 'd2/1 d3 a2 d3 | b2 f#3 d3 f#3 | g2 g3 d3 g3 | a2 a3 e3 c#3 | d2 d3 a2 d3 | f#2 f#3 c#3 f#3 | g2 d3 a2 e3 | d3 a2 f#2 a2'],
    ['modem', 'r/0.5 f#4+a4 r f#4+a4 r f#4+a4 r f#4+a4 | r f#4+b4 r f#4+b4 r f#4+b4 r f#4+b4 | r g4+b4 r g4+b4 r g4+b4 r g4+b4 | r e4+a4 r e4+a4 r e4+a4 r e4+a4 |' +
      ' r f#4+a4 r f#4+a4 r f#4+a4 r f#4+a4 | r f#4+a4 r f#4+a4 r f#4+a4 r f#4+a4 | r g4+b4 r g4+b4 r e4+a4 r e4+a4 | r f#4+a4 r f#4+a4 r f#4+a4 r f#4+a4']
  ]);

  // Scene 6, karaoke: a cheesy backing track in B flat (I vi IV V, then a
  // borrowed D7 and E flat minor), slightly warbling. A sings, B answers.
  tune('s6', { bpm: 92, beats: 4, bars: 8, wobble: 0.15 }, [
    ['reed', 'd5/1 d5/0.5 c5 bb4/1 c5 | d5/1.5 bb4/0.5 g4/2 | r/4 | r/4 | f5/1 f5/0.5 eb5 d5/1 c5 | f#5/1.5 d5/0.5 c5/2 | r/4 | r/4'],
    ['pluck', 'r/1 d4+f4+bb4 r d4+f4+bb4 | r d4+g4+bb4 r d4+g4+bb4 | r eb4+g4+bb4 r eb4+g4+bb4 | r c4+f4+a4 r c4+f4+a4 |' +
      ' r d4+f4+bb4 r d4+f4+bb4 | r d4+f#4+c5 r d4+f#4+c5 | r eb4+g4+bb4 r eb4+gb4+bb4 | r d4+f4+bb4 r c4+f4+a4']
  ], [
    ['pad', 'bb2+d3+f3/4 | g2+bb2+d3 | eb3+g3+bb3 | f2+a2+c3 | bb2+f3+bb3 | d3+f#3+c4 | eb3+g3+bb3/2 eb3+gb3+bb3 | bb2+d3+f3 f2+a2+c3'],
    ['bass', 'bb2/1.5 f2/0.5 bb2/1 d3 | g2/1.5 d2/0.5 g2/1 bb2 | eb2/1.5 bb2/0.5 eb2/1 g2 | f2/1.5 c3/0.5 f2/1 a2 |' +
      ' bb2/1.5 f2/0.5 bb2/1 d3 | d2/1.5 a2/0.5 d2/1 f#2 | eb2/1.5 bb2/0.5 eb2/1 gb2 | bb2/2 f2'],
    ['modem', 'r/4 | r/4 | r/1 bb4/0.5 bb4 g4/1 eb4 | f4/1.5 g4/0.5 a4/2 | r/4 | r/4 | eb5/1 bb4 gb4/2 | f4/1 d4 c4/2']
  ]);

  // Scene 7, Old Montreal to Chinatown in the low sun: warm, full and
  // conclusive, in D, with a walking bass and a modem countermelody.
  tune('s7', { bpm: 88, beats: 4, bars: 8 }, [
    ['reed', 'a4/1 d5/0.5 e5/0.5 f#5/1.5 a5/0.5 | g5/1.5 e5/0.5 c#5/1 e5/1 | d5/1 f#5 b5/1.5 a5/0.5 | g5/1.5 f#5/0.5 e5/2 |' +
      ' a4/1 d5/0.5 e5/0.5 f#5/1 a5/1 | g5/1 b5 a5 g5 | d5/1 g5 e5 c#5 | d5/4'],
    ['bell', 'd6/4 | r/4 | b5/4 | r/4 | a5/4 | r/4 | r/4 | d6/4']
  ], [
    ['pad', 'd3+f#3+a3/4 | c#3+e3+a3 | d3+f#3+b3 | d3+g3+b3 | d3+f#3+a3 | e3+g3+b3 | d3+g3+b3/2 c#3+e3+a3 | d3+f#3+a3/4'],
    ['bass', 'd2/1 e2 f#2 a2 | c#2 e2 a2 c#3 | b2 a2 f#2 d2 | g2 a2 b2 g2 | d3 a2 f#2 a2 | e2 f#2 g2 e2 | g2 b2 a2 c#3 | d3/2 a2/1 d2'],
    ['modem', 'd4/2 f#4 | e4 a4 | f#4 d4 | b3 d4 | a3 d4 | e4 g4 | d4/1 b3 c#4/2 | d4/4']
  ]);

  // Finale: "Happy Birthday to You" (public domain) once in F, the reed with
  // the tune and the modem joining in harmony from the second phrase, then a
  // soft four-bar loop (bars 11 to 14) that repeats for as long as it is left.
  tune('finale', { bpm: 100, beats: 3, bars: 14, loop: 10 }, [
    ['reed', 'r/2 c5/0.75 c5/0.25 | d5/1 c5 f5 | e5/2 c5/0.75 c5/0.25 | d5/1 c5 g5 | f5/2 c5/0.75 c5/0.25 | c6/1 a5 f5 |' +
      ' e5/1 d5/4 bb5/0.75 bb5/0.25 | a5/1 f5 g5 | f5/3 | c5/3 | d5/2 a4/1 | bb4/2 d5/1 | c5/3'],
    ['bell', 'r/3 | r/3 | r/3 | r/3 | r/3 | r/3 | r/3 | r/3 | r/3 | r/3 |' +
      ' r/1 a5 c6 | r/1 f5 a5 | r/1 f5 bb5 | r/1 e5 g5']
  ], [
    ['pad', 'f3+a3+c4/3 | f3+a3+c4 | e3+g3+bb3 | e3+g3+bb3 | f3+a3+c4 | f3+a3+c4 | bb3+d4/6 | f3+a3+c4/2 e3+g3+bb3/1 | f3+a3+c4/3 |' +
      ' f3+a3+c4 | d3+f3+a3 | bb2+d3+f3 | e3+g3+c4'],
    ['bass', 'f2/3 | f2 | c2 | c2 | f2 | f2 | bb2/6 | f2/2 c2/1 | f2/3 | f2 | d2 | bb2 | c3'],
    ['modem', 'r/3 | r/3 | r/2 g4/0.75 g4/0.25 | bb4/1 bb4 e5 | a4/2 a4/0.75 a4/0.25 | a5/1 f5 c5 | c5/1 bb4/4 d5/0.75 d5/0.25 | f5/1 c5 e5 | a4/3 |' +
      ' r/2 a4/1 | r/2 f4/1 | r/2 f4/1 | r/2 e4/1']
  ]);

  // All notes of a tune as one list, sorted by beat.
  var flat = {};
  function notesOf(key) {
    if (flat[key]) return flat[key];
    var t = TUNES[key], out = [];
    ['a', 'b'].forEach(function (side) {
      t[side].forEach(function (tr) {
        tr.notes.forEach(function (n) { out.push({ side: side, voice: tr.voice, beat: n[0], midi: n[1], beats: n[2] }); });
      });
    });
    out.sort(function (x, y) { return x.beat - y.beat; });
    return (flat[key] = out);
  }

  // Notes starting in [tStart, tEnd), in tune-local seconds. The first pass
  // plays every bar; later passes repeat from the loop bar to the end. Both
  // edges move by the same hair so rounding cannot drop or repeat a note
  // between neighbouring windows.
  function notesBetween(key, tStart, tEnd) {
    var t = TUNES[key];
    if (!t || !(tEnd > tStart)) return [];
    tStart -= 1e-7; tEnd -= 1e-7;
    var spb = 60 / t.bpm, bar = t.beats * spb;
    var len = t.bars * bar, from = t.loop * bar, span = len - from;
    var list = notesOf(key), out = [];
    var take = function (offset, lo, hi) {   // offset: where tune-local 0 of this pass sits
      for (var i = 0; i < list.length; i++) {
        var n = list[i], at = offset + n.beat * spb;
        if (n.beat * spb < lo) continue;
        if (at >= tEnd || n.beat * spb >= hi) break;
        if (at >= tStart) out.push({ side: n.side, voice: n.voice, midi: n.midi, t: at, dur: n.beats * spb });
      }
    };
    if (tStart < len) take(0, 0, len);
    var k = Math.max(1, Math.floor((tStart - len) / span) + 1);
    for (; ; k++) {
      var offset = len + (k - 1) * span - from;
      if (offset + from >= tEnd) break;
      take(offset, from, len);
    }
    return out;
  }

  // Playing tunes: { key, origin (absolute time of tune-local 0), start, stop,
  // done (scheduled up to), fadeFrom }. The last entry is the current tune;
  // older ones are finishing their last notes before a change.
  var plays = [];

  function level(p, at) {
    var k = 1;
    if (p.stop < Infinity && p.stop > p.fadeFrom) k *= 0.4 + 0.6 * Math.max(0, Math.min(1, (p.stop - at) / (p.stop - p.fadeFrom)));
    k *= 0.5 + 0.5 * Math.max(0, Math.min(1, (at - p.start) / FADE));
    return k * LEVEL;
  }

  function play(p, now, hi) {
    var t = TUNES[p.key];
    var from = Math.max(p.done, p.start, now - LATE), to = Math.min(hi, p.stop);
    if (to > from) {
      var notes = A.notesBetween(p.key, from - p.origin, to - p.origin);
      for (var i = 0; i < notes.length; i++) {
        var n = notes[i], at = p.origin + n.t;
        var midi = t.wobble ? n.midi + t.wobble * Math.sin(n.t * 2.3) : n.midi;
        VOICES[n.voice](midi, Math.max(0, at - now), n.dur, PAN[n.side], level(p, at));
      }
    }
    p.done = Math.max(p.done, to);
  }

  function tick() {
    if (!plays.length) return;
    try {
      var now = A.now(), hi = now + LOOKAHEAD;
      for (var i = 0; i < plays.length; i++) play(plays[i], now, hi);
      plays = plays.filter(function (p) { return p.done < p.stop; });
    } catch (e) { /* music must never break the game */ }
  }

  // Switches to a tune. The old tune keeps playing, fading, up to its next
  // bar line if that is within a second (otherwise its next beat), and the new
  // tune starts there, fading in over a second. Notes already handed to the
  // engine cannot be taken back, so the switch is never earlier than the end
  // of what the old tune has scheduled (at most now + LOOKAHEAD).
  function music(key) {
    if (!TUNES[key]) return;
    var cur = plays[plays.length - 1];
    if (cur && cur.key === key) return;
    var now = A.now(), at = now + LEAD;
    if (cur) {
      if (cur.start >= at && cur.done <= cur.start) {
        at = cur.start;                 // a change still waiting, nothing of it queued yet
        plays.pop();
      } else {
        var base = Math.max(at, cur.done);
        var spb = 60 / TUNES[cur.key].bpm, bar = TUNES[cur.key].beats * spb;
        var nextBar = cur.origin + Math.ceil((base - cur.origin) / bar) * bar;
        var nextBeat = cur.origin + Math.ceil((base - cur.origin) / spb) * spb;
        at = nextBar - now <= FADE ? nextBar : nextBeat - now <= FADE ? nextBeat : base;
      }
      plays.forEach(function (p) {
        if (at < p.stop) { p.stop = at; p.fadeFrom = now; }
      });
    }
    plays.push({ key: key, origin: at, start: at, stop: Infinity, done: at, fadeFrom: at });
  }

  function musicKey() {
    return plays.length ? plays[plays.length - 1].key : null;
  }

  A.TUNES = TUNES;
  A.VOICES = VOICES;
  A.notesBetween = notesBetween;
  A.music = music;
  A.tick = tick;
  A.musicKey = musicKey;
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

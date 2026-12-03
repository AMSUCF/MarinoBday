(function (root) { var TM = root.TM = root.TM || {};
  // Web Audio voices. Everything is a safe no-op until init succeeds, and while
  // muted. tone() and noise() are the two building blocks that sfx.js and the
  // music build on; both schedule at now() + (t0 || 0) seconds.
  var MASTER_GAIN = 0.5;
  var FLOOR = 0.0001;       // exponential ramps cannot reach 0
  var level = 1;           // scales every voice while an effect plays quietly
  var ctx = null, master = null, bus = null, noiseBuf = null, muted = false;

  function init(Cls) {
    ctx = null; master = null; bus = null; noiseBuf = null;
    if (!Cls) return false;
    var made = null;
    try {
      var c = new Cls();
      made = c;
      var m = c.createGain();
      m.gain.value = muted ? 0 : MASTER_GAIN;
      // Without a compressor the master gain alone keeps levels modest.
      if (c.createDynamicsCompressor) {
        var comp = c.createDynamicsCompressor();
        m.connect(comp);
        comp.connect(c.destination);
      } else {
        m.connect(c.destination);
      }
      var len = Math.max(1, Math.floor(c.sampleRate));
      var buf = c.createBuffer(1, len, c.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      ctx = c; master = m; bus = m; noiseBuf = buf;
      return true;
    } catch (e) {
      ctx = null; master = null; bus = null; noiseBuf = null;
      try { if (made && made.close) { var cp = made.close(); if (cp && cp.catch) cp.catch(function () {}); } } catch (e2) { /* ignore */ }
      return false;
    }
  }

  function resume() {
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        var p = ctx.resume();
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) { /* stay silent */ }
  }

  function setMuted(m) {
    muted = !!m;
    if (master) master.gain.value = muted ? 0 : MASTER_GAIN;
  }
  function isMuted() { return muted; }
  function now() { return ctx ? ctx.currentTime : 0; }
  // A suspended context has a frozen clock: voices scheduled now would pile up
  // and all play at once on resume, so nothing is scheduled until it runs. An
  // undefined state (the test stub, very old engines) counts as running.
  function live() {
    return !!ctx && !muted && ctx.state !== 'suspended' && ctx.state !== 'interrupted' && ctx.state !== 'closed';
  }

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  // Gain node with a short attack, a hold, then an exponential release. Returns
  // { input, end } where end is the time the voice has fully died away.
  function envelope(t, dur, peak, attack, release, pan) {
    peak *= level;
    var g = ctx.createGain();
    var a = Math.min(attack, dur);
    var p = clamp(peak, FLOOR, 1);
    g.gain.setValueAtTime(FLOOR, t);
    g.gain.linearRampToValueAtTime(p, t + a);
    g.gain.setValueAtTime(p, t + dur);
    g.gain.exponentialRampToValueAtTime(FLOOR, t + dur + release);
    var out = g;
    if (pan && ctx.createStereoPanner) {
      var s = ctx.createStereoPanner();
      s.pan.value = clamp(pan, -1, 1);
      g.connect(s);
      out = s;
    }
    out.connect(bus);
    return { input: g, end: t + dur + release };
  }

  // { type, freq, freqEnd?, t0?, dur, gain, attack?, release?, pan?, detune? }
  function tone(o) {
    if (!live() || !o) return;
    try {
      var t = ctx.currentTime + (o.t0 || 0);
      var dur = Math.max(0.01, o.dur || 0.1);
      var env = envelope(t, dur, o.gain === undefined ? 0.1 : o.gain,
        o.attack === undefined ? 0.005 : o.attack, o.release === undefined ? 0.06 : o.release, o.pan);
      var osc = ctx.createOscillator();
      osc.type = o.type || 'sine';
      var f0 = Math.max(20, o.freq || 440);
      osc.frequency.setValueAtTime(f0, t);
      if (o.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.freqEnd), t + dur);
      if (o.detune && osc.detune) osc.detune.value = o.detune;
      osc.connect(env.input);
      osc.start(t);
      osc.stop(env.end + 0.02);
    } catch (e) { /* a failed voice must never break the game */ }
  }

  // { t0?, dur, gain, attack?, release?, lowpass?, highpass?, pan? }; the
  // lowpass defaults to a gentle 2500 Hz so noise never hisses.
  function noise(o) {
    if (!live() || !o) return;
    try {
      var t = ctx.currentTime + (o.t0 || 0);
      var dur = Math.max(0.01, o.dur || 0.1);
      var env = envelope(t, dur, o.gain === undefined ? 0.1 : o.gain,
        o.attack === undefined ? 0.005 : o.attack, o.release === undefined ? 0.06 : o.release, o.pan);
      var src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      var tail = src;
      if (o.highpass) {
        var hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = o.highpass;
        tail.connect(hp);
        tail = hp;
      }
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = o.lowpass || 2500;
      tail.connect(lp);
      lp.connect(env.input);
      src.start(t);
      src.stop(env.end + 0.02);
    } catch (e) { /* a failed voice must never break the game */ }
  }

  TM.audio = TM.audio || {};
  TM.audio.init = init;
  TM.audio.resume = resume;
  TM.audio.setMuted = setMuted;
  TM.audio.muted = isMuted;
  TM.audio.now = now;
  TM.audio.setLevel = function (v) { level = v > 0 ? Math.min(1, v) : 1; };
  TM.audio.tone = tone;
  TM.audio.noise = noise;
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

(function (root) { var TM = root.TM = root.TM || {};
  // Sound effects: warm and soft, 1 to 4 voices each, built from tone() and
  // noise(). Side A sits left of centre, side B right.
  var A = TM.audio;
  var PAN = { a: -0.35, b: 0.35 };

  // Each effect gets (pan, pitch multiplier).
  var FX = {
    step: function (p, k) {
      A.noise({ dur: 0.025, gain: 0.05, lowpass: 600, pan: p });
      A.tone({ type: 'sine', freq: 120 * k, freqEnd: 80 * k, dur: 0.04, gain: 0.05, pan: p });
    },
    jump: function (p, k) {
      A.tone({ type: 'triangle', freq: 300 * k, freqEnd: 560 * k, dur: 0.12, gain: 0.14, pan: p });
      A.tone({ type: 'sine', freq: 600 * k, freqEnd: 1120 * k, dur: 0.1, gain: 0.04, pan: p });
    },
    land: function (p, k) {
      A.noise({ dur: 0.05, gain: 0.12, lowpass: 450, pan: p });
      A.tone({ type: 'sine', freq: 130 * k, freqEnd: 70 * k, dur: 0.08, gain: 0.12, pan: p });
    },
    bounce: function (p, k) {
      A.tone({ type: 'sine', freq: 220 * k, freqEnd: 540 * k, dur: 0.18, gain: 0.16, pan: p });
      A.tone({ type: 'triangle', freq: 440 * k, freqEnd: 1080 * k, dur: 0.14, gain: 0.05, t0: 0.02, pan: p });
    },
    hat: function (p, k) {
      A.noise({ dur: 0.04, gain: 0.15, lowpass: 900, pan: p });
      A.tone({ type: 'sine', freq: 190 * k, freqEnd: 120 * k, dur: 0.07, gain: 0.12, pan: p });
    },
    hatOn: function (p, k) {
      A.noise({ dur: 0.04, gain: 0.12, lowpass: 900, pan: p });
      A.tone({ type: 'triangle', freq: 523 * k, dur: 0.09, gain: 0.1, t0: 0.03, pan: p });
      A.tone({ type: 'triangle', freq: 784 * k, dur: 0.16, gain: 0.1, t0: 0.11, release: 0.12, pan: p });
    },
    cursor: function (p, k) {
      A.tone({ type: 'sine', freq: 880 * k, dur: 0.04, gain: 0.09, pan: p });
      A.tone({ type: 'sine', freq: 1320 * k, dur: 0.07, gain: 0.08, t0: 0.045, pan: p });
    },
    recruit: function (p, k) {
      A.tone({ type: 'triangle', freq: 1200 * k, dur: 0.04, gain: 0.08, pan: p });
      A.tone({ type: 'triangle', freq: 1800 * k, dur: 0.04, gain: 0.08, t0: 0.05, pan: p });
      A.tone({ type: 'triangle', freq: 1400 * k, dur: 0.04, gain: 0.08, t0: 0.1, pan: p });
      A.tone({ type: 'sine', freq: 1760 * k, dur: 0.16, gain: 0.09, t0: 0.15, release: 0.12, pan: p });
    },
    gap: function (p, k) {
      A.tone({ type: 'sine', freq: 660 * k, dur: 0.16, gain: 0.15, release: 0.12, pan: p });
      A.tone({ type: 'sine', freq: 494 * k, dur: 0.3, gain: 0.15, t0: 0.17, release: 0.2, pan: p });
      A.tone({ type: 'triangle', freq: 1320 * k, dur: 0.1, gain: 0.03, pan: p });
    },
    shutter: function (p, k) {
      A.noise({ dur: 0.02, gain: 0.14, highpass: 1800, lowpass: 5000, pan: p });
      A.noise({ dur: 0.03, gain: 0.11, highpass: 1200, lowpass: 4000, t0: 0.07, pan: p });
      A.tone({ type: 'sine', freq: 180 * k, freqEnd: 110 * k, dur: 0.05, gain: 0.07, pan: p });
    },
    reload: function (p, k) {
      A.tone({ type: 'sine', freq: 392 * k, dur: 0.1, gain: 0.09, t0: 0.25, pan: p });
      A.tone({ type: 'sine', freq: 523 * k, dur: 0.1, gain: 0.09, t0: 0.35, pan: p });
      A.tone({ type: 'sine', freq: 659 * k, dur: 0.18, gain: 0.09, t0: 0.45, release: 0.15, pan: p });
    },
    blip: function (p, k) {
      A.tone({ type: 'triangle', freq: 440 * k, dur: 0.035, gain: 0.07, release: 0.03, pan: p });
    },
    clink: function (p, k) {
      A.tone({ type: 'sine', freq: 2200 * k, dur: 0.03, gain: 0.08, release: 0.15, pan: p });
      A.tone({ type: 'sine', freq: 3300 * k, dur: 0.02, gain: 0.04, release: 0.1, pan: p });
    },
    murmur: function (p, k) {
      A.noise({ dur: 0.6, gain: 0.05, attack: 0.15, release: 0.3, lowpass: 500 * k, pan: p });
      A.tone({ type: 'sine', freq: 140 * k, dur: 0.5, gain: 0.02, attack: 0.15, release: 0.25, detune: 12, pan: p });
    },
    applause: function (p) {
      A.noise({ dur: 2.2, gain: 0.12, attack: 0.3, release: 1, highpass: 700, lowpass: 3500, pan: p });
      A.noise({ dur: 1.8, gain: 0.05, attack: 0.5, release: 0.8, highpass: 2500, lowpass: 6000, t0: 0.2, pan: p });
      A.noise({ dur: 0.4, gain: 0.06, attack: 0.05, release: 0.3, highpass: 1500, lowpass: 4000, t0: 1.6, pan: p });
    },
    assist: function (p, k) {
      A.tone({ type: 'sine', freq: 523 * k, freqEnd: 784 * k, dur: 0.25, gain: 0.1, release: 0.15, pan: p });
      A.tone({ type: 'triangle', freq: 1047 * k, dur: 0.3, gain: 0.05, t0: 0.12, release: 0.2, pan: p });
    }
  };

  function sfx(name, o) {
    var fx = FX[name];
    if (!fx) return;
    var side = o && o.side;
    var pitch = o && o.pitch > 0 ? o.pitch : 1;
    // o.vol (0-1) plays the effect quieter than its usual level.
    A.setLevel(o && o.vol);
    try { fx(PAN[side] || 0, pitch); } finally { A.setLevel(1); }
  }

  // Maps the events of one game step to effects.
  function onEvents(events) {
    if (!events) return;
    for (var i = 0; i < events.length; i++) {
      var e = events[i], side = e.side;
      switch (e.type) {
        case 'jump': A.sfx('jump', { side: side }); break;
        case 'land': A.sfx('land', { side: side }); break;
        case 'bounce': A.sfx('bounce', { side: side }); break;
        case 'pickup': A.sfx(side === 'a' ? 'hat' : 'cursor', { side: side }); break;
        case 'deliver': A.sfx(side === 'a' ? 'hatOn' : 'recruit', { side: side }); break;
        case 'gap': A.sfx('gap', { side: side }); break;
        case 'sceneEnd': A.sfx('shutter'); A.sfx('reload'); break;
        case 'assist': A.sfx('assist'); break;
        case 'finale': A.sfx('applause'); break;
        case 'menuMove': A.sfx('blip'); break;
        case 'menuToggle': A.sfx('hat'); break;
      }
    }
  }

  // Footsteps follow actual movement, not input: Mark pushing against a wall keeps
  // a non-zero vx but does not move. Large jumps (a respawn) are not steps.
  function shouldStep(prevX, x, onGround, frozen) {
    if (prevX === null || prevX === undefined || !onGround || frozen) return false;
    var d = Math.abs(x - prevX);
    return d > 0.2 && d < 6;
  }

  A.SFX = Object.keys(FX);
  A.shouldStep = shouldStep;
  A.sfx = sfx;
  A.onEvents = onEvents;
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

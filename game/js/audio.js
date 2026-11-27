// Procedural WebAudio sounds: gobbles, footsteps, alarm, win jingle.
window.GR = window.GR || {};
GR.audio = (function () {
  let ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, slideTo) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  }
  return {
    toggleMute: function () { muted = !muted; return muted; },
    gobble: function () { tone(420, 0.09, 'square', 0.06, 260); tone(380, 0.08, 'square', 0.05, 240); },
    corn: function () { tone(880, 0.07, 'triangle', 0.1, 1320); },
    spotted: function () { tone(196, 0.22, 'sawtooth', 0.1, 392); },
    caught: function () { tone(320, 0.5, 'sawtooth', 0.12, 80); },
    stageClear: function () { tone(523, 0.12, 'triangle', 0.1); tone(659, 0.12, 'triangle', 0.1); tone(784, 0.2, 'triangle', 0.1); },
    win: function () { tone(523, 0.15, 'triangle', 0.12); tone(659, 0.15, 'triangle', 0.12); tone(784, 0.15, 'triangle', 0.12); tone(1046, 0.35, 'triangle', 0.12); },
    step: function () { tone(120, 0.03, 'sine', 0.02, 90); }
  };
})();

// Procedural WebAudio sounds: gobbles, footsteps, alarm, dog barks,
// pumpkin bounces, net throws and the win jingle.
window.GR = window.GR || {};
GR.audio = (function () {
  let ctx = null, muted = false;
  function ensureAudioContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function playProceduralTone(freq, dur, type, gain, slideTo) {
    if (muted || !ensureAudioContext()) return;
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
    playTurkeyGobble: function () { playProceduralTone(420, 0.09, 'square', 0.06, 260); playProceduralTone(380, 0.08, 'square', 0.05, 240); },
    playCornPickupChime: function () { playProceduralTone(880, 0.07, 'triangle', 0.1, 1320); },
    playSpottedAlarm: function () { playProceduralTone(196, 0.22, 'sawtooth', 0.1, 392); },
    playCaughtSting: function () { playProceduralTone(320, 0.5, 'sawtooth', 0.12, 80); },
    playStageClearJingle: function () { playProceduralTone(523, 0.12, 'triangle', 0.1); playProceduralTone(659, 0.12, 'triangle', 0.1); playProceduralTone(784, 0.2, 'triangle', 0.1); },
    playDinnerBellChime: function () { playProceduralTone(1175, 0.16, 'triangle', 0.12, 880); playProceduralTone(880, 0.22, 'triangle', 0.10, 660); },
    playEscapeFanfare: function () { playProceduralTone(523, 0.15, 'triangle', 0.12); playProceduralTone(659, 0.15, 'triangle', 0.12); playProceduralTone(784, 0.15, 'triangle', 0.12); playProceduralTone(1046, 0.35, 'triangle', 0.12); },
    playFarmDogBark: function () { playProceduralTone(210, 0.07, 'square', 0.09, 130); playProceduralTone(190, 0.07, 'square', 0.08, 120); },
    playPumpkinBounce: function () { playProceduralTone(180, 0.16, 'sine', 0.12, 620); },
    playGoldenCornFanfare: function () { playProceduralTone(784, 0.09, 'triangle', 0.11); playProceduralTone(988, 0.09, 'triangle', 0.11); playProceduralTone(1319, 0.18, 'triangle', 0.12); },
    playNetThrowWhoosh: function () { playProceduralTone(640, 0.18, 'triangle', 0.05, 210); },
    playNettedThud: function () { playProceduralTone(140, 0.2, 'sawtooth', 0.1, 70); },
    playFootstepTick: function () { playProceduralTone(120, 0.03, 'sine', 0.02, 90); }
  };
})();

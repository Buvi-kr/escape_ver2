/* ═══════════════════════════════════════════════
   SFX — Web Audio 기반 효과음 시스템
═══════════════════════════════════════════════ */
const Sfx = (() => {
  let ac;

  function getCtx() {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function tone(f, type, dur, vol = 0.22) {
    try {
      const a = getCtx(), o = a.createOscillator(), g = a.createGain();
      o.connect(g); g.connect(a.destination);
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(vol, a.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
      o.start(); o.stop(a.currentTime + dur);
    } catch (e) { /* Audio API not supported */ }
  }

  return {
    tap()     { tone(900, 'sine', .06, .1); },
    correct() { tone(523, 'sine', .1, .2); setTimeout(() => tone(784, 'sine', .18, .2), 110); },
    wrong()   { tone(160, 'sawtooth', .28, .28); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 'sine', .15, .18), i * 110)); },
    type()    { tone(Math.random() * 200 + 400, 'square', 0.03, 0.05); },
    scan()    { tone(1200, 'sine', 0.1, 0.05); },
    alert()   { tone(400, 'sawtooth', 0.5, 0.3); },
    getAudioContext() { return getCtx(); }
  };
})();

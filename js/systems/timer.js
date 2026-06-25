/* ═══════════════════════════════════════════════
   TIMER — 타이머 및 시간 포맷 관리
═══════════════════════════════════════════════ */
const Timer = (() => {
  let tick = null;

  return {
    start(t0) {
      if (tick) clearInterval(tick);
      tick = setInterval(() => {
        const el = document.getElementById('hud-timer');
        if (el) el.textContent = Timer.format(Date.now() - t0);
      }, 1000);
    },

    stop() {
      if (tick) { clearInterval(tick); tick = null; }
    },

    elapsed(t0) {
      return Date.now() - t0;
    },

    format(ms) {
      const m = Math.floor(ms / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }
  };
})();

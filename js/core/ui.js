/* ═══════════════════════════════════════════════
   UI — 화면 전환, 오버레이, HUD 관리
═══════════════════════════════════════════════ */
const UI = {
  show(id) {
    const screens = document.querySelectorAll('.screen');
    const old = document.querySelector('.screen.active');
    const next = document.getElementById(id);
    if (!next || old === next) return;

    screens.forEach(s => s.style.zIndex = '5');
    next.style.zIndex = '6';
    next.classList.add('active');

    const fbg = document.getElementById('full-bg');
    if (fbg) fbg.style.opacity = (id === 'screen-intro' || id === 'screen-ending') ? '1' : '0';

    if (old) {
      setTimeout(() => {
        if (old !== next) {
          old.classList.remove('active');
          old.style.zIndex = '5';
        }
      }, 400);
    }
  },

  openOv(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  },

  closeOv(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  },

  showHUD() {
    const el = document.getElementById('hud');
    if (el) el.style.display = 'flex';
  },

  hideHUD() {
    const el = document.getElementById('hud');
    if (el) el.style.display = 'none';
  },

  setProgress(done, total) {
    const pct = Math.floor(done / total * 100);
    const bar = document.getElementById('hud-bar');
    const pctEl = document.getElementById('hud-pct');
    if (bar) bar.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct;
  },

  shake(id = 'app') {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 400);
  },

  glitch(id = 'app') {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('glitch');
    setTimeout(() => el.classList.remove('glitch'), 300);
  }
};

/* ═══════════════════════════════════════════════
   STARFIELD
═══════════════════════════════════════════════ */
const Starfield = (() => {
      let cvs, ctx, stars = [], raf;
      const COUNT = 120;

      function resize() {
        const r = window.devicePixelRatio || 1;
        cvs.width = cvs.clientWidth * r;
        cvs.height = cvs.clientHeight * r;
        ctx.scale(r, r);
      }
      function seed() {
        stars = Array.from({ length: COUNT }, () => ({
          x: Math.random(),
          y: Math.random(),
          r: Math.random() * 1.2 + 0.2,
          speed: Math.random() * 0.00012 + 0.00002,
          a: Math.random() * 0.5 + 0.25,
          phase: Math.random() * Math.PI * 2
        }));
      }
      function draw() {
        const W = cvs.clientWidth, H = cvs.clientHeight;
        const t = Date.now() * 0.001;
        ctx.clearRect(0, 0, cvs.width, cvs.height);
        for (const s of stars) {
          s.y += s.speed;
          if (s.y > 1) { s.y = 0; s.x = Math.random(); }
          const a = s.a * (0.6 + 0.4 * Math.sin(t * 1.1 + s.phase));
          ctx.beginPath();
          ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
          ctx.fill();
        }
        raf = requestAnimationFrame(draw);
      }
      return {
        init() {
          cvs = document.getElementById('starfield');
          ctx = cvs.getContext('2d');
          seed();
          // Wait for layout to stabilize before measuring
          requestAnimationFrame(() => { resize(); draw(); });
          window.addEventListener('resize', resize);
        }
      };
    })();

    /* ═══════════════════════════════════════════════
       AUDIO  (Web Audio — zero external files)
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
        } catch (e) { }
      }
      return {
        tap() { tone(900, 'sine', .06, .1); },
        correct() { tone(523, 'sine', .1, .2); setTimeout(() => tone(784, 'sine', .18, .2), 110); },
        wrong() { tone(160, 'sawtooth', .28, .28); },
        fanfare() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 'sine', .15, .18), i * 110)); },
        type() { tone(Math.random() * 200 + 400, 'square', 0.03, 0.05); },
        scan() { tone(1200, 'sine', 0.1, 0.05); },
        alert() { tone(400, 'sawtooth', 0.5, 0.3); }
      };
    })();

    /* ═══════════════════════════════════════════════
       IMAGE  (graceful fallback per stage)
    ═══════════════════════════════════════════════ */
    const STAGE_COLORS = [
      { glow: 'rgba(0,242,254,0.35)', border: 'rgba(0,242,254,0.5)', fallback: 'linear-gradient(135deg,#06062a 0%,#0d1a3a 100%)' },
      { glow: 'rgba(255,120,50,0.35)', border: 'rgba(255,120,50,0.5)', fallback: 'linear-gradient(135deg,#1a0e06 0%,#06062a 100%)' },
      { glow: 'rgba(155,89,182,0.35)', border: 'rgba(155,89,182,0.5)', fallback: 'linear-gradient(135deg,#0e0620 0%,#06062a 100%)' },
      { glow: 'rgba(255,215,0,0.35)', border: 'rgba(255,215,0,0.5)', fallback: 'linear-gradient(135deg,#1a1406 0%,#06062a 100%)' },
    ];

    function setBg(el, url, si) {
      if (!el) return;
      const sc = STAGE_COLORS[si] || STAGE_COLORS[0];
      if (!url) { el.style.backgroundImage = sc.fallback; return; }
      // Set immediately to trigger CSS background-image transition without waiting for onload
      el.style.backgroundImage = `url(${url})`;
    }

    function setMonitorGlow(el, si) {
      if (!el) return;
      const sc = STAGE_COLORS[si] || STAGE_COLORS[0];
      el.style.boxShadow = `0 4px 24px ${sc.glow}, inset 0 0 20px rgba(0,0,0,0.3)`;
      el.style.borderColor = sc.border;
    }

    /* ═══════════════════════════════════════════════
       TYPEWRITER
    ═══════════════════════════════════════════════ */
    function typewrite(el, text, speed, doneCb) {
      speed = speed || 28;
      el.textContent = '';
      let i = 0, cancelled = false;
      (function step() {
        if (cancelled) return;
        if (i < text.length) {
          el.textContent += text[i++];
          setTimeout(step, speed);
        } else {
          if (doneCb) doneCb();
        }
      })();
      return () => { cancelled = true; };
    }

    /* ═══════════════════════════════════════════════
       UI
    ═══════════════════════════════════════════════ */
    const UI = {
      show(id) {
        const screens = document.querySelectorAll('.screen');
        const old = document.querySelector('.screen.active');
        const next = document.getElementById(id);
        if (old === next) return;

        // baseline z-index
        screens.forEach(s => s.style.zIndex = '5');

        // new screen on top
        next.style.zIndex = '6';
        next.classList.add('active');

        // Full-bg only for intro & ending
        const fbg = document.getElementById('full-bg');
        if (fbg) fbg.style.opacity = (id === 'screen-intro' || id === 'screen-ending') ? '1' : '0';

        if (old) {
          // Keep old screen until new one is fully visible to avoid black flash
          setTimeout(() => {
            if (old !== next) {
              old.classList.remove('active');
              old.style.zIndex = '5';
            }
          }, 400);
        }
      },
      openOv(id) { document.getElementById(id).classList.add('open'); },
      closeOv(id) { document.getElementById(id).classList.remove('open'); },
      showHUD() { document.getElementById('hud').style.display = 'flex'; },
      hideHUD() { document.getElementById('hud').style.display = 'none'; },
      setProgress(done, total) {
        const pct = Math.floor(done / total * 100);
        document.getElementById('hud-bar').style.width = pct + '%';
        document.getElementById('hud-pct').textContent = pct;
      },
      shake(id = 'app') {
        const el = document.getElementById(id);
        if(!el) return;
        el.classList.remove('shake');
        void el.offsetWidth;
        el.classList.add('shake');
        setTimeout(() => el.classList.remove('shake'), 400);
      },
      glitch(id = 'app') {
        const el = document.getElementById(id);
        if(!el) return;
        el.classList.add('glitch');
        setTimeout(() => el.classList.remove('glitch'), 300);
      }
    };

    /* ═══════════════════════════════════════════════
       GAME
    ═══════════════════════════════════════════════ */

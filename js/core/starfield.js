/* ═══════════════════════════════════════════════
   STARFIELD — 별 배경 캔버스 렌더러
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
      if (!cvs) return;
      ctx = cvs.getContext('2d');
      seed();
      requestAnimationFrame(() => { resize(); draw(); });
      window.addEventListener('resize', resize);
    }
  };
})();

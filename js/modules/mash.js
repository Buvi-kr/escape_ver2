/* ═══════════════════════════════════════════════
   MODULE: MASH PUZZLE (운석 파괴)
   [REFACTOR] 인라인 스타일 → CSS 클래스 전환
   [FIX] earthEl 미초기화 버그 수정
   [FIX] iOS DeviceMotion 권한 요청 추가
═══════════════════════════════════════════════ */
const MashPuzzle = (() => {
  let onResolveCb = null;
  let containerEl = null;

  let phase = 1;
  let meteorHealth = CONFIG.MASH.MAX_HEALTH;
  const maxHealth = CONFIG.MASH.MAX_HEALTH;

  let meteorEl;
  let earthEl;
  let infoTextEl;
  let debrisList = [];
  let isSolved = false;

  let currentDamageState = 0; // 0=100%, 1=70%, 2=40%

  function updateMeteorVisuals() {
    const p = meteorHealth / maxHealth;

    // Smooth scale shrinking
    const scale = 0.6 + (p * 0.6);
    meteorEl.style.transform = `scale(${scale})`;

    let newState = 0;
    if (p <= 0.4) newState = 2;
    else if (p <= 0.7) newState = 1;

    // Red glow and brightness
    const redGlow = 20 + (1 - p) * 80;
    const brightness = 1 + (1 - p) * 0.5;

    meteorEl.style.filter = `drop-shadow(0 0 ${redGlow}px rgba(255, ${p * 100}, 0, 0.9)) brightness(${brightness}) sepia(${1 - p}) hue-rotate(-50deg)`;

    // Chunk break effect
    if (newState !== currentDamageState) {
      currentDamageState = newState;
      if (navigator.vibrate) navigator.vibrate(80);
      containerEl.classList.add('mash-error-shake');
      setTimeout(() => containerEl.classList.remove('mash-error-shake'), 200);

      if (newState === 1) {
        meteorEl.style.clipPath = 'polygon(15% 10%, 85% 0%, 100% 55%, 80% 95%, 10% 100%, 0% 50%)';
      } else if (newState === 2) {
        meteorEl.style.clipPath = 'polygon(30% 25%, 75% 20%, 85% 65%, 50% 95%, 25% 75%)';
      }
    }

    if (meteorHealth <= 50) {
      infoTextEl.innerText = "운석이 조각나고 있습니다!! 계속 연타하세요!";
      infoTextEl.style.color = "#ff4d4d";
    } else {
      infoTextEl.innerText = "다가오는 운석을 연타하여 파괴하세요!";
      infoTextEl.style.color = "var(--primary)";
    }
  }

  function handleMeteorTap(e) {
    if (e) e.preventDefault();
    if (phase !== 1 || isSolved) return;

    meteorHealth -= CONFIG.MASH.DAMAGE_PER_TAP;
    if (navigator.vibrate) navigator.vibrate(20);
    Sfx.tap();

    // Tap bump animation
    const p = Math.max(0, meteorHealth / maxHealth);
    const targetScale = 0.6 + (p * 0.6);
    meteorEl.style.transform = `scale(${targetScale * 0.8})`;
    setTimeout(() => {
      if (phase === 1 && meteorEl) meteorEl.style.transform = `scale(${targetScale})`;
    }, 50);

    containerEl.classList.add('mash-error-shake');
    setTimeout(() => containerEl.classList.remove('mash-error-shake'), 100);

    if (meteorHealth <= 0) {
      explodeMeteor();
    } else {
      updateMeteorVisuals();
    }
  }

  async function enableShake() {
    // FIX: iOS 13+ DeviceMotion 권한 요청
    if (typeof DeviceMotionEvent !== 'undefined' &&
        typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        const permission = await DeviceMotionEvent.requestPermission();
        if (permission === 'granted') {
          window.addEventListener('devicemotion', handleShake);
        }
      } catch (err) {
        console.warn('DeviceMotion permission denied:', err);
      }
    } else {
      window.addEventListener('devicemotion', handleShake);
    }
  }

  function explodeMeteor() {
    phase = 2;
    if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 200]);
    Sfx.fanfare();

    meteorEl.style.display = 'none';
    infoTextEl.innerText = "화면을 문지르거나 폰을 흔들어 잔해를 우주 밖으로 치우세요!";
    infoTextEl.style.color = "#f6d365";

    const rect = containerEl.getBoundingClientRect();

    // Create debris — CSS 클래스 사용
    const debrisCount = CONFIG.MASH.DEBRIS_COUNT;
    for (let i = 0; i < debrisCount; i++) {
      const d = document.createElement('div');
      d.className = 'mash-debris';

      const size = 15 + Math.random() * 35;
      d.style.width = `${size}px`;
      d.style.height = `${size}px`;

      const baseRotation = Math.random() * 360;
      d.style.transform = `rotate(${baseRotation}deg)`;

      const angle = Math.random() * Math.PI * 2;
      const radius = 10 + Math.random() * 120;
      const x = (rect.width / 2) + Math.cos(angle) * radius - size / 2;
      const y = (rect.height / 2) + Math.sin(angle) * radius - size / 2;

      d.style.left = `${x}px`;
      d.style.top = `${y}px`;

      containerEl.appendChild(d);
      debrisList.push({ el: d, cleared: false });
    }

    // Bind sweep events
    containerEl.addEventListener('touchmove', handleSweep, { passive: false });
    containerEl.addEventListener('mousemove', handleSweep);

    // FIX: DeviceMotion 권한 요청
    enableShake();
  }

  function sweepDebris(debrisObj, vx, vy) {
    if (debrisObj.cleared) return;
    debrisObj.cleared = true;
    const d = debrisObj.el;

    d.style.transform = `translate(${vx * 800}px, ${vy * 800}px) rotate(${Math.random() * 720}deg) scale(0.5)`;
    d.style.opacity = '0';

    if (navigator.vibrate) navigator.vibrate(10);

    setTimeout(() => {
      if (d.parentElement) d.parentElement.removeChild(d);
    }, 600);

    checkPhase2Win();
  }

  function handleSweep(e) {
    if (phase !== 2 || isSolved) return;
    if (e.cancelable) e.preventDefault();

    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = containerEl.getBoundingClientRect();

    debrisList.forEach(deb => {
      if (deb.cleared) return;
      const dRect = deb.el.getBoundingClientRect();
      const dx = clientX - (dRect.left + dRect.width / 2);
      const dy = clientY - (dRect.top + dRect.height / 2);
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 35) {
        const angle = Math.atan2(-dy, -dx);
        sweepDebris(deb, Math.cos(angle), Math.sin(angle));
      }
    });
  }

  function handleShake(e) {
    if (phase !== 2 || isSolved) return;
    const acc = e.accelerationIncludingGravity;
    if (!acc) return;

    const force = Math.abs(acc.x) + Math.abs(acc.y) + Math.abs(acc.z);
    if (force > 25) {
      const uncleared = debrisList.filter(d => !d.cleared);
      if (uncleared.length > 0) {
        if (Math.random() < 0.3) {
          const deb = uncleared[Math.floor(Math.random() * uncleared.length)];
          const angle = Math.random() * Math.PI * 2;
          sweepDebris(deb, Math.cos(angle), Math.sin(angle));
        }
      }
    }
  }

  function checkPhase2Win() {
    const remaining = debrisList.filter(d => !d.cleared).length;
    if (remaining === 0 && !isSolved) {
      isSolved = true;
      infoTextEl.innerText = "지구를 안전하게 지켜냈습니다!!";
      infoTextEl.style.color = "#00f2fe";

      // FIX: earthEl이 이제 정상적으로 초기화되어 있음
      if (earthEl) {
        earthEl.classList.add('visible');
      }

      containerEl.removeEventListener('touchmove', handleSweep);
      containerEl.removeEventListener('mousemove', handleSweep);
      window.removeEventListener('devicemotion', handleShake);

      Sfx.correct();

      setTimeout(() => {
        if (onResolveCb) onResolveCb(true);
      }, 2000);
    }
  }

  return {
    init(containerId, missionData, onResolve) {
      onResolveCb = onResolve;
      phase = 1;
      meteorHealth = maxHealth;
      isSolved = false;
      debrisList = [];
      currentDamageState = 0;

      containerEl = document.getElementById(containerId);
      containerEl.innerHTML = '';
      containerEl.style.display = 'flex';

      // 컨테이너 — CSS 클래스 사용
      containerEl.className = 'mash-container';

      // CSS 워프 별 — CSS 클래스 사용
      for (let i = 0; i < 40; i++) {
        const star = document.createElement('div');
        star.className = 'mash-star';
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        const delay = Math.random() * 2;
        star.style.animation = `starMove 2s infinite linear ${delay}s`;
        containerEl.appendChild(star);
      }

      // 정보 텍스트 — CSS 클래스 사용
      infoTextEl = document.createElement('div');
      infoTextEl.className = 'mash-info-text';
      infoTextEl.style.userSelect = 'none';
      infoTextEl.style.pointerEvents = 'none';

      // 운석 — CSS 클래스 사용
      meteorEl = document.createElement('div');
      meteorEl.className = 'mash-meteor';

      // FIX: 지구 엘리먼트 생성 (기존에 미초기화였음)
      earthEl = document.createElement('div');
      earthEl.className = 'mash-earth';

      // 배경 및 에셋 적용 (존재하면 이미지, 없으면 CSS 그라데이션)
      ImageLoader.tryLoad('bg_space', 
        url => containerEl.style.backgroundImage = `url(${url})`,
        () => containerEl.style.background = 'radial-gradient(circle at center, #111, #000)'
      );

      meteorEl.style.boxShadow = 'inset -10px -10px 20px rgba(0,0,0,0.5), 0 0 30px rgba(255,100,0,0.4)';
      ImageLoader.tryLoad('meteor', 
        url => meteorEl.style.backgroundImage = `url(${url})`,
        () => meteorEl.style.background = 'radial-gradient(circle at 30% 30%, #ff5e62, #ff9966)'
      );

      earthEl.style.boxShadow = 'inset -10px -10px 20px rgba(0,0,0,0.5), 0 0 30px rgba(0,200,255,0.4)';
      ImageLoader.tryLoad('earth', 
        url => earthEl.style.backgroundImage = `url(${url})`,
        () => earthEl.style.background = 'radial-gradient(circle at 30% 30%, #4facfe, #00f2fe)'
      );

      // 이벤트
      meteorEl.addEventListener('mousedown', handleMeteorTap);
      meteorEl.addEventListener('touchstart', handleMeteorTap, { passive: false });

      containerEl.appendChild(meteorEl);
      containerEl.appendChild(infoTextEl);
      containerEl.appendChild(earthEl);

      updateMeteorVisuals();
    },

    clear(containerId) {
      window.removeEventListener('devicemotion', handleShake);
      const container = document.getElementById(containerId);
      if (container) {
        container.removeEventListener('touchmove', handleSweep);
        container.removeEventListener('mousemove', handleSweep);
        container.innerHTML = '';
        container.style.display = 'none';
        container.className = '';
      }
    },

    destroy() {
      this.clear('mash-area');
    }
  };
})();

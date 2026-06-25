/* ═══════════════════════════════════════════════
   CERTIFICATE — 인증서 생성, 렌더링, 저장
═══════════════════════════════════════════════ */
const Certificate = (() => {

  function getGradeMessage(mins) {
    if (mins < 10) {
      return '완벽한 수호! 빠르게 클리어. 진정한 도기 탐정입니다!';
    } else if (mins < 15) {
      return '훌륭한 수호! 빠르고 정확하게 임무를 완수했습니다.';
    } else if (mins < 25) {
      return '성공적인 수호! 지구는 안전합니다. 다음엔 더 빠르게!';
    } else {
      return '임무 완수! 포기하지 않는 탐정 정신이 지구를 구했습니다.';
    }
  }

  function formatDate() {
    const now = new Date();
    return `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  return {
    buildResultData(nick, elapsedMs) {
      const mins = Math.floor(elapsedMs / 60000);
      return {
        nick: nick,
        time: Timer.format(elapsedMs),
        msg: getGradeMessage(mins),
        date: formatDate()
      };
    },

    render(data) {
      const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      set('res-nick', data.nick);
      set('res-time', data.time);
      set('grade-msg', data.msg);
      set('res-date', data.date);

      // 이미지 동적 로딩 (프롬프트 폴백 적용)
      if (typeof ImageLoader !== 'undefined') {
        ImageLoader.applyImg(document.getElementById('cert-logo-img'), 'cert_logo', '탐정 배지 로고');
        ImageLoader.applyImg(document.getElementById('cert-mascot-img'), 'cert_mascot', '지구를 구한 캐티와 도기 포즈');
      }
    },

    async saveAsImage() {
      const area = document.getElementById('cert-area');
      const resNick = document.getElementById('res-nick');
      const name = (resNick ? resNick.textContent : 'Explorer') || 'Explorer';
      const btnSave = document.getElementById('btn-save-image');

      if (!area || !btnSave) return;

      const originalText = btnSave.innerText;
      btnSave.innerText = "⏳ 이미지 저장 중...";
      btnSave.disabled = true;
      btnSave.style.opacity = '0.5';

      try {
        const canvas = await html2canvas(area, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false
        });
        const link = document.createElement('a');
        link.download = `Doggy_Detective_${name}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } catch (e) {
        console.error("Save Error:", e);
        alert("이미지 저장 중 오류가 발생했습니다. 브라우저 설정을 확인해 주세요.");
      } finally {
        btnSave.innerText = originalText;
        btnSave.disabled = false;
        btnSave.style.opacity = '1';
      }
    },

    fireConfetti() {
      if (typeof confetti === 'undefined') return;
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };

      const randomInRange = (min, max) => Math.random() * (max - min) + min;

      const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) return clearInterval(interval);

        const particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, {
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
          colors: ['#00F2FE', '#FFD700']
        }));
        confetti(Object.assign({}, defaults, {
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
          colors: ['#00F2FE', '#FFD700']
        }));
      }, 250);
    }
  };
})();

/* ═══════════════════════════════════════════════
   DIALOGUE SYSTEM
   비주얼 노벨 스타일 대화 출력 모듈
   [FIX] this 컨텍스트 버그 수정 — 클로저 변수로 변경
   [FIX] 포트레이트 에셋 경로 비활성화 (에셋 미존재)
═══════════════════════════════════════════════ */

const Dialogue = (() => {
  let isPlaying = false;
  let lines = [];
  let currentIndex = 0;
  let onCompleteCb = null;
  let cancelType = null;
  let isTyping = false;
  let onArrivalCb = null; // FIX: this.onArrivalCb → 클로저 변수

  let lastTime = 'D-47:00';
  let lastDist = '38,000km';

  let leftShown = false;
  let rightShown = false;
  let currentLeftPortrait = null;
  let currentRightPortrait = null;

  function formatDTime(dTimeStr) {
    if (!dTimeStr) return '';
    const match = dTimeStr.match(/D-(\d+)(?::(\d+))?/);
    if (match) {
      const minutes = parseInt(match[1], 10);
      const seconds = match[2] ? parseInt(match[2], 10) : 0;
      if (minutes === 0 && seconds === 0) return "태양풍 도달!";
      if (seconds > 0) return `도착까지 ${minutes}분 ${seconds}초`;
      return `도착까지 ${minutes}분`;
    }
    return dTimeStr;
  }

  function formatDist(distStr) {
    if (!distStr) return '';
    if (distStr.includes('격퇴')) return '격퇴 완료';
    return '남은 거리 ' + distStr;
  }

  function updateDialogueHUD() {
    const timeEl = document.getElementById('dlg-time');
    const distEl = document.getElementById('dlg-dist');
    if (timeEl) timeEl.textContent = formatDTime(lastTime);
    if (distEl) distEl.textContent = formatDist(lastDist);
  }

  const names = {
    'doggy': '도기 탐정',
    'labby': '래비',
    'catty': '캐티',
    'mayday': '메이데이',
    'system': 'SYSTEM'
  };

  // 포트레이트 업데이트 (에셋 존재 시 활성화)
  function updatePortrait(speaker) {
    let pLeft = document.getElementById('dlg-port-left');
    let pRight = document.getElementById('dlg-port-right');

    if (!pLeft || !pRight) {
      const bgEl = document.getElementById('dlg-bg');
      if (bgEl) {
        if (!pLeft) {
          pLeft = document.createElement('div');
          pLeft.id = 'dlg-port-left';
          pLeft.className = 'dlg-portrait speaker-left';
          bgEl.appendChild(pLeft);
        }
        if (!pRight) {
          pRight = document.createElement('div');
          pRight.id = 'dlg-port-right';
          pRight.className = 'dlg-portrait speaker-right';
          bgEl.appendChild(pRight);
        }
      }
    }
    if (!pLeft || !pRight) return;

    if (speaker === 'system' || speaker === 'none') {
      if (leftShown) {
        pLeft.style.opacity = '0.4';
        pLeft.style.transform = 'scale(0.93) translateY(0)';
        pLeft.style.filter = 'brightness(0.5)';
      } else {
        pLeft.style.opacity = '0';
      }
      if (rightShown) {
        pRight.style.opacity = '0.4';
        pRight.style.transform = 'scale(0.93) translateY(0)';
        pRight.style.filter = 'brightness(0.5)';
      } else {
        pRight.style.opacity = '0';
      }
      return;
    }

    // DB의 현재 라인에 포트레이트(표정) 값이 있으면 사용, 없으면 기본 화자 이름
    const line = lines[currentIndex];
    const portraitId = (line && line.portrait) ? line.portrait : (speaker === 'mayday' ? 'catty_glitch' : speaker);
    const linePrompt = (line && line.prompt) ? line.prompt : '';
    
    if (speaker === 'doggy') {
      if (currentLeftPortrait !== portraitId) {
        if (!leftShown) {
          pLeft.style.opacity = '0';
          pLeft.style.transform = 'translateY(15px)';
          setTimeout(() => {
            pLeft.style.opacity = '0.95';
            pLeft.style.transform = 'scale(1) translateY(0)';
          }, 50);
        }
        currentLeftPortrait = portraitId;
        ImageLoader.applyBg(pLeft, portraitId, linePrompt || '[이미지: 탐정 도기]', 0);
      }
      
      pLeft.style.opacity = '0.95';
      pLeft.style.transform = 'scale(1) translateY(0)';
      pLeft.style.filter = 'brightness(1) drop-shadow(0 0 15px rgba(255, 215, 0, 0.4))';
      leftShown = true;

      if (rightShown) {
        pRight.style.opacity = '0.4';
        pRight.style.transform = 'scale(0.93) translateY(0)';
        pRight.style.filter = 'brightness(0.5)';
      } else {
        pRight.style.opacity = '0';
      }
    } else {
      if (currentRightPortrait !== portraitId) {
        const prevSpeaker = currentRightPortrait ? (currentRightPortrait.includes('doggy') ? 'doggy' : (currentRightPortrait.includes('labby') ? 'labby' : 'catty')) : '';
        const curSpeaker = speaker === 'mayday' ? 'catty' : speaker;
        if (!rightShown || (prevSpeaker && prevSpeaker !== curSpeaker)) {
          pRight.style.opacity = '0';
          pRight.style.transform = 'translateY(15px)';
          setTimeout(() => {
            pRight.style.opacity = '0.95';
            pRight.style.transform = 'scale(1) translateY(0)';
          }, 50);
        }
        currentRightPortrait = portraitId;
        let pmt = linePrompt || `[이미지: ${speaker}]`;
        if (speaker === 'labby') pmt = linePrompt || '[이미지: 연구원 래비]';
        else if (speaker === 'mayday') pmt = linePrompt || '[이미지: 메이데이]';
        ImageLoader.applyBg(pRight, portraitId, pmt, 0);
      }

      pRight.style.opacity = '0.95';
      pRight.style.transform = 'scale(1) translateY(0)';
      pRight.style.filter = 'brightness(1) drop-shadow(0 0 15px rgba(0, 242, 254, 0.4))';
      rightShown = true;

      if (leftShown) {
        pLeft.style.opacity = '0.4';
        pLeft.style.transform = 'scale(0.93) translateY(0)';
        pLeft.style.filter = 'brightness(0.5)';
      } else {
        pLeft.style.opacity = '0';
      }
    }
  }

  function showNextLine() {
    if (currentIndex >= lines.length) {
      isPlaying = false;
      const screen = document.getElementById('screen-dialogue');
      if (screen) screen.classList.remove('active');
      if (onCompleteCb) onCompleteCb();
      return;
    }

    const line = lines[currentIndex];

    // 화자 갱신
    const spk = line.speaker || 'system';
    const tag = document.getElementById('dlg-name-tag');
    let dName = names[spk] || spk;

    // 도기 탐정 이름에 닉네임 반영
    const sState = SaveSystem.load() || {};
    if (dName === '도기 탐정' && sState.nick) dName = sState.nick + ' 탐정';

    if (tag) {
      tag.textContent = dName;
      tag.className = 'dlg-name-tag speaker-' + spk;
    }

    updatePortrait(spk);

    // 배경 이미지 갱신 (per-line bg)
    if (line.bg) {
      const bgEl = document.getElementById('dlg-bg');
      if (bgEl) ImageLoader.applyBg(bgEl, line.bg, line.prompt, 0);
    }

    // HUD 갱신
    if (line.time) {
      lastTime = line.time;
    }
    if (line.dist) {
      lastDist = line.dist;
    }
    updateDialogueHUD();

    // 텍스트 출력
    let text = line.text;
    if (sState.nick) {
      text = text.replace(/도기야/g, sState.nick + '야');
      text = text.replace(/도기/g, sState.nick);
    }

    // 특수 태그 처리
    if (text.includes('[SHAKE]')) {
      text = text.replace(/\[SHAKE\]/g, '');
      UI.shake();
      Sfx.alert();
    }
    if (text.includes('[GLITCH]')) {
      text = text.replace(/\[GLITCH\]/g, '');
      UI.glitch('dlg-text-content');
      UI.glitch('dlg-port-right');
      Sfx.wrong();
    }

    const contentEl = document.getElementById('dlg-text-content');
    if (!contentEl) return;
    contentEl.textContent = '';
    isTyping = true;

    if (cancelType) cancelType();

    cancelType = (function() {
      let cancelled = false;
      let i = 0;
      (function step() {
        if(cancelled) return;
        if(i < text.length) {
          contentEl.textContent += text[i];
          if(i % 3 === 0 && spk !== 'system') Sfx.type();
          i++;
          setTimeout(step, 30);
        } else {
          isTyping = false;
        }
      })();
      return () => { cancelled = true; };
    })();

    currentIndex++;
  }

  return {
    init() {
      const screen = document.getElementById('screen-dialogue');
      if (!screen) return;

      screen.addEventListener('click', () => {
        if (!isPlaying) return;
        Sfx.tap();
        if (isTyping) {
          if (cancelType) cancelType();
          const line = lines[currentIndex - 1];
          let text = line.text;
          const sState = SaveSystem.load() || {};
          if (sState.nick) {
            text = text.replace(/도기야/g, sState.nick + '야');
            text = text.replace(/도기/g, sState.nick);
          }
          text = text.replace(/\[SHAKE\]/g, '').replace(/\[GLITCH\]/g, '');
          const el = document.getElementById('dlg-text-content');
          if (el) el.textContent = text;
          isTyping = false;
        } else {
          showNextLine();
        }
      });

      // 도착 확인 닫기 버튼 — FIX: 클로저 변수로 직접 접근
      const arrivalBtn = document.getElementById('btn-arrival-ok');
      if (arrivalBtn) {
        arrivalBtn.addEventListener('click', () => {
          UI.closeOv('ov-arrival');
          Sfx.correct();
          if (onArrivalCb) {
            const cb = onArrivalCb;
            onArrivalCb = null;
            cb();
          }
        });
      }
    },

    play(dialogueArray, onComplete) {
      lines = dialogueArray;
      currentIndex = 0;
      onCompleteCb = onComplete;
      isPlaying = true;

      leftShown = false;
      rightShown = false;
      currentLeftPortrait = null;
      currentRightPortrait = null;

      const pLeft = document.getElementById('dlg-port-left');
      const pRight = document.getElementById('dlg-port-right');
      if (pLeft) {
        pLeft.style.opacity = '0';
        pLeft.style.transform = 'translateY(15px)';
        pLeft.style.backgroundImage = 'none';
      }
      if (pRight) {
        pRight.style.opacity = '0';
        pRight.style.transform = 'translateY(15px)';
        pRight.style.backgroundImage = 'none';
      }

      updateDialogueHUD();

      // 배경 초기화 (첫 줄의 bg가 설정할 때까지 어둡게)
      const bgEl = document.getElementById('dlg-bg');
      if (bgEl) {
        bgEl.style.backgroundImage = 'none';
        const fallbacks = bgEl.querySelectorAll('.prompt-fallback');
        fallbacks.forEach(f => f.remove());
      }

      const screen = document.getElementById('screen-dialogue');
      if (screen) screen.classList.add('active');
      showNextLine();
    },

    requireArrival(locationName, cb) {
      const locEl = document.getElementById('arrival-loc-text');
      if (locEl) locEl.textContent = locationName;
      onArrivalCb = cb; // FIX: 클로저 변수에 저장
      UI.openOv('ov-arrival');
      Sfx.scan();
    }
  };
})();

window.addEventListener('load', () => Dialogue.init());

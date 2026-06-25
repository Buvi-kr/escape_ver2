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

  const names = {
    'doggy': '도기 탐정',
    'labby': '래비',
    'catty': '캐티',
    'system': 'SYSTEM'
  };

  // 포트레이트 업데이트 (에셋 존재 시 활성화)
  function updatePortrait(speaker) {
    const pLeft = document.getElementById('dlg-port-left');
    const pRight = document.getElementById('dlg-port-right');
    if (!pLeft || !pRight) return;

    pLeft.style.opacity = '0';
    pRight.style.opacity = '0';

    if (speaker === 'system' || speaker === 'none') return;
    
    // DB의 현재 라인에 포트레이트 프롬프트가 있으면 사용, 없으면 기본값
    const linePrompt = lines[currentIndex] && lines[currentIndex].prompt ? lines[currentIndex].prompt : '';
    
    if (speaker === 'doggy') {
      pLeft.style.opacity = '1';
      ImageLoader.applyBg(pLeft, 'doggy', linePrompt || '[이미지: 탐정 도기]', 0);
    } else {
      pRight.style.opacity = '1';
      let imgBase = 'catty';
      let pmt = linePrompt || '[이미지: 로봇 캐티]';
      
      if(speaker === 'labby') {
        imgBase = 'labby';
        pmt = linePrompt || '[이미지: 연구원 래비]';
      } else if(speaker === 'pouree') {
        imgBase = 'pouree';
        pmt = linePrompt || '[이미지: 푸리]';
      }
      ImageLoader.applyBg(pRight, imgBase, pmt, 0);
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
      const el = document.getElementById('dlg-time');
      if (el) el.textContent = line.time;
    }
    if (line.dist) {
      const el = document.getElementById('dlg-dist');
      if (el) el.textContent = line.dist;
    }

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

      const timeEl = document.getElementById('dlg-time');
      const distEl = document.getElementById('dlg-dist');
      if (timeEl) timeEl.textContent = '--:--';
      if (distEl) distEl.textContent = '-- km';

      // 배경 초기화 (첫 줄의 bg가 설정할 때까지 어둡게)
      const bgEl = document.getElementById('dlg-bg');
      if (bgEl) {
        bgEl.style.backgroundImage = 'none';
        bgEl.innerHTML = '';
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

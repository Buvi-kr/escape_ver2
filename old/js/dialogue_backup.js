/* ═══════════════════════════════════════════════
   DIALOGUE SYSTEM
   비주얼 노벨 스타일 대화 출력 모듈
═══════════════════════════════════════════════ */

const Dialogue = (() => {
  let isPlaying = false;
  let lines = [];
  let currentIndex = 0;
  let onCompleteCb = null;
  let cancelType = null;
  let isTyping = false;

  const names = {
    'doggy': '도기 탐정',
    'pouree': '포우리',
    'levi': '레비',
    'catty': '캐티',
    'system': 'SYSTEM'
  };

  // 임시 포트레이트 매핑 (assets가 아직 없으므로 fallback 스타일)
  // 추후 image_prompts.md 기반 에셋이 나오면 bg-image로 교체 가능
  function updatePortrait(speaker) {
    const pLeft = document.getElementById('dlg-port-left');
    const pRight = document.getElementById('dlg-port-right');
    
    // 리셋
    pLeft.style.opacity = '0';
    pRight.style.opacity = '0';

    if (speaker === 'system' || speaker === 'none') return;

    if (speaker === 'doggy') {
      pLeft.style.opacity = '1';
      pLeft.style.backgroundImage = "url('assets/doggy_portrait.png')";
      pLeft.innerHTML = '';
    } else {
      pRight.style.opacity = '1';
      let img = 'assets/catty_portrait.png';
      if(speaker === 'pouree') img = 'assets/pouree_portrait.png';
      if(speaker === 'levi') img = 'assets/levi_portrait.png';
      pRight.style.backgroundImage = `url('${img}')`;
      pRight.innerHTML = '';
    }
  }

  function showNextLine() {
    if (currentIndex >= lines.length) {
      isPlaying = false;
      document.getElementById('screen-dialogue').classList.remove('active');
      if (onCompleteCb) onCompleteCb();
      return;
    }

    const line = lines[currentIndex];
    
    // 화자 갱신
    const spk = line.speaker || 'system';
    const tag = document.getElementById('dlg-name-tag');
    let dName = names[spk] || spk;
    
    // 도기 탐정 이름에 닉네임 반영
    const sState = JSON.parse(localStorage.getItem('doggy_v3') || '{}');
    if (dName === '도기 탐정' && sState.nick) dName = sState.nick + ' 탐정';

    tag.textContent = dName;
    tag.className = 'dlg-name-tag speaker-' + spk;

    updatePortrait(spk);

    // HUD 갱신
    if (line.time) document.getElementById('dlg-time').textContent = line.time;
    if (line.dist) document.getElementById('dlg-dist').textContent = line.dist;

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
    contentEl.textContent = '';
    isTyping = true;
    
    if (cancelType) cancelType();
    
    // 엔진의 typewrite 재활용하되, 사운드 연동을 위해 래핑
    cancelType = (function() {
      let cancelled = false;
      let i = 0;
      (function step() {
        if(cancelled) return;
        if(i < text.length) {
          contentEl.textContent += text[i];
          if(i % 3 === 0 && spk !== 'system') Sfx.type(); // 타이핑 효과음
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
      screen.addEventListener('click', () => {
        if (!isPlaying) return;
        Sfx.tap();
        if (isTyping) {
          // 스킵 기능
          if (cancelType) cancelType();
          const line = lines[currentIndex - 1];
          let text = line.text;
          const sState = JSON.parse(localStorage.getItem('doggy_v3') || '{}');
          if (sState.nick) {
            text = text.replace(/도기야/g, sState.nick + '야');
            text = text.replace(/도기/g, sState.nick);
          }
          text = text.replace(/\[SHAKE\]/g, '').replace(/\[GLITCH\]/g, '');
          document.getElementById('dlg-text-content').textContent = text;
          isTyping = false;
        } else {
          showNextLine();
        }
      });

      // 도착 확인 닫기 버튼
      document.getElementById('btn-arrival-ok').addEventListener('click', () => {
        UI.closeOv('ov-arrival');
        Sfx.correct();
        if (this.onArrivalCb) {
          const cb = this.onArrivalCb;
          this.onArrivalCb = null;
          cb();
        }
      });
    },

    play(dialogueArray, bgImg, onComplete) {
      lines = dialogueArray;
      currentIndex = 0;
      onCompleteCb = onComplete;
      isPlaying = true;
      
      document.getElementById('dlg-time').textContent = '--:--';
      document.getElementById('dlg-dist').textContent = '-- km';
      
      if (bgImg) {
        document.getElementById('dlg-bg').style.backgroundImage = `url(${bgImg})`;
      } else {
        document.getElementById('dlg-bg').style.backgroundImage = 'none';
      }

      document.getElementById('screen-dialogue').classList.add('active');
      showNextLine();
    },

    requireArrival(locationName, cb) {
      document.getElementById('arrival-loc-text').textContent = locationName;
      this.onArrivalCb = cb;
      UI.openOv('ov-arrival');
      Sfx.scan();
    }
  };
})();

window.addEventListener('load', () => Dialogue.init());

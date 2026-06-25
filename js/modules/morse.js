/* ═══════════════════════════════════════════════
   MODULE: MORSE PUZZLE
   [REFACTOR] 인라인 스타일 → CSS 클래스 전환
   [FIX] AudioContext 중복 → Sfx.getAudioContext() 사용
═══════════════════════════════════════════════ */
const MorsePuzzle = (() => {
  let onResolveCb = null;
  let containerEl = null;
  let displayEl = null;
  let inputEl = null;
  let buttonEl = null;

  const targetWord = CONFIG.MORSE.TARGET;
  let currentSequence = "";
  let decodedWord = "";

  let pressStartTime = 0;
  let letterTimeout = null;

  const DOT_DURATION = CONFIG.MORSE.DOT_DURATION;

  // M, A, R, S
  const targetMorseArr = ['--', '.-', '.-.', '...'];

  let audioCtx = null;
  let oscillator = null;
  let gainNode = null;

  function playBeep() {
    try {
      if (!audioCtx) {
        audioCtx = Sfx.getAudioContext(); // FIX: 공유 AudioContext
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      oscillator = audioCtx.createOscillator();
      gainNode = audioCtx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = 600;
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();
    } catch(e) { /* Audio not supported */ }
  }

  function stopBeep() {
    if (oscillator && gainNode && audioCtx) {
      gainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.015);
      oscillator.stop(audioCtx.currentTime + 0.05);
      oscillator = null;
    }
  }

  function updateDisplay() {
    if (!displayEl || !inputEl) return;
    let displayText = "";
    for (let i = 0; i < targetWord.length; i++) {
      displayText += (i < decodedWord.length ? decodedWord[i] : "_") + " ";
    }
    displayEl.innerText = displayText.trim();
    inputEl.innerText = currentSequence || " ";
  }

  function evaluateSequence() {
    if (currentSequence === "") return;
    if (decodedWord.length >= targetWord.length) return;

    const currentTargetMorse = targetMorseArr[decodedWord.length];

    if (currentTargetMorse.startsWith(currentSequence)) {
      if (currentSequence === currentTargetMorse) {
        decodedWord += targetWord[decodedWord.length];
        currentSequence = "";
        Sfx.correct();

        if (decodedWord === targetWord) {
          if(buttonEl) buttonEl.disabled = true;
          Sfx.fanfare();
          setTimeout(() => {
            if (onResolveCb) onResolveCb(true);
          }, 1000);
        }
      }
    } else {
      currentSequence = "";
      if (displayEl) {
        displayEl.classList.add('morse-error-shake');
        setTimeout(() => displayEl.classList.remove('morse-error-shake'), 400);
      }
      Sfx.wrong();
    }
    updateDisplay();
  }

  function pressDown(e) {
    if (e) e.preventDefault();
    if (!buttonEl || buttonEl.disabled) return;
    pressStartTime = Date.now();
    buttonEl.classList.add('pressed');
    playBeep();
  }

  function pressUp(e) {
    if (e) e.preventDefault();
    if (!buttonEl || buttonEl.disabled || pressStartTime === 0) return;

    const duration = Date.now() - pressStartTime;
    pressStartTime = 0;
    buttonEl.classList.remove('pressed');
    stopBeep();

    if (duration > 0) {
      currentSequence += (duration < DOT_DURATION) ? "." : "-";
      updateDisplay();
      evaluateSequence();
    }
  }

  // Named functions for proper event cleanup
  const boundPressDown = (e) => pressDown(e);
  const boundPressUp = (e) => pressUp(e);

  return {
    init(containerId, missionData, onResolve) {
      onResolveCb = onResolve;
      currentSequence = "";
      decodedWord = "";
      pressStartTime = 0;
      if (letterTimeout) clearTimeout(letterTimeout);

      containerEl = document.getElementById(containerId);
      containerEl.innerHTML = '';
      containerEl.style.display = 'flex';
      containerEl.style.flexDirection = 'column';
      containerEl.style.alignItems = 'center';
      containerEl.style.gap = '20px';
      containerEl.style.width = '100%';

      // Wrapper — CSS 클래스 사용
      const wrapper = document.createElement('div');
      wrapper.className = 'morse-wrapper';

      // Top Info
      const topInfo = document.createElement('div');
      topInfo.className = 'morse-top-info';

      const missionText = document.createElement('p');
      missionText.className = 'morse-mission-text';
      missionText.innerHTML = "통신 복구를 위해 <b>화성(MARS)</b>을 모스 부호로 송신하십시오.";

      const toggleBtn = document.createElement('button');
      toggleBtn.innerText = "모스 부호표 보기 ▼";
      toggleBtn.className = "btn morse-toggle-btn";

      const cheatSheet = document.createElement('div');
      cheatSheet.className = 'morse-cheat-sheet';

      const morseArray = [
        { l: 'A', m: '.-' }, { l: 'B', m: '-...' }, { l: 'C', m: '-.-.' }, { l: 'D', m: '-..' }, { l: 'E', m: '.' }, { l: 'F', m: '..-.' },
        { l: 'G', m: '--.' }, { l: 'H', m: '....' }, { l: 'I', m: '..' }, { l: 'J', m: '.---' }, { l: 'K', m: '-.-' }, { l: 'L', m: '.-..' },
        { l: 'M', m: '--' }, { l: 'N', m: '-.' }, { l: 'O', m: '---' }, { l: 'P', m: '.--.' }, { l: 'Q', m: '--.-' }, { l: 'R', m: '.-.' },
        { l: 'S', m: '...' }, { l: 'T', m: '-' }, { l: 'U', m: '..-' }, { l: 'V', m: '...-' }, { l: 'W', m: '.--' }, { l: 'X', m: '-..-' }
      ];

      morseArray.forEach(item => {
        const cell = document.createElement('div');
        cell.className = 'morse-cheat-cell' + (['M','A','R','S'].includes(item.l) ? ' target' : '');
        cell.innerHTML = `${item.l}<br><span style="letter-spacing:1px;">${item.m}</span>`;
        cheatSheet.appendChild(cell);
      });

      toggleBtn.onclick = () => {
        cheatSheet.classList.toggle('open');
        toggleBtn.innerText = cheatSheet.classList.contains('open') ? "모스 부호표 닫기 ▲" : "모스 부호표 보기 ▼";
      };

      topInfo.appendChild(missionText);
      topInfo.appendChild(toggleBtn);
      topInfo.appendChild(cheatSheet);

      // Display — CSS 클래스 사용
      displayEl = document.createElement('div');
      displayEl.className = 'morse-display';

      inputEl = document.createElement('div');
      inputEl.className = 'morse-input-display';

      // Button — CSS 클래스 사용
      buttonEl = document.createElement('button');
      buttonEl.className = 'morse-telegraph-btn';
      buttonEl.innerText = "전 송";
      buttonEl.disabled = false;

      wrapper.appendChild(topInfo);
      wrapper.appendChild(displayEl);
      wrapper.appendChild(inputEl);
      wrapper.appendChild(buttonEl);
      containerEl.appendChild(wrapper);

      updateDisplay();

      // Events
      buttonEl.addEventListener('mousedown', boundPressDown);
      buttonEl.addEventListener('touchstart', boundPressDown, {passive: false});
      window.addEventListener('mouseup', boundPressUp);
      window.addEventListener('touchend', boundPressUp, {passive: false});
    },

    clear(containerId) {
      if (letterTimeout) clearTimeout(letterTimeout);
      const container = document.getElementById(containerId);
      if (container) {
        container.innerHTML = '';
        container.style.display = 'none';
      }
      window.removeEventListener('mouseup', boundPressUp);
      window.removeEventListener('touchend', boundPressUp);
    },

    destroy() {
      this.clear('morse-area');
    }
  };
})();

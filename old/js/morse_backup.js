const MorsePuzzle = (() => {
  let onResolveCb = null;
  let containerEl = null;
  let displayEl = null;
  let inputEl = null;
  let buttonEl = null;
  
  const targetWord = "MARS";
  let currentSequence = "";
  let decodedWord = "";
  
  let pressStartTime = 0;
  let letterTimeout = null;
  
  const DOT_DURATION = 200; // ms under this is a dot, over is a dash

  // Target word and its morse representation
  const targetMorseArr = ['--', '.-', '.-.', '...']; // M, A, R, S

  // Web Audio API for actual beep sound
  let audioCtx = null;
  let oscillator = null;
  let gainNode = null;

  function playBeep() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      oscillator = audioCtx.createOscillator();
      gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.value = 600; // Classic morse pitch
      
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime); // Volume
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();
    } catch(e) {
      console.warn("Audio API not supported or blocked", e);
    }
  }

  function stopBeep() {
    if (oscillator && gainNode && audioCtx) {
      gainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.015); // fade out to prevent clicking
      oscillator.stop(audioCtx.currentTime + 0.05);
      oscillator = null;
    }
  }

  function updateDisplay() {
    if (!displayEl || !inputEl) return;
    
    // Show decoded word with placeholders
    let displayText = "";
    for (let i = 0; i < targetWord.length; i++) {
      if (i < decodedWord.length) {
        displayText += decodedWord[i] + " ";
      } else {
        displayText += "_ ";
      }
    }
    displayEl.innerText = displayText.trim();
    
    // Show current morse sequence (being typed)
    inputEl.innerText = currentSequence || " ";
  }

  function evaluateSequence() {
    if (currentSequence === "") return;
    if (decodedWord.length >= targetWord.length) return; // already done

    const currentTargetMorse = targetMorseArr[decodedWord.length];

    // Check if the current sequence is on the right track (prefix match)
    if (currentTargetMorse.startsWith(currentSequence)) {
      // It's a match so far!
      
      // Is it a complete match for the letter?
      if (currentSequence === currentTargetMorse) {
        decodedWord += targetWord[decodedWord.length];
        currentSequence = ""; // reset for next letter
        if(window.Sfx) window.Sfx.correct && window.Sfx.correct();
        
        // Check win
        if (decodedWord === targetWord) {
          if(buttonEl) buttonEl.disabled = true;
          if(window.Sfx) window.Sfx.fanfare && window.Sfx.fanfare();
          setTimeout(() => {
            if (onResolveCb) onResolveCb(true);
          }, 1000);
        }
      }
    } else {
      // Wrong sequence!
      currentSequence = ""; // reset only the current letter's sequence
      displayEl.classList.add('error-shake');
      setTimeout(() => displayEl.classList.remove('error-shake'), 400);
      if(window.Sfx) window.Sfx.wrong && window.Sfx.wrong();
    }
    
    updateDisplay();
  }

  function pressDown(e) {
    if (e) e.preventDefault();
    if (buttonEl.disabled) return;
    
    pressStartTime = Date.now();
    buttonEl.classList.add('pressed');
    
    playBeep(); // Start the actual beep sound!
  }

  function pressUp(e) {
    if (e) e.preventDefault();
    if (buttonEl.disabled || pressStartTime === 0) return;
    
    const duration = Date.now() - pressStartTime;
    pressStartTime = 0;
    buttonEl.classList.remove('pressed');
    
    stopBeep(); // Stop the beep sound!
    
    if (duration > 0) {
      if (duration < DOT_DURATION) {
        currentSequence += ".";
      } else {
        currentSequence += "-";
      }
      updateDisplay();
      
      // Immediately evaluate without waiting for a pause!
      evaluateSequence();
    }
  }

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

      // Setup UI
      const wrapper = document.createElement('div');
      wrapper.style.width = '100%';
      wrapper.style.background = 'rgba(0,0,0,0.5)';
      wrapper.style.borderRadius = '12px';
      wrapper.style.padding = '30px 20px';
      wrapper.style.display = 'flex';
      wrapper.style.flexDirection = 'column';
      wrapper.style.alignItems = 'center';
      wrapper.style.border = '1px solid var(--gborder)';

      // Hint & Cheat Sheet Container
      const topInfo = document.createElement('div');
      topInfo.style.width = '100%';
      topInfo.style.marginBottom = '20px';
      topInfo.style.textAlign = 'center';
      
      const missionText = document.createElement('p');
      missionText.innerHTML = "통신 복구를 위해 <b>화성(MARS)</b>을 모스 부호로 송신하십시오.";
      missionText.style.fontSize = '14px';
      missionText.style.color = '#ccc';
      missionText.style.marginBottom = '10px';
      missionText.style.wordBreak = 'keep-all';
      
      const toggleBtn = document.createElement('button');
      toggleBtn.innerText = "모스 부호표 보기 ▼";
      toggleBtn.className = "btn"; // using global btn class
      toggleBtn.style.fontSize = '12px';
      toggleBtn.style.padding = '4px 10px';
      toggleBtn.style.background = 'rgba(255,255,255,0.1)';
      
      const cheatSheet = document.createElement('div');
      cheatSheet.style.display = 'none';
      cheatSheet.style.marginTop = '15px';
      cheatSheet.style.padding = '15px';
      cheatSheet.style.background = 'rgba(0,0,0,0.6)';
      cheatSheet.style.borderRadius = '8px';
      cheatSheet.style.fontSize = '14px'; // Increased font size
      cheatSheet.style.color = '#ddd';
      
      // Use CSS Grid for perfect 6x4 alignment
      cheatSheet.style.display = 'none'; // Keep it hidden initially
      cheatSheet.style.gridTemplateColumns = 'repeat(6, 1fr)';
      cheatSheet.style.gap = '10px 5px';
      cheatSheet.style.textAlign = 'center';
      cheatSheet.style.justifyItems = 'center';
      
      const morseArray = [
        { l: 'A', m: '.-' }, { l: 'B', m: '-...' }, { l: 'C', m: '-.-.' }, { l: 'D', m: '-..' }, { l: 'E', m: '.' }, { l: 'F', m: '..-.' },
        { l: 'G', m: '--.' }, { l: 'H', m: '....' }, { l: 'I', m: '..' }, { l: 'J', m: '.---' }, { l: 'K', m: '-.-' }, { l: 'L', m: '.-..' },
        { l: 'M', m: '--' }, { l: 'N', m: '-.' }, { l: 'O', m: '---' }, { l: 'P', m: '.--.' }, { l: 'Q', m: '--.-' }, { l: 'R', m: '.-.' },
        { l: 'S', m: '...' }, { l: 'T', m: '-' }, { l: 'U', m: '..-' }, { l: 'V', m: '...-' }, { l: 'W', m: '.--' }, { l: 'X', m: '-..-' }
      ]; // Excluded Y, Z for 6x4 grid
      
      morseArray.forEach(item => {
        const cell = document.createElement('div');
        const isTarget = ['M', 'A', 'R', 'S'].includes(item.l);
        if (isTarget) {
          cell.style.color = 'var(--primary)';
          cell.style.fontWeight = 'bold';
        }
        cell.innerHTML = `${item.l}<br><span style="letter-spacing:1px;">${item.m}</span>`;
        cheatSheet.appendChild(cell);
      });

      toggleBtn.onclick = () => {
        if (cheatSheet.style.display === 'none') {
          cheatSheet.style.display = 'grid'; // show as grid
          toggleBtn.innerText = "모스 부호표 닫기 ▲";
        } else {
          cheatSheet.style.display = 'none';
          toggleBtn.innerText = "모스 부호표 보기 ▼";
        }
      };

      topInfo.appendChild(missionText);
      topInfo.appendChild(toggleBtn);
      topInfo.appendChild(cheatSheet);

      // Decoded Display
      displayEl = document.createElement('div');
      displayEl.style.fontSize = '32px';
      displayEl.style.fontWeight = 'bold';
      displayEl.style.letterSpacing = '8px';
      displayEl.style.color = 'var(--primary)';
      displayEl.style.minHeight = '40px';
      displayEl.style.transition = 'color 0.3s';
      
      // Morse Sequence Input Display
      inputEl = document.createElement('div');
      inputEl.style.fontSize = '24px';
      inputEl.style.color = '#fff';
      inputEl.style.minHeight = '30px';
      inputEl.style.letterSpacing = '4px';
      inputEl.style.marginTop = '10px';

      // Telegraph Button
      buttonEl = document.createElement('button');
      buttonEl.innerText = "전 송";
      buttonEl.style.width = '120px';
      buttonEl.style.height = '120px';
      buttonEl.style.borderRadius = '50%';
      buttonEl.style.border = '4px solid var(--primary)';
      buttonEl.style.background = 'transparent';
      buttonEl.style.color = 'var(--primary)';
      buttonEl.style.fontSize = '18px';
      buttonEl.style.fontWeight = 'bold';
      buttonEl.style.marginTop = '20px'; // reduced margin to fit cheat sheet
      buttonEl.style.cursor = 'pointer';
      buttonEl.style.userSelect = 'none';
      buttonEl.style.WebkitUserSelect = 'none';
      buttonEl.style.transition = 'all 0.1s';
      buttonEl.style.boxShadow = '0 0 15px rgba(0, 242, 254, 0.2)';

      // Style element for error animation
      const style = document.createElement('style');
      style.textContent = `
        @keyframes morseShake {
          0%, 100% { transform: translateX(0); color: var(--primary); }
          25% { transform: translateX(-5px); color: var(--accent); }
          50% { transform: translateX(5px); color: var(--accent); }
          75% { transform: translateX(-5px); color: var(--accent); }
        }
        .error-shake {
          animation: morseShake 0.4s ease-in-out;
        }
        button.pressed {
          background: rgba(0, 242, 254, 0.2) !important;
          transform: scale(0.95);
          box-shadow: 0 0 30px rgba(0, 242, 254, 0.5) !important;
        }
      `;
      wrapper.appendChild(style);

      wrapper.appendChild(topInfo);
      wrapper.appendChild(displayEl);
      wrapper.appendChild(inputEl);
      wrapper.appendChild(buttonEl);
      containerEl.appendChild(wrapper);

      updateDisplay();

      // Events
      buttonEl.addEventListener('mousedown', pressDown);
      buttonEl.addEventListener('touchstart', pressDown, {passive: false});
      
      window.addEventListener('mouseup', pressUp);
      window.addEventListener('touchend', pressUp, {passive: false});
    },
    clear(containerId) {
      if (letterTimeout) clearTimeout(letterTimeout);
      const container = document.getElementById(containerId);
      if (container) {
        container.innerHTML = '';
        container.style.display = 'none';
      }
      window.removeEventListener('mouseup', pressUp);
      window.removeEventListener('touchend', pressUp);
    }
  };
})();

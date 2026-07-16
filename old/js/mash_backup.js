const MashPuzzle = (() => {
  let onResolveCb = null;
  let containerEl = null;
  
  let phase = 1; 
  let meteorHealth = 100;
  const maxHealth = 100;
  
  let meteorEl;
  let earthEl;
  let infoTextEl;
  let debrisList = [];
  let isSolved = false;

  let currentDamageState = 0; // 0=100%, 1=70%, 2=40%

  function updateMeteorVisuals() {
    const p = meteorHealth / maxHealth;
    
    // Smooth scale shrinking
    const scale = 0.6 + (p * 0.6); // 1.2 at full, 0.6 at near death
    meteorEl.style.transform = `scale(${scale})`;
    
    let newState = 0;
    if (p <= 0.4) newState = 2;
    else if (p <= 0.7) newState = 1;
    
    // Add red glow and redness as it gets damaged
    const redGlow = 20 + (1-p)*80;
    const brightness = 1 + (1-p)*0.5; // brighter as it gets closer to breaking
    
    meteorEl.style.filter = `drop-shadow(0 0 ${redGlow}px rgba(255, ${p*100}, 0, 0.9)) brightness(${brightness}) sepia(${1-p}) hue-rotate(-50deg)`;
    
    // Chunk break effect!
    if (newState !== currentDamageState) {
      currentDamageState = newState;
      if (navigator.vibrate) navigator.vibrate(80);
      containerEl.classList.add('error-shake');
      setTimeout(() => containerEl.classList.remove('error-shake'), 200);
      
      if (newState === 1) {
        // 70% left: slice off edges
        meteorEl.style.clipPath = 'polygon(15% 10%, 85% 0%, 100% 55%, 80% 95%, 10% 100%, 0% 50%)';
      } else if (newState === 2) {
        // 40% left: jagged center chunk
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
    
    // Require ~30 taps
    meteorHealth -= 3.4; 
    if(navigator.vibrate) navigator.vibrate(20);
    if(window.Sfx) window.Sfx.tap && window.Sfx.tap();
    
    // Tap bump animation (squish then return to target scale)
    const p = Math.max(0, meteorHealth / maxHealth);
    const targetScale = 0.6 + (p * 0.6);
    meteorEl.style.transform = `scale(${targetScale * 0.8})`;
    setTimeout(() => {
      if (phase === 1 && meteorEl) meteorEl.style.transform = `scale(${targetScale})`;
    }, 50);
    
    // shake effect on container
    containerEl.classList.add('error-shake');
    setTimeout(() => containerEl.classList.remove('error-shake'), 100);

    if (meteorHealth <= 0) {
      explodeMeteor();
    } else {
      updateMeteorVisuals();
    }
  }

  function explodeMeteor() {
    phase = 2;
    if(navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 200]);
    if(window.Sfx) window.Sfx.fanfare && window.Sfx.fanfare();
    
    meteorEl.style.display = 'none';
    infoTextEl.innerText = "화면을 문지르거나 폰을 흔들어 잔해를 우주 밖으로 치우세요!";
    infoTextEl.style.color = "#f6d365";
    
    const rect = containerEl.getBoundingClientRect();
    
    // Set to 30 debris pieces
    const debrisCount = 30;
    for (let i = 0; i < debrisCount; i++) {
      const d = document.createElement('div');
      d.className = 'debris';
      
      const size = 15 + Math.random() * 35;
      d.style.width = `${size}px`;
      d.style.height = `${size}px`;
      // Use the newly generated meteor image for debris pieces!
      d.style.background = 'url("assets/meteor.webp") center/contain no-repeat';
      d.style.position = 'absolute';
      
      // Random rotation to make them look like different fragments
      const baseRotation = Math.random() * 360;
      d.style.transform = `rotate(${baseRotation}deg)`;
      
      // Random position around center
      const angle = Math.random() * Math.PI * 2;
      const radius = 10 + Math.random() * 120;
      const x = (rect.width/2) + Math.cos(angle)*radius - size/2;
      const y = (rect.height/2) + Math.sin(angle)*radius - size/2;
      
      d.style.left = `${x}px`;
      d.style.top = `${y}px`;
      d.style.boxShadow = '0 0 8px rgba(255, 50, 50, 0.4)';
      
      d.style.transition = 'transform 0.6s cubic-bezier(0.1, 0.8, 0.2, 1), opacity 0.6s ease-out';
      
      containerEl.appendChild(d);
      debrisList.push({ el: d, cleared: false });
    }
    
    // Bind sweep events
    containerEl.addEventListener('touchmove', handleSweep, {passive: false});
    containerEl.addEventListener('mousemove', handleSweep);
    
    // Request permission for DeviceMotion if needed (iOS 13+), or just bind it
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
       window.addEventListener('devicemotion', handleShake);
    } else {
       window.addEventListener('devicemotion', handleShake);
    }
  }

  function sweepDebris(debrisObj, vx, vy) {
    if (debrisObj.cleared) return;
    debrisObj.cleared = true;
    const d = debrisObj.el;
    
    // animate flying off
    d.style.transform = `translate(${vx * 800}px, ${vy * 800}px) rotate(${Math.random()*720}deg) scale(0.5)`;
    d.style.opacity = '0';
    
    if(navigator.vibrate) navigator.vibrate(10);
    
    setTimeout(() => {
      if(d.parentElement) d.parentElement.removeChild(d);
    }, 600);
    
    checkPhase2Win();
  }

  function handleSweep(e) {
    if (phase !== 2 || isSolved) return;
    if (e.cancelable) e.preventDefault(); // prevent scrolling while rubbing
    
    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    const rect = containerEl.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    debrisList.forEach(deb => {
      if (deb.cleared) return;
      const dRect = deb.el.getBoundingClientRect();
      const dx = clientX - (dRect.left + dRect.width/2);
      const dy = clientY - (dRect.top + dRect.height/2);
      const dist = Math.sqrt(dx*dx + dy*dy);
      
      // reduced sweep radius so user has to rub more precisely
      if (dist < 35) { 
        // push away from sweep direction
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
    // gravity is ~9.8. So > 25 is a good shake
    if (force > 25) {
      const uncleared = debrisList.filter(d => !d.cleared);
      if (uncleared.length > 0) {
        // Clear 1 debris piece with 30% probability per motion frame
        // This makes 30 debris take roughly 2-3 seconds of constant shaking to clear completely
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
      earthEl.style.opacity = '1';
      earthEl.style.transform = 'scale(1.2)';
      
      containerEl.removeEventListener('touchmove', handleSweep);
      containerEl.removeEventListener('mousemove', handleSweep);
      window.removeEventListener('devicemotion', handleShake);
      
      if(window.Sfx) window.Sfx.correct && window.Sfx.correct();
      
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
      
      containerEl = document.getElementById(containerId);
      containerEl.innerHTML = '';
      containerEl.style.display = 'flex';
      containerEl.style.flexDirection = 'column';
      containerEl.style.alignItems = 'center';
      containerEl.style.justifyContent = 'center';
      containerEl.style.gap = '20px';
      containerEl.style.width = '100%';
      containerEl.style.height = '450px';
      containerEl.style.position = 'relative';
      containerEl.style.overflow = 'hidden';
      // Update container to use the generated space background
      containerEl.style.background = 'url("assets/space_bg.webp") center/cover no-repeat';
      containerEl.style.borderRadius = '12px';
      containerEl.style.border = '1px solid var(--gborder)';

      // Add some pure CSS stars moving towards user (warp effect)
      for(let i=0; i<40; i++) {
        const star = document.createElement('div');
        star.style.position = 'absolute';
        star.style.width = '2px';
        star.style.height = '2px';
        star.style.background = '#fff';
        star.style.borderRadius = '50%';
        star.style.left = `${Math.random()*100}%`;
        star.style.top = `${Math.random()*100}%`;
        const delay = Math.random() * 2;
        star.style.animation = `starMove 2s infinite linear ${delay}s`;
        containerEl.appendChild(star);
      }

      infoTextEl = document.createElement('div');
      infoTextEl.style.fontSize = '16px';
      infoTextEl.style.fontWeight = 'bold';
      infoTextEl.style.textAlign = 'center';
      infoTextEl.style.zIndex = '10';
      infoTextEl.style.marginTop = '20px';
      infoTextEl.style.position = 'absolute';
      infoTextEl.style.top = '10px';
      infoTextEl.style.padding = '0 20px';
      infoTextEl.style.wordBreak = 'keep-all';
      
      meteorEl = document.createElement('div');
      meteorEl.style.width = '180px';
      meteorEl.style.height = '180px';
      // Use the newly generated meteor image
      meteorEl.style.background = 'url("assets/meteor.webp") center/contain no-repeat';
      meteorEl.style.filter = 'drop-shadow(0 0 30px rgba(255, 50, 0, 0.8))';
      meteorEl.style.cursor = 'pointer';
      meteorEl.style.userSelect = 'none';
      meteorEl.style.WebkitUserSelect = 'none';
      meteorEl.style.transition = 'transform 0.1s, filter 0.2s';
      meteorEl.style.position = 'absolute';
      meteorEl.style.top = '35%';
      
      // Events
      meteorEl.addEventListener('mousedown', handleMeteorTap);
      meteorEl.addEventListener('touchstart', handleMeteorTap, {passive: false});
      
      containerEl.appendChild(meteorEl);
      containerEl.appendChild(infoTextEl);

      // Add style for stars
      const style = document.createElement('style');
      style.textContent = `
        @keyframes starMove {
          0% { transform: scale(1) translateZ(0); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: scale(5) translateZ(0); opacity: 0; }
        }
      `;
      containerEl.appendChild(style);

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
      }
    }
  };
})();

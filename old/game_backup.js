/* ═══════════════════════════════════════════════
   GAME
═══════════════════════════════════════════════ */
const Game = (() => {
      const KEY = 'doggy_v3';
      const TOTAL = 10;
      let S, tick, pending;

      /* helpers */
      const ms = () => DB.stages[S.si].missions[S.mi];
      const save = () => localStorage.setItem(KEY, JSON.stringify(S));
      const nuke = () => localStorage.removeItem(KEY);
      function elapsed() { return Date.now() - S.t0; }
      function fmtTime(v) {
        const m = Math.floor(v / 60000), s = Math.floor((v % 60000) / 1000);
        return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      }
      function totalDone() {
        let n = 0;
        for (let i = 0; i < S.si; i++) n += DB.stages[i].missions.length;
        return n + S.mi;
      }

      /* timer */
      function startTick() {
        if (tick) clearInterval(tick);
        tick = setInterval(() => {
          document.getElementById('hud-timer').textContent = fmtTime(elapsed());
        }, 1000);
      }

      /* ── story (deprecated, now using Dialogue module) ── */

      /* ── quiz ── */
      function showQuiz(mission) {
        const monitor = document.getElementById('mission-monitor');
        /* System HUD fallback or image */
        monitor.innerHTML = '';
        setBg(monitor, mission.imgSolving, S.si);
        setMonitorGlow(monitor, S.si);

        document.getElementById('m-badge').textContent = 'M' + String(mission.id).padStart(2, '0');
        document.getElementById('m-title').textContent = mission.log;
        document.getElementById('mission-q').textContent = mission.q;
        document.getElementById('guide-msg').textContent = mission.guide;

        const ca = document.getElementById('choice-area');
        const ta = document.getElementById('text-area');
        const circuitArea = document.getElementById('circuit-area');
        const lineArea = document.getElementById('line-area');
        const morseArea = document.getElementById('morse-area');
        const mashArea = document.getElementById('mash-area');
        const sub = document.getElementById('btn-submit');
        const inp = document.getElementById('m-input');

        // Hide all areas first
        [ca, ta, circuitArea, lineArea, morseArea, mashArea].forEach(el => {
          if (el) el.style.display = 'none';
        });
        sub.style.display = 'none';
        
        // Clear modules
        if (window.CircuitPuzzle) CircuitPuzzle.clear('circuit-area');
        if (window.LinePuzzle) LinePuzzle.clear('line-area');
        if (window.MorsePuzzle) MorsePuzzle.clear('morse-area');
        if (window.MashPuzzle) MashPuzzle.clear('mash-area');

        switch (mission.type) {
          case 'choice':
            ca.style.display = 'flex';
            ca.innerHTML = '';
            delete ca.dataset.locked;
            mission.opts.forEach((opt, i) => {
              const b = document.createElement('button');
              b.className = 'opt';
              b.innerHTML = `<span class="opt-n">${i + 1}</span><span>${opt}</span>`;
              b.addEventListener('click', () => {
                if (ca.dataset.locked) return;
                ca.dataset.locked = '1';
                Sfx.tap();
                confirm_(opt, () => resolve(i === mission.ans, b), () => { delete ca.dataset.locked; });
              });
              ca.appendChild(b);
            });
            break;

          case 'circuit':
            circuitArea.style.display = 'flex';
            if (window.CircuitPuzzle) {
              CircuitPuzzle.init('circuit-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'line':
            lineArea.style.display = 'flex';
            if (window.LinePuzzle) {
              LinePuzzle.init('line-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'morse':
            morseArea.style.display = 'flex';
            if (window.MorsePuzzle) {
              MorsePuzzle.init('morse-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'mash':
            mashArea.style.display = 'flex';
            if (window.MashPuzzle) {
              MashPuzzle.init('mash-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'text':
          default:
            ta.style.display = 'flex';
            sub.style.display = 'block';
            inp.value = '';
            inp.className = 'field';

            const doSubmit = () => {
              const v = inp.value.trim();
              if (!v) return;
              Sfx.tap();
              confirm_(v, () => {
                const ok = v.replace(/\s/g, '').toLowerCase() === mission.ans.replace(/\s/g, '').toLowerCase();
                inp.className = 'field ' + (ok ? 'ok' : 'bad');
                resolve(ok);
              }, () => { });
            };

            sub.onclick = doSubmit;
            inp.onkeydown = e => { if (e.key === 'Enter') doSubmit(); };
            break;
        }
        
        UI.setProgress(totalDone(), TOTAL);
        save();

        // Small delay before showing screen to let image transition start
        setTimeout(() => {
          UI.show('screen-mission');
        }, 50);
      }

      /* ── confirm overlay ── */
      function confirm_(ansText, onOk, onCancel) {
        // Dismiss mobile keyboard
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        document.getElementById('confirm-ans').textContent = ansText;
        UI.openOv('ov-confirm');
        pending = { onOk, onCancel };
      }

      /* ── resolve answer ── */
      function resolve(correct, btn) {
        UI.closeOv('ov-confirm');
        if (correct) {
          if (btn) btn.classList.add('correct');
          Sfx.correct();
          setTimeout(() => { S.step = 'solved'; save(); render(); }, 700);
        } else {
          if (btn) btn.classList.add('wrong');
          Sfx.wrong();
          UI.shake('app');
          hardcoreReset();
        }
      }

      /* ── hardcore reset ── */
      function hardcoreReset() {
        UI.openOv('ov-restart');
        let n = 3;
        document.getElementById('restart-count').textContent = n;
        const t = setInterval(() => {
          document.getElementById('restart-count').textContent = --n;
          if (n <= 0) {
            clearInterval(t);
            UI.closeOv('ov-restart');
            S.mi = 0; S.step = 'before'; S.attempts++;
            UI.setProgress(totalDone(), TOTAL);
            save();
            render();
          }
        }, 1000);
      }

      /* ── advance ── */
      function advance() {
        S.mi++;
        S.step = 'before';
        if (S.mi >= DB.stages[S.si].missions.length) {
          S.si++;
          S.mi = 0;
          if (S.si >= DB.stages.length) { 
            S.step = 'epilogue'; 
            save(); render(); return; 
          }
          Sfx.fanfare();
        }
        save();
        render();
      }

      /* ── render ── */
      function render() {
        if (S.step === 'prologue') {
          Dialogue.play(DB.prologue, 'assets/scene_prologue.png', () => { S.step = 'before'; save(); render(); });
          return;
        }
        if (S.step === 'interlude') {
          Dialogue.play(DB.interlude, 'assets/scene_interlude.webp', () => { advance(); });
          return;
        }
        if (S.step === 'epilogue') {
          Dialogue.play(DB.epilogue, 'assets/scene_epilogue.webp', () => { end(); });
          return;
        }

        const m = ms();
        if (S.step === 'before') {
          Dialogue.play(m.storyBefore, m.imgBefore, () => { S.step = 'arrive'; save(); render(); });
        }
        else if (S.step === 'arrive') {
          if (m.targetLocation) {
            Dialogue.requireArrival(m.targetLocation, () => { S.step = 'quiz'; save(); render(); });
          } else {
            S.step = 'quiz'; save(); render();
          }
        }
        else if (S.step === 'quiz') {
          showQuiz(m);
        }
        else if (S.step === 'solved') {
          Dialogue.play(m.storySolved, m.imgSolved, () => {
            // M10 완료 시 휴게실 컷신으로 점프
            if (S.si === 2 && S.mi === 4) {
              S.step = 'interlude'; save(); render();
            } else {
              advance();
            }
          });
        }
      }

      /* ── ending ── */
      function end() {
        clearInterval(tick);
        nuke();
        UI.hideHUD();

        const elapsed_ms = elapsed();
        const mins = Math.floor(elapsed_ms / 60000);
        let msg;

        if (mins < 10 && S.attempts === 1) {
          msg = '완벽한 수호! 단번에 클리어. 진정한 도기 탐정입니다!';
        } else if (mins < 15 && S.attempts <= 2) {
          msg = '훌륭한 수호! 빠르고 정확하게 임무를 완수했습니다.';
        } else if (mins < 25 && S.attempts <= 4) {
          msg = '성공적인 수호! 지구는 안전합니다. 다음엔 더 빠르게!';
        } else {
          msg = '임무 완수! 포기하지 않는 탐정 정신이 지구를 구했습니다.';
        }

        const now = new Date();
        const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        // 결과 데이터 구성
        const resultData = {
          nick: S.nick,
          time: fmtTime(elapsed_ms),
          attempts: S.attempts + '회',
          msg: msg,
          date: dateStr
        };

        // 로컬 스토리지에 클리어 정보 저장
        localStorage.setItem(KEY + '_cleared', '1');
        localStorage.setItem(KEY + '_result', JSON.stringify(resultData));

        renderResult(resultData);
        UI.show('screen-ending');
        fireConfetti();
        Sfx.fanfare();
      }

      function renderResult(data) {
        document.getElementById('res-nick').textContent = data.nick;
        document.getElementById('res-time').textContent = data.time;
        document.getElementById('res-attempts').textContent = data.attempts;
        document.getElementById('grade-msg').textContent = data.msg;
        document.getElementById('res-date').textContent = data.date;
      }


      function fireConfetti() {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };

        function randomInRange(min, max) {
          return Math.random() * (max - min) + min;
        }

        const interval = setInterval(function () {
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

      async function saveCertificate() {
        const area = document.getElementById('cert-area');
        const resNick = document.getElementById('res-nick');
        const name = (resNick ? resNick.textContent : 'Explorer') || 'Explorer';
        const btnSave = document.getElementById('btn-save-image');

        if (!area || !btnSave) return;

        const originalText = btnSave.innerText;
        btnSave.innerText = "⏳ 이미지 저장 중...";
        btnSave.disabled = true;
        btnSave.style.opacity = '0.5'; // 버튼이 사진에 방해되지 않도록 투명도 조절

        try {
          const canvas = await html2canvas(area, {
            scale: 2,
            useCORS: true,
            backgroundColor: '#ffffff',
            logging: false // 불필요한 로그 제거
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
      }



      function preloadImages() {
        const urls = new Set();
        urls.add(DB.prologue.img);
        DB.stages.forEach(s => {
          s.missions.forEach(m => {
            if (m.imgBefore) urls.add(m.imgBefore);
            if (m.imgSolving) urls.add(m.imgSolving);
            if (m.imgSolved) urls.add(m.imgSolved);
          });
        });
        // Ending assets
        urls.add('assets/logo_cert.webp');
        urls.add('assets/caeti_explorer.webp');

        urls.forEach(u => {
          const img = new Image();
          img.src = u;
        });
        console.log(`Preloading ${urls.size} assets...`);
      }

      /* ── public ── */
      return {
        init() {
          Starfield.init();
          // preloadImages(); // 주석 처리: 아직 에셋이 없으므로 404 방지

          /* start button */
          document.getElementById('btn-start').addEventListener('click', () => {
            const nick = document.getElementById('nick').value.trim();
            if (!nick) { document.getElementById('nick').focus(); return; }
            Sfx.tap();
            S = { nick, si: 0, mi: 0, step: 'prologue', t0: Date.now(), hints: 0, attempts: 1 };
            save();
            UI.showHUD();
            startTick();
            render();
          });
          document.getElementById('nick').addEventListener('keydown', e => {
            if (e.key === 'Enter') document.getElementById('btn-start').click();
          });



          /* confirm overlay */
          document.getElementById('btn-ok').addEventListener('click', () => {
            if (pending) { const p = pending; pending = null; p.onOk(); }
          });
          document.getElementById('btn-cancel').addEventListener('click', () => {
            UI.closeOv('ov-confirm');
            if (pending) { const p = pending; pending = null; p.onCancel(); }
          });

          /* save image */
          document.getElementById('btn-save-image').addEventListener('click', saveCertificate);

          // 클리어 기록 확인 (결과 화면 바로 가기)
          const cleared = localStorage.getItem(KEY + '_cleared');
          const resultRaw = localStorage.getItem(KEY + '_result');
          if (cleared && resultRaw) {
            try {
              const res = JSON.parse(resultRaw);
              renderResult(res);
              UI.show('screen-ending');
              return;
            } catch (e) { console.error("Result load fail", e); }
          }

          /* resume save? */
          const raw = localStorage.getItem(KEY);
          if (raw) {
            try {
              const d = JSON.parse(raw);
              if (confirm(`${d.nick} 탐정님, 이전 기록이 있습니다. 이어하시겠습니까?`)) {
                S = d;
                UI.showHUD();
                startTick();
                render();
                return;
              }
            } catch (e) { localStorage.removeItem(KEY); }
          }

          // No save — show intro
          UI.show('screen-intro');
        }

      };
    })();

window.addEventListener('load', () => Game.init());

/* ═══════════════════════════════════════════════
   GAME — 메인 게임 흐름 제어
   [REFACTOR] 하드코어 리셋/확인 오버레이 제거
   — 오답 시 같은 문제 재시도 (구역 초기화 없음)
═══════════════════════════════════════════════ */
const Game = (() => {
      const TOTAL = DB.stages.reduce((sum, s) => sum + s.missions.length, 0);
      let S;

      /* ── Helper Functions (유틸리티) ── */
      // 현재 미션 객체 반환
      const ms = () => DB.stages[S.si].missions[S.mi];
      
      // 현재까지 완료한 총 미션 수 계산 (진행률 표시용)
      function totalDone() {
        let n = 0;
        for (let i = 0; i < S.si; i++) n += DB.stages[i].missions.length;
        return n + S.mi;
      }

      function setMonitorGlow(el, stageIndex) {
        if (!el) return;
        const conf = CONFIG.STAGE_COLORS[stageIndex] || CONFIG.STAGE_COLORS[0];
        el.style.boxShadow = `0 0 20px ${conf.glow}, inset 0 0 20px ${conf.glow}`;
        el.style.borderColor = conf.border;
      }

      /* ── Quiz Manager (문제 표시) ── */
      function showQuiz(mission) {
        const monitor = document.getElementById('mission-monitor');
        monitor.innerHTML = '';
        ImageLoader.applyBg(monitor, mission.imgSolving, mission.promptSolving || mission.guide, S.si);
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
        if (typeof CircuitPuzzle !== 'undefined') CircuitPuzzle.clear('circuit-area');
        if (typeof LinePuzzle !== 'undefined') LinePuzzle.clear('line-area');
        if (typeof MorsePuzzle !== 'undefined') MorsePuzzle.clear('morse-area');
        if (typeof MashPuzzle !== 'undefined') MashPuzzle.clear('mash-area');
        
        // Toggle puzzle layout mode
        const isPuzzle = ['circuit', 'line', 'morse', 'mash'].includes(mission.type);
        const splitLayout = document.querySelector('.split-layout');
        if (isPuzzle) {
          splitLayout.classList.add('puzzle-mode');
        } else {
          splitLayout.classList.remove('puzzle-mode');
        }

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
                Sfx.tap();
                resolve(i === mission.ans, b, ca);
              });
              ca.appendChild(b);
            });
            break;

          case 'circuit':
            circuitArea.style.display = 'flex';
            if (typeof CircuitPuzzle !== 'undefined') {
              CircuitPuzzle.init('circuit-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'line':
            lineArea.style.display = 'flex';
            if (typeof LinePuzzle !== 'undefined') {
              LinePuzzle.init('line-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'morse':
            morseArea.style.display = 'flex';
            if (typeof MorsePuzzle !== 'undefined') {
              MorsePuzzle.init('morse-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'mash':
            mashArea.style.display = 'flex';
            if (typeof MashPuzzle !== 'undefined') {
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
              // Dismiss mobile keyboard
              if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
              const ok = v.replace(/\s/g, '').toLowerCase() === mission.ans.replace(/\s/g, '').toLowerCase();
              inp.className = 'field ' + (ok ? 'ok' : 'bad');
              resolve(ok);
            };

            sub.onclick = doSubmit;
            inp.onkeydown = e => { if (e.key === 'Enter') doSubmit(); };
            break;
        }
        
        UI.setProgress(totalDone(), TOTAL);
        SaveSystem.save(S);

        // Small delay before showing screen to let image transition start
        setTimeout(() => {
          UI.show('screen-mission');
        }, 50);
      }

      /* ── Answer Resolution (정답/오답 처리) ── */
      function resolve(correct, btn, choiceArea) {
        if (correct) {
          if (btn) btn.classList.add('correct');
          if (choiceArea) choiceArea.dataset.locked = '1';
          Sfx.correct();
          
          const isPuzzle = ['circuit', 'line', 'morse', 'mash'].includes(mission.type);
          if (isPuzzle) {
            const overlay = document.getElementById('success-overlay');
            if (overlay) {
              const texts = {
                'circuit': { title: 'CIRCUIT CONNECTED', sub: '마그마 회로 연결 완료' },
                'line': { title: 'CONSTELLATION RESTORED', sub: '별자리 복원 완료' },
                'morse': { title: 'SIGNAL DECRYPTED', sub: '비밀 신호 해독 완료' },
                'mash': { title: 'OMEGA SHIELD ACTIVE', sub: '오메가 코어 가동 완료' }
              }[mission.type] || { title: 'DECISION SOLVED', sub: '데이터 동기화 완료' };

              overlay.querySelector('.success-title').textContent = texts.title;
              overlay.querySelector('.success-sub').textContent = texts.sub;

              overlay.style.display = 'flex';
              overlay.offsetWidth;
              overlay.classList.add('active');
              
              setTimeout(() => {
                overlay.classList.remove('active');
                setTimeout(() => {
                  overlay.style.display = 'none';
                }, 250);
              }, 1000);
            }
            setTimeout(() => { S.step = 'solved'; SaveSystem.save(S); render(); }, 1100);
          } else {
            setTimeout(() => { S.step = 'solved'; SaveSystem.save(S); render(); }, 700);
          }
        } else {
          if (btn) {
            btn.classList.add('wrong');
            // 오답 버튼 잠시 후 리셋 (재시도 가능)
            setTimeout(() => { btn.classList.remove('wrong'); }, 600);
          }
          Sfx.wrong();
          UI.shake('app');
          // 재시도: 아무 것도 초기화하지 않고 같은 문제 유지
        }
      }

      /* ── Advance (다음 단계/미션으로 이동) ── */
      function advance() {
        S.mi++;
        S.step = 'before';
        if (S.mi >= DB.stages[S.si].missions.length) {
          S.si++;
          S.mi = 0;
          if (S.si >= DB.stages.length) { 
            S.step = 'epilogue'; 
            SaveSystem.save(S); render(); return; 
          }
          Sfx.fanfare();
        }
        SaveSystem.save(S);
        render();
      }

      /* ── Render Engine (화면 상태 갱신) ── */
      function render() {
        if (S.step === 'prologue') {
          Dialogue.play(DB.prologue, () => { S.step = 'before'; SaveSystem.save(S); render(); });
          return;
        }
        if (S.step === 'interlude') {
          Dialogue.play(DB.interlude, () => { advance(); });
          return;
        }
        if (S.step === 'epilogue') {
          Dialogue.play(DB.epilogue, () => { end(); });
          return;
        }

        const m = ms();
        if (S.step === 'before') {
          Dialogue.play(m.storyBefore, () => { S.step = 'arrive'; SaveSystem.save(S); render(); });
        }
        else if (S.step === 'arrive') {
          if (m.targetLocation) {
            Dialogue.requireArrival(m.targetLocation, () => { S.step = 'quiz'; SaveSystem.save(S); render(); });
          } else {
            S.step = 'quiz'; SaveSystem.save(S); render();
          }
        }
        else if (S.step === 'quiz') {
          showQuiz(m);
        }
        else if (S.step === 'solved') {
          Dialogue.play(m.storySolved, () => {
            const currentMission = DB.stages[S.si].missions[S.mi];
            if (currentMission.id === CONFIG.INTERLUDE_AFTER_MISSION) {
              S.step = 'interlude'; SaveSystem.save(S); render();
            } else {
              advance();
            }
          });
        }
      }

      /* ── Ending Sequence (에필로그 및 인증서) ── */
      function end() {
        Timer.stop();
        SaveSystem.clear();
        UI.hideHUD();

        const elapsed_ms = Timer.elapsed(S.t0);
        const resultData = Certificate.buildResultData(S.nick, elapsed_ms);

        SaveSystem.saveClearResult(resultData);

        Certificate.render(resultData);
        UI.show('screen-ending');
        Certificate.fireConfetti();
        Sfx.fanfare();
      }

      function preloadImages() {
        const names = new Set();
        const collectBg = (arr) => { if(arr) arr.forEach(l => { if(l.bg) names.add(l.bg); }); };
        collectBg(DB.prologue);
        collectBg(DB.interlude);
        collectBg(DB.epilogue);
        DB.stages.forEach(s => {
          s.missions.forEach(m => {
            ['imgBefore', 'imgSolving', 'imgSolved'].forEach(k => {
              if (m[k]) names.add(m[k]);
            });
            collectBg(m.storyBefore);
            collectBg(m.storySolved);
          });
        });
        names.forEach(n => ImageLoader.tryLoad(n, ()=>{}, ()=>{}));
      }

      /* ── public ── */
      return {
        init() {
          // 버전 체크: 구버전 세이브 데이터 정리
          const ver = localStorage.getItem('doggy_version');
          if (ver !== '4') {
            localStorage.removeItem(CONFIG.SAVE_KEY);
            localStorage.removeItem(CONFIG.SAVE_KEY + '_cleared');
            localStorage.removeItem(CONFIG.SAVE_KEY + '_result');
            localStorage.setItem('doggy_version', '4');
          }

          Starfield.init();
          preloadImages();

          /* start button */
          document.getElementById('btn-start').addEventListener('click', () => {
            const nick = document.getElementById('nick').value.trim();
            if (!nick) { document.getElementById('nick').focus(); return; }
            Sfx.tap();
            S = { nick, si: 0, mi: 0, step: 'prologue', t0: Date.now(), hints: 0 };
            SaveSystem.save(S);
            UI.showHUD();
            Timer.start(S.t0);
            render();
          });
          document.getElementById('nick').addEventListener('keydown', e => {
            if (e.key === 'Enter') document.getElementById('btn-start').click();
          });

          /* save image */
          document.getElementById('btn-save-image').addEventListener('click', () => Certificate.saveAsImage());

          // 클리어 기록 확인 (결과 화면 바로 가기)
          const clearResult = SaveSystem.loadClearResult();
          if (clearResult) {
            Certificate.render(clearResult);
            UI.show('screen-ending');
            return;
          }

          /* resume save? */
          const saved = SaveSystem.load();
          if (saved) {
            if (confirm(`${saved.nick} 탐정님, 이전 기록이 있습니다. 이어하시겠습니까?`)) {
              S = saved;
              UI.showHUD();
              Timer.start(S.t0);
              render();
              return;
            }
          }

          // No save — show intro
          UI.show('screen-intro');
        }

      };
    })();

window.addEventListener('load', () => Game.init());

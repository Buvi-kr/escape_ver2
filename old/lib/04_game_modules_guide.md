# 🎮 게임 모듈 배치 & 최적화 가이드

> 4개 미니게임 모듈의 구조 분석, 배치 개선, 성능 최적화  
> 검토 일시: 2026-06-09

---

## 📊 현재 게임 모듈 현황

### 모듈별 분석

| 모듈 | 파일 | 줄수 | CSS | 미션 ID | 문제점 |
|------|------|------|-----|---------|--------|
| CircuitPuzzle | circuit.js | 155줄 | ✅ circuit.css (122줄) | M05 | 이벤트 클린업 없음 |
| LinePuzzle | line.js | 291줄 | ❌ 없음 (Canvas) | M08 | resize 이벤트 누적 |
| MorsePuzzle | morse.js | 321줄 | ❌ 인라인 (~80줄) | M10 | AudioContext 중복 생성 |
| MashPuzzle | mash.js | 331줄 | ❌ 인라인 (~60줄) | M14 | earthEl 미생성, iOS 흔들기 |

### 의존성 그래프

```
game.js
├── DB (데이터)
├── UI (화면 전환)
├── Sfx (효과음)
├── Dialogue (대화)
└── 미니게임 모듈
    ├── CircuitPuzzle ← Sfx (직접 사용)
    ├── LinePuzzle    ← Sfx (window.Sfx 체크)
    ├── MorsePuzzle   ← Sfx (window.Sfx 체크), 자체 AudioContext
    └── MashPuzzle    ← Sfx (window.Sfx 체크), DeviceMotion API
```

---

## 🏗️ 게임 모듈 통합 인터페이스

### 표준 인터페이스 정의

모든 미니게임 모듈이 동일한 API를 노출하도록 통일:

```javascript
/**
 * @interface GameModule
 * 
 * @method init(containerId, missionData, onResolve)
 *   - containerId: string — DOM 컨테이너 ID
 *   - missionData: object — DB의 미션 객체
 *   - onResolve: function(boolean) — 정답/오답 콜백
 * 
 * @method clear(containerId)
 *   - 컨테이너 비우기 + 스타일 리셋
 * 
 * @method destroy()
 *   - 모든 이벤트 리스너 제거
 *   - 타이머/인터벌 정리
 *   - AudioContext 정리
 */
```

### game.js 통합 레지스트리

```javascript
// 모듈 레지스트리 (game.js 내)
const PUZZLE_MODULES = {
  circuit: window.CircuitPuzzle,
  line:    window.LinePuzzle,
  morse:   window.MorsePuzzle,
  mash:    window.MashPuzzle
};

// showQuiz() 내 통합 처리
function showQuiz(mission) {
  // ... (공통 초기화)

  const module = PUZZLE_MODULES[mission.type];
  if (module) {
    const area = document.getElementById(`${mission.type}-area`);
    area.style.display = 'flex';
    module.init(`${mission.type}-area`, mission, (correct) => resolve(correct));
  } else if (mission.type === 'choice') {
    // ... 선택지 로직
  } else {
    // ... 텍스트 입력 로직
  }
}
```

---

## 📐 모듈별 상세 개선 사항

### 1. CircuitPuzzle (circuit.js) — 파이프 연결

#### 현재 강점 ✅
- CSS가 별도 파일로 잘 분리됨
- 깔끔한 그리드 시스템
- 실시간 연결 상태 표시

#### 개선 필요 🔧

**A. `destroy()` 메서드 추가**
```javascript
// 현재: 이벤트 정리 없음
// 추가:
destroy() {
  // CircuitPuzzle은 DOM 이벤트만 사용하므로
  // clear()에서 innerHTML=''로 충분히 정리됨
  // 하지만 명시적 destroy 추가
}
```

**B. 초기 그리드 랜덤화 옵션**
```javascript
// 현재: 항상 같은 퍼즐
const initialGrid = [
  { type: 'straight', rot: 0 }, ...
];

// 개선: 솔루션에서 역으로 셔플
function generatePuzzle(difficulty) {
  // 정답 상태에서 각 타일을 1-3번 랜덤 회전
  const solution = [...solutionGrid];
  return solution.map(cell => ({
    ...cell,
    rot: (cell.rot + Math.floor(Math.random() * 3) + 1) % 4
  }));
}
```

---

### 2. LinePuzzle (line.js) — 선 잇기

#### 현재 강점 ✅
- Canvas 기반으로 부드러운 드래그
- 백트래킹 지원
- 다른 경로와의 충돌 처리

#### 개선 필요 🔧

**A. resize 이벤트 누적 방지**
```javascript
// 현재: init()마다 새 리스너 추가, clear()에서 제거
// 문제: 같은 함수 참조여서 제거는 되지만, 안전하지 않음

// 개선: AbortController 사용
let abortController = null;

init(containerId, ...) {
  if (abortController) abortController.abort();
  abortController = new AbortController();
  
  window.addEventListener('resize', resize, { signal: abortController.signal });
  canvas.addEventListener('mousedown', down, { signal: abortController.signal });
  // ...
},

destroy() {
  if (abortController) {
    abortController.abort();
    abortController = null;
  }
}
```

**B. 터치 영역 확대 (모바일 UX)**
```javascript
// 현재 셀 크기가 약 58px (350/6)
// 모바일에서 정확한 터치가 어려울 수 있음

// 셀 중앙 기준 판정으로 변경
function getCellFromPos(x, y) {
  const c = Math.floor(x / cellSize);
  const r = Math.floor(y / cellSize);
  // 셀 경계에서의 오터치 방지
  const cx = (c + 0.5) * cellSize;
  const cy = (r + 0.5) * cellSize;
  const dist = Math.sqrt((x-cx)**2 + (y-cy)**2);
  if (dist > cellSize * 0.7) return null; // 너무 경계에 가까우면 무시
  if (c >= 0 && c < COLS && r >= 0 && r < ROWS) return { c, r };
  return null;
}
```

---

### 3. MorsePuzzle (morse.js) — 모스 부호

#### 현재 강점 ✅
- 프리픽스 매칭으로 즉시 피드백
- 모스 부호표 토글 UI
- Web Audio 비프음

#### 개선 필요 🔧

**A. AudioContext 중복 생성 방지**
```javascript
// 현재: 모듈 자체 AudioContext + Sfx의 AudioContext = 2개
// 개선: Sfx의 AudioContext 재사용

function playBeep() {
  try {
    if (!audioCtx) {
      // Sfx에서 AudioContext를 공유받거나, 하나만 생성
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    // ...
  }
}
```

**B. 인라인 스타일 → CSS 전환**

`css/modules/morse.css` 생성:
```css
.morse-wrapper { ... }
.morse-display { ... }
.morse-input-display { ... }
.morse-telegraph-btn { ... }
.morse-telegraph-btn.pressed { ... }
.morse-cheat-sheet { ... }
.morse-cheat-cell { ... }
.morse-cheat-cell.target { ... }
.morse-error-shake { ... }
```

이렇게 하면 morse.js에서 **~80줄의 스타일 코드 제거** 가능.

**C. 햅틱 피드백 추가**
```javascript
function pressDown(e) {
  // ...
  if (navigator.vibrate) navigator.vibrate(10); // 터치 피드백
  playBeep();
}
```

---

### 4. MashPuzzle (mash.js) — 운석 파괴

#### 현재 강점 ✅
- 2페이즈 구조 (연타 → 잔해 제거)
- clip-path 기반 운석 파괴 시각 효과
- DeviceMotion 흔들기 지원

#### 개선 필요 🔧

**A. earthEl 생성 (Critical)**
위 03_bugfix_guide.md 참조.

**B. iOS DeviceMotion 권한 (Critical)**
위 03_bugfix_guide.md 참조.

**C. 인라인 스타일 → CSS 전환**

`css/modules/mash.css` 생성:
```css
.mash-container {
  position: relative;
  overflow: hidden;
  background: url("../assets/space_bg.webp") center/cover no-repeat;
  border-radius: 12px;
  border: 1px solid var(--gborder);
  width: 100%;
  height: 450px;
}

.mash-info-text {
  position: absolute;
  top: 10px;
  font-size: 16px;
  font-weight: bold;
  text-align: center;
  z-index: 10;
  padding: 0 20px;
  word-break: keep-all;
}

.mash-meteor {
  width: 180px;
  height: 180px;
  background: url("../assets/meteor.webp") center/contain no-repeat;
  filter: drop-shadow(0 0 30px rgba(255, 50, 0, 0.8));
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  transition: transform 0.1s, filter 0.2s;
  position: absolute;
  top: 35%;
}

.mash-star {
  position: absolute;
  width: 2px;
  height: 2px;
  background: #fff;
  border-radius: 50%;
  animation: starMove 2s infinite linear;
}

.mash-debris {
  position: absolute;
  background: url("../assets/meteor.webp") center/contain no-repeat;
  box-shadow: 0 0 8px rgba(255, 50, 50, 0.4);
  transition: transform 0.6s cubic-bezier(0.1, 0.8, 0.2, 1), 
              opacity 0.6s ease-out;
}

.mash-earth {
  width: 120px;
  height: 120px;
  background: radial-gradient(circle, #4a90d9, #1a4080);
  border-radius: 50%;
  position: absolute;
  top: 45%;
  left: 50%;
  transform: translateX(-50%) scale(0.8);
  opacity: 0;
  transition: all 1s ease-out;
  box-shadow: 0 0 30px rgba(74, 144, 217, 0.5),
              inset 0 0 20px rgba(255,255,255,0.2);
  z-index: 5;
}

@keyframes starMove {
  0% { transform: scale(1); opacity: 0; }
  50% { opacity: 1; }
  100% { transform: scale(5); opacity: 0; }
}
```

---

## 📍 게임 흐름 내 모듈 배치도

```
┌─────────────────────────────────────────┐
│            GAME FLOW TIMELINE           │
├─────────────────────────────────────────┤
│                                         │
│  [PROLOGUE] 대화                        │
│       ↓                                 │
│  ┌─ STAGE 0: 로비 ────────────────────┐ │
│  │  M01 (text) ISS 입력               │ │
│  └────────────────────────────────────┘ │
│       ↓                                 │
│  ┌─ STAGE 1: 1전시실 ────────────────┐ │
│  │  M02 (choice) 바다                 │ │
│  │  M03 (choice) 외핵                 │ │
│  │  M04 (text) 테이아                 │ │
│  │  M05 (circuit) ★ 파이프 퍼즐      │ │
│  └────────────────────────────────────┘ │
│       ↓                                 │
│  ┌─ STAGE 2: 2전시실 ────────────────┐ │
│  │  M06 (choice) 궁수자리             │ │
│  │  M07 (choice) 케플러식             │ │
│  │  M08 (line) ★ 별자리 선잇기       │ │
│  │  M09 (text) 목성                   │ │
│  │  M10 (morse) ★ 모스 부호 해독     │ │
│  └────────────────────────────────────┘ │
│       ↓                                 │
│  [INTERLUDE] 휴게실 캐티 독백           │
│       ↓                                 │
│  ┌─ STAGE 3: 3전시실 ────────────────┐ │
│  │  M11 (choice) 월면차               │ │
│  │  M12 (choice) 항성                 │ │
│  │  M13 (text) SOHO                   │ │
│  │  M14 (mash) ★ 최종 운석 파괴      │ │
│  └────────────────────────────────────┘ │
│       ↓                                 │
│  [EPILOGUE] 엔딩 대화                   │
│       ↓                                 │
│  [ENDING] 인증서 화면                    │
│                                         │
└─────────────────────────────────────────┘
```

### 미니게임 배치 패턴

미니게임은 각 스테이지의 **클라이맥스**에 배치:
- Stage 1 마지막: **CircuitPuzzle** (지구 심장 연결 → 감성적 마무리)
- Stage 2 중반: **LinePuzzle** (별자리 복원 → 시각적 임팩트)
- Stage 2 마지막: **MorsePuzzle** (MARS 해독 → 스토리 반전 직전)
- Stage 3 마지막: **MashPuzzle** (최종 보스 → 물리적 몰입 최대화)

**이 배치는 매우 효과적이며 변경 불필요.**

---

## ⚡ 성능 최적화 권장 사항

### 1. Canvas 퍼즐 (LinePuzzle)
```javascript
// requestAnimationFrame 기반 렌더링으로 변경
// 현재는 모든 이벤트마다 draw() 호출 → 과도한 렌더링

let needsRedraw = false;

function requestDraw() {
  if (!needsRedraw) {
    needsRedraw = true;
    requestAnimationFrame(() => {
      draw();
      needsRedraw = false;
    });
  }
}

// move 이벤트에서:
const move = (e) => {
  // ... (로직)
  requestDraw(); // draw() 대신
};
```

### 2. MashPuzzle 파편 관리
```javascript
// 30개 파편의 getBoundingClientRect() 매 프레임 호출 → 성능 병목

// 개선: 위치를 JS 변수로 캐싱
debrisList.push({
  el: d, 
  cleared: false,
  x: x + size/2,  // 중앙 좌표 캐싱
  y: y + size/2
});

// handleSweep에서:
debrisList.forEach(deb => {
  if (deb.cleared) return;
  const dx = clientX - rect.left - deb.x;  // 캐싱된 좌표 사용
  const dy = clientY - rect.top - deb.y;
  const dist = Math.sqrt(dx*dx + dy*dy);
  // ...
});
```

### 3. 이미지 지연 로딩
```javascript
// 현재 스테이지와 다음 스테이지 이미지만 선로딩
function preloadStageImages(stageIndex) {
  const stagesToLoad = [stageIndex, stageIndex + 1].filter(i => i < DB.stages.length);
  stagesToLoad.forEach(si => {
    DB.stages[si].missions.forEach(m => {
      ['imgBefore', 'imgSolving', 'imgSolved'].forEach(key => {
        if (m[key]) {
          const img = new Image();
          img.src = m[key];
        }
      });
    });
  });
}
```

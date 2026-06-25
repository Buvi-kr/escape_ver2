# 📐 모듈화 & 구조 개선 제안서

> 이미지를 제외한 모든 코드의 모듈화 및 재배치 방안  
> 검토 일시: 2026-06-09

---

## 🎯 목표

1. **이미지 제외, 모든 코드를 모듈화** — 각 파일이 단일 책임 원칙을 따르도록
2. **게임 모듈을 적절하게 배치** — 일관된 인터페이스와 명확한 의존성 트리
3. **레거시 코드 정리** — 미사용 파일 제거 또는 아카이브
4. **CSS 관심사 분리** — JS 인라인 스타일을 전부 CSS로 이전

---

## 📂 개선된 프로젝트 구조 (제안)

```
escape_ver2/
├── index.html                  ← 엔트리 (HTML 구조만, 스타일/로직 없음)
├── README.md
│
├── css/
│   ├── tokens.css              ← [NEW] 디자인 토큰 (색상, 간격, 반경 등)
│   ├── reset.css               ← [NEW] CSS 리셋 + 기본 스타일
│   ├── layout.css              ← [NEW] 앱 쉘, 화면 시스템, HUD
│   ├── components.css          ← [NEW] 버튼, 입력, 카드, 오버레이 공통
│   ├── screens/
│   │   ├── intro.css           ← [NEW] 인트로 화면
│   │   ├── mission.css         ← [NEW] 미션 화면 (문제/선택지)
│   │   ├── ending.css          ← [NEW] 엔딩/인증서 화면
│   │   └── dialogue.css        ← [기존 이동] 대화 시스템
│   ├── modules/
│   │   ├── circuit.css         ← [기존 이동] 파이프 퍼즐
│   │   ├── line.css            ← [NEW] 선 잇기 퍼즐 (현재 인라인)
│   │   ├── morse.css           ← [NEW] 모스 부호 (현재 인라인)
│   │   └── mash.css            ← [NEW] 운석 파괴 (현재 인라인)
│   └── animations.css          ← [NEW] 모든 @keyframes 통합
│
├── js/
│   ├── config.js               ← [NEW] 전역 설정 상수
│   ├── db.js                   ← [기존] 스토리/미션 데이터
│   ├── core/
│   │   ├── starfield.js        ← [분리] 별 배경 캔버스
│   │   ├── audio.js            ← [분리] SFX 시스템
│   │   ├── ui.js               ← [분리] UI 유틸리티
│   │   ├── image.js            ← [분리] 이미지/배경 관리
│   │   └── typewriter.js       ← [분리] 타이프라이터 효과
│   ├── systems/
│   │   ├── dialogue.js         ← [기존 이동] 대화 시스템
│   │   ├── save.js             ← [NEW] 로컬 스토리지 관리
│   │   ├── timer.js            ← [NEW] 타이머/시간 관리
│   │   └── certificate.js      ← [NEW] 인증서 생성/저장
│   ├── modules/
│   │   ├── circuit.js          ← [기존] 파이프 퍼즐
│   │   ├── line.js             ← [기존] 선 잇기 퍼즐
│   │   ├── morse.js            ← [기존] 모스 부호
│   │   └── mash.js             ← [기존] 운석 파괴
│   └── game.js                 ← [기존] 메인 게임 로직
│
├── assets/                     ← 이미지 (변경 없음)
├── story/                      ← 기획 문서 (변경 없음)
├── lib/                        ← 이 문서들이 위치하는 곳
└── _archive/                   ← [NEW] 레거시 파일 보관소
    ├── old/
    ├── style.css
    ├── game.css
    └── split.js
```

---

## 🔧 상세 모듈화 방안

### Phase 1: CSS 분리 및 정리

#### 1-1. `css/tokens.css` (디자인 토큰)

현재 `css/style.css`의 `:root` 블록을 분리:

```css
/* css/tokens.css */
:root {
  /* 색상 */
  --bg: #060616;
  --primary: #00F2FE;
  --gold: #FFD700;
  --accent: #FF0055;
  --danger: #FF4B2B;
  --success: #00E676;
  
  /* 글래스모피즘 */
  --glass: rgba(255, 255, 255, 0.07);
  --gborder: rgba(255, 255, 255, 0.13);
  --ghover: rgba(255, 255, 255, 0.16);
  --blur: blur(18px);
  
  /* 스페이싱 & 레이아웃 */
  --r-sm: 12px;
  --r-md: 18px;
  --r-lg: 24px;
  --ease: cubic-bezier(0.4, 0, 0.2, 1);
  
  /* 스테이지별 테마 색상 */
  --stage-0-glow: rgba(0,242,254,0.35);
  --stage-1-glow: rgba(255,120,50,0.35);
  --stage-2-glow: rgba(155,89,182,0.35);
  --stage-3-glow: rgba(255,215,0,0.35);
}
```

#### 1-2. 인라인 스타일 → CSS 전환 (morse.js, mash.js)

**Before (morse.js 라인 161-170):**
```javascript
wrapper.style.width = '100%';
wrapper.style.background = 'rgba(0,0,0,0.5)';
wrapper.style.borderRadius = '12px';
wrapper.style.padding = '30px 20px';
// ... 20줄 더
```

**After (css/modules/morse.css):**
```css
.morse-wrapper {
  width: 100%;
  background: rgba(0,0,0,0.5);
  border-radius: 12px;
  padding: 30px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 1px solid var(--gborder);
}

.morse-display {
  font-size: 32px;
  font-weight: bold;
  letter-spacing: 8px;
  color: var(--primary);
  min-height: 40px;
  transition: color 0.3s;
}

.morse-input-display {
  font-size: 24px;
  color: #fff;
  min-height: 30px;
  letter-spacing: 4px;
  margin-top: 10px;
}

.morse-telegraph-btn {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 4px solid var(--primary);
  background: transparent;
  color: var(--primary);
  font-size: 18px;
  font-weight: bold;
  margin-top: 20px;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  transition: all 0.1s;
  box-shadow: 0 0 15px rgba(0, 242, 254, 0.2);
}
```

**After (morse.js - 간결해진 코드):**
```javascript
const wrapper = document.createElement('div');
wrapper.className = 'morse-wrapper';

displayEl = document.createElement('div');
displayEl.className = 'morse-display';

buttonEl = document.createElement('button');
buttonEl.className = 'morse-telegraph-btn';
buttonEl.innerText = '전 송';
```

> **효과**: morse.js에서 ~40줄의 스타일 코드가 제거되고, CSS에서 일관적으로 관리됨.

---

### Phase 2: engine.js 분리

현재 `engine.js`에 4개의 독립 모듈이 한 파일에 합쳐져 있음:

```
engine.js (185줄)
├── Starfield  (49줄) → js/core/starfield.js
├── Sfx        (27줄) → js/core/audio.js
├── Image/BG   (20줄) → js/core/image.js
├── typewrite   (15줄) → js/core/typewriter.js
└── UI         (52줄) → js/core/ui.js
```

#### `js/core/starfield.js`
```javascript
/* ═══════════════════════════════════════
   STARFIELD — 별 배경 캔버스 렌더러
═══════════════════════════════════════ */
const Starfield = (() => {
  const COUNT = 120;
  let cvs, ctx, stars = [], raf;
  // ... (기존 코드 그대로)
  return { init() { ... } };
})();
```

#### `js/core/audio.js`
```javascript
/* ═══════════════════════════════════════
   SFX — Web Audio 기반 효과음 시스템
═══════════════════════════════════════ */
const Sfx = (() => {
  let ac;
  // ... (기존 코드 그대로)
  return { tap, correct, wrong, fanfare, type, scan, alert };
})();
```

#### `js/core/ui.js`
```javascript
/* ═══════════════════════════════════════
   UI — 화면 전환, 오버레이, HUD 관리
═══════════════════════════════════════ */
const UI = {
  show(id) { ... },
  openOv(id) { ... },
  closeOv(id) { ... },
  showHUD() { ... },
  hideHUD() { ... },
  setProgress(done, total) { ... },
  shake(id) { ... },
  glitch(id) { ... }
};
```

---

### Phase 3: game.js 분리

현재 `game.js`에 섞여 있는 관심사를 분리:

```
game.js (452줄)
├── 저장/불러오기 로직  → js/systems/save.js
├── 타이머 로직        → js/systems/timer.js
├── 인증서 생성/저장   → js/systems/certificate.js
└── 게임 흐름 제어     → js/game.js (축소)
```

#### `js/systems/save.js`
```javascript
const SaveSystem = (() => {
  const KEY = 'doggy_v3';
  
  return {
    save(state) { localStorage.setItem(KEY, JSON.stringify(state)); },
    load() { /* ... */ },
    clear() { localStorage.removeItem(KEY); },
    saveClearResult(data) { /* ... */ },
    loadClearResult() { /* ... */ },
    hasClearRecord() { /* ... */ }
  };
})();
```

#### `js/systems/timer.js`
```javascript
const Timer = (() => {
  let tick = null;
  
  return {
    start(t0) { /* ... */ },
    stop() { clearInterval(tick); },
    elapsed(t0) { return Date.now() - t0; },
    format(ms) { /* mm:ss 포맷 */ }
  };
})();
```

#### `js/systems/certificate.js`
```javascript
const Certificate = (() => {
  function getGradeMessage(mins, attempts) { /* ... */ }
  
  return {
    render(data) { /* DOM 업데이트 */ },
    async saveAsImage() { /* html2canvas 로직 */ },
    fireConfetti() { /* 축하 파티클 */ }
  };
})();
```

---

### Phase 4: 전역 설정 상수 통합

#### `js/config.js`
```javascript
/* ═══════════════════════════════════════
   CONFIG — 전역 설정 상수
═══════════════════════════════════════ */
const CONFIG = Object.freeze({
  // 게임
  TOTAL_MISSIONS: 14,
  SAVE_KEY: 'doggy_v3',
  
  // 인터루드 트리거 (미션 ID 기반)
  INTERLUDE_AFTER_MISSION: 10,
  
  // 스테이지 테마 컬러
  STAGE_COLORS: [
    { glow: 'rgba(0,242,254,0.35)', border: 'rgba(0,242,254,0.5)', fallback: '...' },
    { glow: 'rgba(255,120,50,0.35)', border: 'rgba(255,120,50,0.5)', fallback: '...' },
    { glow: 'rgba(155,89,182,0.35)', border: 'rgba(155,89,182,0.5)', fallback: '...' },
    { glow: 'rgba(255,215,0,0.35)',  border: 'rgba(255,215,0,0.5)',  fallback: '...' }
  ],
  
  // 퍼즐 설정
  CIRCUIT: { COLS: 3, ROWS: 3 },
  LINE: { COLS: 6, ROWS: 6 },
  MORSE: { DOT_DURATION: 200, TARGET: 'MARS' },
  MASH: { MAX_HEALTH: 100, DAMAGE_PER_TAP: 3.4, DEBRIS_COUNT: 30 }
});
```

---

### Phase 5: 게임 모듈 인터페이스 통일

현재 4개의 미니게임 모듈이 약간씩 다른 인터페이스를 가짐:

| 모듈 | init 시그니처 | clear 시그니처 | 이벤트 정리 |
|------|--------------|--------------|------------|
| CircuitPuzzle | `(containerId, missionData, onResolve)` | `(containerId)` | 없음 |
| LinePuzzle | `(containerId, missionData, onResolve)` | `(containerId)` | `resize` 제거 |
| MorsePuzzle | `(containerId, missionData, onResolve)` | `(containerId)` | `mouseup/touchend` 제거 |
| MashPuzzle | `(containerId, missionData, onResolve)` | `(containerId)` | `devicemotion` 제거 |

**제안**: 공통 인터페이스를 정의하고 각 모듈이 이를 따르도록:

```javascript
/**
 * 미니게임 모듈 공통 인터페이스
 * @interface PuzzleModule
 * @method init(containerId: string, missionData: object, onResolve: function) 
 * @method clear(containerId: string)
 * @method destroy() — 모든 이벤트 리스너 정리
 */
```

---

## 📋 개선된 index.html 스크립트 로딩 순서

```html
<!-- CSS (로딩 순서 중요) -->
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/reset.css">
<link rel="stylesheet" href="css/animations.css">
<link rel="stylesheet" href="css/layout.css">
<link rel="stylesheet" href="css/components.css">
<link rel="stylesheet" href="css/screens/intro.css">
<link rel="stylesheet" href="css/screens/mission.css">
<link rel="stylesheet" href="css/screens/ending.css">
<link rel="stylesheet" href="css/screens/dialogue.css">
<link rel="stylesheet" href="css/modules/circuit.css">
<link rel="stylesheet" href="css/modules/line.css">
<link rel="stylesheet" href="css/modules/morse.css">
<link rel="stylesheet" href="css/modules/mash.css">

<!-- JS (의존성 순서) -->
<script src="js/config.js"></script>
<script src="js/db.js"></script>
<script src="js/core/starfield.js"></script>
<script src="js/core/audio.js"></script>
<script src="js/core/image.js"></script>
<script src="js/core/typewriter.js"></script>
<script src="js/core/ui.js"></script>
<script src="js/systems/save.js"></script>
<script src="js/systems/timer.js"></script>
<script src="js/systems/certificate.js"></script>
<script src="js/systems/dialogue.js"></script>
<script src="js/modules/circuit.js"></script>
<script src="js/modules/line.js"></script>
<script src="js/modules/morse.js"></script>
<script src="js/modules/mash.js"></script>
<script src="js/game.js"></script>
```

---

## ⚡ 작업 우선순위

### 즉시 수행 (Critical Fix)
1. `dialogue.js` — `this` 컨텍스트 버그 수정
2. `game.js` — TOTAL 상수를 동적 계산으로 변경
3. `mash.js` — `earthEl` 미초기화 수정
4. `css/style.css` — 중복 `@keyframes shake` 제거

### 단기 (1-2일)
5. 루트 레거시 파일을 `_archive/`로 이동
6. `preloadImages()` 주석 해제 및 에셋 경로 검증
7. 인터루드 트리거를 미션 ID 기반으로 리팩터링

### 중기 (3-5일)
8. `engine.js` → `core/` 분리
9. `game.js` → `systems/` 분리
10. morse.js, mash.js 인라인 스타일 → CSS 전환

### 장기 (선택사항)
11. ES Modules 도입 (`import/export`)
12. 빌드 시스템 도입 (Vite 등)
13. TypeScript 전환 검토

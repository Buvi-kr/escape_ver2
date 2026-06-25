# 🐛 버그 픽스 상세 가이드

> 코드 리뷰에서 발견된 모든 버그의 수정 코드  
> 검토 일시: 2026-06-09

---

## 🔴 Critical Bug #1: Dialogue `this` 컨텍스트 오류

### 위치
`js/dialogue.js` 라인 147-156

### 현재 코드 (버그)
```javascript
// dialogue.js - init() 내부
document.getElementById('btn-arrival-ok').addEventListener('click', () => {
  UI.closeOv('ov-arrival');
  Sfx.correct();
  if (this.onArrivalCb) {        // ❌ this = window (IIFE 내 화살표 함수)
    const cb = this.onArrivalCb;
    this.onArrivalCb = null;
    cb();
  }
});
```

### 원인
- IIFE (`(() => { ... })()`) 모듈 패턴에서 `return {}` 으로 반환된 객체가 모듈
- `init()` 메서드 내의 화살표 함수에서 `this`는 모듈 객체가 아니라 외부 스코프 (strict mode에서는 undefined, 아니면 window)
- `requireArrival()`에서 `this.onArrivalCb = cb`로 저장하지만, 이 `this`는 반환된 객체를 정상 참조
- 하지만 addEventListener 내의 화살표 함수에서 `this.onArrivalCb`는 **다른 스코프**

### 수정 코드
```javascript
const Dialogue = (() => {
  let isPlaying = false;
  let lines = [];
  let currentIndex = 0;
  let onCompleteCb = null;
  let cancelType = null;
  let isTyping = false;
  let onArrivalCb = null;  // ✅ 모듈 스코프 변수로 승격

  // ... (names, updatePortrait, showNextLine 동일)

  return {
    init() {
      // ... (screen click 동일)

      // 도착 확인 닫기 버튼
      document.getElementById('btn-arrival-ok').addEventListener('click', () => {
        UI.closeOv('ov-arrival');
        Sfx.correct();
        if (onArrivalCb) {           // ✅ 클로저로 직접 접근
          const cb = onArrivalCb;
          onArrivalCb = null;
          cb();
        }
      });
    },

    requireArrival(locationName, cb) {
      document.getElementById('arrival-loc-text').textContent = locationName;
      onArrivalCb = cb;             // ✅ 클로저 변수에 저장
      UI.openOv('ov-arrival');
      Sfx.scan();
    }
  };
})();
```

### 영향
도착 확인 화면(`ov-arrival`)에서 "도착 확인" 버튼 클릭 후 게임이 정상 진행됨.

---

## 🔴 Critical Bug #2: TOTAL 상수 불일치

### 위치
`js/game.js` 라인 6

### 현재 코드 (버그)
```javascript
const TOTAL = 10;  // ❌ 실제 미션은 14개
```

### 수정 코드
```javascript
// 동적 계산으로 변경
function getTotalMissions() {
  let total = 0;
  DB.stages.forEach(s => total += s.missions.length);
  return total;
}
const TOTAL = getTotalMissions(); // ✅ 14
```

### 또는 간단한 버전
```javascript
const TOTAL = DB.stages.reduce((sum, s) => sum + s.missions.length, 0);
```

---

## 🔴 Critical Bug #3: `earthEl` 미초기화

### 위치
`js/modules/mash.js` 라인 221

### 현재 코드 (버그)
```javascript
// init() 함수 내에서 earthEl이 생성되지 않음
// 하지만 checkPhase2Win()에서 사용:
function checkPhase2Win() {
  // ...
  earthEl.style.opacity = '1';    // ❌ earthEl = undefined
  earthEl.style.transform = 'scale(1.2)';
  // ...
}
```

### 수정 코드
```javascript
// init() 함수 내, containerEl 세팅 후 추가:
earthEl = document.createElement('div');
earthEl.style.width = '120px';
earthEl.style.height = '120px';
earthEl.style.background = 'radial-gradient(circle, #4a90d9, #1a4080)';
earthEl.style.borderRadius = '50%';
earthEl.style.position = 'absolute';
earthEl.style.top = '45%';
earthEl.style.left = '50%';
earthEl.style.transform = 'translateX(-50%) scale(0.8)';
earthEl.style.opacity = '0';
earthEl.style.transition = 'all 1s ease-out';
earthEl.style.boxShadow = '0 0 30px rgba(74, 144, 217, 0.5), inset 0 0 20px rgba(255,255,255,0.2)';
earthEl.style.zIndex = '5';
containerEl.appendChild(earthEl);
```

---

## 🔴 Critical Bug #4: 중복 @keyframes shake

### 위치
`css/style.css` 라인 909-931 & 999-1006

### 현재 코드 (버그)
두 개의 `@keyframes shake` 정의가 존재하여 두 번째가 첫 번째를 덮어씌움.

### 수정 코드
첫 번째 정의(라인 909-931)를 제거하고, 두 번째만 유지:
```css
/* 통합된 shake 애니메이션 */
@keyframes shake {
  0% { transform: translate(0, 0) rotate(0deg); }
  20% { transform: translate(-8px, 4px) rotate(-1deg); }
  40% { transform: translate(8px, -4px) rotate(1deg); }
  60% { transform: translate(-8px, -4px) rotate(-1deg); }
  80% { transform: translate(8px, 4px) rotate(1deg); }
  100% { transform: translate(0, 0) rotate(0deg); }
}

.shake {
  animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both;
}

/* input 전용 (rotation 없는 버전) */
@keyframes shake-input {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-7px); }
  40% { transform: translateX(7px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}

.field.bad {
  border-color: var(--danger);
  animation: shake-input .35s;  /* 변경: shake → shake-input */
}
```

---

## 🟡 Major Bug #5: preloadImages() 비활성화

### 위치
`js/game.js` 라인 361-380, 386

### 현재 코드
```javascript
// preloadImages(); // 주석 처리
```

### 수정 코드
```javascript
// 주석 해제하되, undefined 방어 추가
function preloadImages() {
  const urls = new Set();
  DB.stages.forEach(s => {
    s.missions.forEach(m => {
      if (m.imgBefore) urls.add(m.imgBefore);
      if (m.imgSolving) urls.add(m.imgSolving);
      if (m.imgSolved) urls.add(m.imgSolved);
    });
  });
  urls.add('assets/logo_cert.webp');
  urls.add('assets/caeti_explorer.webp');
  urls.add('assets/meteor.webp');
  urls.add('assets/space_bg.webp');

  urls.forEach(u => {
    if (!u) return; // ✅ undefined 방어
    const img = new Image();
    img.src = u;
  });
}
```

---

## 🟡 Major Bug #6: 인터루드 트리거 하드코딩

### 위치
`js/game.js` 라인 238

### 현재 코드 (취약)
```javascript
if (S.si === 2 && S.mi === 4) { // ❌ 매직넘버
```

### 수정 코드 (미션 ID 기반)
```javascript
// 해당 미션의 ID가 인터루드 트리거인지 확인
const currentMission = DB.stages[S.si].missions[S.mi];
if (currentMission.id === CONFIG.INTERLUDE_AFTER_MISSION) {
  S.step = 'interlude'; save(); render();
} else {
  advance();
}
```

또는 CONFIG 도입 전이라면:
```javascript
// DB에 인터루드 플래그 추가
// db.js의 미션 10에 추가: triggerInterlude: true
if (currentMission.triggerInterlude) {
  S.step = 'interlude'; save(); render();
}
```

---

## 🟡 Major Bug #7: DeviceMotion 권한 미요청 (iOS)

### 위치
`js/modules/mash.js` 라인 136-141

### 현재 코드 (미작동)
```javascript
if (typeof DeviceMotionEvent !== 'undefined' && 
    typeof DeviceMotionEvent.requestPermission === 'function') {
   // ❌ permission 요청 없이 바로 리스너만 등록
   window.addEventListener('devicemotion', handleShake);
} else {
   window.addEventListener('devicemotion', handleShake);
}
```

### 수정 코드
```javascript
async function enableShake() {
  if (typeof DeviceMotionEvent !== 'undefined' &&
      typeof DeviceMotionEvent.requestPermission === 'function') {
    try {
      const permission = await DeviceMotionEvent.requestPermission();
      if (permission === 'granted') {
        window.addEventListener('devicemotion', handleShake);
      }
    } catch (err) {
      console.warn('DeviceMotion permission denied:', err);
    }
  } else {
    // Android 또는 비-iOS 환경
    window.addEventListener('devicemotion', handleShake);
  }
}

// explodeMeteor() 내에서 호출
function explodeMeteor() {
  // ... (기존 코드)
  enableShake(); // ✅ 비동기 권한 요청
}
```

---

## 🟢 Minor Bug #8: 포트레이트 에셋 경로 불일치

### 위치
`js/dialogue.js` 라인 36-43

### 현재 코드
```javascript
pLeft.style.backgroundImage = "url('assets/doggy_portrait.png')";  // ❌ .png
```

### 수정 코드
에셋이 실제로 없으므로, 기본 아이콘으로 대체하거나 포트레이트 비활성화:
```javascript
function updatePortrait(speaker) {
  const pLeft = document.getElementById('dlg-port-left');
  const pRight = document.getElementById('dlg-port-right');
  pLeft.style.opacity = '0';
  pRight.style.opacity = '0';
  
  // 포트레이트 이미지가 존재하는 경우에만 표시
  // 현재는 에셋이 없으므로 비활성화
  // TODO: 캐릭터 포트레이트 에셋 추가 후 활성화
}
```

---

## 📝 수정 체크리스트

| # | 파일 | 버그 | 심각도 | 수정 상태 |
|---|------|------|--------|----------|
| 1 | dialogue.js | `this` 컨텍스트 오류 | 🔴 Critical | ⬜ 미수정 |
| 2 | game.js | TOTAL=10 하드코딩 | 🔴 Critical | ⬜ 미수정 |
| 3 | mash.js | earthEl 미초기화 | 🔴 Critical | ⬜ 미수정 |
| 4 | css/style.css | 중복 @keyframes shake | 🔴 Critical | ⬜ 미수정 |
| 5 | game.js | preloadImages 비활성화 | 🟡 Major | ⬜ 미수정 |
| 6 | game.js | 인터루드 하드코딩 | 🟡 Major | ⬜ 미수정 |
| 7 | mash.js | DeviceMotion 권한 | 🟡 Major | ⬜ 미수정 |
| 8 | dialogue.js | 포트레이트 .png 경로 | 🟢 Minor | ⬜ 미수정 |

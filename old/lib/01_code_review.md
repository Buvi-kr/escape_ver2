# 🔍 도기탐정: 태양풍 방어 — 코드 리뷰

> 전체 파일 분석 기반 종합 코드 리뷰 보고서  
> 검토 일시: 2026-06-09

---

## 📁 현재 프로젝트 구조

```
escape_ver2/
├── index.html            ← 메인 엔트리 (180줄)
├── style.css             ← ❌ 미사용 레거시 (이전 프로젝트 잔재, 1008줄)
├── game.css              ← ❌ 미사용 레거시 (이전 미니게임 스타일, 368줄)
├── split.js              ← ❌ 일회성 유틸리티 (코드 분리용, 44줄)
├── README.md             ← 프로젝트 설명
├── css/
│   ├── style.css         ← ✅ 메인 스타일 (1036줄)
│   ├── circuit.css       ← ✅ 서킷 퍼즐 스타일 (122줄)
│   └── dialogue.css      ← ✅ 대화 시스템 스타일 (225줄)
├── js/
│   ├── db.js             ← ✅ 데이터/스토리 (292줄)
│   ├── engine.js         ← ✅ 코어 엔진 (185줄)
│   ├── dialogue.js       ← ✅ 대화 시스템 (188줄)
│   ├── game.js           ← ✅ 게임 로직 (452줄)
│   └── modules/
│       ├── circuit.js    ← ✅ 파이프 퍼즐 (155줄)
│       ├── line.js       ← ✅ 선 잇기 퍼즐 (291줄)
│       ├── morse.js      ← ✅ 모스 부호 (321줄)
│       └── mash.js       ← ✅ 운석 파괴 (331줄)
├── assets/               ← 이미지 리소스 (38개 webp + 서브폴더)
├── story/                ← 스토리 기획 문서 (10개 md)
└── old/                  ← ❌ 레거시 백업 (8개 파일)
```

---

## 🔴 심각한 이슈 (Critical)

### 1. 미사용 레거시 파일 잔존
| 파일 | 상태 | 크기 | 설명 |
|------|------|------|------|
| `style.css` (루트) | 미사용 | 24KB | 이전 프로젝트의 완전히 다른 디자인 시스템 |
| `game.css` (루트) | 미사용 | 7.6KB | 이전 미니게임 스타일 |
| `split.js` (루트) | 미사용 | 2.1KB | 일회성 코드 분리 스크립트 |
| `old/` 폴더 | 미사용 | ~368KB | 이전 버전 백업 |

**문제**: index.html이 이들을 참조하지 않으므로 실제 동작에 영향은 없지만, 배포 시 불필요한 용량과 혼란을 유발함.

### 2. `@keyframes shake` 중복 정의 (css/style.css)
```css
/* 라인 909-931: 첫 번째 정의 */
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-7px); }
  ...
}

/* 라인 999-1006: 두 번째 정의 (덮어씌움) */
@keyframes shake {
  0% { transform: translate(0, 0) rotate(0deg); }
  20% { transform: translate(-8px, 4px) rotate(-1deg); }
  ...
}
```
**영향**: 두 번째 정의가 첫 번째를 덮어씌움. `.field.bad`의 shake 애니메이션에 의도하지 않은 rotation이 포함됨.

### 3. TOTAL 상수 불일치
```javascript
// game.js 라인 6
const TOTAL = 10;
```
**문제**: DB에 정의된 실제 미션은 **14개**인데, 진행률 바의 TOTAL이 10으로 하드코딩됨.  
**영향**: 진행률이 100%를 초과하거나, 마지막 4개 미션에서 퍼센트가 왜곡됨.

### 4. Dialogue.init()의 `this` 컨텍스트 오류
```javascript
// dialogue.js 라인 147-156
document.getElementById('btn-arrival-ok').addEventListener('click', () => {
  UI.closeOv('ov-arrival');
  Sfx.correct();
  if (this.onArrivalCb) {        // ⚠️ 화살표 함수에서 this = window
    const cb = this.onArrivalCb; // IIFE 모듈의 this가 아님!
    this.onArrivalCb = null;
    cb();
  }
});
```
**문제**: 화살표 함수(`() =>`)는 자신의 `this`를 바인딩하지 않음. IIFE 패턴에서 `this`는 모듈 객체가 아니라 외부 스코프(window)를 가리킴.  
**결과**: `requireArrival()`로 설정된 콜백이 **절대 실행되지 않음** → 도착 확인 후 게임이 멈출 수 있음.

---

## 🟡 주요 이슈 (Major)

### 5. 이벤트 리스너 메모리 누수
- **line.js**: `window.addEventListener('mouseup/touchend')` 리스너가 `clear()` 시 제거되지만, 같은 함수를 바인딩하지 않아 실질적으로 제거 안 됨 (익명 함수 vs named function 참조 불일치)
- **morse.js**: 동일한 이슈. `clear()`에서 `pressUp`을 제거하지만 `init()`마다 새로 바인딩하므로 이전 리스너가 남을 수 있음
- **mash.js**: `DeviceMotionEvent.requestPermission` 분기 처리에서 실제 permission 요청을 하지 않음 (iOS에서 흔들기 기능 미작동)

### 6. 인라인 스타일 남용 (morse.js, mash.js)
모스 부호와 운석 파괴 모듈에서 거의 모든 스타일을 JS 인라인으로 적용:
```javascript
// morse.js: 약 40개 라인이 style 설정
wrapper.style.width = '100%';
wrapper.style.background = 'rgba(0,0,0,0.5)';
wrapper.style.borderRadius = '12px';
// ... 계속
```
**문제**: 유지보수성 저하, CSS와 JS의 관심사 미분리, 성능 최적화 불가.

### 7. CSS 변수 미활용
`circuit.css`의 `.circuit-cell.connected` 스타일에서 `var(--accent)`를 사용하는데, 이는 `#FF0055`(핑크/빨강)임.  
그러나 "마그마"의 시각적 표현으로는 오렌지/주황이 더 적합. 명명 불일치 (`--accent`가 핑크인데 마그마에 사용).

### 8. preloadImages() 비활성화
```javascript
// game.js 라인 386
// preloadImages(); // 주석 처리: 아직 에셋이 없으므로 404 방지
```
**문제**: 현재 에셋이 존재하는데도 여전히 주석 처리됨. 이미지 프리로딩이 안 되면 느린 네트워크에서 화면 전환 시 빈 이미지가 노출됨.

### 9. 인터루드(휴게실) 트리거 조건 하드코딩
```javascript
// game.js 라인 238
if (S.si === 2 && S.mi === 4) { // M10 완료 시 휴게실
```
**문제**: 스테이지 인덱스와 미션 인덱스가 하드코딩. DB 구조가 변경되면 즉시 깨짐.

---

## 🟢 경미한 이슈 (Minor)

### 10. CRLF/LF 혼합
- `engine.js`, `game.js`: CRLF (`\r\n`) 줄바꿈
- `dialogue.js`, 모듈 파일들: LF (`\n`) 줄바꿈
- **권장**: 전체 프로젝트 LF로 통일

### 11. console.log 잔존
```javascript
// game.js 라인 379
console.log(`Preloading ${urls.size} assets...`);
```
프로덕션 배포 시 제거 필요.

### 12. 글로벌 네임스페이스 오염
모든 모듈이 `const ModuleName = (() => {...})()` IIFE 패턴을 사용하나, 여전히 글로벌에 직접 노출:
- `Starfield`, `Sfx`, `UI`, `STAGE_COLORS`, `setBg`, `setMonitorGlow`, `typewrite`
- `Game`, `Dialogue`, `CircuitPuzzle`, `LinePuzzle`, `MorsePuzzle`, `MashPuzzle`
- `DB` (const 데이터)

ES Modules 미사용으로 인해 12+ 글로벌 변수가 `window`에 노출됨.

### 13. 비주얼 노벨 포트레이트 에셋 미존재
```javascript
// dialogue.js 라인 36-43
pLeft.style.backgroundImage = "url('assets/doggy_portrait.png')";
// ...
```
실제 assets 폴더에 `doggy_portrait.png`, `catty_portrait.png` 등이 없음. PNG 포맷 참조이나 실제 에셋은 WebP.

### 14. 접근성 미비
- 키보드 네비게이션 없음 (모바일 전용이므로 부분적으로 수용 가능)
- ARIA 속성 없음
- 색 대비 미검증 (특히 가이드 텍스트의 `rgba(255,255,255,0.6)`)

### 15. `earthEl` 미초기화 (mash.js)
```javascript
// mash.js 라인 221
earthEl.style.opacity = '1';  // earthEl이 init()에서 생성되지 않음!
```
Phase 2 완료 시 `earthEl`이 `undefined`로 런타임 에러 발생.

---

## 📊 코드 품질 메트릭 요약

| 항목 | 상태 | 비고 |
|------|------|------|
| 모듈화 수준 | ⭐⭐⭐☆☆ | IIFE 패턴으로 기본 분리, 하지만 글로벌 오염 |
| 관심사 분리 | ⭐⭐☆☆☆ | JS에 대량의 인라인 스타일 혼재 |
| 에러 핸들링 | ⭐⭐☆☆☆ | try-catch가 거의 없고, 에셋 로딩 실패 무시 |
| 데이터/로직 분리 | ⭐⭐⭐⭐☆ | db.js로 데이터 분리 양호 |
| 재사용성 | ⭐⭐⭐☆☆ | 미니게임 모듈은 독립적이나 인터페이스 불일치 |
| 프로젝트 위생 | ⭐⭐☆☆☆ | 레거시 파일, 미사용 코드, 중복 파일 잔존 |
| 성능 | ⭐⭐⭐☆☆ | 이미지 프리로딩 비활성, 불필요한 reflow |
| 유지보수성 | ⭐⭐⭐☆☆ | 매직넘버, 하드코딩 다수 |

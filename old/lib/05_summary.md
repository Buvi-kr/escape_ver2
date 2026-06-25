# 📋 종합 요약 & 액션 아이템

> 전체 리뷰의 핵심 요약과 우선순위별 작업 목록  
> 검토 일시: 2026-06-09

---

## 📁 lib 폴더 문서 목차

| # | 파일 | 내용 |
|---|------|------|
| 01 | [01_code_review.md](./01_code_review.md) | 전체 코드 리뷰 (15개 이슈) |
| 02 | [02_modularization_plan.md](./02_modularization_plan.md) | 모듈화 & 구조 개선 제안서 |
| 03 | [03_bugfix_guide.md](./03_bugfix_guide.md) | 버그 픽스 상세 가이드 (8개 버그) |
| 04 | [04_game_modules_guide.md](./04_game_modules_guide.md) | 게임 모듈 배치 & 최적화 |
| 05 | [05_summary.md](./05_summary.md) | 종합 요약 (이 문서) |

---

## 🎯 핵심 발견 요약

### 프로젝트 현황
- **총 코드**: JS 2,423줄 + CSS 1,383줄 + HTML 180줄 = **3,986줄**
- **미사용 레거시**: 루트 style.css(1,008줄) + game.css(368줄) + split.js(44줄) + old/(8파일) = **~1,788줄 + 파일들**
- **실제 유효 코드**: ~3,986줄
- **미니게임 모듈**: 4개 (circuit, line, morse, mash)
- **외부 의존성**: html2canvas, canvas-confetti (CDN)

### 아키텍처 평가
```
모듈화 수준:  ████░░░░░░  40% — IIFE 분리는 됐으나 글로벌 오염
관심사 분리:  ███░░░░░░░  30% — JS에 CSS 대량 혼재
데이터 분리:  ████████░░  80% — db.js 분리 양호
에러 핸들링:  ██░░░░░░░░  20% — try-catch 거의 없음
코드 위생:   ███░░░░░░░  30% — 레거시 잔존, 매직넘버
UX 완성도:   ████████░░  80% — 대화/퍼즐 시스템 잘 설계됨
```

---

## 🚨 즉시 수정 필요 (4건)

### 1. dialogue.js — `this` 컨텍스트 버그 → 게임 진행 불가 🔴
- **영향**: 도착 확인 후 다음 미션으로 넘어가지 않음
- **수정**: `this.onArrivalCb` → 모듈 스코프 변수 `onArrivalCb`로 변경
- **난이도**: 쉬움 (5분)

### 2. game.js — TOTAL=10 하드코딩 → 진행률 왜곡 🔴
- **영향**: 10번째 미션 이후 진행률 100% 초과 또는 왜곡
- **수정**: `DB.stages.reduce(...)` 동적 계산
- **난이도**: 쉬움 (2분)

### 3. mash.js — earthEl 미초기화 → 런타임 에러 🔴
- **영향**: 운석 파괴 Phase 2 완료 시 크래시
- **수정**: `init()`에서 earthEl DOM 엘리먼트 생성
- **난이도**: 쉬움 (5분)

### 4. css/style.css — 중복 @keyframes shake 🔴
- **영향**: input 오답 애니메이션에 의도치 않은 rotation 포함
- **수정**: 첫 번째 정의 제거, input 전용 `shake-input` 생성
- **난이도**: 쉬움 (3분)

---

## 📌 권장 작업 순서

```
Phase 0: Critical Bugfix (즉시, ~15분)
├── dialogue.js this 수정
├── game.js TOTAL 동적화
├── mash.js earthEl 추가
└── css/style.css shake 중복 제거

Phase 1: 프로젝트 정리 (30분)
├── 루트 레거시 파일 → _archive/ 이동
├── preloadImages() 활성화
├── console.log 제거
└── CRLF → LF 통일

Phase 2: CSS 분리 (1-2시간)
├── morse.js 인라인 스타일 → css/modules/morse.css
├── mash.js 인라인 스타일 → css/modules/mash.css
├── css/style.css → tokens/reset/layout/components 분리
└── 중복 코드 제거 (hint 오버레이 등)

Phase 3: JS 모듈 분리 (2-3시간)
├── engine.js → core/ 하위 5개 파일
├── game.js → systems/ 하위 3개 파일 분리
├── config.js 생성
└── 게임 모듈 인터페이스 통일

Phase 4: 품질 개선 (선택, 지속적)
├── 에러 핸들링 강화
├── iOS DeviceMotion 권한 처리
├── Canvas 성능 최적화 (rAF)
└── 접근성 개선 (ARIA, 키보드)
```

---

## 💡 특기 사항

### 잘 된 점 👍
1. **스토리 데이터 분리**: db.js로 모든 대사/퀴즈/이미지 경로를 깔끔하게 분리
2. **대화 시스템**: 비주얼 노벨 스타일의 타이프라이터 + 스킵 기능이 잘 구현됨
3. **게임 흐름**: prologue → stages → interlude → epilogue 흐름이 체계적
4. **자동 저장**: localStorage 기반 복원이 잘 동작함
5. **미니게임 배치**: 스테이지 클라이맥스에 퍼즐을 배치하여 몰입감 극대화
6. **CSS 디자인 시스템**: 토큰 기반 색상/간격/블러 효과가 일관적

### 개선 필요 👎
1. **글로벌 오염**: 12+ 변수가 window에 노출
2. **인라인 스타일**: morse.js와 mash.js에 CSS가 섞여 있음
3. **레거시 잔존**: 배포 불필요 파일이 ~32KB 차지
4. **에러 방어**: 에셋 로딩 실패, DOM 미존재 등에 대한 방어 없음
5. **매직넘버**: TOTAL, 인터루드 트리거 등이 하드코딩

---

## 🔗 관련 참고 파일

- 스토리 기획서: `story/` 폴더 (10개 MD)
- 에셋 목록: `assets/` 폴더 (36개 WebP + 서브폴더)
- 이전 버전 백업: `old/` 폴더

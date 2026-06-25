/* ═══════════════════════════════════════════════
   CONFIG — 전역 설정 상수
═══════════════════════════════════════════════ */
const CONFIG = Object.freeze({
  SAVE_KEY: 'doggy_v3',

  // 인터루드 트리거 (해당 미션 ID 완료 후 발생)
  INTERLUDE_AFTER_MISSION: 10,

  // 스테이지 테마 컬러
  STAGE_COLORS: [
    { glow: 'rgba(0,242,254,0.35)', border: 'rgba(0,242,254,0.5)', fallback: 'linear-gradient(135deg,#06062a 0%,#0d1a3a 100%)' },
    { glow: 'rgba(255,120,50,0.35)', border: 'rgba(255,120,50,0.5)', fallback: 'linear-gradient(135deg,#1a0e06 0%,#06062a 100%)' },
    { glow: 'rgba(155,89,182,0.35)', border: 'rgba(155,89,182,0.5)', fallback: 'linear-gradient(135deg,#0e0620 0%,#06062a 100%)' },
    { glow: 'rgba(255,215,0,0.35)',  border: 'rgba(255,215,0,0.5)',  fallback: 'linear-gradient(135deg,#1a1406 0%,#06062a 100%)' },
  ],

  // 퍼즐 설정
  CIRCUIT: { COLS: 3, ROWS: 3 },
  LINE: { COLS: 6, ROWS: 6 },
  MORSE: { DOT_DURATION: 200, TARGET: 'MARS' },
  MASH: { MAX_HEALTH: 100, DAMAGE_PER_TAP: 3.4, DEBRIS_COUNT: 30 }
});

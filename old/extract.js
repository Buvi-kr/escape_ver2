const fs = require('fs');

const htmlContent = fs.readFileSync('index.html', 'utf8');

// 1. Extract CSS
const styleStart = htmlContent.indexOf('<style>');
const styleEnd = htmlContent.indexOf('</style>');
const cssContent = htmlContent.substring(styleStart + 7, styleEnd).trim();
fs.writeFileSync('css/style.css', cssContent);

// 2. Extract DB
const dbMatch = htmlContent.match(/const DB = \{[\s\S]*?\};\s*\/\* ═══════════════════════════════════════════════\s*STARFIELD/);
if (!dbMatch) throw new Error("DB not found");
let dbContent = dbMatch[0].replace(/\/\* ═══════════════════════════════════════════════\s*STARFIELD/, '').trim();
fs.writeFileSync('js/db.js', dbContent + '\n');

// 3. Extract Engine
const engineStart = htmlContent.indexOf('const Starfield = (() => {');
const engineEnd = htmlContent.indexOf('const Game = (() => {');
let engineContent = htmlContent.substring(engineStart, engineEnd).trim();
// Prepend the comment blocks for context
engineContent = `/* ═══════════════════════════════════════════════
   STARFIELD
═══════════════════════════════════════════════ */\n` + engineContent;
fs.writeFileSync('js/engine.js', engineContent + '\n');

// 4. Extract Game
const gameStart = htmlContent.indexOf('const Game = (() => {');
const gameEnd = htmlContent.lastIndexOf('})();'); // Game IIFE end
let gameContent = htmlContent.substring(gameStart, gameEnd + 5).trim();
gameContent = `/* ═══════════════════════════════════════════════
   GAME
═══════════════════════════════════════════════ */\n` + gameContent + '\n\nwindow.addEventListener(\'load\', () => Game.init());\n';
fs.writeFileSync('js/game.js', gameContent);

// 5. Build clean index.html
const cleanHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>도기탐정: 태양풍 방어</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=Noto+Sans+KR:wght@400;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/style.css">
  <script src="https://html2canvas.hertzen.com/dist/html2canvas.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>
</head>
<body>
  <div id="app">
    <canvas id="starfield"></canvas>
    <div id="full-bg"></div>

    <!-- HUD -->
    <div id="hud">
      <div class="hud-col">
        <span class="hud-label">TIME</span>
        <span class="hud-val" id="hud-timer">00:00</span>
      </div>
      <div id="hud-bar-wrap"><div id="hud-bar"></div></div>
      <div class="hud-col">
        <span class="hud-label">진행</span>
        <span class="hud-val"><span id="hud-pct">0</span>%</span>
      </div>
    </div>

    <!-- INTRO -->
    <div id="screen-intro" class="screen">
      <div class="intro-hero">
        <div class="badge">포천 아트밸리 천문과학관</div>
        <div class="logo-title">DOGGY</div>
        <div class="logo-sub">SOLAR WIND DEFENSE</div>
        <p class="intro-desc">강력한 태양풍이 지구를 향해 오고 있다<br>전시관을 탐험하며 14개의 임무를 완수하라</p>
      </div>
      <div class="glass">
        <input class="field" id="nick" type="text" placeholder="도기 탐정의 코드명" maxlength="10" autocomplete="off">
        <button class="btn btn-primary" id="btn-start">▶ 작전 개시</button>
        <p style="text-align:center;font-size:11px;opacity:.38;margin-top:12px;line-height:1.6">
          오답 시 해당 구역부터 다시 시작 &nbsp;·&nbsp; 진행 자동 저장
        </p>
      </div>
    </div>

    <!-- STORY -->
    <div id="screen-story" class="screen">
      <div class="split-layout" id="story-layout">
        <div class="monitor-area"><div id="story-monitor" class="monitor-box"></div></div>
        <div class="control-area">
          <div class="story-stage" id="story-stage"></div>
          <div class="char-card">
            <div class="char-name">🔭 &nbsp;도기 탐정</div>
            <div id="story-text"></div>
            <span class="tap-cue">화면을 탭하여 계속 →</span>
          </div>
        </div>
      </div>
    </div>

    <!-- MISSION -->
    <div id="screen-mission" class="screen">
      <div class="split-layout">
        <div class="monitor-area"><div id="mission-monitor" class="monitor-box"></div></div>
        <div class="control-area">
          <div class="mission-hdr">
            <span class="m-badge" id="m-badge">M01</span>
            <span class="m-title" id="m-title"></span>
          </div>
          <div class="hc-strip">⚡ 오답 시 해당 구역 처음부터 재시작</div>
          <div class="q-card"><div id="mission-q"></div></div>
          <div class="guide-text" id="guide-text">
            <span class="guide-icon">📍</span>
            <span id="guide-msg"></span>
          </div>
          
          <div id="choice-area"></div>
          <div id="circuit-area" style="display:none; flex-direction:column; align-items:center;"></div>
          <div id="line-area" style="display:none; flex-direction:column; align-items:center; width:100%;"></div>
          <div id="morse-area" style="display:none; flex-direction:column; width:100%;"></div>
          <div id="mash-area" style="display:none; flex-direction:column; align-items:center; justify-content:center; width:100%; height:200px;"></div>
          
          <div id="text-area">
            <input class="field" id="m-input" type="text" placeholder="정답을 입력하세요" autocomplete="off">
          </div>
          <div class="mission-actions">
            <button class="btn btn-primary" id="btn-submit" style="display:none">데이터 송신 →</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ENDING -->
    <div id="screen-ending" class="screen" style="padding: 24px; align-items: center; justify-content: center; overflow-y: auto;">
      <div id="cert-area" class="cert-card-premium">
        <div class="cert-logo-wrap"><img src="assets/logo_cert.webp" alt="Logo" class="cert-logo"></div>
        <div class="cert-badge-premium">방탈출 성공 인증서</div>
        <div class="cert-nick-wrap">
          <div class="cert-nick" id="res-nick"></div>
          <div class="cert-sub">지구를 구한 자랑스러운 탐정님!</div>
        </div>
        <div class="cert-stats-row">
          <div class="c-stat-box"><div class="c-stat-lbl">소요 시간</div><div class="c-stat-val" id="res-time">--:--</div></div>
          <div class="c-stat-box"><div class="c-stat-lbl">총 시도</div><div class="c-stat-val" id="res-attempts">1회</div></div>
        </div>
        <div id="grade-msg" class="cert-msg"></div>
        <img src="assets/caeti_explorer.webp" alt="Mascot" class="end-mascot-cert">
        <div class="cert-notice">
          📸 인증서를 저장한 후 <b>15분 내로</b> 로비로 이동하여<br><b>체험부스 체험권</b>을 받으세요!
        </div>
        <div id="res-date" class="cert-date"></div>
      </div>
      <div style="width: 100%; max-width: 400px; padding: 20px 0 0; display: flex; flex-direction: column; gap: 10px;">
        <button class="btn btn-primary" id="btn-save-image">📸 이미지 저장하기</button>
      </div>
    </div>

    <!-- OVERLAYS -->
    <div id="ov-restart" class="overlay">
      <div class="icon">⚠️</div>
      <div class="title">시스템 오류!</div>
      <div class="sub">보안 규정: 해당 구역을 재시작합니다</div>
      <div id="restart-count">3</div>
    </div>

    <div id="ov-confirm" class="overlay">
      <div class="glass confirm-card">
        <div class="confirm-eyebrow">⚠ HARDCORE MODE</div>
        <div class="confirm-q">이 답으로 제출하시겠습니까?</div>
        <div class="confirm-ans" id="confirm-ans"></div>
        <div class="confirm-row">
          <button class="btn btn-cancel" id="btn-cancel">취소</button>
          <button class="btn btn-primary" id="btn-ok">제출</button>
        </div>
      </div>
    </div>

  </div><!-- /#app -->

  <!-- Scripts -->
  <script src="js/db.js"></script>
  <script src="js/engine.js"></script>
  <script src="js/modules/circuit.js"></script>
  <script src="js/modules/line.js"></script>
  <script src="js/modules/morse.js"></script>
  <script src="js/modules/mash.js"></script>
  <script src="js/game.js"></script>
</body>
</html>`;

fs.writeFileSync('index.html', cleanHtml);
console.log("Extraction complete.");

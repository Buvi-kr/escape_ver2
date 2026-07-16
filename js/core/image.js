/* ═══════════════════════════════════════════════
   IMAGE — 스마트 이미지 로딩 & 프롬프트 텍스트 폴백
   에셋이 존재하지 않을 시, 이미지가 들어갈 자리에 
   상세 프롬프트(장면, 표정 묘사 등)를 텍스트로 띄워줍니다.
═══════════════════════════════════════════════ */
const ImageLoader = (() => {
  const EXT = ['webp', 'png', 'jpg'];
  const cache = {}; // baseName → resolved URL or null

  function tryLoad(baseName, onSuccess, onFail) {
    if (!baseName) { if (onFail) onFail(); return; }
    if (cache[baseName] !== undefined) {
      cache[baseName] ? onSuccess(cache[baseName]) : (onFail && onFail());
      return;
    }
    let i = 0;
    (function next() {
      if (i >= EXT.length) { cache[baseName] = null; if (onFail) onFail(); return; }
      const url = `assets/${baseName}.${EXT[i]}`;
      const img = new Image();
      img.onload = () => { cache[baseName] = url; onSuccess(url); };
      img.onerror = () => { i++; next(); };
      img.src = url;
    })();
  }

  function applyBg(el, baseName, promptText, stageIndex) {
    if (!el) return;
    const si = stageIndex || 0;
    const sc = CONFIG.STAGE_COLORS[si] || CONFIG.STAGE_COLORS[0];
    const isPortrait = el.classList.contains('dlg-portrait');

    // 우선 기본 폴백(그라데이션 등)으로 세팅
    el.style.backgroundImage = sc.fallback || 'linear-gradient(135deg,#111,#222)';
    el.style.backgroundSize = isPortrait ? 'contain' : 'cover';
    el.style.backgroundPosition = isPortrait ? 'bottom center' : 'center';

    tryLoad(baseName,
      (url) => {
        // 이미지 로드 성공 시 실제 이미지로 교체
        el.style.backgroundImage = `url(${url})`;
        const existing = el.querySelector('.prompt-fallback');
        if (existing) existing.remove();
      },
      () => {
        // 실패 시: 프롬프트 텍스트를 화면 중앙에 오버레이
        if (promptText) {
          let fallback = el.querySelector('.prompt-fallback');
          if (!fallback) {
            fallback = document.createElement('div');
            fallback.className = 'prompt-fallback';
            fallback.style.cssText = 'position:absolute; top:0; left:0; width:100%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:20px; text-align:center; box-sizing:border-box; pointer-events:none; z-index:0;';
            el.appendChild(fallback);
          }
          fallback.innerHTML = `
            <span style="font-size:32px; margin-bottom:8px;">🎨</span>
            <span style="font-size:14px; font-weight:700; color:#fff; background:rgba(0,0,0,0.6); padding:8px 12px; border-radius:8px; line-height:1.4; word-break:keep-all; border:1px solid rgba(255,255,255,0.2);">
              [프롬프트]<br>${promptText}
            </span>
          `;
          if (window.getComputedStyle(el).position === 'static') {
            el.style.position = 'relative';
          }
        }
      }
    );
  }

  function applyImg(el, baseName, promptText) {
    if (!el) return;
    tryLoad(baseName,
      (url) => {
        el.src = url;
      },
      () => {
        // img 태그 자체를 숨기고 옆에 프롬프트를 띄우거나, 부모 요소를 통해 처리
        // 가장 간단한 방법은 svg 플레이스홀더를 data URI로 넣는 것
        if (promptText) {
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 200 100">
            <rect width="200" height="100" fill="#222" stroke="#555" stroke-width="2"/>
            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#ddd" font-size="12" font-family="sans-serif">${promptText}</text>
          </svg>`;
          el.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        } else {
          el.style.display = 'none';
        }
      }
    );
  }

  return { tryLoad, applyBg, applyImg };
})();

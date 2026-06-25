const LinePuzzle = (() => {
  let canvas, ctx;
  const COLS = 6;
  const ROWS = 6;
  let cellSize = 0;

  const COLORS = {
    1: '#ff3366', // Red
    2: '#20c997', // Green
    3: '#00f2fe', // Blue
    4: '#ff8c00', // Orange
    5: '#ffe600'  // Yellow
  };

  // Node locations exactly from the SECOND photo
  const nodes = [
    { c: 1, r: 0, color: 5 }, // Yellow
    { c: 1, r: 2, color: 5 },
    { c: 2, r: 0, color: 2 }, // Green
    { c: 2, r: 2, color: 2 },
    { c: 1, r: 1, color: 1 }, // Red
    { c: 4, r: 4, color: 1 },
    { c: 3, r: 2, color: 3 }, // Blue
    { c: 1, r: 4, color: 3 }
  ];

  let paths = {
    1: [], 2: [], 3: [], 4: [], 5: []
  };

  let activeColor = null;
  let isDragging = false;
  let currentMousePos = { x: 0, y: 0 };
  let onResolveCb = null;
  let isSolved = false;

  // Named handler for proper cleanup
  const up = () => {
    if (!isDragging) return;
    isDragging = false;
    draw();
    checkWin();
  };

  function resize() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const size = Math.min(rect.width, 350); // max size
    canvas.width = size;
    canvas.height = size;
    cellSize = size / COLS;
    draw();
  }

  function getEventPos(e) {
    const rect = canvas.getBoundingClientRect();
    if (e.touches && e.touches.length > 0) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function getCellFromPos(x, y) {
    const c = Math.floor(x / cellSize);
    const r = Math.floor(y / cellSize);
    if (c >= 0 && c < COLS && r >= 0 && r < ROWS) return { c, r };
    return null;
  }

  function getNodeAt(c, r) {
    return nodes.find(n => n.c === c && n.r === r);
  }

  function getPathAt(c, r) {
    for (let color in paths) {
      const idx = paths[color].findIndex(p => p.c === c && p.r === r);
      if (idx !== -1) return { color: parseInt(color), idx };
    }
    return null;
  }

  function isAdjacent(p1, p2) {
    return Math.abs(p1.c - p2.c) + Math.abs(p1.r - p2.r) === 1;
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= COLS; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw paths
    ctx.lineWidth = cellSize * 0.3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let color in paths) {
      const path = paths[color];
      if (path.length > 0) {
        ctx.strokeStyle = COLORS[color];
        ctx.beginPath();
        ctx.moveTo(path[0].c * cellSize + cellSize / 2, path[0].r * cellSize + cellSize / 2);
        for (let i = 1; i < path.length; i++) {
          ctx.lineTo(path[i].c * cellSize + cellSize / 2, path[i].r * cellSize + cellSize / 2);
        }
        
        // Draw drag extension
        if (isDragging && activeColor === parseInt(color)) {
          ctx.lineTo(currentMousePos.x, currentMousePos.y);
        }
        ctx.stroke();
      }
    }

    // Draw nodes
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.c * cellSize + cellSize / 2, n.r * cellSize + cellSize / 2, cellSize * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = COLORS[n.color];
      ctx.shadowBlur = 10;
      ctx.shadowColor = COLORS[n.color];
      ctx.fill();
      
      // inner circle
      ctx.beginPath();
      ctx.arc(n.c * cellSize + cellSize / 2, n.r * cellSize + cellSize / 2, cellSize * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.shadowBlur = 0;
      ctx.fill();
    });
    ctx.shadowBlur = 0;
  }

  function checkWin() {
    // A pair is fully connected if its path starts at one node and ends at the other
    let connectedPairs = 0;
    const uniqueColors = new Set(nodes.map(n => n.color)).size;
    
    for (let c = 1; c <= 5; c++) {
      const path = paths[c];
      const colorNodes = nodes.filter(n => n.color === c);
      if (path.length > 1 && colorNodes.length === 2) {
        const first = path[0];
        const last = path[path.length - 1];
        const hasStart = colorNodes.some(n => n.c === first.c && n.r === first.r);
        const hasEnd = colorNodes.some(n => n.c === last.c && n.r === last.r);
        if (hasStart && hasEnd && (first.c !== last.c || first.r !== last.r)) {
          connectedPairs++;
        }
      }
    }

    if (connectedPairs === uniqueColors && !isSolved) {
      isSolved = true;
      canvas.dataset.locked = "1";
      if(window.Sfx) Sfx.fanfare && Sfx.fanfare();
      setTimeout(() => {
        if (onResolveCb) onResolveCb(true);
      }, 1000);
    }
  }

  function bindEvents() {
    const down = (e) => {
      if (canvas.dataset.locked || isSolved) return;
      const pos = getEventPos(e);
      const cell = getCellFromPos(pos.x, pos.y);
      if (!cell) return;

      const node = getNodeAt(cell.c, cell.r);
      const existingPath = getPathAt(cell.c, cell.r);

      if (node) {
        activeColor = node.color;
        isDragging = true;
        currentMousePos = pos;
        paths[activeColor] = [cell]; // start new
        if(window.Sfx) Sfx.tap();
      } else if (existingPath) {
        activeColor = existingPath.color;
        isDragging = true;
        currentMousePos = pos;
        // Truncate path
        paths[activeColor] = paths[activeColor].slice(0, existingPath.idx + 1);
        if(window.Sfx) Sfx.tap();
      }
      draw();
    };

    const move = (e) => {
      if (!isDragging || activeColor === null) return;
      e.preventDefault();
      currentMousePos = getEventPos(e);
      
      const cell = getCellFromPos(currentMousePos.x, currentMousePos.y);
      if (cell) {
        const path = paths[activeColor];
        const lastCell = path[path.length - 1];
        
        if (cell.c !== lastCell.c || cell.r !== lastCell.r) {
          if (isAdjacent(cell, lastCell)) {
            const node = getNodeAt(cell.c, cell.r);
            const pathInfo = getPathAt(cell.c, cell.r);

            // Backtracking on own path
            if (pathInfo && pathInfo.color === activeColor) {
               paths[activeColor] = paths[activeColor].slice(0, pathInfo.idx + 1);
               if(window.Sfx) Sfx.tap();
            } 
            // Running into other node
            else if (node && node.color !== activeColor) {
               // block
            }
            // Running into own node (Finish!)
            else if (node && node.color === activeColor) {
               paths[activeColor].push(cell);
               isDragging = false;
               if(window.Sfx) Sfx.correct();
               checkWin();
            }
            // Running into empty space or crossing other path
            else {
              if (pathInfo && pathInfo.color !== activeColor) {
                 // Cut other path
                 paths[pathInfo.color] = paths[pathInfo.color].slice(0, pathInfo.idx);
              }
              paths[activeColor].push(cell);
              if(window.Sfx) Sfx.tap();
            }
          }
        }
      }
      draw();
    };

    canvas.addEventListener('mousedown', down);
    canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    
    canvas.addEventListener('touchstart', down, {passive: false});
    canvas.addEventListener('touchmove', move, {passive: false});
    window.addEventListener('touchend', up);
  }

  return {
    init(containerId, missionData, onResolve) {
      onResolveCb = onResolve;
      isSolved = false;
      paths = { 1: [], 2: [], 3: [], 4: [], 5: [] };
      activeColor = null;
      isDragging = false;

      const container = document.getElementById(containerId);
      container.innerHTML = '';
      container.style.display = 'flex';
      delete container.dataset.locked;

      canvas = document.createElement('canvas');
      container.appendChild(canvas);

      ctx = canvas.getContext('2d');
      
      bindEvents();
      
      window.addEventListener('resize', resize);
      setTimeout(resize, 10);
    },
    clear(containerId) {
      const container = document.getElementById(containerId);
      if (container) {
        container.innerHTML = '';
        container.style.display = 'none';
      }
      window.removeEventListener('resize', resize);
      window.removeEventListener('mouseup', up);
      window.removeEventListener('touchend', up);
    }
  };
})();

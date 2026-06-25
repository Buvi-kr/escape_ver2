const CircuitPuzzle = (() => {
  // Grid size (reduced to 3x3 for faster gameplay)
  const COLS = 3;
  const ROWS = 3;
  
  // Directions: 0:Top, 1:Right, 2:Bottom, 3:Left
  // Types: 'straight' [0,2], 'corner' [0,1], 'start' (connects down), 'end' (connects up)
  
  // Initial puzzle state (scrambled 3x3)
  const initialGrid = [
    { type: 'straight', rot: 0 }, { type: 'corner', rot: 1 }, { type: 'corner', rot: 0 },
    { type: 'corner', rot: 3 },   { type: 'straight', rot: 0 }, { type: 'straight', rot: 1 },
    { type: 'corner', rot: 2 },   { type: 'corner', rot: 2 }, { type: 'corner', rot: 1 }
  ];

  // Base connections for rot = 0
  const baseConnections = {
    'straight': [0, 2], // Top, Bottom
    'corner': [1, 2],   // Right, Bottom
  };

  let grid = [];
  let onResolveCb = null;

  function getConnections(cell) {
    const base = baseConnections[cell.type];
    if (!base) return [];
    return base.map(d => (d + cell.rot) % 4);
  }

  function updateConnections() {
    // Reset all connected states
    document.querySelectorAll('.circuit-cell').forEach(el => el.classList.remove('connected'));
    
    // Check if Top-center cell (1) connects to Top (0)
    const startCell = grid[1];
    if (!getConnections(startCell).includes(0)) return false;

    const visited = new Set();
    const stack = [1]; // Start at index 1
    
    while (stack.length > 0) {
      const curr = stack.pop();
      if (visited.has(curr)) continue;
      visited.add(curr);

      // Add connected class to this cell
      const el = document.getElementById(`circuit-cell-${curr}`);
      if (el) el.classList.add('connected');

      const x = curr % COLS;
      const y = Math.floor(curr / COLS);
      const conns = getConnections(grid[curr]);

      const neighbors = [
        { d: 0, nx: x, ny: y - 1, opp: 2 },
        { d: 1, nx: x + 1, ny: y, opp: 3 },
        { d: 2, nx: x, ny: y + 1, opp: 0 },
        { d: 3, nx: x - 1, ny: y, opp: 1 }
      ];

      for (let n of neighbors) {
        if (conns.includes(n.d)) {
          if (n.nx >= 0 && n.nx < COLS && n.ny >= 0 && n.ny < ROWS) {
            const nIdx = n.ny * COLS + n.nx;
            const nConns = getConnections(grid[nIdx]);
            if (nConns.includes(n.opp)) {
              stack.push(nIdx);
            }
          }
        }
      }
    }
    
    // Check if Bottom-center cell (7) is visited AND it connects to Bottom (2)
    if (visited.has(7)) {
      if (getConnections(grid[7]).includes(2)) return true;
    }
    return false;
  }

  function renderGrid(containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    // Core (Start) indicator pipe
    const startPipe = document.createElement('div');
    startPipe.className = 'circuit-io circuit-start-pipe';
    container.appendChild(startPipe);

    const wrapper = document.createElement('div');
    wrapper.className = 'circuit-grid';

    grid.forEach((cell, i) => {
      const el = document.createElement('div');
      el.id = `circuit-cell-${i}`;
      el.className = 'circuit-cell ' + cell.type;
      el.style.transform = `rotate(${cell.rot * 90}deg)`;
      
      const pipe = document.createElement('div');
      pipe.className = 'pipe';
      el.appendChild(pipe);

      el.onclick = () => {
        if (container.dataset.locked) return;
        Sfx.tap();
        cell.rot = (cell.rot + 1) % 4;
        el.style.transform = `rotate(${cell.rot * 90}deg)`;
        
        if (updateConnections()) {
          container.dataset.locked = '1';
          setTimeout(() => {
            wrapper.classList.add('circuit-solved');
            startPipe.classList.add('connected');
            endPipe.classList.add('connected');
            setTimeout(() => {
              if (onResolveCb) onResolveCb(true);
            }, 1000);
          }, 300);
        }
      };
      
      wrapper.appendChild(el);
    });

    container.appendChild(wrapper);

    // Surface (End) indicator pipe
    const endPipe = document.createElement('div');
    endPipe.className = 'circuit-io circuit-end-pipe';
    container.appendChild(endPipe);
    
    // Check initial state
    updateConnections();
  }

  return {
    init(containerId, missionData, onResolve) {
      grid = JSON.parse(JSON.stringify(initialGrid)); // reset grid
      onResolveCb = onResolve;
      const container = document.getElementById(containerId);
      delete container.dataset.locked;
      container.style.display = 'flex';
      renderGrid(containerId);
    },
    clear(containerId) {
      const container = document.getElementById(containerId);
      if (container) {
        container.innerHTML = '';
        container.style.display = 'none';
      }
    }
  };
})();

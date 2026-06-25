const fs = require('fs');

let content = fs.readFileSync('js/game.js', 'utf8');

const targetStartStr = `        const ca = document.getElementById('choice-area');`;
const targetEndStr = `          inp.onkeydown = e => { if (e.key === 'Enter') doSubmit(); };\n        }`;

const startIndex = content.indexOf(targetStartStr);
const endIndex = content.indexOf(targetEndStr) + targetEndStr.length;

if(startIndex === -1 || endIndex === -1) {
  throw new Error("Target strings not found");
}

const newLogic = `        const ca = document.getElementById('choice-area');
        const ta = document.getElementById('text-area');
        const circuitArea = document.getElementById('circuit-area');
        const lineArea = document.getElementById('line-area');
        const morseArea = document.getElementById('morse-area');
        const mashArea = document.getElementById('mash-area');
        const sub = document.getElementById('btn-submit');
        const inp = document.getElementById('m-input');

        // Hide all areas first
        [ca, ta, circuitArea, lineArea, morseArea, mashArea].forEach(el => {
          if (el) el.style.display = 'none';
        });
        sub.style.display = 'none';
        
        // Clear modules
        if (window.CircuitPuzzle) CircuitPuzzle.clear('circuit-area');
        if (window.LinePuzzle) LinePuzzle.clear('line-area');
        if (window.MorsePuzzle) MorsePuzzle.clear('morse-area');
        if (window.MashPuzzle) MashPuzzle.clear('mash-area');

        switch (mission.type) {
          case 'choice':
            ca.style.display = 'flex';
            ca.innerHTML = '';
            delete ca.dataset.locked;
            mission.opts.forEach((opt, i) => {
              const b = document.createElement('button');
              b.className = 'opt';
              b.innerHTML = \`<span class="opt-n">\${i + 1}</span><span>\${opt}</span>\`;
              b.addEventListener('click', () => {
                if (ca.dataset.locked) return;
                ca.dataset.locked = '1';
                Sfx.tap();
                confirm_(opt, () => resolve(i === mission.ans, b), () => { delete ca.dataset.locked; });
              });
              ca.appendChild(b);
            });
            break;

          case 'circuit':
            circuitArea.style.display = 'flex';
            if (window.CircuitPuzzle) {
              CircuitPuzzle.init('circuit-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'line':
            lineArea.style.display = 'flex';
            if (window.LinePuzzle) {
              LinePuzzle.init('line-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'morse':
            morseArea.style.display = 'flex';
            if (window.MorsePuzzle) {
              MorsePuzzle.init('morse-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'mash':
            mashArea.style.display = 'flex';
            if (window.MashPuzzle) {
              MashPuzzle.init('mash-area', mission, (correct) => resolve(correct));
            }
            break;

          case 'text':
          default:
            ta.style.display = 'flex';
            sub.style.display = 'block';
            inp.value = '';
            inp.className = 'field';

            const doSubmit = () => {
              const v = inp.value.trim();
              if (!v) return;
              Sfx.tap();
              confirm_(v, () => {
                const ok = v.replace(/\\s/g, '').toLowerCase() === mission.ans.replace(/\\s/g, '').toLowerCase();
                inp.className = 'field ' + (ok ? 'ok' : 'bad');
                resolve(ok);
              }, () => { });
            };

            sub.onclick = doSubmit;
            inp.onkeydown = e => { if (e.key === 'Enter') doSubmit(); };
            break;
        }`;

const newContent = content.substring(0, startIndex) + newLogic + content.substring(endIndex);
fs.writeFileSync('js/game.js', newContent);
console.log("game.js updated successfully");

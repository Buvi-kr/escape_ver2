const fs = require('fs');
let code = fs.readFileSync('js/db.js', 'utf8');
const dbStr = code.replace('const DB = ', '').replace(/;\s*$/, '');
const DB = eval('(' + dbStr + ')');

let output = '';
DB.stages.forEach(s => {
  output += `\n[${s.name}]\n`;
  s.missions.forEach(m => {
    output += `M${m.id}: ${m.targetLocation || '미니게임'}\n`;
  });
});
console.log(output);

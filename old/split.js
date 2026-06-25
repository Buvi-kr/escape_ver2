const fs = require('fs');

const htmlContent = fs.readFileSync('index.html', 'utf8');

// 1. Extract CSS
const styleStart = htmlContent.indexOf('<style>');
const styleEnd = htmlContent.indexOf('</style>');
const cssContent = htmlContent.substring(styleStart + 7, styleEnd).trim();
fs.writeFileSync('css/style.css', cssContent);

// 2. Extract DB
const scriptStart = htmlContent.indexOf('<script>');
const dbStart = htmlContent.indexOf('const DB = {', scriptStart);
const starfieldStart = htmlContent.indexOf('/* ═══════════════════════════════════════════════\n       STARFIELD', dbStart);
let dbContent = htmlContent.substring(dbStart, starfieldStart).trim();
if(dbContent.endsWith(';')) dbContent = dbContent.slice(0, -1); // remove trailing semicolon
fs.writeFileSync('js/db.js', dbContent + ';\n');

// 3. Extract Engine
const gameStart = htmlContent.indexOf('/* ═══════════════════════════════════════════════\n       GAME');
const engineContent = htmlContent.substring(starfieldStart, gameStart).trim();
fs.writeFileSync('js/engine.js', engineContent + '\n');

// 4. Extract Game
const scriptEnd = htmlContent.indexOf('</script>');
const gameContentRaw = htmlContent.substring(gameStart, scriptEnd).trim();
fs.writeFileSync('js/game.js', gameContentRaw + '\n');

// 5. Build new index.html
const newHtml = htmlContent.substring(0, styleStart) + 
  '  <link rel="stylesheet" href="css/style.css">\n' +
  htmlContent.substring(styleEnd + 8, scriptStart) +
  '  <script src="js/db.js"></script>\n' +
  '  <script src="js/engine.js"></script>\n' +
  '  <script src="js/modules/circuit.js"></script>\n' +
  '  <script src="js/modules/line.js"></script>\n' +
  '  <script src="js/modules/morse.js"></script>\n' +
  '  <script src="js/modules/mash.js"></script>\n' +
  '  <script src="js/game.js"></script>\n' +
  htmlContent.substring(scriptEnd + 9);

fs.writeFileSync('index.html', newHtml);
console.log("Split completed");

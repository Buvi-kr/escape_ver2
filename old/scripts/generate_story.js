const fs = require('fs');

// Read DB
let code = fs.readFileSync('./js/db.js', 'utf8');
const dbStr = code.replace('const DB = ', '').replace(/;\s*$/, '');
const DB = eval('(' + dbStr + ')');

let md = '# 🚀 포천아트밸리 방탈출 게임 (escape_ver2) 최신 데이터 총정리\n\n';
md += '이 문서는 실제 게임에 적용된 `js/db.js` 데이터를 바탕으로 100% 동기화하여 자동 정리된 최신 버전의 기획 문서입니다. (마지막 동기화 반영 완료)\n\n';

DB.stages.forEach((stage, sIdx) => {
  md += `## Stage ${sIdx}: ${stage.name}\n\n`;
  if (stage.storyIntro) {
    md += `### [스토리 인트로]\n`;
    stage.storyIntro.forEach(dlg => {
      md += `- **${dlg.speaker}**: "${dlg.text}"\n`;
    });
    md += '\n';
  }
  
  stage.missions.forEach(m => {
    md += `### 미션 ${m.id}: ${m.log || '미니게임'}\n`;
    md += `- **위치/장소**: ${m.targetLocation || '(모바일 내 미니게임)'}\n`;
    md += `- **타입**: ${m.type === 'choice' ? '객관식' : m.type === 'text' ? '주관식' : '미니게임 (' + m.type + ')'}\n`;
    md += `- **문제**: ${m.q}\n`;
    
    if (m.type === 'choice') {
      md += `- **선택지**:\n`;
      m.opts.forEach((o, i) => {
         const isAns = (i === m.ans) ? ' (정답)' : '';
         md += `  ${i+1}. ${o}${isAns}\n`;
      });
    } else if (m.type === 'text') {
      md += `- **정답**: ${m.ans}\n`;
    }
    
    md += `- **가이드**: ${m.guide}\n`;
    if (m.promptSolving) md += `- **이미지 프롬프트**: ${m.promptSolving}\n`;
    
    if (m.storyBefore) {
      md += `\n  **[미션 전 대화]**\n`;
      m.storyBefore.forEach(dlg => {
         md += `  - **${dlg.speaker}**: "${dlg.text}"\n`;
      });
    }
    if (m.storySolved) {
      md += `\n  **[해결 후 대화]**\n`;
      m.storySolved.forEach(dlg => {
         md += `  - **${dlg.speaker}**: "${dlg.text}"\n`;
      });
    }
    md += '\n';
  });
  
  if (stage.storyOutro) {
    md += `### [스토리 아웃트로]\n`;
    stage.storyOutro.forEach(dlg => {
      md += `- **${dlg.speaker}**: "${dlg.text}"\n`;
    });
    md += '\n';
  }
  md += `---\n\n`;
});

fs.writeFileSync('./story/전체_대사_모음집.md', md, 'utf8');
fs.writeFileSync('./story/00_최신_게임데이터_총정리.md', md, 'utf8');
console.log('Successfully extracted DB data to story folder');

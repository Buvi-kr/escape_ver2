const fs = require('fs');
const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');

const newDB = `    const DB = {
      prologue: {
        text: "🚨 긴급 상황! 강력한 태양풍이 지구를 향해 접근 중이야!\\n\\n포천 아트밸리 천문과학관의 '오메가 방어 시스템'을 가동해야 해. 하지만 시스템 코드가 전시실 곳곳에 흩어져 버렸어. 도기 탐정, 우리와 함께 14개의 미션을 해결하고 지구를 지켜줘!",
        img: "assets/intro_bg.webp"
      },
      stages: [
        {
          name: "INTRO · 로비", missions: [
            {
              id: 1, type: "text",
              q: "국제 우주정거장은 어떤 영어 약자일까요?",
              ans: "ISS",
              guide: "로비 보안 패널에 적혀있는 약자를 찾아봐!",
              log: "시스템 로그인 · ISS 동기화",
              imgBefore: "assets/intro_bg.webp", imgSolving: "assets/lobby_iss.webp", imgSolved: "assets/pouri_intro.webp",
              storyBefore: "긴급 상황! 강력한 태양풍이 관측됐어. 지구 방어막 '오메가 베리어'를 켜야 해! 우선 ISS 데이터를 동기화하자.",
              storySolved: "로그인 성공! 하지만 방어막 연료인 산소 에너지가 부족해. 지구의 탄생 데이터를 분석하러 가자!"
            }
          ]
        },
        {
          name: "1전시실 · 지구 이야기", missions: [
            {
              id: 2, type: "choice",
              q: "뜨거운 열기를 식혀주고 생명이 태어날 수 있게 해준 이것은?",
              opts: ["빙하", "바다", "대기", "화산"], ans: 1,
              guide: "하늘에서 내린 비가 모여 만들어졌어요. 1전시실 지구 탄생 전시물에서 확인해봐!",
              log: "산소 시스템 복구 데이터",
              imgBefore: "assets/stage1_m02_before.webp", imgSolving: "assets/stage1_m02_solving.webp", imgSolved: "assets/stage1_m02_solved.webp",
              storyBefore: "지구의 탄생 초기, 거대한 바다가 생겨나며 생명이 태어났어. 산소 에너지를 복구하려면 이 데이터가 필요해!",
              storySolved: "산소 복구 완료! 하지만 태양풍의 열기가 너무 뜨거워. 지구의 코어 에너지가 필요해!"
            },
            {
              id: 3, type: "choice",
              q: "지구 가장 깊은 곳, 철과 니켈이 녹아 출렁거리는 이곳은?",
              opts: ["지각", "맨틀", "외핵", "내핵"], ans: 2,
              guide: "너무 뜨거워서 금속이 '액체' 상태인 곳이야. 지구 내부 구조 전시물을 살펴봐!",
              log: "코어 베리어 가동 준비",
              imgBefore: "assets/stage1_m03_before.webp", imgSolving: "assets/stage1_m03_solving.webp", imgSolved: "assets/stage1_m03_solved.webp",
              storyBefore: "지구의 엔진인 코어를 안정화해야 해. 액체 상태로 출렁거리며 자기장을 만드는 그곳의 이름은?",
              storySolved: "내부 구조 확인 완료! 다음 데이터를 찾아야 해."
            },
            {
              id: 4, type: "text",
              q: "지구가 마그마로 끓고 있을 때, 충돌한 행성의 이름은?",
              ans: "테이아",
              guide: "1전시실 계단 아래에 있는 달 탄생과 관련된 게시물을 찾아봐!",
              log: "중력 엔진 · 달 동기화",
              imgBefore: "assets/stage1_m04_before.webp", imgSolving: "assets/stage1_m04_solving.webp", imgSolved: "assets/stage1_m04_solved.webp",
              storyBefore: "거대한 행성이 지구와 충돌하며 달이 만들어졌어. 그 행성의 이름을 입력해 중력 동기화를 완료하자!",
              storySolved: "동기화 완료! 이제 코어 에너지를 끌어올리기 위해 지열 회로를 연결해야 해."
            },
            {
              id: 5, type: "circuit",
              q: "[에너지 회로 연결]\\n파이프를 회전시켜 내핵부터 지표면까지 에너지가 흐르도록 연결하세요.",
              ans: "puzzle",
              guide: "타일을 터치하면 90도씩 회전합니다. 모든 파이프가 끊기지 않게 연결하세요!",
              log: "지열 에너지 회로 가동",
              imgBefore: "assets/stage1_m05_before.webp", imgSolving: "assets/stage1_m05_solving.webp", imgSolved: "assets/stage1_m05_solved.webp",
              storyBefore: "마그마 에너지가 불안정해! 회로를 잇고 에너지를 지표면으로 끌어올려!",
              storySolved: "1전시실 완료! 코어 에너지가 안정화되었어. 이제 방어막을 쏠 정확한 우주 좌표가 필요해!"
            }
          ]
        },
        {
          name: "2전시실 · 별과 우주", missions: [
            {
              id: 6, type: "choice",
              q: "12월에 태어난 친구들을 지켜주는 별자리는?\\n(11/23~12/24)",
              opts: ["전갈자리", "궁수자리", "물병자리", "사자자리"], ans: 1,
              guide: "황도 12궁 별자리 전시물을 찾아봐! 해당 별자리는 11월 23일~12월 24일생의 수호 별자리야.",
              log: "우주 좌표 매핑",
              imgBefore: "assets/stage2_m06_before.webp", imgSolving: "assets/stage2_m06_solving.webp", imgSolved: "assets/stage2_m06_solved.webp",
              storyBefore: "정확한 우주 좌표가 필요해. 수호자의 암호 별자리를 찾아 좌표를 매핑하자!",
              storySolved: "기초 좌표 확보 완료!"
            },
            {
              id: 7, type: "choice",
              q: "갈릴레이 망원경의 좁은 시야를 넓혀준 망원경은?",
              opts: ["반사 망원경", "케플러식", "뉴턴식", "전파 망원경"], ans: 1,
              guide: "망원경 발달사 전시물에서 각 망원경의 특징을 비교해봐!",
              log: "시야 보정 · 렌즈 정렬",
              imgBefore: "assets/stage2_m07_before.webp", imgSolving: "assets/stage2_m07_solving.webp", imgSolved: "assets/stage2_m07_solved.webp",
              storyBefore: "조준 시스템의 초점이 흐릿해! 망원경 발달사 전시를 살펴보고 시야를 선명하게 교정하자!",
              storySolved: "초점 정렬 완료! 이제 흩어진 별자리의 선을 이어 완벽한 좌표를 만들어야 해!"
            },
            {
              id: 8, type: "line",
              q: "[별자리 복원]\\n밤하늘의 별을 순서대로 드래그하여 별자리를 완성하세요.",
              ans: "puzzle",
              guide: "별을 터치하고 다음 별로 드래그하여 선을 연결하세요.",
              log: "별자리 좌표 정밀 동기화",
              imgBefore: "assets/stage2_m08_before.webp", imgSolving: "assets/stage2_m08_solving.webp", imgSolved: "assets/stage2_m08_solved.webp",
              storyBefore: "별자리의 연결선이 끊어져 있어. 우리가 직접 별들을 이어서 좌표를 완성하자!",
              storySolved: "별자리 좌표 복원 성공! 이제 우주 저편에서 오는 비밀 신호를 해석해야 해!"
            },
            {
              id: 9, type: "text",
              q: "태양계에서 가장 빠르게 돌아서 하루가 짧은 행성은?",
              ans: "목성",
              guide: "행성 정보 게시판에서 각 행성의 자전 주기를 확인해봐!",
              log: "행성 자전 동력 확보",
              imgBefore: "assets/stage2_m09_before.webp", imgSolving: "assets/stage2_m09_solving.webp", imgSolved: "assets/stage2_m09_solved.webp",
              storyBefore: "엄청난 회전 에너지가 필요해. 태양계에서 가장 빨리 회전하는 거대 행성의 힘을 동기화하자!",
              storySolved: "동력 충전 완료! 우주에서 이상한 모스부호 신호가 오고 있어!"
            },
            {
              id: 10, type: "morse",
              q: "[비밀 신호 해독]\\n들려오는 모스부호를 듣고 해독하여 4글자의 영단어를 입력하세요.",
              ans: "MARS",
              guide: "버튼을 눌러 모스부호를 듣고, 표를 참고해 정답(MARS)을 입력하세요.",
              log: "외계 신호 해독 (MARS)",
              imgBefore: "assets/stage2_m10_before.webp", imgSolving: "assets/stage2_m10_solving.webp", imgSolved: "assets/stage2_m10_solved.webp",
              storyBefore: "우주 저편에서 긴급 신호가 도착했어. 모스부호를 해독해서 인증 코드를 입력해!",
              storySolved: "2전시실 완료! 신호 해독 성공! 이제 마지막 3전시실로 이동해 오메가 코어를 켤 준비를 하자!"
            }
          ]
        },
        {
          name: "3전시실 · 최종 방어", missions: [
            {
              id: 11, type: "choice",
              q: "달에서 활동 반경을 넓혀준 '달의 자동차'는?",
              opts: ["월면차", "화성인", "우주셔틀", "탐사선"], ans: 0,
              guide: "달 탐사 장비 모형 앞에서 이름을 찾아봐!",
              log: "달 지형 이동 데이터",
              imgBefore: "assets/stage3_m11_before.webp", imgSolving: "assets/stage3_m11_solving.webp", imgSolved: "assets/stage3_m11_solved.webp",
              storyBefore: "마지막 제어 센터에 도달하려면 달의 험난한 지형을 돌파해야 해. 이동 데이터를 전송해!",
              storySolved: "이동 경로 확보 완료!"
            },
            {
              id: 12, type: "choice",
              q: "밤하늘에서 스스로 빛나는 별들의 정체는?\\n태양과 마찬가지로 고온 가스가 공 모양으로 모인 'OO'이다.",
              opts: ["행성", "항성", "위성", "혜성"], ans: 1,
              guide: "별에 관한 궁금증 전시물을 읽어봐!",
              log: "에너지원 식별 · 안정화",
              imgBefore: "assets/stage3_m12_before.webp", imgSolving: "assets/stage3_m12_solving.webp", imgSolved: "assets/stage3_m12_solved.webp",
              storyBefore: "에너지가 요동치고 있어! 밤하늘에서 스스로 빛나는 별의 정체를 밝혀 시스템을 안정화하자.",
              storySolved: "안정화 성공! 거의 다 왔어!"
            },
            {
              id: 13, type: "text",
              q: "태양 관측을 위해 1995년 발사된 태양 관측 위성의 이름은?",
              ans: "SOHO",
              guide: "태양 관측 위성에 대한 설명 전시물을 읽어봐!",
              log: "최종 제어 시스템 권한",
              imgBefore: "assets/stage3_m13_before.webp", imgSolving: "assets/stage3_m13_solving.webp", imgSolved: "assets/stage3_m13_solved.webp",
              storyBefore: "마지막이야! 태양을 관측하는 위성의 데이터를 가져와서 최종 방어막 제어 권한을 얻자!",
              storySolved: "권한 획득 성공! 드디어 오메가 코어를 직접 가동할 시간이야!"
            },
            {
              id: 14, type: "mash",
              q: "[오메가 코어 가동]\\n화면을 미친 듯이 연타하여 에너지를 100%까지 채우세요!",
              ans: "puzzle",
              guide: "버튼을 빠르게 연속으로 터치하여 에너지를 충전하세요!",
              log: "최종 오메가 베리어 가동",
              imgBefore: "assets/stage3_m14_before.webp", imgSolving: "assets/stage3_m14_solving.webp", imgSolved: "assets/stage3_m14_solved.webp",
              storyBefore: "코어 가동 준비 완료! 네 힘이 필요해! 화면을 엄청나게 연타해서 방어막 에너지를 끝까지 채워!",
              storySolved: "방어막 가동 성공! 엄청난 에너지가 방출되며 태양풍을 막아냈어. 우리가 지구를 지켰어!"
            }
          ]
        }
      ]
    };`;

content = content.replace(/const DB = \{[\s\S]*?\};\s*\/\* ═══════════════════════════════════════════════\s*STARFIELD/, newDB + '\n\n    /* ═══════════════════════════════════════════════\n       STARFIELD');

const htmlMarker = '<div id="text-area">';
const newHtml = `
          <div id="circuit-area" style="display:none; flex-direction:column; align-items:center;"></div>
          <div id="line-area" style="display:none; flex-direction:column; align-items:center; width:100%;"></div>
          <div id="morse-area" style="display:none; flex-direction:column; width:100%;"></div>
          <div id="mash-area" style="display:none; flex-direction:column; align-items:center; justify-content:center; width:100%; height:200px;"></div>
          <div id="text-area">`;
content = content.replace(htmlMarker, newHtml);

fs.writeFileSync(file, content, 'utf8');
console.log('Update successful');

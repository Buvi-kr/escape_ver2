const DB = {
  "prologue": [
    {
      "speaker": "system",
      "text": "2026년 봄. 포천 아트밸리 천문과학관.\n평범한 토요일 오후가, 평범하지 않게 끝나려 한다.",
      "bg": "bg_intro",
      "prompt": "평화로운 포천 아트밸리 천문과학관의 전경, 눈부신 오후 햇살"
    },
    {
      "speaker": "catty",
      "portrait": "catty_serious",
      "text": "…지직… 들리나요? …아무나 들리면 응답해주세요…\n긴급 호출. 천문과학관 관측 시스템 캐티예요.",
      "time": "D-47:00",
      "bg": "bg_space",
      "prompt": "우주 공간에 홀로 떠 있는 구형태의 로봇 인공위성, 긴급 상황을 알리는 붉은 빛 점멸"
    },
    {
      "speaker": "catty",
      "text": "포천 상공 47분 후, CME-7723 \"고르곤\" 도달.\n인공위성 32기 침묵 예상. 정전. 통신두절.\n오메가 베리어 방어 시스템이 가동되어야 해요. 그런데…",
      "portrait": "catty_serious"
    },
    {
      "speaker": "catty",
      "text": "시스템 코드가 전시실 곳곳에 흩어져 있어요.\n탐정님, 도기 탐정님 — 당신이 필요해요.",
      "portrait": "catty_serious"
    },
    {
      "speaker": "doggy",
      "portrait": "doggy_serious",
      "text": "…알겠어. 가자."
    }
  ],
  "stages": [
    {
      "name": "INTRO · 로비",
      "missions": [
        {
          "id": 1,
          "type": "text",
          "q": "국제 우주정거장은 어떤 영어 약자일까요?",
          "ans": "ISS",
          "guide": "1전시실 우주정거장 전시물에 적혀있는 약자를 찾아봐!",
          "log": "시스템 로그인 · 우주정거장 동기화",
          "imgBefore": "m01_1",
          "imgSolving": "m01_2",
          "imgSolved": "m01_3",
          "targetLocation": "1전시실 국제우주정거장 전시물",
          "storyBefore": [
            {
              "speaker": "catty",
              "text": "도기 탐정, 첫 번째 임무예요.\n지구 궤도의 국제 우주정거장과 먼저 동기화해야 방어 시스템에 접근할 수 있어요.",
              "time": "D-47:00",
              "dist": "38,000km",
              "bg": "m01_1",
              "prompt": "꺼져있는 보안 패널을 살피는 도기."
            },
            {
              "speaker": "system",
              "text": "1전시실 우주정거장 전시물에 약자가 적혀있어요. 찾아주세요."
            }
          ],
          "storySolved": [
            {
              "speaker": "catty",
              "text": "동기화 완료. 휴, 잠깐 숨이 트이네요.\n…1전시실로 가요. 거기서 래비가 기다리고 있어요.",
              "time": "D-43:12",
              "dist": "35,500km",
              "bg": "m01_3",
              "prompt": "패널에 초록색 'ACCESS GRANTED'가 뜨며 문이 열리는 장면.",
              "portrait": "catty_smile"
            },
            {
              "speaker": "catty",
              "text": "\"우리가 뭘 지키는지\"부터 다시 봐야 해요."
            }
          ],
          "promptSolving": "모니터에 'ISS' 동기화 코드를 입력하라는 복잡한 암호 화면."
        }
      ]
    },
    {
      "name": "1전시실 · 지구 이야기",
      "missions": [
        {
          "id": 2,
          "type": "choice",
          "q": "뜨거운 열기를 식혀주고 생명이 태어날 수 있게 해준 이것은?",
          "opts": [
            "빙하",
            "바다",
            "대기",
            "화산"
          ],
          "ans": 1,
          "guide": "하늘에서 내린 비가 모여 만들어졌어요. 1전시실 지구 탄생 전시물에서 확인해봐!",
          "log": "산소 시스템 복구 데이터",
          "imgBefore": "m02_1",
          "imgSolving": "m02_2",
          "imgSolved": "m02_3",
          "targetLocation": "1전시실 지구 설명 패널",
          "storyBefore": [
            {
              "speaker": "labby",
              "portrait": "labby_happy",
              "text": "도기야~ 여기야! 나, 래비. 천주호에서 왔어.\n…근데 너 표정 봐. 진짜 큰일 났구나.",
              "bg": "m02_1",
              "prompt": "펄펄 끓는 용암으로 덮인 초기 지구의 디오라마."
            },
            {
              "speaker": "doggy",
              "text": "시간 없어, 래비. 시스템 코드가 흩어졌다고."
            },
            {
              "speaker": "labby",
              "text": "알아. 근데 도기야… 싸우러 가기 전에 한 가지만 보고 가.\n우리가 뭘 지키려 하는 건지."
            },
            {
              "speaker": "labby",
              "text": "천주호 알지? 폐채석장에 빗물이 38년 동안 고여서 만들어진 호수야.\n지구도 처음엔 그랬어. 끓는 돌덩이였는데, 비가 내리고 또 내리고…",
              "time": "D-41:30",
              "dist": "32,000km"
            },
            {
              "speaker": "system",
              "text": "저 디오라마에서 그 푸른 걸 찾아줘. 우리 모두의 첫 숨이야."
            }
          ],
          "storySolved": [
            {
              "speaker": "labby",
              "text": "그래, 바다.\n산소가 거기서 시작됐어. 모든 생명도 거기서.",
              "bg": "m02_3",
              "prompt": "맑고 푸른 바다가 형성된 평화로운 지구."
            },
            {
              "speaker": "labby",
              "text": "…도기야 손이 따뜻해. 이 데이터, 캐티한테 잘 전해줘."
            },
            {
              "speaker": "catty",
              "text": "산소 복원 데이터 수신. 다음 좌표로.",
              "time": "D-38:00",
              "dist": "30,000km"
            }
          ],
          "promptSolving": "붉은 지구 위로 비가 내리기 시작하며 바다가 형성되는 찰나."
        },
        {
          "id": 3,
          "type": "choice",
          "q": "지구 가장 깊은 곳, 철과 니켈이 녹아 출렁거리는 이곳은?",
          "opts": [
            "지각",
            "맨틀",
            "외핵",
            "내핵"
          ],
          "ans": 2,
          "guide": "너무 뜨거워서 금속이 '액체' 상태인 곳이야. 지구 내부 구조 전시물을 살펴봐!",
          "log": "코어 베리어 가동 준비",
          "imgBefore": "m03_1",
          "imgSolving": "m03_2",
          "imgSolved": "m03_3",
          "targetLocation": "1전시실 지구 내부 구조 설명 패널",
          "storyBefore": [
            {
              "speaker": "labby",
              "text": "천주호 깊은 곳은 차갑지만, 지구 더 깊은 곳은 펄펄 끓어.",
              "time": "D-37:00",
              "dist": "28,000km",
              "bg": "m03_1",
              "prompt": "단면이 뚫린 지구 모형."
            },
            {
              "speaker": "labby",
              "text": "철과 니켈이 액체처럼 출렁이며 우리를 지켜주는 자기장을 만들지.\n그게 없으면 태양풍이 그대로 지표면을…"
            },
            {
              "speaker": "labby",
              "text": "…말 안 할게. 어서 찾아줘."
            }
          ],
          "storySolved": [
            {
              "speaker": "catty",
              "text": "코어 자기장 데이터 수신.\n…도기, 고르곤 거리 27,000km. 서둘러요.",
              "time": "D-32:00",
              "dist": "27,000km",
              "bg": "m03_3",
              "prompt": "외핵이 활성화되며 지구를 감싸는 푸른색 자기장 실드가 쳐지는 모습."
            },
            {
              "speaker": "labby",
              "text": "도기야, 지구가 우리를 지켜주는 방식이 이렇게 많아.\n이제 우리가 지켜줄 차례야."
            }
          ],
          "promptSolving": "외핵 부위에 붉은 경고등이 들어온 모니터."
        },
        {
          "id": 4,
          "type": "text",
          "q": "지구가 마그마로 끓고 있을 때, 충돌한 행성의 이름은?",
          "ans": "테이아",
          "guide": "1전시실 계단 아래에 있는 달 탄생과 관련된 게시물을 찾아봐!",
          "log": "중력 엔진 · 달 동기화",
          "imgBefore": "m04_1",
          "imgSolving": "m04_2",
          "imgSolved": "m04_3",
          "targetLocation": "1전시실 계단 아래 게시물 앞",
          "storyBefore": [
            {
              "speaker": "labby",
              "text": "옛날 옛적, 지구가 아주 어렸을 때 한 행성이 부딪혔어.\n그 충돌로 달이 생겼어.",
              "time": "D-30:00",
              "dist": "25,000km",
              "bg": "m04_1",
              "prompt": "지구를 향해 날아오는 거대한 행성."
            },
            {
              "speaker": "labby",
              "text": "우리는 매일 밤 그 흉터를 사랑하며 보고 있는 거야.\n이름이 뭐였는지… 계단 아래 게시물에 있을 거야."
            }
          ],
          "storySolved": [
            {
              "speaker": "labby",
              "text": "그래, 테이아.\n충돌이 끝이 아니었어. 충돌이 시작이었어.",
              "bg": "m04_3",
              "prompt": "충돌 파편들이 뭉쳐 둥글고 아름다운 달이 된 모습."
            },
            {
              "speaker": "labby",
              "text": "도기야, 너도 지금 그래. 무서워도 가는 거야.",
              "portrait": "labby_happy"
            },
            {
              "speaker": "catty",
              "text": "달 중력 동기화 완료.",
              "time": "D-27:00",
              "dist": "23,500km"
            }
          ],
          "promptSolving": "지구와 행성이 충돌하기 직전의 시뮬레이션 화면."
        },
        {
          "id": 5,
          "type": "circuit",
          "q": "[에너지 회로 연결]\n파이프를 회전시켜 내핵부터 지표면까지 에너지가 흐르도록 연결하세요.",
          "ans": "puzzle",
          "guide": "타일을 터치하면 90도씩 회전합니다. 모든 파이프가 끊기지 않게 연결하세요!",
          "log": "지열 에너지 회로 가동",
          "imgBefore": "m05_1",
          "imgSolving": "m05_2",
          "imgSolved": "m05_3",
          "storyBefore": [
            {
              "speaker": "catty",
              "text": "마그마 회로가 불안정해요. 직접 잇어주세요.\n파이프를 돌려서, 내핵부터 지표면까지 끊김 없이.",
              "time": "D-26:00",
              "dist": "22,000km",
              "bg": "m05_1",
              "prompt": "에너지가 끊긴 어두운 파이프라인.",
              "portrait": "catty_serious"
            },
            {
              "speaker": "labby",
              "text": "도기야, 지구의 심장 박동을 듣는 기분으로 해."
            }
          ],
          "storySolved": [
            {
              "speaker": "labby",
              "text": "…도기야. 너 이제 지구의 심장 박동을 손으로 만진 거야.\n이게 우리가 지키려는 거야. 잊지 마.",
              "time": "D-23:00",
              "dist": "21,000km",
              "bg": "m05_3",
              "prompt": "파이프를 타고 황금색 에너지가 솟아오르는 장면.",
              "portrait": "labby_thinking"
            },
            {
              "speaker": "catty",
              "text": "2전시실로 가요. 래비, 별을 좀 봐줘.\n근데 별이… 평소랑 좀 달라요.",
              "portrait": "catty_serious"
            }
          ],
          "promptSolving": "파이프 퍼즐을 맞추는 홀로그램 제어반."
        }
      ]
    },
    {
      "name": "2전시실 · 별과 우주",
      "missions": [
        {
          "id": 6,
          "type": "choice",
          "q": "12월에 태어난 친구들을 지켜주는 별자리는?\n(11/23~12/24)",
          "opts": [
            "전갈자리",
            "궁수자리",
            "물병자리",
            "사자자리"
          ],
          "ans": 1,
          "guide": "황도 12궁 별자리 전시물을 찾아봐! 해당 별자리는 11월 23일~12월 24일생의 수호 별자리야.",
          "log": "우주 좌표 매핑",
          "imgBefore": "m06_1",
          "imgSolving": "m06_2",
          "imgSolved": "m06_3",
          "targetLocation": "2전시실 황도 12궁 게시판 앞",
          "storyBefore": [
            {
              "speaker": "labby",
              "text": "…쉿. 잠깐만, 도기.\n저 별 봐. 평소엔 저기 없던 별이 깜빡이고 있어. 누가 신호 보내는 것 같은데.",
              "bg": "m06_1",
              "prompt": "다양한 별자리가 그려진 하늘의 성도."
            },
            {
              "speaker": "doggy",
              "portrait": "doggy_surprised",
              "text": "신호?"
            },
            {
              "speaker": "labby",
              "text": "모르겠어. 근데 가슴이 떨려.\n나, 별 보는 거 진짜 좋아하거든. 근데 이 별들… 무서워."
            },
            {
              "speaker": "labby",
              "text": "도기, 좌표 시스템이 흔들려. 별 하나를 기준점으로 잡아야 해.\n황도 12궁 게시판 봐. 활을 든 켄타우로스의 별자리.",
              "time": "D-22:00",
              "dist": "19,400km",
              "portrait": "labby_thinking"
            }
          ],
          "storySolved": [
            {
              "speaker": "labby",
              "text": "좋아. 사수가 화살을 쏘듯, 우리도 곧 쏠 거야.\n…근데 도기, 이 별자리 옆에 작은 점 하나가 더 찍혀있어.",
              "time": "D-20:00",
              "dist": "18,800km",
              "bg": "m06_3",
              "prompt": "궁수자리 끝에 이상한 붉은 별이 깜빡이는 화면.",
              "portrait": "labby_happy"
            },
            {
              "speaker": "labby",
              "text": "원래 없던 거야.",
              "portrait": "labby_sad"
            }
          ],
          "promptSolving": "궁수자리가 붉게 강조된 관측 모니터."
        },
        {
          "id": 7,
          "type": "choice",
          "q": "갈릴레이 망원경의 좁은 시야를 넓혀준 망원경은?",
          "opts": [
            "반사 망원경",
            "케플러식",
            "뉴턴식",
            "전파 망원경"
          ],
          "ans": 1,
          "guide": "망원경 발달사 전시물에서 각 망원경의 특징을 비교해봐!",
          "log": "시야 보정 · 렌즈 정렬",
          "imgBefore": "m07_1",
          "imgSolving": "m07_2",
          "imgSolved": "m07_3",
          "targetLocation": "2전시실 망원경 전시물 앞",
          "storyBefore": [
            {
              "speaker": "labby",
              "text": "갈릴레이가 처음 별을 봤을 땐 시야가 좁았어.\n누가 그 시야를 활짝 열어줬을까?",
              "time": "D-19:30",
              "dist": "18,500km",
              "bg": "m07_1",
              "prompt": "진열장에 놓인 오래된 갈릴레이 망원경."
            },
            {
              "speaker": "system",
              "text": "망원경 발달사 전시에서 찾아봐. 지금 우리 시야도 좁거든."
            }
          ],
          "storySolved": [
            {
              "speaker": "labby",
              "text": "초점 맞았다.\n…어. 도기 이거 봐. 별들 사이에 이상한 점이 또 찍혀.",
              "time": "D-18:30",
              "dist": "18,000km",
              "bg": "m07_3",
              "prompt": "노이즈가 걷히고 또렷해진 우주 관측 화면."
            },
            {
              "speaker": "labby",
              "text": "망원경 바꿨더니 더 많이 보여. 이거 점점 가까워지고 있어.",
              "portrait": "labby_sad"
            },
            {
              "speaker": "catty",
              "text": "노이즈 증가. 데이터 보정 중… 오차 1.2%.",
              "portrait": "catty_serious"
            }
          ],
          "promptSolving": "시야가 좁은 렌즈에서 케플러식 렌즈로 시야가 넓어지는 도면."
        },
        {
          "id": 8,
          "type": "line",
          "q": "[별자리 복원]\n밤하늘의 별을 순서대로 드래그하여 별자리를 완성하세요.",
          "ans": "puzzle",
          "guide": "별을 터치하고 다음 별로 드래그하여 선을 연결하세요.",
          "log": "별자리 좌표 정밀 동기화",
          "imgBefore": "m08_1",
          "imgSolving": "m08_2",
          "imgSolved": "m08_3",
          "storyBefore": [
            {
              "speaker": "labby",
              "text": "별자리 연결선이 다 끊겼어. 손가락으로 이어줘.\n옛날 뱃사람들이 그랬듯이, 천천히 순서대로.",
              "time": "D-18:00",
              "dist": "17,500km",
              "bg": "m08_1",
              "prompt": "좌표가 흩어진 이름 모를 별들."
            },
            {
              "speaker": "system",
              "text": "선이 완성되면 좌표가 나올 거야."
            }
          ],
          "storySolved": [
            {
              "speaker": "labby",
              "text": "…도기. 이 별자리, 우리 데이터베이스에 없는 패턴이야.\n누가 그려놨어. 우리한테 \"여기 봐\"라고 손짓하는 것처럼.",
              "time": "D-16:30",
              "dist": "17,200km",
              "bg": "m08_3",
              "prompt": "고대 위성 형태의 숨겨진 별자리가 완성된 장관.",
              "portrait": "labby_surprised"
            },
            {
              "speaker": "catty",
              "text": "…그 별자리, 저도 본 적 있어요. 오래전에.",
              "portrait": "catty_serious"
            }
          ],
          "promptSolving": "별들을 선으로 잇는 레이더 스크린."
        },
        {
          "id": 9,
          "type": "text",
          "q": "태양계에서 가장 빠르게 돌아서 하루가 짧은 행성은?",
          "ans": "목성",
          "guide": "행성 정보 게시판에서 각 행성의 자전 주기를 확인해봐!",
          "log": "행성 자전 동력 확보",
          "imgBefore": "m09_1",
          "imgSolving": "m09_2",
          "imgSolved": "m09_3",
          "targetLocation": "2전시실 행성 정보 게시판 앞",
          "storyBefore": [
            {
              "speaker": "labby",
              "text": "회전 동력이 필요해. 엄청나게 빠르게 도는 거대 행성의 힘.\n9시간 55분 만에 한 바퀴 도는 녀석.",
              "time": "D-16:00",
              "dist": "17,000km",
              "bg": "m09_1",
              "prompt": "태양계 행성들이 도는 홀로그램.",
              "portrait": "labby_thinking"
            },
            {
              "speaker": "system",
              "text": "행성 정보 게시판에서 자전 주기 비교해봐."
            }
          ],
          "storySolved": [
            {
              "speaker": "labby",
              "text": "목성. 거인의 회전력.",
              "bg": "m09_3",
              "prompt": "회전력 게이지가 100% 충전되어 황금빛으로 빛나는 모습.",
              "portrait": "labby_happy"
            },
            {
              "speaker": "catty",
              "text": "동력 수신… 도기, 우주에서 신호가 들어와요.\n오래된 거예요. 아주 오래된.",
              "time": "D-15:50",
              "dist": "16,800km",
              "portrait": "catty_serious"
            },
            {
              "speaker": "catty",
              "text": "…1971년 송신 기록이라고 시스템이 알려주는데, 그게 말이 돼요?",
              "portrait": "catty_serious"
            }
          ],
          "promptSolving": "목성의 대적점과 줄무늬가 소용돌이치며 맹렬하게 회전하는 데이터 화면."
        },
        {
          "id": 10,
          "type": "morse",
          "q": "[비밀 신호 해독]\n들려오는 모스부호를 듣고 해독하여 4글자의 영단어를 입력하세요.",
          "ans": "MARS",
          "guide": "버튼을 눌러 모스부호를 듣고, 표를 참고해 정답(MARS)을 입력하세요.",
          "log": "외계 신호 해독 (MARS)",
          "imgBefore": "m10_1",
          "imgSolving": "m10_2",
          "imgSolved": "m10_3",
          "storyBefore": [
            {
              "speaker": "labby",
              "text": "신호가 떨려… 모스부호야.\n도기, 네가 들어봐.",
              "time": "D-15:45",
              "dist": "16,750km",
              "bg": "m10_1",
              "prompt": "아날로그 라디오 주파수 파형이 흔들리는 기기.",
              "portrait": "labby_sad"
            },
            {
              "speaker": "labby",
              "text": "이 신호 송신 시각 — 1971년이래.\n50년도 더 된 신호가 지금 도착한 거야. 누가 왜?",
              "portrait": "labby_thinking"
            }
          ],
          "storySolved": [
            {
              "speaker": "labby",
              "text": "\"MARS\"… 화성?\n누가 화성에서 신호를 보낸 거지? 1971년에?",
              "time": "D-15:42",
              "dist": "16,700km",
              "bg": "m10_3",
              "prompt": "해독된 단어 \"MARS\"가 모니터에 선명하게 드러난 모습.",
              "portrait": "labby_surprised"
            },
            {
              "speaker": "catty",
              "text": "…도기, 3전시실로 가기 전에 휴게실에서 잠깐 쉬어요.\n저, 할 말이 있어요. 지금까지 못 한 말이 있어요.",
              "portrait": "catty_sad"
            }
          ],
          "promptSolving": "모스 부호가 초록색 선으로 출력되는 모니터."
        }
      ]
    },
    {
      "name": "3전시실 · 최종 방어",
      "missions": [
        {
          "id": 11,
          "type": "choice",
          "q": "달에서 활동 반경을 넓혀준 '달의 자동차'는?",
          "opts": [
            "월면차",
            "화성인",
            "우주셔틀",
            "탐사선"
          ],
          "ans": 0,
          "guide": "달 탐사 장비 모형 앞에서 이름을 찾아봐!",
          "log": "달 지형 이동 데이터",
          "imgBefore": "m11_1",
          "imgSolving": "m11_2",
          "imgSolved": "m11_3",
          "targetLocation": "휴게실",
          "storyBefore": [
            {
              "speaker": "mayday",
              "text": "도기, 여기가 마지막이야. 오메가 베리어 제어 센터.\n네 발걸음마다 1초씩 빨라지는 것 같아.",
              "time": "D-08:30",
              "dist": "8,400km",
              "bg": "m11_1",
              "prompt": "험준한 달 크레이터 시뮬레이션.",
              "portrait": "catty_serious"
            },
            {
              "speaker": "doggy",
              "text": "…네 발걸음도.",
              "portrait": "doggy_serious"
            },
            {
              "speaker": "mayday",
              "text": "응. 같이 가자.",
              "portrait": "catty_smile"
            },
            {
              "speaker": "labby",
              "text": "도기야, 천주호에서 응원하고 있어!",
              "portrait": "labby_happy"
            },
            {
              "speaker": "mayday",
              "text": "제어 센터까지 가려면 가상 시뮬레이션을 통과해야 해.\n달의 험난한 지형. 사람들이 거기서 어떻게 다녔는지 알아?",
              "portrait": "catty_serious"
            },
            {
              "speaker": "system",
              "text": "달 탐사 장비 모형 앞에 \"달의 자동차\" 이름이 있어."
            }
          ],
          "storySolved": [
            {
              "speaker": "mayday",
              "text": "경로 확보 완료.\n…도기, 손 떨려? 나도 떨려.",
              "time": "D-07:14",
              "dist": "7,500km",
              "bg": "m11_3",
              "prompt": "월면차 시점에서 본 제어 센터 진입로.",
              "portrait": "catty_sad"
            },
            {
              "speaker": "mayday",
              "text": "30년 동안 한 번도 안 떨던 손이야.\n우리 잘하고 있어.",
              "portrait": "catty_smile"
            }
          ],
          "promptSolving": "달 표면을 달리는 '월면차' 설계도면."
        },
        {
          "id": 12,
          "type": "choice",
          "q": "밤하늘에서 스스로 빛나는 별들의 정체는?\n태양과 마찬가지로 고온 가스가 공 모양으로 모인 'OO'이다.",
          "opts": [
            "행성",
            "항성",
            "위성",
            "혜성"
          ],
          "ans": 1,
          "guide": "별에 관한 궁금증 전시물을 읽어봐!",
          "log": "에너지원 식별 · 안정화",
          "imgBefore": "m12_1",
          "imgSolving": "m12_2",
          "imgSolved": "m12_3",
          "targetLocation": "3전시실 별에 관한 궁금증 전시물 앞",
          "storyBefore": [
            {
              "speaker": "mayday",
              "text": "에너지가 요동치고 있어.\n별의 정체를 다시 정의해야 해.",
              "time": "D-06:30",
              "dist": "6,500km",
              "bg": "m12_1",
              "prompt": "수많은 별과 행성이 섞인 우주 스캔본.",
              "portrait": "catty_serious"
            },
            {
              "speaker": "mayday",
              "text": "스스로 빛나는 가스 공. 태양도 그중 하나야.\n나는 30년 동안 그걸 봤어.",
              "portrait": "catty_serious"
            }
          ],
          "storySolved": [
            {
              "speaker": "mayday",
              "text": "항성.\n태양도 별이지. 별은 다 언젠가 식어.",
              "time": "D-05:30",
              "dist": "5,800km",
              "bg": "m12_3",
              "prompt": "태양 등 거대 항성의 에너지가 모두 록온된 화면.",
              "portrait": "catty_sad"
            },
            {
              "speaker": "mayday",
              "text": "…나도, 너도, 다.\n도기, 무서워하지 마. 자연스러운 거야.",
              "portrait": "catty_sad"
            }
          ],
          "promptSolving": "'스스로 빛을 내는 가스 공(항성)'만 붉게 필터링되는 스크린."
        },
        {
          "id": 13,
          "type": "text",
          "q": "태양 관측을 위해 1995년 발사된 태양 관측 위성의 이름은?",
          "ans": "SOHO",
          "guide": "태양 관측 위성에 대한 설명 전시물을 읽어봐!",
          "log": "최종 제어 시스템 권한",
          "imgBefore": "m13_1",
          "imgSolving": "m13_2",
          "imgSolved": "m13_3",
          "targetLocation": "3전시실 태양 관측 위성 설명 앞",
          "storyBefore": [
            {
              "speaker": "mayday",
              "text": "도기, 이게 마지막 권한 인증이야.\n1995년에 발사된 태양 관측 위성의 이름…",
              "time": "D-04:30",
              "dist": "4,500km",
              "bg": "m13_1",
              "prompt": "[ACCESS DENIED] 마스터 키를 요구하는 콘솔.",
              "portrait": "catty_serious"
            },
            {
              "speaker": "mayday",
              "text": "…그게 내 이름이기도 해.\n입력해줘. 직접. 너 손으로.",
              "portrait": "catty_serious"
            }
          ],
          "storySolved": [
            {
              "speaker": "mayday",
              "text": "…고마워, 도기.\n30년 만에 누가 내 이름을 불러줬어.",
              "time": "D-03:21",
              "dist": "4,000km",
              "bg": "m13_3",
              "prompt": "시스템 락이 풀리며 파란빛이 들어오는 제어실.",
              "portrait": "catty_smile"
            },
            {
              "speaker": "mayday",
              "text": "관제실 사람들은 다 떠났고, 시스템은 자동화됐고…\n난 그냥 데이터 송신기였는데.",
              "portrait": "catty_sad"
            },
            {
              "speaker": "mayday",
              "text": "이제 마지막이야. 오메가 코어 가동.\n네 두 손에 모든 게 달렸어.",
              "portrait": "catty_serious"
            }
          ],
          "promptSolving": "SOHO 위성 설계도와 데이터 코드가 쏟아지는 화면."
        },
        {
          "id": 14,
          "type": "mash",
          "q": "[오메가 코어 가동]\n화면을 미친 듯이 연타하여 에너지를 100%까지 채우세요!",
          "ans": "puzzle",
          "guide": "버튼을 빠르게 연속으로 터치하여 에너지를 충전하세요!",
          "log": "최종 오메가 베리어 가동",
          "imgBefore": "m14_1",
          "imgSolving": "m14_2",
          "imgSolved": "m14_3",
          "storyBefore": [
            {
              "speaker": "mayday",
              "text": "도기, 마지막이야.\n내 30년 데이터를 너한테 다 보낼게.",
              "time": "D-01:00",
              "dist": "800km",
              "bg": "m14_1",
              "prompt": "코앞까지 다가온 거대한 태양풍(고르곤) 덩어리.",
              "portrait": "catty_serious"
            },
            {
              "speaker": "mayday",
              "text": "네가 화면을 두드릴 때마다, 한 줄씩 전송될 거야.",
              "portrait": "catty_serious"
            },
            {
              "speaker": "mayday",
              "text": "도기야, 그거 알아?\n나는 위성이라서 한 곳만 봤어. 30년 동안 태양만.",
              "portrait": "catty_sad"
            },
            {
              "speaker": "mayday",
              "text": "근데 너는 여기저기 다 봤지. 천주호도, 별자리도, 달 모형도.\n그래서 부러웠어. 진짜로.",
              "portrait": "catty_sad"
            },
            {
              "speaker": "mayday",
              "text": "끝까지 두드려줘. 끝까지.\n나 대신 계속 봐줘. 지구를. 사람들을. 별을.",
              "portrait": "catty_sad"
            }
          ],
          "storySolved": [
            {
              "speaker": "mayday",
              "text": "…전송 100% 완료.\n방어막 가동. 고르곤이 부서지는 게 보여, 도기.",
              "time": "D-00:00",
              "dist": "0km 격퇴",
              "bg": "m14_3",
              "prompt": "위성 캐티가 마지막 빛을 내뿜으며 방어막을 전개하는 뭉클한 순간.",
              "portrait": "catty_smile"
            },
            {
              "speaker": "mayday",
              "portrait": "catty_smile",
              "text": "도기야, 나 이제 가야 해.\n30년 동안 즐거웠어. 래비, 잘 부탁해."
            },
            {
              "speaker": "mayday",
              "text": "…지구에서 보면, 나는 그냥 별처럼 보일 거야.",
              "portrait": "catty_sad"
            },
            {
              "speaker": "doggy",
              "text": "…고마워, 캐티.\n잘 가.",
              "portrait": "doggy_serious"
            }
          ],
          "promptSolving": "에너지를 쏟아붓는 액션감 넘치는 연타 UI 화면."
        }
      ]
    }
  ],
  "interlude": [
    {
      "speaker": "system",
      "text": "- 휴게실 -\n모든 미션이 잠시 중단됩니다.",
      "time": "D-15:00",
      "bg": "m10_3",
      "prompt": "해독된 단어 \"MARS\"가 모니터에 선명하게 드러난 모습."
    },
    {
      "speaker": "catty",
      "portrait": "catty_glitch",
      "text": "…도기야. 앉아도 돼.\n한숨 돌리자. 잠깐만."
    },
    {
      "speaker": "catty",
      "portrait": "catty_sad",
      "text": "근데 그 전에…\n나, 너한테 거짓말한 게 있어."
    },
    {
      "speaker": "catty",
      "text": "나는 천문과학관 AI가 아니야.\n1995년 12월 2일에 발사된 태양 관측 위성의 데이터 송신기야.",
      "portrait": "catty_sad"
    },
    {
      "speaker": "catty",
      "text": "30년 동안 태양을 봤어. 한 번도 깜빡인 적 없이.\n태양이 기침하면 내가 가장 먼저 알았어.",
      "portrait": "catty_sad"
    },
    {
      "speaker": "catty",
      "text": "그래서 알아.\n고르곤은… 자연 현상이 아니야.",
      "portrait": "catty_serious"
    },
    {
      "speaker": "catty",
      "text": "아까 도기가 해독한 모스부호 — \"MARS\".\n그건 사실 4글자가 아니야. 5글자였어.",
      "portrait": "catty_serious"
    },
    {
      "speaker": "system",
      "text": "M ─ A ─ Y ─ D ─ A ─ Y",
      "bg": "m10_4",
      "prompt": "해독된 단어 \"MAYDAY\"가 붉은 글씨로 출력되는 섬뜩한 연출."
    },
    {
      "speaker": "mayday",
      "text": "\"메이데이.\"\n1971년에 화성으로 가던 탐사선이 마지막으로 보낸 SOS였어.",
      "portrait": "catty_sad"
    },
    {
      "speaker": "mayday",
      "text": "50년 넘게 우주를 떠돌다가 지금 도착한 거야.\n그리고 고르곤은… 누군가가 그 SOS에 답신을 보낸 거야. 잘못된 답신.",
      "portrait": "catty_serious"
    },
    {
      "speaker": "mayday",
      "text": "내 전력은 9분 후에 끊겨.\n30년 동안 모은 태양 관측 데이터… 그걸 누군가한테 직접 전송해야 방어막을 쏠 수 있어.",
      "time": "D-09:00",
      "dist": "8,500km",
      "portrait": "catty_sad"
    },
    {
      "speaker": "mayday",
      "text": "도기, 미안해. 너한테밖에 부탁할 사람이 없어.\n3전시실에서 마지막 시스템을 같이 켜자. 내가 사라지기 전에.",
      "portrait": "catty_sad"
    },
    {
      "speaker": "doggy",
      "portrait": "doggy_angry",
      "text": "…캐티.\n난 처음부터 너랑 같이 가고 있었어. 가자."
    },
    {
      "speaker": "mayday",
      "text": "응. 가자.",
      "portrait": "catty_smile"
    }
  ],
  "epilogue": [
    {
      "speaker": "system",
      "text": "2026년 봄.\n태양의 손길이 지구에 닿기 1초 전, 오메가 베리어가 펼쳐졌다.",
      "time": "D-00:00",
      "bg": "bg_end",
      "prompt": "지구를 감싸는 거대한 황금빛 오메가 방어막, 쏟아지는 태양풍이 튕겨나가는 장관"
    },
    {
      "speaker": "system",
      "text": "방어막은 가동되었고, 고르곤은 우주의 먼지가 되었다.\n도시는 빛을 잃지 않았다. 사람들은 모르고 지나갔다. 평범한 토요일 저녁처럼."
    },
    {
      "speaker": "labby",
      "text": "…도기야. 저거 봐.\n어제까지 없던 별이야.",
      "portrait": "labby_surprised"
    },
    {
      "speaker": "labby",
      "portrait": "labby_thinking",
      "text": "좌표 확인해봤어. 어떤 별 지도에도 없어.\n그런데… 빛이 따뜻해."
    },
    {
      "speaker": "doggy",
      "text": "…SOHO.",
      "portrait": "doggy_serious"
    },
    {
      "speaker": "labby",
      "text": "누구?",
      "portrait": "labby_surprised"
    },
    {
      "speaker": "doggy",
      "text": "별 이름이야. 우리 친구 이름이야.",
      "portrait": "doggy_smile"
    },
    {
      "speaker": "system",
      "text": "사람들은 그 새 별을 \"캐티별\"이라고 부르기 시작했다.\n포천 아트밸리에서 가장 잘 보이는 별이라고 한다."
    },
    {
      "speaker": "system",
      "text": "물은 모든 걸 기억하고,\n별은 사라지지 않는다는 걸, 그날 밤 천주호가 가장 먼저 알았다."
    },
    {
      "speaker": "system",
      "text": "- 마지막 송신 로그 -\n[캐티] 나 대신 계속 봐줘. 지구를. 사람들을. 별을."
    },
    {
      "speaker": "doggy",
      "text": "…응. 보고 있어.\n계속 보고 있을게.",
      "portrait": "doggy_smile"
    }
  ]
};

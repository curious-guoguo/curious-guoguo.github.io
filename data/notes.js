// 首页展示前三篇，目录和阅读器按数组顺序列出所有文章。
window.SITE_DATA.notes = [
  {
    id: 'postcard', series: 'moon',
    text: {
      zh: {
        title: '月背寄来的空白明信片', caption: '月背来信',
        paragraphs: [
          '凌晨两点，太空猫摘下头盔，抖出一张明信片。邮戳印着「月背邮局」，日期是明天。',
          '收件人那一栏画着一只猫，左耳缺了个小角。太空猫把耳朵贴上去，分毫不差。翻到背面，整张纸白得晃眼，只有右下角洇着一小块水渍。',
          '我把台灯拉近，想看清纸上的压痕。太空猫叹了口气，一爪按住开关。'
        ],
        action: '关掉台灯', undo: '打开台灯',
        reveal: '黑暗里，纸上浮出两行蓝字。「调到 97.3 MHz。去接它时，记得带条干毛巾。」'
      },
      'zh-TW': {
        title: '從月球背面寄來的空白明信片', caption: '月背來信',
        paragraphs: [
          '凌晨兩點，太空貓摘下頭盔，抖出一張明信片。郵戳印著「月背郵局」，日期是明天。',
          '收件人那一欄畫著一隻貓，左耳缺了個小角。太空貓把耳朵貼上去，分毫不差。翻到背面，整張紙白得刺眼，只有右下角暈開了一小塊水漬。',
          '我把檯燈拉近，想看清紙上的壓痕。太空貓嘆了口氣，一爪按住開關。'
        ],
        action: '關掉檯燈', undo: '打開檯燈',
        reveal: '黑暗中，紙上浮出兩行藍字。「調到 97.3 MHz。去接牠時，記得帶條乾毛巾。」'
      },
      en: {
        title: 'A blank postcard from the Moon', caption: 'Moon mail',
        paragraphs: [
          'At two in the morning, Space Cat shook a postcard out of a helmet. The postmark read “Far Side Post Office.” The date was tomorrow.',
          'In place of an address someone had drawn a cat with a nick in its left ear. Space Cat held the card up to that very ear. A perfect match. The back was a dazzling white, save for a water stain in the lower right corner.',
          'I pulled the desk lamp closer to make out the faint grooves in the paper. Space Cat sighed and rested a paw on the switch.'
        ],
        action: 'Turn off the lamp', undo: 'Turn on the lamp',
        reveal: 'Two lines glowed blue in the dark. “Tune to 97.3 MHz. When you go to pick up the little one, take a dry towel.”'
      },
      ja: {
        title: '月の裏から届いた白紙のはがき', caption: '月からの便り',
        paragraphs: [
          '午前二時。宇宙猫がヘルメットを脱いで振ると、はがきが一枚落ちた。消印は「月の裏郵便局」。日付は明日だ。',
          '宛名の代わりに、左耳の先が少し欠けた猫が描いてある。宇宙猫が自分の耳を重ねてみると、ぴったりだった。裏はまぶしいほど真っ白で、右下に小さな水の染みがあるだけ。',
          '紙に残った筆跡を読もうと、私は机のライトを引き寄せた。宇宙猫はため息をついて、スイッチに前足を置いた。'
        ],
        action: 'ライトを消す', undo: 'ライトをつける',
        reveal: '暗闇に青い文字が二行浮かんだ。「97.3 MHz に合わせて。あの子を迎えに行くときは、乾いたタオルを忘れずに。」'
      },
      ko: {
        title: '달 뒷면에서 온 빈 엽서', caption: '달에서 온 편지',
        paragraphs: [
          '새벽 두 시, 우주 고양이가 헬멧을 벗어 털자 엽서 한 장이 떨어졌다. 소인에는 ‘달 뒷면 우체국’이라고 찍혀 있었다. 날짜는 내일이었다.',
          '받는 사람 칸에는 왼쪽 귀 끝이 살짝 패인 고양이가 그려져 있었다. 우주 고양이가 제 귀를 대 보았다. 딱 맞았다. 뒷면은 눈부시게 하얬고 오른쪽 아래에 작은 물자국만 남아 있었다.',
          '종이에 눌린 글씨를 읽으려고 스탠드를 가까이 당겼다. 우주 고양이가 한숨을 쉬며 스위치에 앞발을 얹었다.'
        ],
        action: '스탠드 끄기', undo: '스탠드 켜기',
        reveal: '어둠 속에서 파란 글씨 두 줄이 떠올랐다. “97.3 MHz에 맞춰. 그 애를 데리러 갈 땐 마른 수건을 꼭 챙겨.”'
      },
      fr: {
        title: 'Une carte vierge venue de la Lune', caption: 'Courrier lunaire',
        paragraphs: [
          'À deux heures du matin, le chat de l’espace a secoué son casque. Une carte postale en est tombée. Le cachet de la Poste de la face cachée portait la date de demain.',
          'À la place de l’adresse, un dessin de chat avec une petite entaille à l’oreille gauche. Le chat y a superposé la sienne. Exactement la même. Au dos, un blanc éblouissant et une minuscule tache d’eau en bas à droite.',
          'J’ai rapproché la lampe pour déchiffrer les marques en creux. Le chat a soupiré et posé une patte sur l’interrupteur.'
        ],
        action: 'Éteindre la lampe', undo: 'Allumer la lampe',
        reveal: 'Deux lignes bleues ont brillé dans le noir. « Règle la radio sur 97,3 MHz. Pour aller chercher le petit, prends une serviette sèche. »'
      }
    }
  },
  {
    id: 'radio', series: 'moon',
    text: {
      zh: {
        title: '收音机里下起了雨', caption: '雨声电台',
        paragraphs: [
          '阁楼里有台旧收音机，电池早就拆了。太空猫刚碰到旋钮，喇叭里就下起了雨。',
          '一滴水沿着刻度盘滑下来。我伸手去拿毛巾，太空猫赶紧把它藏到身后，递给我一只茶杯。等水接到半杯，雨声里多了一阵车轮碾过铁轨的咔哒声。',
          '我照着明信片上的数字调到 97.3 MHz。每响一声，屏幕上就多一个字。'
        ],
        action: '调频', reveal: '「失物招领。七号站台有一只淋湿的小猫，左耳缺了个角。它说，它在等长大后的自己。」'
      },
      'zh-TW': {
        title: '收音機裡下起了雨', caption: '雨聲電台',
        paragraphs: [
          '閣樓裡有台舊收音機，電池早就拆了。太空貓剛碰到旋鈕，喇叭裡就下起了雨。',
          '一滴水順著刻度盤滑下來。我伸手去拿毛巾，太空貓趕緊把它藏到身後，遞給我一只茶杯。等水接到半杯，雨聲裡多了一陣車輪輾過鐵軌的喀噠聲。',
          '我照著明信片上的數字調到 97.3 MHz。每響一聲，螢幕上就多一個字。'
        ],
        action: '調整頻率', reveal: '「失物招領。七號月台有一隻淋濕的小貓，左耳缺了個角。牠說，牠在等長大後的自己。」'
      },
      en: {
        title: 'Rain inside the radio', caption: 'Rain radio',
        paragraphs: [
          'The old radio in the attic hadn’t had batteries in years. The moment Space Cat touched the dial, rain began to fall inside the speaker.',
          'A drop slid down the glass. I reached for the towel. Space Cat hid it behind a furry back and handed me a teacup instead. By the time the cup was half full, I could hear the clack of train wheels through the rain.',
          'I tuned to 97.3 MHz, the number on the postcard. With each clack, another word appeared on the display.'
        ],
        action: 'Tune', reveal: '“Lost and found. A soaking wet kitten is on Platform Seven. Left ear nicked. Says they’re waiting for their grown-up self.”'
      },
      ja: {
        title: 'ラジオの中で雨が降る', caption: '雨のラジオ',
        paragraphs: [
          '屋根裏の古いラジオは、ずっと前に電池を抜いてある。宇宙猫がつまみに触れたとたん、スピーカーの中で雨が降り出した。',
          '目盛りをつたって水が一滴。タオルを取ろうとすると、宇宙猫はさっと背中に隠して、代わりにカップをくれた。半分ほど水がたまる頃、雨音にガタンゴトンと列車の音が混じった。',
          'はがきにあった 97.3 MHz に合わせる。車輪が鳴るたびに、画面に一文字ずつ浮かんだ。'
        ],
        action: '周波数', reveal: '「お忘れ物のお知らせです。七番ホームに、左耳の先が欠けたずぶぬれの子猫がいます。大人になった自分を待っているそうです。」'
      },
      ko: {
        title: '라디오 안에 비가 내렸다', caption: '빗소리 라디오',
        paragraphs: [
          '다락방의 낡은 라디오는 배터리를 뺀 지 오래였다. 우주 고양이가 다이얼을 건드리자 스피커 안에서 비가 내리기 시작했다.',
          '눈금판을 타고 물 한 방울이 흘렀다. 내가 수건을 집으려 하자 우주 고양이는 얼른 등 뒤에 감추고 찻잔을 건넸다. 잔에 물이 반쯤 차자 빗소리 사이로 기차 바퀴가 철길을 지나는 소리가 들렸다.',
          '엽서에 적힌 97.3 MHz에 주파수를 맞췄다. 덜컹거릴 때마다 화면에 글자가 하나씩 나타났다.'
        ],
        action: '주파수', reveal: '“분실물 안내입니다. 7번 승강장에 비에 젖은 아기 고양이가 있습니다. 왼쪽 귀 끝이 살짝 패였고, 어른이 된 자신을 기다린다고 합니다.”'
      },
      fr: {
        title: 'Il pleut dans la radio', caption: 'Radio pluie',
        paragraphs: [
          'Il y a des années qu’on a retiré les piles de la vieille radio du grenier. À peine le chat a-t-il effleuré le bouton qu’il s’est mis à pleuvoir dans le haut-parleur.',
          'Une goutte a glissé sur le cadran. J’ai tendu la main vers la serviette. Le chat l’a cachée derrière son dos et m’a passé une tasse. Elle était à moitié pleine quand le bruit des roues d’un train s’est mêlé à la pluie.',
          'J’ai réglé la radio sur 97,3 MHz, la fréquence de la carte. À chaque claquement, un mot de plus sur l’écran.'
        ],
        action: 'Fréquence', reveal: '« Objets trouvés. Un chaton trempé vous attend sur le quai sept. Oreille gauche entaillée. Il dit qu’il attend celui qu’il sera quand il sera grand. »'
      }
    }
  },
  {
    id: 'platform', series: 'moon',
    text: {
      zh: {
        title: '七号站台的失物', caption: '七号站台',
        paragraphs: [
          '七号站台的长椅底下，一只湿透的小猫抱着个比它还大的头盔。看见太空猫，它先摸了摸自己的左耳，才肯爬出来。',
          '「我们以后，真的能上月球吗？」它问。太空猫没说话，抖了抖靴子。几粒银白色的月尘落在小猫鼻尖上。等末班车开走，它已经裹在干毛巾里睡着了。',
          '第二天，月背邮局一开门，我们就买了张空白明信片。太空猫在收件人那栏画了只猫，把笔推给我。'
        ],
        action: '盖上邮戳', undo: '再读一遍',
        reveal: '我写下「调到 97.3 MHz。去接它时，记得带条干毛巾。」盖完戳，袖口滴下一滴水，正好落在右下角。我把明信片投进了标着「昨天」的邮筒。'
      },
      'zh-TW': {
        title: '七號月台的失物', caption: '七號月台',
        paragraphs: [
          '七號月台的長椅底下，一隻濕透的小貓抱著比牠還大的頭盔。看見太空貓，牠先摸了摸自己的左耳，才肯爬出來。',
          '「我們以後，真的能上月球嗎？」牠問。太空貓沒說話，抖了抖靴子。幾粒銀白色的月塵落在小貓鼻尖上。等末班車開走，牠已經裹在乾毛巾裡睡著了。',
          '隔天，月背郵局一開門，我們就買了張空白明信片。太空貓在收件人那欄畫了隻貓，把筆推給我。'
        ],
        action: '蓋上郵戳', undo: '再讀一次',
        reveal: '我寫下「調到 97.3 MHz。去接牠時，記得帶條乾毛巾。」蓋完戳，袖口滴下一滴水，正好落在右下角。我把明信片投進了標著「昨天」的郵筒。'
      },
      en: {
        title: 'Lost and found on Platform Seven', caption: 'Platform 7',
        paragraphs: [
          'Under the bench on Platform Seven, a dripping kitten clung to a helmet bigger than its entire body. At the sight of Space Cat, the kitten felt the nick in its own left ear before crawling out.',
          '“Do we really get to go to the Moon?” Space Cat tipped a boot upside down. A few grains of silver moon dust landed on the kitten’s nose. By the time the last train left, the little one was fast asleep in the dry towel.',
          'The next day we bought a blank postcard as soon as the Far Side Post Office opened. Space Cat drew a cat in the address box and slid the pen over to me.'
        ],
        action: 'Stamp the postcard', undo: 'Read again',
        reveal: 'I wrote, “Tune to 97.3 MHz. When you go to pick up the little one, take a dry towel.” As I stamped it, a drop fell from my cuff onto the lower right corner. I slipped the card into the mailbox marked “Yesterday.”'
      },
      ja: {
        title: '七番ホームの忘れ物', caption: '七番ホーム',
        paragraphs: [
          '七番ホームのベンチの下で、ずぶぬれの子猫が自分より大きなヘルメットを抱いていた。宇宙猫を見ると、自分の左耳にそっと触れてから、ようやくはい出してきた。',
          '「ぼくたち、本当に月に行けるの？」宇宙猫は黙ってブーツを逆さに振った。銀色の月の砂が何粒か、子猫の鼻先に落ちた。終電が出る頃、子猫は乾いたタオルにくるまって眠っていた。',
          '翌朝、月の裏郵便局が開くのを待って、白紙のはがきを一枚買った。宇宙猫は宛名の欄に猫を描き、私にペンを渡した。'
        ],
        action: '消印を押す', undo: 'もう一度読む',
        reveal: '「97.3 MHz に合わせて。あの子を迎えに行くときは、乾いたタオルを忘れずに。」そう書いて消印を押すと、袖口から右下の角に水が一滴落ちた。はがきを「昨日」と書かれたポストに入れた。'
      },
      ko: {
        title: '7번 승강장의 분실물', caption: '7번 승강장',
        paragraphs: [
          '7번 승강장 벤치 아래, 비에 젖은 아기 고양이가 제 몸보다 큰 헬멧을 안고 있었다. 우주 고양이를 보더니 자기 왼쪽 귀를 만져 보고서야 기어 나왔다.',
          '“우리 나중에 정말 달에 가?” 우주 고양이는 말없이 장화를 뒤집어 털었다. 은빛 달 먼지 몇 알이 아기 고양이의 코끝에 내려앉았다. 막차가 떠날 때쯤 아기 고양이는 마른 수건에 싸여 잠들어 있었다.',
          '다음 날 달 뒷면 우체국이 문을 열자마자 빈 엽서를 한 장 샀다. 우주 고양이가 받는 사람 칸에 고양이를 그리고 내게 펜을 밀어 주었다.'
        ],
        action: '소인 찍기', undo: '다시 읽기',
        reveal: '“97.3 MHz에 맞춰. 그 애를 데리러 갈 땐 마른 수건을 꼭 챙겨.” 소인을 찍자 소매에서 물 한 방울이 오른쪽 아래에 떨어졌다. 나는 ‘어제’라고 적힌 우체통에 엽서를 넣었다.'
      },
      fr: {
        title: 'Les objets trouvés du quai sept', caption: 'Quai 7',
        paragraphs: [
          'Sous le banc du quai sept, un chaton trempé serrait un casque plus grand que lui. En voyant le chat de l’espace, il a tâté le bord de son oreille gauche avant de sortir de sa cachette.',
          '« Dis, un jour, on ira vraiment sur la Lune ? » Sans un mot, le chat a secoué sa botte. Quelques grains de poussière lunaire ont argenté le bout du nez du chaton. Au départ du dernier train, le petit dormait déjà dans la serviette sèche.',
          'Le lendemain, dès l’ouverture de la Poste de la face cachée, nous avons acheté une carte vierge. Le chat a dessiné un chat à la place de l’adresse et m’a tendu le stylo.'
        ],
        action: 'Oblitérer la carte', undo: 'Relire',
        reveal: 'J’ai écrit « Règle la radio sur 97,3 MHz. Pour aller chercher le petit, prends une serviette sèche. » Au moment de tamponner la carte, une goutte a coulé de ma manche en bas à droite. J’ai glissé la carte dans la boîte marquée « Hier ».'
      }
    }
  },
  {
    id: 'flight',
    text: {
      "zh": {
        title: "把三架飞机装进一个网页",
        caption: "一页三架飞机",
        paragraphs: [
          "每次打开我做的 Flight Simulator 2，出发的机场都是随机的。今天想开轻巧的 C172，还是试试 A320 或 B738？",
          "我用 HTML5 Canvas 绘制飞行画面。玩家用键盘操控飞机，想换机型时可以打开「世界」菜单，或者在游戏里输入 /plane。",
          "这趟航班也能带走。入口页的「下载文件」会把模拟器存成一个 HTML 文件。下次没网的时候，双击它就能再飞一趟。"
        ]
      },
      "zh-TW": {
        title: "把三架飛機裝進一個網頁",
        caption: "一頁三架飛機",
        paragraphs: [
          "打開我做的 Flight Simulator 2，每次出發的機場都是隨機的。今天想開輕巧的 C172，還是試試 A320 或 B738？",
          "我用 HTML5 Canvas 畫出飛行畫面。用鍵盤就能操控飛機，想換機型，可以打開「世界」選單，或在遊戲裡輸入 /plane。",
          "這趟航班也能帶走。入口頁的下載按鈕會把模擬器存成一個 HTML 檔案。下次沒網路時，點兩下就能再飛一趟。"
        ]
      },
      "en": {
        title: "One page, three planes",
        caption: "Three planes",
        paragraphs: [
          "My Flight Simulator 2 picks a random airport for each trip. There’s one decision before takeoff. Will you fly the little C172, the A320 or the B738?",
          "I draw the flight scene on an HTML5 canvas. Use the keyboard to fly. To change aircraft, open the World menu or type /plane in the game.",
          "You can pack the whole simulator for later. The download button on its start page saves a single HTML file. Double-click it to fly again, even offline."
        ]
      },
      "ja": {
        title: "1ページに3機の飛行機",
        caption: "3機の飛行機",
        paragraphs: [
          "自作の Flight Simulator 2 では、出発する空港が毎回ランダムに決まります。今日は小さな C172 で飛ぶ？ それとも A320 や B738 に挑戦する？",
          "飛行画面は HTML5 Canvas に描いています。操作はキーボードで。機体を変えるときはワールドメニューを開くか、ゲーム内で /plane と入力します。",
          "スタート画面からダウンロードすると、シミュレーター全体が1つの HTML ファイルに。オフラインでもダブルクリックでまた飛べます。"
        ]
      },
      "ko": {
        title: "한 페이지에 비행기 세 대",
        caption: "비행기 세 대",
        paragraphs: [
          "제가 만든 Flight Simulator 2에서는 출발 공항이 매번 무작위로 정해져요. 오늘은 작은 C172를 고를까요, A320이나 B738을 타 볼까요?",
          "비행 장면은 HTML5 Canvas에 그려요. 키보드로 조종하고, 기종을 바꾸려면 월드 메뉴를 열거나 게임 안에서 /plane을 입력하세요.",
          "시작 화면에서 다운로드하면 시뮬레이터가 HTML 파일 하나로 저장돼요. 인터넷이 없어도 더블 클릭하면 다시 날 수 있어요."
        ]
      },
      "fr": {
        title: "Une page, trois avions",
        caption: "Trois avions",
        paragraphs: [
          "Dans mon Flight Simulator 2, l’aéroport de départ est tiré au sort. Pour le vol du jour, tu préfères le petit C172, l’A320 ou le B738 ?",
          "Je dessine la scène de vol sur un canevas HTML5. Le pilotage se fait au clavier. Pour changer d’avion, ouvre le menu Monde ou tape /plane dans le jeu.",
          "Le bouton de téléchargement enregistre tout le simulateur dans un seul fichier HTML. Un double-clic suffit pour repartir, même hors connexion."
        ]
      }
    }
  },
  {
    id: 'orbit',
    text: {
      "zh": {
        title: "太空猫是怎么飘起来的？",
        caption: "太空猫的轨道",
        paragraphs: [
          "盯着轨道上的光点看一会儿。光点留在原地，猫却慢慢飘了起来。把它们分开画，几行 CSS 就能让静态插画有失重感。",
          "一趟来回用 7 秒。到一半时，太空猫向上飘了 9 像素，顺时针转了 1.5 度，然后慢慢回到原位。系统开启「减少动态效果」时，猫就停下来。",
          "轨道是个压扁的圆。拖动上面的滑块，看看它从左下斜到右上时，画面有什么变化。这里只调整示意图，首页会保持原样。"
        ]
      },
      "zh-TW": {
        title: "太空貓怎麼飄起來的？",
        caption: "太空貓的軌道",
        paragraphs: [
          "盯著軌道上的光點看一會兒。光點停在原地，貓卻慢慢飄了起來。把它們分開畫，幾行 CSS 就能讓插畫有失重感。",
          "一趟來回用 7 秒。到一半時，太空貓向上飄了 9 像素，順時針轉了 1.5 度，然後慢慢回到原位。系統開啟「減少動態效果」時，貓就停下來。",
          "軌道是個壓扁的圓。拖曳上方的滑桿，看看傾斜的角度如何改變構圖。這只會改變示意圖，首頁會保持原樣。"
        ]
      },
      "en": {
        title: "How the space cat floats",
        caption: "Space cat",
        paragraphs: [
          "Watch one of the dots on the orbit. It stays still while the cat floats. Drawing them separately lets a few lines of CSS give a still illustration a sense of weightlessness.",
          "One round trip takes seven seconds. Halfway through, the cat has risen nine pixels and tilted 1.5 degrees clockwise. Then it drifts back. The cat rests when your device requests reduced motion.",
          "The orbit is a flattened circle. Move the slider above to see how its angle changes the composition. Only this preview changes."
        ]
      },
      "ja": {
        title: "宇宙ネコが浮かぶ仕組み",
        caption: "宇宙ネコ",
        paragraphs: [
          "軌道上の光を見てください。光は動かず、ネコだけが浮かんでいます。別々に描くと、数行の CSS で無重力の感じが出せます。",
          "1往復は7秒。半分のところで9ピクセル上に移動し、時計回りに1.5度傾いてから元の位置に戻ります。端末で視差効果を減らす設定にすると静止します。",
          "軌道は平たくした円です。上のスライダーで傾きを変えてみてください。変わるのはこのプレビューだけです。"
        ]
      },
      "ko": {
        title: "우주 고양이가 뜨는 원리",
        caption: "우주 고양이",
        paragraphs: [
          "궤도 위의 빛을 보세요. 빛은 멈춰 있는데 고양이만 떠다녀요. 둘을 따로 그리면 CSS 몇 줄로 무중력 느낌을 낼 수 있어요.",
          "한 번 오가는 데 7초가 걸려요. 중간 지점에서 위로 9픽셀, 시계 방향으로 1.5도 움직인 뒤 다시 돌아와요. 기기에서 동작 줄이기를 켜면 멈춰요.",
          "궤도는 납작한 원이에요. 위 슬라이더로 기울기를 바꿔 보세요. 여기 있는 미리보기에만 적용돼요."
        ]
      },
      "fr": {
        title: "Pourquoi le chat flotte",
        caption: "Chat spatial",
        paragraphs: [
          "Regarde un point lumineux sur l’orbite. Le point reste immobile, le chat flotte. En les dessinant séparément, quelques lignes de CSS suffisent à créer l’apesanteur.",
          "Un aller-retour dure sept secondes. À mi-chemin, le chat a grimpé de neuf pixels et pivoté de 1,5 degré vers la droite. Il revient ensuite doucement. Il reste immobile si ton appareil réduit les animations.",
          "L’orbite est un cercle aplati. Change son inclinaison avec le curseur ci-dessus. Seul cet aperçu est modifié."
        ]
      }
    }
  },
  {
    id: 'search',
    text: {
      "zh": {
        title: "搜索框先看哪里？",
        caption: "搜索框的秘密",
        paragraphs: [
          "手里有个 PSD 文件，却忘了能打开它的工具叫什么？直接搜「PSD」就能找到 Photopea，即使卡片上只写着「网页版 PS」。",
          "我给搜索排了个顺序。名字完全相同的排第一，接着看名字的开头、名字的其他部分、网址，最后才查完整说明。卡片省略掉的字，搜索框也能看到。",
          "想试试翻页？切到「全部」，搜「游戏」。每页最多 8 条结果，匹配的字会亮起来。按 ↓ 选到第 8 条，再按一次就翻页，回车就能跳到卡片。"
        ]
      },
      "zh-TW": {
        title: "搜尋框先看哪裡？",
        caption: "搜尋框的祕密",
        paragraphs: [
          "手邊有個 PSD 檔案，卻忘了能開啟它的工具叫什麼？直接搜尋「PSD」就能找到 Photopea，即使卡片只寫著「網頁版 PS」。",
          "我替搜尋排了順序。先看完整名稱，再看開頭、名稱的其他部分、網址，最後查完整說明。卡片省略掉的字，搜尋框也能看到。",
          "每頁顯示 8 筆結果，符合的字會標示出來。點「百寶箱」縮小範圍，用 ↑ ↓ 選取或跨頁，按 Enter 就能跳到卡片。"
        ]
      },
      "en": {
        title: "What search checks first",
        caption: "How search works",
        paragraphs: [
          "You have a PSD file but can’t remember which tool opens it. Type “PSD” and Photopea shows up, even though its short caption leaves that detail out.",
          "I put exact names first, followed by names starting with the query, other name matches, URLs and finally full descriptions. Search can see the words that don’t fit on a card.",
          "You get eight results per page, with matches highlighted. Narrow the list to the toolbox, use ↑ and ↓ to move between results and pages, then press Enter to jump to the card."
        ]
      },
      "ja": {
        title: "検索の順番",
        caption: "検索の仕組み",
        paragraphs: [
          "PSD ファイルを開くツールの名前を忘れたら「PSD」と入力してみてください。短い説明では省略された情報からも Photopea が見つかります。",
          "検索は名前の完全一致、前方一致、部分一致、URL、説明全文の順です。カードに表示しきれない文も検索できます。",
          "一致した文字が強調され、結果は1ページに8件ずつ表示されます。ツールに絞り込み、↑ ↓ でページをまたいで選び、Enter でカードに移動できます。"
        ]
      },
      "ko": {
        title: "검색이 확인하는 순서",
        caption: "검색의 원리",
        paragraphs: [
          "PSD 파일을 여는 도구의 이름을 잊었다면 ‘PSD’를 검색해 보세요. 카드의 짧은 설명에서 생략한 단어로도 Photopea를 찾을 수 있어요.",
          "이름 전체가 일치하는 항목부터 시작해 이름 앞부분, 나머지 부분, URL, 전체 설명 순으로 찾아요. 카드에 다 보이지 않는 설명도 검색할 수 있어요.",
          "검색 결과를 한 페이지에 8개씩 보여 주고 일치하는 글자를 강조해요. 도구로 범위를 좁히고 ↑ ↓ 로 페이지를 넘겨 선택한 뒤 Enter를 누르면 카드로 이동해요."
        ]
      },
      "fr": {
        title: "L’ordre des résultats",
        caption: "La recherche",
        paragraphs: [
          "Tu as un fichier PSD mais tu as oublié quel outil peut l’ouvrir. Tape « PSD » pour retrouver Photopea, même si le résumé de la fiche ne le précise pas.",
          "Je donne la priorité au nom exact, puis au début du nom, au reste du nom, à l’adresse et enfin à la description complète. Les mots absents du résumé sont aussi pris en compte.",
          "Les mots trouvés sont surlignés et les résultats s’affichent par pages de huit. Filtre par outils, utilise ↑ et ↓ pour passer d’une page à l’autre et appuie sur Entrée pour rejoindre la fiche."
        ]
      }
    }
  }
];

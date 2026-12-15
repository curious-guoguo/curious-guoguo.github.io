// 小记的顺序同时决定首页入口和阅读器的翻页顺序。
window.SITE_DATA.notes = [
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

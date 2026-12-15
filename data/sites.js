// 站点按展示顺序排列。每张卡的分类、完整说明、图标和链接都放在一起。
// 合集使用 type: "split" 和 items。分类顺序和各语言的名称见 content.js。
const SITES = {
  arcade: [
    {
      title: "bloxd.io",
      category: "collection",
      type: "split",
      desc: {
        zh: "在线多人方块世界，能盖房子、跑图、开小游戏房，和朋友一起逛岛。",
        "zh-TW": "線上多人方塊世界，能蓋房子、跑圖、開小遊戲房，和朋友一起逛島。",
        en: "A multiplayer block world: build houses, run maps, open mini-game rooms and roam the islands with friends.",
        ja: "オンライン多人数ブロックワールド。家を建て、マップを走り、ミニゲーム部屋を開いて友達と島を巡れます。",
        ko: "온라인 멀티 블록 월드. 집을 짓고 맵을 달리고 미니게임 방을 열어 친구와 섬을 돌아다닙니다.",
        fr: "Un monde de blocs multijoueur : bâtir, courir les cartes, ouvrir des salles de mini-jeux et explorer les îles à plusieurs."
      },
      icon: "https://bloxd.io/favicon.svg",
      iconFallback: "B",
      items: [
        {
          label: {
            zh: "bloxd 主站",
            "zh-TW": "bloxd 主站",
            en: "bloxd Home",
            ja: "bloxd ホーム",
            ko: "bloxd 홈",
            fr: "bloxd Accueil"
          },
          url: "https://bloxd.io/",
          icon: "https://bloxd.io/favicon.svg"
        },
        {
          label: {
            zh: "精选游戏",
            "zh-TW": "精選遊戲",
            en: "Featured Games",
            ja: "おすすめゲーム",
            ko: "추천 게임",
            fr: "Jeux sélectionnés"
          },
          action: "bloxd",
          icon: "https://bloxd.io/favicon.svg"
        }
      ]
    },
    {
      title: "poki",
      category: "collection",
      type: "split",
      desc: {
        zh: "在线免费小游戏平台，几千款即点即玩，不用注册，适合课间十分钟。",
        "zh-TW": "線上免費小遊戲平台，幾千款即點即玩，不用註冊，適合課間十分鐘。",
        en: "A free online game platform: thousands of titles, instant play, no sign-up — perfect for a ten-minute break.",
        ja: "無料のオンラインゲーム置き場。数千本が即プレイ可能で登録不要。10分の休み時間にちょうどいい。",
        ko: "무료 온라인 게임 플랫폼. 수천 개를 바로 즐길 수 있고 가입도 필요 없어 쉬는 시간 10분에 딱입니다.",
        fr: "Une plateforme de jeux gratuits : des milliers de titres jouables aussitôt, sans inscription — parfait pour une pause de dix minutes."
      },
      icon: "https://poki.com/favicon.ico",
      iconFallback: "P",
      items: [
        {
          label: {
            zh: "poki 主站",
            "zh-TW": "poki 主站",
            en: "poki Home",
            ja: "poki ホーム",
            ko: "poki 홈",
            fr: "poki Accueil"
          },
          url: "https://poki.com/{lang}",
          icon: "https://poki.com/favicon.ico"
        },
        {
          label: {
            zh: "精选游戏",
            "zh-TW": "精選遊戲",
            en: "Featured Games",
            ja: "注目ゲーム",
            ko: "추천 게임",
            fr: "Jeux sélectionnés"
          },
          action: "poki",
          icon: "https://img.poki-cdn.com/cdn-cgi/image/q=78,scq=50,width=80,height=80,fit=cover,f=auto/1f03e11a55d301fbaab4408e8ec721e0/polytrack-logo.png"
        }
      ]
    },
    {
      title: "slither.io",
      category: "action",
      desc: {
        zh: "经典多人贪吃蛇，越吃越长，绕着别人的头转一圈就能让他撞死。",
        "zh-TW": "經典多人貪吃蛇，越吃越長，繞著別人的頭轉一圈就能讓他撞死。",
        en: "The classic multiplayer snake: eat to grow, then loop around someone’s head and let them crash into you.",
        ja: "定番の多人数スネーク。食べて伸び、相手の頭をぐるりと囲めば衝突させられます。",
        ko: "클래식 멀티 지렁이 게임. 먹고 길어져서 상대 머리 주위를 돌면 부딪히게 만들 수 있습니다.",
        fr: "Le serpent multijoueur classique : mangez pour grandir, puis encerclez la tête d’un autre pour le faire foncer dedans."
      },
      url: "https://slither.io/"
    },
    {
      title: {
        zh: "Little Alchemy",
        "zh-TW": "Little Alchemy",
        en: "Little Alchemy",
        ja: "Little Alchemy",
        ko: "Little Alchemy",
        fr: "Little Alchemy"
      },
      category: "sandbox",
      desc: {
        zh: "从四种元素开始一步步合成，最后能拼出几百样东西，一玩就到深夜。",
        "zh-TW": "從四種元素開始一步步合成，最後能拼出幾百樣東西，一玩就到深夜。",
        en: "Start from four elements and combine upwards to hundreds of things; the kind of game that eats a whole evening.",
        ja: "4つの元素から少しずつ合成し、最後は何百ものものを作れる。気づけば深夜になるタイプ。",
        ko: "네 가지 원소에서 시작해 수백 가지를 합성해 나갑니다. 하다 보면 어느새 새벽이 되는 게임.",
        fr: "Partez de quatre éléments et combinez jusqu’à des centaines d’objets ; le genre de jeu qui avale une soirée."
      },
      type: "split",
      icon: "https://littlealchemy2.com/static/img/icon-96x96.png",
      iconFallback: "⚗",
      items: [
        {
          label: {
            zh: "二代（推荐）",
            "zh-TW": "二代（推薦）",
            en: "Alchemy 2 (best)",
            ja: "2（おすすめ）",
            ko: "2 (추천)",
            fr: "Alchemy 2 (conseillé)"
          },
          url: "https://littlealchemy2.com/"
        },
        {
          label: {
            zh: "一代",
            "zh-TW": "一代",
            en: "Alchemy 1",
            ja: "1",
            ko: "1",
            fr: "Alchemy 1"
          },
          url: "https://littlealchemy.com/"
        }
      ]
    },
    {
      title: "Sandboxels",
      category: "sandbox",
      desc: {
        zh: "上百种元素随便混，烧水、放酸、放电都行，物理反应全按真实规则走。",
        "zh-TW": "上百種元素隨便混，燒水、放酸、放電都行，物理反應全按真實規則走。",
        en: "Hundreds of elements to mix freely — boil water, pour acid, run current; the reactions follow real rules.",
        ja: "100種類以上の元素を自由に混ぜる。湯を沸かし、酸を注ぎ、電気を流す。反応は現実の規則どおり。",
        ko: "수백 가지 원소를 마음대로 섞습니다. 물을 끓이고 산을 붓고 전기를 흘리면 실제 규칙대로 반응합니다.",
        fr: "Des centaines d’éléments à mélanger librement : faire bouillir, verser de l’acide, lancer du courant — les réactions suivent les vraies règles."
      },
      url: "https://sandboxels.r74n.com/",
      icon: "https://sandboxels.r74n.com/icons/favicon-32x32.png?v=2",
      iconFallback: "🧪"
    },
    {
      title: "Sandspiel",
      category: "sandbox",
      desc: {
        zh: "落沙物理沙盘，沙、水、火、酸随便泼，看它们互相反应成什么样子。",
        "zh-TW": "落沙物理沙盤，沙、水、火、酸隨便潑，看它們互相反應成什麼樣子。",
        en: "A falling-sand sandbox: splash sand, water, fire and acid around and watch them react with each other.",
        ja: "落ちる砂の物理サンドボックス。砂・水・火・酸をまいて、互いにどう反応するか眺めます。",
        ko: "떨어지는 모래 물리 샌드박스. 모래, 물, 불, 산을 뿌리고 서로 어떻게 반응하는지 봅니다.",
        fr: "Un bac à sable de sable tombant : projetez sable, eau, feu et acide et regardez-les réagir."
      },
      url: "https://sandspiel.club/",
      icon: "https://sandspiel.club/assets/favicon-32x32.png",
      iconFallback: "⏳"
    },
    {
      title: "ZoomQuilt",
      category: "create",
      desc: {
        zh: "无限缩放的名画，一直往里看点不完，适合发呆时滚轮慢慢推。",
        "zh-TW": "無限縮放的名畫，一直往裡看點不完，適合發呆時滾輪慢慢推。",
        en: "An endlessly zooming painting: keep pushing inward and it never ends. Good for slowly scrolling while zoning out.",
        ja: "無限にズームする名画。どこまでも奥へ続くので、ぼんやりホイールを回すのに最適。",
        ko: "끝없이 확대되는 명화. 계속 들어가도 끝이 없어 멍할 때 휠을 천천히 굴리기 좋습니다.",
        fr: "Une peinture qui zoome sans fin : on avance encore et encore. Parfait pour faire tourner la molette en rêvassant."
      },
      url: "https://zoomquilt.org/",
      icon: "https://zoomquilt.org/img/favicon-32x32.png",
      iconFallback: "🌀"
    },
    {
      title: "OpenGuessr",
      category: "puzzle",
      desc: {
        zh: "免费版 GeoGuessr，随机丢到一个街景里，靠路牌和植被猜自己在哪个国家。",
        "zh-TW": "免費版 GeoGuessr，隨機丟到一個街景裡，靠路牌和植被猜自己在哪個國家。",
        en: "A free GeoGuessr: you get dropped into a random street view and guess the country from signs and plants.",
        ja: "無料版 GeoGuessr。ランダムなストリートビューに放り込まれ、標識や植生から国を当てます。",
        ko: "무료 GeoGuessr. 무작위 거리 풍경에 떨어져 표지판과 식생만 보고 나라를 맞힙니다.",
        fr: "Un GeoGuessr gratuit : on vous lâche dans une vue de rue au hasard et vous devinez le pays aux panneaux et à la végétation."
      },
      url: "https://openguessr.com/",
      icon: "https://openguessr.com/img/favicon.svg",
      iconFallback: "🌍"
    },
    {
      title: "Line Rider",
      category: "action",
      desc: {
        zh: "画一条轨道，看小人骑着雪橇滑下去，轨道画得越离谱摔得越好笑。",
        "zh-TW": "畫一條軌道，看小人騎著雪橇滑下去，軌道畫得越離譜摔得越好笑。",
        en: "Draw a track and watch the little guy sled down it; the more absurd the track, the funnier the crash.",
        ja: "線路を描いて、そりに乗った小人が滑り落ちるのを見ます。線路が無茶なほど転び方が面白い。",
        ko: "선로를 그리면 썰매 탄 캐릭터가 미끄러져 내려갑니다. 선로가 엉망일수록 넘어지는 게 웃깁니다.",
        fr: "Tracez une piste et regardez le bonhomme descendre en luge ; plus la piste est absurde, plus la chute est drôle."
      },
      url: "https://www.linerider.com/",
      icon: "https://www.linerider.com/favicon.ico",
      iconFallback: "🛷"
    },
    {
      title: "slay.one",
      category: "action",
      desc: {
        zh: "多人在线射击 IO 游戏，横版对枪，死了立刻复活接着冲。",
        "zh-TW": "多人在線射擊 IO 遊戲，橫版對槍，死了立刻復活接著衝。",
        en: "A multiplayer shooter IO game: side-view gunfights, and you respawn instantly to charge back in.",
        ja: "多人数シューティング IO。横視点の撃ち合いで、倒されてもすぐ復活してまた突っ込めます。",
        ko: "멀티 슈팅 IO 게임. 횡스크롤 총격전이고, 죽어도 바로 부활해 다시 돌진합니다.",
        fr: "Un shooter IO multijoueur : duels de tir en vue de côté, et vous réapparaissez aussitôt pour repartir à l’assaut."
      },
      url: "https://slay.one/"
    },
    {
      title: {
        zh: "花朵",
        "zh-TW": "花朵",
        en: "Florr",
        ja: "Florr",
        ko: "Florr",
        fr: "Florr"
      },
      category: "create",
      desc: {
        zh: "Florr.io 花朵生存，吃花瓣长大，被大花朵追着跑的那种紧张感。",
        "zh-TW": "Florr.io 花朵生存，吃花瓣長大，被大花朵追著跑的那種緊張感。",
        en: "Florr.io flower survival: eat petals to grow, and feel the panic of being chased by a much bigger flower.",
        ja: "Florr.io の花サバイバル。花びらを食べて育ち、大きな花に追われるあの緊張感。",
        ko: "Florr.io 꽃 서바이벌. 꽃잎을 먹고 자라며, 큰 꽃에 쫓기는 그 긴장감.",
        fr: "La survie en fleur de Florr.io : mangez des pétales pour grandir et sentez la panique d’être poursuivi par une fleur bien plus grosse."
      },
      url: "https://florr.io/",
      icon: "https://florr.io/favicon.ico"
    },
    {
      title: {
        zh: "塔防（1）",
        "zh-TW": "塔防（1）",
        en: "Tower Defense (1)",
        ja: "タワーディフェンス (1)",
        ko: "타워 디펜스 (1)",
        fr: "Tower Defense (1)"
      },
      category: "action",
      desc: {
        zh: "经典塔防，摆炮塔拦路，一波一波守住基地，随手开一局就能耗半小时。",
        "zh-TW": "經典塔防，擺砲塔攔路，一波一波守住基地，隨手開一局就能耗半小時。",
        en: "Classic tower defense: place towers, hold the line wave after wave; one quick round can eat half an hour.",
        ja: "王道のタワーディフェンス。タワーを置いて道を塞ぎ、波状攻撃を防ぎ続ける。一局で30分消える。",
        ko: "클래식 타워 디펜스. 타워를 놓아 길을 막고 웨이브를 막아냅니다. 한 판이 30분을 잡아먹습니다.",
        fr: "Le tower defense classique : posez des tours, tenez bon vague après vague ; une partie rapide avale une demi-heure."
      },
      url: "https://www.kingdomrush.com/",
      icon: "https://www.kingdomrush.com/images/favicons/favicon-32x32.png",
      iconFallback: "🏰"
    },
    {
      title: {
        zh: "塔防（2）",
        "zh-TW": "塔防（2）",
        en: "Tower Defense (2)",
        ja: "タワーディフェンス (2)",
        ko: "타워 디펜스 (2)",
        fr: "Tower Defense (2)"
      },
      category: "action",
      desc: {
        zh: "Yorg 塔防在线版，画风粗糙但手感扎实，升级路线够你研究好几局。",
        "zh-TW": "Yorg 塔防線上版，畫風粗糙但手感紮實，升級路線夠你研究好幾局。",
        en: "The online Yorg tower defense: rough art, solid feel, and upgrade paths worth studying across several runs.",
        ja: "Yorg タワーディフェンスのオンライン版。絵は粗いが手触りは堅実で、強化ルートを何局も研究したくなる。",
        ko: "Yorg 타워 디펜스 온라인판. 그림은 투박하지만 손맛은 탄탄하고 업그레이드 루트를 몇 판이고 연구하게 됩니다.",
        fr: "La version en ligne de Yorg tower defense : graphismes bruts, sensations solides, et des arbres d’amélioration à étudier sur plusieurs parties."
      },
      url: "https://yorg.io/",
      icon: "https://yorg.io/favicon.ico"
    },
    {
      title: {
        zh: "塔防（3）",
        "zh-TW": "塔防（3）",
        en: "Tower Defense (3)",
        ja: "タワーディフェンス (3)",
        ko: "타워 디펜스 (3)",
        fr: "Tower Defense (3)"
      },
      category: "action",
      desc: {
        zh: "Yorg3 塔防续作，多了新塔和新怪，老玩家能直接上手接着打。",
        "zh-TW": "Yorg3 塔防續作，多了新塔和新怪，老玩家能直接上手接著打。",
        en: "Yorg3, the sequel: new towers and new enemies, and veterans can jump straight back in.",
        ja: "Yorg3 は続編。新しいタワーと新しい敵が増え、経験者はそのまま続けて遊べます。",
        ko: "Yorg3 속편. 새 타워와 새 적이 늘었고, 기존 유저는 그대로 이어서 즐길 수 있습니다.",
        fr: "Yorg3, la suite : nouvelles tours et nouveaux ennemis, les habitués reprennent directement."
      },
      url: "https://yorg3.io/",
      icon: "https://yorg3.io/favicon.ico"
    },
    {
      title: {
        zh: "HullQin 桌游",
        "zh-TW": "HullQin Board Games",
        en: "HullQin Board Games",
        ja: "HullQin Board Games",
        ko: "HullQin Board Games",
        fr: "HullQin Board Games"
      },
      category: "board",
      desc: {
        zh: "聚会不用带道具，点开就能玩的在线桌游合集，人齐了直接开局。",
        "zh-TW": "聚會不用帶道具，點開就能玩的線上桌遊合集，人齊了直接開局。",
        en: "No props needed for game night: a set of online board games you can open and start as soon as everyone is there.",
        ja: "集まりに道具はいらない。開けばすぐ遊べるオンラインボードゲーム集で、人が揃えばそのまま開始。",
        ko: "모임에 도구가 필요 없습니다. 열면 바로 하는 온라인 보드게임 모음이고, 인원이 모이면 그대로 시작합니다.",
        fr: "Pas de matériel pour la soirée jeux : un recueil de jeux de société en ligne, prêt dès que tout le monde est là."
      },
      action: "boardgames",
      icon: "https://fe-1255520126.file.myqcloud.com/game/icon64-ed8a0a.png",
      iconFallback: "🎲"
    },
    {
      title: {
        zh: "chrome小恐龙",
        "zh-TW": "chrome小恐龍",
        en: "Chrome Dino",
        ja: "Chrome 恐竜",
        ko: "Chrome 공룡",
        fr: "Chrome Dino"
      },
      category: "action",
      desc: {
        zh: "断网也能玩的 Chrome 隐藏小恐龙，点一下复制地址，粘到地址栏就能跑。",
        "zh-TW": "斷網也能玩的 Chrome 隱藏小恐龍，點一下複製網址，貼到網址列就能跑。",
        en: "The hidden Chrome dino you can play offline: tap to copy the link, paste it in the address bar and run.",
        ja: "オフラインでも遊べる Chrome の隠し恐竜。リンクをコピーしてアドレスバーに貼れば走り出します。",
        ko: "오프라인에서도 되는 Chrome 숨은 공룡. 링크를 복사해 주소창에 붙이면 바로 달립니다.",
        fr: "Le dinosaure caché de Chrome, jouable hors ligne : copiez le lien, collez-le dans la barre d’adresse."
      },
      copy: "chrome://dino/"
    },
    {
      title: "2048",
      category: "puzzle",
      desc: {
        zh: "上下左右滑，相同的数字合起来，凑到 2048 就算赢",
        "zh-TW": "上下左右滑，相同的數字合起來，湊到 2048 就算贏",
        en: "Slide up, down, left or right, merge the same numbers and reach 2048",
        ja: "上下左右にスライドして同じ数字を合体、2048 を目指す",
        ko: "상하좌우로 밀어 같은 숫자를 합치고 2048까지",
        fr: "Glissez dans les quatre directions, fusionnez les mêmes nombres jusqu’à 2048"
      },
      url: "https://play2048.co/",
      icon: "https://play2048.co/faviconSimple48.png",
      iconFallback: "🔢"
    },
    {
      title: "agar.io",
      category: "action",
      desc: {
        zh: "吃掉地上的小点慢慢变大，别让更大的细胞把你一口吞掉",
        "zh-TW": "吃掉地上的小點慢慢變大，別讓更大的細胞把你一口吞掉",
        en: "Eat the dots to grow, and keep clear of the bigger cells",
        ja: "点を食べて大きくなろう。大きい細胞に食べられないように",
        ko: "점을 먹어 커지세요. 더 큰 세포에게 먹히지 않게",
        fr: "Mangez les points pour grossir, sans vous faire avaler par plus gros"
      },
      url: "https://agar.io/",
      icon: "https://agar.io/favicon-32x32.png",
      iconFallback: "🦠"
    },
    {
      title: "CardGames.io",
      category: "board",
      desc: {
        zh: "接龙、纸牌、麻将都收在一起，一副牌就能消磨一下午",
        "zh-TW": "接龍、紙牌、麻將都收在一起，一副牌就能消磨一下午",
        en: "Solitaire, card games and mahjong in one place — an afternoon gone",
        ja: "ソリティアもトランプも麻雀も。気づけば午後が終わる",
        ko: "솔리테어, 카드게임, 마작까지 한곳에. 하루가 금방 갑니다",
        fr: "Solitaire, jeux de cartes et mahjong réunis — l’après-midi y passe"
      },
      url: "https://cardgames.io/",
      icon: "https://cardgames.io/favicon.ico",
      iconFallback: "🃏"
    },
    {
      title: "Sudoku.com",
      category: "puzzle",
      desc: {
        zh: "每天一局数独，四档难度从入门到专家，卡住了还有提示",
        "zh-TW": "每天一局數獨，四檔難度從入門到專家，卡住了還有提示",
        en: "A daily sudoku with four levels from easy to expert, plus hints when you stall",
        ja: "毎日遊べる数独。入門から上級まで4段階、詰まったらヒントも",
        ko: "매일 즐기는 스도쿠. 입문부터 전문가까지 4단계, 막히면 힌트도",
        fr: "Un sudoku quotidien, quatre niveaux du facile à l’expert, avec des indices"
      },
      url: "https://sudoku.com/",
      icon: "https://sudoku.com/favicon.ico",
      iconFallback: "🧩"
    },
    {
      title: "Human Benchmark",
      category: "casual",
      desc: {
        zh: "反应速度、记忆广度、打字速度，几组小测试看看自己的数值",
        "zh-TW": "反應速度、記憶廣度、打字速度，幾組小測試看看自己的數值",
        en: "Reaction time, memory span, typing speed — a few quick tests to see your numbers",
        ja: "反応速度、記憶力、タイピング速度。短いテストで自分の数値を見る",
        ko: "반응 속도, 기억력, 타자 속도. 짧은 테스트로 내 수치 확인",
        fr: "Temps de réaction, mémoire, frappe : quelques tests pour connaître vos chiffres"
      },
      url: "https://humanbenchmark.com/",
      icon: "https://humanbenchmark.com/favicon.ico",
      iconFallback: "🧠"
    },
    {
      title: "FreeRice",
      category: "casual",
      desc: {
        zh: "答对一题就捐出一点大米，背单词的同时顺手做点好事",
        "zh-TW": "答對一題就捐出一點大米，背單詞的同時順手做點好事",
        en: "Every right answer turns into rice for someone — learn words and do a little good",
        ja: "正解するたびにお米の寄付に。単語を覚えながら少しだけいいことを",
        ko: "정답 하나가 쌀 기부로. 단어 외우며 작은 선행도",
        fr: "Chaque bonne réponse se transforme en riz offert : révisez et faites un peu de bien"
      },
      url: "https://www.freerice.com/",
      icon: "https://www.freerice.com/favicon.ico",
      iconFallback: "🌾"
    },
    {
      title: "Solitaired",
      category: "board",
      desc: {
        zh: "经典接龙加上几百种纸牌玩法，点开就能发牌，不用注册",
        "zh-TW": "經典接龍加上幾百種紙牌玩法，點開就能發牌，不用註冊",
        en: "Classic solitaire plus hundreds of card games — deal instantly, no sign-up",
        ja: "定番のソリティアに数百種類のカードゲーム。登録なしですぐ配札",
        ko: "클래식 솔리테어와 수백 가지 카드게임. 가입 없이 바로 시작",
        fr: "Le solitaire classique et des centaines de jeux de cartes, sans inscription"
      },
      url: "https://solitaired.com/",
      icon: "https://solitaired.com/favicon.ico",
      iconFallback: "♠️"
    },
    {
      title: "Sketchful.io",
      category: "create",
      desc: {
        zh: "轮流画一笔让大家猜，房间开好就能拉人，猜得越快分越高",
        "zh-TW": "輪流畫一筆讓大家猜，房間開好就能拉人，猜得越快分越高",
        en: "Take turns drawing while everyone guesses — open a room and invite friends",
        ja: "順番に描いてみんなで当てる。部屋を作って友達を呼べる",
        ko: "번갈아 그림을 그리고 모두가 맞히는 게임. 방을 만들어 친구 초대",
        fr: "Dessinez à tour de rôle et faites deviner — créez une salle et invitez vos amis"
      },
      url: "https://sketchful.io/",
      icon: "https://sketchful.io/res/favicon/apple-touch-icon-114x114.png",
      iconFallback: "🎨"
    },
    {
      title: "JKLM.fun",
      category: "casual",
      desc: {
        zh: "你画我猜、单词炸弹、问答对战，几款派对游戏开个房间就能玩",
        "zh-TW": "你畫我猜、單詞炸彈、問答對戰，幾款派對遊戲開個房間就能玩",
        en: "Drawing, word bombs and quiz battles — party games in a room, no install",
        ja: "お絵かき、単語爆弾、クイズ対戦。部屋を立てればすぐ遊べる",
        ko: "그림 퀴즈, 단어 폭탄, 상식 대결. 방만 만들면 바로 시작",
        fr: "Dessin, bombes de mots et quiz — des jeux de soirée dans une salle, sans installation"
      },
      url: "https://jklm.fun/",
      icon: "https://jklm.fun/favicon.ico",
      iconFallback: "🎉"
    },
    {
      title: "Diep.io",
      category: "action",
      desc: {
        zh: "开坦克打方块升级，加点走哪条路线每局都能换",
        "zh-TW": "開坦克打方塊升級，加點走哪條路線每局都能換",
        en: "Drive a tank, farm shapes and level up — pick a different build every run",
        ja: "戦車で図形を撃ってレベル上げ。毎回違う強化の道を選べる",
        ko: "탱크로 도형을 부수고 레벨업. 매판 다른 강화 트리",
        fr: "Pilotez un tank, détruisez des formes et montez en niveau, avec un build différent à chaque partie"
      },
      url: "https://diep.io/",
      icon: "https://diep.io/assets/favicon/favicon-32x32.png",
      iconFallback: "🛡️"
    },
    {
      title: "Gartic.io",
      category: "create",
      desc: {
        zh: "开个房间和朋友互相画图猜词，画得越离谱越好笑",
        "zh-TW": "開個房間和朋友互相畫圖猜詞，畫得越離譜越好笑",
        en: "Open a room and draw against friends — the worse the drawing, the better",
        ja: "部屋を開いて友達とお絵かき当て。下手な絵ほど盛り上がる",
        ko: "방을 열어 친구와 그림 퀴즈. 그림이 엉망일수록 웃김",
        fr: "Ouvrez une salle et dessinez entre amis — plus le dessin est raté, plus on rit"
      },
      url: "https://gartic.io/",
      icon: "https://gartic.io/favicon.ico",
      iconFallback: "🖍️"
    },
    {
      title: "Zombs Royale",
      category: "action",
      desc: {
        zh: "2D 大逃杀，跳伞、捡枪、缩圈，一局几分钟",
        "zh-TW": "2D 大逃殺，跳傘、撿槍、縮圈，一局幾分鐘",
        en: "A 2D battle royale: drop in, loot, and outlast the shrinking circle in minutes",
        ja: "2D バトロワ。降下して拾って、縮む円から最後まで生き残る",
        ko: "2D 배틀로얄. 낙하하고 줍고, 줄어드는 원 안에서 살아남기",
        fr: "Un battle royale 2D : sautez, pillez et survivez au cercle qui se referme"
      },
      url: "https://zombsroyale.io/",
      icon: "https://zombsroyale.io/favicon.ico",
      iconFallback: "🔫"
    },
    {
      title: "Shell Shockers",
      category: "action",
      desc: {
        zh: "一群鸡蛋拿枪对射的 FPS，开局快、地图小，打两局很解压",
        "zh-TW": "一群雞蛋拿槍對射的 FPS，開局快、地圖小，打兩局很解壓",
        en: "An FPS where eggs carry guns — quick matches on small maps, oddly relaxing",
        ja: "卵が銃を撃ち合う FPS。短い試合と小さなマップで気軽に",
        ko: "달걀이 총을 쏘는 FPS. 짧은 경기와 작은 맵으로 가볍게",
        fr: "Un FPS où des œufs s’affrontent — parties courtes, petites cartes, étonnamment relaxant"
      },
      url: "https://shellshock.io/",
      icon: "https://shellshock.io/favicon.ico",
      iconFallback: "🥚"
    },
    {
      title: "Surviv.io",
      category: "action",
      desc: {
        zh: "俯视角生存射击，落地先找枪，边跑边打，活到最后",
        "zh-TW": "俯視角生存射擊，落地先找槍，邊跑邊打，活到最後",
        en: "Top-down survival shooting: land, find a gun, keep moving, be the last one standing",
        ja: "見下ろし型サバイバルシューティング。着地して武器を探し、最後まで生き残る",
        ko: "탑다운 생존 슈팅. 착지 후 총을 찾고, 계속 움직이며 최후까지",
        fr: "Un shooter de survie en vue de dessus : atterrissez, trouvez une arme et survivez"
      },
      url: "https://surviv.io/",
      icon: "https://surviv.io/favicon.ico",
      iconFallback: "🎯"
    },
    {
      title: "Lichess",
      category: "board",
      desc: {
        zh: "免费开源的 chess，和电脑或真人下，残局与战术题也都在",
        "zh-TW": "免費開源的 chess，和電腦或真人下，殘局與戰術題也都在",
        en: "Free open-source chess against the computer or people, with puzzles and endgames",
        ja: "無料のオープンソースチェス。CPU とも人とも対局でき、詰め将棋や戦術問題も",
        ko: "무료 오픈소스 체스. 컴퓨터나 사람과 대국, 퍼즐과 연습도",
        fr: "Échecs libres et open source, contre l’ordi ou des joueurs, avec puzzles et finales"
      },
      url: "https://lichess.org/",
      icon: "https://lichess.org/favicon.ico",
      iconFallback: "♟️"
    },
    {
      title: "Board Game Arena",
      category: "board",
      desc: {
        zh: "几百款桌游开房就能玩，规则自动结算，朋友不在也能匹配路人",
        "zh-TW": "幾百款桌遊開房就能玩，規則自動結算，朋友不在也能匹配路人",
        en: "Hundreds of board games with rules handled for you — open a table or join strangers",
        ja: "数百種類のボードゲーム。ルールは自動処理、部屋を立てても野良参加でも",
        ko: "수백 가지 보드게임. 규칙은 자동 처리, 방을 만들거나 공개 매칭으로",
        fr: "Des centaines de jeux de société, règles gérées automatiquement, entre amis ou avec des inconnus"
      },
      url: "https://boardgamearena.com/",
      icon: "https://boardgamearena.com/favicon.ico",
      iconFallback: "🎲"
    },
    {
      title: "PlayOK",
      category: "board",
      desc: {
        zh: "国际象棋、围棋、跳棋、纸牌都收在一起，老派但开局很快",
        "zh-TW": "國際象棋、圍棋、跳棋、紙牌都收在一起，老派但開局很快",
        en: "Chess, go, checkers and card games in one old-school lobby that starts fast",
        ja: "チェス、囲碁、チェッカー、カードゲームが一か所。古風だが開始は速い",
        ko: "체스, 바둑, 체커, 카드게임이 한곳에. 옛날식이지만 시작은 빠름",
        fr: "Échecs, go, dames et cartes dans un salon à l’ancienne, mais qui démarre vite"
      },
      url: "https://www.playok.com/",
      icon: "https://www.playok.com/favicon.ico",
      iconFallback: "♞"
    },
    {
      title: "Codenames",
      category: "board",
      desc: {
        zh: "两队猜词游戏，队长给一个词当线索，先猜完自己颜色的词就赢",
        "zh-TW": "兩隊猜詞遊戲，隊長給一個詞當線索，先猜完自己顏色的詞就贏",
        en: "Team word-guessing: the spymaster gives one-word clues, first team to clear its words wins",
        ja: "2チームの言葉当て。親が一語のヒントを出し、自分の色を先に全部当てたら勝ち",
        ko: "팀 단어 추리 게임. 팀장이 한 단어 힌트를 주고, 자기 색 단어를 먼저 다 맞히면 승리",
        fr: "Jeu de mots en équipes : un indice d’un mot, la première équipe à vider ses mots gagne"
      },
      url: "https://codenames.game/",
      icon: "https://codenames.game/favicon.ico",
      iconFallback: "🕵️"
    },
    {
      title: "Jigsaw Planet",
      category: "puzzle",
      desc: {
        zh: "几千张拼图随便挑，片数从十几片到几百片，也能传自己的图",
        "zh-TW": "幾千張拼圖隨便挑，片數從十幾片到幾百片，也能傳自己的圖",
        en: "Thousands of jigsaws from a dozen to hundreds of pieces, or upload your own picture",
        ja: "数千種類のジグソーパズル。ピース数は十数個から数百個まで、自分の画像も使える",
        ko: "수천 가지 직소 퍼즐. 조각 수는 십여 개부터 수백 개까지, 내 사진도 가능",
        fr: "Des milliers de puzzles, de quelques pièces à plusieurs centaines, avec vos propres images"
      },
      url: "https://www.jigsawplanet.com/",
      icon: "https://www.jigsawplanet.com/favicon.ico",
      iconFallback: "🧩"
    },
    {
      title: "Gartic Phone",
      category: "create",
      desc: {
        zh: "你画我猜接龙版，一人一句画传下去，最后笑到停不下来",
        "zh-TW": "你畫我猜接龍版，一人一句畫傳下去，最後笑到停不下來",
        en: "Telephone-style drawing game: pass a sketch along and watch it fall apart",
        ja: "お絵かき伝言ゲーム。リレー形式で絵を回して、最後はもう別物に",
        ko: "그림 릴레이 게임. 한 명씩 그림을 이어 그리면 마지막엔 전혀 다른 그림이",
        fr: "Le téléphone arabe du dessin : faites circuler un croquis et regardez-le dérailler"
      },
      url: "https://garticphone.com/",
      icon: "https://garticphone.com/favicon.ico",
      iconFallback: "🎨"
    },
    {
      title: "Curve Fever",
      category: "action",
      desc: {
        zh: "老牌贪吃蛇赛车，几个人挤一条赛道，转弯太急会自己撞线",
        "zh-TW": "老牌貪吃蛇賽車，幾個人擠一條賽道，轉彎太急會自己撞線",
        en: "Classic light-cycle racing: share a track, turn too hard and you crash into your own line",
        ja: "定番のライトサイクルレース。同じコースで急ハンドルを切ると自分の線にぶつかる",
        ko: "클래식 라이트 사이클 레이스. 같은 트랙에서 급하게 꺾으면 자기 선에 부딪힘",
        fr: "Course de motos lumineuses : tournez trop fort et vous percutez votre propre trace"
      },
      url: "https://curvefever.com/",
      icon: "https://curvefever.com/favicon.ico",
      iconFallback: "🏍️"
    },
    {
      title: "GeoGuessr",
      category: "puzzle",
      desc: {
        zh: "随机丢到世界某条街，看街景猜国家，越玩越认得路牌",
        "zh-TW": "隨機丟到世界某條街，看街景猜國家，越玩越認得路牌",
        en: "Dropped on a random street, guess the country from Street View clues",
        ja: "世界のどこかの街に飛ばされ、ストリートビューの手がかりで国を当てる",
        ko: "세계 어느 거리인지 스트리트 뷰 단서로 국가를 맞히는 게임",
        fr: "Largué dans une rue au hasard, devinez le pays grâce aux indices de Street View"
      },
      url: "https://www.geoguessr.com/",
      icon: "https://www.geoguessr.com/favicon.ico",
      iconFallback: "🌍"
    },
    {
      title: "Tank Trouble",
      category: "action",
      desc: {
        zh: "同屏坦克对轰，墙会反弹炮弹，两个人挤一个键盘最热闹",
        "zh-TW": "同屏坦克對轟，牆會反彈砲彈，兩個人擠一個鍵盤最熱鬧",
        en: "Same-screen tank duel where shells bounce off walls; best with two people at one keyboard",
        ja: "同じ画面で戦車対戦。弾が壁で跳ね返る、二人で一台のキーボードが一番楽しい",
        ko: "한 화면 탱크 대전. 포탄이 벽에 튕기고, 둘이 키보드 하나로 하면 더 재밌음",
        fr: "Duel de tanks sur un écran, les obus rebondissent ; à deux sur un clavier, c’est le mieux"
      },
      url: "https://www.tanktrouble.com/",
      icon: "https://www.tanktrouble.com/favicon.ico",
      iconFallback: "💥"
    },
    {
      title: "Krunker",
      category: "action",
      desc: {
        zh: "浏览器里的快节奏射击，地图小、回合短，开局几秒就能对上火",
        "zh-TW": "瀏覽器裡的快節奏射擊，地圖小、回合短，開局幾秒就能對上火",
        en: "Fast browser FPS with small maps and short rounds — you are in a firefight within seconds",
        ja: "ブラウザで遊ぶ高速FPS。マップが小さくラウンドも短く、数秒で交戦開始",
        ko: "브라우저 고속 FPS. 맵이 작고 라운드가 짧아 몇 초 만에 교전",
        fr: "FPS rapide dans le navigateur, petites cartes et manches courtes : au combat en quelques secondes"
      },
      url: "https://krunker.io/",
      icon: "https://krunker.io/img/favicon.png",
      iconFallback: "🎯"
    },
    {
      title: "Nerdle",
      category: "puzzle",
      desc: {
        zh: "数字版猜词，每天一道算式，猜错会告诉你哪些格子对、哪些位置不对",
        "zh-TW": "數字版猜詞，每天一道算式，猜錯會告訴你哪些格子對、哪些位置不對",
        en: "Wordle for equations: one daily sum, with green and yellow clues for digits and operators",
        ja: "数字版Wordle。毎日ひとつの式を当て、桁と記号の位置をヒントに絞る",
        ko: "숫자판 워들. 매일 하나의 수식을 맞히고 숫자와 연산자 위치 힌트를 받는 게임",
        fr: "Le Wordle des équations : une opération par jour, avec indices verts et jaunes sur chiffres et signes"
      },
      url: "https://nerdlegame.com/",
      icon: "https://nerdlegame.com/favicon.png?002",
      iconFallback: "🔢"
    },
    {
      title: "Skribbl.io",
      category: "create",
      desc: {
        zh: "你画我猜的经典网页版，开个房间拉朋友，或者直接进公开房凑一桌",
        "zh-TW": "你畫我猜的經典網頁版，開個房間拉朋友，或者直接進公開房湊一桌",
        en: "The classic draw-and-guess game: open a private room with friends or join a public one",
        ja: "定番のお絵かき当てゲーム。友達と部屋を作るか、公開部屋にそのまま参加",
        ko: "클래식 그림 맞히기 게임. 친구와 방을 만들거나 공개 방에 바로 참가",
        fr: "Le classique du dessin deviné : créez un salon privé ou rejoignez une partie publique"
      },
      url: "https://skribbl.io/",
      icon: "https://skribbl.io/favicon.png",
      iconFallback: "🖍️"
    },
    {
      title: "Miniclip",
      category: "collection",
      desc: {
        zh: "老牌小游戏门户，台球、赛车、体育和休闲小游戏都收在一起，点开就能玩",
        "zh-TW": "老牌小遊戲入口，撞球、賽車、體育和休閒小遊戲都收在一起，點開就能玩",
        en: "A long-running casual game portal with pool, racing, sports and quick browser games",
        ja: "老舗のカジュアルゲームポータル。ビリヤード、レース、スポーツ、短時間ゲームが揃う",
        ko: "오래된 캐주얼 게임 포털. 당구, 레이싱, 스포츠, 짧은 브라우저 게임이 한곳에",
        fr: "Un portail de jeux casual de longue date : billard, course, sport et petits jeux navigateur"
      },
      url: "https://www.miniclip.com/",
      icon: "https://www.miniclip.com/favicon/favicon-32x32.png",
      iconFallback: "🎱"
    },
    {
      title: "Mope.io",
      category: "action",
      desc: {
        zh: "从一只小动物开始，喝水吃东西慢慢进化，别被更大的玩家一口吞掉",
        "zh-TW": "從一隻小動物開始，喝水吃東西慢慢進化，別被更大的玩家一口吞掉",
        en: "Start as a tiny animal, eat and evolve while avoiding players big enough to swallow you",
        ja: "小さな動物から始め、食べて進化。自分より大きなプレイヤーに飲み込まれないように",
        ko: "작은 동물로 시작해 먹고 진화하며, 나를 삼킬 수 있는 큰 플레이어를 피하는 게임",
        fr: "Commencez petit animal, mangez et évoluez en évitant les joueurs assez gros pour vous avaler"
      },
      url: "https://mope.io/",
      icon: "https://mope.io/assets/favicon.ico",
      iconFallback: "🐙"
    },
    {
      title: "CrazyGames",
      category: "collection",
      desc: {
        zh: "浏览器游戏大合集，按类型和人数筛一筛，午休或课间随手开一局",
        "zh-TW": "瀏覽器遊戲大合集，按類型和人數篩一篩，午休或課間隨手開一局",
        en: "A big browser-game library with filters for genre and player count — one quick round anytime",
        ja: "ブラウザゲームの大型ライブラリ。ジャンルや人数で絞って、休み時間に一局",
        ko: "브라우저 게임 대형 라이브러리. 장르와 인원으로 골라 짬날 때 한 판",
        fr: "Une grande bibliothèque de jeux navigateur, filtres par genre et nombre de joueurs, pour une partie rapide"
      },
      url: "https://www.crazygames.com/",
      icon: "https://imgs.crazygames.com/crazygames/favicon-2026/touch-icon.png",
      iconFallback: "🕹️"
    },
    {
      title: "Townscaper",
      category: "sandbox",
      desc: {
        zh: "在水面上随手点房子，街道和拱桥自己长出来，没有任务，适合发呆搭一座小城",
        "zh-TW": "在水面上隨手點房子，街道和拱橋自己長出來，沒有任務，適合發呆搭一座小城",
        en: "Click houses onto the water and let streets and arches grow themselves — no goals, just a quiet little town",
        ja: "水面に家をぽんぽん置くと、通りやアーチが自然に伸びていく。目的はなく、ぼんやり小さな街を作るだけ",
        ko: "물 위에 집을 찍찍 놓으면 거리와 아치가 알아서 자랍니다. 목표 없이 멍하니 작은 마을을 짓기 좋아요",
        fr: "Posez des maisons sur l’eau et laissez rues et arches pousser toutes seules : aucun objectif, juste une petite ville tranquille"
      },
      url: "https://oskarstalberg.com/Townscaper/",
      icon: "https://oskarstalberg.com/Townscaper/TemplateData/favicon.ico",
      iconFallback: "🏘️"
    },
    {
      title: "Hole.io",
      category: "action",
      desc: {
        zh: "控制一个黑洞在城里横冲直撞，吞掉长椅、汽车和楼房，越吃越大",
        "zh-TW": "控制一個黑洞在城裡橫衝直撞，吞掉長椅、汽車和樓房，越吃越大",
        en: "Steer a black hole through town, swallow benches, cars and buildings, and grow bigger with every bite",
        ja: "黒穴を操作して街を暴れ回り、ベンチ、車、建物を飲み込んでどんどん大きく",
        ko: "블랙홀을 조종해 도시를 누비며 벤치, 자동차, 건물을 삼켜 점점 커지는 게임",
        fr: "Pilotez un trou noir en ville, avalez bancs, voitures et immeubles, et grossissez à chaque bouchée"
      },
      url: "https://hole-io.com/",
      icon: "https://framerusercontent.com/images/0bc42FVMQzvbtsSsoae01IEZWU.png",
      iconFallback: "🕳️"
    },
    {
      title: "Paper.io 2",
      category: "action",
      desc: {
        zh: "拖着小方块一路画地盘，绕回自己的线把区域圈起来，别被别人从中间截断",
        "zh-TW": "拖著小方塊一路畫地盤，繞回自己的線把區域圈起來，別被別人從中間截斷",
        en: "Drag your square to paint territory, loop back to claim the area, and don’t let anyone cut your trail",
        ja: "四角を動かして陣地を塗り、自分の線まで戻って囲い込む。途中で切られないように",
        ko: "네모를 움직여 영역을 칠하고 자기 선으로 돌아와 땅을 차지하세요. 중간에 끊기면 안 됩니다",
        fr: "Déplacez votre carré pour peindre le territoire, bouclez sur votre trace pour le conquérir, sans vous faire couper"
      },
      url: "https://paper-io.com/",
      icon: "https://framerusercontent.com/images/0bc42FVMQzvbtsSsoae01IEZWU.png",
      iconFallback: "🟦"
    },
    {
      title: "Globle",
      category: "puzzle",
      desc: {
        zh: "每天随机一个国家，输入国名后看颜色深浅判断远近，越红表示越接近",
        "zh-TW": "每天隨機一個國家，輸入國名後看顏色深淺判斷遠近，越紅表示越接近",
        en: "A random country each day: guess a name and read the colour heat to see how close you are — redder means nearer",
        ja: "毎日ランダムな国がお題。国名を入れると色の濃さで距離がわかり、赤いほど近い",
        ko: "매일 무작위 국가가 정답. 나라 이름을 입력하면 색 농도로 거리를 알려 주고, 빨갈수록 가깝습니다",
        fr: "Un pays au hasard chaque jour : entrez un nom et lisez la couleur pour voir si vous vous rapprochez — plus c’est rouge, plus c’est proche"
      },
      url: "https://globle-game.com/",
      icon: "https://globle-game.com/favicon.ico",
      iconFallback: "🌍"
    },
    {
      title: "Worldle",
      category: "puzzle",
      desc: {
        zh: "看一个国家的轮廓猜名字，猜完会给出距离和方向，像在地图上玩 Wordle",
        "zh-TW": "看一個國家的輪廓猜名字，猜完會給出距離和方向，像在地圖上玩 Wordle",
        en: "Guess the country from its silhouette; each try gives distance and direction, like Wordle on a map",
        ja: "国のシルエットを見て名前を当てる。挑戦ごとに距離と方角がわかり、地図版Wordleのよう",
        ko: "나라의 실루엣만 보고 이름을 맞히는 게임. 시도할 때마다 거리와 방향을 알려 줘 지도 위 Wordle 같습니다",
        fr: "Devinez le pays à partir de sa silhouette ; chaque essai donne distance et direction, un Wordle sur la carte"
      },
      url: "https://worldle.teuteuf.fr/",
      icon: "https://worldle.teuteuf.fr/favicon.ico",
      iconFallback: "🗺️"
    },
    {
      title: "Narrow One",
      category: "action",
      desc: {
        zh: "拿弓箭在城堡里对射，翻窗、绕后、占点，一局很短，输了马上能再来",
        "zh-TW": "拿弓箭在城堡裡對射，翻窗、繞後、佔點，一局很短，輸了馬上能再來",
        en: "A bow-and-arrow castle shooter: vault windows, flank, hold the point; short rounds, instant rematches",
        ja: "弓矢で城を撃ち合う。窓を越え、回り込み、拠点を守る。1ラウンドが短く、すぐ再戦できる",
        ko: "활과 화살로 성에서 싸우는 슈터. 창문을 넘고 우회해 거점을 지키세요. 한 판이 짧아 바로 재대결 가능",
        fr: "Un shooter à l’arc dans un château : sautez les fenêtres, contournez, tenez le point ; manches courtes et revanches immédiates"
      },
      url: "https://narrow.one/",
      icon: "https://narrow.one/static/favicon.svg",
      iconFallback: "🏹"
    },
    {
      title: "Wormszone",
      category: "action",
      desc: {
        zh: "贪吃蛇式竞技场，吃掉光点和更大的对手，身体越长为王，别撞到别人",
        "zh-TW": "貪吃蛇式競技場，吃掉光點和更大的對手，身體越長為王，別撞到別人",
        en: "A snake-style arena: eat orbs and bigger rivals to grow, become the longest, and don’t crash into anyone",
        ja: "蛇型アリーナ。光る粒や大きな相手を食べて伸び、最長を目指す。ぶつからないように",
        ko: "뱀 스타일 아레나. 빛나는 알갱이와 큰 상대를 먹어 길어지고, 가장 길게 자라세요. 부딪히면 끝",
        fr: "Une arène façon serpent : mangez des orbes et des rivaux plus gros pour grandir, devenez le plus long sans percuter personne"
      },
      url: "https://wormszone.io/",
      icon: "https://wormszone.io/img/icon-ajo89.webp",
      iconFallback: "🐍"
    },
    {
      title: "Drawasaurus",
      category: "create",
      desc: {
        zh: "开个房间轮流画词，其他人抢答，画得越离谱越好笑，支持自定义词库",
        "zh-TW": "開個房間輪流畫詞，其他人搶答，畫得越離譜越好笑，支援自訂詞庫",
        en: "Take turns drawing a word while everyone else guesses — the messier the drawing, the better",
        ja: "順番に言葉を絵にして、みんなが当てる。ヘタな絵ほど笑える、部屋を立てて遊ぶタイプ",
        ko: "돌아가며 단어를 그리고 다른 사람이 맞히는 게임. 그림이 엉망일수록 더 웃기고 방을 만들어 즐길 수 있어요",
        fr: "Dessinez un mot chacun votre tour pendant que les autres devinent : plus le dessin est raté, plus on rit"
      },
      url: "https://www.drawasaurus.org/",
      icon: "https://www.drawasaurus.org/favicon.ico",
      iconFallback: "🎨"
    },
    {
      title: "Broken Picturephone",
      category: "create",
      desc: {
        zh: "一人画一句、下一人照画再传下去，最后看整串画和句子歪成什么样",
        "zh-TW": "一人畫一句、下一人照畫再傳下去，最後看整串畫和句子歪成什麼樣",
        en: "A drawing-and-writing telephone: each person redraws what they see and the story drifts hilariously",
        ja: "お絵かき伝言ゲーム。前の人の絵を次の人が描き直し、最後には話がどんどん変わる",
        ko: "그림과 글을 이어가는 전화 게임. 앞사람의 그림을 다음 사람이 다시 그리면서 이야기가 점점 이상해져요",
        fr: "Un téléphone dessiné : chacun redessine ce qu’il voit et l’histoire dérive joyeusement"
      },
      url: "https://www.brokenpicturephone.com/",
      icon: "https://www.brokenpicturephone.com/favicon.ico",
      iconFallback: "📞"
    },
    {
      title: "Seterra",
      category: "puzzle",
      desc: {
        zh: "国家、首都、旗帜、河流都能拿来测验，点地图答题，错题会当场标出来",
        "zh-TW": "國家、首都、旗幟、河流都能拿來測驗，點地圖答題，錯題會當場標出來",
        en: "Quiz yourself on countries, capitals, flags and rivers by clicking the map; mistakes show up right away",
        ja: "国名、首都、国旗、河川を地図クリックで覚えるクイズ。間違えるとその場で表示される",
        ko: "국가, 수도, 국기, 강을 지도에서 클릭해 맞히는 퀴즈. 틀리면 바로 표시됩니다",
        fr: "Quiz sur pays, capitales, drapeaux et fleuves en cliquant sur la carte ; les erreurs s’affichent aussitôt"
      },
      url: "https://www.seterra.com/",
      icon: "https://www.seterra.com/_next/static/media/favicon-seterra.32cc6618.png",
      iconFallback: "🌐"
    },
    {
      title: "TimeGuessr",
      category: "puzzle",
      desc: {
        zh: "看一张老照片，同时猜拍摄地点和年代，两个都越准分越高",
        "zh-TW": "看一張老照片，同時猜拍攝地點和年代，兩個都越準分越高",
        en: "Study an old photo and guess both where and when it was taken — the closer both are, the higher you score",
        ja: "古い写真を見て、撮影場所と年代を同時に当てる。どちらも近いほど高得点",
        ko: "옛 사진을 보고 촬영 장소와 연도를 함께 맞히세요. 둘 다 가까울수록 점수가 높아요",
        fr: "Observez une vieille photo et devinez le lieu et l’année : plus les deux sont proches, plus vous marquez"
      },
      url: "https://timeguessr.com/",
      icon: "https://timeguessr.com/favicon-32x32.png",
      iconFallback: "🕰️"
    },
    {
      title: "Contexto",
      category: "puzzle",
      desc: {
        zh: "输入一个词，AI 会告诉你离答案有多近，靠排名一步步逼近那个隐藏词",
        "zh-TW": "輸入一個詞，AI 會告訴你離答案有多近，靠排名一步步逼近那個隱藏詞",
        en: "Type a word and the AI ranks how close you are, then keep narrowing in on the hidden word",
        ja: "単語を入力するとAIが答えとの近さを順位で教えてくれる。隠れた単語に少しずつ近づこう",
        ko: "단어를 입력하면 AI가 정답과 얼마나 가까운지 순위로 알려 줍니다. 숨은 단어에 조금씩 다가가세요",
        fr: "Tapez un mot et l’IA vous classe selon sa proximité avec la réponse, puis affinez jusqu’au mot caché"
      },
      url: "https://contexto.me/",
      icon: "https://contexto.me/logo192.png",
      iconFallback: "🔤"
    },
    {
      title: "Waffle",
      category: "puzzle",
      desc: {
        zh: "每天一局华夫饼字谜，把字母块换位置，横竖都要拼成单词",
        "zh-TW": "每天一局華夫餅字謎，把字母塊換位置，橫豎都要拼成單詞",
        en: "A daily waffle-shaped word puzzle: swap letters until every row and column makes a word",
        ja: "毎日ひとつ、ワッフル型の文字パズル。タイルを入れ替えて、縦横すべてを単語に",
        ko: "매일 하나씩 나오는 와플 모양 단어 퍼즐. 타일을 바꿔 가로세로 모두 단어로 만드세요",
        fr: "Un puzzle de mots en forme de gaufre chaque jour : échangez les lettres pour compléter toutes les lignes et colonnes"
      },
      url: "https://wafflegame.net/",
      icon: "https://wafflegame.net/favicon.ico",
      iconFallback: "🧇"
    },
    {
      title: "MapCrunch",
      category: "puzzle",
      desc: {
        zh: "随机丢到世界某个街角，只能看街景，靠路牌、车牌和建筑猜自己在哪",
        "zh-TW": "隨機丟到世界某個街角，只能看街景，靠路牌、車牌和建築猜自己在哪",
        en: "Drop into a random Street View corner and work out where you are from signs, plates and buildings",
        ja: "世界のどこかの街角にランダムに降り立つ。標識やナンバー、建物を手がかりに場所を当てる",
        ko: "세계 어딘가의 거리로 순간이동해 거리 풍경만 보고 표지판, 번호판, 건물로 위치를 맞히세요",
        fr: "Débarquez à un coin de rue aléatoire et devinez où vous êtes grâce aux panneaux, plaques et bâtiments"
      },
      url: "https://www.mapcrunch.com/",
      icon: "https://www.mapcrunch.com/favicon.ico",
      iconFallback: "🌍"
    },
    {
      title: "Mahjong Soul",
      category: "board",
      desc: {
        zh: "日式立直麻将，匹配真人或打段位，牌桌和角色都很精致，注册后直接开桌",
        "zh-TW": "日式立直麻將，匹配真人或打段位，牌桌和角色都很精緻，註冊後直接開桌",
        en: "Japanese riichi mahjong with ranked matches and polished tables; sign in and join a game in the browser",
        ja: "日本のリーチ麻雀。ランク戦やフリー対局をブラウザで。アカウント登録後すぐ卓に着ける",
        ko: "일본식 리치 마작. 랭크전과 자유 대국을 브라우저에서 즐기고, 가입 후 바로 탁자에 앉을 수 있어요",
        fr: "Mahjong riichi japonais avec parties classées et tables soignées ; créez un compte et jouez dans le navigateur"
      },
      url: "https://mahjongsoul.yo-star.com/",
      icon: "https://webusstatic.yo-star.com/mahjongsoul_us_web/mainsite/prod/favicon.ico",
      iconFallback: "🀄"
    },
    {
      title: "Wordle Unlimited",
      category: "puzzle",
      desc: {
        zh: "不限次数玩 Wordle，猜完一局立刻开下一局，也可以自己出题分享给朋友",
        "zh-TW": "不限次數玩 Wordle，猜完一局立刻開下一局，也可以自己出題分享給朋友",
        en: "Play Wordle as many times as you like, start a new round instantly, or create a puzzle to share",
        ja: "Wordleを何度でも。1局終わったらすぐ次へ、自分でお題を作って共有もできる",
        ko: "Wordle를 횟수 제한 없이. 한 판이 끝나면 바로 다음 판을 시작하고, 직접 문제를 만들어 공유할 수도 있어요",
        fr: "Jouez à Wordle sans limite, enchaînez les parties ou créez une grille à partager"
      },
      url: "https://wordleunlimited.org/",
      icon: "https://wordleunlimited.org/images/wordle_logo_32x32.png",
      iconFallback: "🟩"
    },
    {
      title: "Quordle",
      category: "puzzle",
      desc: {
        zh: "一屏四个单词同时猜，每次输入要兼顾四块棋盘，错一步四边都受影响",
        "zh-TW": "一屏四個單詞同時猜，每次輸入要兼顧四塊棋盤，錯一步四邊都受影響",
        en: "Guess four words at once: every guess lands on all four boards, so one bad word hurts everywhere",
        ja: "4つの単語を同時に推理。1回の入力が4つの盤面すべてに入るので、外すと全部に響く",
        ko: "네 단어를 동시에 맞히는 게임. 한 번 입력이 네 판 모두에 적용되어 실수하면 전부 영향을 받아요",
        fr: "Devinez quatre mots à la fois : chaque essai s’applique aux quatre grilles, une erreur se paie partout"
      },
      url: "https://www.merriam-webster.com/games/quordle/",
      icon: "https://www.merriam-webster.com/games/quordle/favicon-192.png",
      iconFallback: "🟨"
    },
    {
      title: "Puzzmo",
      category: "puzzle",
      desc: {
        zh: "每天一组不同形状的轻量解谜，填字、拼图、逻辑题轮着来，适合通勤时玩一局",
        "zh-TW": "每天一組不同形狀的輕量解謎，填字、拼圖、邏輯題輪著來，適合通勤時玩一局",
        en: "A daily set of lightweight puzzles — word grids, logic games and more — good for a commute-sized session",
        ja: "毎日少しずつ変わる軽めのパズル。言葉遊びやロジック問題を、通勤時間に1局どうぞ",
        ko: "매일 조금씩 다른 가벼운 퍼즐 세트. 단어 퍼즐, 논리 게임 등을 출퇴근길에 한 판 하기 좋아요",
        fr: "Une série quotidienne de puzzles légers — grilles de mots, jeux de logique et plus — parfaite pour un trajet"
      },
      url: "https://www.puzzmo.com/",
      icon: "https://www.puzzmo.com/favicon-16.png",
      iconFallback: "🧩"
    },
    {
      title: "Tabletopia",
      category: "board",
      desc: {
        zh: "在浏览器里开一桌桌游，国际象棋、卡牌和策略游戏都有，支持邀请朋友远程同桌",
        "zh-TW": "在瀏覽器裡開一桌桌遊，國際象棋、卡牌和策略遊戲都有，支援邀請朋友遠端同桌",
        en: "Set up a virtual board-game table in the browser, from chess and card games to strategy titles, and invite friends",
        ja: "ブラウザでボードゲームの卓を開ける。チェス、カード、戦略ゲームなどがあり、友達を招待して遊べる",
        ko: "브라우저에서 보드게임 탁자를 열 수 있어요. 체스, 카드, 전략 게임 등이 있고 친구를 초대해 함께 즐길 수 있습니다",
        fr: "Ouvrez une table de jeu de société dans le navigateur, du jeu de cartes aux jeux de stratégie, et invitez vos amis"
      },
      url: "https://tabletopia.com/",
      icon: "https://f.tabletopia.com/assets/portal/static/16/content/images/favicon.png",
      iconFallback: "🎲"
    },
    {
      title: "Melvor Idle",
      category: "sandbox",
      desc: {
        zh: "把刷技能、钓鱼、锻造和战斗都做成放置玩法，关掉页面也会继续积累，适合挂机",
        "zh-TW": "把刷技能、釣魚、鍛造和戰鬥都做成放置玩法，關掉頁面也會繼續累積，適合掛機",
        en: "An idle RPG that turns skilling, fishing, smithing and combat into background progress, even when the tab is closed",
        ja: "スキル上げ、釣り、鍛冶、戦闘を放置で進めるRPG。タブを閉じても進行が溜まる",
        ko: "스킬, 낚시, 대장장이, 전투를 방치형으로 즐기는 RPG. 탭을 닫아도 진행이 쌓입니다",
        fr: "Un RPG idle qui fait progresser compétences, pêche, forge et combat en arrière-plan, même onglet fermé"
      },
      url: "https://www.melvoridle.com/",
      icon: "https://www.melvoridle.com/assets/media/favicons/favicon.png",
      iconFallback: "⚔️"
    },
    {
      title: "A Dark Room",
      category: "sandbox",
      desc: {
        zh: "从一间黑屋和一堆火开始，慢慢攒资源、建村庄、往荒野里走，文字很少但很上头",
        "zh-TW": "從一間黑屋和一堆火開始，慢慢攢資源、建村莊、往荒野裡走，文字很少但很上頭",
        en: "Start with a dark room and a fire, then gather, build a village and head into the wild; minimal text, surprisingly gripping",
        ja: "暗い部屋と焚き火から始まり、資源を集め、村を作り、荒野へ。文字は少ないのに夢中になる",
        ko: "어두운 방과 모닥불에서 시작해 자원을 모으고 마을을 세우며 황야로 나아가는 게임. 글은 적지만 몰입감이 좋아요",
        fr: "Commencez dans une pièce sombre autour d’un feu, récoltez, bâtissez un village et partez dans la nature ; peu de texte, très prenant"
      },
      url: "https://adarkroom.doublespeakgames.com/",
      icon: "https://adarkroom.doublespeakgames.com/favicon.ico",
      iconFallback: "🔥"
    },
    {
      title: "Online Go",
      category: "board",
      desc: {
        zh: "在浏览器里下围棋，可以人机、匹配或开房间请朋友，棋谱和复盘工具也一并备好",
        "zh-TW": "在瀏覽器裡下圍棋，可以人機、匹配或開房間請朋友，棋譜和複盤工具也一併備好",
        en: "Play Go in the browser against the computer, match with others or invite a friend to a private room, with game records and review tools built in",
        ja: "ブラウザで囲碁。CPU戦、マッチング、友人との個室対局ができ、棋譜と検討ツールも揃っています",
        ko: "브라우저에서 바둑을 둘 수 있어요. 컴퓨터 대국, 매칭, 친구와의 비공개 방은 물론 기보와 복기 도구도 갖춰져 있습니다",
        fr: "Jouez au go dans le navigateur contre l’ordinateur, en ligne ou dans une salle privée entre amis, avec kifu et outils de révision"
      },
      url: "https://online-go.com/",
      icon: "https://cdn.online-go.com/icons/favicon.ico",
      iconFallback: "⚫"
    },
    {
      title: "KenKen",
      category: "puzzle",
      desc: {
        zh: "把数字填进方格，行、列和粗线框内的算式都要成立，越玩越顺手的算术数独",
        "zh-TW": "把數字填進方格，行、列和粗線框內的算式都要成立，越玩越順手的算術數獨",
        en: "Fill the grid so every row, column and outlined cage satisfies its arithmetic clue — an arithmetic sudoku that gets smoother with practice",
        ja: "マスに数字を入れて、行・列・太線の囲みの計算をすべて成立させる、慣れるほど気持ちいい算数スドク",
        ko: "칸에 숫자를 채워 모든 행, 열, 굵은 테두리 안의 계산이 맞도록 만드는 산수 스도쿠. 하면 할수록 손에 익어요",
        fr: "Remplissez la grille pour que chaque ligne, colonne et cage respecte son opération : un sudoku arithmétique qui devient vite addictif"
      },
      url: "https://www.kenkenpuzzle.com/",
      icon: "https://www.kenkenpuzzle.com/favicon.ico",
      iconFallback: "🔢"
    },
    {
      title: "Nonograms",
      category: "puzzle",
      desc: {
        zh: "根据行列数字涂格子，慢慢显出一幅像素画，卡住时可以用提示，适合安静地磨一局",
        "zh-TW": "根據行列數字塗格子，慢慢顯出一幅像素畫，卡住時可以用提示，適合安靜地磨一局",
        en: "Fill squares from the row and column clues to reveal a pixel picture; hints are there when you get stuck, perfect for a quiet session",
        ja: "行と列の数字を手がかりにマスを塗り、隠れたピクセル画を完成させる。詰まったらヒントも使える、静かに遊べるパズル",
        ko: "행과 열의 숫자 단서에 맞춰 칸을 채우면 픽셀 그림이 나타나요. 막히면 힌트도 쓸 수 있어 조용히 즐기기 좋습니다",
        fr: "Noircissez les cases d’après les indices des lignes et colonnes pour révéler une image en pixels ; des aides sont là en cas de blocage"
      },
      url: "https://www.puzzle-nonograms.com/",
      icon: "https://d3lj2s469wtjp0.cloudfront.net/art/ico/puzzle-nonograms.ico",
      iconFallback: "🧩"
    },
    {
      title: "Word Search",
      category: "puzzle",
      desc: {
        zh: "从字母堆里找出藏起来的单词，主题很多，可以按难度挑，也可以自己出题打印",
        "zh-TW": "從字母堆裡找出藏起來的單詞，主題很多，可以按難度挑，也可以自己出題列印",
        en: "Find hidden words in a grid of letters, with plenty of themes and difficulty levels, or make your own puzzle to print",
        ja: "文字のグリッドから隠れた単語を探すパズル。テーマと難易度が豊富で、自分で作って印刷もできます",
        ko: "글자 그리드에서 숨은 단어를 찾는 퍼즐. 다양한 주제와 난이도가 있고 직접 만들어 인쇄할 수도 있어요",
        fr: "Retrouvez des mots cachés dans une grille de lettres, avec de nombreux thèmes et niveaux, ou créez votre propre grille à imprimer"
      },
      url: "https://thewordsearch.com/",
      icon: "https://thewordsearch.com/ico192.png",
      iconFallback: "🔤"
    },
    {
      title: "Flexbox Froggy",
      category: "puzzle",
      desc: {
        zh: "写几行 CSS 把青蛙送回荷叶，关卡从 justify-content 一路教到 flex-wrap，边玩边记住布局",
        "zh-TW": "寫幾行 CSS 把青蛙送回荷葉，關卡從 justify-content 一路教到 flex-wrap，邊玩邊記住布局",
        en: "Write a few lines of CSS to guide each frog to its lily pad; the levels teach justify-content through flex-wrap while you play",
        ja: "CSSを数行書いてカエルを睡蓮の葉へ。justify-content から flex-wrap まで、遊びながらレイアウトが身につく",
        ko: "CSS 몇 줄로 개구리를 연잎까지 보내세요. justify-content부터 flex-wrap까지 놀면서 배우는 레이아웃 게임",
        fr: "Écrivez quelques lignes de CSS pour guider chaque grenouille vers son nénuphar ; les niveaux enseignent justify-content et flex-wrap"
      },
      url: "https://flexboxfroggy.com/",
      icon: "https://flexboxfroggy.com/favicon.ico",
      iconFallback: "🐸"
    },
    {
      title: "CSS Battle",
      category: "puzzle",
      desc: {
        zh: "给一张目标图，用尽量短的 CSS 复刻它，每天有新题，也能看别人的解法找灵感",
        "zh-TW": "給一張目標圖，用盡量短的 CSS 復刻它，每天有新題，也能看別人的解法找靈感",
        en: "Recreate a target image with the shortest CSS you can, with a fresh daily challenge and other players’ solutions for inspiration",
        ja: "お題の画像をできるだけ短いCSSで再現する腕試し。毎日新しい課題が出て、他の人の解答も参考にできる",
        ko: "목표 이미지를 최대한 짧은 CSS로 재현하는 게임. 매일 새 문제가 나오고 다른 사람의 풀이도 참고할 수 있어요",
        fr: "Reproduisez une image cible avec le CSS le plus court possible ; un défi quotidien et les solutions des autres pour s’inspirer"
      },
      url: "https://cssbattle.dev/",
      icon: "https://cssbattle.dev/images/logo-square.png",
      iconFallback: "🎯"
    },
    {
      title: "Set with Friends",
      category: "board",
      desc: {
        zh: "翻牌找三张「全一样或全不一样」的 Set，可以自己练，也可以开房间和朋友比谁先喊",
        "zh-TW": "翻牌找三張「全一樣或全不一樣」的 Set，可以自己練，也可以開房間和朋友比誰先喊",
        en: "Flip cards to find three that are all alike or all different in every attribute; practice alone or open a room and race your friends",
        ja: "3枚のカードの属性が「すべて同じ」か「すべて違う」組み合わせを探す Set。一人で練習も、部屋を作って友達と勝負もできる",
        ko: "카드 세 장의 속성이 모두 같거나 모두 다른 조합을 찾는 Set 게임. 혼자 연습하거나 방을 만들어 친구와 겨룰 수 있어요",
        fr: "Retournez des cartes pour trouver trois symboles tous identiques ou tous différents ; entraînez-vous seul ou défiez vos amis"
      },
      url: "https://setwithfriends.com/",
      icon: "https://setwithfriends.com/favicon.ico",
      iconFallback: "🃏"
    },
    {
      title: "Minesweeper",
      category: "puzzle",
      desc: {
        zh: "经典扫雷，三种难度和计时记录都在，点开格子前先算一算雷在哪",
        "zh-TW": "經典掃雷，三種難度與計時記錄都在，點開格子前先算一算雷在哪",
        en: "The classic minesweeper with three difficulty levels and timed records; read the board before you click",
        ja: "定番のマインスイーパー。3つの難易度とタイム記録があり、開ける前に地雷の位置を考えよう",
        ko: "클래식 지뢰찾기. 세 가지 난이도와 기록이 있고, 칸을 열기 전에 지뢰 위치를 먼저 생각해 보세요",
        fr: "Le démineur classique avec trois niveaux et des chronos ; réfléchissez avant de cliquer"
      },
      url: "https://minesweeper.org/",
      icon: "https://minesweeper.org/static/favicon.png?v=2",
      iconFallback: "💣"
    },
    {
      title: "247 Checkers",
      category: "board",
      desc: {
        zh: "打开就能下国际跳棋，可以跟电脑或真人匹配，规则、走法提示和悔棋都备好了",
        "zh-TW": "打開就能下國際跳棋，可以跟電腦或真人匹配，規則、走法提示和悔棋都備好了",
        en: "Play checkers right away against the computer or a matched opponent, with rules, move hints and take-backs built in",
        ja: "開いてすぐチェッカー。CPU戦やオンライン対戦ができ、ルール、手のヒント、待ったも用意",
        ko: "바로 체커를 즐겨 보세요. 컴퓨터 또는 온라인 상대와 대국할 수 있고 규칙, 이동 힌트, 무르기도 지원해요",
        fr: "Jouez aux dames contre l’ordinateur ou un adversaire en ligne, avec règles, aides au déplacement et annulation"
      },
      url: "https://www.247checkers.com/",
      icon: "https://www.247checkers.com/images/247/favicon.ico",
      iconFallback: "⚪"
    },
    {
      title: "Chess Tempo",
      category: "board",
      desc: {
        zh: "练国际象棋战术的题库，按主题和难度刷题，做错的局面会反复出现，适合每天练几道",
        "zh-TW": "練國際象棋戰術的題庫，按主題和難度刷題，做錯的局面會反覆出現，適合每天練幾道",
        en: "A chess tactics trainer with themed, rated puzzles; positions you miss come back around, perfect for a few daily exercises",
        ja: "チェスの戦術トレーナー。テーマと難易度別の問題を解け、間違えた局面は復習に出てくるので毎日の練習に",
        ko: "체스 전술 문제 은행. 주제와 난이도별로 풀 수 있고 틀린 국면은 다시 나와서 매일 연습하기 좋아요",
        fr: "Un entraîneur de tactique aux échecs avec des puzzles thématiques et notés ; les positions ratées reviennent pour révision"
      },
      url: "https://chesstempo.com/",
      icon: "https://cf1b.chesstempo.com/images/favicon-32x32.png",
      iconFallback: "♞"
    },
    {
      title: "Yucata",
      category: "board",
      desc: {
        zh: "一个老牌在线桌游站，回合制慢慢下，卡坦、卡卡颂这类桌游都能找到，适合约朋友开一局",
        "zh-TW": "一個老牌線上桌遊站，回合制慢慢下，卡坦、卡卡頌這類桌遊都能找到，適合約朋友開一局",
        en: "A long-running turn-based board-game site with Catan, Carcassonne and many others — good for a relaxed game with friends",
        ja: "ターン制の老舗オンラインボードゲームサイト。カタンやカルカソンヌなどがあり、友人とゆっくり一局に",
        ko: "턴제 방식의 오래된 온라인 보드게임 사이트. 카탄, 카르카손 같은 게임을 찾을 수 있어 친구와 느긋하게 즐기기 좋아요",
        fr: "Un site de jeux de société au tour par tour, avec Catan, Carcassonne et bien d’autres, pour une partie tranquille entre amis"
      },
      url: "https://www.yucata.de/en",
      icon: "https://www.yucata.de/favicon.ico",
      iconFallback: "🎲"
    },
    {
      title: "Nitrome",
      category: "collection",
      desc: {
        zh: "像素风小游戏的老牌工作室，直接在浏览器里玩，关卡短、手感扎实，午休来一局刚好",
        "zh-TW": "像素風小遊戲的老牌工作室，直接在瀏覽器裡玩，關卡短、手感紮實，午休來一局剛好",
        en: "Veteran pixel-art browser games with short levels and tight controls — just right for a lunch break",
        ja: "ピクセルアートの老舗ブラウザゲームスタジオ。短いステージと気持ちいい操作で、休憩時間に一局",
        ko: "픽셀 아트 브라우저 게임의 베테랑 스튜디오. 짧은 스테이지와 탄탄한 조작감으로 점심시간에 즐기기 좋아요",
        fr: "Des jeux browser en pixel art signés par un studio vétéran : niveaux courts et contrôles précis pour une pause"
      },
      url: "https://www.nitrome.com/",
      icon: "https://cdn.nitrome.com/favicon.ico",
      iconFallback: "🕹️"
    },
    {
      title: "Orisinal",
      category: "collection",
      desc: {
        zh: "一组安静的手绘小游戏，画面和音乐都很轻，规则简单，适合不想打打杀杀的时候",
        "zh-TW": "一組安靜的手繪小遊戲，畫面和音樂都很輕，規則簡單，適合不想打打殺殺的時候",
        en: "A collection of quiet hand-drawn mini-games with gentle music and simple rules, for when you do not want anything loud",
        ja: "静かな手描きのミニゲーム集。やさしい音楽とシンプルなルールで、派手なゲームをしたくない時に",
        ko: "조용한 손그림 미니 게임 모음. 부드러운 음악과 간단한 규칙으로 요란한 게임이 싫을 때 좋아요",
        fr: "Une collection de mini-jeux dessinés à la main, tout en douceur, avec une musique légère et des règles simples"
      },
      url: "https://www.ferryhalim.com/orisinal/",
      icon: "https://www.ferryhalim.com/orisinal/favicon.ico",
      iconFallback: "🌸"
    },
    {
      title: "Nicky Case",
      category: "collection",
      desc: {
        zh: "把博弈论、信任和系统思维做成可以动手玩的小实验，点着点着就明白了一个概念",
        "zh-TW": "把博弈論、信任和系統思維做成可以動手玩的小實驗，點著點著就明白了一個概念",
        en: "Playable little explanations of game theory, trust and systems thinking — click around and a concept clicks",
        ja: "ゲーム理論や信頼、システム思考を触って学べる小さな実験。クリックしながら概念がつかめる",
        ko: "게임 이론, 신뢰, 시스템 사고를 직접 만져 보며 배우는 작은 실험. 클릭하다 보면 개념이 잡혀요",
        fr: "Des explications jouables sur la théorie des jeux, la confiance et la pensée systémique : on clique, et le concept prend"
      },
      url: "https://ncase.me/",
      icon: "https://ncase.me/favicon.png",
      iconFallback: "🧠"
    },
    {
      title: "Flight Simulator 2",
      category: "sandbox",
      desc: {
        zh: "纯前端 HTML5 飞行模拟器，随机机场和 C172 / A320 / B738 三款机型，键盘操控，网页直接玩，也能下载单文件离线飞",
        "zh-TW": "純前端 HTML5 飛行模擬器，隨機機場和 C172 / A320 / B738 三款機型，鍵盤操控，網頁直接玩，也能下載單檔離線飛",
        en: "A pure front-end HTML5 flight simulator with random airports and the C172, A320 and B738; play in the browser or download one file for offline flying",
        ja: "純フロントエンドのHTML5フライトシミュレーター。ランダムな空港とC172・A320・B738の3機種をキーボードで操縦し、ブラウザで遊べるほか、単体ファイルでオフラインでも飛べます",
        ko: "순수 프런트엔드 HTML5 비행 시뮬레이터. 무작위 공항과 C172, A320, B738 세 기종을 키보드로 조종하며, 브라우저에서 바로 플레이하거나 단일 파일로 내려받아 오프라인에서도 즐길 수 있어요",
        fr: "Un simulateur de vol HTML5 entièrement côté client : aéroports aléatoires, C172, A320 et B738, au clavier dans le navigateur ou en fichier autonome hors ligne"
      },
      url: "https://curious-guoguo.github.io/flightsim2/",
      icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='6' fill='%2316324e'/%3E%3Cpath d='M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z' fill='%23eaf6ff'/%3E%3C/svg%3E",
      iconFallback: "✈️"
    }
  ],
  tools: [
    {
      title: "Photopea",
      category: "image",
      desc: {
        zh: "网页版 PS，PSD、图层、蒙版都能开，打开就能修图，不用装软件。",
        "zh-TW": "網頁版 PS，PSD、圖層、遮罩都能開，打開就能修圖，不用裝軟體。",
        en: "Photoshop in the browser: opens PSDs, layers and masks, edits right away and needs no install.",
        ja: "ブラウザ版 Photoshop。PSD・レイヤー・マスクも開けて、インストールなしですぐ編集できます。",
        ko: "브라우저판 포토샵. PSD, 레이어, 마스크를 열 수 있고 설치 없이 바로 편집합니다.",
        fr: "Photoshop dans le navigateur : ouvre les PSD, les calques et les masques, édite tout de suite, sans installation."
      },
      url: "https://www.photopea.com/",
      icon: "https://www.photopea.com/promo/icon512.png",
      iconFallback: "🖌"
    },
    {
      title: "IT-Tools",
      category: "dev",
      desc: {
        zh: "几百个网页小工具，编码、转换、时间戳、正则测试，开发者百宝箱。",
        "zh-TW": "幾百個網頁小工具，編碼、轉換、時間戳、正則測試，開發者百寶箱。",
        en: "Hundreds of small web tools — encoding, conversion, timestamps, regex testing: a developer’s toolbox.",
        ja: "数百の小さなWebツール。エンコード、変換、タイムスタンプ、正規表現テストまで、開発者の道具箱。",
        ko: "수백 가지 웹 도구. 인코딩, 변환, 타임스탬프, 정규식 테스트까지 개발자 도구함입니다.",
        fr: "Des centaines de petits outils web — encodage, conversion, horodatages, test de regex : la boîte à outils du développeur."
      },
      url: "https://it-tools.tech/",
      icon: "https://it-tools.tech/favicon.ico",
      iconFallback: "🧰"
    },
    {
      title: "Squoosh",
      category: "image",
      desc: {
        zh: "Google 出的图片压缩，本地跑不吃上传，肉眼几乎看不出损失。",
        "zh-TW": "Google 出的圖片壓縮，本地跑不吃上傳，肉眼幾乎看不出損失。",
        en: "Image compression from Google: it runs locally, uploads nothing, and the loss is invisible to the eye.",
        ja: "Google 製の画像圧縮。ローカルで処理してアップロード不要、見た目の劣化はほぼ分かりません。",
        ko: "Google이 만든 이미지 압축. 로컬에서 처리해 업로드가 없고 육안으로는 손실을 못 느낍니다.",
        fr: "La compression d’images de Google : tout se fait en local, rien n’est envoyé, et la perte est invisible à l’œil."
      },
      url: "https://squoosh.app/",
      icon: "https://squoosh.app/c/favicon-c9cf50ef.ico",
      iconFallback: "🗜"
    },
    {
      title: "Desmos",
      category: "utility",
      type: "split",
      desc: {
        zh: "输入公式立刻出图，函数、参数、曲线随手调，数学课和作业都好用。",
        "zh-TW": "輸入公式立刻出圖，函數、參數、曲線隨手調，數學課和作業都好用。",
        en: "Type a formula and the graph appears: tune functions, parameters and curves by hand — handy for maths class and homework.",
        ja: "式を入れればすぐグラフ化。関数・パラメータ・曲線をその場で調整でき、数学の授業や宿題に便利。",
        ko: "식을 입력하면 바로 그래프가 나옵니다. 함수와 매개변수, 곡선을 즉석에서 조절해 수업과 숙제에 유용합니다.",
        fr: "Tapez une formule, le graphe apparaît : réglez fonctions, paramètres et courbes à la main, pratique en cours de maths et pour les devoirs."
      },
      icon: "https://www.desmos.com/assets/img/apps/graphing/favicon.ico",
      iconFallback: "📈",
      items: [
        {
          label: {
            zh: "图形计算器",
            "zh-TW": "圖形計算器",
            en: "Graphing",
            ja: "グラフ",
            ko: "그래프",
            fr: "Graphique"
          },
          url: "https://www.desmos.com/calculator"
        },
        {
          label: {
            zh: "科学计算器",
            "zh-TW": "科學計算器",
            en: "Scientific",
            ja: "関数電卓",
            ko: "공학용 계산기",
            fr: "Scientifique"
          },
          url: "https://www.desmos.com/scientific"
        },
        {
          label: {
            zh: "几何",
            "zh-TW": "幾何",
            en: "Geometry",
            ja: "幾何",
            ko: "기하",
            fr: "Géométrie"
          },
          url: "https://www.desmos.com/geometry"
        },
        {
          label: {
            zh: "三维",
            "zh-TW": "三維",
            en: "3D",
            ja: "3D",
            ko: "3D",
            fr: "3D"
          },
          url: "https://www.desmos.com/3d"
        }
      ]
    },
    {
      title: "Excalidraw",
      category: "image",
      desc: {
        zh: "手绘风白板，画流程图、思路图超快，导出还带着那种随手画的味道。",
        "zh-TW": "手繪風白板，畫流程圖、思路圖超快，匯出還帶著那種隨手畫的味道。",
        en: "A hand-drawn style whiteboard: sketch flowcharts and idea maps fast, and exports keep that offhand look.",
        ja: "手描き風ホワイトボード。フローチャートや思考マップを素早く描け、書き出しにも手描きの味が残ります。",
        ko: "손그림풍 화이트보드. 순서도와 생각 지도를 빠르게 그리고, 내보내도 그 손맛이 남습니다.",
        fr: "Un tableau blanc au trait : croquis de logigrammes et de cartes d’idées très vite, et l’export garde ce rendu à main levée."
      },
      url: "https://excalidraw.com/",
      icon: "https://excalidraw.com/favicon.ico",
      iconFallback: "✏"
    },
    {
      title: "Monkeytype",
      category: "text",
      desc: {
        zh: "极简打字练习，界面干净到只剩光标，敲击手感容易上瘾，还能测手速。",
        "zh-TW": "極簡打字練習，介面乾淨到只剩游標，敲擊手感容易上癮，還能測手速。",
        en: "Minimal typing practice: the interface is just a cursor, the keystroke feel is addictive, and it measures your speed.",
        ja: "ミニマルなタイピング練習。画面にはカーソルだけ、打鍵感が癖になり、速度も測れます。",
        ko: "미니멀 타자 연습. 화면엔 커서만 남고 타건감이 중독적이며 속도도 측정합니다.",
        fr: "Pratique de frappe minimaliste : l’interface se résume à un curseur, le toucher est addictif et la vitesse est mesurée."
      },
      url: "https://monkeytype.com/",
      icon: "https://monkeytype.com/images/favicon/favicon.ico",
      iconFallback: "⌨"
    },
    {
      title: "Carbon",
      category: "image",
      desc: {
        zh: "把代码贴成漂亮的图，配色和窗口样式随便挑，交作业和发帖都好看。",
        "zh-TW": "把程式碼貼成漂亮的圖，配色和視窗樣式隨便挑，交作業和發文都好看。",
        en: "Turn code into a pretty picture: pick colours and window styles, good for homework shots and forum posts.",
        ja: "コードをきれいな画像に。配色やウィンドウの見た目を選べて、課題提出や投稿に映えます。",
        ko: "코드를 예쁜 이미지로. 색상과 창 스타일을 골라 과제 제출과 게시글에 쓰기 좋습니다.",
        fr: "Transformez du code en jolie image : choisissez couleurs et style de fenêtre, idéal pour les rendus et les posts."
      },
      url: "https://carbon.now.sh/",
      icon: "https://carbon.now.sh/favicon.ico",
      iconFallback: "🖼"
    },
    {
      title: {
        zh: "综合工具箱",
        "zh-TW": "綜合工具箱",
        en: "Toolbox",
        ja: "ツールボックス",
        ko: "도구함",
        fr: "Boîte à outils"
      },
      category: "utility",
      desc: {
        zh: "tool.lu 在线工具集，编码转换、图片处理、文字处理一站凑齐。",
        "zh-TW": "tool.lu 線上工具集，編碼轉換、圖片處理、文字處理一站湊齊。",
        en: "The tool.lu collection: encoding conversion, image handling and text utilities in one place.",
        ja: "tool.lu のオンラインツール集。文字コード変換、画像処理、テキスト処理が一か所に揃います。",
        ko: "tool.lu 온라인 도구 모음. 인코딩 변환, 이미지 처리, 텍스트 처리가 한곳에 있습니다.",
        fr: "La collection tool.lu : conversion d’encodage, traitement d’images et de texte au même endroit."
      },
      url: "https://tool.lu/",
      icon: "https://tool.lu/favicon.ico"
    },
    {
      title: {
        zh: "轻松传",
        "zh-TW": "輕鬆傳",
        en: "Easy Chuan",
        ja: "Easy Chuan",
        ko: "Easy Chuan",
        fr: "Easy Chuan"
      },
      category: "file",
      desc: {
        zh: "跨设备文件极速传输，手机电脑互传不用数据线，也不用登录。",
        "zh-TW": "跨裝置檔案極速傳輸，手機電腦互傳不用傳輸線，也不用登入。",
        en: "Fast file transfer across devices: phone to laptop with no cable and no login.",
        ja: "デバイス間の高速ファイル転送。スマホとPCを行き来するのにケーブルもログインも不要。",
        ko: "기기 간 초고속 파일 전송. 폰과 PC를 오가도 케이블도 로그인도 필요 없습니다.",
        fr: "Transfert de fichiers rapide entre appareils : du téléphone à l’ordi sans câble ni connexion."
      },
      url: "https://easychuan.cn/",
      icon: "https://static.easychuan.cn/favicon.png"
    },
    {
      title: {
        zh: "信奥工具",
        "zh-TW": "信奧工具",
        en: "OI Tools",
        ja: "OI ツール",
        ko: "OI 도구",
        fr: "Outils OI"
      },
      category: "dev",
      desc: {
        zh: "ssoier 学习与工具站，信奥题目、模板和在线评测都能在这找到。",
        "zh-TW": "ssoier 學習與工具站，信奧題目、模板和線上評測都能在這找到。",
        en: "The ssoier study and tools site: olympiad problems, templates and an online judge all in one place.",
        ja: "ssoier の学習・ツールサイト。情報オリンピックの問題、テンプレート、オンラインジャッジが揃います。",
        ko: "ssoier 학습·도구 사이트. 정보 올림피아드 문제, 템플릿, 온라인 저지를 한곳에서 찾을 수 있습니다.",
        fr: "Le site d’étude et d’outils ssoier : problèmes d’olympiades, modèles et juge en ligne au même endroit."
      },
      url: "https://ssoier.cn/",
      icon: "https://ssoier.cn/favicon.ico"
    },
    {
      title: {
        zh: "建站工具",
        "zh-TW": "建站工具",
        en: "Website Builder",
        ja: "サイトビルダー",
        ko: "사이트 빌더",
        fr: "Créateur de site"
      },
      category: "dev",
      desc: {
        zh: "saobby 建站服务平台，静态站、域名和托管一条龙，省得自己折腾。",
        "zh-TW": "saobby 建站服務平台，靜態站、網域和託管一條龍，省得自己折騰。",
        en: "saobby’s site-building service: static sites, domains and hosting in one flow, so you skip the fiddling.",
        ja: "saobby のサイト構築サービス。静的サイト、ドメイン、ホスティングが一通り揃い、自分で悩まずに済みます。",
        ko: "saobby 사이트 구축 서비스. 정적 사이트, 도메인, 호스팅을 한 번에 처리해 직접 고민할 일이 줄어듭니다.",
        fr: "Le service de création de sites saobby : sites statiques, domaines et hébergement d’un seul tenant, sans bricolage."
      },
      url: "https://www.saobby.com/",
      icon: "https://www.saobby.com/favicon.ico"
    },
    {
      title: "DeepSeek AI",
      category: "utility",
      desc: {
        zh: "深度求索对话大模型，写代码、读文档、推公式都能聊，中文很顺。",
        "zh-TW": "深度求索對話大模型，寫程式、讀文件、推公式都能聊，中文很順。",
        en: "DeepSeek’s chat model: writes code, reads documents, works through formulas — and its Chinese is smooth.",
        ja: "DeepSeek の対話モデル。コードを書き、文書を読み、式を解く。中国語の扱いが自然です。",
        ko: "DeepSeek 대화 모델. 코드를 쓰고 문서를 읽고 수식을 풀며, 중국어가 매끄럽습니다.",
        fr: "Le modèle de dialogue DeepSeek : écrit du code, lit des documents, déroule des formules — et son chinois est fluide."
      },
      url: "https://chat.deepseek.com/sign_in",
      icon: "https://fe-static.deepseek.com/chat/favicon.svg"
    },
    {
      title: {
        zh: "cl1p",
        "zh-TW": "cl1p",
        en: "cl1p",
        ja: "cl1p",
        ko: "cl1p",
        fr: "cl1p"
      },
      category: "text",
      desc: {
        zh: "在线剪贴板，起个短链名就能在设备之间贴文本",
        "zh-TW": "線上剪貼板，取個短網址名就能在裝置之間貼文字",
        en: "An online clipboard: name a short link and paste text between devices",
        ja: "オンラインクリップボード。短い名前を付けて端末間でテキストを共有",
        ko: "온라인 클립보드. 짧은 이름만 정하면 기기 간에 텍스트를 공유",
        fr: "Presse-papiers en ligne : nommez un lien court et partagez du texte entre appareils"
      },
      url: "https://cl1p.net/",
      icon: "https://cl1p.net/favicon.ico",
      iconFallback: "📋"
    },
    {
      title: "tldraw",
      category: "image",
      desc: {
        zh: "无限大的画板，打开就能画草图，不用注册也不用安装",
        "zh-TW": "無限大的畫板，打開就能畫草圖，不用註冊也不用安裝",
        en: "An endless whiteboard: open it and sketch, no sign-up, no install",
        ja: "無限のキャンバス。登録もインストールもなしで、すぐ描ける",
        ko: "무한 캔버스. 가입도 설치도 없이 바로 그리기",
        fr: "Un tableau sans fin : ouvrez et dessinez, sans compte ni installation"
      },
      url: "https://www.tldraw.com/",
      icon: "https://www.tldraw.com/favicon.ico",
      iconFallback: "✏️"
    },
    {
      title: "iLovePDF",
      category: "file",
      desc: {
        zh: "合并、拆分、压缩、转 Word，PDF 的杂活都在浏览器里办完",
        "zh-TW": "合併、拆分、壓縮、轉 Word，PDF 的雜活都在瀏覽器裡辦完",
        en: "Merge, split, compress or convert PDFs — all the chores in the browser",
        ja: "PDF の結合・分割・圧縮・Word 変換をブラウザだけで",
        ko: "PDF 합치기, 나누기, 압축, Word 변환을 브라우저에서",
        fr: "Fusionner, découper, compresser, convertir : tout le travail PDF dans le navigateur"
      },
      url: "https://www.ilovepdf.com/",
      icon: "https://www.ilovepdf.com/favicon.ico",
      iconFallback: "📄"
    },
    {
      title: "DeepL",
      category: "text",
      desc: {
        zh: "长句也翻得像人写的，中英日韩法都能对着翻",
        "zh-TW": "長句也翻得像人寫的，中英日韓法都能對著翻",
        en: "Long sentences come out sounding human, across five languages",
        ja: "長い文も人が書いたように訳せる。五つの言語に対応",
        ko: "긴 문장도 사람이 쓴 것처럼 번역. 다섯 개 언어 지원",
        fr: "Même les longues phrases sonnent humaines, en cinq langues"
      },
      url: "https://www.deepl.com/translator",
      icon: "https://www.deepl.com/favicon.ico",
      iconFallback: "🌐"
    },
    {
      title: "RegEx101",
      category: "dev",
      desc: {
        zh: "正则一边写一边高亮匹配，右边逐段解释每个符号在做什么",
        "zh-TW": "正則一邊寫一邊高亮匹配，右邊逐段解釋每個符號在做什麼",
        en: "Regex with live match highlighting and a step-by-step explanation of every token",
        ja: "正規表現を書くとその場でハイライト。右側で各記号の意味も解説",
        ko: "정규식을 쓰면 바로 매칭 하이라이트, 오른쪽에 각 기호 설명까지",
        fr: "Une regex avec surlignage en direct et l’explication de chaque jeton"
      },
      url: "https://regex101.com/",
      icon: "https://regex101.com/favicon.ico",
      iconFallback: "🧪"
    },
    {
      title: "Can I use",
      category: "dev",
      desc: {
        zh: "查一个新特性能不能用，各浏览器从哪个版本开始支持一目了然",
        "zh-TW": "查一個新特性能不能用，各瀏覽器從哪個版本開始支援一目了然",
        en: "Check whether a web feature is safe to use, browser by browser, version by version",
        ja: "その機能が使えるか、ブラウザごとの対応バージョンを一目で確認",
        ko: "이 기능을 써도 되는지, 브라우저별 지원 버전을 한눈에",
        fr: "Vérifiez si une fonctionnalité web passe, navigateur par navigateur"
      },
      url: "https://caniuse.com/",
      icon: "https://caniuse.com/img/favicon-128.png",
      iconFallback: "🧭"
    },
    {
      title: "Speedtest",
      category: "net",
      desc: {
        zh: "测一下网速，下行、上行、延迟一次跑完，卡顿时先来一发",
        "zh-TW": "測一下網速，下行、上行、延遲一次跑完，卡頓時先來一發",
        en: "Check your connection — download, upload and ping in one run, the first stop when things lag",
        ja: "回線速度を一発測定。下り・上り・ping が一度に出る、重いときの最初の一歩",
        ko: "인터넷 속도 측정. 다운로드·업로드·핑을 한 번에, 느려질 때 먼저 확인",
        fr: "Mesurez votre connexion : débit descendant, montant et ping en un seul test"
      },
      url: "https://www.speedtest.net/",
      icon: "https://www.speedtest.net/favicon.ico",
      iconFallback: "⚡"
    },
    {
      title: "Windy",
      category: "utility",
      desc: {
        zh: "风、雨、云、浪叠在一张地图上，出门前看一眼比预报直观",
        "zh-TW": "風、雨、雲、浪疊在一張地圖上，出門前看一眼比預報直觀",
        en: "Wind, rain, clouds and waves layered on one map — clearer than a forecast before heading out",
        ja: "風・雨・雲・波を一枚の地図に。出かける前に予報より直感的",
        ko: "바람·비·구름·파도를 한 장의 지도에. 나가기 전 예보보다 직관적",
        fr: "Vent, pluie, nuages et vagues sur une seule carte, plus clair qu’un bulletin"
      },
      url: "https://www.windy.com/",
      icon: "https://www.windy.com/favicon.ico",
      iconFallback: "🌬️"
    },
    {
      title: "Earth",
      category: "utility",
      desc: {
        zh: "全球风场可视化，拖动地球看气流怎么绕，转两圈能看半天",
        "zh-TW": "全球風場視覺化，拖動地球看氣流怎麼繞，轉兩圈能看半天",
        en: "A global wind map you can spin — watch how the air currents wrap around the planet",
        ja: "地球の風を可視化。ドラッグして大気の流れを眺める",
        ko: "지구 바람 지도. 돌려 보며 대기의 흐름을 구경",
        fr: "La carte mondiale des vents, à faire tourner pour voir circuler l’air"
      },
      url: "https://earth.nullschool.net/",
      icon: "https://earth.nullschool.net/favicon.ico",
      iconFallback: "🌍"
    },
    {
      title: "JSON Formatter",
      category: "dev",
      desc: {
        zh: "JSON 粘贴进来就能格式化、压缩、校验，报错会指到具体行列",
        "zh-TW": "JSON 貼進來就能格式化、壓縮、校驗，報錯會指到具體行列",
        en: "Paste JSON to format, minify and validate — errors point to the exact line",
        ja: "JSON を貼るだけで整形・圧縮・検証。エラーは行単位で指摘",
        ko: "JSON을 붙여 넣으면 정리·압축·검증. 오류는 해당 줄을 짚어 줌",
        fr: "Collez du JSON pour le formater, le minifier et le valider, avec la ligne d’erreur"
      },
      url: "https://jsonformatter.org/",
      icon: "https://jsonformatter.org/favicon.ico",
      iconFallback: "🧾"
    },
    {
      title: "diagrams.net",
      category: "image",
      desc: {
        zh: "流程图、架构图、UML 都能画，文件存在本地或网盘，不用登录",
        "zh-TW": "流程圖、架構圖、UML 都能畫，檔案存在本地或網盤，不用登入",
        en: "Flowcharts, architecture and UML diagrams — save locally or to your drive, no login",
        ja: "フローチャートも構成図も UML も。ローカル保存でログイン不要",
        ko: "순서도, 아키텍처, UML 모두. 로컬 저장 가능, 로그인 불필요",
        fr: "Organigrammes, architectures et UML, à sauvegarder en local ou sur votre drive, sans compte"
      },
      url: "https://app.diagrams.net/",
      icon: "https://app.diagrams.net/favicon.ico",
      iconFallback: "📐"
    },
    {
      title: "VirusTotal",
      category: "net",
      desc: {
        zh: "把文件或链接丢进去，几十家杀毒引擎一起看有没有问题",
        "zh-TW": "把檔案或連結丟進去，幾十家防毒引擎一起看有沒有問題",
        en: "Drop in a file or link and let dozens of antivirus engines check it at once",
        ja: "ファイルやリンクを入れると、数十のウイルス対策エンジンが一斉検査",
        ko: "파일이나 링크를 넣으면 수십 개 백신 엔진이 한 번에 검사",
        fr: "Déposez un fichier ou un lien et laissez des dizaines d’antivirus l’analyser"
      },
      url: "https://www.virustotal.com/",
      icon: "https://www.virustotal.com/favicon.ico",
      iconFallback: "🔬"
    },
    {
      title: "Have I Been Pwned",
      category: "net",
      desc: {
        zh: "输入邮箱查有没有出现在已知泄露里，顺便看看哪些站该改密码",
        "zh-TW": "輸入信箱查有沒有出現在已知外洩裡，順便看看哪些站該改密碼",
        en: "Check whether your email shows up in known breaches — and which passwords to change",
        ja: "メールアドレスが既知の流出に含まれていないか確認。変えるべきパスワードも分かる",
        ko: "이메일이 알려진 유출에 포함됐는지 확인. 바꿔야 할 비밀번호도",
        fr: "Vérifiez si votre e-mail figure dans des fuites connues, et quels mots de passe changer"
      },
      url: "https://haveibeenpwned.com/",
      icon: "https://haveibeenpwned.com/favicon.ico",
      iconFallback: "🔐"
    },
    {
      title: "CloudConvert",
      category: "file",
      desc: {
        zh: "两百多种格式互转，视频、音频、文档、图片都能排队处理",
        "zh-TW": "兩百多種格式互轉，影片、音訊、文件、圖片都能排隊處理",
        en: "Convert between 200+ formats — video, audio, documents and images in one queue",
        ja: "200 以上の形式を相互変換。動画・音声・文書・画像をまとめて処理",
        ko: "200가지 넘는 형식 변환. 영상·오디오·문서·이미지를 한 번에",
        fr: "Convertissez plus de 200 formats : vidéo, audio, documents et images dans une file"
      },
      url: "https://cloudconvert.com/",
      icon: "https://static.cloudconvert.com/build/assets/favicon-144-Cew_0rgK.png",
      iconFallback: "🔄"
    },
    {
      title: "PDF24",
      category: "file",
      desc: {
        zh: "合并、压缩、加密、OCR，PDF 常用工具一页排开，免费不限次数",
        "zh-TW": "合併、壓縮、加密、OCR，PDF 常用工具一頁排開，免費不限次數",
        en: "Merge, compress, encrypt or OCR — the usual PDF tools on one page, free and unlimited",
        ja: "結合・圧縮・暗号化・OCR。PDF の定番ツールが一画面に、無料で使い放題",
        ko: "합치기, 압축, 암호화, OCR. PDF 필수 도구를 한 페이지에, 무료 무제한",
        fr: "Fusionner, compresser, chiffrer ou OCR : les outils PDF usuels sur une page, gratuits"
      },
      url: "https://tools.pdf24.org/en/",
      icon: "https://tools.pdf24.org/favicon.ico",
      iconFallback: "🗂️"
    },
    {
      title: "TinyPNG",
      category: "image",
      desc: {
        zh: "PNG / JPEG / WebP 拖进去就压，画质基本不变，体积能小一半",
        "zh-TW": "PNG / JPEG / WebP 拖進去就壓，畫質基本不變，體積能小一半",
        en: "Drop in PNG, JPEG or WebP to shrink them by half with little visible loss",
        ja: "PNG / JPEG / WebP を入れるだけで圧縮。見た目はほぼそのまま、容量は半分ほどに",
        ko: "PNG / JPEG / WebP를 넣으면 압축. 화질은 거의 그대로, 용량은 절반 정도로",
        fr: "Déposez PNG, JPEG ou WebP pour réduire de moitié sans perte visible"
      },
      url: "https://tinypng.com/",
      icon: "https://tinypng.com/images/favicon.ico",
      iconFallback: "🪶"
    },
    {
      title: "Time.is",
      category: "utility",
      desc: {
        zh: "查任意城市的精确时间，顺便看它和你差几个小时、是不是夏令时",
        "zh-TW": "查任意城市的精確時間，順便看它和你差幾個小時、是不是夏令時",
        en: "The exact time in any city, plus the offset from you and whether it is DST",
        ja: "任意の都市の正確な時刻。時差と夏時間かどうかも分かる",
        ko: "원하는 도시의 정확한 시간과 시차, 서머타임 여부까지",
        fr: "L’heure exacte de n’importe quelle ville, avec le décalage et l’heure d’été"
      },
      url: "https://time.is/",
      icon: "https://time.is/favicon.ico",
      iconFallback: "🕰️"
    },
    {
      title: "Fast.com",
      category: "net",
      desc: {
        zh: "Netflix 做的测速页，打开就测下行，只有一个大数字，够直接",
        "zh-TW": "Netflix 做的測速頁，打開就測下行，只有一個大數字，夠直接",
        en: "Netflix’s speed test: open it and get one big download number, nothing else",
        ja: "Netflix の速度テスト。開けば下り速度が大きな数字ひとつで出る",
        ko: "Netflix 속도 테스트. 열면 다운로드 속도가 큰 숫자 하나로 바로",
        fr: "Le test de débit Netflix : un seul grand chiffre en téléchargement, sans détour"
      },
      url: "https://fast.com/",
      icon: "https://fast.com/assets/favicons/favicon-96x96.png",
      iconFallback: "🚀"
    },
    {
      title: "Mermaid Live",
      category: "dev",
      desc: {
        zh: "用几行文字写流程图、时序图，右边实时出图，能导出 SVG / PNG",
        "zh-TW": "用幾行文字寫流程圖、時序圖，右邊即時出圖，能匯出 SVG / PNG",
        en: "Write flowcharts and sequence diagrams as text, preview live, export SVG or PNG",
        ja: "数行のテキストでフローチャートやシーケンス図を書き、右側で即時プレビュー。SVG / PNG 書き出し",
        ko: "몇 줄 텍스트로 순서도와 시퀀스 다이어그램을 쓰고 바로 미리보기, SVG / PNG 내보내기",
        fr: "Écrivez organigrammes et diagrammes de séquence en texte, aperçu live, export SVG ou PNG"
      },
      url: "https://mermaid.live/",
      icon: "https://mermaid.live/favicon.ico",
      iconFallback: "🧜"
    },
    {
      title: "Base64Decode",
      category: "dev",
      desc: {
        zh: "Base64 编码解码，文本和文件都行，粘贴进去就出结果",
        "zh-TW": "Base64 編碼解碼，文字和檔案都行，貼進去就出結果",
        en: "Encode or decode Base64 for text and files, paste and get the result",
        ja: "テキストもファイルも Base64 エンコード / デコード。貼れば結果が出る",
        ko: "텍스트와 파일 모두 Base64 인코딩/디코딩. 붙여 넣으면 결과",
        fr: "Encodez ou décodez du Base64, texte ou fichier, collez et c’est fait"
      },
      url: "https://www.base64decode.org/",
      icon: "https://www.base64decode.org/favicon.ico",
      iconFallback: "🔡"
    },
    {
      title: "CyberChef",
      category: "dev",
      desc: {
        zh: "浏览器里的数据工具箱，编码、加密、解压、取色都能串成流水线",
        "zh-TW": "瀏覽器裡的資料工具箱，編碼、加密、解壓、取色都能串成流水線",
        en: "A browser data workbench: chain encoding, crypto, unpacking and colour picking",
        ja: "ブラウザ内のデータ工具箱。エンコード、暗号、展開、色抽出をパイプラインに",
        ko: "브라우저 데이터 도구함. 인코딩, 암호, 압축 해제, 색 추출을 파이프라인으로",
        fr: "Un atelier de données dans le navigateur : enchaînez encodage, crypto, décompression, couleurs"
      },
      url: "https://gchq.github.io/CyberChef/",
      icon: "https://gchq.github.io/CyberChef/assets/aecc661b69309290f600.ico",
      iconFallback: "🧪"
    },
    {
      title: "JSON Crack",
      category: "dev",
      desc: {
        zh: "把 JSON 直接摊成树图，层级再深也能一眼看清结构",
        "zh-TW": "把 JSON 直接攤成樹圖，層級再深也能一眼看清結構",
        en: "Turn JSON into a tree map so deep nesting is readable at a glance",
        ja: "JSON をツリー図に展開。深い階層でも構造が一目で分かる",
        ko: "JSON을 트리 그림으로 펼쳐 깊은 구조도 한눈에",
        fr: "Transformez du JSON en arbre pour lire d’un coup les structures profondes"
      },
      url: "https://jsoncrack.com/",
      icon: "https://jsoncrack.com/favicon.ico",
      iconFallback: "🌳"
    },
    {
      title: "Color Hunt",
      category: "image",
      desc: {
        zh: "四色一组的现成配色，做页面或海报时直接抄一组",
        "zh-TW": "四色一組的現成配色，做頁面或海報時直接抄一組",
        en: "Ready-made four-colour palettes to borrow for a page or a poster",
        ja: "4色セットの配色見本。ページやポスター作りにそのまま使える",
        ko: "네 가지 색 조합 팔레트. 페이지나 포스터에 바로 참고",
        fr: "Des palettes de quatre couleurs prêtes à reprendre pour une page ou une affiche"
      },
      url: "https://colorhunt.co/",
      icon: "https://colorhunt.co/img/colorhunt-favicon.svg?2",
      iconFallback: "🎨"
    },
    {
      title: "Random.org",
      category: "utility",
      desc: {
        zh: "真随机数、抽签、掷骰子，需要公平抽一个的时候用它",
        "zh-TW": "真隨機數、抽籤、擲骰子，需要公平抽一個的時候用它",
        en: "True random numbers, draws and dice for when you need a fair pick",
        ja: "真の乱数、抽選、サイコロ。公平に一つ選びたいときに",
        ko: "진짜 난수, 추첨, 주사위. 공정하게 하나 뽑을 때",
        fr: "Nombres vraiment aléatoires, tirages et dés pour choisir équitablement"
      },
      url: "https://www.random.org/",
      icon: "https://www.random.org/favicon.ico",
      iconFallback: "🎲"
    },
    {
      title: "Bitwarden Generator",
      category: "utility",
      desc: {
        zh: "现场生成高强度密码，长度和符号都能调，不联网保存",
        "zh-TW": "現場生成高強度密碼，長度和符號都能調，不連網保存",
        en: "Generate strong passwords on the spot, tune length and symbols, nothing stored online",
        ja: "強力なパスワードをその場で生成。長さと記号を調整でき、保存はしない",
        ko: "강력한 비밀번호를 즉석 생성. 길이와 기호 조절, 온라인 저장 없음",
        fr: "Générez un mot de passe fort sur place, longueur et symboles réglables, rien n’est stocké"
      },
      url: "https://bitwarden.com/password-generator/",
      icon: "https://bitwarden.com/favicon.ico",
      iconFallback: "🔐"
    },
    {
      title: "Epoch Converter",
      category: "utility",
      desc: {
        zh: "时间戳和日期互转，秒 / 毫秒、时区一次看清，调接口时顺手",
        "zh-TW": "時間戳和日期互轉，秒 / 毫秒、時區一次看清，調接口時順手",
        en: "Convert Unix timestamps to dates and back, with seconds, milliseconds and time zones",
        ja: "Unix タイムスタンプと日付を相互変換。秒・ミリ秒・タイムゾーンも一目で",
        ko: "Unix 타임스탬프와 날짜를 상호 변환. 초/밀리초와 시간대까지 한눈에",
        fr: "Convertissez timestamps Unix et dates, secondes, millisecondes et fuseaux compris"
      },
      url: "https://www.epochconverter.com/",
      icon: "https://www.epochconverter.com/favicon.ico",
      iconFallback: "⏱️"
    },
    {
      title: "Temp Mail",
      category: "net",
      desc: {
        zh: "临时邮箱，注册小站时收个验证码就走，不用交常用邮箱",
        "zh-TW": "臨時信箱，註冊小站時收個驗證碼就走，不用交常用信箱",
        en: "Disposable inbox for one-off signups: grab the code and walk away without your real email",
        ja: "使い捨てメール。小さいサイトの登録で確認コードだけ受け取り、普段のアドレスは渡さない",
        ko: "일회용 메일함. 잠깐 가입할 때 인증 코드만 받고 실제 이메일은 주지 않음",
        fr: "Boîte jetable pour une inscription : récupérez le code sans donner votre vraie adresse"
      },
      url: "https://temp-mail.org/",
      icon: "https://temp-mail.org/favicon.ico",
      iconFallback: "📨"
    },
    {
      title: "JSONLint",
      category: "dev",
      desc: {
        zh: "粘贴 JSON 就校验，少个逗号、多个括号都会指到出错的那一行",
        "zh-TW": "貼上 JSON 就校驗，少個逗號、多個括號都會指到出錯的那一行",
        en: "Paste JSON to validate it; a missing comma or extra bracket is pointed out by line",
        ja: "JSONを貼るだけで検証。カンマ抜けや余分な括弧を行単位で指摘",
        ko: "JSON을 붙여 넣으면 검사. 빠진 쉼표나 남는 괄호를 줄 단위로 알려 줌",
        fr: "Collez du JSON pour le valider : virgule manquante ou parenthèse en trop, la ligne est indiquée"
      },
      url: "https://jsonlint.com/",
      icon: "https://jsonlint.com/images/favicon-32x32.png",
      iconFallback: "🧹"
    },
    {
      title: "CSVJSON",
      category: "dev",
      desc: {
        zh: "CSV 和 JSON 互转，表头、分隔符、缩进都能调，整理数据时省一道手工",
        "zh-TW": "CSV 和 JSON 互轉，表頭、分隔符、縮排都能調，整理資料時省一道手工",
        en: "Convert CSV to JSON and back, with controls for headers, delimiters and indentation",
        ja: "CSVとJSONを相互変換。見出し、区切り文字、インデントを調整できる",
        ko: "CSV와 JSON 상호 변환. 헤더, 구분자, 들여쓰기 조절 가능",
        fr: "Convertissez CSV et JSON dans les deux sens, avec en-têtes, séparateurs et indentation réglables"
      },
      url: "https://csvjson.com/csv2json",
      icon: "https://csvjson.com/favicon.ico",
      iconFallback: "📊"
    },
    {
      title: "Lorem Ipsum",
      category: "text",
      desc: {
        zh: "排版用的占位文字，段落、字数、是否以句子开头都能选，预览版式很方便",
        "zh-TW": "排版用的占位文字，段落、字數、是否以句子開頭都能選，預覽版式很方便",
        en: "Placeholder text for layouts, with controls for paragraphs, length and sentence starts",
        ja: "レイアウト用のダミーテキスト。段落数、文字数、文の始まり方を選べる",
        ko: "레이아웃용 자리표시자 텍스트. 문단, 길이, 문장 시작 여부를 선택",
        fr: "Du texte de remplissage pour vos maquettes, avec paragraphes, longueur et débuts de phrase réglables"
      },
      url: "https://www.lipsum.com/",
      icon: "https://www.lipsum.com/favicon.ico",
      iconFallback: "📝"
    },
    {
      title: "QR Code Monkey",
      category: "image",
      desc: {
        zh: "免费生成二维码，网址、文字、名片都行，颜色和中间的小图标也能换",
        "zh-TW": "免費生成 QR Code，網址、文字、名片都行，顏色和中間的小圖示也能換",
        en: "Free QR codes for links, text or contact cards, with custom colours and a centre logo",
        ja: "URL、テキスト、連絡先のQRコードを無料生成。色と中央のロゴも変えられる",
        ko: "링크, 텍스트, 연락처용 QR 코드를 무료 생성. 색과 가운데 로고도 변경",
        fr: "Générez gratuitement des QR codes pour liens, textes ou contacts, avec couleurs et logo central"
      },
      url: "https://www.qrcode-monkey.com/",
      icon: "https://www.qrcode-monkey.com/favicon.ico",
      iconFallback: "🔳"
    },
    {
      title: "Crontab.guru",
      category: "dev",
      desc: {
        zh: "写 cron 表达式时用它对照，什么时候跑、下一次触发是什么时候，一眼就能看懂",
        "zh-TW": "寫 cron 表達式時用它對照，什麼時候跑、下一次觸發是什麼時候，一眼就能看懂",
        en: "A readable cron helper: check when a schedule runs and when its next trigger is",
        ja: "cron式の意味を確認。いつ動くか、次はいつ動くかを読みやすく表示",
        ko: "cron 표현식을 읽기 쉽게 확인. 언제 실행되고 다음 트리거가 언제인지 표시",
        fr: "Un aide-mémoire cron lisible : quand la tâche tourne et quand aura lieu le prochain déclenchement"
      },
      url: "https://crontab.guru/",
      icon: "https://crontab.guru/favicon.ico",
      iconFallback: "⏰"
    },
    {
      title: "Symbl",
      category: "dev",
      desc: {
        zh: "按分类查 Unicode 符号和特殊字符，复制前还能看到名称与编码",
        "zh-TW": "按分類查 Unicode 符號和特殊字元，複製前還能看到名稱與編碼",
        en: "Browse Unicode symbols by category, with names and code points before you copy",
        ja: "カテゴリ別にUnicode記号を検索。コピー前に名前とコードポイントも確認",
        ko: "카테고리별 유니코드 기호 찾기. 복사 전에 이름과 코드 포인트 확인",
        fr: "Parcourez les symboles Unicode par catégorie, avec noms et points de code avant de copier"
      },
      url: "https://symbl.cc/",
      icon: "https://symbl.cc/favicon.ico",
      iconFallback: "🔣"
    },
    {
      title: "Wormhole",
      category: "file",
      desc: {
        zh: "传大文件不用登录，上传后给一个短链接和密码，到期自动销毁",
        "zh-TW": "傳大檔案不用登入，上傳後給一個短連結和密碼，到期自動銷毀",
        en: "Send big files without an account: share a short link and password, then it expires",
        ja: "大きなファイルをアカウントなしで送信。短いリンクとパスワードを共有し、期限付きで消える",
        ko: "계정 없이 큰 파일 전송. 짧은 링크와 비밀번호를 공유하고 만료되면 사라짐",
        fr: "Envoyez de gros fichiers sans compte : un lien court et un mot de passe, puis expiration"
      },
      url: "https://wormhole.app/",
      icon: "https://wormhole.app/favicon-32x32.png",
      iconFallback: "📦"
    },
    {
      title: "Favicon.io",
      category: "dev",
      desc: {
        zh: "用文字、emoji 或一张图生成整套 favicon，下载后直接放进站点根目录",
        "zh-TW": "用文字、emoji 或一張圖生成整套 favicon，下載後直接放進站點根目錄",
        en: "Generate a full favicon set from text, an emoji or an image, then drop the files into your site root",
        ja: "文字、絵文字、画像からfavicon一式を生成。ダウンロードしてサイト直下に置くだけ",
        ko: "텍스트, 이모지, 이미지로 favicon 세트를 만들고 내려받아 사이트 루트에 넣으세요",
        fr: "Générez un jeu complet de favicons depuis un texte, un emoji ou une image, puis déposez-les à la racine du site"
      },
      url: "https://favicon.io/",
      icon: "https://favicon.io/favicon.ico",
      iconFallback: "🔖"
    },
    {
      title: "Transform.tools",
      category: "dev",
      desc: {
        zh: "JSON、YAML、XML、CSV、TypeScript 等格式互转，左边贴进去右边直接出结果",
        "zh-TW": "JSON、YAML、XML、CSV、TypeScript 等格式互轉，左邊貼進去右邊直接出結果",
        en: "Convert JSON, YAML, XML, CSV, TypeScript and more — paste on the left and copy the result on the right",
        ja: "JSON、YAML、XML、CSV、TypeScriptなどを相互変換。左に貼れば右に結果が出る",
        ko: "JSON, YAML, XML, CSV, TypeScript 등 형식을 상호 변환. 왼쪽에 붙이면 오른쪽에 결과가 나옵니다",
        fr: "Convertissez JSON, YAML, XML, CSV, TypeScript et plus : collez à gauche, copiez le résultat à droite"
      },
      url: "https://transform.tools/",
      icon: "https://transform.tools/static/favicon.png",
      iconFallback: "🔁"
    },
    {
      title: "SVGOMG",
      category: "image",
      desc: {
        zh: "拖进 SVG 就能压缩，右边实时看效果，还能删掉编辑器留下的多余节点",
        "zh-TW": "拖進 SVG 就能壓縮，右邊即時看效果，還能刪掉編輯器留下的多餘節點",
        en: "Drop in an SVG to shrink it, compare the result live on the right, and strip leftover editor nodes",
        ja: "SVGをドロップするだけで圧縮。右側で結果をリアルタイム確認し、エディタの余分なノードも削除",
        ko: "SVG를 끌어다 놓으면 압축되고 오른쪽에서 실시간 결과를 확인할 수 있습니다. 편집기에서 남은 불필요한 노드도 제거",
        fr: "Déposez un SVG pour le compresser, comparez le résultat en direct à droite et supprimez les nœuds inutiles laissés par l’éditeur"
      },
      url: "https://jakearchibald.github.io/svgomg/",
      icon: "https://jakearchibald.github.io/svgomg/imgs/icon.png",
      iconFallback: "🧼"
    },
    {
      title: "WordCounter",
      category: "text",
      desc: {
        zh: "贴文章就数字数、词数、句数和阅读时间，写作业或简介时用来卡长度",
        "zh-TW": "貼文章就數字數、詞數、句數和閱讀時間，寫作業或簡介時用來卡長度",
        en: "Paste an article to count characters, words and sentences, and estimate reading time — handy for length limits",
        ja: "文章を貼ると文字数、単語数、文数、読了時間を計算。課題や紹介文の長さ調整に",
        ko: "글을 붙여 넣으면 글자 수, 단어 수, 문장 수, 읽는 시간을 계산. 과제나 소개 글 길이 맞추기에 유용",
        fr: "Collez un texte pour compter caractères, mots et phrases et estimer le temps de lecture — pratique pour les limites"
      },
      url: "https://wordcounter.net/",
      icon: "https://wordcounter.net/favicon.ico",
      iconFallback: "🔢"
    },
    {
      title: "CSS Gradient",
      category: "image",
      desc: {
        zh: "拖两个色标调渐变，角度和透明度都能改，满意后直接复制 CSS",
        "zh-TW": "拖兩個色標調漸變，角度和透明度都能改，滿意後直接複製 CSS",
        en: "Drag two colour stops to build a gradient, tweak angle and opacity, then copy the CSS",
        ja: "2つの色停止点を動かしてグラデーションを作成。角度と透明度を調整し、CSSをコピー",
        ko: "두 색상 지점을 움직여 그라데이션을 만들고 각도와 투명도를 조절한 뒤 CSS를 복사하세요",
        fr: "Déplacez deux arrêts de couleur pour créer un dégradé, réglez angle et opacité, puis copiez le CSS"
      },
      url: "https://cssgradient.io/",
      icon: "https://cssgradient.io/favicon.ico",
      iconFallback: "🌈"
    },
    {
      title: "DevDocs",
      category: "dev",
      desc: {
        zh: "把几十种开发文档收在一个搜索框里，离线也能查，写代码时不用来回开官网",
        "zh-TW": "把幾十種開發文件收在一個搜尋框裡，離線也能查，寫程式時不用來回開官網",
        en: "Dozens of API docs in one searchable place, available offline — no tab-hopping to official sites",
        ja: "数十種類の開発ドキュメントを1つの検索窓に。オフラインでも読めて、公式サイトを開き直さずに済む",
        ko: "수십 가지 개발 문서를 한 검색창에 모았습니다. 오프라인에서도 볼 수 있어 공식 사이트를 오갈 필요가 없습니다",
        fr: "Des dizaines de docs API dans une seule recherche, disponibles hors ligne — plus besoin d’ouvrir les sites officiels"
      },
      url: "https://devdocs.io/",
      icon: "https://devdocs.io/favicon.ico",
      iconFallback: "📚"
    },
    {
      title: "JSFiddle",
      category: "dev",
      desc: {
        zh: "左边写 HTML/CSS/JS，右边立刻看结果，调一小段效果不用在本机建项目",
        "zh-TW": "左邊寫 HTML/CSS/JS，右邊立刻看結果，調一小段效果不用在本機建專案",
        en: "Write HTML, CSS and JS on one side and see the result instantly — no local project needed for a quick test",
        ja: "HTML/CSS/JSを書いてその場で結果を確認。ちょっとした動作テストに、ローカル環境は不要",
        ko: "HTML, CSS, JS를 쓰고 바로 결과를 확인하세요. 짧은 테스트를 위해 로컬 프로젝트를 만들 필요가 없습니다",
        fr: "Écrivez HTML, CSS et JS et voyez le résultat immédiatement, sans créer de projet local pour un test rapide"
      },
      url: "https://jsfiddle.net/",
      icon: "https://jsfiddle.net/img/favicon.png",
      iconFallback: "🧪"
    },
    {
      title: "Diffchecker",
      category: "text",
      desc: {
        zh: "两段文字或两个文件贴进去，逐行标出增删改，改稿前后差在哪一眼就看到",
        "zh-TW": "兩段文字或兩個檔案貼進去，逐行標出增刪改，改稿前後差在哪一眼就看到",
        en: "Paste two texts or files and see added, removed and changed lines highlighted side by side",
        ja: "2つのテキストやファイルを貼るだけで、追加・削除・変更を一行ずつ色分けして表示",
        ko: "두 텍스트나 파일을 붙여 넣으면 추가, 삭제, 변경된 줄을 나란히 표시해 줍니다",
        fr: "Collez deux textes ou fichiers et voyez les lignes ajoutées, supprimées et modifiées côte à côte"
      },
      url: "https://www.diffchecker.com/",
      icon: "https://www.diffchecker.com/favicon.ico",
      iconFallback: "🔍"
    },
    {
      title: "TableConvert",
      category: "file",
      desc: {
        zh: "把 Excel、CSV、Markdown、HTML、JSON 表格互相转换，粘进去就能复制另一种格式",
        "zh-TW": "把 Excel、CSV、Markdown、HTML、JSON 表格互相轉換，貼進去就能複製另一種格式",
        en: "Convert tables between Excel, CSV, Markdown, HTML and JSON — paste one format and copy another",
        ja: "Excel、CSV、Markdown、HTML、JSONの表を相互変換。貼り付けて別形式をコピーするだけ",
        ko: "Excel, CSV, Markdown, HTML, JSON 표를 서로 변환. 붙여 넣고 다른 형식을 복사하세요",
        fr: "Convertissez des tableaux entre Excel, CSV, Markdown, HTML et JSON : collez un format, copiez l’autre"
      },
      url: "https://tableconvert.com/",
      icon: "https://tableconvert.com/icons/icon-96x96.png",
      iconFallback: "📊"
    },
    {
      title: "Easings.net",
      category: "dev",
      desc: {
        zh: "把 CSS 的缓动曲线画成图和代码，点一下就能比较 ease、spring 这些手感",
        "zh-TW": "把 CSS 的緩動曲線畫成圖和程式碼，點一下就能比較 ease、spring 這些手感",
        en: "See CSS easing curves as graphs and code, and compare how ease, spring and friends actually feel",
        ja: "CSSイージング曲線をグラフとコードで確認。easeやspringの動きを比べられる",
        ko: "CSS 이징 곡선을 그래프와 코드로 보고 ease, spring 등의 움직임을 비교하세요",
        fr: "Visualisez les courbes d’easing CSS en graphiques et en code, et comparez le ressenti de ease, spring, etc."
      },
      url: "https://easings.net/",
      icon: "https://easings.net/96.8aa68ac4.png",
      iconFallback: "🎞️"
    },
    {
      title: "Fontpair",
      category: "image",
      desc: {
        zh: "直接看标题字体和正文字体的搭配样张，找组合比一页页翻字体库快",
        "zh-TW": "直接看標題字體和正文字體的搭配樣張，找組合比一頁頁翻字體庫快",
        en: "Browse ready-made heading-and-body font pairings — faster than flipping through a whole font library",
        ja: "見出しと本文のフォント組み合わせをサンプルで比較。フォント集を1つずつ見るより早い",
        ko: "제목과 본문 폰트 조합 샘플을 바로 비교하세요. 폰트 라이브러리를 하나씩 뒤지는 것보다 빠릅니다",
        fr: "Parcourez des associations de polices titre-texte déjà prêtes, plus rapide que feuilleter toute une bibliothèque"
      },
      url: "https://www.fontpair.co/",
      icon: "https://www.fontpair.co/favicon.png",
      iconFallback: "🔠"
    },
    {
      title: "WebAIM Contrast",
      category: "dev",
      desc: {
        zh: "输入前景色和背景色，立刻算对比度，并标出正文、按钮文字是否达到 WCAG 标准",
        "zh-TW": "輸入前景色和背景色，立刻算對比度，並標出正文、按鈕文字是否達到 WCAG 標準",
        en: "Enter foreground and background colours to get the contrast ratio and see whether text and buttons pass WCAG",
        ja: "文字色と背景色を入れるとコントラスト比を計算し、本文やボタンがWCAG基準を満たすか表示",
        ko: "전경색과 배경색을 입력하면 대비율을 계산하고 본문과 버튼이 WCAG 기준을 통과하는지 보여 줍니다",
        fr: "Entrez les couleurs de texte et de fond pour obtenir le contraste et voir si textes et boutons passent WCAG"
      },
      url: "https://webaim.org/resources/contrastchecker/",
      icon: "https://webaim.org/media/favicon.ico",
      iconFallback: "♿"
    },
    {
      title: "Haikei",
      category: "image",
      desc: {
        zh: "调几种形状、颜色和模糊，生成可下载的 SVG 背景，做页面头图很省事",
        "zh-TW": "調幾種形狀、顏色和模糊，生成可下載的 SVG 背景，做頁面頭圖很省事",
        en: "Tweak shapes, colours and blur to generate downloadable SVG backgrounds — handy for page headers",
        ja: "形、色、ぼかしを調整してSVG背景を生成。ページのヘッダー画像作りに便利",
        ko: "도형, 색상, 흐림을 조절해 내려받을 수 있는 SVG 배경을 만드세요. 페이지 헤더에 쓰기 좋습니다",
        fr: "Réglez formes, couleurs et flou pour générer des fonds SVG à télécharger, pratique pour les en-têtes de page"
      },
      url: "https://haikei.app/",
      icon: "https://haikei.app/favicon.ico",
      iconFallback: "🌄"
    },
    {
      title: "Cleanup.pictures",
      category: "image",
      desc: {
        zh: "涂掉照片里多余的人、文字或杂物，AI 自动补背景，适合快速修图",
        "zh-TW": "塗掉照片裡多餘的人、文字或雜物，AI 自動補背景，適合快速修圖",
        en: "Brush over people, text or clutter in a photo and let AI fill in the background — quick touch-ups without an editor",
        ja: "写真の余計な人、文字、物を塗るだけでAIが背景を補完。手早いレタッチに",
        ko: "사진에서 불필요한 사람, 글자, 물건을 칠하면 AI가 배경을 채워 줍니다. 빠른 보정에 좋아요",
        fr: "Masquez personnes, textes ou objets encombrants et laissez l’IA reconstruire le fond, pour une retouche rapide"
      },
      url: "https://cleanup.pictures/",
      icon: "https://cleanup.pictures/favicon.ico",
      iconFallback: "🩹"
    },
    {
      title: "Animista",
      category: "dev",
      desc: {
        zh: "挑一个入场、悬停或退出动画，现场调时长和缓动，复制 CSS 就能用",
        "zh-TW": "挑一個入場、懸停或退出動畫，現場調時長和緩動，複製 CSS 就能用",
        en: "Pick an entrance, hover or exit animation, tune duration and easing live, then copy the CSS",
        ja: "登場・ホバー・退場のアニメーションを選び、時間とイージングを調整してCSSをコピー",
        ko: "등장, 호버, 퇴장 애니메이션을 고르고 시간과 이징을 조절한 뒤 CSS를 복사하세요",
        fr: "Choisissez une animation d’entrée, de survol ou de sortie, réglez durée et easing, puis copiez le CSS"
      },
      url: "https://animista.net/",
      icon: "https://animista.net/favicon.ico",
      iconFallback: "🎞️"
    },
    {
      title: "Mockaroo",
      category: "dev",
      desc: {
        zh: "按字段生成姓名、地址、日期、邮箱等测试数据，一次导出 CSV、JSON 或 SQL",
        "zh-TW": "按欄位生成姓名、地址、日期、信箱等測試資料，一次匯出 CSV、JSON 或 SQL",
        en: "Generate realistic test data by field — names, addresses, dates, emails — and export CSV, JSON or SQL in one go",
        ja: "名前、住所、日付、メールなどのテストデータを項目ごとに生成し、CSV・JSON・SQLで一括出力",
        ko: "이름, 주소, 날짜, 이메일 같은 테스트 데이터를 항목별로 만들고 CSV, JSON, SQL로 한 번에 내보내세요",
        fr: "Générez des données de test réalistes par champ — noms, adresses, dates, e-mails — et exportez en CSV, JSON ou SQL"
      },
      url: "https://www.mockaroo.com/",
      icon: "https://www.mockaroo.com/favicon.ico",
      iconFallback: "🧪"
    },
    {
      title: "Hoppscotch",
      category: "dev",
      desc: {
        zh: "在浏览器里发 REST、GraphQL 和 WebSocket 请求，调接口不用先装 Postman",
        "zh-TW": "在瀏覽器裡發 REST、GraphQL 和 WebSocket 請求，調接口不用先裝 Postman",
        en: "Send REST, GraphQL and WebSocket requests from the browser — no desktop API client needed",
        ja: "REST、GraphQL、WebSocketのリクエストをブラウザから送信。デスクトップのAPIクライアント不要",
        ko: "브라우저에서 REST, GraphQL, WebSocket 요청을 보내세요. 데스크톱 API 클라이언트가 필요 없습니다",
        fr: "Envoyez des requêtes REST, GraphQL et WebSocket depuis le navigateur, sans client API à installer"
      },
      url: "https://hoppscotch.io/",
      icon: "https://hoppscotch.io/favicon.ico",
      iconFallback: "🚀"
    },
    {
      title: "JSON Editor Online",
      category: "dev",
      desc: {
        zh: "左边树形、右边文本，格式化、查找和对比 JSON 都在一起，大文件也不会看花眼",
        "zh-TW": "左邊樹形、右邊文字，格式化、尋找和比對 JSON 都在一起，大檔案也不會看花眼",
        en: "Tree view on one side, text on the other: format, search and compare JSON without losing your place in big files",
        ja: "左にツリー、右にテキスト。整形、検索、比較をひとつにまとめ、大きなJSONでも迷わない",
        ko: "왼쪽 트리, 오른쪽 텍스트로 JSON을 정리하고 검색, 비교까지 한 번에. 큰 파일도 보기 편해요",
        fr: "Arborescence d’un côté, texte de l’autre : formatez, cherchez et comparez du JSON sans perdre le fil"
      },
      url: "https://jsoneditoronline.org/",
      icon: "https://jsoneditoronline.org/favicon.png",
      iconFallback: "🧾"
    },
    {
      title: "Convertio",
      category: "file",
      desc: {
        zh: "文档、图片、音频、视频和电子书都能转格式，上传后选目标格式即可",
        "zh-TW": "文件、圖片、音訊、影片和電子書都能轉格式，上傳後選目標格式即可",
        en: "Convert documents, images, audio, video and e-books by uploading a file and picking the target format",
        ja: "文書、画像、音声、動画、電子書をアップロードして変換先を選ぶだけ",
        ko: "문서, 이미지, 오디오, 비디오, 전자책을 업로드하고 원하는 형식을 고르면 변환됩니다",
        fr: "Convertissez documents, images, audio, vidéo et e-books : importez un fichier et choisissez le format cible"
      },
      url: "https://convertio.co/",
      icon: "https://static.convertio.co/favicon.ico",
      iconFallback: "🔄"
    },
    {
      title: "WAVE",
      category: "dev",
      desc: {
        zh: "给网页做无障碍体检，直接标出缺 alt、对比度不足和结构问题，改页面前先扫一遍",
        "zh-TW": "給網頁做無障礙體檢，直接標出缺 alt、對比度不足和結構問題，改頁面前先掃一遍",
        en: "Run an accessibility check on a page and see missing alt text, low contrast and structure issues marked in place",
        ja: "Webページのアクセシビリティ診断。alt不足、コントラスト不足、構造の問題をその場で表示",
        ko: "웹페이지 접근성 검사. alt 누락, 낮은 대비, 구조 문제를 페이지 위에 바로 표시합니다",
        fr: "Lancez un audit d’accessibilité d’une page et repérez alt manquants, contrastes faibles et problèmes de structure"
      },
      url: "https://wave.webaim.org/",
      icon: "https://wave.webaim.org/favicon.ico",
      iconFallback: "♿"
    },
    {
      title: "CSS Grid Generator",
      category: "dev",
      desc: {
        zh: "拖一拖就生成 CSS Grid 代码，行列、间距和命名区域都能调，拿来起布局很快",
        "zh-TW": "拖一拖就生成 CSS Grid 程式碼，行列、間距和命名區域都能調，拿來起布局很快",
        en: "Drag out rows, columns, gaps and named areas to generate CSS Grid code — a quick start for a new layout",
        ja: "行・列・すき間・名前付きエリアをドラッグするだけで CSS Grid のコードを生成。レイアウトの下書きに便利",
        ko: "행, 열, 간격, 이름 붙인 영역을 끌어서 조정하면 CSS Grid 코드가 바로 생성돼요. 새 레이아웃을 빠르게 시작하기 좋아요",
        fr: "Dessinez lignes, colonnes, espacements et zones nommées pour générer du CSS Grid : un bon départ pour une nouvelle mise en page"
      },
      url: "https://cssgrid-generator.netlify.app/",
      icon: "https://cssgrid-generator.netlify.app/favicon.ico",
      iconFallback: "▦"
    },
    {
      title: "VisuAlgo",
      category: "dev",
      desc: {
        zh: "把排序、链表、图算法一步步放慢给你看，旁边就是复杂度说明，学数据结构时很直观",
        "zh-TW": "把排序、鏈表、圖算法一步步放慢給你看，旁邊就是複雜度說明，學資料結構時很直觀",
        en: "Watch sorting, linked lists and graph algorithms run step by step, with complexity notes beside each visualization — great for data-structures study",
        ja: "ソート、連結リスト、グラフ探索などを一歩ずつアニメーションで確認。計算量の説明も並び、データ構造の勉強に役立つ",
        ko: "정렬, 연결 리스트, 그래프 알고리즘을 단계별로 보여 주고 복잡도 설명도 함께 제공해 자료구조 공부에 좋아요",
        fr: "Visualisez tris, listes chaînées et algorithmes de graphes pas à pas, avec les complexités à côté : idéal pour apprendre les structures de données"
      },
      url: "https://visualgo.net/en",
      icon: "https://visualgo.net/img/favicon.png",
      iconFallback: "📊"
    },
    {
      title: "ExplainShell",
      category: "dev",
      desc: {
        zh: "把一长串 Linux 命令粘进去，它会按参数拆开并贴上对应的帮助说明，不用再翻 man",
        "zh-TW": "把一長串 Linux 指令貼進去，它會按參數拆開並貼上對應的說明，不用再翻 man",
        en: "Paste a long Linux command and it splits every argument, matching each one to its help text so you do not have to dig through man pages",
        ja: "長いLinuxコマンドを貼ると、引数ごとに分解して該当するヘルプを表示。manを開かずに意味を確認できる",
        ko: "긴 Linux 명령을 붙여 넣으면 각 인수를 나눠 해당 도움말을 붙여 줘요. man 페이지를 뒤지지 않아도 됩니다",
        fr: "Collez une longue commande Linux : chaque argument est séparé et associé à son aide, sans avoir à fouiller les pages man"
      },
      url: "https://explainshell.com/",
      icon: "https://explainshell.com/favicon.ico",
      iconFallback: "💻"
    },
    {
      title: "DB Fiddle",
      category: "dev",
      desc: {
        zh: "在浏览器里开一个小数据库，粘 SQL 就能跑，建表、查询和分享结果都不用装环境",
        "zh-TW": "在瀏覽器裡開一個小資料庫，貼 SQL 就能跑，建表、查詢和分享結果都不用裝環境",
        en: "Spin up a small SQL database in the browser, paste a query and run it; create tables, inspect results and share them without installing anything",
        ja: "ブラウザに小さなSQLデータベースを用意して、貼り付けたクエリを実行。テーブル作成も結果共有も環境構築なしで",
        ko: "브라우저에서 작은 SQL 데이터베이스를 열고 쿼리를 붙여 실행하세요. 테이블 생성, 결과 확인, 공유까지 설치 없이 가능해요",
        fr: "Lancez une petite base SQL dans le navigateur, collez une requête et exécutez-la ; créez des tables et partagez les résultats sans rien installer"
      },
      url: "https://www.db-fiddle.com/",
      icon: "https://www.db-fiddle.com/favicon-6635402a3303ac57684bc213470570fe.png",
      iconFallback: "🗄️"
    },
    {
      title: "Shields.io",
      category: "dev",
      desc: {
        zh: "给 README 生成各种小徽章，版本、构建状态、许可证都能拼，复制一段 Markdown 就能用",
        "zh-TW": "給 README 生成各種小徽章，版本、建置狀態、授權都能拼，複製一段 Markdown 就能用",
        en: "Generate small README badges for version, build status, license and more, then copy a snippet of Markdown and drop it in",
        ja: "README用の小さなバッジを生成。バージョン、ビルド状況、ライセンスなどを組み合わせ、Markdownをコピーするだけ",
        ko: "README에 넣을 작은 배지를 만들어요. 버전, 빌드 상태, 라이선스 등을 조합해 Markdown 한 줄로 복사할 수 있어요",
        fr: "Générez de petits badges pour un README — version, état du build, licence — puis copiez le Markdown correspondant"
      },
      url: "https://shields.io/",
      icon: "https://shields.io/img/favicon.ico",
      iconFallback: "🛡️"
    },
    {
      title: "Bundlephobia",
      category: "dev",
      desc: {
        zh: "装一个 npm 包之前先查它多大、压完多大、下载要多久，避免给项目塞进一头大象",
        "zh-TW": "裝一個 npm 套件之前先查它多大、壓完多大、下載要多久，避免給專案塞進一頭大象",
        en: "Check an npm package’s size, minified and gzipped weight and download time before adding it, so you do not ship an elephant",
        ja: "npmパッケージを入れる前に、サイズ・圧縮後・ダウンロード時間を確認。プロジェクトに象を招き入れないために",
        ko: "npm 패키지를 설치하기 전에 원본 크기, 압축 크기, 다운로드 시간을 확인해 프로젝트에 코끼리를 들이지 마세요",
        fr: "Vérifiez la taille, le poids minifié/gzip et le temps de téléchargement d’un paquet npm avant de l’ajouter, pour éviter l’éléphant"
      },
      url: "https://bundlephobia.com/",
      icon: "https://bundlephobia.com/favicon-32x32.png?l=4",
      iconFallback: "📦"
    },
    {
      title: "Security Headers",
      category: "net",
      desc: {
        zh: "输入网址就能看到响应头里的安全项，缺了哪条、该怎么补都列清楚，适合上线前自查",
        "zh-TW": "輸入網址就能看到回應標頭裡的安全項，缺了哪條、該怎麼補都列清楚，適合上線前自查",
        en: "Enter a URL to see which security headers are present, which are missing and how to fix them — a quick pre-launch check",
        ja: "URLを入れるだけで、セキュリティヘッダーの有無と不足分・設定方法を一覧表示。公開前のチェックに",
        ko: "URL을 입력하면 보안 헤더가 있는지, 빠진 것은 무엇이며 어떻게 보완할지 보여 줘요. 배포 전 점검에 좋아요",
        fr: "Saisissez une URL pour voir quels en-têtes de sécurité sont présents, lesquels manquent et comment les corriger avant mise en ligne"
      },
      url: "https://securityheaders.com/",
      icon: "https://securityheaders.com/images/favicon.ico",
      iconFallback: "🔒"
    },
    {
      title: "Compiler Explorer",
      category: "dev",
      desc: {
        zh: "把 C、C++、Rust 代码粘进去，右边立刻看到编译后的汇编，还能换编译器和优化级别",
        "zh-TW": "把 C、C++、Rust 程式碼貼進去，右邊立刻看到編譯後的組譯，還能換編譯器和最佳化等級",
        en: "Paste C, C++ or Rust and see the compiled assembly instantly; switch compilers and optimization levels side by side",
        ja: "C・C++・Rustのコードを貼ると、コンパイル後のアセンブリをすぐ表示。コンパイラや最適化レベルも切り替えられる",
        ko: "C, C++ 또는 Rust 코드를 붙여 넣으면 컴파일된 어셈블리를 바로 볼 수 있고, 컴파일러와 최적화 단계도 바꿀 수 있어요",
        fr: "Collez du C, C++ ou Rust et voyez aussitôt l’assembleur généré ; changez de compilateur et de niveau d’optimisation"
      },
      url: "https://godbolt.org/",
      icon: "https://static.ce-cdn.net/favicon.ico",
      iconFallback: "⚙️"
    },
    {
      title: "Python Tutor",
      category: "dev",
      desc: {
        zh: "一行行执行 Python、C 或 JavaScript，把变量和内存画出来，初学递归和指针时特别直观",
        "zh-TW": "一行行執行 Python、C 或 JavaScript，把變數和記憶體畫出來，初學遞迴和指標時特別直觀",
        en: "Step through Python, C or JavaScript line by line and watch variables and memory change — especially clear for recursion and pointers",
        ja: "Python・C・JavaScriptを1行ずつ実行し、変数とメモリの変化を可視化。再帰やポインタの入門に特にわかりやすい",
        ko: "Python, C, JavaScript를 한 줄씩 실행하며 변수와 메모리 변화를 시각화해요. 재귀와 포인터를 처음 배울 때 특히 직관적이에요",
        fr: "Exécutez Python, C ou JavaScript ligne par ligne et visualisez variables et mémoire : très clair pour la récursion et les pointeurs"
      },
      url: "https://pythontutor.com/",
      icon: "https://pythontutor.com/favicon.ico",
      iconFallback: "🐍"
    },
    {
      title: "JWT.io",
      category: "dev",
      desc: {
        zh: "粘贴一个 JWT，就能拆开看头部、载荷和签名，调试登录接口时不用自己解码",
        "zh-TW": "貼上一個 JWT，就能拆開看標頭、載荷和簽名，除錯登入介面時不用自己解碼",
        en: "Paste a JWT to inspect its header, payload and signature, and debug auth flows without decoding it by hand",
        ja: "JWTを貼り付けるだけでヘッダー、ペイロード、署名を分解。認証まわりのデバッグで手作業のデコードが不要",
        ko: "JWT를 붙여 넣으면 헤더, 페이로드, 서명을 나눠 볼 수 있어 로그인 API를 디버깅할 때 직접 디코딩할 필요가 없어요",
        fr: "Collez un JWT pour inspecter son en-tête, sa charge utile et sa signature, et déboguer l’authentification sans décoder à la main"
      },
      url: "https://jwt.io/",
      icon: "https://jwt.io/favicon.ico",
      iconFallback: "🔑"
    },
    {
      title: "DNS Checker",
      category: "net",
      desc: {
        zh: "查一个域名在全球各地的 DNS 解析结果，换域名或上线新站时，看看传播到哪一步了",
        "zh-TW": "查一個網域在全球各地的 DNS 解析結果，換網域或上線新站時，看看傳播到哪一步了",
        en: "Check how a domain resolves across DNS servers worldwide — useful when moving a domain or launching a new site",
        ja: "ドメインが世界各地のDNSでどう解決されるか確認。ドメイン移行や新規公開時の反映状況を見るのに便利",
        ko: "도메인이 전 세계 DNS 서버에서 어떻게 해석되는지 확인하세요. 도메인 이전이나 새 사이트 공개 때 전파 상황을 보기 좋아요",
        fr: "Vérifiez la résolution d’un domaine sur des serveurs DNS du monde entier, utile lors d’un transfert ou d’un lancement"
      },
      url: "https://dnschecker.org/",
      icon: "https://dnschecker.org/themes/common/images/general/favicon-32.png",
      iconFallback: "🌐"
    },
    {
      title: "SSL Labs",
      category: "net",
      desc: {
        zh: "给网站的 HTTPS 做一次体检，证书链、协议版本和常见配置问题都会打分列出来",
        "zh-TW": "給網站的 HTTPS 做一次體檢，憑證鏈、協定版本和常見設定問題都會打分列出來",
        en: "Run a full HTTPS check on a site, with grades for its certificate chain, protocol versions and common configuration issues",
        ja: "サイトのHTTPSを総合診断。証明書チェーン、プロトコル、よくある設定問題を採点して一覧表示",
        ko: "사이트의 HTTPS를 종합 점검하세요. 인증서 체인, 프로토콜 버전, 흔한 설정 문제를 점수로 보여 줘요",
        fr: "Auditez le HTTPS d’un site : chaîne de certificats, versions de protocole et problèmes de configuration courants, avec une note"
      },
      url: "https://www.ssllabs.com/ssltest/",
      icon: "https://www.ssllabs.com/favicon.ico",
      iconFallback: "🔒"
    },
    {
      title: "Mail Tester",
      category: "net",
      desc: {
        zh: "给临时邮箱发一封信，就能看到垃圾邮件评分和 SPF、DKIM 等检查结果，发信前先自测",
        "zh-TW": "給臨時信箱發一封信，就能看到垃圾郵件評分和 SPF、DKIM 等檢查結果，寄信前先自測",
        en: "Send a test message to a temporary address and get a spam score plus SPF, DKIM and other checks before you mail a list",
        ja: "一時メールアドレスにテスト送信すると、スパム判定スコアとSPF・DKIMなどのチェック結果を確認できる",
        ko: "임시 주소로 테스트 메일을 보내면 스팸 점수와 SPF, DKIM 같은 검사 결과를 볼 수 있어요. 대량 발송 전에 자체 점검하세요",
        fr: "Envoyez un message à une adresse temporaire pour obtenir un score anti-spam et des contrôles SPF, DKIM, etc. avant un envoi"
      },
      url: "https://www.mail-tester.com/",
      icon: "https://www.mail-tester.com/favicon.ico",
      iconFallback: "📧"
    },
    {
      title: "SVG Repo",
      category: "image",
      desc: {
        zh: "找免费 SVG 图标和矢量图，按关键词和风格筛，下载前还能直接改颜色",
        "zh-TW": "找免費 SVG 圖示和向量圖，按關鍵詞和風格篩，下載前還能直接改顏色",
        en: "Find free SVG icons and vectors, filter by keyword and style, and recolor them before downloading",
        ja: "無料のSVGアイコンとベクター画像を検索。キーワードやスタイルで絞り込み、ダウンロード前に色も変えられる",
        ko: "무료 SVG 아이콘과 벡터 이미지를 찾고 키워드와 스타일로 필터링하세요. 다운로드 전에 색상도 바꿀 수 있어요",
        fr: "Trouvez des icônes et vecteurs SVG gratuits, filtrez par mot-clé et style, et changez les couleurs avant de télécharger"
      },
      url: "https://www.svgrepo.com/",
      icon: "https://www.svgrepo.com/favicon.ico",
      iconFallback: "🧩"
    }
  ],
  links: [
    {
      type: "split",
      title: "kxyjs",
      desc: {
        zh: "开心每一天",
        "zh-TW": "開心每一天",
        en: "Happy every day",
        ja: "Happy every day",
        ko: "Happy every day",
        fr: "Happy every day"
      },
      icon: "https://kxyjs.8044321.xyz/favicon.png",
      iconFallback: "K",
      items: [
        {
          label: {
            zh: "IDC.VIN 官网",
            "zh-TW": "IDC.VIN 官網",
            en: "IDC.VIN Official",
            ja: "IDC.VIN Official",
            ko: "IDC.VIN Official",
            fr: "IDC.VIN Official"
          },
          url: "https://kxyjs.8044321.xyz"
        },
        {
          label: {
            zh: "GitHub Pages 官网",
            "zh-TW": "GitHub Pages 官網",
            en: "GitHub Pages Official",
            ja: "GitHub Pages 公式",
            ko: "GitHub Pages 공식",
            fr: "GitHub Pages Officiel"
          },
          url: "https://kxyjs.github.io"
        },
        {
          label: {
            zh: "Hydro 官网",
            "zh-TW": "Hydro 官網",
            en: "Hydro Official",
            ja: "Hydro Official",
            ko: "Hydro Official",
            fr: "Hydro Official"
          },
          url: "https://hydro.ac/d/kxyjs"
        }
      ]
    },
    {
      title: "suziyue1227",
      desc: {
        zh: "终端风个人主页",
        "zh-TW": "終端風個人主頁",
        en: "Terminal-style personal site",
        ja: "Terminal-style personal site",
        ko: "Terminal-style personal site",
        fr: "Terminal-style personal site"
      },
      url: "https://suziyue1227.github.io",
      icon: "https://cdn.luogu.com.cn/upload/image_hosting/uoba4bc0.webp",
      iconFallback: "S"
    },
    {
      type: "split",
      title: {
        zh: "circlexhy的主页",
        "zh-TW": "circlexhy的主頁",
        en: "circlexhy's Homepage",
        ja: "circlexhy's Homepage",
        ko: "circlexhy's Homepage",
        fr: "circlexhy's Homepage"
      },
      desc: {
        zh: "支持发布文章、分享工具",
        "zh-TW": "支援發布文章、分享工具",
        en: "Publishing articles & sharing tools",
        ja: "Publishing articles & sharing tools",
        ko: "Publishing articles & sharing tools",
        fr: "Publishing articles & sharing tools"
      },
      icon: "https://circlexhy.de5.net/icon.png",
      iconFallback: "C",
      items: [
        {
          label: {
            zh: "DNSHE 官网",
            "zh-TW": "DNSHE 官網",
            en: "DNSHE Official",
            ja: "DNSHE Official",
            ko: "DNSHE Official",
            fr: "DNSHE Official"
          },
          url: "https://circlexhy.de5.net/",
          icon: "https://circlexhy.de5.net/icon.png"
        },
        {
          label: {
            zh: "GitHub Pages 官网",
            "zh-TW": "GitHub Pages 官網",
            en: "GitHub Pages Official",
            ja: "GitHub Pages 公式",
            ko: "GitHub Pages 공식",
            fr: "GitHub Pages Officiel"
          },
          url: "https://circlexhy.github.io/",
          icon: "https://circlexhy.github.io/untitled.svg"
        }
      ]
    }
  ]
};

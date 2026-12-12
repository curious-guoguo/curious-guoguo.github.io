/* 果果的个人主页
   版本：3.5.7
   页面逻辑、语言切换、主题、hash 路由与全部渲染都在这里；
   站点数据在 data.js / data-long.js / extra*.js，视觉增强在 polish.js，搜索在 search.js。
   这样拆分是为了改内容不用碰渲染，改样式不用翻数据。
*/

/* ---------- 1. 数据：站点都放在 SITE_DATA 里，三种语言按 key 取 ---------- */
const SITE_DATA = {
  site: {
    name: 'curious-guoguo',
    url: 'https://curious-guoguo.github.io',
    email: ''
  },

  cards: {
    arcade: [
      {
        url: 'https://bloxd.io',
        title: 'Bloxd.io',
        icon: 'https://bloxd.io/favicon.svg',
        emoji: '🧱',
        desc: {
          zh: '在线多人方块世界，能盖房也能玩小游戏，开网页就能进。',
          'zh-TW': '線上多人方塊世界，能蓋房也能玩小遊戲，開網頁就能進。',
          en: 'A multiplayer block world in the browser—build, explore, and play mini-games.',
          ja: 'ブラウザで遊べるマルチプレイのブロックワールド。建築もミニゲームも。',
          ko: '브라우저에서 바로 즐기는 멀티플레이 블록 월드. 건축도 미니게임도.',
          fr: 'Un monde de blocs multijoueur dans le navigateur : construire, explorer, mini-jeux.'
        }
      },
      {
        url: 'https://poki.com',
        title: 'Poki',
        icon: 'https://poki.com/favicon.ico',
        emoji: '🎮',
        desc: {
          zh: '几千款网页小游戏，打开就能玩，手机上也顺手。',
          'zh-TW': '幾千款網頁小遊戲，打開就能玩，手機上也順手。',
          en: 'Thousands of browser games that start instantly, and they work well on phones.',
          ja: '数千本のブラウザゲームがすぐ遊べる。スマホでも快適。',
          ko: '수천 개의 브라우저 게임을 바로 즐길 수 있고 모바일에서도 편해요.',
          fr: 'Des milliers de jeux navigateur immédiats, agréables aussi sur téléphone.'
        }
      },
      {
        url: 'https://littlealchemy2.com',
        title: 'Little Alchemy 2',
        icon: 'https://littlealchemy2.com/static/img/icon-96x96.png',
        emoji: '🧪',
        desc: {
          zh: '从四种元素开始合成万物，越玩越上头。',
          'zh-TW': '從四種元素開始合成萬物，越玩越上頭。',
          en: 'Start with four elements and combine your way to everything. Quietly addictive.',
          ja: '4つの元素から万物を合成。気づけば夢中に。',
          ko: '네 가지 원소에서 시작해 만물을 합성하는 게임. 은근히 중독적이에요.',
          fr: 'Partez de quatre éléments et combinez jusqu’à tout créer. Discrètement addictif.'
        }
      },
      {
        url: 'https://sandboxels.r74n.com',
        title: 'Sandboxels',
        icon: 'https://sandboxels.r74n.com/icons/favicon-32x32.png?v=2',
        emoji: '⏳',
        desc: {
          zh: '沙盒式物理实验场，倒水、点火、放岩浆，看它们互相反应。',
          'zh-TW': '沙盒式物理實驗場，倒水、點火、放岩漿，看它們互相反應。',
          en: 'A sandbox physics playground—pour water, light fires, add lava, and watch them react.',
          ja: '砂場型の物理実験場。水・火・マグマを置いて反応を眺めよう。',
          ko: '모래상자 물리 실험장. 물, 불, 용암을 놓고 반응을 지켜보세요.',
          fr: 'Un bac à sable physique : versez de l’eau, allumez un feu, ajoutez de la lave.'
        }
      },
      {
        url: 'https://sandspiel.club',
        title: 'Sandspiel',
        icon: 'https://sandspiel.club/assets/favicon-32x32.png',
        emoji: '🏖️',
        desc: {
          zh: '更轻的落沙实验，拿笔刷撒沙子、水和植物。',
          'zh-TW': '更輕的落沙實驗，拿筆刷撒沙子、水和植物。',
          en: 'A lighter falling-sand toy: paint with sand, water, and plants.',
          ja: '軽めの落砂おもちゃ。筆で砂・水・植物を撒こう。',
          ko: '더 가벼운 낙하 모래 장난감. 붓으로 모래, 물, 식물을 뿌려요.',
          fr: 'Un jeu de sable tombant plus léger : peignez sable, eau et plantes.'
        }
      },
      {
        url: 'https://zoomquilt.org',
        title: 'Zoomquilt',
        icon: 'https://zoomquilt.org/img/favicon-32x32.png',
        emoji: '🌀',
        desc: {
          zh: '一幅永远往里走的画，盯着看会有点晕。',
          'zh-TW': '一幅永遠往裡走的畫，盯著看會有點暈。',
          en: 'A painting that keeps zooming inward. Staring too long is a little dizzying.',
          ja: 'どこまでも奥へ進む絵。眺めていると少しふらつく。',
          ko: '끝없이 안으로 들어가는 그림. 오래 보면 살짝 어지러워요.',
          fr: 'Une peinture qui zoome sans fin vers l’intérieur. Un peu vertigineux.'
        }
      },
      {
        url: 'https://openguessr.com',
        title: 'OpenGuessr',
        icon: 'https://openguessr.com/img/favicon.svg',
        emoji: '🌍',
        desc: {
          zh: '免费版 GeoGuessr，看街景猜自己在世界哪个角落。',
          'zh-TW': '免費版 GeoGuessr，看街景猜自己在世界哪個角落。',
          en: 'A free GeoGuessr: look at a street view and guess where in the world you are.',
          ja: '無料のGeoGuessr。ストリートビューから場所を当てよう。',
          ko: '무료 GeoGuessr. 스트리트 뷰를 보고 어디인지 맞혀요.',
          fr: 'Un GeoGuessr gratuit : devinez où vous êtes à partir d’une vue de rue.'
        }
      },
      {
        url: 'https://www.linerider.com',
        title: 'Line Rider',
        icon: 'https://www.linerider.com/favicon.ico',
        emoji: '🛷',
        desc: {
          zh: '画一条线，让小人坐着雪橇滑下去，物理感很足。',
          'zh-TW': '畫一條線，讓小人坐著雪橇滑下去，物理感很足。',
          en: 'Draw a track and send a sledder down it. Very physical, very satisfying.',
          ja: '線を描いてソリを滑らせる。物理の手応えが気持ちいい。',
          ko: '선을 그려 썰매를 내려보내요. 물리 감각이 아주 좋아요.',
          fr: 'Tracez une piste et faites glisser un traîneau. Très physique, très satisfaisant.'
        }
      },
      {
        url: 'https://florr.io',
        title: 'florr.io',
        icon: 'https://florr.io/favicon.ico',
        emoji: '🌸',
        desc: {
          zh: '变成一朵花去打仗，花瓣就是装备，越打越强。',
          'zh-TW': '變成一朵花去打仗，花瓣就是裝備，越打越強。',
          en: 'Become a flower and fight; petals are your gear, and you grow stronger as you go.',
          ja: '花になって戦う。花びらが装備で、戦うほど強くなる。',
          ko: '꽃이 되어 싸워요. 꽃잎이 장비이고 싸울수록 강해져요.',
          fr: 'Devenez une fleur et combattez : les pétales sont votre équipement.'
        }
      },
      {
        url: 'https://yorg.io',
        title: 'yorg.io',
        icon: 'https://yorg.io/favicon.ico',
        emoji: '🏰',
        desc: {
          zh: '白天造塔、晚上守城，节奏不快但很容易玩过头。',
          'zh-TW': '白天造塔、晚上守城，節奏不快但很容易玩過頭。',
          en: 'Build towers by day, defend by night. Slow-paced, easy to lose an evening to.',
          ja: '昼は塔を建て、夜は防衛。ゆったりなのに時間が溶ける。',
          ko: '낮에는 탑을 짓고 밤에는 지켜요. 느긋한데 시간이 잘 가요.',
          fr: 'Construisez le jour, défendez la nuit. Tranquille, mais chronophage.'
        }
      },
      {
        url: 'https://yorg3.io',
        title: 'yorg.io 3',
        icon: 'https://yorg3.io/favicon.ico',
        emoji: '🛡️',
        desc: {
          zh: 'yorg 系列的 3D 版，塔防味道更浓，画面也更立体。',
          'zh-TW': 'yorg 系列的 3D 版，塔防味道更濃，畫面也更立體。',
          en: 'The 3D entry in the yorg series: more tower defense, more depth.',
          ja: 'yorgシリーズの3D版。タワーディフェンス色が濃く、立体的。',
          ko: 'yorg 시리즈의 3D 버전. 타워 디펜스 색이 더 진해요.',
          fr: 'L’épisode 3D de la série yorg : plus de tower defense, plus de relief.'
        }
      },
      {
        url: 'https://www.humanbenchmark.com',
        title: 'Human Benchmark',
        icon: 'https://humanbenchmark.com/favicon.ico',
        emoji: '🧠',
        desc: {
          zh: '测反应速度、记忆力和手速，看看自己排在哪。',
          'zh-TW': '測反應速度、記憶力和手速，看看自己排在哪。',
          en: 'Test reaction time, memory, and tapping speed, then see where you rank.',
          ja: '反応速度・記憶力・連打速度を測って順位を見よう。',
          ko: '반응 속도, 기억력, 연타 속도를 측정하고 순위를 봐요.',
          fr: 'Mesurez réflexes, mémoire et vitesse de frappe, puis comparez votre rang.'
        }
      },
      {
        url: 'https://www.freerice.com',
        title: 'FreeRice',
        icon: 'https://www.freerice.com/favicon.ico',
        emoji: '🍚',
        desc: {
          zh: '答对一题捐十粒米，背单词也能顺手做点好事。',
          'zh-TW': '答對一題捐十粒米，背單字也能順手做點好事。',
          en: 'Ten grains of rice donated per correct answer—vocabulary practice with a side of good.',
          ja: '正解ごとに米10粒を寄付。単語学習がちょっとした善行に。',
          ko: '정답마다 쌀 10알 기부. 단어 공부가 선행이 돼요.',
          fr: 'Dix grains de riz par bonne réponse : réviser son vocabulaire en faisant une bonne action.'
        }
      },
      {
        url: 'https://solitaired.com',
        title: 'Solitaired',
        icon: 'https://solitaired.com/favicon.ico',
        emoji: '🃏',
        desc: {
          zh: '经典纸牌接龙，摸鱼时来一局，规则不用学。',
          'zh-TW': '經典紙牌接龍，摸魚時來一局，規則不用學。',
          en: 'Classic solitaire for a quiet break. No rules to learn.',
          ja: '定番のソリティア。休憩に一局、ルール覚え不要。',
          ko: '클래식 솔리테어. 쉬는 시간에 한 판, 규칙은 필요 없어요.',
          fr: 'Le solitaire classique pour une pause tranquille. Aucune règle à apprendre.'
        }
      },
      {
        url: 'https://sketchful.io',
        title: 'Sketchful.io',
        icon: 'https://sketchful.io/res/favicon/apple-touch-icon-114x114.png',
        emoji: '🎨',
        desc: {
          zh: '在线你画我猜，进房间就能跟陌生人一起画。',
          'zh-TW': '線上你畫我猜，進房間就能跟陌生人一起畫。',
          en: 'Online draw-and-guess: join a room and sketch with strangers.',
          ja: 'オンラインお絵かき当て。部屋に入れば知らない人と一緒に描ける。',
          ko: '온라인 그림 맞히기. 방에 들어가면 모르는 사람들과 그릴 수 있어요.',
          fr: 'Dessinez et devinez en ligne : entrez dans une salle et dessinez avec des inconnus.'
        }
      },
      {
        url: 'https://jklm.fun',
        title: 'JKLM.fun',
        icon: 'https://jklm.fun/favicon.ico',
        emoji: '🎉',
        desc: {
          zh: '一群人在线玩你画我猜、猜词和音乐题，开房间就能拉朋友。',
          'zh-TW': '一群人在線玩你畫我猜、猜詞和音樂題，開房間就能拉朋友。',
          en: 'Party games online—draw-and-guess, word bombs, music quizzes. Open a room and invite friends.',
          ja: 'みんなで遊ぶオンラインゲーム。お絵かき当て・言葉当て・音楽クイズ。',
          ko: '여럿이 즐기는 온라인 파티 게임. 그림 맞히기, 단어 맞히기, 음악 퀴즈.',
          fr: 'Des jeux de soirée en ligne : dessin, mots, quiz musical. Créez une salle.'
        }
      },
      {
        url: 'https://diep.io',
        title: 'Diep.io',
        icon: 'https://diep.io/assets/favicon/favicon-32x32.png',
        emoji: '🔫',
        desc: {
          zh: '开坦克打方块，升级加点是唯一的正事。',
          'zh-TW': '開坦克打方塊，升級加點是唯一的正事。',
          en: 'Drive a tank, shoot shapes, and spend every level-up point carefully.',
          ja: '戦車で図形を撃つ。レベルアップの振り分けが本番。',
          ko: '탱크를 몰고 도형을 쏘세요. 레벨업 포인트가 핵심.',
          fr: 'Pilotez un tank, tirez sur des formes, et répartissez chaque point de niveau.'
        }
      },
      {
        url: 'https://gartic.io',
        title: 'Gartic.io',
        icon: 'https://gartic.io/favicon.ico',
        emoji: '🖌️',
        desc: {
          zh: '你画我猜的另一种玩法，房间多、语种也多。',
          'zh-TW': '你畫我猜的另一種玩法，房間多、語種也多。',
          en: 'Another draw-and-guess room game, with plenty of rooms and languages.',
          ja: 'お絵かき当ての別バージョン。部屋も言語も多い。',
          ko: '또 다른 그림 맞히기 게임. 방도 언어도 많아요.',
          fr: 'Un autre jeu de dessin-devinette, avec beaucoup de salles et de langues.'
        }
      },
      {
        url: 'https://zombsroyale.io',
        title: 'Zombs Royale',
        icon: 'https://zombsroyale.io/favicon.ico',
        emoji: '🧟',
        desc: {
          zh: '2D 大逃杀，缩圈、捡枪、活到最后。',
          'zh-TW': '2D 大逃殺，縮圈、撿槍、活到最後。',
          en: 'A 2D battle royale: the circle closes, grab a gun, be the last one standing.',
          ja: '2Dバトロワ。縮む円、拾う銃、最後まで生き残れ。',
          ko: '2D 배틀로얄. 자기장이 좁혀지고, 총을 줍고, 끝까지 살아남으세요.',
          fr: 'Un battle royale 2D : le cercle se referme, trouvez une arme, survivez.'
        }
      },
      {
        url: 'https://shellshock.io',
        title: 'Shell Shockers',
        icon: 'https://shellshock.io/favicon.ico',
        emoji: '🥚',
        desc: {
          zh: '用鸡蛋打 FPS，死了也只是煎蛋，压力不大。',
          'zh-TW': '用雞蛋打 FPS，死了也只是煎蛋，壓力不大。',
          en: 'An egg-based FPS. Dying just makes you breakfast, so the stakes are low.',
          ja: '卵のFPS。倒されても目玉焼きになるだけ、気楽。',
          ko: '계란 FPS. 죽어도 계란후라이가 될 뿐이라 부담이 없어요.',
          fr: 'Un FPS d’œufs. Mourir, c’est juste finir en omelette : peu de pression.'
        }
      },
      {
        url: 'https://surviv.io',
        title: 'surviv.io',
        icon: 'https://surviv.io/favicon.ico',
        emoji: '🎯',
        desc: {
          zh: '俯视角大逃杀，节奏快，开局三十秒就能打起来。',
          'zh-TW': '俯視角大逃殺，節奏快，開局三十秒就能打起來。',
          en: 'Top-down battle royale with a fast pace—combat within the first thirty seconds.',
          ja: '見下ろし型バトロワ。テンポが速く、開始30秒で戦える。',
          ko: '탑다운 배틀로얄. 빠른 템포라 30초면 전투가 시작돼요.',
          fr: 'Un battle royale en vue de dessus, rapide : le combat démarre en trente secondes.'
        }
      },
      {
        url: 'https://lichess.org',
        title: 'Lichess',
        icon: 'https://lichess.org/favicon.ico',
        emoji: '♟️',
        desc: {
          zh: '免费国际象棋，不用注册也能跟人下，还能做战术题。',
          'zh-TW': '免費國際象棋，不用註冊也能跟人下，還能做戰術題。',
          en: 'Free chess with no signup, plus tactics puzzles and human opponents.',
          ja: '無料チェス。登録なしで対局でき、戦術パズルもある。',
          ko: '무료 체스. 가입 없이 대국하고 전술 퍼즐도 풀어요.',
          fr: 'Échecs gratuits sans inscription, avec puzzles tactiques et adversaires humains.'
        }
      },
      {
        url: 'https://boardgamearena.com',
        title: 'Board Game Arena',
        icon: 'https://boardgamearena.com/favicon.ico',
        emoji: '🎲',
        desc: {
          zh: '把桌游搬到浏览器里，规则自动算，适合约朋友开一局。',
          'zh-TW': '把桌遊搬到瀏覽器裡，規則自動算，適合約朋友開一局。',
          en: 'Board games in the browser with rules handled for you—good for a session with friends.',
          ja: 'ボードゲームをブラウザで。ルールは自動、友達と一局に。',
          ko: '보드게임을 브라우저에서. 규칙은 자동이라 친구와 한 판 하기 좋아요.',
          fr: 'Des jeux de société dans le navigateur, règles gérées : parfait entre amis.'
        }
      },
      {
        url: 'https://www.playok.com',
        title: 'PlayOK',
        icon: 'https://www.playok.com/favicon.ico',
        emoji: '♠️',
        desc: {
          zh: '老牌在线棋牌室，象棋、跳棋、纸牌都能找到对手。',
          'zh-TW': '老牌線上棋牌室，象棋、跳棋、紙牌都能找到對手。',
          en: 'An old-school online games room for chess, checkers, cards, and more.',
          ja: '老舗のオンライン対戦場。チェス・チェッカー・カードなど。',
          ko: '오래된 온라인 게임방. 체스, 체커, 카드 게임 상대를 찾아요.',
          fr: 'Une salle de jeux en ligne à l’ancienne : échecs, dames, cartes.'
        }
      },
      {
        url: 'https://codenames.game',
        title: 'Codenames',
        icon: 'https://codenames.game/favicon.ico',
        emoji: '🕵️',
        desc: {
          zh: '经典猜词桌游的网页版，两队队长给线索，队员猜词。',
          'zh-TW': '經典猜詞桌遊的網頁版，兩隊隊長給線索，隊員猜詞。',
          en: 'The classic word game online: two spymasters give clues, teams guess.',
          ja: '定番ワードゲームのWeb版。両チームの親がヒントを出し、仲間が当てる。',
          ko: '클래식 단어 게임 온라인. 두 팀장이 힌트를 주고 팀원이 맞혀요.',
          fr: 'Le jeu de mots classique en ligne : deux chefs donnent des indices, les équipes devinent.'
        }
      },
      {
        url: 'https://www.jigsawplanet.com',
        title: 'Jigsaw Planet',
        icon: 'https://www.jigsawplanet.com/favicon.ico',
        emoji: '🧩',
        desc: {
          zh: '把图片切成拼图，自己传图也行，适合安静一会儿。',
          'zh-TW': '把圖片切成拼圖，自己傳圖也行，適合安靜一會兒。',
          en: 'Turn images into jigsaw puzzles, including your own. A quiet little break.',
          ja: '画像をジグソーパズルに。自分の画像も使えて、静かな休憩に。',
          ko: '이미지를 직소 퍼즐로. 내 사진도 쓸 수 있어 조용한 휴식에 좋아요.',
          fr: 'Transformez des images en puzzles, y compris les vôtres. Une pause tranquille.'
        }
      },
      {
        url: 'https://garticphone.com',
        title: 'Gartic Phone',
        icon: 'https://garticphone.com/favicon.ico',
        emoji: '📞',
        desc: {
          zh: '电话接龙：画一句、猜一句，传到最后通常已经面目全非。',
          'zh-TW': '電話接龍：畫一句、猜一句，傳到最後通常已經面目全非。',
          en: 'Telephone-drawing: sketch a phrase, guess the next, and see it mutate.',
          ja: 'お絵かき伝言ゲーム。描いて当ててを繰り返すと、最後は別物に。',
          ko: '그림 전화 게임. 그리고 맞히기를 반복하면 마지막엔 완전히 달라져요.',
          fr: 'Le téléphone dessiné : dessinez, devinez, et regardez la phrase muter.'
        }
      },
      {
        url: 'https://curvefever.com',
        title: 'Curve Fever',
        icon: 'https://curvefever.com/favicon.ico',
        emoji: '🏎️',
        desc: {
          zh: '贪吃蛇式的光轨对战，拐弯别撞墙。',
          'zh-TW': '貪吃蛇式的光軌對戰，轉彎別撞牆。',
          en: 'Light-trail snake battles—turn, dodge, and don’t hit the wall.',
          ja: '光の軌跡で戦うスネーク対戦。曲がって、避けて、壁に当たるな。',
          ko: '빛의 궤적으로 싸우는 뱀 게임. 꺾고 피하고 벽에 부딪히지 마세요.',
          fr: 'Des duels de serpents lumineux : tournez, esquivez, évitez le mur.'
        }
      },
      {
        url: 'https://www.geoguessr.com',
        title: 'GeoGuessr',
        icon: 'https://www.geoguessr.com/favicon.ico',
        emoji: '🗺️',
        desc: {
          zh: '看街景猜地点，原版，免费额度够玩几局。',
          'zh-TW': '看街景猜地點，原版，免費額度夠玩幾局。',
          en: 'The original street-view guessing game; the free quota is good for a few rounds.',
          ja: 'ストリートビューで場所当ての元祖。無料枠で数回遊べる。',
          ko: '스트리트 뷰로 장소 맞히기 원조. 무료 할당량으로 몇 판 가능해요.',
          fr: 'Le jeu original de devinette en vue de rue ; le quota gratuit suffit pour quelques parties.'
        }
      },
      {
        url: 'https://www.tanktrouble.com',
        title: 'Tank Trouble',
        icon: 'https://www.tanktrouble.com/favicon.ico',
        emoji: '💥',
        desc: {
          zh: '同屏坦克对战，子弹会反弹，别把自己炸了。',
          'zh-TW': '同屏坦克對戰，子彈會反彈，別把自己炸了。',
          en: 'Same-screen tank battles with bouncing bullets—don’t blow yourself up.',
          ja: '同じ画面で戦車対戦。弾が跳ねるので自爆注意。',
          ko: '한 화면 탱크 대전. 총알이 튕기니 자폭 조심.',
          fr: 'Des duels de tanks sur un écran, avec des balles qui rebondissent.'
        }
      },
      {
        url: 'https://krunker.io',
        title: 'Krunker',
        icon: 'https://krunker.io/img/favicon.png',
        emoji: '🔫',
        desc: {
          zh: '浏览器里的快节奏 FPS，地图小、交火快。',
          'zh-TW': '瀏覽器裡的快節奏 FPS，地圖小、交火快。',
          en: 'A fast browser FPS with small maps and quick firefights.',
          ja: 'ブラウザの高速FPS。マップが小さく、交戦が速い。',
          ko: '브라우저 고속 FPS. 맵이 작고 교전이 빨라요.',
          fr: 'Un FPS navigateur rapide, petites cartes et fusillades éclair.'
        }
      }
    ],

    tools: [
      {
        url: 'https://www.photopea.com',
        title: 'Photopea',
        icon: 'https://www.photopea.com/promo/icon512.png',
        emoji: '🖼️',
        desc: {
          zh: '浏览器里的 Photoshop，PSD 也能开，临时改图很方便。',
          'zh-TW': '瀏覽器裡的 Photoshop，PSD 也能開，臨時改圖很方便。',
          en: 'Photoshop in the browser, PSD included. Handy for quick edits.',
          ja: 'ブラウザのPhotoshop。PSDも開けて、ちょっとした編集に便利。',
          ko: '브라우저 속 포토샵. PSD도 열려서 간단한 편집에 편해요.',
          fr: 'Photoshop dans le navigateur, PSD inclus. Pratique pour retoucher vite.'
        }
      },
      {
        url: 'https://it-tools.tech',
        title: 'IT Tools',
        icon: 'https://it-tools.tech/favicon.ico',
        emoji: '🧰',
        desc: {
          zh: '开发者小工具合集，编码、哈希、格式化都能找到。',
          'zh-TW': '開發者小工具合集，編碼、哈希、格式化都能找到。',
          en: 'A developer toolbox: encoding, hashing, formatting, and more.',
          ja: '開発者向けツール集。エンコード・ハッシュ・整形など。',
          ko: '개발자 도구 모음. 인코딩, 해시, 포맷팅 등을 찾을 수 있어요.',
          fr: 'Une boîte à outils développeur : encodage, hachage, formatage.'
        }
      },
      {
        url: 'https://squoosh.app',
        title: 'Squoosh',
        icon: 'https://squoosh.app/c/favicon-c9cf50ef.ico',
        emoji: '🗜️',
        desc: {
          zh: 'Google 的图片压缩器，压完直接对比画质，不用上传到服务器。',
          'zh-TW': 'Google 的圖片壓縮器，壓完直接對比畫質，不用上傳到伺服器。',
          en: 'Google’s image compressor with a live quality comparison—all local, no upload.',
          ja: 'Googleの画像圧縮。画質をその場で比較、アップロード不要。',
          ko: 'Google 이미지 압축기. 화질을 바로 비교하고 서버 업로드가 없어요.',
          fr: 'Le compresseur d’images de Google, avec comparaison de qualité locale, sans envoi.'
        }
      },
      {
        url: 'https://www.desmos.com/calculator',
        title: 'Desmos',
        icon: 'https://www.desmos.com/assets/img/apps/graphing/favicon.ico',
        emoji: '📈',
        desc: {
          zh: '画函数图像最顺手的工具，输入公式就能看形状。',
          'zh-TW': '畫函數圖像最順手的工具，輸入公式就能看形狀。',
          en: 'The smoothest way to plot functions: type a formula, see the shape.',
          ja: '関数グラフを描くのに一番手軽。式を入れれば形が見える。',
          ko: '함수 그래프를 그리기 가장 편한 도구. 식을 넣으면 모양이 보여요.',
          fr: 'Le plus simple pour tracer des fonctions : tapez une formule, voyez la courbe.'
        }
      },
      {
        url: 'https://excalidraw.com',
        title: 'Excalidraw',
        icon: 'https://excalidraw.com/favicon.ico',
        emoji: '✏️',
        desc: {
          zh: '手绘风白板，画流程图和草图很快，协作也方便。',
          'zh-TW': '手繪風白板，畫流程圖和草圖很快，協作也方便。',
          en: 'A hand-drawn-style whiteboard for quick diagrams and sketches, with easy sharing.',
          ja: '手描き風ホワイトボード。図やスケッチがすぐ描けて共有も簡単。',
          ko: '손그림 스타일 화이트보드. 다이어그램과 스케치를 빠르게 그리고 공유해요.',
          fr: 'Un tableau blanc façon croquis pour diagrammes et esquisses, facile à partager.'
        }
      },
      {
        url: 'https://monkeytype.com',
        title: 'Monkeytype',
        icon: 'https://monkeytype.com/images/favicon/favicon.ico',
        emoji: '⌨️',
        desc: {
          zh: '极简打字练习，测速度、练手感，界面很安静。',
          'zh-TW': '極簡打字練習，測速度、練手感，介面很安靜。',
          en: 'Minimal typing practice for speed and feel, with a very quiet interface.',
          ja: 'ミニマルなタイピング練習。速度と感覚を鍛える、静かな画面。',
          ko: '미니멀 타자 연습. 속도와 감각을 기르는 조용한 화면.',
          fr: 'Une pratique de frappe minimaliste pour la vitesse et le toucher.'
        }
      },
      {
        url: 'https://carbon.now.sh',
        title: 'Carbon',
        icon: 'https://carbon.now.sh/favicon.ico',
        emoji: '🖤',
        desc: {
          zh: '把代码粘进去，导出一张好看的代码图。',
          'zh-TW': '把程式碼貼進去，匯出一張好看的程式碼圖。',
          en: 'Paste code and export a clean code screenshot.',
          ja: 'コードを貼って、きれいなコード画像を書き出す。',
          ko: '코드를 붙여 넣고 예쁜 코드 이미지로 내보내요.',
          fr: 'Collez du code et exportez une belle image de code.'
        }
      },
      {
        url: 'https://tool.lu',
        title: 'Tool.lu',
        icon: 'https://tool.lu/favicon.ico',
        emoji: '🔧',
        desc: {
          zh: '中文开发者工具站，时间戳、编码、正则都有。',
          'zh-TW': '中文開發者工具站，時間戳、編碼、正則都有。',
          en: 'A Chinese developer toolbox: timestamps, encoding, regex, and more.',
          ja: '中国語の開発者ツール集。タイムスタンプ・エンコード・正規表現。',
          ko: '중국어 개발자 도구 사이트. 타임스탬프, 인코딩, 정규식 등.',
          fr: 'Une boîte à outils développeur en chinois : timestamps, encodage, regex.'
        }
      },
      {
        url: 'https://easychuan.cn',
        title: '轻松传',
        icon: 'https://static.easychuan.cn/favicon.png',
        emoji: '📤',
        desc: {
          zh: '临时传文件，打开网页就能在设备之间发，不用装应用。',
          'zh-TW': '臨時傳檔案，打開網頁就能在裝置之間發，不用裝應用。',
          en: 'Send files between devices from a web page, no app install.',
          ja: '端末間でファイルを一時共有。アプリ不要、Webで完結。',
          ko: '기기 간 임시 파일 전송. 앱 설치 없이 웹에서 바로.',
          fr: 'Envoyez des fichiers entre appareils depuis le web, sans installer d’app.'
        }
      },
      {
        url: 'https://ssoier.cn',
        title: 'Sooier',
        icon: 'https://ssoier.cn/favicon.ico',
        emoji: '🪄',
        desc: {
          zh: '在线小工具集合，图片、文本、编码一类的小需求基本都有。',
          'zh-TW': '線上小工具集合，圖片、文字、編碼一類的小需求基本都有。',
          en: 'A collection of small online tools for images, text, and encoding.',
          ja: '画像・テキスト・エンコードなど、小さな用事に応えるオンラインツール集。',
          ko: '이미지, 텍스트, 인코딩 같은 작은 작업을 위한 온라인 도구 모음.',
          fr: 'Un ensemble de petits outils en ligne pour images, texte et encodage.'
        }
      },
      {
        url: 'https://www.saobby.com',
        title: 'saobby',
        icon: 'https://www.saobby.com/favicon.ico',
        emoji: '🛠️',
        desc: {
          zh: '中文在线工具站，格式转换、图片处理、文本处理都有。',
          'zh-TW': '中文線上工具站，格式轉換、圖片處理、文字處理都有。',
          en: 'A Chinese online tools site for format conversion, images, and text.',
          ja: '中国語のオンラインツール。形式変換・画像・テキスト処理。',
          ko: '중국어 온라인 도구 사이트. 형식 변환, 이미지, 텍스트 처리.',
          fr: 'Un site d’outils en chinois : conversion, images et texte.'
        }
      },
      {
        url: 'https://chat.deepseek.com',
        title: 'DeepSeek',
        icon: 'https://fe-static.deepseek.com/chat/favicon.svg',
        emoji: '🤖',
        desc: {
          zh: '国产大模型对话助手，写代码、读文档都能帮上忙。',
          'zh-TW': '國產大模型對話助手，寫程式、讀文件都能幫上忙。',
          en: 'A capable Chinese LLM assistant for coding, reading, and everyday questions.',
          ja: '中国の大規模言語モデル。コーディングや文書読解を手伝う。',
          ko: '중국 대형 언어 모델 어시스턴트. 코딩과 문서 읽기를 도와요.',
          fr: 'Un assistant LLM chinois pour coder, lire des documents et répondre.'
        }
      },
      {
        url: 'https://cl1p.net',
        title: 'cl1p',
        icon: 'https://cl1p.net/favicon.ico',
        emoji: '📋',
        desc: {
          zh: '跨设备剪贴板，在一台设备粘贴，另一台打开网址就能取。',
          'zh-TW': '跨裝置剪貼簿，在一台裝置貼上，另一台打開網址就能取。',
          en: 'A cross-device clipboard: paste on one device, open the URL on another.',
          ja: '端末間クリップボード。片方で貼り付け、もう片方でURLを開くだけ。',
          ko: '기기 간 클립보드. 한 기기에서 붙여 넣고 다른 기기에서 URL을 열어요.',
          fr: 'Un presse-papiers inter-appareils : collez sur l’un, ouvrez l’URL sur l’autre.'
        }
      },
      {
        url: 'https://www.tldraw.com',
        title: 'tldraw',
        icon: 'https://www.tldraw.com/favicon.ico',
        emoji: '🖊️',
        desc: {
          zh: '极简白板，随手画两笔、标个重点，打开就能用。',
          'zh-TW': '極簡白板，隨手畫兩筆、標個重點，打開就能用。',
          en: 'A minimal whiteboard for quick sketches and notes, ready on open.',
          ja: 'ミニマルなホワイトボード。すぐ描けて、すぐ使える。',
          ko: '미니멀 화이트보드. 바로 그리고 바로 써요.',
          fr: 'Un tableau blanc minimal pour croquis et notes, prêt à l’emploi.'
        }
      },
      {
        url: 'https://www.ilovepdf.com',
        title: 'iLovePDF',
        icon: 'https://www.ilovepdf.com/favicon.ico',
        emoji: '📄',
        desc: {
          zh: 'PDF 合并、拆分、压缩，常见需求一页解决。',
          'zh-TW': 'PDF 合併、拆分、壓縮，常見需求一頁解決。',
          en: 'Merge, split, and compress PDFs—the common jobs on one page.',
          ja: 'PDFの結合・分割・圧縮。よくある用事が1ページで済む。',
          ko: 'PDF 병합, 분할, 압축. 흔한 작업을 한 페이지에서.',
          fr: 'Fusionner, diviser, compresser des PDF : les besoins courants sur une page.'
        }
      },
      {
        url: 'https://www.deepl.com/translator',
        title: 'DeepL',
        icon: 'https://www.deepl.com/favicon.ico',
        emoji: '🌐',
        desc: {
          zh: '翻译质量很稳，长句和语气都处理得比较自然。',
          'zh-TW': '翻譯品質很穩，長句和語氣都處理得比較自然。',
          en: 'Reliable translation that handles long sentences and tone naturally.',
          ja: '翻訳品質が安定。長文も語調も自然に。',
          ko: '번역 품질이 안정적이고 긴 문장과 말투도 자연스러워요.',
          fr: 'Une traduction fiable, naturelle sur les phrases longues et le ton.'
        }
      },
      {
        url: 'https://regex101.com',
        title: 'regex101',
        icon: 'https://regex101.com/favicon.ico',
        emoji: '🔍',
        desc: {
          zh: '正则表达式调试器，高亮分组、逐段解释，学正则也靠它。',
          'zh-TW': '正則表達式除錯器，高亮分組、逐段解釋，學正則也靠它。',
          en: 'A regex debugger with group highlighting and explanations—also how you learn regex.',
          ja: '正規表現デバッガ。グループ強調と解説付きで学習にも。',
          ko: '정규식 디버거. 그룹 강조와 설명이 있어 배우기에도 좋아요.',
          fr: 'Un débogueur regex avec surlignage des groupes et explications.'
        }
      },
      {
        url: 'https://caniuse.com',
        title: 'Can I use',
        icon: 'https://caniuse.com/img/favicon-128.png',
        emoji: '🧩',
        desc: {
          zh: '查 CSS / JS 特性在各浏览器里的支持情况，写前端必备。',
          'zh-TW': '查 CSS / JS 特性在各瀏覽器裡的支援情況，寫前端必備。',
          en: 'Check browser support for CSS and JS features—essential front-end reference.',
          ja: 'CSS / JS機能のブラウザ対応状況を確認。フロント開発の必携。',
          ko: 'CSS / JS 기능의 브라우저 지원 상황을 확인. 프런트엔드 필수.',
          fr: 'Vérifiez le support navigateur des fonctionnalités CSS et JS.'
        }
      },
      {
        url: 'https://www.speedtest.net',
        title: 'Speedtest',
        icon: 'https://www.speedtest.net/favicon.ico',
        emoji: '📶',
        desc: {
          zh: '测网速的老牌工具，下载、上传、延迟一次看完。',
          'zh-TW': '測網速的老牌工具，下載、上傳、延遲一次看完。',
          en: 'The classic speed test: download, upload, and latency at a glance.',
          ja: '定番の速度測定。下り・上り・遅延をまとめて確認。',
          ko: '클래식 속도 측정. 다운로드, 업로드, 지연을 한눈에.',
          fr: 'Le test de débit classique : descendant, montant et latence.'
        }
      },
      {
        url: 'https://www.windy.com',
        title: 'Windy',
        icon: 'https://www.windy.com/favicon.ico',
        emoji: '🌬️',
        desc: {
          zh: '风场和天气可视化，云图、降雨、风向往外拉一眼就懂。',
          'zh-TW': '風場和天氣視覺化，雲圖、降雨、風向往外拉一眼就懂。',
          en: 'Wind and weather visualization: clouds, rain, and wind direction at a glance.',
          ja: '風と天気の可視化。雲・雨・風向きがひと目でわかる。',
          ko: '바람과 날씨 시각화. 구름, 비, 풍향을 한눈에.',
          fr: 'Visualisation du vent et de la météo : nuages, pluie, direction du vent.'
        }
      },
      {
        url: 'https://earth.nullschool.net',
        title: 'earth.nullschool',
        icon: 'https://earth.nullschool.net/favicon.ico',
        emoji: '🌍',
        desc: {
          zh: '全球风场动画，能看洋流和气流，视觉很舒服。',
          'zh-TW': '全球風場動畫，能看洋流和氣流，視覺很舒服。',
          en: 'Global wind animation with ocean currents and air flow. Very soothing to watch.',
          ja: '地球規模の風のアニメーション。海流と気流が見られる。',
          ko: '지구 바람 애니메이션. 해류와 기류를 볼 수 있어요.',
          fr: 'Animation mondiale des vents, courants océaniques et flux d’air.'
        }
      },
      {
        url: 'https://jsonformatter.org',
        title: 'JSON Formatter',
        icon: 'https://jsonformatter.org/favicon.ico',
        emoji: '🧾',
        desc: {
          zh: 'JSON 格式化、压缩、校验，粘进去就好。',
          'zh-TW': 'JSON 格式化、壓縮、校驗，貼進去就好。',
          en: 'Format, minify, and validate JSON by pasting it in.',
          ja: 'JSONの整形・圧縮・検証。貼るだけで完結。',
          ko: 'JSON 포맷, 압축, 검증. 붙여 넣기만 하면 돼요.',
          fr: 'Formatez, minifiez et validez du JSON en le collant.'
        }
      },
      {
        url: 'https://app.diagrams.net',
        title: 'draw.io',
        icon: 'https://app.diagrams.net/favicon.ico',
        emoji: '📐',
        desc: {
          zh: '流程图、架构图都能画，文件存在本地或云盘都行。',
          'zh-TW': '流程圖、架構圖都能畫，檔案存在本機或雲端都行。',
          en: 'Flowcharts and architecture diagrams, saved locally or to the cloud.',
          ja: 'フローチャートや構成図を描ける。保存はローカルでもクラウドでも。',
          ko: '순서도와 아키텍처 다이어그램. 로컬이나 클라우드에 저장해요.',
          fr: 'Diagrammes et architectures, enregistrés en local ou dans le cloud.'
        }
      },
      {
        url: 'https://www.virustotal.com',
        title: 'VirusTotal',
        icon: 'https://www.virustotal.com/favicon.ico',
        emoji: '🛡️',
        desc: {
          zh: '把文件或网址丢进去，几十家引擎一起查毒。',
          'zh-TW': '把檔案或網址丟進去，幾十家引擎一起查毒。',
          en: 'Drop in a file or URL and let dozens of engines scan it.',
          ja: 'ファイルやURLを入れて、多数のエンジンでスキャン。',
          ko: '파일이나 URL을 넣으면 수십 개 엔진이 검사해요.',
          fr: 'Déposez un fichier ou une URL et laissez des dizaines de moteurs l’analyser.'
        }
      },
      {
        url: 'https://haveibeenpwned.com',
        title: 'Have I Been Pwned',
        icon: 'https://haveibeenpwned.com/favicon.ico',
        emoji: '🔐',
        desc: {
          zh: '查邮箱有没有出现在泄露事件里，定期看一眼比较安心。',
          'zh-TW': '查信箱有沒有出現在外洩事件裡，定期看一眼比較安心。',
          en: 'Check whether your email appeared in a breach. Worth a periodic look.',
          ja: 'メールが漏洩事件に含まれていないか確認。定期チェックに。',
          ko: '이메일이 유출 사건에 포함됐는지 확인. 주기적으로 보면 안심.',
          fr: 'Vérifiez si votre e-mail apparaît dans une fuite. À consulter régulièrement.'
        }
      },
      {
        url: 'https://tools.pdf24.org',
        title: 'PDF24',
        icon: 'https://tools.pdf24.org/favicon.ico',
        emoji: '📑',
        desc: {
          zh: 'PDF 工具很全，合并、压缩、转换都有，免费。',
          'zh-TW': 'PDF 工具很全，合併、壓縮、轉換都有，免費。',
          en: 'A full set of free PDF tools: merge, compress, convert, and more.',
          ja: 'PDFツールが充実。結合・圧縮・変換、無料。',
          ko: 'PDF 도구가 다양해요. 병합, 압축, 변환 모두 무료.',
          fr: 'Une panoplie d’outils PDF gratuits : fusion, compression, conversion.'
        }
      },
      {
        url: 'https://tinypng.com',
        title: 'TinyPNG',
        icon: 'https://tinypng.com/images/favicon.ico',
        emoji: '🪶',
        desc: {
          zh: 'PNG / JPG 压缩，拖进去就小一半，画质基本看不出。',
          'zh-TW': 'PNG / JPG 壓縮，拖進去就小一半，畫質基本看不出。',
          en: 'PNG and JPG compression: drag in, halve the size, barely see a difference.',
          ja: 'PNG / JPG圧縮。ドラッグするだけで半分に、画質はほぼそのまま。',
          ko: 'PNG / JPG 압축. 끌어다 놓으면 절반, 화질은 거의 그대로.',
          fr: 'Compression PNG et JPG : glissez, divisez par deux, différence invisible.'
        }
      },
      {
        url: 'https://time.is',
        title: 'time.is',
        icon: 'https://time.is/favicon.ico',
        emoji: '🕰️',
        desc: {
          zh: '看各地精确时间，界面克制，没有多余东西。',
          'zh-TW': '看各地精確時間，介面克制，沒有多餘東西。',
          en: 'Precise local times around the world, with a refreshingly quiet interface.',
          ja: '世界各地の正確な時刻。余計なものがなく静か。',
          ko: '전 세계 정확한 시간. 군더더기 없는 화면.',
          fr: 'L’heure précise partout dans le monde, dans une interface sobre.'
        }
      },
      {
        url: 'https://fast.com',
        title: 'Fast.com',
        icon: 'https://fast.com/assets/favicons/favicon-96x96.png',
        emoji: '⚡',
        desc: {
          zh: 'Netflix 的测速页，只有一个数字，最省事。',
          'zh-TW': 'Netflix 的測速頁，只有一個數字，最省事。',
          en: 'Netflix’s speed test: one number, nothing else. The least fuss.',
          ja: 'Netflixの速度測定。数字ひとつだけ、一番手軽。',
          ko: 'Netflix 속도 측정. 숫자 하나뿐이라 가장 간단해요.',
          fr: 'Le test de débit Netflix : un seul chiffre, sans chichis.'
        }
      },
      {
        url: 'https://mermaid.live',
        title: 'Mermaid Live',
        icon: 'https://mermaid.live/favicon.ico',
        emoji: '🧜',
        desc: {
          zh: '用文字画流程图和时序图，改一行就能重画。',
          'zh-TW': '用文字畫流程圖和時序圖，改一行就能重畫。',
          en: 'Draw flowcharts and sequence diagrams from text—edit a line, redraw.',
          ja: 'テキストでフローチャートやシーケンス図を描く。1行直せば描き直し。',
          ko: '텍스트로 순서도와 시퀀스 다이어그램을 그려요. 한 줄 고치면 다시 그려져요.',
          fr: 'Des diagrammes à partir de texte : modifiez une ligne, redessinez.'
        }
      },
      {
        url: 'https://www.base64decode.org',
        title: 'Base64 Decode',
        icon: 'https://www.base64decode.org/favicon.ico',
        emoji: '🔡',
        desc: {
          zh: 'Base64 编码解码，粘进去直接出结果。',
          'zh-TW': 'Base64 編碼解碼，貼進去直接出結果。',
          en: 'Base64 encode and decode, straight from paste to result.',
          ja: 'Base64のエンコード・デコード。貼ればすぐ結果。',
          ko: 'Base64 인코딩과 디코딩. 붙여 넣으면 바로 결과.',
          fr: 'Encodage et décodage Base64, du collage au résultat.'
        }
      },
      {
        url: 'https://gchq.github.io/CyberChef',
        title: 'CyberChef',
        icon: 'https://gchq.github.io/CyberChef/assets/aecc661b69309290f600.ico',
        emoji: '👨‍🍳',
        desc: {
          zh: '把编码、加密、解压这些操作串成一条流水线，处理数据很爽。',
          'zh-TW': '把編碼、加密、解壓這些操作串成一條流水線，處理資料很順。',
          en: 'Chain encoding, encryption, and decompression into one data pipeline.',
          ja: 'エンコード・暗号化・解凍をつないで一本の処理に。',
          ko: '인코딩, 암호화, 압축 해제를 하나의 파이프라인으로.',
          fr: 'Enchaînez encodage, chiffrement et décompression dans un pipeline.'
        }
      },
      {
        url: 'https://jsoncrack.com',
        title: 'JSON Crack',
        icon: 'https://jsoncrack.com/favicon.ico',
        emoji: '🌿',
        desc: {
          zh: '把 JSON 变成树状图，结构复杂时一眼看清层级。',
          'zh-TW': '把 JSON 變成樹狀圖，結構複雜時一眼看清層級。',
          en: 'Turn JSON into a tree view so complex structures are easy to read.',
          ja: 'JSONをツリー表示。複雑な構造も一目で把握。',
          ko: 'JSON을 트리로 보여줘 복잡한 구조를 한눈에.',
          fr: 'Transformez du JSON en arbre pour lire les structures complexes.'
        }
      },
      {
        url: 'https://colorhunt.co',
        title: 'Color Hunt',
        icon: 'https://colorhunt.co/img/colorhunt-favicon.svg?2',
        emoji: '🎨',
        desc: {
          zh: '现成的配色方案，挑一组直接抄，做页面很快。',
          'zh-TW': '現成的配色方案，挑一組直接抄，做頁面很快。',
          en: 'Ready-made color palettes: pick one and start building.',
          ja: '既存の配色パレット。選んですぐ使える。',
          ko: '바로 쓸 수 있는 색상 팔레트. 골라서 적용해요.',
          fr: 'Des palettes prêtes à l’emploi : choisissez et construisez.'
        }
      },
      {
        url: 'https://www.random.org',
        title: 'Random.org',
        icon: 'https://www.random.org/favicon.ico',
        emoji: '🎲',
        desc: {
          zh: '真随机数生成，抽签、分组、掷骰子都能用。',
          'zh-TW': '真隨機數生成，抽籤、分組、擲骰子都能用。',
          en: 'True random numbers for draws, teams, and dice.',
          ja: '真の乱数生成。抽選・チーム分け・サイコロに。',
          ko: '진짜 난수 생성. 추첨, 팀 나누기, 주사위에.',
          fr: 'De vrais nombres aléatoires pour tirages, équipes et dés.'
        }
      },
      {
        url: 'https://bitwarden.com',
        title: 'Bitwarden',
        icon: 'https://bitwarden.com/favicon.ico',
        emoji: '🔑',
        desc: {
          zh: '开源密码管理器，免费版够用，跨设备同步。',
          'zh-TW': '開源密碼管理器，免費版夠用，跨裝置同步。',
          en: 'An open-source password manager with a capable free tier and sync.',
          ja: 'オープンソースのパスワード管理。無料版で十分、端末間同期も。',
          ko: '오픈소스 비밀번호 관리자. 무료 버전으로 충분하고 기기 간 동기화.',
          fr: 'Un gestionnaire de mots de passe open source, gratuit et synchronisé.'
        }
      },
      {
        url: 'https://www.epochconverter.com',
        title: 'Epoch Converter',
        icon: 'https://www.epochconverter.com/favicon.ico',
        emoji: '⏱️',
        desc: {
          zh: '时间戳和日期互转，调接口时随手用。',
          'zh-TW': '時間戳和日期互轉，調接口時隨手用。',
          en: 'Convert between timestamps and dates—handy when working with APIs.',
          ja: 'タイムスタンプと日付の相互変換。APIを触るときに。',
          ko: '타임스탬프와 날짜 상호 변환. API 다룰 때 편해요.',
          fr: 'Convertissez timestamps et dates, pratique avec les API.'
        }
      },
      {
        url: 'https://temp-mail.org',
        title: 'Temp Mail',
        icon: 'https://temp-mail.org/favicon.ico',
        emoji: '📧',
        desc: {
          zh: '临时邮箱，注册小网站时用来接验证码。',
          'zh-TW': '臨時信箱，註冊小網站時用來接驗證碼。',
          en: 'A temporary inbox for verification codes on small sites.',
          ja: '一時メール。小さいサイトの認証コード受け取りに。',
          ko: '임시 이메일. 작은 사이트 가입할 때 인증 코드를 받아요.',
          fr: 'Une boîte temporaire pour les codes de vérification.'
        }
      }
    ],

    links: [
      {
        url: 'https://space.bilibili.com/3546945826187941',
        title: 'Bilibili',
        icon: 'https://www.bilibili.com/favicon.ico',
        emoji: '📺',
        desc: {
          zh: '偶尔发点视频，主要用来刷。',
          'zh-TW': '偶爾發點影片，主要用來刷。',
          en: 'I post the occasional video here, but mostly I watch.',
          ja: 'たまに動画を投稿。基本は見る専門。',
          ko: '가끔 영상을 올리지만 주로 보기만 해요.',
          fr: 'Je publie une vidéo de temps en temps, mais surtout je regarde.'
        }
      },
      {
        url: 'https://github.com/curious-guoguo',
        title: 'GitHub',
        icon: 'https://github.com/favicon.ico',
        emoji: '🐙',
        desc: {
          zh: '代码都放在这里，主页源码也在。',
          'zh-TW': '程式碼都放在這裡，主頁原始碼也在。',
          en: 'All my code lives here, including this site.',
          ja: 'コードはここ。このサイトのソースも。',
          ko: '코드는 여기에. 이 사이트 소스도 있어요.',
          fr: 'Tout mon code est ici, y compris ce site.'
        }
      }
    ]
  }
};

/* 读起来更顺的接口：按 key 取当前语言，缺就退回中文 */
function t(key) {
  const lang = currentLang || 'zh';
  const dict = I18N[lang] || I18N.zh;
  return (dict && dict[key]) || I18N.zh[key] || key;
}

/* ---------- 2. 语言 ---------- */
const LANGS = ['zh', 'zh-TW', 'en', 'ja', 'ko', 'fr'];
const LANG_LABEL = { zh: '简体中文', 'zh-TW': '繁體中文', en: 'English', ja: '日本語', ko: '한국어', fr: 'Français' };

let currentLang = (() => {
  try {
    const saved = localStorage.getItem('site_lang');
    if (saved && LANGS.includes(saved)) return saved;
    const nav = (navigator.language || 'zh').toLowerCase();
    if (nav.startsWith('zh-tw') || nav.startsWith('zh-hk')) return 'zh-TW';
    if (nav.startsWith('zh')) return 'zh';
    if (nav.startsWith('en')) return 'en';
    if (nav.startsWith('ja')) return 'ja';
    if (nav.startsWith('ko')) return 'ko';
    if (nav.startsWith('fr')) return 'fr';
  } catch (_) {}
  return 'zh';
})();

const I18N = {
  zh: {
    nav_home: '首页', nav_about: '关于', nav_arcade: '游乐场', nav_tools: '百宝箱', nav_links: '友情链接', nav_guestbook: '留言板', nav_poll: '投票', nav_hidden: '隐藏关',
    hero_hi: 'H I',
    hero_sub: '写代码 · 打游戏 · 折腾各种东西',
    hero_tag: '这里一共有 {n} 个站点，合计 {m} 个',
    about_title: '关于我',
    about_lead: '一个喜欢写代码、打游戏、折腾各种东西的人。这个站点是我用来记录和分享的地方。',
    about_body: '平时会写一些前端代码，做一些小工具，也会玩一些网页游戏。喜欢把东西做得干净、好用，不喜欢花里胡哨的装饰。',
    about_quote: '把复杂留给自己，把简单留给别人。',
    arcade_title: '游乐场',
    arcade_lead: '一些可以随手打开、不用下载的网页游戏。',
    tools_title: '百宝箱',
    tools_lead: '写代码、做图、处理文件时会用到的工具。',
    links_title: '友情链接',
    links_lead: '常去的几个地方。',
    footer: '© 2026 curious-guoguo. 用 HTML / CSS / JS 手写，没有框架。',
    search_placeholder: '搜索站点…',
    search_none: '没有匹配的站点',
    empty_hint: '还没有内容',
    hidden_title: '隐藏关',
    hidden_lead: '你找到了。这里没有别的东西了，真的。',
    hidden_hint: '试试键盘上的方向键和回车。',
    theme_toggle: '切换主题',
    menu: '菜单',
    close: '关闭',
    copied: '链接已复制',
    guestbook_title: '留言板',
    guestbook_lead: '想说什么就写点什么，不需要登录。',
    guestbook_ph: '写点什么…',
    guestbook_send: '发送',
    guestbook_empty: '还没有留言，来写第一条吧。',
    poll_title: '投票',
    poll_lead: '今天想玩点什么？',
    poll_empty: '投票还没开始。',
    poll_done: '已记录，谢谢投票。'
  },
  'zh-TW': { /* ... */ },
  en: { /* ... */ },
  ja: { /* ... */ },
  ko: { /* ... */ },
  fr: { /* ... */ }
};

/* ---------- 3. 主题 ---------- */
const THEME_KEY = 'site_theme';

function getPreferredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch (_) {}
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
  const btn = document.getElementById('themeToggle');
  if (btn) btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(cur === 'dark' ? 'light' : 'dark');
}

/* ---------- 4. 路由 ---------- */
const SLIDES = ['home', 'about', 'arcade', 'tools', 'links', 'guestbook', 'poll', 'hidden'];

function currentSlide() {
  const h = (location.hash || '#home').replace('#', '');
  return SLIDES.includes(h) ? h : 'home';
}

function renderSlide() {
  const id = currentSlide();
  document.querySelectorAll('.slide').forEach((el) => {
    el.classList.toggle('active', el.id === id);
  });
  if (id === 'arcade' || id === 'tools' || id === 'links') renderCards(id);
  if (id === 'home') renderHomeStats();
}

function renderCards(section) {
  const wrap = document.querySelector('#' + section + ' .cards');
  const list = (SITE_DATA.cards && SITE_DATA.cards[section]) || [];
  if (!wrap) return;
  // 只在空的时候渲染，重复进来不重绘，省得图片闪
  if (wrap.dataset.rendered === '1') return;
  wrap.innerHTML = '';
  const frag = document.createDocumentFragment();
  list.forEach((c) => {
    const a = document.createElement('a');
    a.className = 'link-card';
    a.href = c.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.innerHTML = '<img class="card-favicon" loading="lazy" alt="" src="' + c.icon + '" onerror="this.style.display=\'none\'">' +
      '<div class="card-text"><div class="card-title"></div><div class="card-desc"></div></div>';
    const titleEl = a.querySelector('.card-title');
    titleEl.textContent = c.title;
    const descEl = a.querySelector('.card-desc');
    descEl.textContent = c.desc[currentLang] || c.desc.zh || '';
    frag.appendChild(a);
  });
  wrap.appendChild(frag);
  wrap.dataset.rendered = '1';
}

function renderHomeStats() {
  const total = (SITE_DATA.cards.arcade.length + SITE_DATA.cards.tools.length + SITE_DATA.cards.links.length);
  document.querySelectorAll('[data-count="arcade"]').forEach((el) => { el.textContent = SITE_DATA.cards.arcade.length; });
  document.querySelectorAll('[data-count="tools"]').forEach((el) => { el.textContent = SITE_DATA.cards.tools.length; });
  document.querySelectorAll('[data-count="links"]').forEach((el) => { el.textContent = SITE_DATA.cards.links.length; });
  document.querySelectorAll('[data-count="total"]').forEach((el) => { el.textContent = total; });
}

/* ---------- 5. 启动 ---------- */
function init() {
  applyTheme(getPreferredTheme());
  document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('active', b.dataset.lang === currentLang));
  renderSlide();
  window.addEventListener('hashchange', renderSlide);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

/* =========================================================
   extra-3512.js —— 3.5.12 增量层
   1) 补 14 个站点（游乐场 7 + 百宝箱 7，六语文案齐），
      不动 data.js / extra.js / extra-355.js / extra-356.js /
      extra-357.js / extra-358.js / extra-3510.js / extra-3511.js；
   2) 写入 3.5.12 的全局版本号，交给 extra-355.js 的版本戳同步读取。
   加载顺序：… → extra-3511.js → 本文件 → core.js → app.js。
   3.5.12 · extra-3512.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.12';
window.__SITE_VERSION_DATE = '2026-12-13';

(function applyExtra3512Cards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

  var ARCADE = [
    { title: 'Online Go',
      desc: {
        zh: '在浏览器里下围棋，可以人机、匹配或开房间请朋友，棋谱和复盘工具也一并备好',
        'zh-TW': '在瀏覽器裡下圍棋，可以人機、匹配或開房間請朋友，棋譜和複盤工具也一併備好',
        en: 'Play Go in the browser against the computer, match with others or invite a friend to a private room, with game records and review tools built in',
        ja: 'ブラウザで囲碁。CPU戦、マッチング、友人との個室対局ができ、棋譜と検討ツールも揃っています',
        ko: '브라우저에서 바둑을 둘 수 있어요. 컴퓨터 대국, 매칭, 친구와의 비공개 방은 물론 기보와 복기 도구도 갖춰져 있습니다',
        fr: 'Jouez au go dans le navigateur contre l’ordinateur, en ligne ou dans une salle privée entre amis, avec kifu et outils de révision'
      },
      url: 'https://online-go.com/', icon: 'https://cdn.online-go.com/icons/favicon.ico', iconFallback: '⚫' },
    { title: 'KenKen',
      desc: {
        zh: '把数字填进方格，行、列和粗线框内的算式都要成立，越玩越顺手的算术数独',
        'zh-TW': '把數字填進方格，行、列和粗線框內的算式都要成立，越玩越順手的算術數獨',
        en: 'Fill the grid so every row, column and outlined cage satisfies its arithmetic clue — an arithmetic sudoku that gets smoother with practice',
        ja: 'マスに数字を入れて、行・列・太線の囲みの計算をすべて成立させる、慣れるほど気持ちいい算数スドク',
        ko: '칸에 숫자를 채워 모든 행, 열, 굵은 테두리 안의 계산이 맞도록 만드는 산수 스도쿠. 하면 할수록 손에 익어요',
        fr: 'Remplissez la grille pour que chaque ligne, colonne et cage respecte son opération : un sudoku arithmétique qui devient vite addictif'
      },
      url: 'https://www.kenkenpuzzle.com/', icon: 'https://www.kenkenpuzzle.com/favicon.ico', iconFallback: '🔢' },
    { title: 'Nonograms',
      desc: {
        zh: '根据行列数字涂格子，慢慢显出一幅像素画，卡住时可以用提示，适合安静地磨一局',
        'zh-TW': '根據行列數字塗格子，慢慢顯出一幅像素畫，卡住時可以用提示，適合安靜地磨一局',
        en: 'Fill squares from the row and column clues to reveal a pixel picture; hints are there when you get stuck, perfect for a quiet session',
        ja: '行と列の数字を手がかりにマスを塗り、隠れたピクセル画を完成させる。詰まったらヒントも使える、静かに遊べるパズル',
        ko: '행과 열의 숫자 단서에 맞춰 칸을 채우면 픽셀 그림이 나타나요. 막히면 힌트도 쓸 수 있어 조용히 즐기기 좋습니다',
        fr: 'Noircissez les cases d’après les indices des lignes et colonnes pour révéler une image en pixels ; des aides sont là en cas de blocage'
      },
      url: 'https://www.puzzle-nonograms.com/', icon: 'https://d3lj2s469wtjp0.cloudfront.net/art/ico/puzzle-nonograms.ico', iconFallback: '🧩' },
    { title: 'Word Search',
      desc: {
        zh: '从字母堆里找出藏起来的单词，主题很多，可以按难度挑，也可以自己出题打印',
        'zh-TW': '從字母堆裡找出藏起來的單詞，主題很多，可以按難度挑，也可以自己出題列印',
        en: 'Find hidden words in a grid of letters, with plenty of themes and difficulty levels, or make your own puzzle to print',
        ja: '文字のグリッドから隠れた単語を探すパズル。テーマと難易度が豊富で、自分で作って印刷もできます',
        ko: '글자 그리드에서 숨은 단어를 찾는 퍼즐. 다양한 주제와 난이도가 있고 직접 만들어 인쇄할 수도 있어요',
        fr: 'Retrouvez des mots cachés dans une grille de lettres, avec de nombreux thèmes et niveaux, ou créez votre propre grille à imprimer'
      },
      url: 'https://thewordsearch.com/', icon: 'https://thewordsearch.com/ico192.png', iconFallback: '🔤' },
    { title: 'Flexbox Froggy',
      desc: {
        zh: '写几行 CSS 把青蛙送回荷叶，关卡从 justify-content 一路教到 flex-wrap，边玩边记住布局',
        'zh-TW': '寫幾行 CSS 把青蛙送回荷葉，關卡從 justify-content 一路教到 flex-wrap，邊玩邊記住布局',
        en: 'Write a few lines of CSS to guide each frog to its lily pad; the levels teach justify-content through flex-wrap while you play',
        ja: 'CSSを数行書いてカエルを睡蓮の葉へ。justify-content から flex-wrap まで、遊びながらレイアウトが身につく',
        ko: 'CSS 몇 줄로 개구리를 연잎까지 보내세요. justify-content부터 flex-wrap까지 놀면서 배우는 레이아웃 게임',
        fr: 'Écrivez quelques lignes de CSS pour guider chaque grenouille vers son nénuphar ; les niveaux enseignent justify-content et flex-wrap'
      },
      url: 'https://flexboxfroggy.com/', icon: 'https://flexboxfroggy.com/favicon.ico', iconFallback: '🐸' },
    { title: 'CSS Battle',
      desc: {
        zh: '给一张目标图，用尽量短的 CSS 复刻它，每天有新题，也能看别人的解法找灵感',
        'zh-TW': '給一張目標圖，用盡量短的 CSS 復刻它，每天有新題，也能看別人的解法找靈感',
        en: 'Recreate a target image with the shortest CSS you can, with a fresh daily challenge and other players’ solutions for inspiration',
        ja: 'お題の画像をできるだけ短いCSSで再現する腕試し。毎日新しい課題が出て、他の人の解答も参考にできる',
        ko: '목표 이미지를 최대한 짧은 CSS로 재현하는 게임. 매일 새 문제가 나오고 다른 사람의 풀이도 참고할 수 있어요',
        fr: 'Reproduisez une image cible avec le CSS le plus court possible ; un défi quotidien et les solutions des autres pour s’inspirer'
      },
      url: 'https://cssbattle.dev/', icon: 'https://cssbattle.dev/images/logo-square.png', iconFallback: '🎯' },
    { title: 'Set with Friends',
      desc: {
        zh: '翻牌找三张「全一样或全不一样」的 Set，可以自己练，也可以开房间和朋友比谁先喊',
        'zh-TW': '翻牌找三張「全一樣或全不一樣」的 Set，可以自己練，也可以開房間和朋友比誰先喊',
        en: 'Flip cards to find three that are all alike or all different in every attribute; practice alone or open a room and race your friends',
        ja: '3枚のカードの属性が「すべて同じ」か「すべて違う」組み合わせを探す Set。一人で練習も、部屋を作って友達と勝負もできる',
        ko: '카드 세 장의 속성이 모두 같거나 모두 다른 조합을 찾는 Set 게임. 혼자 연습하거나 방을 만들어 친구와 겨룰 수 있어요',
        fr: 'Retournez des cartes pour trouver trois symboles tous identiques ou tous différents ; entraînez-vous seul ou défiez vos amis'
      },
      url: 'https://setwithfriends.com/', icon: 'https://setwithfriends.com/favicon.ico', iconFallback: '🃏' }
  ];

  var TOOLS = [
    { title: 'CSS Grid Generator',
      desc: {
        zh: '拖一拖就生成 CSS Grid 代码，行列、间距和命名区域都能调，拿来起布局很快',
        'zh-TW': '拖一拖就生成 CSS Grid 程式碼，行列、間距和命名區域都能調，拿來起布局很快',
        en: 'Drag out rows, columns, gaps and named areas to generate CSS Grid code — a quick start for a new layout',
        ja: '行・列・すき間・名前付きエリアをドラッグするだけで CSS Grid のコードを生成。レイアウトの下書きに便利',
        ko: '행, 열, 간격, 이름 붙인 영역을 끌어서 조정하면 CSS Grid 코드가 바로 생성돼요. 새 레이아웃을 빠르게 시작하기 좋아요',
        fr: 'Dessinez lignes, colonnes, espacements et zones nommées pour générer du CSS Grid : un bon départ pour une nouvelle mise en page'
      },
      url: 'https://cssgrid-generator.netlify.app/', icon: 'https://cssgrid-generator.netlify.app/favicon.ico', iconFallback: '▦' },
    { title: 'VisuAlgo',
      desc: {
        zh: '把排序、链表、图算法一步步放慢给你看，旁边就是复杂度说明，学数据结构时很直观',
        'zh-TW': '把排序、鏈表、圖算法一步步放慢給你看，旁邊就是複雜度說明，學資料結構時很直觀',
        en: 'Watch sorting, linked lists and graph algorithms run step by step, with complexity notes beside each visualization — great for data-structures study',
        ja: 'ソート、連結リスト、グラフ探索などを一歩ずつアニメーションで確認。計算量の説明も並び、データ構造の勉強に役立つ',
        ko: '정렬, 연결 리스트, 그래프 알고리즘을 단계별로 보여 주고 복잡도 설명도 함께 제공해 자료구조 공부에 좋아요',
        fr: 'Visualisez tris, listes chaînées et algorithmes de graphes pas à pas, avec les complexités à côté : idéal pour apprendre les structures de données'
      },
      url: 'https://visualgo.net/en', icon: 'https://visualgo.net/img/favicon.png', iconFallback: '📊' },
    { title: 'ExplainShell',
      desc: {
        zh: '把一长串 Linux 命令粘进去，它会按参数拆开并贴上对应的帮助说明，不用再翻 man',
        'zh-TW': '把一長串 Linux 指令貼進去，它會按參數拆開並貼上對應的說明，不用再翻 man',
        en: 'Paste a long Linux command and it splits every argument, matching each one to its help text so you do not have to dig through man pages',
        ja: '長いLinuxコマンドを貼ると、引数ごとに分解して該当するヘルプを表示。manを開かずに意味を確認できる',
        ko: '긴 Linux 명령을 붙여 넣으면 각 인수를 나눠 해당 도움말을 붙여 줘요. man 페이지를 뒤지지 않아도 됩니다',
        fr: 'Collez une longue commande Linux : chaque argument est séparé et associé à son aide, sans avoir à fouiller les pages man'
      },
      url: 'https://explainshell.com/', icon: 'https://explainshell.com/favicon.ico', iconFallback: '💻' },
    { title: 'DB Fiddle',
      desc: {
        zh: '在浏览器里开一个小数据库，粘 SQL 就能跑，建表、查询和分享结果都不用装环境',
        'zh-TW': '在瀏覽器裡開一個小資料庫，貼 SQL 就能跑，建表、查詢和分享結果都不用裝環境',
        en: 'Spin up a small SQL database in the browser, paste a query and run it; create tables, inspect results and share them without installing anything',
        ja: 'ブラウザに小さなSQLデータベースを用意して、貼り付けたクエリを実行。テーブル作成も結果共有も環境構築なしで',
        ko: '브라우저에서 작은 SQL 데이터베이스를 열고 쿼리를 붙여 실행하세요. 테이블 생성, 결과 확인, 공유까지 설치 없이 가능해요',
        fr: 'Lancez une petite base SQL dans le navigateur, collez une requête et exécutez-la ; créez des tables et partagez les résultats sans rien installer'
      },
      url: 'https://www.db-fiddle.com/', icon: 'https://www.db-fiddle.com/favicon-6635402a3303ac57684bc213470570fe.png', iconFallback: '🗄️' },
    { title: 'Shields.io',
      desc: {
        zh: '给 README 生成各种小徽章，版本、构建状态、许可证都能拼，复制一段 Markdown 就能用',
        'zh-TW': '給 README 生成各種小徽章，版本、建置狀態、授權都能拼，複製一段 Markdown 就能用',
        en: 'Generate small README badges for version, build status, license and more, then copy a snippet of Markdown and drop it in',
        ja: 'README用の小さなバッジを生成。バージョン、ビルド状況、ライセンスなどを組み合わせ、Markdownをコピーするだけ',
        ko: 'README에 넣을 작은 배지를 만들어요. 버전, 빌드 상태, 라이선스 등을 조합해 Markdown 한 줄로 복사할 수 있어요',
        fr: 'Générez de petits badges pour un README — version, état du build, licence — puis copiez le Markdown correspondant'
      },
      url: 'https://shields.io/', icon: 'https://shields.io/img/favicon.ico', iconFallback: '🛡️' },
    { title: 'Bundlephobia',
      desc: {
        zh: '装一个 npm 包之前先查它多大、压完多大、下载要多久，避免给项目塞进一头大象',
        'zh-TW': '裝一個 npm 套件之前先查它多大、壓完多大、下載要多久，避免給專案塞進一頭大象',
        en: 'Check an npm package’s size, minified and gzipped weight and download time before adding it, so you do not ship an elephant',
        ja: 'npmパッケージを入れる前に、サイズ・圧縮後・ダウンロード時間を確認。プロジェクトに象を招き入れないために',
        ko: 'npm 패키지를 설치하기 전에 원본 크기, 압축 크기, 다운로드 시간을 확인해 프로젝트에 코끼리를 들이지 마세요',
        fr: 'Vérifiez la taille, le poids minifié/gzip et le temps de téléchargement d’un paquet npm avant de l’ajouter, pour éviter l’éléphant'
      },
      url: 'https://bundlephobia.com/', icon: 'https://bundlephobia.com/favicon-32x32.png?l=4', iconFallback: '📦' },
    { title: 'Security Headers',
      desc: {
        zh: '输入网址就能看到响应头里的安全项，缺了哪条、该怎么补都列清楚，适合上线前自查',
        'zh-TW': '輸入網址就能看到回應標頭裡的安全項，缺了哪條、該怎麼補都列清楚，適合上線前自查',
        en: 'Enter a URL to see which security headers are present, which are missing and how to fix them — a quick pre-launch check',
        ja: 'URLを入れるだけで、セキュリティヘッダーの有無と不足分・設定方法を一覧表示。公開前のチェックに',
        ko: 'URL을 입력하면 보안 헤더가 있는지, 빠진 것은 무엇이며 어떻게 보완할지 보여 줘요. 배포 전 점검에 좋아요',
        fr: 'Saisissez une URL pour voir quels en-têtes de sécurité sont présents, lesquels manquent et comment les corriger avant mise en ligne'
      },
      url: 'https://securityheaders.com/', icon: 'https://securityheaders.com/images/favicon.ico', iconFallback: '🔒' }
  ];

  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
  if (D.cards.tools) D.cards.tools = D.cards.tools.concat(TOOLS);
})();

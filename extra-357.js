/* =========================================================
   extra-357.js —— 3.5.7 增量层 + 3.5.8 版本戳
   1) 补 13 个站点（游乐场 6 + 百宝箱 7，六语文案齐），
      不动 data.js / extra.js / extra-355.js / extra-356.js；
      回退时删掉 index.html 里这一行即可。
   2) 写入当前补丁版本 3.5.8 的全局版本号，交给 extra-355.js 的版本戳同步读取。
   加载顺序：data.js → extra.js → extra-355.js → extra-356.js → 本文件 → core.js → app.js。
   3.5.8 · extra-357.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.8';
window.__SITE_VERSION_DATE = '2026-12-13';

(function applyExtra357Cards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

  var ARCADE = [
    { title: 'Little Alchemy 2',
      desc: {
        zh: '从四种基本元素开始，两两相合，慢慢合成动物、工具和整个小世界',
        'zh-TW': '從四種基本元素開始，兩兩相合，慢慢合成動物、工具和整個小世界',
        en: 'Start with four basic elements, combine them in pairs and build animals, tools and a tiny world',
        ja: '4つの基本元素から始め、2つずつ組み合わせて動物や道具、小さな世界まで作る',
        ko: '네 가지 기본 원소에서 시작해 둘씩 합치며 동물, 도구, 작은 세계까지 만드는 게임',
        fr: 'Partez de quatre éléments, combinez-les deux par deux et bâtissez animaux, outils et tout un petit monde'
      },
      url: 'https://littlealchemy2.com/', icon: 'https://littlealchemy2.com/static/img/icon-196x196.png', iconFallback: '⚗️' },
    { title: 'Nerdle',
      desc: {
        zh: '数字版猜词，每天一道算式，猜错会告诉你哪些格子对、哪些位置不对',
        'zh-TW': '數字版猜詞，每天一道算式，猜錯會告訴你哪些格子對、哪些位置不對',
        en: 'Wordle for equations: one daily sum, with green and yellow clues for digits and operators',
        ja: '数字版Wordle。毎日ひとつの式を当て、桁と記号の位置をヒントに絞る',
        ko: '숫자판 워들. 매일 하나의 수식을 맞히고 숫자와 연산자 위치 힌트를 받는 게임',
        fr: 'Le Wordle des équations : une opération par jour, avec indices verts et jaunes sur chiffres et signes'
      },
      url: 'https://nerdlegame.com/', icon: 'https://nerdlegame.com/favicon.png?002', iconFallback: '🔢' },
    { title: 'Skribbl.io',
      desc: {
        zh: '你画我猜的经典网页版，开个房间拉朋友，或者直接进公开房凑一桌',
        'zh-TW': '你畫我猜的經典網頁版，開個房間拉朋友，或者直接進公開房湊一桌',
        en: 'The classic draw-and-guess game: open a private room with friends or join a public one',
        ja: '定番のお絵かき当てゲーム。友達と部屋を作るか、公開部屋にそのまま参加',
        ko: '클래식 그림 맞히기 게임. 친구와 방을 만들거나 공개 방에 바로 참가',
        fr: 'Le classique du dessin deviné : créez un salon privé ou rejoignez une partie publique'
      },
      url: 'https://skribbl.io/', icon: 'https://skribbl.io/favicon.png', iconFallback: '🖍️' },
    { title: 'Miniclip',
      desc: {
        zh: '老牌小游戏门户，台球、赛车、体育和休闲小游戏都收在一起，点开就能玩',
        'zh-TW': '老牌小遊戲入口，撞球、賽車、體育和休閒小遊戲都收在一起，點開就能玩',
        en: 'A long-running casual game portal with pool, racing, sports and quick browser games',
        ja: '老舗のカジュアルゲームポータル。ビリヤード、レース、スポーツ、短時間ゲームが揃う',
        ko: '오래된 캐주얼 게임 포털. 당구, 레이싱, 스포츠, 짧은 브라우저 게임이 한곳에',
        fr: 'Un portail de jeux casual de longue date : billard, course, sport et petits jeux navigateur'
      },
      url: 'https://www.miniclip.com/', icon: 'https://www.miniclip.com/favicon/favicon-32x32.png', iconFallback: '🎱' },
    { title: 'Mope.io',
      desc: {
        zh: '从一只小动物开始，喝水吃东西慢慢进化，别被更大的玩家一口吞掉',
        'zh-TW': '從一隻小動物開始，喝水吃東西慢慢進化，別被更大的玩家一口吞掉',
        en: 'Start as a tiny animal, eat and evolve while avoiding players big enough to swallow you',
        ja: '小さな動物から始め、食べて進化。自分より大きなプレイヤーに飲み込まれないように',
        ko: '작은 동물로 시작해 먹고 진화하며, 나를 삼킬 수 있는 큰 플레이어를 피하는 게임',
        fr: 'Commencez petit animal, mangez et évoluez en évitant les joueurs assez gros pour vous avaler'
      },
      url: 'https://mope.io/', icon: 'https://mope.io/assets/favicon.ico', iconFallback: '🐙' },
    { title: 'CrazyGames',
      desc: {
        zh: '浏览器游戏大合集，按类型和人数筛一筛，午休或课间随手开一局',
        'zh-TW': '瀏覽器遊戲大合集，按類型和人数篩一篩，午休或課間隨手開一局',
        en: 'A big browser-game library with filters for genre and player count — one quick round anytime',
        ja: 'ブラウザゲームの大型ライブラリ。ジャンルや人数で絞って、休み時間に一局',
        ko: '브라우저 게임 대형 라이브러리. 장르와 인원으로 골라 짬날 때 한 판',
        fr: 'Une grande bibliothèque de jeux navigateur, filtres par genre et nombre de joueurs, pour une partie rapide'
      },
      url: 'https://www.crazygames.com/', icon: 'https://imgs.crazygames.com/crazygames/favicon-2026/touch-icon.png', iconFallback: '🕹️' }
  ];

  var TOOLS = [
    { title: 'JSONLint',
      desc: {
        zh: '粘贴 JSON 就校验，少个逗号、多个括号都会指到出错的那一行',
        'zh-TW': '貼上 JSON 就校驗，少個逗號、多個括號都會指到出錯的那一行',
        en: 'Paste JSON to validate it; a missing comma or extra bracket is pointed out by line',
        ja: 'JSONを貼るだけで検証。カンマ抜けや余分な括弧を行単位で指摘',
        ko: 'JSON을 붙여 넣으면 검사. 빠진 쉼표나 남는 괄호를 줄 단위로 알려 줌',
        fr: 'Collez du JSON pour le valider : virgule manquante ou parenthèse en trop, la ligne est indiquée'
      },
      url: 'https://jsonlint.com/', icon: 'https://jsonlint.com/images/favicon-32x32.png', iconFallback: '🧹' },
    { title: 'CSVJSON',
      desc: {
        zh: 'CSV 和 JSON 互转，表头、分隔符、缩进都能调，整理数据时省一道手工',
        'zh-TW': 'CSV 和 JSON 互轉，表頭、分隔符、縮排都能調，整理資料時省一道手工',
        en: 'Convert CSV to JSON and back, with controls for headers, delimiters and indentation',
        ja: 'CSVとJSONを相互変換。見出し、区切り文字、インデントを調整できる',
        ko: 'CSV와 JSON 상호 변환. 헤더, 구분자, 들여쓰기 조절 가능',
        fr: 'Convertissez CSV et JSON dans les deux sens, avec en-têtes, séparateurs et indentation réglables'
      },
      url: 'https://csvjson.com/csv2json', icon: 'https://csvjson.com/favicon.ico', iconFallback: '📊' },
    { title: 'Lorem Ipsum',
      desc: {
        zh: '排版用的占位文字，段落、字数、是否以句子开头都能选，预览版式很方便',
        'zh-TW': '排版用的佔位文字，段落、字數、是否以句子開頭都能選，預覽版式很方便',
        en: 'Placeholder text for layouts, with controls for paragraphs, length and sentence starts',
        ja: 'レイアウト用のダミーテキスト。段落数、文字数、文の始まり方を選べる',
        ko: '레이아웃용 자리표시자 텍스트. 문단, 길이, 문장 시작 여부를 선택',
        fr: 'Du texte de remplissage pour vos maquettes, avec paragraphes, longueur et débuts de phrase réglables'
      },
      url: 'https://www.lipsum.com/', icon: 'https://www.lipsum.com/favicon.ico', iconFallback: '📝' },
    { title: 'QR Code Monkey',
      desc: {
        zh: '免费生成二维码，网址、文字、名片都行，颜色和中间的小图标也能换',
        'zh-TW': '免費生成 QR Code，網址、文字、名片都行，顏色和中間的小圖示也能換',
        en: 'Free QR codes for links, text or contact cards, with custom colours and a centre logo',
        ja: 'URL、テキスト、連絡先のQRコードを無料生成。色と中央のロゴも変えられる',
        ko: '링크, 텍스트, 연락처용 QR 코드를 무료 생성. 색과 가운데 로고도 변경',
        fr: 'Générez gratuitement des QR codes pour liens, textes ou contacts, avec couleurs et logo central'
      },
      url: 'https://www.qrcode-monkey.com/', icon: 'https://www.qrcode-monkey.com/favicon.ico', iconFallback: '🔳' },
    { title: 'Crontab.guru',
      desc: {
        zh: '写 cron 表达式时用它对照，什么时候跑、下一次触发是什么时候，一眼就能看懂',
        'zh-TW': '寫 cron 表達式時用它對照，什麼時候跑、下一次觸發是什麼時候，一眼就能看懂',
        en: 'A readable cron helper: check when a schedule runs and when its next trigger is',
        ja: 'cron式の意味を確認。いつ動くか、次はいつ動くかを読みやすく表示',
        ko: 'cron 표현식을 읽기 쉽게 확인. 언제 실행되고 다음 트리거가 언제인지 표시',
        fr: 'Un aide-mémoire cron lisible : quand la tâche tourne et quand aura lieu le prochain déclenchement'
      },
      url: 'https://crontab.guru/', icon: 'https://crontab.guru/favicon.ico', iconFallback: '⏰' },
    { title: 'Symbl',
      desc: {
        zh: '按分类查 Unicode 符号和特殊字符，复制前还能看到名称与编码',
        'zh-TW': '按分類查 Unicode 符號和特殊字元，複製前還能看到名稱與編碼',
        en: 'Browse Unicode symbols by category, with names and code points before you copy',
        ja: 'カテゴリ別にUnicode記号を検索。コピー前に名前とコードポイントも確認',
        ko: '카테고리별 유니코드 기호 찾기. 복사 전에 이름과 코드 포인트 확인',
        fr: 'Parcourez les symboles Unicode par catégorie, avec noms et points de code avant de copier'
      },
      url: 'https://symbl.cc/', icon: 'https://symbl.cc/favicon.ico', iconFallback: '🔣' },
    { title: 'Wormhole',
      desc: {
        zh: '传大文件不用登录，上传后给一个短链接和密码，到期自动销毁',
        'zh-TW': '傳大檔案不用登入，上傳後給一個短連結和密碼，到期自動銷毀',
        en: 'Send big files without an account: share a short link and password, then it expires',
        ja: '大きなファイルをアカウントなしで送信。短いリンクとパスワードを共有し、期限付きで消える',
        ko: '계정 없이 큰 파일 전송. 짧은 링크와 비밀번호를 공유하고 만료되면 사라짐',
        fr: 'Envoyez de gros fichiers sans compte : un lien court et un mot de passe, puis expiration'
      },
      url: 'https://wormhole.app/', icon: 'https://wormhole.app/favicon-32x32.png', iconFallback: '📦' }
  ];

  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
  if (D.cards.tools) D.cards.tools = D.cards.tools.concat(TOOLS);
})();

/* =========================================================
   extra-3511.js —— 3.5.11 增量层
   1) 补 14 个站点（游乐场 7 + 百宝箱 7，六语文案齐），
      不动 data.js / extra.js / extra-355.js / extra-356.js /
      extra-357.js / extra-358.js / extra-3510.js；
   2) 写入 3.5.11 的全局版本号，交给 extra-355.js 的版本戳同步读取。
   加载顺序：… → extra-3510.js → 本文件 → core.js → app.js。
   3.5.11 · extra-3511.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.11';
window.__SITE_VERSION_DATE = '2026-12-13';

(function applyExtra3511Cards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

  var ARCADE = [
    { title: 'Mahjong Soul',
      desc: {
        zh: '日式立直麻将，匹配真人或打段位，牌桌和角色都很精致，注册后直接开桌',
        'zh-TW': '日式立直麻將，匹配真人或打段位，牌桌和角色都很精緻，註冊後直接開桌',
        en: 'Japanese riichi mahjong with ranked matches and polished tables; sign in and join a game in the browser',
        ja: '日本のリーチ麻雀。ランク戦やフリー対局をブラウザで。アカウント登録後すぐ卓に着ける',
        ko: '일본식 리치 마작. 랭크전과 자유 대국을 브라우저에서 즐기고, 가입 후 바로 탁자에 앉을 수 있어요',
        fr: 'Mahjong riichi japonais avec parties classées et tables soignées ; créez un compte et jouez dans le navigateur'
      },
      url: 'https://mahjongsoul.yo-star.com/', icon: 'https://webusstatic.yo-star.com/mahjongsoul_us_web/mainsite/prod/favicon.ico', iconFallback: '🀄' },
    { title: 'Wordle Unlimited',
      desc: {
        zh: '不限次数玩 Wordle，猜完一局立刻开下一局，也可以自己出题分享给朋友',
        'zh-TW': '不限次數玩 Wordle，猜完一局立刻開下一局，也可以自己出題分享給朋友',
        en: 'Play Wordle as many times as you like, start a new round instantly, or create a puzzle to share',
        ja: 'Wordleを何度でも。1局終わったらすぐ次へ、自分でお題を作って共有もできる',
        ko: 'Wordle를 횟수 제한 없이. 한 판이 끝나면 바로 다음 판을 시작하고, 직접 문제를 만들어 공유할 수도 있어요',
        fr: 'Jouez à Wordle sans limite, enchaînez les parties ou créez une grille à partager'
      },
      url: 'https://wordleunlimited.org/', icon: 'https://wordleunlimited.org/images/wordle_logo_32x32.png', iconFallback: '🟩' },
    { title: 'Quordle',
      desc: {
        zh: '一屏四个单词同时猜，每次输入要兼顾四块棋盘，错一步四边都受影响',
        'zh-TW': '一屏四個單詞同時猜，每次輸入要兼顧四塊棋盤，錯一步四邊都受影響',
        en: 'Guess four words at once: every guess lands on all four boards, so one bad word hurts everywhere',
        ja: '4つの単語を同時に推理。1回の入力が4つの盤面すべてに入るので、外すと全部に響く',
        ko: '네 단어를 동시에 맞히는 게임. 한 번 입력이 네 판 모두에 적용되어 실수하면 전부 영향을 받아요',
        fr: 'Devinez quatre mots à la fois : chaque essai s’applique aux quatre grilles, une erreur se paie partout'
      },
      url: 'https://www.merriam-webster.com/games/quordle/', icon: 'https://www.merriam-webster.com/games/quordle/favicon-192.png', iconFallback: '🟨' },
    { title: 'Puzzmo',
      desc: {
        zh: '每天一组不同形状的轻量解谜，填字、拼图、逻辑题轮着来，适合通勤时玩一局',
        'zh-TW': '每天一組不同形狀的輕量解謎，填字、拼圖、邏輯題輪著來，適合通勤時玩一局',
        en: 'A daily set of lightweight puzzles — word grids, logic games and more — good for a commute-sized session',
        ja: '毎日少しずつ変わる軽めのパズル。言葉遊びやロジック問題を、通勤時間に1局どうぞ',
        ko: '매일 조금씩 다른 가벼운 퍼즐 세트. 단어 퍼즐, 논리 게임 등을 출퇴근길에 한 판 하기 좋아요',
        fr: 'Une série quotidienne de puzzles légers — grilles de mots, jeux de logique et plus — parfaite pour un trajet'
      },
      url: 'https://www.puzzmo.com/', icon: 'https://www.puzzmo.com/favicon-16.png', iconFallback: '🧩' },
    { title: 'Tabletopia',
      desc: {
        zh: '在浏览器里开一桌桌游，国际象棋、卡牌和策略游戏都有，支持邀请朋友远程同桌',
        'zh-TW': '在瀏覽器裡開一桌桌遊，國際象棋、卡牌和策略遊戲都有，支援邀請朋友遠端同桌',
        en: 'Set up a virtual board-game table in the browser, from chess and card games to strategy titles, and invite friends',
        ja: 'ブラウザでボードゲームの卓を開ける。チェス、カード、戦略ゲームなどがあり、友達を招待して遊べる',
        ko: '브라우저에서 보드게임 탁자를 열 수 있어요. 체스, 카드, 전략 게임 등이 있고 친구를 초대해 함께 즐길 수 있습니다',
        fr: 'Ouvrez une table de jeu de société dans le navigateur, du jeu de cartes aux jeux de stratégie, et invitez vos amis'
      },
      url: 'https://tabletopia.com/', icon: 'https://f.tabletopia.com/assets/portal/static/16/content/images/favicon.png', iconFallback: '🎲' },
    { title: 'Melvor Idle',
      desc: {
        zh: '把刷技能、钓鱼、锻造和战斗都做成放置玩法，关掉页面也会继续积累，适合挂机',
        'zh-TW': '把刷技能、釣魚、鍛造和戰鬥都做成放置玩法，關掉頁面也會繼續累積，適合掛機',
        en: 'An idle RPG that turns skilling, fishing, smithing and combat into background progress, even when the tab is closed',
        ja: 'スキル上げ、釣り、鍛冶、戦闘を放置で進めるRPG。タブを閉じても進行が溜まる',
        ko: '스킬, 낚시, 대장장이, 전투를 방치형으로 즐기는 RPG. 탭을 닫아도 진행이 쌓입니다',
        fr: 'Un RPG idle qui fait progresser compétences, pêche, forge et combat en arrière-plan, même onglet fermé'
      },
      url: 'https://www.melvoridle.com/', icon: 'https://www.melvoridle.com/assets/media/favicons/favicon.png', iconFallback: '⚔️' },
    { title: 'A Dark Room',
      desc: {
        zh: '从一间黑屋和一堆火开始，慢慢攒资源、建村庄、往荒野里走，文字很少但很上头',
        'zh-TW': '從一間黑屋和一堆火開始，慢慢攢資源、建村莊、往荒野裡走，文字很少但很上頭',
        en: 'Start with a dark room and a fire, then gather, build a village and head into the wild; minimal text, surprisingly gripping',
        ja: '暗い部屋と焚き火から始まり、資源を集め、村を作り、荒野へ。文字は少ないのに夢中になる',
        ko: '어두운 방과 모닥불에서 시작해 자원을 모으고 마을을 세우며 황야로 나아가는 게임. 글은 적지만 몰입감이 좋아요',
        fr: 'Commencez dans une pièce sombre autour d’un feu, récoltez, bâtissez un village et partez dans la nature ; peu de texte, très prenant'
      },
      url: 'https://adarkroom.doublespeakgames.com/', icon: 'https://adarkroom.doublespeakgames.com/favicon.ico', iconFallback: '🔥' }
  ];

  var TOOLS = [
    { title: 'Cleanup.pictures',
      desc: {
        zh: '涂掉照片里多余的人、文字或杂物，AI 自动补背景，适合快速修图',
        'zh-TW': '塗掉照片裡多餘的人、文字或雜物，AI 自動補背景，適合快速修圖',
        en: 'Brush over people, text or clutter in a photo and let AI fill in the background — quick touch-ups without an editor',
        ja: '写真の余計な人、文字、物を塗るだけでAIが背景を補完。手早いレタッチに',
        ko: '사진에서 불필요한 사람, 글자, 물건을 칠하면 AI가 배경을 채워 줍니다. 빠른 보정에 좋아요',
        fr: 'Masquez personnes, textes ou objets encombrants et laissez l’IA reconstruire le fond, pour une retouche rapide'
      },
      url: 'https://cleanup.pictures/', icon: 'https://cleanup.pictures/favicon.ico', iconFallback: '🩹' },
    { title: 'Animista',
      desc: {
        zh: '挑一个入场、悬停或退出动画，现场调时长和缓动，复制 CSS 就能用',
        'zh-TW': '挑一個入場、懸停或退出動畫，現場調時長和緩動，複製 CSS 就能用',
        en: 'Pick an entrance, hover or exit animation, tune duration and easing live, then copy the CSS',
        ja: '登場・ホバー・退場のアニメーションを選び、時間とイージングを調整してCSSをコピー',
        ko: '등장, 호버, 퇴장 애니메이션을 고르고 시간과 이징을 조절한 뒤 CSS를 복사하세요',
        fr: 'Choisissez une animation d’entrée, de survol ou de sortie, réglez durée et easing, puis copiez le CSS'
      },
      url: 'https://animista.net/', icon: 'https://animista.net/favicon.ico', iconFallback: '🎞️' },
    { title: 'Mockaroo',
      desc: {
        zh: '按字段生成姓名、地址、日期、邮箱等测试数据，一次导出 CSV、JSON 或 SQL',
        'zh-TW': '按欄位生成姓名、地址、日期、信箱等測試資料，一次匯出 CSV、JSON 或 SQL',
        en: 'Generate realistic test data by field — names, addresses, dates, emails — and export CSV, JSON or SQL in one go',
        ja: '名前、住所、日付、メールなどのテストデータを項目ごとに生成し、CSV・JSON・SQLで一括出力',
        ko: '이름, 주소, 날짜, 이메일 같은 테스트 데이터를 항목별로 만들고 CSV, JSON, SQL로 한 번에 내보내세요',
        fr: 'Générez des données de test réalistes par champ — noms, adresses, dates, e-mails — et exportez en CSV, JSON ou SQL'
      },
      url: 'https://www.mockaroo.com/', icon: 'https://www.mockaroo.com/favicon.ico', iconFallback: '🧪' },
    { title: 'Hoppscotch',
      desc: {
        zh: '在浏览器里发 REST、GraphQL 和 WebSocket 请求，调接口不用先装 Postman',
        'zh-TW': '在瀏覽器裡發 REST、GraphQL 和 WebSocket 請求，調接口不用先裝 Postman',
        en: 'Send REST, GraphQL and WebSocket requests from the browser — no desktop API client needed',
        ja: 'REST、GraphQL、WebSocketのリクエストをブラウザから送信。デスクトップのAPIクライアント不要',
        ko: '브라우저에서 REST, GraphQL, WebSocket 요청을 보내세요. 데스크톱 API 클라이언트가 필요 없습니다',
        fr: 'Envoyez des requêtes REST, GraphQL et WebSocket depuis le navigateur, sans client API à installer'
      },
      url: 'https://hoppscotch.io/', icon: 'https://hoppscotch.io/favicon.ico', iconFallback: '🚀' },
    { title: 'JSON Editor Online',
      desc: {
        zh: '左边树形、右边文本，格式化、查找和对比 JSON 都在一起，大文件也不会看花眼',
        'zh-TW': '左邊樹形、右邊文字，格式化、尋找和比對 JSON 都在一起，大檔案也不會看花眼',
        en: 'Tree view on one side, text on the other: format, search and compare JSON without losing your place in big files',
        ja: '左にツリー、右にテキスト。整形、検索、比較をひとつにまとめ、大きなJSONでも迷わない',
        ko: '왼쪽 트리, 오른쪽 텍스트로 JSON을 정리하고 검색, 비교까지 한 번에. 큰 파일도 보기 편해요',
        fr: 'Arborescence d’un côté, texte de l’autre : formatez, cherchez et comparez du JSON sans perdre le fil'
      },
      url: 'https://jsoneditoronline.org/', icon: 'https://jsoneditoronline.org/favicon.png', iconFallback: '🧾' },
    { title: 'Convertio',
      desc: {
        zh: '文档、图片、音频、视频和电子书都能转格式，上传后选目标格式即可',
        'zh-TW': '文件、圖片、音訊、影片和電子書都能轉格式，上傳後選目標格式即可',
        en: 'Convert documents, images, audio, video and e-books by uploading a file and picking the target format',
        ja: '文書、画像、音声、動画、電子書をアップロードして変換先を選ぶだけ',
        ko: '문서, 이미지, 오디오, 비디오, 전자책을 업로드하고 원하는 형식을 고르면 변환됩니다',
        fr: 'Convertissez documents, images, audio, vidéo et e-books : importez un fichier et choisissez le format cible'
      },
      url: 'https://convertio.co/', icon: 'https://static.convertio.co/favicon.ico', iconFallback: '🔄' },
    { title: 'WAVE',
      desc: {
        zh: '给网页做无障碍体检，直接标出缺 alt、对比度不足和结构问题，改页面前先扫一遍',
        'zh-TW': '給網頁做無障礙體檢，直接標出缺 alt、對比度不足和結構問題，改頁面前先掃一遍',
        en: 'Run an accessibility check on a page and see missing alt text, low contrast and structure issues marked in place',
        ja: 'Webページのアクセシビリティ診断。alt不足、コントラスト不足、構造の問題をその場で表示',
        ko: '웹페이지 접근성 검사. alt 누락, 낮은 대비, 구조 문제를 페이지 위에 바로 표시합니다',
        fr: 'Lancez un audit d’accessibilité d’une page et repérez alt manquants, contrastes faibles et problèmes de structure'
      },
      url: 'https://wave.webaim.org/', icon: 'https://wave.webaim.org/favicon.ico', iconFallback: '♿' }
  ];

  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
  if (D.cards.tools) D.cards.tools = D.cards.tools.concat(TOOLS);
})();

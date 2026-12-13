/* =========================================================
   extra-3513.js —— 3.5.13 增量层
   1) 补 14 个站点（游乐场 7 + 百宝箱 7，六语文案齐），
      不动 data.js / extra.js / extra-355.js / extra-356.js /
      extra-357.js / extra-358.js / extra-3510.js / extra-3511.js /
      extra-3512.js；
   2) 写入 3.5.13 的全局版本号，交给 extra-355.js 的版本戳同步读取。
   加载顺序：… → extra-3512.js → 本文件 → core.js → app.js。
   3.5.13 · extra-3513.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.13';
window.__SITE_VERSION_DATE = '2026-12-13';

(function applyExtra3513Cards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

  var ARCADE = [
    { title: 'Minesweeper',
      desc: {
        zh: '经典扫雷，三种难度和计时记录都在，点开格子前先算一算雷在哪',
        'zh-TW': '經典掃雷，三種難度與計時記錄都在，點開格子前先算一算雷在哪',
        en: 'The classic minesweeper with three difficulty levels and timed records; read the board before you click',
        ja: '定番のマインスイーパー。3つの難易度とタイム記録があり、開ける前に地雷の位置を考えよう',
        ko: '클래식 지뢰찾기. 세 가지 난이도와 기록이 있고, 칸을 열기 전에 지뢰 위치를 먼저 생각해 보세요',
        fr: 'Le démineur classique avec trois niveaux et des chronos ; réfléchissez avant de cliquer'
      },
      url: 'https://minesweeper.org/', icon: 'https://minesweeper.org/static/favicon.png?v=2', iconFallback: '💣' },
    { title: '247 Checkers',
      desc: {
        zh: '打开就能下国际跳棋，可以跟电脑或真人匹配，规则、走法提示和悔棋都备好了',
        'zh-TW': '打開就能下國際跳棋，可以跟電腦或真人匹配，規則、走法提示和悔棋都備好了',
        en: 'Play checkers right away against the computer or a matched opponent, with rules, move hints and take-backs built in',
        ja: '開いてすぐチェッカー。CPU戦やオンライン対戦ができ、ルール、手のヒント、待ったも用意',
        ko: '바로 체커를 즐겨 보세요. 컴퓨터 또는 온라인 상대와 대국할 수 있고 규칙, 이동 힌트, 무르기도 지원해요',
        fr: 'Jouez aux dames contre l’ordinateur ou un adversaire en ligne, avec règles, aides au déplacement et annulation'
      },
      url: 'https://www.247checkers.com/', icon: 'https://www.247checkers.com/images/247/favicon.ico', iconFallback: '⚪' },
    { title: 'Chess Tempo',
      desc: {
        zh: '练国际象棋战术的题库，按主题和难度刷题，做错的局面会反复出现，适合每天练几道',
        'zh-TW': '練國際象棋戰術的題庫，按主題和難度刷題，做錯的局面會反覆出現，適合每天練幾道',
        en: 'A chess tactics trainer with themed, rated puzzles; positions you miss come back around, perfect for a few daily exercises',
        ja: 'チェスの戦術トレーナー。テーマと難易度別の問題を解け、間違えた局面は復習に出てくるので毎日の練習に',
        ko: '체스 전술 문제 은행. 주제와 난이도별로 풀 수 있고 틀린 국면은 다시 나와서 매일 연습하기 좋아요',
        fr: 'Un entraîneur de tactique aux échecs avec des puzzles thématiques et notés ; les positions ratées reviennent pour révision'
      },
      url: 'https://chesstempo.com/', icon: 'https://cf1b.chesstempo.com/images/favicon-32x32.png', iconFallback: '♞' },
    { title: 'Yucata',
      desc: {
        zh: '一个老牌在线桌游站，回合制慢慢下，卡坦、卡卡颂这类桌游都能找到，适合约朋友开一局',
        'zh-TW': '一個老牌線上桌遊站，回合制慢慢下，卡坦、卡卡頌這類桌遊都能找到，適合約朋友開一局',
        en: 'A long-running turn-based board-game site with Catan, Carcassonne and many others — good for a relaxed game with friends',
        ja: 'ターン制の老舗オンラインボードゲームサイト。カタンやカルカソンヌなどがあり、友人とゆっくり一局に',
        ko: '턴제 방식의 오래된 온라인 보드게임 사이트. 카탄, 카르카손 같은 게임을 찾을 수 있어 친구와 느긋하게 즐기기 좋아요',
        fr: 'Un site de jeux de société au tour par tour, avec Catan, Carcassonne et bien d’autres, pour une partie tranquille entre amis'
      },
      url: 'https://www.yucata.de/en', icon: 'https://www.yucata.de/favicon.ico', iconFallback: '🎲' },
    { title: 'Nitrome',
      desc: {
        zh: '像素风小游戏的老牌工作室，直接在浏览器里玩，关卡短、手感扎实，午休来一局刚好',
        'zh-TW': '像素風小遊戲的老牌工作室，直接在瀏覽器裡玩，關卡短、手感紮實，午休來一局剛好',
        en: 'Veteran pixel-art browser games with short levels and tight controls — just right for a lunch break',
        ja: 'ピクセルアートの老舗ブラウザゲームスタジオ。短いステージと気持ちいい操作で、休憩時間に一局',
        ko: '픽셀 아트 브라우저 게임의 베테랑 스튜디오. 짧은 스테이지와 탄탄한 조작감으로 점심시간에 즐기기 좋아요',
        fr: 'Des jeux browser en pixel art signés par un studio vétéran : niveaux courts et contrôles précis pour une pause'
      },
      url: 'https://www.nitrome.com/', icon: 'https://cdn.nitrome.com/favicon.ico', iconFallback: '🕹️' },
    { title: 'Orisinal',
      desc: {
        zh: '一组安静的手绘小游戏，画面和音乐都很轻，规则简单，适合不想打打杀杀的时候',
        'zh-TW': '一組安靜的手繪小遊戲，畫面和音樂都很輕，規則簡單，適合不想打打殺殺的時候',
        en: 'A collection of quiet hand-drawn mini-games with gentle music and simple rules, for when you do not want anything loud',
        ja: '静かな手描きのミニゲーム集。やさしい音楽とシンプルなルールで、派手なゲームをしたくない時に',
        ko: '조용한 손그림 미니 게임 모음. 부드러운 음악과 간단한 규칙으로 요란한 게임이 싫을 때 좋아요',
        fr: 'Une collection de mini-jeux dessinés à la main, tout en douceur, avec une musique légère et des règles simples'
      },
      url: 'https://www.ferryhalim.com/orisinal/', icon: 'https://www.ferryhalim.com/orisinal/favicon.ico', iconFallback: '🌸' },
    { title: 'Nicky Case',
      desc: {
        zh: '把博弈论、信任和系统思维做成可以动手玩的小实验，点着点着就明白了一个概念',
        'zh-TW': '把博弈論、信任和系統思維做成可以動手玩的小實驗，點著點著就明白了一個概念',
        en: 'Playable little explanations of game theory, trust and systems thinking — click around and a concept clicks',
        ja: 'ゲーム理論や信頼、システム思考を触って学べる小さな実験。クリックしながら概念がつかめる',
        ko: '게임 이론, 신뢰, 시스템 사고를 직접 만져 보며 배우는 작은 실험. 클릭하다 보면 개념이 잡혀요',
        fr: 'Des explications jouables sur la théorie des jeux, la confiance et la pensée systémique : on clique, et le concept prend'
      },
      url: 'https://ncase.me/', icon: 'https://ncase.me/favicon.png', iconFallback: '🧠' }
  ];

  var TOOLS = [
    { title: 'Compiler Explorer',
      desc: {
        zh: '把 C、C++、Rust 代码粘进去，右边立刻看到编译后的汇编，还能换编译器和优化级别',
        'zh-TW': '把 C、C++、Rust 程式碼貼進去，右邊立刻看到編譯後的組譯，還能換編譯器和最佳化等級',
        en: 'Paste C, C++ or Rust and see the compiled assembly instantly; switch compilers and optimization levels side by side',
        ja: 'C・C++・Rustのコードを貼ると、コンパイル後のアセンブリをすぐ表示。コンパイラや最適化レベルも切り替えられる',
        ko: 'C, C++ 또는 Rust 코드를 붙여 넣으면 컴파일된 어셈블리를 바로 볼 수 있고, 컴파일러와 최적화 단계도 바꿀 수 있어요',
        fr: 'Collez du C, C++ ou Rust et voyez aussitôt l’assembleur généré ; changez de compilateur et de niveau d’optimisation'
      },
      url: 'https://godbolt.org/', icon: 'https://static.ce-cdn.net/favicon.ico', iconFallback: '⚙️' },
    { title: 'Python Tutor',
      desc: {
        zh: '一行行执行 Python、C 或 JavaScript，把变量和内存画出来，初学递归和指针时特别直观',
        'zh-TW': '一行行執行 Python、C 或 JavaScript，把變數和記憶體畫出來，初學遞迴和指標時特別直觀',
        en: 'Step through Python, C or JavaScript line by line and watch variables and memory change — especially clear for recursion and pointers',
        ja: 'Python・C・JavaScriptを1行ずつ実行し、変数とメモリの変化を可視化。再帰やポインタの入門に特にわかりやすい',
        ko: 'Python, C, JavaScript를 한 줄씩 실행하며 변수와 메모리 변화를 시각화해요. 재귀와 포인터를 처음 배울 때 특히 직관적이에요',
        fr: 'Exécutez Python, C ou JavaScript ligne par ligne et visualisez variables et mémoire : très clair pour la récursion et les pointeurs'
      },
      url: 'https://pythontutor.com/', icon: 'https://pythontutor.com/favicon.ico', iconFallback: '🐍' },
    { title: 'JWT.io',
      desc: {
        zh: '粘贴一个 JWT，就能拆开看头部、载荷和签名，调试登录接口时不用自己解码',
        'zh-TW': '貼上一個 JWT，就能拆開看標頭、載荷和簽名，除錯登入介面時不用自己解碼',
        en: 'Paste a JWT to inspect its header, payload and signature, and debug auth flows without decoding it by hand',
        ja: 'JWTを貼り付けるだけでヘッダー、ペイロード、署名を分解。認証まわりのデバッグで手作業のデコードが不要',
        ko: 'JWT를 붙여 넣으면 헤더, 페이로드, 서명을 나눠 볼 수 있어 로그인 API를 디버깅할 때 직접 디코딩할 필요가 없어요',
        fr: 'Collez un JWT pour inspecter son en-tête, sa charge utile et sa signature, et déboguer l’authentification sans décoder à la main'
      },
      url: 'https://jwt.io/', icon: 'https://jwt.io/favicon.ico', iconFallback: '🔑' },
    { title: 'DNS Checker',
      desc: {
        zh: '查一个域名在全球各地的 DNS 解析结果，换域名或上线新站时，看看传播到哪一步了',
        'zh-TW': '查一個網域在全球各地的 DNS 解析結果，換網域或上線新站時，看看傳播到哪一步了',
        en: 'Check how a domain resolves across DNS servers worldwide — useful when moving a domain or launching a new site',
        ja: 'ドメインが世界各地のDNSでどう解決されるか確認。ドメイン移行や新規公開時の反映状況を見るのに便利',
        ko: '도메인이 전 세계 DNS 서버에서 어떻게 해석되는지 확인하세요. 도메인 이전이나 새 사이트 공개 때 전파 상황을 보기 좋아요',
        fr: 'Vérifiez la résolution d’un domaine sur des serveurs DNS du monde entier, utile lors d’un transfert ou d’un lancement'
      },
      url: 'https://dnschecker.org/', icon: 'https://dnschecker.org/themes/common/images/general/favicon-32.png', iconFallback: '🌐' },
    { title: 'SSL Labs',
      desc: {
        zh: '给网站的 HTTPS 做一次体检，证书链、协议版本和常见配置问题都会打分列出来',
        'zh-TW': '給網站的 HTTPS 做一次體檢，憑證鏈、協定版本和常見設定問題都會打分列出來',
        en: 'Run a full HTTPS check on a site, with grades for its certificate chain, protocol versions and common configuration issues',
        ja: 'サイトのHTTPSを総合診断。証明書チェーン、プロトコル、よくある設定問題を採点して一覧表示',
        ko: '사이트의 HTTPS를 종합 점검하세요. 인증서 체인, 프로토콜 버전, 흔한 설정 문제를 점수로 보여 줘요',
        fr: 'Auditez le HTTPS d’un site : chaîne de certificats, versions de protocole et problèmes de configuration courants, avec une note'
      },
      url: 'https://www.ssllabs.com/ssltest/', icon: 'https://www.ssllabs.com/favicon.ico', iconFallback: '🔒' },
    { title: 'Mail Tester',
      desc: {
        zh: '给临时邮箱发一封信，就能看到垃圾邮件评分和 SPF、DKIM 等检查结果，发信前先自测',
        'zh-TW': '給臨時信箱發一封信，就能看到垃圾郵件評分和 SPF、DKIM 等檢查結果，寄信前先自測',
        en: 'Send a test message to a temporary address and get a spam score plus SPF, DKIM and other checks before you mail a list',
        ja: '一時メールアドレスにテスト送信すると、スパム判定スコアとSPF・DKIMなどのチェック結果を確認できる',
        ko: '임시 주소로 테스트 메일을 보내면 스팸 점수와 SPF, DKIM 같은 검사 결과를 볼 수 있어요. 대량 발송 전에 자체 점검하세요',
        fr: 'Envoyez un message à une adresse temporaire pour obtenir un score anti-spam et des contrôles SPF, DKIM, etc. avant un envoi'
      },
      url: 'https://www.mail-tester.com/', icon: 'https://www.mail-tester.com/favicon.ico', iconFallback: '📧' },
    { title: 'SVG Repo',
      desc: {
        zh: '找免费 SVG 图标和矢量图，按关键词和风格筛，下载前还能直接改颜色',
        'zh-TW': '找免費 SVG 圖示和向量圖，按關鍵詞和風格篩，下載前還能直接改顏色',
        en: 'Find free SVG icons and vectors, filter by keyword and style, and recolor them before downloading',
        ja: '無料のSVGアイコンとベクター画像を検索。キーワードやスタイルで絞り込み、ダウンロード前に色も変えられる',
        ko: '무료 SVG 아이콘과 벡터 이미지를 찾고 키워드와 스타일로 필터링하세요. 다운로드 전에 색상도 바꿀 수 있어요',
        fr: 'Trouvez des icônes et vecteurs SVG gratuits, filtrez par mot-clé et style, et changez les couleurs avant de télécharger'
      },
      url: 'https://www.svgrepo.com/', icon: 'https://www.svgrepo.com/favicon.ico', iconFallback: '🧩' }
  ];

  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
  if (D.cards.tools) D.cards.tools = D.cards.tools.concat(TOOLS);
})();

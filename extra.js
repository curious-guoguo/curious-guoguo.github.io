/* =========================================================
   extra.js —— 增量层（3.5.4）
   1) 往 SITE_DATA 尾部补卡（六语文案），不动 data.js；
      回退时删掉 index.html 里这一行即可。
      3.5.0 补过 6 张（2048 / agar.io / CardGames.io / tldraw / iLovePDF / DeepL），
      3.5.2 补过 8 张，这一版再补 14 张：游乐场 8 + 百宝箱 6。
   2) 把已经打不开的 note.ms 就地换成 cl1p.net：张数与位置都不变。
   3) 数字键 1–8 直接跳到对应板块；R 键等于点一下「随便逛逛」；
      T 键切深色 / 浅色；? 打开键盘快捷键表。
   加载顺序必须在 data.js 之后、app.js 之前。
   3.5.4 · extra.js · 2026-12-13
   ========================================================= */
(function applyExtraCards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

  // 1) 换掉失效站点：note.ms 在本网络 15 秒超时、DNS 还指到别的段；
  //    cl1p.net 实测几秒内可开、favicon 也是 200，先顶上同一张卡。
  var tools = D.cards.tools || [];
  for (var i = 0; i < tools.length; i++) {
    if (tools[i] && typeof tools[i].url === 'string' && tools[i].url.indexOf('note.ms') >= 0) {
      tools[i].title = { zh: 'cl1p', 'zh-TW': 'cl1p', en: 'cl1p', ja: 'cl1p', ko: 'cl1p', fr: 'cl1p' };
      tools[i].desc = {
        zh: '在线剪贴板，起个短链名就能在设备之间贴文本',
        'zh-TW': '線上剪貼板，取個短網址名就能在裝置之間貼文字',
        en: 'An online clipboard: name a short link and paste text between devices',
        ja: 'オンラインクリップボード。短い名前を付けて端末間でテキストを共有',
        ko: '온라인 클립보드. 짧은 이름만 정하면 기기 간에 텍스트를 공유',
        fr: 'Presse-papiers en ligne : nommez un lien court et partagez du texte entre appareils'
      };
      tools[i].url = 'https://cl1p.net/';
      tools[i].icon = 'https://cl1p.net/favicon.ico';
      tools[i].iconFallback = '📋';
      break;
    }
  }

  var ARCADE = [
    { title: '2048',
      desc: { zh: '上下左右滑，相同的数字合起来，凑到 2048 就算赢',
              'zh-TW': '上下左右滑，相同的數字合起來，湊到 2048 就算贏',
              en: 'Slide up, down, left or right, merge the same numbers and reach 2048',
              ja: '上下左右にスライドして同じ数字を合体、2048 を目指す',
              ko: '상하좌우로 밀어 같은 숫자를 합치고 2048까지',
              fr: 'Glissez dans les quatre directions, fusionnez les mêmes nombres jusqu’à 2048' },
      url: 'https://play2048.co/', icon: 'https://play2048.co/faviconSimple48.png', iconFallback: '🔢' },
    { title: 'agar.io',
      desc: { zh: '吃掉地上的小点慢慢变大，别让更大的细胞把你一口吞掉',
              'zh-TW': '吃掉地上的小點慢慢變大，別讓更大的細胞把你一口吞掉',
              en: 'Eat the dots to grow, and keep clear of the bigger cells',
              ja: '点を食べて大きくなろう。大きい細胞に食べられないように',
              ko: '점을 먹어 커지세요. 더 큰 세포에게 먹히지 않게',
              fr: 'Mangez les points pour grossir, sans vous faire avaler par plus gros' },
      url: 'https://agar.io/', icon: 'https://agar.io/favicon-32x32.png', iconFallback: '🦠' },
    { title: 'CardGames.io',
      desc: { zh: '接龙、纸牌、麻将都收在一起，一副牌就能消磨一下午',
              'zh-TW': '接龍、紙牌、麻將都收在一起，一副牌就能消磨一下午',
              en: 'Solitaire, card games and mahjong in one place — an afternoon gone',
              ja: 'ソリティアもトランプも麻雀も。気づけば午後が終わる',
              ko: '솔리테어, 카드게임, 마작까지 한곳에. 하루가 금방 갑니다',
              fr: 'Solitaire, jeux de cartes et mahjong réunis — l’après-midi y passe' },
      url: 'https://cardgames.io/', icon: 'https://cardgames.io/favicon.ico', iconFallback: '🃏' },
    { title: 'Sudoku.com',
      desc: { zh: '每天一局数独，四档难度从入门到专家，卡住了还有提示',
              'zh-TW': '每天一局數獨，四檔難度從入門到專家，卡住了還有提示',
              en: 'A daily sudoku with four levels from easy to expert, plus hints when you stall',
              ja: '毎日遊べる数独。入門から上級まで4段階、詰まったらヒントも',
              ko: '매일 즐기는 스도쿠. 입문부터 전문가까지 4단계, 막히면 힌트도',
              fr: 'Un sudoku quotidien, quatre niveaux du facile à l’expert, avec des indices' },
      url: 'https://sudoku.com/', icon: 'https://sudoku.com/favicon.ico', iconFallback: '🧩' },
    { title: 'Human Benchmark',
      desc: { zh: '反应速度、记忆广度、打字速度，几组小测试看看自己的数值',
              'zh-TW': '反應速度、記憶廣度、打字速度，幾組小測試看看自己的數值',
              en: 'Reaction time, memory span, typing speed — a few quick tests to see your numbers',
              ja: '反応速度、記憶力、タイピング速度。短いテストで自分の数値を見る',
              ko: '반응 속도, 기억력, 타자 속도. 짧은 테스트로 내 수치 확인',
              fr: 'Temps de réaction, mémoire, frappe : quelques tests pour connaître vos chiffres' },
      url: 'https://humanbenchmark.com/', icon: 'https://humanbenchmark.com/favicon.ico', iconFallback: '🧠' },
    { title: 'FreeRice',
      desc: { zh: '答对一题就捐出一点大米，背单词的同时顺手做点好事',
              'zh-TW': '答對一題就捐出一點大米，背單詞的同時順手做點好事',
              en: 'Every right answer turns into rice for someone — learn words and do a little good',
              ja: '正解するたびにお米の寄付に。単語を覚えながら少しだけいいことを',
              ko: '정답 하나가 쌀 기부로. 단어 외우며 작은 선행도',
              fr: 'Chaque bonne réponse se transforme en riz offert : révisez et faites un peu de bien' },
      url: 'https://www.freerice.com/', icon: 'https://www.freerice.com/favicon.ico', iconFallback: '🌾' },
    { title: 'Solitaired',
      desc: { zh: '经典接龙加上几百种纸牌玩法，点开就能发牌，不用注册',
              'zh-TW': '經典接龍加上幾百種紙牌玩法，點開就能發牌，不用註冊',
              en: 'Classic solitaire plus hundreds of card games — deal instantly, no sign-up',
              ja: '定番のソリティアに数百種類のカードゲーム。登録なしですぐ配札',
              ko: '클래식 솔리테어와 수백 가지 카드게임. 가입 없이 바로 시작',
              fr: 'Le solitaire classique et des centaines de jeux de cartes, sans inscription' },
      url: 'https://solitaired.com/', icon: 'https://solitaired.com/favicon.ico', iconFallback: '♠️' },
    { title: 'Sketchful.io',
      desc: { zh: '轮流画一笔让大家猜，房间开好就能拉人，猜得越快分越高',
              'zh-TW': '輪流畫一筆讓大家猜，房間開好就能拉人，猜得越快分越高',
              en: 'Take turns drawing while everyone guesses — open a room and invite friends',
              ja: '順番に描いてみんなで当てる。部屋を作って友達を呼べる',
              ko: '번갈아 그림을 그리고 모두가 맞히는 게임. 방을 만들어 친구 초대',
              fr: 'Dessinez à tour de rôle et faites deviner — créez une salle et invitez vos amis' },
      url: 'https://sketchful.io/', icon: 'https://sketchful.io/res/favicon/apple-touch-icon-114x114.png', iconFallback: '🎨' },
    { title: 'JKLM.fun',
      desc: { zh: '你画我猜、单词炸弹、问答对战，几款派对游戏开个房间就能玩',
              'zh-TW': '你畫我猜、單詞炸彈、問答對戰，幾款派對遊戲開個房間就能玩',
              en: 'Drawing, word bombs and quiz battles — party games in a room, no install',
              ja: 'お絵かき、単語爆弾、クイズ対戦。部屋を立てればすぐ遊べる',
              ko: '그림 퀴즈, 단어 폭탄, 상식 대결. 방만 만들면 바로 시작',
              fr: 'Dessin, bombes de mots et quiz — des jeux de soirée dans une salle, sans installation' },
      url: 'https://jklm.fun/', icon: 'https://jklm.fun/favicon.ico', iconFallback: '🎉' },
    { title: 'Diep.io',
      desc: { zh: '开坦克打方块升级，加点走哪条路线每局都能换',
              'zh-TW': '開坦克打方塊升級，加點走哪條路線每局都能換',
              en: 'Drive a tank, farm shapes and level up — pick a different build every run',
              ja: '戦車で図形を撃ってレベル上げ。毎回違う強化の道を選べる',
              ko: '탱크로 도형을 부수고 레벨업. 매판 다른 강화 트리',
              fr: 'Pilotez un tank, détruisez des formes et montez en niveau, avec un build différent à chaque partie' },
      url: 'https://diep.io/', icon: 'https://diep.io/assets/favicon/favicon-32x32.png', iconFallback: '🛡️' },
    { title: 'Gartic.io',
      desc: { zh: '开个房间和朋友互相画图猜词，画得越离谱越好笑',
              'zh-TW': '開個房間和朋友互相畫圖猜詞，畫得越離譜越好笑',
              en: 'Open a room and draw against friends — the worse the drawing, the better',
              ja: '部屋を開いて友達とお絵かき当て。下手な絵ほど盛り上がる',
              ko: '방을 열어 친구와 그림 퀴즈. 그림이 엉망일수록 웃김',
              fr: 'Ouvrez une salle et dessinez entre amis — plus le dessin est raté, plus on rit' },
      url: 'https://gartic.io/', icon: 'https://gartic.io/favicon.ico', iconFallback: '🖍️' },
    { title: 'Zombs Royale',
      desc: { zh: '2D 大逃杀，跳伞、捡枪、缩圈，一局几分钟',
              'zh-TW': '2D 大逃殺，跳傘、撿槍、縮圈，一局幾分鐘',
              en: 'A 2D battle royale: drop in, loot, and outlast the shrinking circle in minutes',
              ja: '2D バトロワ。降下して拾って、縮む円から最後まで生き残る',
              ko: '2D 배틀로얄. 낙하하고 줍고, 줄어드는 원 안에서 살아남기',
              fr: 'Un battle royale 2D : sautez, pillez et survivez au cercle qui se referme' },
      url: 'https://zombsroyale.io/', icon: 'https://zombsroyale.io/favicon.ico', iconFallback: '🔫' },
    { title: 'Shell Shockers',
      desc: { zh: '一群鸡蛋拿枪对射的 FPS，开局快、地图小，打两局很解压',
              'zh-TW': '一群雞蛋拿槍對射的 FPS，開局快、地圖小，打兩局很解壓',
              en: 'An FPS where eggs carry guns — quick matches on small maps, oddly relaxing',
              ja: '卵が銃を撃ち合う FPS。短い試合と小さなマップで気軽に',
              ko: '달걀이 총을 쏘는 FPS. 짧은 경기와 작은 맵으로 가볍게',
              fr: 'Un FPS où des œufs s’affrontent — parties courtes, petites cartes, étonnamment relaxant' },
      url: 'https://shellshock.io/', icon: 'https://shellshock.io/favicon.ico', iconFallback: '🥚' },
    { title: 'Surviv.io',
      desc: { zh: '俯视角生存射击，落地先找枪，边跑边打，活到最后',
              'zh-TW': '俯視角生存射擊，落地先找槍，邊跑邊打，活到最後',
              en: 'Top-down survival shooting: land, find a gun, keep moving, be the last one standing',
              ja: '見下ろし型サバイバルシューティング。着地して武器を探し、最後まで生き残る',
              ko: '탑다운 생존 슈팅. 착지 후 총을 찾고, 계속 움직이며 최후까지',
              fr: 'Un shooter de survie en vue de dessus : atterrissez, trouvez une arme et survivez' },
      url: 'https://surviv.io/', icon: 'https://surviv.io/favicon.ico', iconFallback: '🎯' }
  ];

  var TOOLS = [
    { title: 'tldraw',
      desc: { zh: '无限大的画板，打开就能画草图，不用注册也不用安装',
              'zh-TW': '無限大的畫板，打開就能畫草圖，不用註冊也不用安裝',
              en: 'An endless whiteboard: open it and sketch, no sign-up, no install',
              ja: '無限のキャンバス。登録もインストールもなしで、すぐ描ける',
              ko: '무한 캔버스. 가입도 설치도 없이 바로 그리기',
              fr: 'Un tableau sans fin : ouvrez et dessinez, sans compte ni installation' },
      url: 'https://www.tldraw.com/', icon: 'https://www.tldraw.com/favicon.ico', iconFallback: '✏️' },
    { title: 'iLovePDF',
      desc: { zh: '合并、拆分、压缩、转 Word，PDF 的杂活都在浏览器里办完',
              'zh-TW': '合併、拆分、壓縮、轉 Word，PDF 的雜活都在瀏覽器裡辦完',
              en: 'Merge, split, compress or convert PDFs — all the chores in the browser',
              ja: 'PDF の結合・分割・圧縮・Word 変換をブラウザだけで',
              ko: 'PDF 합치기, 나누기, 압축, Word 변환을 브라우저에서',
              fr: 'Fusionner, découper, compresser, convertir : tout le travail PDF dans le navigateur' },
      url: 'https://www.ilovepdf.com/', icon: 'https://www.ilovepdf.com/favicon.ico', iconFallback: '📄' },
    { title: 'DeepL',
      desc: { zh: '长句也翻得像人写的，中英日韩法都能对着翻',
              'zh-TW': '長句也翻得像人寫的，中英日韓法都能對著翻',
              en: 'Long sentences come out sounding human, across five languages',
              ja: '長い文も人が書いたように訳せる。五つの言語に対応',
              ko: '긴 문장도 사람이 쓴 것처럼 번역. 다섯 개 언어 지원',
              fr: 'Même les longues phrases sonnent humaines, en cinq langues' },
      url: 'https://www.deepl.com/translator', icon: 'https://www.deepl.com/favicon.ico', iconFallback: '🌐' },
    { title: 'RegEx101',
      desc: { zh: '正则一边写一边高亮匹配，右边逐段解释每个符号在做什么',
              'zh-TW': '正則一邊寫一邊高亮匹配，右邊逐段解釋每個符號在做什麼',
              en: 'Regex with live match highlighting and a step-by-step explanation of every token',
              ja: '正規表現を書くとその場でハイライト。右側で各記号の意味も解説',
              ko: '정규식을 쓰면 바로 매칭 하이라이트, 오른쪽에 각 기호 설명까지',
              fr: 'Une regex avec surlignage en direct et l’explication de chaque jeton' },
      url: 'https://regex101.com/', icon: 'https://regex101.com/favicon.ico', iconFallback: '🧪' },
    { title: 'Can I use',
      desc: { zh: '查一个新特性能不能用，各浏览器从哪个版本开始支持一目了然',
              'zh-TW': '查一個新特性能不能用，各瀏覽器從哪個版本開始支援一目了然',
              en: 'Check whether a web feature is safe to use, browser by browser, version by version',
              ja: 'その機能が使えるか、ブラウザごとの対応バージョンを一目で確認',
              ko: '이 기능을 써도 되는지, 브라우저별 지원 버전을 한눈에',
              fr: 'Vérifiez si une fonctionnalité web passe, navigateur par navigateur' },
      url: 'https://caniuse.com/', icon: 'https://caniuse.com/img/favicon-128.png', iconFallback: '🧭' },
    { title: 'Speedtest',
      desc: { zh: '测一下网速，下行、上行、延迟一次跑完，卡顿时先来一发',
              'zh-TW': '測一下網速，下行、上行、延遲一次跑完，卡頓時先來一發',
              en: 'Check your connection — download, upload and ping in one run, the first stop when things lag',
              ja: '回線速度を一発測定。下り・上り・ping が一度に出る、重いときの最初の一歩',
              ko: '인터넷 속도 측정. 다운로드·업로드·핑을 한 번에, 느려질 때 먼저 확인',
              fr: 'Mesurez votre connexion : débit descendant, montant et ping en un seul test' },
      url: 'https://www.speedtest.net/', icon: 'https://www.speedtest.net/favicon.ico', iconFallback: '⚡' },
    { title: 'Windy',
      desc: { zh: '风、雨、云、浪叠在一张地图上，出门前看一眼比预报直观',
              'zh-TW': '風、雨、雲、浪疊在一張地圖上，出門前看一眼比預報直觀',
              en: 'Wind, rain, clouds and waves layered on one map — clearer than a forecast before heading out',
              ja: '風・雨・雲・波を一枚の地図に。出かける前に予報より直感的',
              ko: '바람·비·구름·파도를 한 장의 지도에. 나가기 전 예보보다 직관적',
              fr: 'Vent, pluie, nuages et vagues sur une seule carte, plus clair qu’un bulletin' },
      url: 'https://www.windy.com/', icon: 'https://www.windy.com/favicon.ico', iconFallback: '🌬️' },
    { title: 'Earth',
      desc: { zh: '全球风场可视化，拖动地球看气流怎么绕，转两圈能看半天',
              'zh-TW': '全球風場視覺化，拖動地球看氣流怎麼繞，轉兩圈能看半天',
              en: 'A global wind map you can spin — watch how the air currents wrap around the planet',
              ja: '地球の風を可視化。ドラッグして大気の流れを眺める',
              ko: '지구 바람 지도. 돌려 보며 대기의 흐름을 구경',
              fr: 'La carte mondiale des vents, à faire tourner pour voir circuler l’air' },
      url: 'https://earth.nullschool.net/', icon: 'https://earth.nullschool.net/favicon.ico', iconFallback: '🌍' },
    { title: 'JSON Formatter',
      desc: { zh: 'JSON 粘贴进来就能格式化、压缩、校验，报错会指到具体行列',
              'zh-TW': 'JSON 貼進來就能格式化、壓縮、校驗，報錯會指到具體行列',
              en: 'Paste JSON to format, minify and validate — errors point to the exact line',
              ja: 'JSON を貼るだけで整形・圧縮・検証。エラーは行単位で指摘',
              ko: 'JSON을 붙여 넣으면 정리·압축·검증. 오류는 해당 줄을 짚어 줌',
              fr: 'Collez du JSON pour le formater, le minifier et le valider, avec la ligne d’erreur' },
      url: 'https://jsonformatter.org/', icon: 'https://jsonformatter.org/favicon.ico', iconFallback: '🧾' },
    { title: 'diagrams.net',
      desc: { zh: '流程图、架构图、UML 都能画，文件存在本地或网盘，不用登录',
              'zh-TW': '流程圖、架構圖、UML 都能畫，檔案存在本地或網盤，不用登入',
              en: 'Flowcharts, architecture and UML diagrams — save locally or to your drive, no login',
              ja: 'フローチャートも構成図も UML も。ローカル保存でログイン不要',
              ko: '순서도, 아키텍처, UML 모두. 로컬 저장 가능, 로그인 불필요',
              fr: 'Organigrammes, architectures et UML, à sauvegarder en local ou sur votre drive, sans compte' },
      url: 'https://app.diagrams.net/', icon: 'https://app.diagrams.net/favicon.ico', iconFallback: '📐' },
    { title: 'VirusTotal',
      desc: { zh: '把文件或链接丢进去，几十家杀毒引擎一起看有没有问题',
              'zh-TW': '把檔案或連結丟進去，幾十家防毒引擎一起看有沒有問題',
              en: 'Drop in a file or link and let dozens of antivirus engines check it at once',
              ja: 'ファイルやリンクを入れると、数十のウイルス対策エンジンが一斉検査',
              ko: '파일이나 링크를 넣으면 수십 개 백신 엔진이 한 번에 검사',
              fr: 'Déposez un fichier ou un lien et laissez des dizaines d’antivirus l’analyser' },
      url: 'https://www.virustotal.com/', icon: 'https://www.virustotal.com/favicon.ico', iconFallback: '🔬' },
    { title: 'Have I Been Pwned',
      desc: { zh: '输入邮箱查有没有出现在已知泄露里，顺便看看哪些站该改密码',
              'zh-TW': '輸入信箱查有沒有出現在已知外洩裡，順便看看哪些站該改密碼',
              en: 'Check whether your email shows up in known breaches — and which passwords to change',
              ja: 'メールアドレスが既知の流出に含まれていないか確認。変えるべきパスワードも分かる',
              ko: '이메일이 알려진 유출에 포함됐는지 확인. 바꿔야 할 비밀번호도',
              fr: 'Vérifiez si votre e-mail figure dans des fuites connues, et quels mots de passe changer' },
      url: 'https://haveibeenpwned.com/', icon: 'https://haveibeenpwned.com/favicon.ico', iconFallback: '🔐' },
    { title: 'CloudConvert',
      desc: { zh: '两百多种格式互转，视频、音频、文档、图片都能排队处理',
              'zh-TW': '兩百多種格式互轉，影片、音訊、文件、圖片都能排隊處理',
              en: 'Convert between 200+ formats — video, audio, documents and images in one queue',
              ja: '200 以上の形式を相互変換。動画・音声・文書・画像をまとめて処理',
              ko: '200가지 넘는 형식 변환. 영상·오디오·문서·이미지를 한 번에',
              fr: 'Convertissez plus de 200 formats : vidéo, audio, documents et images dans une file' },
      url: 'https://cloudconvert.com/', icon: 'https://cloudconvert.com/favicon.ico', iconFallback: '🔄' },
    { title: 'PDF24',
      desc: { zh: '合并、压缩、加密、OCR，PDF 常用工具一页排开，免费不限次数',
              'zh-TW': '合併、壓縮、加密、OCR，PDF 常用工具一頁排開，免費不限次數',
              en: 'Merge, compress, encrypt or OCR — the usual PDF tools on one page, free and unlimited',
              ja: '結合・圧縮・暗号化・OCR。PDF の定番ツールが一画面に、無料で使い放題',
              ko: '합치기, 압축, 암호화, OCR. PDF 필수 도구를 한 페이지에, 무료 무제한',
              fr: 'Fusionner, compresser, chiffrer ou OCR : les outils PDF usuels sur une page, gratuits' },
      url: 'https://tools.pdf24.org/en/', icon: 'https://tools.pdf24.org/favicon.ico', iconFallback: '🗂️' }
  ];

  // 追加到板块末尾，原有顺序一张不动
  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
  if (D.cards.tools) D.cards.tools = D.cards.tools.concat(TOOLS);
})();

/* ---------- 数字键 1–8 跳到对应板块；R = 随便逛逛 ---------- */
(function initNumberKeys() {
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    // 搜索面板开着时，按键是输入用的
    if (document.querySelector('.polish-search.on')) return;
    // 快捷键表开着时，只留 Esc / ? / T
    if (document.querySelector('.xk-help.on')) return;

    var k = e.key;
    if (k === 'r' || k === 'R') {
      var dice = document.querySelector('.polish-dice');
      if (!dice) return;
      e.preventDefault();
      dice.click();
      return;
    }
    if (k === 't' || k === 'T') {
      var cur = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      var btn = document.querySelector('button[data-theme="' + (cur === 'light' ? 'dark' : 'light') + '"]');
      if (!btn) return;
      e.preventDefault();
      btn.click();
      return;
    }
    if (k.length !== 1 || k < '1' || k > '8') return;
    var a = document.querySelector('#sidebar a[data-slide="' + (Number(k) - 1) + '"]');
    if (!a) return;
    e.preventDefault();
    var href = a.getAttribute('href');
    if (location.hash !== href) location.hash = href;
  }, true);
})();

/* ---------- ? 键盘快捷键表（六语，Esc / ? 关闭） ---------- */
(function initShortcutHelp() {
  var TXT = {
    zh: { title: '键盘快捷键', foot: '按 Esc 或 ? 关闭',
      rows: [['1 – 8', '跳到对应板块'], ['R', '随便逛逛'], ['/', '打开搜索'], ['Ctrl / ⌘ + K', '也可以打开搜索'],
             ['↑ ↓', '在搜索结果里移动'], ['Enter', '打开选中的结果'], ['Esc', '关闭搜索或这张表'],
             ['T', '切换深色 / 浅色'], ['?', '打开 / 关闭这张表']] },
    'zh-TW': { title: '鍵盤快捷鍵', foot: '按 Esc 或 ? 關閉',
      rows: [['1 – 8', '跳到對應板塊'], ['R', '隨便逛逛'], ['/', '打開搜尋'], ['Ctrl / ⌘ + K', '也可以打開搜尋'],
             ['↑ ↓', '在搜尋結果裡移動'], ['Enter', '打開選中的結果'], ['Esc', '關閉搜尋或這張表'],
             ['T', '切換深色 / 淺色'], ['?', '打開 / 關閉這張表']] },
    en: { title: 'Keyboard shortcuts', foot: 'Press Esc or ? to close',
      rows: [['1 – 8', 'Jump to a section'], ['R', 'Random site'], ['/', 'Open search'], ['Ctrl / ⌘ + K', 'Also opens search'],
             ['↑ ↓', 'Move through results'], ['Enter', 'Open the selected result'], ['Esc', 'Close search or this panel'],
             ['T', 'Toggle dark / light'], ['?', 'Open / close this panel']] },
    ja: { title: 'キーボードショートカット', foot: 'Esc または ? で閉じる',
      rows: [['1 – 8', '各セクションへ移動'], ['R', 'ランダムに移動'], ['/', '検索を開く'], ['Ctrl / ⌘ + K', '検索を開く（別キー）'],
             ['↑ ↓', '検索結果を移動'], ['Enter', '選択した結果を開く'], ['Esc', '検索やこの表を閉じる'],
             ['T', 'ダーク / ライトを切り替え'], ['?', 'この表を開く / 閉じる']] },
    ko: { title: '키보드 단축키', foot: 'Esc 또는 ? 로 닫기',
      rows: [['1 – 8', '해당 섹션으로 이동'], ['R', '무작위 이동'], ['/', '검색 열기'], ['Ctrl / ⌘ + K', '검색 열기 (다른 키)'],
             ['↑ ↓', '검색 결과 이동'], ['Enter', '선택한 결과 열기'], ['Esc', '검색이나 이 표 닫기'],
             ['T', '다크 / 라이트 전환'], ['?', '이 표 열기 / 닫기']] },
    fr: { title: 'Raccourcis clavier', foot: 'Esc ou ? pour fermer',
      rows: [['1 – 8', 'Aller à une section'], ['R', 'Site au hasard'], ['/', 'Ouvrir la recherche'], ['Ctrl / ⌘ + K', 'Ouvre aussi la recherche'],
             ['↑ ↓', 'Parcourir les résultats'], ['Enter', 'Ouvrir le résultat'], ['Esc', 'Fermer la recherche ou ce tableau'],
             ['T', 'Basculer clair / sombre'], ['?', 'Ouvrir / fermer ce tableau']] }
  };

  function langKey() {
    var l = document.documentElement.lang || 'zh-CN';
    if (l.indexOf('zh-TW') === 0) return 'zh-TW';
    if (l.indexOf('zh') === 0) return 'zh';
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('ko') === 0) return 'ko';
    if (l.indexOf('fr') === 0) return 'fr';
    return 'en';
  }

  var refs = null;
  var lastFocus = null;

  function build() {
    var style = document.createElement('style');
    style.textContent =
      'html.xk-lock{overflow:hidden}' +
      '.xk-help{position:fixed;inset:0;z-index:10001;display:none;align-items:center;justify-content:center;padding:20px;' +
        'background:rgba(4,8,16,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}' +
      '.xk-help.on{display:flex}' +
      '.xk-panel{width:min(480px,100%);padding:22px 24px 18px;border-radius:22px;' +
        'background:rgba(14,20,34,.94);border:1px solid rgba(255,255,255,.14);' +
        'box-shadow:0 24px 60px rgba(0,0,0,.45);outline:none;}' +
      '.xk-title{font-size:1rem;font-weight:600;letter-spacing:.02em;color:#e6eeff;margin-bottom:14px}' +
      '.xk-rows{display:grid;grid-template-columns:auto 1fr;gap:9px 16px;align-items:center}' +
      '.xk-k{justify-self:start;font:inherit;font-size:.78rem;line-height:1;padding:5px 8px;border-radius:7px;' +
        'border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#cfe0ff;white-space:nowrap}' +
      '.xk-d{font-size:.88rem;color:rgba(220,232,255,.72)}' +
      '.xk-foot{margin-top:14px;font-size:.76rem;color:rgba(220,232,255,.42)}' +
      'html[data-theme="light"] .xk-help{background:rgba(230,236,248,.55)}' +
      'html[data-theme="light"] .xk-panel{background:rgba(255,255,255,.94);border-color:rgba(20,40,80,.12);' +
        'box-shadow:0 24px 60px rgba(30,50,90,.18)}' +
      'html[data-theme="light"] .xk-title{color:#0e1a2c}' +
      'html[data-theme="light"] .xk-k{background:rgba(20,40,80,.06);border-color:rgba(20,40,80,.16);color:#234}' +
      'html[data-theme="light"] .xk-d{color:#3c4a60}' +
      'html[data-theme="light"] .xk-foot{color:rgba(30,50,80,.5)}';
    document.head.appendChild(style);

    var wrap = document.createElement('div');
    wrap.className = 'xk-help';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML = '<div class="xk-panel" tabindex="-1"><div class="xk-title"></div><div class="xk-rows"></div><div class="xk-foot"></div></div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('mousedown', function (e) { if (e.target === wrap) close(); });
    return { wrap: wrap, panel: wrap.querySelector('.xk-panel'), title: wrap.querySelector('.xk-title'),
             rows: wrap.querySelector('.xk-rows'), foot: wrap.querySelector('.xk-foot') };
  }

  function render() {
    var t = TXT[langKey()] || TXT.zh;
    refs.title.textContent = t.title;
    refs.wrap.setAttribute('aria-label', t.title);
    refs.rows.innerHTML = t.rows.map(function (r) {
      return '<span class="xk-k">' + r[0] + '</span><span class="xk-d">' + r[1] + '</span>';
    }).join('');
    refs.foot.textContent = t.foot;
  }

  function open() {
    if (!refs) refs = build();
    render();
    lastFocus = document.activeElement;
    refs.wrap.classList.add('on');
    document.documentElement.classList.add('xk-lock');
    refs.panel.focus({ preventScroll: true });
  }

  function close() {
    if (!refs) return;
    refs.wrap.classList.remove('on');
    document.documentElement.classList.remove('xk-lock');
    if (lastFocus && lastFocus.focus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }

  function toggle() {
    if (refs && refs.wrap.classList.contains('on')) close();
    else open();
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (document.querySelector('.polish-search.on')) return;
    e.preventDefault();
    toggle();
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !refs) return;
    if (!refs.wrap.classList.contains('on')) return;
    e.preventDefault();
    close();
  }, true);
})();

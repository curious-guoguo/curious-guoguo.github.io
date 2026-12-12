/* =========================================================
   extra.js —— 增量层（3.5.2）
   1) 往 SITE_DATA 尾部补卡（六语文案），不动 data.js；
      回退时删掉 index.html 里这一行即可。
      3.5.0 补过 6 张（2048 / agar.io / CardGames.io / tldraw / iLovePDF / DeepL），
      这一版再补 8 张：游乐场 3 + 百宝箱 5。
   2) 把已经打不开的 note.ms 就地换成 cl1p.net：张数与位置都不变。
   3) 数字键 1–8 直接跳到对应板块；R 键等于点一下「随便逛逛」。
   加载顺序必须在 data.js 之后、app.js 之前。
   3.5.2 · extra.js · 2026-12-13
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
      url: 'https://play2048.co/', icon: 'https://play2048.co/favicon.ico', iconFallback: '🔢' },
    { title: 'agar.io',
      desc: { zh: '吃掉地上的小点慢慢变大，别让更大的细胞把你一口吞掉',
              'zh-TW': '吃掉地上的小點慢慢變大，別讓更大的細胞把你一口吞掉',
              en: 'Eat the dots to grow, and keep clear of the bigger cells',
              ja: '点を食べて大きくなろう。大きい細胞に食べられないように',
              ko: '점을 먹어 커지세요. 더 큰 세포에게 먹히지 않게',
              fr: 'Mangez les points pour grossir, sans vous faire avaler par plus gros' },
      url: 'https://agar.io/', icon: 'https://agar.io/favicon.ico', iconFallback: '🦠' },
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
      url: 'https://www.freerice.com/', icon: 'https://www.freerice.com/favicon.ico', iconFallback: '🌾' }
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
      url: 'https://caniuse.com/', icon: 'https://caniuse.com/favicon.ico', iconFallback: '🧭' },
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
      url: 'https://earth.nullschool.net/', icon: 'https://earth.nullschool.net/favicon.ico', iconFallback: '🌍' }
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

    var k = e.key;
    if (k === 'r' || k === 'R') {
      var dice = document.querySelector('.polish-dice');
      if (!dice) return;
      e.preventDefault();
      dice.click();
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

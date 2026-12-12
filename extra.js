/* =========================================================
   extra.js —— 3.5.0 增量层
   1) 给两个板块各补三张卡（六语文案），只往 SITE_DATA 尾部追加，
      不动 data.js，回退时删掉 index.html 里这一行即可。
   2) 数字键 1–8 直接跳到对应板块（1 首页 … 8 隐藏关）。
   加载顺序必须在 data.js 之后、app.js 之前。
   3.5.0 · extra.js · 2026-12-12
   ========================================================= */
(function applyExtraCards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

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
      url: 'https://cardgames.io/', icon: 'https://cardgames.io/favicon.ico', iconFallback: '🃏' }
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
      url: 'https://www.deepl.com/translator', icon: 'https://www.deepl.com/favicon.ico', iconFallback: '🌐' }
  ];

  // 追加到板块末尾，原有顺序一张不动
  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
  if (D.cards.tools) D.cards.tools = D.cards.tools.concat(TOOLS);
})();

/* ---------- 数字键 1–8 跳到对应板块 ---------- */
(function initNumberKeys() {
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    var k = e.key;
    if (k.length !== 1 || k < '1' || k > '8') return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    // 搜索面板开着时，数字是输入用的
    if (document.querySelector('.polish-search.on')) return;
    var a = document.querySelector('#sidebar a[data-slide="' + (Number(k) - 1) + '"]');
    if (!a) return;
    e.preventDefault();
    var href = a.getAttribute('href');
    if (location.hash !== href) location.hash = href;
  }, true);
})();

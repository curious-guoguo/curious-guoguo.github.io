/* =========================================================
   extra-3514.js —— 3.5.14 / 3.5.20 增量层
   1) 补 1 个站点（游乐场：Flight Simulator 2，六语文案齐），
      不动 data.js / extra.js / extra-355.js / extra-356.js /
      extra-357.js / extra-358.js / extra-3510.js / extra-3511.js /
      extra-3512.js / extra-3513.js；
   2) 3.5.20 起按顺序加载卡片副标题层 extra-3517.js 与分类层 extra-3520.js；
   3) 写入 3.5.14 的全局版本号，最终由后置增量层覆盖为最新版本。
   3.5.20 · extra-3514.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.14';
window.__SITE_VERSION_DATE = '2026-12-13';

(function applyExtra3514Cards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

  var ARCADE = [
    { title: 'Flight Simulator 2',
      desc: {
        zh: '纯前端 HTML5 飞行模拟器，随机机场和 C172 / A320 / B738 三款机型，键盘操控，网页直接玩，也能下载单文件离线飞',
        'zh-TW': '純前端 HTML5 飛行模擬器，隨機機場和 C172 / A320 / B738 三款機型，鍵盤操控，網頁直接玩，也能下載單檔離線飛',
        en: 'A pure front-end HTML5 flight simulator with random airports and the C172, A320 and B738; play in the browser or download one file for offline flying',
        ja: '純フロントエンドのHTML5フライトシミュレーター。ランダムな空港とC172・A320・B738の3機種をキーボードで操縦し、ブラウザで遊べるほか、単体ファイルでオフラインでも飛べます',
        ko: '순수 프런트엔드 HTML5 비행 시뮬레이터. 무작위 공항과 C172, A320, B738 세 기종을 키보드로 조종하며, 브라우저에서 바로 플레이하거나 단일 파일로 내려받아 오프라인에서도 즐길 수 있어요',
        fr: 'Un simulateur de vol HTML5 entièrement côté client : aéroports aléatoires, C172, A320 et B738, au clavier dans le navigateur ou en fichier autonome hors ligne'
      },
      url: 'https://curious-guoguo.github.io/flightsim2/',
      icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='6' fill='%2316324e'/%3E%3Cpath d='M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z' fill='%23eaf6ff'/%3E%3C/svg%3E",
      iconFallback: '✈️' }
  ];

  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
})();

/* 3.5.17 / 3.5.20：等首屏脚本都就位后，再按顺序加载卡片副标题层与分类层 */
(function loadCardLayers() {
  function ensureCategoryStyle() {
    if (document.getElementById('cardCategoriesStyle')) return;
    var link = document.createElement('link');
    link.id = 'cardCategoriesStyle';
    link.rel = 'stylesheet';
    link.href = 'extra-3520.css';
    document.head.appendChild(link);
  }
  function loadCategories() {
    if (document.querySelector('script[src="extra-3520.js"]')) return;
    ensureCategoryStyle();
    var cat = document.createElement('script');
    cat.src = 'extra-3520.js';
    document.body.appendChild(cat);
  }
  function loadShort() {
    if (document.querySelector('script[src="extra-3517.js"]')) {
      loadCategories();
      return;
    }
    var script = document.createElement('script');
    script.src = 'extra-3517.js';
    script.onload = loadCategories;
    document.body.appendChild(script);
  }
  if (document.readyState === 'loading') {
    document.write('<link rel="stylesheet" href="extra-3520.css" id="cardCategoriesStyle">');
    document.write('<script src="extra-3517.js" defer><\/script>');
    document.write('<script src="extra-3520.js" defer><\/script>');
  } else {
    loadShort();
  }
})();

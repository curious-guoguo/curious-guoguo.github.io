/* =========================================================
   extra-355.js —— 3.5.5 增量层
   1) 补 10 个站点（游乐场 5 + 百宝箱 5，六语文案齐），
      不动 extra.js / data.js；回退时删掉 index.html 里这一行即可。
   2) G / B：随机跳到一个游戏 / 工具，并在 ? 的快捷键表里补两行。
   3) 把关于页的版本戳统一同步到 3.5.5，省得每轮为了一个日期整推 polish.js。
   加载顺序：data.js → extra.js → 本文件 → core.js → app.js → polish.js。
   3.5.5 · extra-355.js · 2026-12-13
   ========================================================= */
(function applyExtra355Cards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

  var ARCADE = [
    { title: 'Lichess',
      desc: {
        zh: '免费开源的 chess，和电脑或真人下，残局与战术题也都在',
        'zh-TW': '免費開源的 chess，和電腦或真人下，殘局與戰術題也都在',
        en: 'Free open-source chess against the computer or people, with puzzles and endgames',
        ja: '無料のオープンソースチェス。CPU とも人とも対局でき、詰め将棋や戦術問題も',
        ko: '무료 오픈소스 체스. 컴퓨터나 사람과 대국, 퍼즐과 연습도',
        fr: 'Échecs libres et open source, contre l’ordi ou des joueurs, avec puzzles et finales'
      },
      url: 'https://lichess.org/', icon: 'https://lichess.org/favicon.ico', iconFallback: '♟️' },
    { title: 'Board Game Arena',
      desc: {
        zh: '几百款桌游开房就能玩，规则自动结算，朋友不在也能匹配路人',
        'zh-TW': '幾百款桌遊開房就能玩，規則自動結算，朋友不在也能匹配路人',
        en: 'Hundreds of board games with rules handled for you — open a table or join strangers',
        ja: '数百種類のボードゲーム。ルールは自動処理、部屋を立てても野良参加でも',
        ko: '수백 가지 보드게임. 규칙은 자동 처리, 방을 만들거나 공개 매칭으로',
        fr: 'Des centaines de jeux de société, règles gérées automatiquement, entre amis ou avec des inconnus'
      },
      url: 'https://boardgamearena.com/', icon: 'https://boardgamearena.com/favicon.ico', iconFallback: '🎲' },
    { title: 'PlayOK',
      desc: {
        zh: '国际象棋、围棋、跳棋、纸牌都收在一起，老派但开局很快',
        'zh-TW': '國際象棋、圍棋、跳棋、紙牌都收在一起，老派但開局很快',
        en: 'Chess, go, checkers and card games in one old-school lobby that starts fast',
        ja: 'チェス、囲碁、チェッカー、カードゲームが一か所。古風だが開始は速い',
        ko: '체스, 바둑, 체커, 카드게임이 한곳에. 옛날식이지만 시작은 빠름',
        fr: 'Échecs, go, dames et cartes dans un salon à l’ancienne, mais qui démarre vite'
      },
      url: 'https://www.playok.com/', icon: 'https://www.playok.com/favicon.ico', iconFallback: '♞' },
    { title: 'Codenames',
      desc: {
        zh: '两队猜词游戏，队长给一个词当线索，先猜完自己颜色的词就赢',
        'zh-TW': '兩隊猜詞遊戲，隊長給一個詞當線索，先猜完自己顏色的詞就贏',
        en: 'Team word-guessing: the spymaster gives one-word clues, first team to clear its words wins',
        ja: '2チームの言葉当て。親が一語のヒントを出し、自分の色を先に全部当てたら勝ち',
        ko: '팀 단어 추리 게임. 팀장이 한 단어 힌트를 주고, 자기 색 단어를 먼저 다 맞히면 승리',
        fr: 'Jeu de mots en équipes : un indice d’un mot, la première équipe à vider ses mots gagne'
      },
      url: 'https://codenames.game/', icon: 'https://codenames.game/favicon.ico', iconFallback: '🕵️' },
    { title: 'Jigsaw Planet',
      desc: {
        zh: '几千张拼图随便挑，片数从十几片到几百片，也能传自己的图',
        'zh-TW': '幾千張拼圖隨便挑，片數從十幾片到幾百片，也能傳自己的圖',
        en: 'Thousands of jigsaws from a dozen to hundreds of pieces, or upload your own picture',
        ja: '数千種類のジグソーパズル。ピース数は十数個から数百個まで、自分の画像も使える',
        ko: '수천 가지 직소 퍼즐. 조각 수는 십여 개부터 수백 개까지, 내 사진도 가능',
        fr: 'Des milliers de puzzles, de quelques pièces à plusieurs centaines, avec vos propres images'
      },
      url: 'https://www.jigsawplanet.com/', icon: 'https://www.jigsawplanet.com/favicon.ico', iconFallback: '🧩' }
  ];

  var TOOLS = [
    { title: 'TinyPNG',
      desc: {
        zh: 'PNG / JPEG / WebP 拖进去就压，画质基本不变，体积能小一半',
        'zh-TW': 'PNG / JPEG / WebP 拖進去就壓，畫質基本不變，體積能小一半',
        en: 'Drop in PNG, JPEG or WebP to shrink them by half with little visible loss',
        ja: 'PNG / JPEG / WebP を入れるだけで圧縮。見た目はほぼそのまま、容量は半分ほどに',
        ko: 'PNG / JPEG / WebP를 넣으면 압축. 화질은 거의 그대로, 용량은 절반 정도로',
        fr: 'Déposez PNG, JPEG ou WebP pour réduire de moitié sans perte visible'
      },
      url: 'https://tinypng.com/', icon: 'https://tinypng.com/images/favicon.ico', iconFallback: '🪶' },
    { title: 'Time.is',
      desc: {
        zh: '查任意城市的精确时间，顺便看它和你差几个小时、是不是夏令时',
        'zh-TW': '查任意城市的精確時間，順便看它和你差幾個小時、是不是夏令時',
        en: 'The exact time in any city, plus the offset from you and whether it is DST',
        ja: '任意の都市の正確な時刻。時差と夏時間かどうかも分かる',
        ko: '원하는 도시의 정확한 시간과 시차, 서머타임 여부까지',
        fr: 'L’heure exacte de n’importe quelle ville, avec le décalage et l’heure d’été'
      },
      url: 'https://time.is/', icon: 'https://time.is/favicon.ico', iconFallback: '🕰️' },
    { title: 'Fast.com',
      desc: {
        zh: 'Netflix 做的测速页，打开就测下行，只有一个大数字，够直接',
        'zh-TW': 'Netflix 做的測速頁，打開就測下行，只有一個大數字，夠直接',
        en: 'Netflix’s speed test: open it and get one big download number, nothing else',
        ja: 'Netflix の速度テスト。開けば下り速度が大きな数字ひとつで出る',
        ko: 'Netflix 속도 테스트. 열면 다운로드 속도가 큰 숫자 하나로 바로',
        fr: 'Le test de débit Netflix : un seul grand chiffre en téléchargement, sans détour'
      },
      url: 'https://fast.com/', icon: 'https://fast.com/assets/favicons/favicon-96x96.png', iconFallback: '🚀' },
    { title: 'Mermaid Live',
      desc: {
        zh: '用几行文字写流程图、时序图，右边实时出图，能导出 SVG / PNG',
        'zh-TW': '用幾行文字寫流程圖、時序圖，右邊即時出圖，能匯出 SVG / PNG',
        en: 'Write flowcharts and sequence diagrams as text, preview live, export SVG or PNG',
        ja: '数行のテキストでフローチャートやシーケンス図を書き、右側で即時プレビュー。SVG / PNG 書き出し',
        ko: '몇 줄 텍스트로 순서도와 시퀀스 다이어그램을 쓰고 바로 미리보기, SVG / PNG 내보내기',
        fr: 'Écrivez organigrammes et diagrammes de séquence en texte, aperçu live, export SVG ou PNG'
      },
      url: 'https://mermaid.live/', icon: 'https://mermaid.live/favicon.ico', iconFallback: '🧜' },
    { title: 'Base64Decode',
      desc: {
        zh: 'Base64 编码解码，文本和文件都行，粘贴进去就出结果',
        'zh-TW': 'Base64 編碼解碼，文字和檔案都行，貼進去就出結果',
        en: 'Encode or decode Base64 for text and files, paste and get the result',
        ja: 'テキストもファイルも Base64 エンコード / デコード。貼れば結果が出る',
        ko: '텍스트와 파일 모두 Base64 인코딩/디코딩. 붙여 넣으면 결과',
        fr: 'Encodez ou décodez du Base64, texte ou fichier, collez et c’est fait'
      },
      url: 'https://www.base64decode.org/', icon: 'https://www.base64decode.org/favicon.ico', iconFallback: '🔡' }
  ];

  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
  if (D.cards.tools) D.cards.tools = D.cards.tools.concat(TOOLS);
})();

/* ---------- G / B：按板块随机跳一张卡（和「随便逛逛」同一套落点与闪卡） ---------- */
(function initSectionRandomKeys() {
  function langKey() {
    var l = document.documentElement.lang || 'zh-CN';
    if (l.indexOf('zh-TW') === 0) return 'zh-TW';
    if (l.indexOf('zh') === 0) return 'zh';
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('ko') === 0) return 'ko';
    if (l.indexOf('fr') === 0) return 'fr';
    return 'en';
  }

  function goRandom(section) {
    var D = window.SITE_DATA;
    var arr = D && D.cards && D.cards[section];
    if (!arr || !arr.length) return;
    Array.prototype.forEach.call(document.querySelectorAll('.polish-hit'), function (el) {
      el.classList.remove('polish-hit');
    });
    var pick = arr[Math.floor(Math.random() * arr.length)];
    var rawTitle = pick && pick.title;
    var title = rawTitle && typeof rawTitle === 'object'
      ? (rawTitle[langKey()] || rawTitle.zh || rawTitle.en || '')
      : String(rawTitle || '');
    if (!title) return;
    var hash = '#' + section;
    if (location.hash !== hash) location.hash = hash;
    // 切板块时卡片可能重绘，找到之后继续盯 1.7 秒：卡片被替换就重新标一次，
    // 保证滚动和闪卡在转场结束后仍然看得见。
    var started = Date.now();
    var flashUntil = 0;
    var lastHit = null;
    (function seek() {
      var body = document.querySelector('.slide.active .slide-body');
      var cards = body ? body.querySelectorAll('.link-card') : [];
      var found = null;
      for (var i = 0; i < cards.length; i++) {
        var label = cards[i].querySelector('.link-title, .split-title');
        if (label && label.textContent.indexOf(title) >= 0) { found = cards[i]; break; }
      }
      if (found) {
        if (!flashUntil) flashUntil = Date.now() + 1750;
        if (found !== lastHit) {
          lastHit = found;
          found.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
        found.classList.add('polish-hit');
        if (Date.now() < flashUntil) setTimeout(seek, 120);
        else setTimeout(function () {
          Array.prototype.forEach.call(document.querySelectorAll('.polish-hit'), function (el) {
            el.classList.remove('polish-hit');
          });
        }, 80);
        return;
      }
      if (Date.now() - started < 2600) setTimeout(seek, 110);
    })();
  }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (document.querySelector('.polish-search.on')) return;
    if (document.querySelector('.xk-help.on')) return;
    var k = e.key;
    if (k !== 'g' && k !== 'G' && k !== 'b' && k !== 'B') return;
    e.preventDefault();
    goRandom(k.toLowerCase() === 'g' ? 'arcade' : 'tools');
  }, true);

  // ? 快捷键表由 extra.js 渲染；这里补两行，并在表格重绘 / 换语言后自动补回
  var EXTRA_ROWS = {
    zh: [['G', '随机一个游戏'], ['B', '随机一个工具']],
    'zh-TW': [['G', '隨機一個遊戲'], ['B', '隨機一個工具']],
    en: [['G', 'Random game'], ['B', 'Random tool']],
    ja: [['G', 'ゲームをランダム'], ['B', 'ツールをランダム']],
    ko: [['G', '게임 무작위'], ['B', '도구 무작위']],
    fr: [['G', 'Un jeu au hasard'], ['B', 'Un outil au hasard']]
  };

  function decorateHelp() {
    var rows = document.querySelector('.xk-help .xk-rows');
    if (!rows) return;
    var list = EXTRA_ROWS[langKey()] || EXTRA_ROWS.zh;
    for (var i = 0; i < list.length; i++) {
      if (rows.querySelector('[data-xk-extra="' + i + '"]')) continue;
      var k = document.createElement('span');
      k.className = 'xk-k';
      k.setAttribute('data-xk-extra', String(i));
      k.textContent = list[i][0];
      var d = document.createElement('span');
      d.className = 'xk-d';
      d.setAttribute('data-xk-extra', String(i));
      d.textContent = list[i][1];
      rows.appendChild(k);
      rows.appendChild(d);
    }
  }

  var rowsObserver = null;
  function watchHelp() {
    var rows = document.querySelector('.xk-help .xk-rows');
    if (rows && rowsObserver !== null && rowsObserver.target !== rows) {
      rowsObserver.disconnect();
      rowsObserver = new MutationObserver(decorateHelp);
      rowsObserver.target = rows;
      rowsObserver.observe(rows, { childList: true });
    } else if (rows && rowsObserver === null) {
      rowsObserver = new MutationObserver(decorateHelp);
      rowsObserver.target = rows;
      rowsObserver.observe(rows, { childList: true });
    }
    decorateHelp();
  }

  function syncStamp() {
    var el = document.querySelector('.polish-stamp');
    if (!el) return;
    var txt = (window.__SITE_VERSION || '3.5.5') + ' · polish.js · ' + (window.__SITE_VERSION_DATE || '2026-12-13');
    if (el.textContent !== txt) el.textContent = txt;
  }

  function start() {
    watchHelp();
    syncStamp();
    try {
      new MutationObserver(function () {
        watchHelp();
        syncStamp();
      }).observe(document.body, { childList: true, subtree: true });
    } catch (_) {}
    setTimeout(function () { watchHelp(); syncStamp(); }, 700);
    setTimeout(function () { watchHelp(); syncStamp(); }, 2200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* =========================================================
   extra-356.js —— 3.5.6 增量层
   1) 补 12 个站点（游乐场 5 + 百宝箱 7，六语文案齐），
      不动 data.js / extra.js / extra-355.js；回退时删掉 index.html 里这一行即可。
   2) C：复制当前页面的完整链接（含 hash），不改地址栏，复制完 toast 提示。
   3) 窄屏搜索入口恢复「图标 + 文字」的可见胶囊，不再只剩一个放大镜。
   4) 把版本戳同步到 3.5.6（extra-355.js 的原生同步仍会先写 3.5.5，本文件后写覆盖）。
   加载顺序：data.js → extra.js → extra-355.js → 本文件 → core.js → app.js。
   3.5.6 · extra-356.js · 2026-12-13
   ========================================================= */

(function applyExtra356Cards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

  var ARCADE = [
    { title: 'Gartic Phone',
      desc: {
        zh: '你画我猜接龙版，一人一句画传下去，最后笑到停不下来',
        'zh-TW': '你畫我猜接龍版，一人一句畫傳下去，最後笑到停不下來',
        en: 'Telephone-style drawing game: pass a sketch along and watch it fall apart',
        ja: 'お絵かき伝言ゲーム。リレー形式で絵を回して、最後はもう別物に',
        ko: '그림 릴레이 게임. 한 명씩 그림을 이어 그리면 마지막엔 전혀 다른 그림이',
        fr: 'Le téléphone arabe du dessin : faites circuler un croquis et regardez-le dérailler'
      },
      url: 'https://garticphone.com/', icon: 'https://garticphone.com/favicon.ico', iconFallback: '🎨' },
    { title: 'Curve Fever',
      desc: {
        zh: '老牌贪吃蛇赛车，几个人挤一条赛道，转弯太急会自己撞线',
        'zh-TW': '老牌貪吃蛇賽車，幾個人擠一條賽道，轉彎太急會自己撞線',
        en: 'Classic light-cycle racing: share a track, turn too hard and you crash into your own line',
        ja: '定番のライトサイクルレース。同じコースで急ハンドルを切ると自分の線にぶつかる',
        ko: '클래식 라이트 사이클 레이스. 같은 트랙에서 급하게 꺾으면 자기 선에 부딪힘',
        fr: 'Course de motos lumineuses : tournez trop fort et vous percutez votre propre trace'
      },
      url: 'https://curvefever.com/', icon: 'https://curvefever.com/favicon.ico', iconFallback: '🏍️' },
    { title: 'GeoGuessr',
      desc: {
        zh: '随机丢到世界某条街，看街景猜国家，越玩越认得路牌',
        'zh-TW': '隨機丟到世界某條街，看街景猜國家，越玩越認得路牌',
        en: 'Dropped on a random street, guess the country from Street View clues',
        ja: '世界のどこかの街に飛ばされ、ストリートビューの手がかりで国を当てる',
        ko: '세계 어느 거리인지 스트리트 뷰 단서로 국가를 맞히는 게임',
        fr: 'Largué dans une rue au hasard, devinez le pays grâce aux indices de Street View'
      },
      url: 'https://www.geoguessr.com/', icon: 'https://www.geoguessr.com/favicon.ico', iconFallback: '🌍' },
    { title: 'Tank Trouble',
      desc: {
        zh: '同屏坦克对轰，墙会反弹炮弹，两个人挤一个键盘最热闹',
        'zh-TW': '同屏坦克對轟，牆會反彈砲彈，兩個人擠一個鍵盤最熱鬧',
        en: 'Same-screen tank duel where shells bounce off walls; best with two people at one keyboard',
        ja: '同じ画面で戦車対戦。弾が壁で跳ね返る、二人で一台のキーボードが一番楽しい',
        ko: '한 화면 탱크 대전. 포탄이 벽에 튕기고, 둘이 키보드 하나로 하면 더 재밌음',
        fr: 'Duel de tanks sur un écran, les obus rebondissent ; à deux sur un clavier, c’est le mieux'
      },
      url: 'https://www.tanktrouble.com/', icon: 'https://www.tanktrouble.com/favicon.ico', iconFallback: '💥' },
    { title: 'Krunker',
      desc: {
        zh: '浏览器里的快节奏射击，地图小、回合短，开局几秒就能对上火',
        'zh-TW': '瀏覽器裡的快節奏射擊，地圖小、回合短，開局幾秒就能對上火',
        en: 'Fast browser FPS with small maps and short rounds — you are in a firefight within seconds',
        ja: 'ブラウザで遊ぶ高速FPS。マップが小さくラウンドも短く、数秒で交戦開始',
        ko: '브라우저 고속 FPS. 맵이 작고 라운드가 짧아 몇 초 만에 교전',
        fr: 'FPS rapide dans le navigateur, petites cartes et manches courtes : au combat en quelques secondes'
      },
      url: 'https://krunker.io/', icon: 'https://krunker.io/img/favicon.png', iconFallback: '🎯' }
  ];

  var TOOLS = [
    { title: 'CyberChef',
      desc: {
        zh: '浏览器里的数据工具箱，编码、加密、解压、取色都能串成流水线',
        'zh-TW': '瀏覽器裡的資料工具箱，編碼、加密、解壓、取色都能串成流水線',
        en: 'A browser data workbench: chain encoding, crypto, unpacking and colour picking',
        ja: 'ブラウザ内のデータ工具箱。エンコード、暗号、展開、色抽出をパイプラインに',
        ko: '브라우저 데이터 도구함. 인코딩, 암호, 압축 해제, 색 추출을 파이프라인으로',
        fr: 'Un atelier de données dans le navigateur : enchaînez encodage, crypto, décompression, couleurs'
      },
      url: 'https://gchq.github.io/CyberChef/', icon: 'https://gchq.github.io/CyberChef/assets/aecc661b69309290f600.ico', iconFallback: '🧪' },
    { title: 'JSON Crack',
      desc: {
        zh: '把 JSON 直接摊成树图，层级再深也能一眼看清结构',
        'zh-TW': '把 JSON 直接攤成樹圖，層級再深也能一眼看清結構',
        en: 'Turn JSON into a tree map so deep nesting is readable at a glance',
        ja: 'JSON をツリー図に展開。深い階層でも構造が一目で分かる',
        ko: 'JSON을 트리 그림으로 펼쳐 깊은 구조도 한눈에',
        fr: 'Transformez du JSON en arbre pour lire d’un coup les structures profondes'
      },
      url: 'https://jsoncrack.com/', icon: 'https://jsoncrack.com/favicon.ico', iconFallback: '🌳' },
    { title: 'Color Hunt',
      desc: {
        zh: '四色一组的现成配色，做页面或海报时直接抄一组',
        'zh-TW': '四色一組的現成配色，做頁面或海報時直接抄一組',
        en: 'Ready-made four-colour palettes to borrow for a page or a poster',
        ja: '4色セットの配色見本。ページやポスター作りにそのまま使える',
        ko: '네 가지 색 조합 팔레트. 페이지나 포스터에 바로 참고',
        fr: 'Des palettes de quatre couleurs prêtes à reprendre pour une page ou une affiche'
      },
      url: 'https://colorhunt.co/', icon: 'https://colorhunt.co/img/colorhunt-favicon.svg?2', iconFallback: '🎨' },
    { title: 'Random.org',
      desc: {
        zh: '真随机数、抽签、掷骰子，需要公平抽一个的时候用它',
        'zh-TW': '真隨機數、抽籤、擲骰子，需要公平抽一個的時候用它',
        en: 'True random numbers, draws and dice for when you need a fair pick',
        ja: '真の乱数、抽選、サイコロ。公平に一つ選びたいときに',
        ko: '진짜 난수, 추첨, 주사위. 공정하게 하나 뽑을 때',
        fr: 'Nombres vraiment aléatoires, tirages et dés pour choisir équitablement'
      },
      url: 'https://www.random.org/', icon: 'https://www.random.org/favicon.ico', iconFallback: '🎲' },
    { title: 'Bitwarden Generator',
      desc: {
        zh: '现场生成高强度密码，长度和符号都能调，不联网保存',
        'zh-TW': '現場生成高強度密碼，長度和符號都能調，不連網保存',
        en: 'Generate strong passwords on the spot, tune length and symbols, nothing stored online',
        ja: '強力なパスワードをその場で生成。長さと記号を調整でき、保存はしない',
        ko: '강력한 비밀번호를 즉석 생성. 길이와 기호 조절, 온라인 저장 없음',
        fr: 'Générez un mot de passe fort sur place, longueur et symboles réglables, rien n’est stocké'
      },
      url: 'https://bitwarden.com/password-generator/', icon: 'https://bitwarden.com/favicon.ico', iconFallback: '🔐' },
    { title: 'Epoch Converter',
      desc: {
        zh: '时间戳和日期互转，秒 / 毫秒、时区一次看清，调接口时顺手',
        'zh-TW': '時間戳和日期互轉，秒 / 毫秒、時區一次看清，調接口時順手',
        en: 'Convert Unix timestamps to dates and back, with seconds, milliseconds and time zones',
        ja: 'Unix タイムスタンプと日付を相互変換。秒・ミリ秒・タイムゾーンも一目で',
        ko: 'Unix 타임스탬프와 날짜를 상호 변환. 초/밀리초와 시간대까지 한눈에',
        fr: 'Convertissez timestamps Unix et dates, secondes, millisecondes et fuseaux compris'
      },
      url: 'https://www.epochconverter.com/', icon: 'https://www.epochconverter.com/favicon.ico', iconFallback: '⏱️' },
    { title: 'Temp Mail',
      desc: {
        zh: '临时邮箱，注册小站时收个验证码就走，不用交常用邮箱',
        'zh-TW': '臨時信箱，註冊小站時收個驗證碼就走，不用交常用信箱',
        en: 'Disposable inbox for one-off signups: grab the code and walk away without your real email',
        ja: '使い捨てメール。小さいサイトの登録で確認コードだけ受け取り、普段のアドレスは渡さない',
        ko: '일회용 메일함. 잠깐 가입할 때 인증 코드만 받고 실제 이메일은 주지 않음',
        fr: 'Boîte jetable pour une inscription : récupérez le code sans donner votre vraie adresse'
      },
      url: 'https://temp-mail.org/', icon: 'https://temp-mail.org/favicon.ico', iconFallback: '📨' }
  ];

  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
  if (D.cards.tools) D.cards.tools = D.cards.tools.concat(TOOLS);
})();

/* ---------- C：复制当前页面完整链接（含 hash），不打断浏览 ---------- */
(function initCopyPageLink() {
  function langKey() {
    var l = document.documentElement.lang || 'zh-CN';
    if (l.indexOf('zh-TW') === 0) return 'zh-TW';
    if (l.indexOf('zh') === 0) return 'zh';
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('ko') === 0) return 'ko';
    if (l.indexOf('fr') === 0) return 'fr';
    return 'en';
  }

  var WORDS = {
    zh: { ok: '已复制本页链接', fail: '复制失败，请手动复制地址栏' },
    'zh-TW': { ok: '已複製本頁連結', fail: '複製失敗，請手動複製網址列' },
    en: { ok: 'Link copied', fail: 'Copy failed — copy the address bar manually' },
    ja: { ok: 'リンクをコピーしました', fail: 'コピーできません。アドレスバーから手動で' },
    ko: { ok: '링크를 복사했습니다', fail: '복사 실패. 주소창에서 직접 복사하세요' },
    fr: { ok: 'Lien copié', fail: 'Échec de la copie, copiez la barre d’adresse' }
  };

  function msg(kind) {
    var w = WORDS[langKey()] || WORDS.zh;
    return w[kind] || WORDS.zh[kind];
  }

  function done(kind) {
    var text = msg(kind);
    try {
      if (typeof toast === 'function') { toast(text); return; }
    } catch (_) {}
    // app.js 还没就绪时的兜底：不改布局，飘一条就走
    var tip = document.getElementById('copyLinkTip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'copyLinkTip';
      tip.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:10020;' +
        'padding:.55rem .9rem;border-radius:999px;background:rgba(20,26,44,.94);color:#eaf2ff;' +
        'font:600 .78rem/1.2 system-ui,sans-serif;border:1px solid rgba(255,255,255,.18);' +
        'box-shadow:0 12px 30px rgba(0,0,0,.4);pointer-events:none;';
      document.body.appendChild(tip);
    }
    tip.textContent = text;
    tip.style.opacity = '1';
    clearTimeout(tip._t);
    tip._t = setTimeout(function () { tip.style.opacity = '0'; }, 1800);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove();
    done(ok ? 'ok' : 'fail');
  }

  function copy() {
    var text = location.href;
    // app.js 已有 copyLink：走它就能复用现成的六语 toast 与失败回退
    if (typeof window.copyLink === 'function') {
      window.copyLink(text);
      return;
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        done('ok');
      }, function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (document.querySelector('.polish-search.on')) return;
    if (document.querySelector('.xk-help.on')) return;
    if (String(e.key).toLowerCase() !== 'c') return;
    e.preventDefault();
    copy();
  }, true);

  // ? 快捷键表：C 也补一行；表格重绘 / 换语言后自动补回
  var ROWS = {
    zh: ['C', '复制本页链接'],
    'zh-TW': ['C', '複製本頁連結'],
    en: ['C', 'Copy page link'],
    ja: ['C', 'このページのリンクをコピー'],
    ko: ['C', '페이지 링크 복사'],
    fr: ['C', 'Copier le lien de la page']
  };

  function decorateHelp() {
    var rows = document.querySelector('.xk-help .xk-rows');
    if (!rows) return;
    if (rows.querySelector('[data-xk-copy="1"]')) return;
    var pair = ROWS[langKey()] || ROWS.zh;
    var k = document.createElement('span');
    k.className = 'xk-k';
    k.setAttribute('data-xk-copy', '1');
    k.textContent = pair[0];
    var d = document.createElement('span');
    d.className = 'xk-d';
    d.setAttribute('data-xk-copy', '1');
    d.textContent = pair[1];
    rows.appendChild(k);
    rows.appendChild(d);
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
    var txt = '3.5.6 · polish.js · 2026-12-13';
    if (el && el.textContent !== txt) el.textContent = txt;
  }

  function start() {
    watchHelp();
    syncStamp();
    try {
      new MutationObserver(function () { watchHelp(); syncStamp(); }).observe(document.body, { childList: true, subtree: true });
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

/* ---------- 窄屏搜索入口：恢复「图标 + 文字」的可见胶囊 ---------- */
(function restoreMobileSearchLabel() {
  function inject() {
    if (document.getElementById('searchLabel356Style')) return;
    var st = document.createElement('style');
    st.id = 'searchLabel356Style';
    st.textContent = '@media (max-width:720px){' +
      '.ps-open{width:auto;min-width:0;padding:0 11px 0 9px;justify-content:center;}' +
      '.ps-open .ps-open-t{display:inline;}' +
      '.polish-panel-stats .ps-open{margin-left:auto;}' +
      '.ps-open.ps-fixed{width:auto;min-width:96px;height:50px;padding:0 16px;border-radius:23px;}' +
      '}';
    document.head.appendChild(st);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }
})();

/* =========================================================
   polish.js —— 界面细节与彩蛋（纯增强层，不改动 app.js）
   1) 合集子项的小图标隐藏；卡片本身的站点图标保留（那是站点标识，不是重复）
   2) 卡片外观一律交回 style.css，保持 3.1.1 的紧凑高度与原始阴影
   3) 卡片按「列」排布：某张卡展开时只推下同一列下面的卡，不影响别列
      重排按序号还原，窗口缩放不会把宝藏排序搅乱
   4) 卡片悬停时四周留出余量，不再被裁掉；没有斜向高光
   5) 展开区沿用 style.css 的整宽胶囊，按真实内容高度伸展
   6) 卡片自然瀑布排列：卡片保持自身高度，新卡落进当前最矮的列；
      展开只把本列往下推，不留空洞、也不牵动别的列
   7) 首页：问候时钟、站内收藏卡、随便逛逛卡（两张卡都用液态玻璃，各占一行）
   8) 全站方向键在卡片间移动焦点；关于页带版本戳
   9) 游乐场 / 百宝箱按宝藏程度重排，副标题用 data-long.js 的两行版
   10) 顶部阅读进度条 + 键盘彩蛋
   ========================================================= */

(function injectPolishStyle() {
  if (document.getElementById('polishStyle')) return;
  const st = document.createElement('style');
  st.id = 'polishStyle';
  st.textContent = `
/* 合集卡子项不再显示小图标（重复且无意义） */
.split-favicon{display:none!important;}

/* 卡片外观一律交回 style.css（3.1.1 的样子），这里只做排布 */

/* 卡片悬停余量：把滚动区本身撑开一点再收回来，阴影与上浮不会被裁 */
.slide-body{padding-left:18px!important;margin-left:-18px;
  padding-right:18px!important;margin-right:-14px;
  padding-top:12px;margin-top:-12px;
  /* 预留滚动条槽位：内容一变高就出现滚动条，卡片宽度会跳一格、文字跟着重排 */
  scrollbar-gutter:stable;}

/* 列式排布：列内纵向流，展开只影响本列；副标题变两行后 1rem 显得挤，改 1.125rem */
.card-container.card-cols{display:flex!important;align-items:flex-start;gap:1.125rem;}
.card-cols > .cg-col{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:1.125rem;}

/* 展开动效：按真实内容高度伸展（不再被 300px 上限截断） */
.card-cols .split-items{transition:max-height .5s cubic-bezier(.16,1,.3,1), opacity .26s ease,
  margin-top .5s cubic-bezier(.16,1,.3,1);}
/* 展开中的卡片浮到上层（不加光晕，只保证不被相邻卡压住） */
.card-cols .split-card.is-split{z-index:3;}

/* 顶部阅读进度条 */
#readingBar{position:fixed;top:0;left:0;right:0;height:3px;z-index:9998;pointer-events:none;
  transform:scaleX(0);transform-origin:0 50%;opacity:0;
  background:linear-gradient(90deg,#7aa2ff,#c9a2ff 55%,#ff9ad5);
  box-shadow:0 0 14px rgba(150,150,255,.55);
  transition:opacity .35s ease,transform .12s linear;}

html[data-theme="light"] .slide-title{color:#16223a;}

/* 首页：问候时钟 / 站内收藏卡 / 随便逛逛卡
   纵向节奏：副标题+时钟贴身 → 访问量 → 两张小卡 → 致谢卡留白 */
.polish-clock{margin-top:.25rem;display:flex;flex-wrap:wrap;align-items:baseline;gap:.45em;
  font-size:.9rem;letter-spacing:.02em;color:rgba(220,233,255,.62);}
.polish-clock .pc-dot{opacity:.45;margin:0 -.16em;}
.visit{margin-top:1.15rem;}

/* 两张小卡各占一行，沿用下面致谢卡那套液态玻璃 */
.polish-panels{display:flex;flex-direction:column;align-items:flex-start;gap:1rem;margin-top:.7rem;}
.polish-panel{display:inline-flex;flex-wrap:wrap;align-items:center;gap:14px;
  padding:.62rem 1.05rem;border-radius:20px;
  background:rgba(255,255,255,.08);
  -webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);
  border:1px solid rgba(255,255,255,.15);
  box-shadow:0 14px 40px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.35);}
/* 卡内的数字不再各自套一圈边框，卡本身就是那一层壳 */
.polish-chips-label{font-size:.76rem;letter-spacing:.05em;color:rgba(206,222,255,.5);}
.polish-chip{font-size:.8rem;letter-spacing:.01em;color:rgba(226,238,255,.88);}
.polish-chip-sum{color:#cddcff;padding-left:14px;border-left:1px solid rgba(255,255,255,.2);}

/* 整张卡可点：光标与悬停跟着一起变，别让人以为只有小字能点 */
.polish-panel-dice{cursor:pointer;}
.polish-panel-dice:hover{border-color:rgba(255,255,255,.3);}
.polish-panel-dice:active{border-color:rgba(255,255,255,.45);}

/* 按钮自身不再带玻璃，玻璃只留在卡这一层；做成和致谢卡里链接一样的虚线下划线 */
.polish-dice{cursor:pointer;font:inherit;font-size:.82rem;letter-spacing:.02em;
  padding:0 0 1px;border:0;background:none;color:#a8c8ff;
  border-bottom:1px dashed rgba(156,196,255,.45);
  transition:color .2s ease,border-color .2s ease,transform .2s ease;}
.polish-dice:hover{color:#fff;border-bottom-color:rgba(255,255,255,.65);transform:translateY(-1px);}
.polish-dice:active{transform:scale(.97);}
.polish-dice:focus-visible{outline:2px solid rgba(150,180,255,.7);outline-offset:4px;border-radius:6px;}
/* 点下去先抖一下再跳转（跳转有 620ms 延时，动画来得及走完） */
.polish-dice.is-rolling{animation:polishDiceRoll .52s cubic-bezier(.16,1,.3,1);}
@keyframes polishDiceRoll{
  0%{transform:rotate(0) scale(1);}
  28%{transform:rotate(-13deg) scale(1.07);}
  58%{transform:rotate(9deg) scale(1.03);}
  100%{transform:rotate(0) scale(1);}
}
.polish-hint{font-size:.74rem;color:rgba(200,218,255,.42);}

/* 三张卡（收藏 / 逛逛 / 致谢）的间距统一 16px：上面 .polish-panels 内部 gap 出 16px，
   下面这张卡的 8px 由 .hero 自己的 gap 给出，所以这里只补剩下的 8px */
.home-stat{margin-top:.5rem;}

@media (max-width:720px){
  .polish-hint{display:none;}
  .polish-panel{padding:.55rem .9rem;gap:11px;}
}
html[data-theme="light"] .polish-clock{color:rgba(40,58,88,.6);}
html[data-theme="light"] .polish-panel{background:rgba(255,255,255,.58);
  -webkit-backdrop-filter:blur(24px) saturate(200%);backdrop-filter:blur(24px) saturate(200%);
  border-color:rgba(255,255,255,.85);
  box-shadow:0 18px 46px rgba(80,110,180,.14), inset 0 1px 0 rgba(255,255,255,1);}
html[data-theme="light"] .polish-chips-label{color:rgba(46,64,96,.55);}
html[data-theme="light"] .polish-chip{color:#26354e;}
html[data-theme="light"] .polish-chip-sum{color:#1b2b47;border-left-color:rgba(70,100,150,.22);}
html[data-theme="light"] .polish-dice{color:#2f6fc4;border-bottom-color:rgba(60,110,190,.4);}
html[data-theme="light"] .polish-dice:hover{color:#0d1a2c;border-bottom-color:rgba(20,50,90,.6);}
html[data-theme="light"] .polish-panel-dice:hover{border-color:rgba(255,255,255,1);}
html[data-theme="light"] .polish-panel-dice:active{border-color:rgba(120,150,200,.35);}
html[data-theme="light"] .polish-hint{color:rgba(46,64,96,.42);}

/* 被“随便逛逛”点中的卡片闪一下 */
.polish-hit{animation:polishHit 1.6s ease;}
@keyframes polishHit{
  0%,100%{box-shadow:0 20px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.35);}
  18%,62%{box-shadow:0 0 0 3px rgba(150,180,255,.6), 0 18px 44px rgba(0,0,0,.4);}
}

/* 关于页的版本戳 */
.polish-stamp{margin-top:1.4rem;font-size:.74rem;letter-spacing:.03em;color:rgba(210,225,255,.4);}
html[data-theme="light"] .polish-stamp{color:rgba(50,70,105,.45);}

/* 系统开了“减少动态效果”就别抖、别闪：装饰性动效一律关掉，只留文字变化 */
@media (prefers-reduced-motion: reduce){
  .polish-dice.is-rolling{animation:none;}
  .polish-hit{animation:none;}
  .polish-dice,.polish-panel-dice,.ps-open{transition:none;}
}`;
  document.head.appendChild(st);
})();

/* ---------- 引入「两行版」副标题：解析阶段同步插入，先于首屏绘制，不会先闪一句短文案 ---------- */
(function loadLongDesc() {
  const src = 'data-long.js';
  try {
    if (document.readyState === 'loading') {
      document.write('<script src="' + src + '"><\/script>');
      return;
    }
  } catch (_) {}
  // 页面已经解析完（比如被异步引入）时退回动态插入，加载完成后再重渲染一次
  const s = document.createElement('script');
  s.src = src;
  s.onload = () => { try { if (typeof window.renderCards === 'function') window.renderCards(); } catch (_) {} };
  document.head.appendChild(s);
})();

/* ---------- 按宝藏程度重排（只改内存里的顺序，data.js 不动） ---------- */
(function applyRanking() {
  const RANK = {
    arcade: ['bloxd.io', 'poki', 'slither.io', 'Little Alchemy', 'Sandboxels', 'Sandspiel',
      'ZoomQuilt', 'OpenGuessr', 'Line Rider', 'slay.one', '花朵',
      '塔防（1）', '塔防（2）', '塔防（3）', 'HullQin 桌游', 'chrome小恐龙'],
    tools: ['Photopea', 'IT-Tools', 'Squoosh', 'Desmos', 'Excalidraw', 'Monkeytype', 'Carbon',
      '综合工具箱', '云端剪贴板', '轻松传', '信奥工具', '建站工具', 'DeepSeek AI'],
  };
  const keyOf = (c) => (typeof c.title === 'string' ? c.title : (c.title && c.title.zh) || '');
  try {
    if (typeof SITE_DATA === 'undefined' || !SITE_DATA.cards) return;
    let changed = false;
    Object.keys(RANK).forEach((section) => {
      const list = SITE_DATA.cards[section];
      if (!Array.isArray(list) || !list.length) return;
      const order = RANK[section];
      const rank = (c) => {
        const i = order.indexOf(keyOf(c));
        return i < 0 ? 999 : i;
      };
      const before = list.map(keyOf).join('|');
      list.sort((a, b) => rank(a) - rank(b));
      if (list.map(keyOf).join('|') !== before) changed = true;
    });
    if (changed && typeof window.renderCards === 'function') window.renderCards();
  } catch (_) { /* 排序失败就保持 data.js 原顺序 */ }
})();

/* ---------- 列式排布：展开只推下本列的卡 ---------- */
(function initColumnLayout() {
  let seq = 0;
  // 只处理由 data.js 渲染出来的卡片容器；隐藏关的 #otherContainer 里有彩蛋卡、位置固定，不能拆列
  const containers = () => Array.from(document.querySelectorAll('.card-container[data-cards]'));

  function trackCount(c) {
    c.classList.remove('card-cols');
    const tpl = getComputedStyle(c).gridTemplateColumns || '';
    c.classList.add('card-cols');
    const n = tpl.split(/\s+/).filter((v) => v && v !== 'none').length;
    return n > 0 ? n : 1;
  }

  // 排列逻辑：优先用最多的列，但绝不让最后一行只剩 1 张（孤卡看着像没排完）
  // 例：13 张 6 列会变成 6/6/1 → 自动降到 5 列（5/5/3）；16 张仍是 6/6/4
  function pickCols(n, max, hostW) {
    if (n <= 0) return 1;
    const fits = (c) => !hostW || hostW / c <= 340;   // 别为了凑整把卡撑得太宽
    for (let c = max; c >= 2; c--) {
      const rem = n % c;
      if ((rem === 0 || rem >= 2) && fits(c)) return c;
    }
    return max;
  }

  function columnize(c) {
    if (!c) return;
    // 正有卡片展开时不要重排：会把正在看的内容挪走。收起后由 hashchange / resize 兜底
    if (c.querySelector('.split-card.is-split')) return;
    const oldCols = Array.from(c.children).filter((el) => el.classList.contains('cg-col'));
    const cards = [];
    // 首次出现时发一个递增序号，之后无论重排多少次都按序号还原，
    // 避免「列 → 重组 → 再分列」来回一次把宝藏排序搅乱
    const push = (el) => {
      if (!el.dataset.cgI) el.dataset.cgI = String(++seq);
      cards.push(el);
    };
    if (oldCols.length) oldCols.forEach((col) => Array.from(col.children).forEach(push));
    else Array.from(c.children).forEach(push);
    if (!cards.length) return;
    cards.sort((a, b) => Number(a.dataset.cgI) - Number(b.dataset.cgI));

    const n = pickCols(cards.length, trackCount(c), c.getBoundingClientRect().width);
    c.style.setProperty('--cg-cols', String(n));
    c.classList.add('card-cols');
    const cols = [];
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'cg-col';
      d.style.paddingTop = '0px';
      cols.push(d);
      c.appendChild(d);
    }
    oldCols.forEach((col) => col.remove());

    // 自然瀑布：先量出每张卡的真实高度（临时都放进第一列，宽度就是列宽），
    // 再按宝藏顺序把每张卡落进当前最矮的那一列。列内永远没有空洞，
    // 展开时也只有本列往下长，其余列一动不动。
    // 隐藏页里量到的高度是 0（偶发宽度未就绪），这时退回轮转分配，可见后会再排一次。
    cards.forEach((card) => cols[0].appendChild(card));
    const hs = cards.map((el) => el.getBoundingClientRect().height);
    const gap = parseFloat(getComputedStyle(c).rowGap || getComputedStyle(c).gap || '16') || 16;
    if (hs.every((h) => h > 2)) {
      const acc = cols.map(() => 0);
      cards.forEach((card, i) => {
        let best = 0;
        for (let k = 1; k < n; k++) if (acc[k] < acc[best] - 0.5) best = k;
        if (card.parentNode !== cols[best]) cols[best].appendChild(card);
        acc[best] += hs[i] + gap;
      });
    } else {
      cards.forEach((card, i) => cols[i % n].appendChild(card));
    }
    if (typeof window.__syncSplitHeights === 'function') window.__syncSplitHeights();
  }

  const needsWork = (c) => {
    const kids = Array.from(c.children);
    if (!kids.length) return false;
    return !kids.every((k) => k.classList.contains('cg-col'));
  };

  containers().forEach(columnize);

  try {
    const mo = new MutationObserver((records) => {
      const hit = new Set();
      records.forEach((r) => {
        const t = r.target;
        if (t && t.classList && t.classList.contains('card-container')) hit.add(t);
      });
      hit.forEach((c) => { if (needsWork(c)) columnize(c); });
    });
    containers().forEach((c) => mo.observe(c, { childList: true }));
  } catch (_) {}

  let timer = null;
  const reflow = () => containers().forEach(columnize);
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(reflow, 180);
  });
  // 切页后卡片才拿到真实宽度，之前量的高度不算数，这里补一次（瀑布分配要真实高度）
  window.addEventListener('hashchange', () => {
    setTimeout(reflow, 90);
    setTimeout(reflow, 520);
  });
  // 字体晚加载、语言切换都会改变卡片高度，兜底再排一次
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(reflow, 60));
  setTimeout(reflow, 420);
  window.__reflowCards = reflow;
})();

/* ---------- 卡片伸展：按内容真实高度作动画，撑开多少就动画到多少 ---------- */
(function initSmoothExpand() {
  const mo = new MutationObserver((records) => {
    records.forEach((r) => {
      const card = r.target;
      if (!card || !card.classList || !card.classList.contains('split-card')) return;
      sync(card);
    });
  });

  function sync(card) {
    const box = card.querySelector('.split-items');
    if (!box) return;
    if (card.classList.contains('is-split')) {
      box.style.maxHeight = 'none';
      const h = box.scrollHeight + 2;           // 内容真实高度（多留 2px，避免分隔线/圆角被切）
      box.style.maxHeight = h + 'px';
    } else {
      const h = box.getBoundingClientRect().height;
      box.style.maxHeight = h + 'px';           // 先钉住当前高度，再收回 0，收起才平滑
      void box.offsetHeight;
      box.style.maxHeight = '0px';
      // 收起动画走完把高度交还 auto，下次展开/换语言不会残留死高度
      clearTimeout(card.__brickT);
      card.__brickT = setTimeout(() => {
        if (!card.classList.contains('is-split')) box.style.maxHeight = '';
      }, 620);
    }
  }

  function bind() {
    document.querySelectorAll('.split-card').forEach((card) => {
      if (card.dataset.heightBound) return;
      card.dataset.heightBound = '1';
      mo.observe(card, { attributes: true, attributeFilter: ['class'] });
      if (card.classList.contains('is-split')) sync(card);
    });
  }

  window.__syncSplitHeights = bind;
  bind();
  // 语言切换会整块重建卡片，重建后重新绑定
  try {
    const watch = new MutationObserver(() => bind());
    document.querySelectorAll('.card-container[data-cards]').forEach((c) => watch.observe(c, { childList: true, subtree: true }));
  } catch (_) {}
})();

/* ---------- 顶部阅读进度条 ---------- */
(function initReadingBar() {
  if (document.getElementById('readingBar')) return;
  const bar = document.createElement('div');
  bar.id = 'readingBar';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  function update() {
    const slide = document.querySelector('.slide.active');
    const body = slide && slide.querySelector('.slide-body');
    if (!body) { bar.style.transform = 'scaleX(0)'; bar.style.opacity = '0'; return; }
    const max = body.scrollHeight - body.clientHeight;
    const p = max > 4 ? Math.min(Math.max(body.scrollTop / max, 0), 1) : 0;
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    bar.style.opacity = p > 0.004 ? '1' : '0';
  }
  window.updateReadingBar = update;

  document.addEventListener('scroll', update, true);
  window.addEventListener('resize', update);
  try {
    const mo = new MutationObserver(update);
    document.querySelectorAll('.slide').forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ['class'] }));
  } catch (_) {}
  setTimeout(update, 200);
})();

/* ---------- 首页：问候时钟 + 站点统计 + 随便逛逛 ---------- */
(function initHomeExtras() {
  const TABLE = {
    zh:      { m: '早上好', a: '下午好', e: '晚上好', n: '夜深了', now: '现在是', label: '站内收藏', sum: '合计', all: '个站点', rnd: '随便逛逛', hint: '点它随机跳到一张卡' },
    'zh-TW': { m: '早安', a: '午安', e: '晚安', n: '夜深了', now: '現在是', label: '站內收藏', sum: '合計', all: '個站點', rnd: '隨便逛逛', hint: '點它隨機跳到一張卡' },
    en:      { m: 'Good morning', a: 'Good afternoon', e: 'Good evening', n: 'Late night', now: "It's", label: 'Collection', sum: 'Total', all: 'sites', rnd: 'Surprise me', hint: 'jumps to a random card' },
    ja:      { m: 'おはよう', a: 'こんにちは', e: 'こんばんは', n: '深夜', now: '現在', label: 'コレクション', sum: '合計', all: 'サイト', rnd: 'ランダム', hint: '押すと1枚へジャンプ' },
    ko:      { m: '좋은 아침', a: '좋은 오후', e: '좋은 저녁', n: '늦은 밤', now: '지금', label: '모음', sum: '합계', all: '사이트', rnd: '랜덤', hint: '누르면 한 장으로' },
    fr:      { m: 'Bonjour', a: 'Bon après-midi', e: 'Bonsoir', n: 'Il est tard', now: 'Il est', label: 'Collection', sum: 'Total', all: 'sites', rnd: 'Au hasard', hint: 'saute à une carte au hasard' },
  };
  // 访问量那句的中段：data.js 的原文是直译（「…個の ID から、合計」/「ID uniques et」），这里换成更顺口的口语
  const VISIT_MID = { ja: '人が訪れて、通算', fr: 'visiteurs uniques,' };
  const KEYS = ['arcade', 'tools', 'links'];
  const FALLBACK = { arcade: '游乐场', tools: '百宝箱', links: '友情链接' };
  const lang = () => {
    try {
      const l = (typeof currentLang === 'string') ? currentLang : 'zh';
      return TABLE[l] ? l : 'zh';
    } catch (_) { return 'zh'; }
  };
  const tr = (k) => (TABLE[lang()] || TABLE.zh)[k];
  // 合集名直接用侧栏那套 i18n，换语言后和导航文字保持一致，不再硬编码中文
  const nameOf = (k) => {
    try { const s = t('nav_' + k); if (s && s !== 'nav_' + k) return s; } catch (_) {}
    return FALLBACK[k];
  };
  const cards = () => {
    try { return (typeof SITE_DATA !== 'undefined' && SITE_DATA.cards) ? SITE_DATA.cards : {}; }
    catch (_) { return {}; }
  };
  const titleOf = (c) => (typeof c.title === 'string' ? c.title : (c.title && (c.title[lang()] || c.title.zh)) || '');

  let refs = null;
  let busy = false;                 // 自己在写文本时，别让 MutationObserver 再触发一轮（否则会自激死循环）
  const setText = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };

  function build() {
    const hero = document.querySelector('.hero-body .hero');
    if (!hero || refs) return;

    // 时钟拆成四段靠 flex 间距，别往字符串里塞空格（中/日文下那两个全角感很强的空格最显散）
    const clock = document.createElement('div');
    clock.className = 'polish-clock rise';   // rise：交给 app.js 的弹簧入场，和 hero 其它块同一条时间线
    clock.innerHTML = '<span class="pc-now"></span><span class="pc-time"></span>' +
      '<span class="pc-dot" aria-hidden="true">·</span><span class="pc-greet"></span>';
    const sub = hero.querySelector('.hero-sub');
    if (sub && sub.parentNode) sub.parentNode.insertBefore(clock, sub.nextSibling);
    else hero.appendChild(clock);

    const bar = document.createElement('div');
    bar.className = 'polish-panels rise';

    // 卡片一：站内收藏（标签 + 三个合集的数量 + 合计）
    const stats = document.createElement('div');
    stats.className = 'polish-panel polish-panel-stats';
    bar.appendChild(stats);
    // 先说这张卡是什么，再列数字，最后给合计，避免一串数字被人看不懂
    const lab = document.createElement('span');
    lab.className = 'polish-chips-label';
    stats.appendChild(lab);
    const chip = {};
    KEYS.forEach((k) => {
      const s = document.createElement('span');
      s.className = 'polish-chip';
      stats.appendChild(s);
      chip[k] = s;
    });
    const sum = document.createElement('span');
    sum.className = 'polish-chip polish-chip-sum';
    stats.appendChild(sum);

    // 卡片二：随便逛逛（按钮 + 一句说明）
    const dice = document.createElement('div');
    dice.className = 'polish-panel polish-panel-dice';
    bar.appendChild(dice);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'polish-dice';
    btn.addEventListener('click', roll);
    dice.appendChild(btn);
    const tip = document.createElement('span');
    tip.className = 'polish-hint';
    dice.appendChild(tip);

    // 整张卡都是热区：卡里就这行字，点到小字以外的空白也该跳
    // （点按钮本身时不再转发，否则一次点击会跳两下）
    dice.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('.polish-dice')) return;
      btn.focus({ preventScroll: true });
      btn.click();
    });

    const anchor = hero.querySelector('.home-stat');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor);
    else hero.appendChild(bar);

    refs = { hero: hero, clock: clock, lab: lab, chip: chip, sum: sum, btn: btn, tip: tip };

    // 首次插进来时补一次入场：app.js 的 playSprings 在 polish 之前就跑完了，
    // 不补这一下，这两块会是硬蹦出来的（其它 hero 块都有弹簧）
    try {
      if (typeof playSprings === 'function' && typeof idx === 'number' && idx === 0) playSprings(0);
    } catch (_) {}
  }

  function roll() {
    // 骰子先抖一下，再跳转（跳转有 620ms 延时，动画来得及走完）
    if (refs && refs.btn) {
      refs.btn.classList.add('is-rolling');
      setTimeout(() => { if (refs && refs.btn) refs.btn.classList.remove('is-rolling'); }, 520);
    }
    const C = cards();
    const pool = [];
    KEYS.forEach((k) => {
      (C[k] || []).forEach((c) => { if (titleOf(c)) pool.push({ section: k, title: titleOf(c) }); });
    });
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    location.hash = '#' + pick.section;
    setTimeout(() => {
      const body = document.querySelector('.slide.active .slide-body');
      if (!body) return;
      const hit = Array.from(body.querySelectorAll('.link-card'))
        .find((el) => el.textContent.indexOf(pick.title) >= 0);
      if (!hit) return;
      hit.scrollIntoView({ block: 'center', behavior: 'smooth' });
      hit.classList.add('polish-hit');
      setTimeout(() => hit.classList.remove('polish-hit'), 1700);
    }, 620);
  }

  function tick() {
    if (!refs) return;
    const d = new Date();
    const h = d.getHours();
    const greet = h < 5 ? tr('n') : (h < 11 ? tr('m') : (h < 18 ? tr('a') : tr('e')));
    refs.clock.querySelector('.pc-now').textContent = tr('now');
    refs.clock.querySelector('.pc-time').textContent =
      String(h).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    refs.clock.querySelector('.pc-greet').textContent = greet;
  }

  // 每次语言变化只换文字，容器不动，避免重复插入
  function refresh() {
    if (!refs) return;
    const C = cards();
    // <html lang> 跟着一起走：读屏和字体回退都看这个，切到日文还挂着 zh-CN 会很别扭
    const LANG_TAG = { zh: 'zh-CN', 'zh-TW': 'zh-TW', en: 'en', ja: 'ja', ko: 'ko', fr: 'fr' };
    try { document.documentElement.lang = LANG_TAG[lang()] || 'zh-CN'; } catch (_) {}
    setText(refs.lab, tr('label'));
    let total = 0;
    KEYS.forEach((k) => {
      const n = Array.isArray(C[k]) ? C[k].length : 0;
      const el = refs.chip[k];
      total += n;
      el.hidden = !n;
      setText(el, n ? nameOf(k) + ' ' + n : '');
    });
    refs.sum.hidden = !total;
    if (total) setText(refs.sum, tr('sum') + ' ' + total + ' ' + tr('all'));
    setText(refs.btn, '🎲 ' + tr('rnd'));
    refs.btn.title = tr('hint');
    setText(refs.tip, tr('hint'));
    tick();
    // 访问量那句的中段：data-i18n 会先把它刷回原文，这里按语言再覆写一次
    const mid = document.querySelector('.visit [data-i18n="home_visit_2"]');
    const fix = VISIT_MID[lang()];
    if (mid && fix) setText(mid, fix);
  }

  // 关于页版本戳
  function stamp() {
    if (document.querySelector('.polish-stamp')) return;
    const grid = document.querySelector('[data-cards="about"]');
    if (!grid) return;
    const host = grid.closest('.slide-body') || grid;
    const el = document.createElement('div');
    el.className = 'polish-stamp';
    el.textContent = '3.5.11 · polish.js · 2026-12-13';
    host.appendChild(el);
  }

  function run() {
    if (busy) return;
    busy = true;
    try { build(); refresh(); stamp(); } catch (_) {}
    // MutationObserver 的回调是微任务，会在这一轮之后触发；放到下一个宏任务再解锁
    setTimeout(() => { busy = false; }, 0);
  }
  run();
  if (!window.__polishClockTimer) window.__polishClockTimer = setInterval(tick, 30000);
  // 语言切换后卡片会整块重建，靠 observer 补刷新；点语言按钮再兜一次，确保文案已经落定
  try {
    const mo = new MutationObserver(() => run());
    const deck = document.getElementById('deck');
    if (deck) mo.observe(deck, { childList: true, subtree: true });
  } catch (_) {}
  document.addEventListener('click', (e) => {
    const b = (e.target && e.target.closest) ? e.target.closest('button[data-lang]') : null;
    if (b) setTimeout(run, 80);
  }, true);
})();

/* ---------- 全站方向键导航：在卡片之间按几何位置移动焦点 ---------- */
(function initArrowNav() {
  const SEL = '.slide.active .link-card, .slide.active .vote-card';

  function list() {
    return Array.from(document.querySelectorAll(SEL)).filter((el) => el.offsetParent !== null);
  }
  function center(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const dir = { ArrowRight: 'r', ArrowLeft: 'l', ArrowDown: 'd', ArrowUp: 'u' }[e.key];
    if (!dir) return;
    const cur = document.activeElement;
    const items = list();
    if (!cur || items.indexOf(cur) < 0) return;   // 只在已经聚焦卡片时才接管方向键
    e.preventDefault();
    const c0 = center(cur);
    let best = null;
    let bestScore = Infinity;
    items.forEach((el) => {
      if (el === cur) return;
      const c = center(el);
      const dx = c.x - c0.x;
      const dy = c.y - c0.y;
      let ok = false;
      if (dir === 'r') ok = dx > 8 && Math.abs(dy) < Math.abs(dx) * 1.8;
      if (dir === 'l') ok = dx < -8 && Math.abs(dy) < Math.abs(dx) * 1.8;
      if (dir === 'd') ok = dy > 8;
      if (dir === 'u') ok = dy < -8;
      if (!ok) return;
      const score = Math.abs(dx) + Math.abs(dy) * 1.8;
      if (score < bestScore) { bestScore = score; best = el; }
    });
    if (best) best.focus({ preventScroll: false });
  }, true);
})();

/* ---------- 键盘彩蛋 ---------- */
(function initKeyEggs() {
  const EGG_WORD = 'guoguo';
  const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  let keys = [];

  function isTypingElsewhere(el) {
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable === true;
  }

  function say(msg) {
    try { if (typeof toast === 'function') { toast(msg); return; } } catch (_) {}
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:38px;transform:translateX(-50%);z-index:99999;' +
      'padding:10px 18px;border-radius:12px;background:rgba(20,26,44,.92);color:#dce9ff;font-size:.86rem;' +
      'border:1px solid rgba(255,255,255,.16);box-shadow:0 12px 36px rgba(0,0,0,.5);';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  function fire(kind) {
    try {
      if (typeof isUnlocked !== 'undefined' && !isUnlocked) {
        isUnlocked = true;
        SITE_DATA.festivals.forEach((f) => renderFestivalCard(f));
        syncEscapeCardVisibility();
        playSprings(idx);
      }
    } catch (_) {}
    try {
      const fake = kind === 'konami'
        ? { id: 'egg_konami', emojis: ['🎉', '✨', '🎊'], effect: 'firework', brightness: 1.5 }
        : { id: 'egg_word', emojis: ['🍀', '✨', '💫'], effect: 'happy', brightness: 1.3 };
      playFestivalEffect(fake);
    } catch (_) {}
    say(kind === 'konami' ? '↑↑↓↓←→←→BA 彩蛋已触发' : '口令正确，隐藏彩蛋已解锁');
  }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (isTypingElsewhere(e.target)) return;
    const k = (e.key || '').toLowerCase();
    if (!k) return;
    keys.push(k);
    if (keys.length > 32) keys = keys.slice(-32);
    if (keys.slice(-KONAMI.length).join('|') === KONAMI.join('|')) {
      keys = [];
      fire('konami');
      return;
    }
    if (keys.join('').endsWith(EGG_WORD)) {
      keys = [];
      fire('word');
    }
  });
})();

/* ---------- 卡片里的站点图标：懒加载 + 异步解码 ---------- */
(function initLazyFavicons() {
  function pass() {
    document.querySelectorAll('.card-container img').forEach((img) => {
      if (img.dataset.lazySet) return;
      img.dataset.lazySet = '1';
      if (!img.hasAttribute('loading')) img.loading = 'lazy';
      if (!img.hasAttribute('decoding')) img.decoding = 'async';
    });
  }
  pass();
  // 换语言会把卡片整块重建，观察器加 120ms 去抖，避免一次重建触发几十轮
  let t = null;
  try {
    const mo = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(pass, 120);
    });
    document.querySelectorAll('.card-container[data-cards]').forEach((c) => {
      mo.observe(c, { childList: true, subtree: true });
    });
  } catch (_) {}
})();

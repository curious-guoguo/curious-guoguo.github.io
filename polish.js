/* =========================================================
   polish.js —— 界面细节与彩蛋（纯增强层，不改动 app.js）
   1) 合集子项的小图标隐藏；卡片本身的站点图标保留（那是站点标识，不是重复）
   2) 卡片外观一律交回 style.css，保持 3.1.1 的紧凑高度与原始阴影
   3) 卡片按「列」排布：某张卡展开时只推下同一列下面的卡，不影响别列
      重排按序号还原，窗口缩放不会把宝藏排序搅乱
   4) 卡片悬停时四周留出余量，不再被裁掉；没有斜向高光
   5) 展开区沿用 style.css 的整宽胶囊，按真实内容高度伸展
   6) 卡片齐顶排列，同一行统一补到该行最高卡的高度，横缝竖缝都对得齐（砖块感）
   7) 首页：问候时钟、站点统计（带说明文字）、随便逛逛
   8) 全站方向键在卡片间移动焦点；关于页带版本戳
   9) 游乐场 / 百宝箱按宝藏程度重排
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

/* 列式排布：列内纵向流，展开只影响本列 */
.card-container.card-cols{display:flex!important;align-items:flex-start;gap:1rem;}
.card-cols > .cg-col{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:1rem;}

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

/* 首页：问候时钟 / 统计徽章 / 随便逛逛 */
.polish-clock{margin-top:.85rem;font-size:.9rem;letter-spacing:.02em;color:rgba(220,233,255,.62);}
.polish-chips{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:1.05rem;}
.polish-chips-label{font-size:.76rem;letter-spacing:.05em;color:rgba(206,222,255,.52);margin-right:1px;}
.polish-chip{font-size:.78rem;padding:4px 11px;border-radius:999px;
  border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);
  color:rgba(226,238,255,.84);}
.polish-chip-sum{color:#e9f0ff;border-color:rgba(150,180,255,.3);background:rgba(126,158,255,.1);}
.polish-dice{cursor:pointer;font:inherit;font-size:.78rem;padding:5px 13px;border-radius:999px;
  margin-left:2px;
  border:1px solid rgba(140,170,255,.45);background:rgba(120,150,255,.16);color:#e6efff;
  transition:background .2s ease,border-color .2s ease,transform .2s ease;}
.polish-dice:hover{background:rgba(140,170,255,.28);border-color:rgba(170,195,255,.6);}
.polish-dice:active{transform:scale(.97);}
.polish-hint{font-size:.74rem;color:rgba(200,218,255,.4);}
html[data-theme="light"] .polish-clock{color:rgba(40,58,88,.6);}
html[data-theme="light"] .polish-chips-label{color:rgba(46,64,96,.55);}
html[data-theme="light"] .polish-chip{border-color:rgba(90,120,170,.22);background:rgba(255,255,255,.7);color:#2b3b57;}
html[data-theme="light"] .polish-chip-sum{border-color:rgba(90,120,180,.4);background:rgba(120,150,220,.12);color:#16233a;}
html[data-theme="light"] .polish-dice{border-color:rgba(90,130,210,.45);background:rgba(90,130,210,.12);color:#1b2b47;}
html[data-theme="light"] .polish-hint{color:rgba(46,64,96,.42);}

/* 被“随便逛逛”点中的卡片闪一下 */
.polish-hit{animation:polishHit 1.6s ease;}
@keyframes polishHit{
  0%,100%{box-shadow:0 20px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.35);}
  18%,62%{box-shadow:0 0 0 3px rgba(150,180,255,.6), 0 18px 44px rgba(0,0,0,.4);}
}

/* 关于页的版本戳 */
.polish-stamp{margin-top:1.4rem;font-size:.74rem;letter-spacing:.03em;color:rgba(210,225,255,.4);}
html[data-theme="light"] .polish-stamp{color:rgba(50,70,105,.45);}`;
  document.head.appendChild(st);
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
    const cols = [];
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'cg-col';
      cols.push(d);
    }
    cards.forEach((card, i) => cols[i % n].appendChild(card));
    oldCols.forEach((col) => col.remove());
    // 齐顶排列：所有列从同一条基线开始，卡片像砖块一样码齐
    cols.forEach((d) => { d.style.paddingTop = '0px'; });
    cols.forEach((d) => c.appendChild(d));
    c.classList.add('card-cols');
    if (typeof window.__syncSplitHeights === 'function') window.__syncSplitHeights();
    if (typeof window.__alignBrickRows === 'function') window.__alignBrickRows();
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
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => containers().forEach(columnize), 180);
  });
})();

/* ---------- 砖块对齐：同一横排取最高的那张，其余补到同高，横缝也对齐 ---------- */
(function initBrickRows() {
  const SEL = '.card-container[data-cards]';

  function align(c, depth) {
    if (!c) return;
    const cols = Array.from(c.children).filter((el) => el.classList.contains('cg-col'));
    if (cols.length < 2) {                       // 单列不存在横向对齐问题
      Array.from(c.querySelectorAll('.link-card')).forEach((el) => { el.style.minHeight = ''; });
      return;
    }
    // 有卡片正展开时先跳过：此时量到的是展开后的高度，会把整行抬高
    if (c.querySelector('.split-card.is-split')) return;

    const cards = cols.map((col) => Array.from(col.children));
    cards.forEach((list) => list.forEach((el) => { el.style.minHeight = ''; }));
    void c.offsetHeight;                          // 清掉旧值后强制重排，量到的是自然高度

    const rowH = [];
    // 向上取整：宁可整行高半像素，也不要某张卡比同排高一半像素
    const hOf = (el) => Math.ceil(el.getBoundingClientRect().height);
    cards.forEach((list) => list.forEach((el, i) => {
      const h = hOf(el);
      if (!rowH[i] || h > rowH[i]) rowH[i] = h;
    }));
    const apply = () => cards.forEach((list) => list.forEach((el, i) => {
      if (rowH[i]) el.style.minHeight = rowH[i] + 'px';
    }));
    apply();
    // 只补一轮：补高后可能重新折行，把那一行抬到真实值即可（多轮会一路往上加）
    let dirty = false;
    cards.forEach((list) => list.forEach((el, i) => {
      const h = hOf(el);
      if (h > rowH[i]) { rowH[i] = h; dirty = true; }
    }));
    if (dirty) apply();
    // 滚动条、字体回流都可能让某张卡晚一步折行，稍后再校一次（最多两层递归）
    const d = depth || 0;
    if (d < 2) setTimeout(() => align(c, d + 1), d ? 320 : 140);
  }

  function all() {
    Array.from(document.querySelectorAll(SEL)).forEach(align);
  }

  window.__alignBrickRows = all;
  all();

  let t = null;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(all, 220);
  });
  // 切页后卡片才拿到真实宽度，之前量的高度不算数，这里补一次
  window.addEventListener('hashchange', () => {
    setTimeout(all, 90);
    setTimeout(all, 320);
  });
  // 字体晚加载、语言切换、图片撑开都可能改变高度，兜底再看一眼
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(all, 60));
  setTimeout(all, 400);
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
      // 收起动画走完再重排一次砖块，免得展开时被跳过的那行一直是旧高度
      clearTimeout(card.__brickT);
      card.__brickT = setTimeout(() => {
        if (typeof window.__alignBrickRows === 'function') window.__alignBrickRows();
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
  const lang = () => {
    try {
      const l = (typeof currentLang === 'string') ? currentLang : 'zh';
      return TABLE[l] ? l : 'zh';
    } catch (_) { return 'zh'; }
  };
  const tr = (k) => (TABLE[lang()] || TABLE.zh)[k];
  const cards = () => {
    try { return (typeof SITE_DATA !== 'undefined' && SITE_DATA.cards) ? SITE_DATA.cards : {}; }
    catch (_) { return {}; }
  };
  const titleOf = (c) => (typeof c.title === 'string' ? c.title : (c.title && (c.title[lang()] || c.title.zh)) || '');

  function paint() {
    const hero = document.querySelector('.hero-body .hero');
    if (!hero || hero.dataset.polished === '1') return;
    hero.dataset.polished = '1';

    const clock = document.createElement('div');
    clock.className = 'polish-clock';
    const sub = hero.querySelector('.hero-sub');
    if (sub && sub.parentNode) sub.parentNode.insertBefore(clock, sub.nextSibling);
    else hero.appendChild(clock);

    const tick = () => {
      const d = new Date();
      const h = d.getHours();
      const greet = h < 5 ? tr('n') : (h < 11 ? tr('m') : (h < 18 ? tr('a') : tr('e')));
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      clock.textContent = tr('now') + ' ' + hh + ':' + mm + ' · ' + greet;
    };
    tick();
    if (!window.__polishClockTimer) window.__polishClockTimer = setInterval(tick, 30000);

    const C = cards();
    const rows = [
      ['arcade', '游乐场'], ['tools', '百宝箱'], ['links', '友情链接'],
    ].filter(([k]) => Array.isArray(C[k]) && C[k].length);

    const bar = document.createElement('div');
    bar.className = 'polish-chips';
    // 先说这一排是什么，再列数字，最后给按钮一句说明，避免一串数字被人看不懂
    const lab = document.createElement('span');
    lab.className = 'polish-chips-label';
    lab.textContent = tr('label');
    bar.appendChild(lab);
    rows.forEach(([k, name]) => {
      const s = document.createElement('span');
      s.className = 'polish-chip';
      s.textContent = name + ' ' + C[k].length;
      bar.appendChild(s);
    });
    const total = rows.reduce((n, [k]) => n + C[k].length, 0);
    if (total) {
      const s = document.createElement('span');
      s.className = 'polish-chip polish-chip-sum';
      s.textContent = tr('sum') + ' ' + total + ' ' + tr('all');
      bar.appendChild(s);
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'polish-dice';
    btn.textContent = '🎲 ' + tr('rnd');
    btn.title = tr('hint');
    btn.addEventListener('click', () => {
      const pool = [];
      ['arcade', 'tools', 'links'].forEach((k) => {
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
    });
    bar.appendChild(btn);
    const tip = document.createElement('span');
    tip.className = 'polish-hint';
    tip.textContent = tr('hint');
    bar.appendChild(tip);

    const anchor = hero.querySelector('.home-stat') || null;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor);
    else hero.appendChild(bar);
  }

  // 关于页版本戳
  function stamp() {
    if (document.querySelector('.polish-stamp')) return;
    const grid = document.querySelector('[data-cards="about"]');
    if (!grid) return;
    const host = grid.closest('.slide-body') || grid;
    const el = document.createElement('div');
    el.className = 'polish-stamp';
    el.textContent = '3.3.2 · polish.js · 2026-12-11';
    host.appendChild(el);
  }

  function run() { try { paint(); stamp(); } catch (_) {} }
  run();
  // 语言切换后 hero 与卡片都会重建，重建后补回
  try {
    const mo = new MutationObserver(() => run());
    const deck = document.getElementById('deck');
    if (deck) mo.observe(deck, { childList: true, subtree: true });
  } catch (_) {}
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

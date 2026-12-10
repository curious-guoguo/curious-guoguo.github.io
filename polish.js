/* =========================================================
   polish.js —— 4.2 的界面细节与彩蛋（纯增强层，不改动 app.js）
   1) 合集子项小图标统一隐藏
   2) 卡片按「列」排布：某张卡展开时只推下同一列下面的卡，不影响别列
   3) 卡片悬停时四周留出余量，不再被裁掉
   4) 游乐场 / 百宝箱按宝藏程度重排
   5) 顶部阅读进度条 + 键盘彩蛋
   ========================================================= */

(function injectPolishStyle() {
  if (document.getElementById('polishStyle')) return;
  const st = document.createElement('style');
  st.id = 'polishStyle';
  st.textContent = `
/* 合集卡子项不再显示小图标（重复且无意义） */
.split-favicon{display:none!important;}

/* 卡片悬停余量：把滚动区本身撑开一点再收回来，阴影与上浮不会被裁 */
.slide-body{padding-left:18px!important;margin-left:-18px;
  padding-right:18px!important;margin-right:-14px;
  padding-top:12px;margin-top:-12px;}
/* 悬停阴影收得紧一点，既好看也放得进上面留出的余量里 */
.link-card:hover{box-shadow:0 14px 34px rgba(0,0,0,.42), 0 2px 6px rgba(0,0,0,.26),
  inset 0 1px 0 rgba(255,255,255,.45)!important;}

/* 列式排布：列内纵向流，展开只影响本列 */
.card-container.card-cols{display:flex!important;align-items:flex-start;gap:1rem;}
.card-cols > .cg-col{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:1rem;}
.card-cols .link-card{min-height:104px;}
.card-cols .link-card .desc{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}

/* 展开动效：按真实内容高度伸展（不再被 300px 上限截断），子项逐条浮现 */
.card-cols .split-items{transition:max-height .5s cubic-bezier(.16,1,.3,1), opacity .26s ease,
  margin-top .5s cubic-bezier(.16,1,.3,1);}
.card-cols .split-items > *{opacity:0;transform:translateY(7px) scale(.985);transform-origin:top center;
  transition:opacity .26s ease, transform .38s cubic-bezier(.16,1,.3,1),
  background .2s ease, border-color .2s ease, color .2s ease;}
.card-cols .split-card.is-split .split-items > *{opacity:1;transform:none;}
.card-cols .split-card.is-split .split-items > *:nth-child(1){transition-delay:.05s;}
.card-cols .split-card.is-split .split-items > *:nth-child(2){transition-delay:.11s;}
.card-cols .split-card.is-split .split-items > *:nth-child(3){transition-delay:.17s;}
.card-cols .split-card.is-split .split-items > *:nth-child(4){transition-delay:.23s;}
.card-cols .split-card.is-split .split-items > *:nth-child(n+5){transition-delay:.29s;}
/* 展开中的卡片浮到上层，阴影不被相邻卡压住 */
.card-cols .split-card.is-split{z-index:3;
  box-shadow:0 18px 46px rgba(0,0,0,.44), 0 2px 8px rgba(0,0,0,.28)!important;}
html[data-theme="light"] .card-cols .split-card.is-split{
  box-shadow:0 18px 40px rgba(60,80,120,.22), 0 2px 8px rgba(60,80,120,.12)!important;}
/* 展开后：标题与子项之间一条极细分隔线，子项更像一组菜单 */
.card-cols .split-card.is-split .split-items{border-top:1px solid rgba(255,255,255,.12);
  padding-top:9px;}
html[data-theme="light"] .card-cols .split-card.is-split .split-items{border-top-color:rgba(40,55,80,.12);}
.card-cols .split-items{gap:5px;}
.card-cols .split-items > *{border-radius:9px;}

/* 顶部阅读进度条 */
#readingBar{position:fixed;top:0;left:0;right:0;height:3px;z-index:9998;pointer-events:none;
  transform:scaleX(0);transform-origin:0 50%;opacity:0;
  background:linear-gradient(90deg,#7aa2ff,#c9a2ff 55%,#ff9ad5);
  box-shadow:0 0 14px rgba(150,150,255,.55);
  transition:opacity .35s ease,transform .12s linear;}

/* 卡片悬停高光扫过 */
.link-card::after{content:'';position:absolute;inset:-40% -60%;pointer-events:none;opacity:0;
  background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.16) 50%,transparent 60%);
  transform:translateX(-45%) rotate(6deg);
  transition:opacity .3s ease,transform .8s cubic-bezier(.22,1,.36,1);}
.link-card:hover::after{opacity:1;transform:translateX(45%) rotate(6deg);}

/* 浅色模式：卡片提亮、文字加深 */
html[data-theme="light"] .link-card{
  background:rgba(255,255,255,.8);
  border-color:rgba(255,255,255,.98);
  box-shadow:0 10px 28px rgba(70,100,170,.13), 0 2px 6px rgba(70,100,170,.07), inset 0 1px 0 #fff;}
html[data-theme="light"] .link-card:hover{
  box-shadow:0 16px 36px rgba(70,100,170,.22), 0 2px 8px rgba(70,100,170,.1), inset 0 1px 0 #fff!important;}
html[data-theme="light"] .link-card .link-title{color:#182235;}
html[data-theme="light"] .link-card .desc{color:rgba(55,72,100,.78);}
html[data-theme="light"] .split-item{background:rgba(255,255,255,.9);
  border-color:rgba(120,150,200,.28);color:#22304a;}
html[data-theme="light"] .split-item:hover{background:#fff;border-color:rgba(90,130,210,.45);}
html[data-theme="light"] .slide-title{color:#16223a;}

@media (prefers-reduced-motion:reduce){
  .link-card::after{transition:none!important;}
}`;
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
  // 只处理由 data.js 渲染出来的卡片容器；隐藏关的 #otherContainer 里有彩蛋卡、位置固定，不能拆列
  const containers = () => Array.from(document.querySelectorAll('.card-container[data-cards]'));

  function trackCount(c) {
    c.classList.remove('card-cols');
    const tpl = getComputedStyle(c).gridTemplateColumns || '';
    c.classList.add('card-cols');
    const n = tpl.split(/\s+/).filter((v) => v && v !== 'none').length;
    return n > 0 ? n : 1;
  }

  function columnize(c) {
    if (!c) return;
    const oldCols = Array.from(c.children).filter((el) => el.classList.contains('cg-col'));
    let cards;
    if (oldCols.length) {
      cards = [];
      oldCols.forEach((col) => { cards.push(...Array.from(col.children)); });
    } else {
      cards = Array.from(c.children);
    }
    if (!cards.length) return;

    const n = trackCount(c);
    const cols = [];
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'cg-col';
      cols.push(d);
    }
    cards.forEach((card, i) => cols[i % n].appendChild(card));
    oldCols.forEach((col) => col.remove());
    cols.forEach((d) => c.appendChild(d));
    c.classList.add('card-cols');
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
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => containers().forEach(columnize), 180);
  });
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

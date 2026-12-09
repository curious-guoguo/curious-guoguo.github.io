/* =========================================================
   polish.js —— 4.2 的界面细节与彩蛋（纯增强层，不改动 app.js）
   1) 合集子项小图标统一隐藏（卡片头部的大图标已经足够）
   2) 顶部阅读进度条
   3) 标题进场动画 + 渐变短横
   4) 卡片悬停高光扫过
   5) 键盘彩蛋：口令 guoguo / 上上下下左右左右BA
   ========================================================= */

(function injectPolishStyle() {
  if (document.getElementById('polishStyle')) return;
  const st = document.createElement('style');
  st.id = 'polishStyle';
  st.textContent = `
/* 合集卡子项不再显示小图标（重复且无意义） */
.split-favicon{display:none!important;}
/* 顶部阅读进度条 */
#readingBar{position:fixed;top:0;left:0;right:0;height:3px;z-index:9998;pointer-events:none;
  transform:scaleX(0);transform-origin:0 50%;opacity:0;
  background:linear-gradient(90deg,#7aa2ff,#c9a2ff 55%,#ff9ad5);
  box-shadow:0 0 14px rgba(150,150,255,.55);
  transition:opacity .35s ease,transform .12s linear;}
/* 标题进场 + 渐变短横 */
.slide-title{position:relative;}
.slide.active .slide-title{animation:polishTitleIn .55s cubic-bezier(.22,1,.36,1) both;}
.slide-title::after{content:'';display:block;width:0;height:4px;margin-top:10px;border-radius:99px;
  background:linear-gradient(90deg,rgba(122,162,255,.95),rgba(201,162,255,.12));
  transition:width .6s cubic-bezier(.22,1,.36,1);}
.slide.active .slide-title::after{width:68px;}
html[data-theme="light"] .slide-title::after{background:linear-gradient(90deg,rgba(58,102,226,.9),rgba(140,104,226,.1));}
@keyframes polishTitleIn{from{opacity:0;transform:translateY(12px);filter:blur(4px);}
  to{opacity:1;transform:none;filter:none;}}
/* 卡片悬停高光扫过 */
.link-card::after{content:'';position:absolute;inset:-40% -60%;pointer-events:none;opacity:0;
  background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.16) 50%,transparent 60%);
  transform:translateX(-45%) rotate(6deg);
  transition:opacity .3s ease,transform .8s cubic-bezier(.22,1,.36,1);}
.link-card:hover::after{opacity:1;transform:translateX(45%) rotate(6deg);}
@media (prefers-reduced-motion:reduce){
  .slide.active .slide-title{animation:none!important;}
  .slide-title::after,.link-card::after{transition:none!important;}
}`;
  document.head.appendChild(st);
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
    document.querySelectorAll('.slide').forEach(s => mo.observe(s, { attributes: true, attributeFilter: ['class'] }));
  } catch (_) { /* 老浏览器就别观测了 */ }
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
        SITE_DATA.festivals.forEach(f => renderFestivalCard(f));
        syncEscapeCardVisibility();
        playSprings(idx);
      }
    } catch (_) { /* 解锁失败不影响下面的特效 */ }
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
    const raw = e.key || '';
    const k = raw.toLowerCase();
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

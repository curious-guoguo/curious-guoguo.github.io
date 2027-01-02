/* =========================================================
   语言、主题与留言板
   ========================================================= */

function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

// 触屏设备也可能配有鼠标。只用真实指针事件切换输入方式，忽略轻触合成的鼠标事件。
const InputMode = (() => {
  const root = document.documentElement;
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  function select(mode) {
    if (root.dataset.input !== mode) root.dataset.input = mode;
  }
  let mouseX, mouseY;
  function pointer(event) {
    if (event.pointerType === 'mouse' && hover.matches) {
      // 窗口缩放或正文让位时，静止指针下方的元素也会更换。此时保留键盘焦点。
      if (event.type === 'pointerover' && event.clientX === mouseX && event.clientY === mouseY) return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      select('mouse');
    } else {
      mouseX = mouseY = undefined;
      select('touch');
    }
  }
  function reset() {
    select(hover.matches ? 'keyboard' : 'touch');
  }
  reset();
  hover.addEventListener('change', reset);
  for (const name of ['pointerover', 'pointerdown', 'pointermove']) {
    window.addEventListener(name, pointer, { capture: true, passive: true });
  }
  window.addEventListener('keydown', event => {
    if (event.key === 'Tab' || event.key.startsWith('Arrow') ||
        (!event.isComposing && !event.target.matches?.('input, textarea, select'))) select('keyboard');
  }, true);
  return {
    get keyboard() { return root.dataset.input === 'keyboard'; },
    get mouse() { return root.dataset.input === 'mouse'; },
    get touch() { return root.dataset.input === 'touch'; }
  };
})();

// 全站共用一个不可点击的提示层，脱离滚动容器和按钮动画。
// 隐藏时取消尚未显示的提示，鼠标点击后的焦点不能把它重新打开。
(() => {
  const hint = document.createElement('div');
  hint.id = 'hoverHint';
  hint.setAttribute('role','tooltip');
  hint.hidden = true;
  document.body.append(hint);
  let anchor, timer, keyboard, pendingRect;
  function clear() {
    if (!anchor) return;
    clearTimeout(timer);
    hint.hidden = true;
    pendingRect = null;
    if (anchor.getAttribute('aria-describedby') === hint.id) anchor.removeAttribute('aria-describedby');
    anchor = null;
  }
  function show() {
    if (!anchor?.isConnected || !anchor.getClientRects().length ||
        (keyboard ? document.activeElement !== anchor : !anchor.matches(':hover')) ||
        anchor.closest('[hidden],[inert],dialog:not([open])')) return clear();
    const r = anchor.getBoundingClientRect();
    pendingRect = null;
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw || getComputedStyle(anchor).visibility !== 'visible') return clear();
    const label = anchor.dataset.hint || anchor.getAttribute('aria-label');
    if (!label) return clear();
    hint.textContent = label;
    hint.hidden = false;
    const gap = 9, w = hint.offsetWidth, h = hint.offsetHeight;
    const x = r.left + (r.width - w)/2;
    const y = r.top - h >= 2*gap ? r.top - h - gap : r.bottom + gap;
    hint.style.left = Math.round(Math.max(gap,Math.min(x,vw-w-gap))) + 'px';
    hint.style.top = Math.round(Math.max(gap,Math.min(y,vh-h-gap))) + 'px';
    if (keyboard && anchor.getAttribute('aria-label') !== label && !anchor.hasAttribute('aria-describedby')) {
      anchor.setAttribute('aria-describedby',hint.id);
    }
  }
  function start(e) {
    const key = e.type === 'focusin';
    if (key ? InputMode.keyboard : e.pointerType === 'mouse' && InputMode.mouse && !e.buttons) {
      const next = e.target.closest('[data-hint],button[aria-label],a[aria-label]');
      if (anchor === next && keyboard === key) return;
      clear();
      // 侧栏展开时已显示名称；文字按钮只显示额外说明。
      if (!next || next.closest('#sidebar,#mobileBottomNav') || next.matches(':disabled')) return;
      const text = next.textContent.trim();
      if (text && (!next.dataset.hint || text === next.dataset.hint)) return;
      anchor = next;
      keyboard = key;
      pendingRect = anchor.getBoundingClientRect();
      timer = setTimeout(show,key ? 320 : 230);
    } else if (!key) clear();
  }
  document.addEventListener('pointerover',start,true);
  document.addEventListener('focusin',start,true);
  document.addEventListener('pointerout',e => {
    if (!e.relatedTarget || (anchor && !anchor.contains(e.relatedTarget))) clear();
  },true);
  document.addEventListener('pointermove',e => {
    if (anchor && (keyboard || !anchor.contains(e.target))) clear();
  },{capture:true,passive:true});
  // 浏览器聚焦或定位到按钮时，较早的滚动通知可能在新指针事件后才送达。
  // 如果按钮没有移动，只保留仍在等待的提示。已出现的提示在滚动时立即关闭。
  document.addEventListener('scroll',() => {
    if (anchor && pendingRect && hint.hidden) {
      const rect = anchor.getBoundingClientRect();
      if (rect.x === pendingRect.x && rect.y === pendingRect.y) return;
    }
    clear();
  },{capture:true,passive:true});
  for (const type of ['pointercancel','pointerdown','keydown','focusout','close','visibilitychange']) {
    document.addEventListener(type,clear,{capture:true,passive:true});
  }
  for (const type of ['blur','pagehide','resize','hashchange']) window.addEventListener(type,clear);
  window.visualViewport?.addEventListener('resize',clear);
  const changes = new MutationObserver(clear);
  changes.observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-rail']});
  for (const panel of document.querySelectorAll('dialog')) changes.observe(panel,{attributes:true,attributeFilter:['open']});
})();

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
}

function externalLink(className, url) {
  const link = element('a', className);
  link.href = url;
  if (!url.startsWith('mailto:')) {
    link.target = '_blank';
    link.rel = 'noopener';
  }
  return link;
}

// 动效只负责画面。功能状态立即更新，重复操作按当前画面重算，系统减弱动态时清掉在途动画。
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const Motion = (() => {
  const running = new Map();
  const enabled = () => !motionQuery.matches && !!Element.prototype.animate && !document.hidden;
  function cancel(el) {
    running.get(el)?.cancel();
    running.delete(el);
  }
  function play(el, frames, duration = 380, delay = 0) {
    if (!el || !enabled()) return;
    cancel(el);
    const animation = el.animate(frames, { duration, delay, fill:'backwards' });
    running.set(el, animation);
    const clear = () => { if (running.get(el) === animation) running.delete(el); };
    animation.finished.then(clear, clear);
    return animation;
  }
  function clear() {
    for (const animation of running.values()) animation.cancel();
    running.clear();
  }
  motionQuery.addEventListener('change', clear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });

  // 小图标可以多弹一点。按键本身和文字留在原位，触控热区不会缩小。
  function pop(el, twist = 0) {
    play(el, [
      {scale:'.74 .68',rotate:-twist+'deg',easing:'cubic-bezier(.18,.72,.34,1)'},
      {scale:'1.17 1.22',rotate:twist+'deg',offset:.42,easing:'ease-in-out'},
      {scale:'.96 .93',rotate:-twist*.28+'deg',offset:.69,easing:'ease-out'},
      {scale:'1.025',rotate:'0deg',offset:.86,easing:'ease-in-out'},
      {scale:'1',rotate:'0deg'}
    ], 430);
  }
  function reveal(el, side = 0, delay = 0) {
    const x = side * 23, y = side ? 0 : 10;
    play(el, [
      {opacity:.22,translate:x+'px '+y+'px',scale:'.98',easing:'cubic-bezier(.18,.74,.24,1)'},
      {opacity:1,translate:-x*.12+'px '+(-y*.17)+'px',scale:'1.008',offset:.58,easing:'ease-in-out'},
      {translate:x*.026+'px 0',scale:'.998',offset:.82,easing:'ease-out'},
      {translate:'0 0',scale:'1',opacity:1}
    ], 370, delay);
  }

  // 内容页共用同一个版心，切换时只移动内容，不缩放文字和导航。
  function changePanel(surface, body, render, side) {
    render();
    if (!enabled()) return;
    const frames = [
      {opacity:.32,translate:(16*side)+'px 0',easing:'cubic-bezier(.17,.69,.23,1)'},
      {opacity:1,translate:(-2.4*side)+'px 0',offset:.6,easing:'ease-in-out'},
      {translate:(.7*side)+'px 0',offset:.8,easing:'ease-out'},
      {translate:'0 0'}
    ];
    play(body,frames,340);
    play(surface.querySelector('.cabin-bar'),frames,340);
  }

  function resize(el, update) {
    if (!enabled()) return update();
    const from = el.offsetHeight;
    cancel(el);
    update();
    const to = el.offsetHeight;
    if (from === to) return;
    play(el, [
      {height:from+'px',easing:'cubic-bezier(.18,.75,.25,1)'},
      {height:(to+Math.sign(to-from)*2)+'px',offset:.72,easing:'ease-in-out'},
      {height:to+'px'}
    ], 295);
  }

  // 拖放、按箭头排序或删除后，按稳定的站点/模块编号衔接新旧行。
  function reorder(list, update) {
    if (!enabled()) return update();
    const key = row => row.dataset.module || row.dataset.siteId;
    const before = new Map();
    for (const row of list.children) if (key(row)) before.set(key(row),row.getBoundingClientRect().top);
    update();
    const moves = [];
    for (const row of list.children) {
      const rect = row.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) continue;
      const dy = before.get(key(row)) - rect.top;
      if (!Number.isFinite(dy) || Math.abs(dy) > .5) moves.push([row,dy]);
    }
    for (const [row,dy] of moves) {
      if (!Number.isFinite(dy)) { reveal(row); continue; }
      play(row, [
        {translate:'0 '+dy+'px',easing:'cubic-bezier(.2,.76,.28,1)'},
        {translate:'0 '+(-Math.sign(dy)*Math.min(4,Math.abs(dy)*.06))+'px',offset:.67,easing:'ease-in-out'},
        {translate:'0 0'}
      ], 355);
    }
  }

  // 主动返回时淡出，跳转和历史导航则立即切换。
  function bindDialog(dialog, close, commit = () => dialog.close()) {
    const surface = dialog.firstElementChild;
    function dismiss() {
      if (!dialog.open || dialog.hasAttribute('data-closing')) return;
      if (!enabled()) return commit();
      dialog.setAttribute('data-closing','');
      const fade = play(dialog, [{opacity:1},{opacity:0}], 155);
      play(surface, [
        {translate:'0 0',easing:'ease-out'},
        {translate:'0 -1px',offset:.23,easing:'ease-in'},
        {translate:'0 9px'}
      ], 155);
      const finish = () => {
        if (!dialog.hasAttribute('data-closing')) return;
        dialog.removeAttribute('data-closing');
        if (dialog.open) commit();
      };
      fade.finished.then(finish, finish);
    }
    dialog.addEventListener('close', () => { dialog.removeAttribute('data-closing'); });
    close.addEventListener('click', dismiss);
    dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
    return dismiss;
  }
  return { play, cancel, pop, reveal, changePanel, resize, reorder, bindDialog };
})();

const i18n = window.SITE_DATA.i18n;

const LANG_META = {
  'zh':    { html: 'zh-CN', giscus: 'zh-CN', poki: 'zh',    label: '中文' },
  'zh-TW': { html: 'zh-TW', giscus: 'zh-TW', poki: 'zh',    label: '繁體中文' },
  'en':    { html: 'en',    giscus: 'en',    poki: 'en',    label: 'English' },
  'ja':    { html: 'ja',    giscus: 'ja',    poki: 'ja',    label: '日本語' },
  'ko':    { html: 'ko',    giscus: 'ko',    poki: 'kr',    label: '한국어' },
  'fr':    { html: 'fr',    giscus: 'fr',    poki: 'fr',    label: 'Français' }
};
const LANGS = Object.keys(LANG_META).map(code => ({ code, label: LANG_META[code].label }));

const THEME_PREFS = [
  { code: 'auto',  key: 'theme_auto' },
  { code: 'dark',  key: 'theme_dark' },
  { code: 'light', key: 'theme_light' }
];

/* ---- 全局状态 ---- */
const storedLang = safeGet('site_lang');
let currentLang = Object.hasOwn(LANG_META, storedLang) ? storedLang : 'zh';

const THEME_MEDIA = window.matchMedia('(prefers-color-scheme: dark)');
// 背景脚本不可用时，节日卡片仍可正常播放其余效果。
window.setBgBrightness = () => {};
let systemIsDark = THEME_MEDIA.matches;
const storedTheme = safeGet('site_theme');
let themePreference = (storedTheme === 'light' || storedTheme === 'dark' || storedTheme === 'auto')
  ? storedTheme : 'dark';

/* ---- 文案获取 ---- */
function t(key) {
  const dict = i18n[currentLang] || i18n.zh;
  return (dict && dict[key]) || (i18n.zh && i18n.zh[key]) || key;
}
function tx(val) {
  if (val == null) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object') return val[currentLang] || val['en'] || val['zh'] || '';
  return String(val);
}

/* ---- 按钮构建 ---- */
function buildLangButtonsHTML() {
  return LANGS.map(l => `<button type="button" data-lang="${l.code}" aria-pressed="false">${l.label}</button>`).join('');
}
function buildThemeButtonsHTML() {
  return THEME_PREFS.map(p =>
    `<button type="button" data-theme="${p.code}" aria-pressed="false" data-i18n="${p.key}">${t(p.key)}</button>`
  ).join('');
}
function updateLangButtons(lang) {
  document.querySelectorAll('button[data-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.lang === lang ? 'true' : 'false');
  });
}
function updateThemeButtons(pref) {
  document.querySelectorAll('button[data-theme]').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.theme === pref ? 'true' : 'false');
  });
}

/* ---- 语言：只更新文本（不含节日重渲染） ---- */
function applyLanguageText(lang) {
  if (!Object.hasOwn(LANG_META, lang)) lang = 'zh';
  currentLang = lang;
  safeSet('site_lang', lang);
  document.documentElement.lang = LANG_META[lang].html;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'));
  });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => {
    el.alt = t(el.getAttribute('data-i18n-alt'));
  });

  updateThemeLabel();
  updateLangButtons(lang);
  syncGiscusLang();

  document.documentElement.classList.remove('lang-pending');
}

/* ---- 主题 ---- */
function resolveTheme(pref) {
  if (pref === 'light') return 'light';
  if (pref === 'dark') return 'dark';
  return systemIsDark ? 'dark' : 'light';
}
// 手动切换时从日月按钮展开新外观。启动、跟随系统和减少动态效果时直接同步。
let themeChange;
function toggleTheme() {
  const next = resolveTheme(themePreference) === 'light' ? 'dark' : 'light';
  if (!document.startViewTransition || motionQuery.matches) {
    applyTheme(next);
    return;
  }
  const root = document.documentElement;
  const trigger = document.getElementById('themeSwitch');
  const anchor = [trigger,document.getElementById('appearanceButton'),document.getElementById('sidebarOpen')].find(el=>el.offsetWidth);
  const box = anchor.getBoundingClientRect();
  root.style.setProperty('--theme-x', (box.left + box.width / 2) + 'px');
  root.style.setProperty('--theme-y', (box.top + box.height / 2) + 'px');
  root.classList.add('changing-theme');
  const transition = document.startViewTransition(() => applyTheme(next));
  themeChange = transition;
  transition.finished.finally(() => {
    if (themeChange !== transition) return;
    root.classList.remove('changing-theme');
    root.style.removeProperty('--theme-x');
    root.style.removeProperty('--theme-y');
    themeChange = null;
  });
}
function updateThemeLabel() {
  const button = document.getElementById('themeSwitch');
  const label = t(resolveTheme(themePreference) === 'light' ? 'theme_dark' : 'theme_light');
  button.setAttribute('aria-label', label);
  button.dataset.hint = label + ' (T)';
}
function syncBrowserColor() {
  const root = document.documentElement;
  const edge = getComputedStyle(root).getPropertyValue('--browser-edge').trim();
  const color = edge || (root.dataset.theme === 'light' ? '#f5f7ff' : '#0b1021');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
}
matchMedia('(max-width:960px) and (display-mode:browser)').addEventListener('change',syncBrowserColor);
function applyTheme(pref) {
  if (pref !== 'auto' && pref !== 'light' && pref !== 'dark') pref = 'dark';
  themePreference = pref;
  safeSet('site_theme', pref);
  const resolved = resolveTheme(pref);

  if (resolved === 'light') document.documentElement.dataset.theme = 'light';
  else document.documentElement.removeAttribute('data-theme');

  syncBrowserColor();
  updateThemeLabel();
  updateThemeButtons(pref);
  syncGiscusTheme(resolved);
}
const onSystemThemeChange = (e) => {
  systemIsDark = e.matches;
  if (themePreference === 'auto') applyTheme('auto');
};
if (THEME_MEDIA.addEventListener) THEME_MEDIA.addEventListener('change', onSystemThemeChange);
else if (THEME_MEDIA.addListener) THEME_MEDIA.addListener(onSystemThemeChange);

/* ---- giscus ---- */
let lastGiscusLang = null;
function syncGiscusLang() {
  const lang = LANG_META[currentLang] ? LANG_META[currentLang].giscus : 'zh-CN';
  if (lang === lastGiscusLang) return;
  try {
    const frame = document.querySelector('iframe.giscus-frame');
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage({ giscus: { setConfig: { lang } } }, 'https://giscus.app');
      lastGiscusLang = lang;
    }
  } catch (e) {}
}
function syncGiscusTheme(theme) {
  try {
    const frame = document.querySelector('iframe.giscus-frame');
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage(
        { giscus: { setConfig: { theme: giscusTheme(theme) } } },
        'https://giscus.app'
      );
    }
  } catch (e) {}
}
window.addEventListener('message', (e) => {
  if (e.origin === 'https://giscus.app' && e.data && e.data.giscus) syncGiscusLang();
});

// 留言板可以在主页数据到达前先打开。后续切换外观或语言时同步到同一框架。
document.querySelector('.giscus').addEventListener('load', event => {
  if (!event.target.matches('iframe.giscus-frame')) return;
  lastGiscusLang = null;
  syncGiscusLang();
  syncGiscusTheme(resolveTheme(themePreference));
}, true);

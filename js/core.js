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
  function pointer(event) {
    select(event.pointerType === 'mouse' && hover.matches ? 'mouse' : 'touch');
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
    get mouse() { return root.dataset.input === 'mouse'; },
    get touch() { return root.dataset.input === 'touch'; }
  };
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

  // 切换太空舱页时，让玻璃从旧边界收放到新边界。只读两次布局，不逐帧改宽高。
  function changePanel(surface, body, render, side) {
    if (!enabled()) return render();
    const old = surface.getBoundingClientRect();
    render();
    const w = surface.offsetWidth, h = surface.offsetHeight;
    if (!w || !h || !old.width || !old.height) return;
    // 面板从原来边界开始，文字和按钮反向缩放，避免窄面板切换到宽目录时被拉扁。
    const sx = old.width/w, sy = old.height/h;
    const frames = [
      [0, 1, 0, 20], [.12, .52, .32, 11], [.26, .19, .8, 3],
      [.45, 0, 1, -2], [.59, -.045, 1, -1], [.81, .012, 1, .5], [1, 0, 1, 0]
    ].map(([offset, remaining, opacity, dx]) => {
      const axis = start => 1 + (start-1) * remaining;
      return {offset, opacity, dx, x:axis(sx), y:axis(sy)};
    });
    play(surface, frames.map(({offset,x,y}) => ({offset, transform:'scale('+x+','+y+')'})), 390);
    const content = frames.map(({offset,opacity,x,y,dx}) => ({
      offset, opacity, scale:(1/x)+' '+(1/y), translate:(dx*side)+'px 0'
    }));
    play(body,content,390);
    play(surface.querySelector('.cabin-bar'),content,390);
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

  // 只有主动关窗走收起动画。跳转、替换面板和历史导航仍然同步交给原生 dialog。
  function bindDialog(dialog, close, commit = () => dialog.close()) {
    const surface = dialog.firstElementChild;
    function dismiss() {
      if (!dialog.open || dialog.hasAttribute('data-closing')) return;
      if (!enabled()) return commit();
      dialog.setAttribute('data-closing','');
      const fade = play(dialog, [{opacity:1},{opacity:0}], 155);
      play(surface, [
        {scale:'1',translate:'0 0',easing:'ease-out'},
        {scale:'1.012 1.008',translate:'0 -1px',offset:.23,easing:'ease-in'},
        {scale:'.943 .91',translate:'0 12px'}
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
    dialog.addEventListener('click', e => { if (e.target === dialog) dismiss(); });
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

  document.getElementById('siteLogo').setAttribute('aria-label', t('nav_home'));
  const trap = document.getElementById('trapCard');
  if (trap) trap.setAttribute('aria-label', t('trap_hint'));
  const moreBtn = document.getElementById('mobileMoreBtn');
  if (moreBtn) moreBtn.setAttribute('aria-label', t('nav_more'));
  const settingsMenu = document.querySelector('#settingsMenu summary');
  if (settingsMenu) settingsMenu.setAttribute('aria-label', t('settings_label'));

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
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyTheme(next);
    return;
  }
  const root = document.documentElement;
  const box = document.getElementById('themeSwitch').getBoundingClientRect();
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
  button.title = label + ' (T)';
}
function applyTheme(pref) {
  if (pref !== 'auto' && pref !== 'light' && pref !== 'dark') pref = 'dark';
  themePreference = pref;
  safeSet('site_theme', pref);
  const resolved = resolveTheme(pref);

  if (resolved === 'light') document.documentElement.dataset.theme = 'light';
  else document.documentElement.removeAttribute('data-theme');

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'light' ? '#ddecff' : '#081937');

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

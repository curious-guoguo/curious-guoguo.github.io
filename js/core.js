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
        { giscus: { setConfig: { theme: theme === 'light' ? 'light' : 'dark' } } },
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

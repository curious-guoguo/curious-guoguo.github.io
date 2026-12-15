/* =========================================================
   语言、主题与留言板
   ========================================================= */

function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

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
function toggleTheme() {
  applyTheme(resolveTheme(themePreference) === 'light' ? 'dark' : 'light');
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

  if (typeof window.setBgTheme === 'function') window.setBgTheme(resolved === 'light');

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'light' ? '#e9edf5' : '#05070d');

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

function mountGiscus() {
  const mount = document.querySelector('.giscus');
  if (!mount || mount.querySelector('script, iframe.giscus-frame')) return;
  const lang = LANG_META[currentLang] ? LANG_META[currentLang].giscus : 'zh-CN';
  const script = document.createElement('script');
  script.src = 'https://giscus.app/client.js';
  script.async = true;
  script.crossOrigin = 'anonymous';
  const attrs = {
    'data-repo': 'curious-guoguo/curious-guoguo.github.io',
    'data-repo-id': 'R_kgDOSc14mw',
    'data-category': 'Announcements',
    'data-category-id': 'DIC_kwDOSc14m84DKhvT',
    'data-mapping': 'pathname',
    'data-strict': '0',
    'data-reactions-enabled': '1',
    'data-emit-metadata': '0',
    'data-input-position': 'bottom',
    'data-theme': document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
    'data-lang': lang,
    'data-loading': 'lazy'
  };
  Object.entries(attrs).forEach(([k, v]) => script.setAttribute(k, v));

  // iframe 由第三方脚本插入。在父容器捕获 load 即可同步加载期间变更的偏好。
  mount.addEventListener('load', event => {
    if (!event.target.matches('iframe.giscus-frame')) return;
    lastGiscusLang = null;
    syncGiscusLang();
    syncGiscusTheme(resolveTheme(themePreference));
  }, true);
  mount.appendChild(script);
}

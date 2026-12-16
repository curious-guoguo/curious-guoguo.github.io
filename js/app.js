// 路由、导航、设置和页面初始化。经典脚本按 index.html 里的 defer 顺序执行。
const slides = [...document.querySelectorAll('.slide')];
const navLinks = [...document.querySelectorAll('a[data-slide]')];
const SLIDE_KEYS = ['home', 'guestbook', 'vote', 'about', 'arcade', 'tools', 'links', 'secret'];
const HIDDEN_IDX = SLIDE_KEYS.indexOf('secret');
let idx = 0;
const HASH_ALIASES = {
  home: ['index', 'main', 'start'],
  guestbook: ['message', 'messages', 'board'],
  vote: ['voting', 'rank'],
  about: ['profile', 'me'],
  arcade: ['game', 'games', 'play'],
  tools: ['tool', 'toolbox'],
  links: ['link', 'friend', 'friends'],
  secret: ['hidden', 'other']
};

function slideFromHash(hash) {
  const raw = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!raw) return 0;
  if (/^\d+$/.test(raw) && Number(raw) < slides.length) return Number(raw);
  return SLIDE_KEYS.findIndex(key => key === raw || HASH_ALIASES[key]?.includes(raw));
}

function updateDocumentTitle() {
  const key = SLIDE_KEYS[idx];
  document.title = 'curious-guoguo | ' + t(key === 'vote' ? 'title_vote' : 'nav_' + key);
}

function syncHash(push) {
  const hash = '#' + SLIDE_KEYS[idx];
  if (location.hash === hash) return;
  try {
    if (push) history.pushState(null, '', hash);
    else history.replaceState(null, '', hash);
  } catch {
    location.hash = hash;
  }
}

// 弹簧入场
class Spring {
  constructor(el, delay = 0) {
    this.el = el; this.delay = delay;
    this.y = 34; this.s = 0.92; this.vy = 0; this.vs = 0;
    this.k = 160; this.d = 16; this.ty = 0; this.ts = 1;
    this.running = false; this.timer = null; this.frame = null; this.last = 0;
    el.classList.add('springing');
    el.style.opacity = '0';
    el.style.transform = `translateY(${this.y}px) scale(${this.s})`;
  }
  start() {
    this.timer = setTimeout(() => {
      this.el.style.opacity = '1';
      this.running = true; this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }, this.delay);
  }
  tick = (now) => {
    if (!this.running) return;
    const dt = Math.min((now - this.last) / 1000, 1 / 30);
    this.last = now;
    const ay = (this.ty - this.y) * this.k - this.vy * this.d;
    this.vy += ay * dt; this.y += this.vy * dt;
    const as = (this.ts - this.s) * this.k - this.vs * this.d;
    this.vs += as * dt; this.s += this.vs * dt;
    this.el.style.transform = `translateY(${this.y}px) scale(${this.s})`;
    if (Math.abs(this.y) < .06 && Math.abs(this.vy) < .06 && Math.abs(this.s - 1) < .0006 && Math.abs(this.vs) < .0006) {
      this.finish(); return;
    }
    this.frame = requestAnimationFrame(this.tick);
  };
  finish() { this.reset(); }
  cancel() { this.reset(); }
  reset() {
    this.running = false;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.timer);
    this.el.classList.remove('springing');
    this.el.style.transform = '';
    this.el.style.opacity = '';
  }
}

const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let prefersReduced = motionQuery.matches;
let springs = [];
function cancelSprings() {
  springs.forEach(spring => spring.cancel());
  springs = [];
}
motionQuery.addEventListener('change', e => {
  prefersReduced = e.matches;
  if (prefersReduced) cancelSprings();
});

function playSprings(i) {
  cancelSprings();
  if (prefersReduced) return;
  // 只对可见卡片做入场动画，搜索到列表末尾时无需等待前面几十张依次入场。
  const elements = [...slides[i].querySelectorAll('.link-card, .vote-card, .rise')];
  const visible = elements.filter(el => {
    if (el.id === 'card-april_fool' || el.id === 'trapCard' || !el.offsetParent) return false;
    const rect = el.getBoundingClientRect();
    return rect.top < innerHeight && rect.bottom > 0;
  });
  springs = visible.map((el, i) => new Spring(el, 50 + i * 38));
  springs.forEach(spring => spring.start());
}

const readingBar = document.getElementById('readingBar');
function updateReadingBar() {
  const body = slides[idx].querySelector('.slide-body');
  const max = body.scrollHeight - body.clientHeight;
  const progress = max > 4 ? Math.min(Math.max(body.scrollTop / max, 0), 1) : 0;
  readingBar.style.transform = `scaleX(${progress.toFixed(4)})`;
  readingBar.style.opacity = progress > 0.004 ? '1' : '0';
}

function prepareSection() {
  const section = SLIDE_KEYS[idx];
  if (section === 'guestbook') mountGiscus();
  else if (section === 'vote') Votes.render();
  else Cards.prepare(section);
}

function activateSlide(target) {
  idx = target;
  safeSet('site_slide', String(idx));
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === idx);
    slide.inert = i !== idx;
  });
  navLinks.forEach(link => {
    const active = Number(link.dataset.slide) === idx;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  mobileMoreBtn.classList.toggle('active', !mobileNav.querySelector('.nav-shortcuts a.active'));
  document.querySelector('.section-search').hidden = idx === 0;
  closePopovers();
  updateDocumentTitle();
  Festivals.syncVisibility();
  prepareSection();
  const body = slides[idx].querySelector('.slide-body');
  body.scrollTop = SLIDE_KEYS[idx] === 'guestbook' ? body.scrollHeight : 0;
  updateReadingBar();
  playSprings(idx);
}

function go(target, fromHistory = false) {
  if (!slides[target]) return;
  closeMobileDrawer();
  Cards.closePreview();
  const changed = idx !== target;
  if (changed) activateSlide(target);
  syncHash(changed && !fromHistory);
}

function applyLanguage(lang) {
  cancelSprings();
  applyLanguageText(lang);
  updateDocumentTitle();
  prepareSection();
  Home.refresh();
  Journal.refresh();
  Search.refresh();
  Festivals.refresh();
  updateReadingBar();
}

// 桌面与移动端共享同一套语言、主题按钮和点击处理。
const mobileNav = document.getElementById('mobileBottomNav');
const mobileMoreBtn = document.getElementById('mobileMoreBtn');
const drawer = document.getElementById('mobileNavExpanded');
const drawerOverlay = document.getElementById('mobileDrawerOverlay');
const mobilePanel = document.getElementById('mobileSettingsPanel');
const mobileGrid = document.getElementById('mobileGridMenu');
const settingsButton = document.getElementById('mobileSettingsBtn');

function selectMobileGroup(selected) {
  for (const button of mobilePanel.querySelectorAll('.mobile-settings-trigger')) {
    const open = button === selected;
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.dataset.target).classList.toggle('open', open);
  }
}

function showMobileSettings(visible) {
  mobileGrid.classList.toggle('is-hidden', visible);
  mobilePanel.classList.toggle('is-hidden', !visible);
  settingsButton.setAttribute('aria-expanded', String(visible));
  selectMobileGroup(null);
}

function setDrawer(open) {
  if (!open && drawer.contains(document.activeElement)) mobileMoreBtn.focus({ preventScroll: true });
  mobileNav.classList.toggle('expanded', open);
  drawerOverlay.classList.toggle('show', open);
  mobileMoreBtn.setAttribute('aria-expanded', String(open));
  drawer.setAttribute('aria-hidden', String(!open));
  drawer.inert = !open;
  showMobileSettings(false);
  if (open) mobileGrid.querySelector('a').focus({ preventScroll: true });
  updateToastPosition();
}

function closeMobileDrawer() {
  if (mobileNav.classList.contains('expanded')) setDrawer(false);
}

function closePopovers(except) {
  for (const el of document.querySelectorAll('.popover[open]')) {
    if (!el.contains(except)) el.open = false;
  }
}

function initSettings() {
  const menu = document.getElementById('settingsMenu');
  const groups = [...menu.querySelectorAll('.settings-group')];
  for (const group of groups) {
    const lang = group.dataset.group === 'lang';
    const html = lang ? buildLangButtonsHTML() : buildThemeButtonsHTML();
    group.querySelector('.settings-sub').innerHTML = html;
    document.getElementById(lang ? 'mobileSubLang' : 'mobileSubTheme').innerHTML = html;
  }
  document.addEventListener('click', e => closePopovers(e.target));
  document.addEventListener('focusin', e => closePopovers(e.target));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const opened = document.querySelector('.popover[open]');
    if (opened) {
      opened.open = false;
      opened.querySelector('summary').focus();
    }
  });
  document.getElementById('themeSwitch').addEventListener('click', toggleTheme);

  function changeSetting(event) {
    const btn = event.target.closest('button[data-lang], button[data-theme]');
    if (!btn) return;
    if (btn.dataset.lang) applyLanguage(btn.dataset.lang);
    else applyTheme(btn.dataset.theme);
    if (event.currentTarget === menu) menu.open = false;
  }
  menu.addEventListener('click', changeSetting);
  mobilePanel.addEventListener('click', changeSetting);
  settingsButton.addEventListener('click', () => showMobileSettings(true));
  document.getElementById('mobileSettingsBack').addEventListener('click', () => showMobileSettings(false));
  for (const button of mobilePanel.querySelectorAll('.mobile-settings-trigger')) {
    button.addEventListener('click', () => {
      selectMobileGroup(button.getAttribute('aria-expanded') === 'true' ? null : button);
    });
  }
}

function updateToastPosition() {
  document.querySelector('.toast')?.classList.toggle('raised', mobileNav.classList.contains('expanded'));
}
let toastTimer;
function toast(message) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = element('div', 'toast');
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.textContent = message;
  updateToastPosition();
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}

async function copyLink(text) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    const previous = document.activeElement;
    const field = element('textarea', 'copy-field');
    field.value = text;
    document.body.append(field);
    field.select();
    try { copied = document.execCommand('copy'); } catch { /* 浏览器禁用剪贴板 */ }
    field.remove();
    previous?.focus({ preventScroll: true });
  }
  toast(copied ? t('toast_copied').replace('{url}', text) : t('toast_copy_failed'));
}

function initNavigation() {
  document.getElementById('siteLogo').addEventListener('click', e => { e.preventDefault(); go(0); });
  for (const link of navLinks) {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      go(Number(link.dataset.slide));
    });
  }
  setDrawer(false);
  mobileMoreBtn.addEventListener('click', () => setDrawer(true));
  mobileMoreBtn.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setDrawer(true);
    }
  });
  drawerOverlay.addEventListener('click', closeMobileDrawer);
  matchMedia('(max-width: 768px)').addEventListener('change', closeMobileDrawer);
  document.getElementById('deck').addEventListener('click', event => {
    const trigger = event.target.closest('[data-copy], [data-action]');
    if (!trigger) return;
    if (trigger.dataset.copy) copyLink(trigger.dataset.copy);
    else Collections.open(trigger);
  });
  window.addEventListener('hashchange', () => {
    const target = slideFromHash(location.hash);
    if (target < 0) syncHash(false);
    else go(target, true);
  });
  document.addEventListener('scroll', updateReadingBar, true);
  window.addEventListener('resize', updateReadingBar);
  // 留言板 iframe 异步撑高时保持底部可见。
  const guestbook = document.querySelector('.giscus');
  new ResizeObserver(() => {
    if (SLIDE_KEYS[idx] !== 'guestbook') return;
    const body = guestbook.closest('.slide-body');
    body.scrollTop = body.scrollHeight;
  }).observe(guestbook);
}

function init() {
  initSettings();
  initNavigation();
  const target = slideFromHash(location.hash);
  const saved = Number(safeGet('site_slide'));
  const start = target >= 0 ? target : slides[saved] ? saved : 0;
  applyTheme(themePreference);
  applyLanguage(currentLang);
  activateSlide(start);
  syncHash(false);
  // 登录回调可能只带查询参数，此时也要让留言板处理授权结果。
  if (new URLSearchParams(location.search).has('giscus')) mountGiscus();
  document.fonts.ready.then(updateReadingBar);
}

init();

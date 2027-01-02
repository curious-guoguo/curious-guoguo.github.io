// 页面功能就绪后，接管文档中的基础导航。
const HIDDEN_IDX = SLIDE_KEYS.indexOf('secret');
let idx = 0;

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

// 动画只控制视觉状态。中断切页、调整窗口或开启减少动态效果，都直接显示最终布局。
// 操作时读取当前系统偏好，避免恢复页面时沿用过期的动效状态。
const springs = new Set();
function cancelSprings() {
  for (const animation of springs) animation.cancel();
  springs.clear();
}
function playSprings(i, filterOnly = false) {
  cancelSprings();
  if (motionQuery.matches || !Element.prototype.animate) return;
  const items = slides[i].querySelectorAll(filterOnly ? '[data-cards] .link-card' :
    '.slide-title, .section-favorites, .cat-bar, .rise, .illustration, .link-card, .vote-card, .project, .profile-bio, .profile-subhead, .history-meta, .personal-pins, .personal-quick, #guestbookStatus, .guest-actions');
  const visible = [];
  for (const item of items) {
    const el = item.parentElement.classList.contains('saved-slot') ? item.parentElement : item;
    if (el.id === 'card-april_fool' || el.id === 'trapCard') continue;
    const { top, bottom, left, height } = el.getBoundingClientRect();
    if (height && top < innerHeight && bottom > 0) visible.push({ el, top, left });
  }
  // 切回首页时标题和卡片从第一帧就能读，只保留位移和回弹。
  const fade = value => i === 0 ? {} : {opacity:value};
  visible.sort((a, b) => a.top - b.top || a.left - b.left);
  const start = document.timeline.currentTime;
  visible.forEach(({ el }, index) => {
    const motion = el.animate([
      { ...fade(.38), translate: '0 13px', easing: 'cubic-bezier(.17,.67,.28,1)' },
      { ...fade(1), translate: '0 -1.6px', offset: .65, easing: 'ease-in-out' },
      { ...fade(1), translate: '0 0' }
    ], { duration: filterOnly ? 290 : 370, delay: Math.min(index * (i ? 8 : 16), 68), fill: 'backwards' });
    if (start != null) motion.startTime = start;
    springs.add(motion);
    motion.onfinish = motion.oncancel = () => springs.delete(motion);
  });
}

// 只移动选中项下的高光。使用实际行高，多行语言、字号改变和连续切页都能重新对齐。
const alignNavigation = (() => {
  const nav = document.getElementById('siteNav');
  const links = [...nav.querySelectorAll(':scope > a,:scope > button')];
  const lens = element('span', 'nav-lens');
  const scroller = nav.closest('.side-scroll');
  lens.setAttribute('aria-hidden', 'true');
  nav.append(lens);
  let drag, suppressClick;
  function place(y, height) {
    lens.style.top = y + 'px';
    lens.style.height = height + 'px';
  }
  function align(animate = false) {
    if (drag?.cells) return;
    const active = nav.querySelector('[data-selected],#sideFavorites[aria-expanded=true]') || nav.querySelector('.active');
    if (!active?.offsetHeight) return;
    const y = active.offsetTop, height = active.offsetHeight;
    const split = getComputedStyle(nav).display === 'grid';
    if (split) {
      nav.classList.remove('has-lens');
      Motion.cancel(lens);
      return;
    }
    if (nav.classList.contains('has-lens') && lens.offsetTop === y && lens.offsetHeight === height) return;
    const start = lens.getBoundingClientRect();
    const bar = nav.getBoundingClientRect();
    Motion.cancel(lens);
    place(y, height);
    nav.classList.add('has-lens');
    if (!animate || !start.height || motionQuery.matches) return;
    const dy = start.top + start.height / 2 - (bar.top + y + height / 2);
    const sign = Math.sign(dy);
    const stretch = Math.min(.25, Math.abs(dy) / 530);
    Motion.play(lens, [
      {translate:'0 '+dy+'px', scale:'1 '+(start.height/height), easing:'cubic-bezier(.35,0,.57,.58)'},
      {translate:'0 '+dy*.52+'px', scale:'1.025 '+(1+stretch), offset:.32, easing:'cubic-bezier(.17,.68,.24,1)'},
      {translate:'0 '+(-sign*4)+'px', scale:'1.022 .91', offset:.65, easing:'ease-in-out'},
      {translate:'0 '+sign+'px', scale:'.992 1.04', offset:.84, easing:'ease-out'},
      {translate:'0 0', scale:'1'}
    ], 405);
  }
  const resize = new ResizeObserver(() => {
    nav.classList.toggle('can-slide', getComputedStyle(nav).display !== 'grid' &&
      scroller.scrollHeight <= scroller.clientHeight + 1);
    align();
  });
  for (const node of [scroller,nav,...links]) resize.observe(node);
  new MutationObserver(() => align(true)).observe(nav, {subtree:true,attributes:true,attributeFilter:['aria-expanded','data-selected','hidden']});
  nav.addEventListener('keydown', e => {
    const i = links.indexOf(e.target);
    if (i < 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const columns = links.filter(link=>link.offsetTop === links[0].offsetTop).length || 1;
    const next = {ArrowUp:i-columns, ArrowDown:i+columns, ArrowLeft:i-1, ArrowRight:i+1,
      Home:0, End:links.length-1}[e.key];
    if (next == null) return;
    e.preventDefault();
    links[(next+links.length)%links.length].focus();
  });

  // 高度不足时，触摸优先交给原生滚动。拖出侧栏或按 Esc 放弃切换。
  function preview(clientY) {
    const y = clientY - drag.top;
    const cells = drag.cells;
    const cell = cells.find(c => y < c.end) || cells.at(-1);
    if (drag.cell !== cell) {
      drag.cell?.link.classList.remove('preview');
      drag.cell = cell;
      cell.link.classList.add('preview');
    }
    const center = Math.max(cells[0].center, Math.min(cells.at(-1).center, y));
    place(center-cell.height/2, cell.height);
  }
  function finish(e) {
    if (!drag || (e && drag.id !== e.pointerId)) return;
    const { id, cells, box } = drag;
    if (!cells) { drag = null; return; }
    const commit = e?.type === 'pointerup' && e.clientX >= box.left && e.clientX <= box.right &&
      e.clientY >= box.top && e.clientY <= box.bottom;
    if (commit) preview(e.clientY);
    const item = drag.cell.link;
    drag = null;
    suppressClick = true;
    item.classList.remove('preview');
    nav.classList.remove('sliding');
    if (nav.hasPointerCapture(id)) nav.releasePointerCapture(id);
    if (commit) item.click();
    align(true);
  }
  nav.addEventListener('pointerdown', e => {
    if (!drag) suppressClick = false;
    if (!e.isPrimary || e.button || drag || !nav.classList.contains('has-lens') || !lens.offsetWidth ||
        e.ctrlKey || e.metaKey || e.altKey || e.shiftKey ||
        (e.pointerType !== 'mouse' && !nav.classList.contains('can-slide'))) return;
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY};
  });
  nav.addEventListener('dragstart', e => { if (drag) e.preventDefault(); });
  nav.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    if (!drag.cells) {
      const dx = Math.abs(e.clientX-drag.x), dy = Math.abs(e.clientY-drag.y);
      if (dx > dy && dx > 8) return finish();
      if (dy < (e.pointerType === 'mouse' ? 5 : 10)) return;
      drag.box = nav.getBoundingClientRect();
      drag.top = drag.box.top;
      drag.cells = links.map((link,i) => {
        const height = link.offsetHeight, end = link.offsetTop + height;
        return {link, height, center:end-height/2, end:(end+(links[i+1]?.offsetTop ?? end))/2};
      });
      nav.setPointerCapture(e.pointerId);
      nav.classList.add('sliding');
      Motion.cancel(lens);
    }
    preview(e.clientY);
  });
  nav.addEventListener('pointerleave', e => {
    if (e.pointerId === drag?.id && !drag.cells) finish();
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) nav.addEventListener(type, e => {
    if (type !== 'lostpointercapture' || e.target === nav) finish(e);
  });
  nav.addEventListener('click', e => {
    if (!suppressClick || !e.detail) return;
    e.preventDefault();
    e.stopPropagation();
    suppressClick = false;
  }, true);
  for (const type of ['blur','resize']) window.addEventListener(type, () => finish());
  document.addEventListener('keydown', e => {
    if (drag && e.key === 'Escape') { e.preventDefault(); finish(); }
  });
  return align;
})();
motionQuery.addEventListener('change', e => {
  if (e.matches) cancelSprings();
});


const readingBar = document.getElementById('readingBar');
function updateReadingBar() {
  const body = slides[idx].querySelector('.slide-body');
  const max = body.scrollHeight - body.clientHeight;
  const progress = max > 4 ? Math.min(Math.max(body.scrollTop / max, 0), 1) : 0;
  readingBar.style.transform = `scaleX(${progress.toFixed(4)})`;
  readingBar.style.opacity = progress > 0.004 ? '1' : '0';
}

// 留言板首次进入定位到输入区。向上阅读后，跨域框架改变高度时保持当前位置。
const Guestbook = (() => {
  const area = document.getElementById('guestScroll');
  const mount = area.querySelector('.giscus');
  const actions = document.getElementById('guestActions');
  const read = document.getElementById('guestRead');
  const write = document.getElementById('guestWrite');
  const active = () => SLIDE_KEYS[idx] === 'guestbook';
  let follow = true, measuredEnd = 0;
  const limit = () => Math.max(0, area.scrollHeight - area.clientHeight);

  function update(max) {
    const top = area.scrollTop;
    read.setAttribute('aria-disabled', String(top <= 2));
    write.setAttribute('aria-disabled', String(Math.abs(top - max) <= 2));
  }
  function layout() {
    if (!active()) return;
    actions.hidden = !mount.offsetHeight || limit() <= 10;
    measuredEnd = limit();
    if (follow) area.scrollTop = measuredEnd;
    update(measuredEnd);
    updateReadingBar();
  }
  function jump(toEnd) {
    const target = toEnd ? write : read;
    if (target.getAttribute('aria-disabled') === 'true') return;
    follow = toEnd;
    measuredEnd = limit();
    area.scrollTo({ top: toEnd ? measuredEnd : 0, behavior: motionQuery.matches ? 'instant' : 'smooth' });
  }
  area.addEventListener('scroll', () => {
    if (!active()) return;
    const max = limit();
    // 旧高度下滚到底部的事件可能晚于 iframe 增高，早于 ResizeObserver。
    // 等布局更新后再切换参照点，避免把自动增长误判成向上滚动。
    if (max > 10) {
      const end = follow && measuredEnd > 10 ? Math.min(measuredEnd, max) : max;
      follow = area.scrollTop >= end - 8 && area.scrollTop <= max + 8;
    }
    update(max);
  }, { passive: true });
  read.addEventListener('click', () => jump(false));
  write.addEventListener('click', () => jump(true));
  const resize = new ResizeObserver(layout);
  resize.observe(mount);
  resize.observe(area);
  resize.observe(document.getElementById('guestbookStatus'));
  return { layout };
})();

function prepareSection() {
  const section = SLIDE_KEYS[idx];
  if (section === 'guestbook') mountGiscus();
  else if (section === 'vote') Votes.render();
  else Cards.prepare(section);
}

let lastSwitch = -Infinity;
function activateSlide(target) {
  const now = performance.now();
  const rapid = now - lastSwitch < 180;
  lastSwitch = now;
  idx = target;
  safeSet('site_slide', String(idx));
  displaySlide(idx);
  alignNavigation(true);
  updateDocumentTitle();
  Festivals.syncVisibility();
  prepareSection();
  const body = slides[idx].querySelector('.slide-body');
  if (SLIDE_KEYS[idx] === 'guestbook') Guestbook.layout();
  else body.scrollTop = 0;
  updateReadingBar();
  if (rapid) cancelSprings();
  else playSprings(idx);
  window.checkGlass?.();
}

function go(target, fromHistory = false) {
  if (!slides[target]) return;
  Sidebar.hide();
  Cards.closePreview();
  const changed = idx !== target;
  if (changed || slides[target].inert || !slides[target].classList.contains('active')) activateSlide(target);
  const article = Journal.route();
  if (article && fromHistory) return;
  syncHash(changed && !fromHistory && !article);
  if (article && !changed) updateDocumentTitle();
}

function applyLanguage(lang) {
  cancelSprings();
  applyLanguageText(lang);
  for (const button of document.querySelectorAll('.page-copy')) {
    button.dataset.hint = t('share_page');
    button.setAttribute('aria-label', button.dataset.hint);
  }
  updateGlassStatus();
  Sidebar.refresh(i18n[currentLang]);
  const menu = document.getElementById('settingsMenu');
  document.getElementById('settingsClose').setAttribute('aria-label', t('modal_close'));
  document.getElementById('settingsBack').setAttribute('aria-label', t('settings_back'));
  if (menu.open) document.getElementById('settingsTitle').textContent =
    document.querySelector('[data-open-pane="' + menu.dataset.paneName + '"] span').textContent;
  alignNavigation();
  updateDocumentTitle();
  prepareSection();
  Home.refresh();
  window.Cabin?.refresh();
  Journal.refresh();
  Search.refresh();
  Festivals.refresh();
  updateReadingBar();
}

function updateGlassStatus() {
  const glass = window.glassQuality;
  const level = document.documentElement.dataset.glass;
  let state = level;
  if (!glass) state = 'unavailable';
  else if (!level) state = 'reduced';
  else if (level === 'lite' && glass.preference === 'auto') state = 'saving';
  else if (level === 'full' && document.documentElement.dataset.ambient === 'still') state = 'still';
  else if (level === 'full' && document.documentElement.dataset.refraction === 'wallpaper') state = 'wallpaper';
  else if (level === 'full' && !document.documentElement.style.getPropertyValue('--round-refract')) state = 'soft';
  for (const tag of document.querySelectorAll('.glass-effective')) {
    const label = t('glass_status_' + state);
    if (tag.textContent !== label) tag.textContent = label;
    tag.dataset.state = state;
  }
}

// 三个分组在同一侧栏切换。搜索结果可以直接定位到选中的选项。
function openPane(name, group) {
  const dialog = document.getElementById('settingsMenu');
  const source = document.querySelector('[data-open-pane="' + name + '"]');
  if (!source) return;
  const changing = dialog.open && dialog.dataset.paneName !== name;
  dialog.dataset.paneName = name;
  for (const pane of dialog.querySelectorAll('[data-pane]')) pane.hidden = pane.dataset.pane !== name;
  document.getElementById('settingsTitle').textContent = source.querySelector('span').textContent;
  document.getElementById('themeSwitch').hidden = name !== 'appearance';
  Sidebar.present(dialog,source);
  if (changing) Motion.reveal(dialog.querySelector('[data-pane="'+name+'"]'));
  dialog.querySelector('.settings-scroll').scrollTop = 0;
  const selected = group && dialog.querySelector('[data-group="' + group + '"] [aria-pressed="true"]');
  const focus = selected || document.getElementById('settingsClose');
  focus.focus({preventScroll:true});
  if (selected) selected.scrollIntoView({block:'nearest'});
  window.checkGlass?.();
}
function revealAppearance(group) {
  requestAnimationFrame(() => {
    if (!document.querySelector('dialog[open]')) openPane(group === 'lang' ? 'settings' : 'appearance', group);
  });
}

function initSettings() {
  const menu = document.getElementById('settingsMenu');
  const glass = window.glassQuality;
  const papers = ['tide', 'aurora', 'sunset'];
  const chosen = document.documentElement.dataset.wallpaper || 'tide';
  const controls = {
    lang: buildLangButtonsHTML,
    theme: buildThemeButtonsHTML,
    wallpaper: () => papers.map(paper =>
      '<button type="button" data-paper="' + paper + '" aria-pressed="' + (chosen === paper) +
      '"><span class="paper-swatch" aria-hidden="true"></span><span data-i18n="paper_' + paper +
      '"></span></button>').join('')
  };
  if (glass) {
    controls.glass = () => ['auto', 'full', 'lite'].map(mode =>
      '<button type="button" data-glass-mode="' + mode + '" data-i18n="glass_' + mode +
      '" aria-pressed="' + (mode === glass.preference) + '"></button>').join('');
  }
  if (glass || (!CSS.supports('backdrop-filter', 'blur(1px)') && !CSS.supports('-webkit-backdrop-filter', 'blur(1px)'))) {
    menu.querySelector('[data-group="glass"]').hidden = false;
  }
  for (const group of menu.querySelectorAll('.settings-group')) {
    if (group.hidden || !controls[group.dataset.group]) continue;
    group.querySelector('.settings-sub').innerHTML = controls[group.dataset.group]();
  }
  document.getElementById('sideArticles').addEventListener('click', Journal.openDirectory);
  const pin = document.getElementById('pinSidebar');
  pin.addEventListener('click', () => Sidebar.setPinned(pin.getAttribute('aria-checked') !== 'true'));
  document.getElementById('sideFavorites').addEventListener('click', event => {
    const source = event.currentTarget;
    if (source.getAttribute('aria-expanded') === 'true') Sidebar.closePanel();
    else window.Cabin?.show('favorites',source);
  });
  document.getElementById('sideGuide').addEventListener('click', event => {
    const source = event.currentTarget;
    if (source.getAttribute('aria-expanded') === 'true') Sidebar.closePanel();
    else window.Cabin?.show('guide',source);
  });
  for (const btn of document.querySelectorAll('[data-open-pane]')) {
    btn.setAttribute('aria-expanded','false');
    btn.addEventListener('click', () => {
      if (menu.open && menu.dataset.paneName === btn.dataset.openPane) Sidebar.closePanel(true);
      else openPane(btn.dataset.openPane);
    });
  }
  document.getElementById('settingsClose').addEventListener('click', () => Sidebar.closePanel());
  document.getElementById('settingsBack').addEventListener('click', () => Sidebar.closePanel(true));
  // 手机抽屉只有一个焦点循环，包含底部三组入口。电脑上 Tab 可以回到页面导航。
  const drawer = document.getElementById('navDrawer');
  drawer.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || e.defaultPrevented) return;
    const nodes = [...drawer.querySelectorAll('a[href], button:enabled, input:enabled')].filter(n=>n.offsetWidth && n.tabIndex >= 0);
    if (nodes[e.shiftKey ? 0 : nodes.length-1] !== document.activeElement) return;
    e.preventDefault();
    nodes[e.shiftKey ? nodes.length-1 : 0]?.focus();
  });
  document.getElementById('sideFavorites').hidden = !window.Cabin?.titleOf('favorites');
  document.getElementById('sideGuide').hidden = !window.Cabin?.titleOf('guide');
  initPageLinks();
  menu.querySelector('#paneHelp').hidden = !window.showShortcutHelp;
  new MutationObserver(updateGlassStatus).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-glass', 'data-refraction', 'data-ambient']
  });
  requestAnimationFrame(updateGlassStatus);
  document.getElementById('themeSwitch').addEventListener('click', toggleTheme);

  function changeSetting(event) {
    const btn = event.target.closest('button[data-lang], button[data-theme], button[data-glass-mode], button[data-paper]');
    if (!btn) return;
    const paper = btn.dataset.paper;
    if (papers.includes(paper)) {
      if (paper === 'tide') delete document.documentElement.dataset.wallpaper;
      else document.documentElement.dataset.wallpaper = paper;
      safeSet('site_wallpaper', paper);
      syncBrowserColor();
      for (const choice of document.querySelectorAll('button[data-paper]')) {
        choice.setAttribute('aria-pressed', String(choice.dataset.paper === paper));
      }
      window.checkGlass?.();
      return;
    }
    if (btn.dataset.glassMode && glass) {
      glass.select(btn.dataset.glassMode);
      updateGlassStatus();
      document.querySelectorAll('button[data-glass-mode]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.glassMode === glass.preference));
      });
      return;
    }
    if (btn.dataset.lang) applyLanguage(btn.dataset.lang);
    else applyTheme(btn.dataset.theme);
  }
  menu.addEventListener('click', changeSetting);
}

let toastTimer;
function toast(message) {
  if (window.Cabin) return Cabin.notice(message);
  let el = document.querySelector('.toast');
  if (!el) {
    el = element('div', 'toast');
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}

async function copyText(text, container = document.body) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    const previous = document.activeElement;
    const field = element('textarea', 'copy-field');
    field.value = text;
    if (!container.isConnected || (container.matches('dialog') && !container.open)) return false;
    container.append(field);
    field.select();
    try { copied = document.execCommand('copy'); } catch { /* 浏览器禁用剪贴板 */ }
    field.remove();
    previous?.focus({ preventScroll: true });
  }
  return copied;
}

async function copyLink(text) {
  const copied = await copyText(text);
  toast(copied ? t('toast_copied').replace('{url}', text) : t('toast_copy_failed'));
}

// 分享按钮跟随每一页的标题。浏览器禁用剪贴板时，在同处显示可全选的公开地址。
function initPageLinks() {
  const template = document.getElementById('pageLinkTemplate');
  for (const slide of slides) {
    const heading = slide.querySelector('.hero-title,.slide-title');
    const name = heading.dataset.i18n;
    if (name) {
      const title = element('span','',heading.textContent);
      title.dataset.i18n = name;
      delete heading.dataset.i18n;
      heading.replaceChildren(title);
    }
    const title = element('span','title-link');
    title.append(...heading.childNodes,template.content.cloneNode(true));
    heading.append(title);
    const button = title.querySelector('.page-copy');
    const manual = title.querySelector('.page-manual');
    button.addEventListener('click', () => sharePage(button));
    manual.addEventListener('focusout', () => { manual.hidden = true; });
    manual.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      manual.hidden = true;
      button.focus({preventScroll:true});
    });
  }
}

// 只分享当前栏目的公开地址。预览参数与登录回调不进入剪贴板。
async function sharePage(button = slides[idx].querySelector('.page-copy')) {
  const section = SLIDE_KEYS[idx];
  const link = new URL('#' + section, document.querySelector('link[rel="canonical"]').href).href;
  const title = button.closest('.title-link');
  const copied = await copyText(link,title);
  if (section !== SLIDE_KEYS[idx] || document.querySelector('dialog[open]') || !button.offsetWidth) return;
  const manual = title.querySelector('.page-manual');
  manual.hidden = copied;
  if (copied) {
    toast(t('journal_copied'));
    return;
  }
  const input = manual.querySelector('input');
  input.value = link;
  input.focus();
  input.select();
  input.scrollIntoView({block:'nearest'});
}

// 只接受固定入口。打开后回到 #home，地址不携带聊天内容，也不触发模型下载。
function entryFromHash() {
  const pane = {'#settings':'settings', '#appearance':'appearance', '#more':'other'}[location.hash];
  if (pane) return () => openPane(pane);
  if(location.hash==='#local-ai')return window.GuideAccess?.openAI;
  if(location.hash==='#ask-g'&&document.getElementById('askG'))return ()=>Cabin.show('guide');
}

// 快速横拖后紧接着轻点，浏览器有时只发送 pointerup，省略 click。
// 仅在同一个触摸目标内松手才算点选。竖向滚动、取消和拖出均不触发。
function releasedTap(e, cell) {
  if (e?.type !== 'pointerup' || e.pointerType !== 'touch' || !cell) return null;
  return cell.contains(document.elementFromPoint(e.clientX,e.clientY)) ? cell : null;
}

// 手势已经提交或取消时，阻止浏览器在原坐标补点新打开的菜单。
// 保留键盘、辅助技术和程序触发的点击，以及未接管的原生操作。
function guardGestureClicks(bar, handled, signal) {
  bar.addEventListener('touchend',e => {
    if (handled() && e.cancelable && !e.touches.length) e.preventDefault();
  },{passive:false,signal});
  bar.addEventListener('click',e => {
    if (!e.detail || !handled()) return;
    e.preventDefault();
    e.stopPropagation();
  },{capture:true,signal});
}

// 底栏只有一片活动玻璃。拖动期间仅预览，抬手后仍由原来的入口负责导航。
function initMobileBar() {
  const bar = document.getElementById('mobileBottomNav');
  const cells = [...bar.querySelectorAll('a,button')];
  const lens = element('i','tab-glass');
  const mobile = matchMedia('(max-width:960px)');
  const drawer = document.getElementById('navDrawer');
  lens.setAttribute('aria-hidden','true');
  bar.append(lens);
  bar.classList.add('has-glass');
  let gesture, preview, suppress = false, scroller, last = 0, distance = 0;
  const position = i => { lens.style.translate = (i*100)+'% 0'; };
  function follow() {
    if (gesture?.sliding) return;
    const index = cells.findIndex(cell => cell.classList.contains('active'));
    position(Math.max(0,index));
  }
  function reset() {
    scroller = null;
    distance = last = 0;
    bar.removeAttribute('data-compact');
    follow();
  }
  new MutationObserver(() => {
    if (gesture) finish();
    reset();
  }).observe(document.getElementById('deck'),{subtree:true,attributes:true,attributeFilter:['inert']});
  // 只接收当前正文的纵向滚动。顶部回拉、底部回弹或横向滚动不改变底栏。
  function onScroll(e) {
    const node = e.target;
    if (!mobile.matches || gesture || drawer.open || !node.closest?.('.page-host') ||
        !node.closest('.slide.active,dialog[open]') || node.closest('[inert]') ||
        node.matches('input,textarea,select') || node.scrollHeight <= node.clientHeight+2) return;
    const y = Math.min(node.scrollHeight-node.clientHeight,Math.max(0,node.scrollTop));
    if (scroller !== node) {
      scroller = node;
      last = 0;
      distance = 0;
    }
    const delta = y-last;
    last = y;
    if (!delta && y > 0) return;
    if (Math.sign(delta) !== Math.sign(distance)) distance = 0;
    distance += delta;
    if (y <= 8 || distance < -10) bar.removeAttribute('data-compact');
    else if (y > 32 && distance > 24) bar.setAttribute('data-compact','');
  }
  document.addEventListener('scroll',onScroll,{capture:true,passive:true});
  bar.addEventListener('focusin',() => {
    if (document.documentElement.dataset.input === 'keyboard') bar.removeAttribute('data-compact');
  });
  bar.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || gesture) return;
    suppress = false;
    gesture = {id:e.pointerId,x:e.clientX,y:e.clientY,cell:e.target.closest('a,button')};
    bar.setAttribute('data-holding','');
  });
  bar.addEventListener('dragstart',e => { if (gesture) e.preventDefault(); });
  function slide(x) {
    gesture.x = x;
    const {left,width} = cells[0].getBoundingClientRect();
    if (!width) return;
    const i = Math.min(cells.length-1,Math.max(0,(x-left)/width-.5));
    position(i);
    const cell = cells[Math.round(i)];
    if (preview !== cell) {
      preview?.removeAttribute('data-preview');
      preview = cell;
      cell.setAttribute('data-preview','');
    }
  }
  // 手指按下时底栏可能还在收放。即使手指停住，也要按这一帧的图标位置对齐。
  new ResizeObserver(() => {
    if (gesture?.sliding) slide(gesture.x);
  }).observe(bar);
  bar.addEventListener('pointermove',e => {
    if (e.pointerId !== gesture?.id) return;
    if (!gesture.sliding) {
      const dx = Math.abs(e.clientX-gesture.x), dy = Math.abs(e.clientY-gesture.y);
      if (dy > 8 && dy > dx) return finish();
      if (dx < 6) return;
      gesture.sliding = true;
      bar.setPointerCapture(e.pointerId);
      bar.setAttribute('data-sliding','');
    }
    slide(e.clientX);
  });
  function finish(e) {
    if (!gesture || (e && gesture.id !== e.pointerId)) return;
    const {id,sliding} = gesture;
    const box = bar.getBoundingClientRect();
    const inside = e?.type === 'pointerup' && e.clientX >= box.left && e.clientX <= box.right &&
      e.clientY >= box.top && e.clientY <= box.bottom;
    if (sliding && inside) slide(e.clientX);
    const choice = sliding ? preview : releasedTap(e,gesture.cell);
    gesture = preview = null;
    suppress = sliding || !inside || !!choice;
    choice?.removeAttribute('data-preview');
    bar.removeAttribute('data-sliding');
    bar.removeAttribute('data-holding');
    if (bar.hasPointerCapture(id)) bar.releasePointerCapture(id);
    if (inside && choice) choice.click();
    follow();
  }
  guardGestureClicks(bar,() => suppress);
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    bar.addEventListener(type,e => { if (type !== 'lostpointercapture' || e.target === bar) finish(e); });
  }
  bar.addEventListener('pointerleave',e => { if (gesture && !gesture.sliding && e.pointerType === 'mouse') finish(); });
  document.addEventListener('keydown',e => { if (e.key === 'Escape') finish(); });
  document.addEventListener('visibilitychange',() => { if (document.hidden) finish(); });
  window.addEventListener('blur',() => finish());
  // 手机浏览器收起地址栏也会触发 resize。宽度不变时不打断拖动或展开底栏。
  let lastWidth = innerWidth;
  window.addEventListener('resize',() => {
    if (innerWidth === lastWidth) return;
    lastWidth = innerWidth;
    finish();
    reset();
  });
  // 页面或工具切换后恢复文字。仅更换选项时保持正文滚动位置。
  const panels = new MutationObserver(reset);
  for (const panel of document.querySelectorAll('dialog:not(#navDrawer)')) {
    panels.observe(panel,{attributes:true,attributeFilter:['open','data-page']});
  }
  follow();
}

// 分段控件支持点选、横拖和方向键。触摸时让竖向阅读优先，划出再松手不提交。
function initSegmentInput(bar) {
  const controller = new AbortController();
  const {signal} = controller;
  let press, preview, suppress = false;
  function point(e) {
    const cells = bar.querySelectorAll('button');
    let nearest, best = Infinity;
    for (const cell of cells) {
      const r = cell.getBoundingClientRect();
      if (e.clientY < r.top-2 || e.clientY > r.bottom+2) continue;
      const d = Math.abs(e.clientX-r.x-r.width/2);
      if (d < best) { nearest = cell; best = d; }
    }
    if (nearest === preview) return;
    preview?.removeAttribute('data-preview');
    preview = nearest;
    preview?.setAttribute('data-preview','');
  }
  function end(e) {
    if (!press || (e && e.pointerId !== press.id)) return;
    const {id,drag} = press;
    const r = bar.getBoundingClientRect();
    const inside = e?.type === 'pointerup' && e.clientX >= r.left && e.clientX <= r.right &&
      e.clientY >= r.top && e.clientY <= r.bottom;
    if (drag && inside) point(e);
    const target = drag ? preview : releasedTap(e,press.cell);
    press = preview = null;
    suppress = drag || !inside || !!target;
    target?.removeAttribute('data-preview');
    bar.removeAttribute('data-dragging');
    if (bar.hasPointerCapture(id)) bar.releasePointerCapture(id);
    if (inside && target?.isConnected) target.click();
  }
  bar.addEventListener('pointerdown',e => {
    const cell = e.target.closest('button');
    if (!e.isPrimary || e.button || press || !cell) return;
    suppress = false;
    press = {id:e.pointerId,x:e.clientX,y:e.clientY,cell};
  });
  bar.addEventListener('pointermove',e => {
    if (press?.id !== e.pointerId) return;
    if (!press.drag) {
      const dx = Math.abs(e.clientX-press.x), dy = Math.abs(e.clientY-press.y);
      if (dy > 8 && dy > dx && e.pointerType !== 'mouse') return end();
      if (Math.max(dx,dy) < 7) return;
      press.drag = true;
      bar.setPointerCapture(e.pointerId);
      bar.setAttribute('data-dragging','');
    }
    point(e);
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    bar.addEventListener(type,e => { if (type !== 'lostpointercapture' || e.target === bar) end(e); });
  }
  bar.addEventListener('pointerleave',e => {
    if (press && !press.drag && e.pointerType === 'mouse') end();
  });
  guardGestureClicks(bar,() => suppress,signal);
  bar.addEventListener('keydown',e => {
    if (e.altKey || e.metaKey || e.ctrlKey || !e.target.matches('button')) return;
    const buttons = [...bar.querySelectorAll('button')];
    const i = buttons.indexOf(e.target);
    const next = {Home:0,End:buttons.length-1,ArrowLeft:i-1,ArrowRight:i+1}[e.key];
    if (next == null) return;
    e.preventDefault();
    e.stopPropagation();
    const target = buttons[(next+buttons.length)%buttons.length];
    target.focus({preventScroll:true});
    target.click();
  });
  for (const event of ['blur','resize']) window.addEventListener(event,() => end(),{signal});
  document.addEventListener('keydown',e => { if (press && e.key === 'Escape') { e.preventDefault(); end(); } },{signal});
  document.addEventListener('visibilitychange',() => { if (document.hidden) end(); },{signal});
  return () => { end(); controller.abort(); };
}

// 设置、分类和玻璃细调共用一块滑动选中标记。动态页面关闭时释放监听。
function initChoiceGroup(group) {
  const actions = group.classList.contains('side-actions');
  const category = group.classList.contains('cat-bar');
  const selected = actions ? 'aria-expanded' : 'aria-pressed';
  const lens = element('i','choice-glass');
  lens.setAttribute('aria-hidden','true');
  group.append(lens);
  group.classList.add('has-choice');
  function align(move) {
    const cell = group.querySelector('button[data-preview]') || group.querySelector('button['+selected+'=true]');
    if (!cell?.offsetWidth || (actions && !group.closest('#navDrawer'))) {
      Motion.cancel(lens);
      lens.hidden = true;
      return;
    }
    const x = cell.offsetLeft, y = cell.offsetTop, w = cell.offsetWidth, h = cell.offsetHeight;
    if (!lens.hidden && x === lens.offsetLeft && y === lens.offsetTop && w === lens.offsetWidth && h === lens.offsetHeight) return;
    const from = lens.getBoundingClientRect();
    Motion.cancel(lens);
    lens.hidden = false;
    Object.assign(lens.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    if (!move || !from.width || motionQuery.matches) return;
    const to = lens.getBoundingClientRect();
    const dx = from.x-to.x+(from.width-to.width)/2, dy = from.y-to.y+(from.height-to.height)/2;
    Motion.play(lens,[
      { translate:dx+'px '+dy+'px',scale:(from.width/w)+' '+(from.height/h),easing:'cubic-bezier(.28,0,.52,.68)' },
      { translate:dx*.57+'px '+dy*.57+'px',scale:'1.12 1.05',offset:.32,easing:'cubic-bezier(.14,.67,.27,1)' },
      { translate:-Math.sign(dx)*2+'px '+(-Math.sign(dy)*1.4)+'px',scale:'1.018 .98',offset:.72,easing:'ease-out' },
      { translate:'0 0',scale:'1' }
    ],390);
  }
  const size = new ResizeObserver(() => align(false));
  function observeButtons() {
    size.disconnect();
    size.observe(group);
    for (const cell of group.querySelectorAll('button')) size.observe(cell);
    align(false);
  }
  const selection = new MutationObserver(() => align(true));
  selection.observe(group,{subtree:true,attributes:true,attributeFilter:[selected,'data-preview']});
  // 分类按钮会在首次进入或切换语言时创建，选中块始终复用。
  const buttons = category ? new MutationObserver(observeButtons) : null;
  buttons?.observe(group,{childList:true});
  const unbind = group.matches('.cat-bar,.tune-choices') ? initSegmentInput(group) : null;
  observeButtons();
  return () => {
    selection.disconnect();
    buttons?.disconnect();
    size.disconnect();
    unbind?.();
    Motion.cancel(lens);
  };
}

function initGlassControls() {
  for (const group of document.querySelectorAll('.settings-group:not([data-group=wallpaper]) .settings-sub,.side-actions,.cat-bar')) {
    initChoiceGroup(group);
  }
  const timers = new WeakMap();
  document.addEventListener('click',e => {
    const knob = e.target.closest?.('.cabin-switch')?.querySelector('i');
    if (!knob || motionQuery.matches) return;
    clearTimeout(timers.get(knob));
    knob.setAttribute('data-moving','');
    timers.set(knob,setTimeout(()=>knob.removeAttribute('data-moving'),165));
  },true);
}


function initSidebarMotion() {
  const drawer = document.getElementById('navDrawer');
  const side = document.getElementById('sidebar');
  // 横向往左扫收回抽屉，纵向滚动或划过导航不触发。
  let swipe;
  drawer.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.pointerType === 'mouse' || !side.contains(e.target) || e.target.closest('input')) return;
    swipe = {id:e.pointerId, x:e.clientX, y:e.clientY, distance:0};
  });
  drawer.addEventListener('pointermove', e => {
    if (e.pointerId !== swipe?.id) return;
    const dx = swipe.x-e.clientX, dy = Math.abs(e.clientY-swipe.y);
    if (!swipe.started) {
      if (dy > 8 && dy > dx) { swipe = null; return; }
      if (dx < 12) return;
      swipe.started = true;
      drawer.setPointerCapture(e.pointerId);
      Motion.cancel(side);
    }
    swipe.distance = Math.max(0, dx);
    if (!motionQuery.matches) side.style.translate = -swipe.distance+'px 0';
  });
  // 已接管的拖动不再启动浏览器的惯性滚动，收起后紧接着的轻点仍能生成 click。
  drawer.addEventListener('touchmove', e => {
    if (e.cancelable && e.touches.length === 1 && (swipe?.started || side.querySelector('.sliding'))) e.preventDefault();
  }, {passive:false});
  function endSwipe(e) {
    if (!swipe || (e && e.pointerId !== swipe.id)) return;
    const {started, distance} = swipe;
    swipe = null;
    if (!started) return;
    const from = side.style.translate;
    side.style.removeProperty('translate');
    if (e?.type === 'pointerup' && distance > Math.min(90, side.offsetWidth*.25)) Sidebar.closeDrawer();
    else if (from && drawer.open) Motion.play(side, [
      {translate:from, easing:'cubic-bezier(.2,.8,.34,1)'},{translate:'3px 0',offset:.7},{translate:'0 0'}
    ], 285);
  }
  drawer.addEventListener('pointerup', endSwipe);
  drawer.addEventListener('pointercancel', endSwipe);
  drawer.addEventListener('close', () => endSwipe());
  window.addEventListener('resize', () => endSwipe());
}

// 用收起侧栏时的正文宽度算列数。侧栏动画期间，每一列只跟着变宽或变窄。
// 仍交给 CSS 的 auto-fit 处理项目数少于总列数的情况。
function initDirectoryColumns() {
  const host = document.querySelector('.page-host');
  const desktop = matchMedia('(min-width:961px)');
  const selector = '[data-cards=tools],[data-cards=arcade],[data-cards=about],.vote-grid,#otherContainer,' +
    '.boardgames-grid,.settings-preferences,.app-motion,.game-group[data-source=boardgames] .game-links,.collection-links';
  const root = document.documentElement;
  const previous = new WeakMap();
  const size = new ResizeObserver(entries => {
    const css = getComputedStyle(host);
    const rem = parseFloat(getComputedStyle(root).fontSize);
    const extra = parseFloat(css.marginInlineStart) - parseFloat(css.getPropertyValue('--rail-rest'));
    const updates = [];
    for (const {target:grid,contentRect:{width}} of entries) {
      if (!desktop.matches || !width || !Number.isFinite(extra)) {
        previous.delete(grid);
        updates.push([grid,'']);
        continue;
      }
      const style = getComputedStyle(grid);
      const unit = style.getPropertyValue('--tile-min').trim();
      const min = parseFloat(unit) * (unit.endsWith('rem') ? rem : 1);
      if (!min) continue;
      const gap = parseFloat(style.columnGap) || 0;
      // 仅窗口、字号或间距改变时重新分列。侧栏的逐帧变化由 CSS 百分比吸收。
      const key = [root.clientWidth,min,gap].join('/');
      if (previous.get(grid) === key) continue;
      previous.set(grid,key);
      const columns = Math.max(1,Math.floor((width+extra+gap+.01)/(min+gap)));
      // 留出亚像素舍入余量，避免刚好在临界宽度时换行。
      updates.push([grid,'calc((100% - '+gap*(columns-1)+'px) / '+columns+' - .125px)']);
    }
    for (const [grid,value] of updates) {
      if (grid.style.getPropertyValue('--tile-fit') !== value) grid.style.setProperty('--tile-fit',value);
    }
  });
  function track(node,add) {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const visit = grid => add ? size.observe(grid) : size.unobserve(grid);
    if (node.matches(selector)) visit(node);
    node.querySelectorAll(selector).forEach(visit);
  }
  track(host,true);
  // 设置、游戏目录和个人收藏会在进入页面时生成。
  new MutationObserver(changes => {
    for (const change of changes) {
      for (const child of change.removedNodes) track(child,false);
      for (const child of change.addedNodes) track(child,true);
    }
  }).observe(host,{childList:true,subtree:true});
}


function initNavigation() {
  initDirectoryColumns();
  initSidebarMotion();
  initMobileBar();
  initGlassControls();
  function navigate(target) {
    if (idx === target) {
      const body = slides[target].querySelector('.slide-body');
      const instant = motionQuery.matches || body.scrollTop > body.clientHeight * 3;
      body.scrollTo({top:0, behavior:instant ? 'instant' : 'smooth'});
    }
    go(target);
  }
  for (const link of navLinks) {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate(Number(link.dataset.slide));
    });
  }
  document.getElementById('deck').addEventListener('click', event => {
    const trigger = event.target.closest('[data-copy], [data-action]');
    if (!trigger) return;
    if (trigger.dataset.copy) copyLink(trigger.dataset.copy);
    else Collections.open(trigger);
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    cancelSprings();
    displaySlide(idx);
  });
  function followAddress() {
    // 页面切换后不能让原来的弹窗继续挡住内容。
    const article = Journal.route();
    const entry = entryFromHash();
    for (const dialog of document.querySelectorAll('dialog[open]')) {
      if (!article || !dialog.matches('.reader')) dialog.close();
    }
    const target = entry ? 0 : article?.slide ?? slideFromHash(location.hash);
    go(target < 0 ? idx : target, true);
    if (article) article.open();
    else updateDocumentTitle();
    entry?.();
  }
  // 返回时先同步栏目和阅读器。随后到达的同一次 hashchange 不能关闭刚打开的面板。
  let restoredAddress;
  window.addEventListener('popstate', () => {
    restoredAddress = location.href;
    followAddress();
  });
  window.addEventListener('hashchange', event => {
    if (event.newURL === restoredAddress) {
      restoredAddress = null;
      return;
    }
    if (event.newURL === location.href) followAddress();
  });
  document.addEventListener('scroll', updateReadingBar, true);
  window.addEventListener('resize', updateReadingBar);
}

function init() {
  initSettings();
  initNavigation();
  const article = Journal.route();
  const entry = entryFromHash();
  const target = entry ? 0 : article?.slide ?? slideFromHash(location.hash);
  const saved = Number(safeGet('site_slide'));
  const start = target >= 0 ? target : slides[saved] ? saved : 0;
  applyTheme(themePreference);
  applyLanguage(currentLang);
  activateSlide(start);
  if (article) article.open();
  else syncHash(false);
  // 登录回调可能只带查询参数，此时也要让留言板处理授权结果。
  if (new URLSearchParams(location.search).has('giscus')) mountGiscus();
  document.fonts.ready.then(updateReadingBar);
  window.Cabin?.start();
  entry?.();
}


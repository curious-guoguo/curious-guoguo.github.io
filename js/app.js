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
      { ...fade(.28), translate: '0 19px', scale: '.974 .945', easing: 'cubic-bezier(.16,.72,.26,1)' },
      { ...fade(1), translate: '0 -3.5px', scale: '1.008 1.018', offset: .53, easing: 'ease-in-out' },
      { ...fade(1), translate: '0 1.2px', scale: '.998 .994', offset: .76, easing: 'ease-out' },
      { ...fade(1), translate: '0 -.45px', scale: '1.001 1.002', offset: .90, easing: 'ease-in-out' },
      { ...fade(1), translate: '0 0', scale: '1' }
    ], { duration: filterOnly ? 410 : 520, delay: Math.min(index * (i ? 12 : 24), 108), fill: 'backwards' });
    if (start != null) motion.startTime = start;
    springs.add(motion);
    motion.onfinish = motion.oncancel = () => springs.delete(motion);
  });
}

// 只移动选中项下的高光。使用实际行高，多行语言、字号改变和连续切页都能重新对齐。
const alignNavigation = (() => {
  const nav = document.getElementById('siteNav');
  const links = [...nav.querySelectorAll('a')];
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
    const active = nav.querySelector('.active');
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
    const stretch = Math.min(.44, Math.abs(dy) / 380);
    Motion.play(lens, [
      {translate:'0 '+dy+'px', scale:'1 '+(start.height/height), easing:'cubic-bezier(.35,0,.57,.58)'},
      {translate:'0 '+dy*.52+'px', scale:'.95 '+(1+stretch), offset:.32, easing:'cubic-bezier(.17,.68,.24,1)'},
      {translate:'0 '+(-sign*4)+'px', scale:'1.022 .91', offset:.65, easing:'ease-in-out'},
      {translate:'0 '+sign+'px', scale:'.992 1.04', offset:.84, easing:'ease-out'},
      {translate:'0 0', scale:'1'}
    ], 405);
    Motion.pop(active.querySelector('svg'), 5);
  }
  const resize = new ResizeObserver(() => {
    nav.classList.toggle('can-slide', getComputedStyle(nav).display !== 'grid' &&
      scroller.scrollHeight <= scroller.clientHeight + 1);
    align();
  });
  for (const node of [scroller,nav,...links]) resize.observe(node);
  nav.addEventListener('keydown', e => {
    const i = links.indexOf(e.target);
    if (i < 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const columns = getComputedStyle(nav).display === 'grid' ? 2 : 1;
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
  // “写留言”对齐输入框。页末的同级入口可以继续下滚查看。
  const limit = () => Math.max(0, area.scrollHeight -
    (area.querySelector('.section-directory')?.offsetHeight || 0) - area.clientHeight);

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
  window.Cabin?.placeDirectory(slides[idx]);
  alignNavigation(true);
  closePopovers();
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
  document.getElementById('settingsMenu').close();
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
  updateGlassStatus();
  Sidebar.refresh(i18n[currentLang]);
  const menu = document.getElementById('settingsMenu');
  document.getElementById('settingsClose').setAttribute('aria-label', t('modal_close'));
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

function closePopovers(except) {
  for (const el of document.querySelectorAll('.popover[open]')) {
    if (!el.contains(except)) el.open = false;
  }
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

// 三个入口共用一种对话框。搜索也走这个入口，使语言和外观直接定位到当前选项。
function openPane(name, group) {
  const dialog = document.getElementById('settingsMenu');
  const source = document.querySelector('[data-open-pane="' + name + '"]');
  if (!source) return;
  Sidebar.hide();
  closePopovers();
  if (!dialog.open) (source.closest('#navDrawer') ? document.getElementById('sidebarOpen') : source).focus({preventScroll:true});
  dialog.dataset.paneName = name;
  for (const pane of dialog.querySelectorAll('[data-pane]')) pane.hidden = pane.dataset.pane !== name;
  document.getElementById('settingsTitle').textContent = source.querySelector('span').textContent;
  document.getElementById('themeSwitch').hidden = name !== 'appearance';
  document.getElementById('allSections').hidden = name !== 'other' || !window.Cabin;
  dialog.querySelector('.page-manual').hidden = true;
  dialog.querySelector('.share-result').textContent = '';
  if (!dialog.open) dialog.showModal();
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
  for (const btn of document.querySelectorAll('[data-open-pane]')) {
    btn.addEventListener('click', () => openPane(btn.dataset.openPane));
  }
  Motion.bindDialog(menu, document.getElementById('settingsClose'), () => {
    // 窗口宽度变化后原按钮可能已隐藏。仅在用户主动关闭时返回当前入口。
    menu.close();
    const button = document.getElementById('sidebarOpen');
    const opener = button.offsetWidth ? button : document.querySelector('[data-open-pane="' + menu.dataset.paneName + '"]');
    opener?.focus({preventScroll:true});
  });
  // 原生模态屏蔽背景。Tab 从末项回到首项，避免手动复制时把焦点交给地址栏。
  for (const dialog of [menu, document.getElementById('navDrawer')]) {
    dialog.addEventListener('keydown', e => {
      if (e.key !== 'Tab' || e.defaultPrevented) return;
      const nodes = [...dialog.querySelectorAll('a[href], button:enabled, input:enabled')].filter(n=>n.offsetWidth && n.tabIndex >= 0);
      const edge = nodes[e.shiftKey ? 0 : nodes.length-1];
      if (edge !== document.activeElement) return;
      e.preventDefault();
      nodes[e.shiftKey ? nodes.length-1 : 0]?.focus();
    });
  }
  document.getElementById('allSections').addEventListener('click', () => window.Cabin?.show());
  menu.querySelector('.page-copy').addEventListener('click', e => sharePage(e.currentTarget));
  menu.querySelector('.page-share').append(Object.assign(element('p','share-result'), {role:'status'}));
  if (window.showShortcutHelp) {
    const keys = document.getElementById('showKeys').cloneNode(true);
    keys.id = 'paneHelp';
    keys.addEventListener('click', () => { menu.close(); showShortcutHelp(); });
    menu.querySelector('.page-share').prepend(keys);
  }
  new MutationObserver(updateGlassStatus).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-glass', 'data-refraction', 'data-ambient']
  });
  requestAnimationFrame(updateGlassStatus);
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
    const btn = event.target.closest('button[data-lang], button[data-theme], button[data-glass-mode], button[data-paper]');
    if (!btn) return;
    const paper = btn.dataset.paper;
    if (papers.includes(paper)) {
      if (paper === 'tide') delete document.documentElement.dataset.wallpaper;
      else document.documentElement.dataset.wallpaper = paper;
      safeSet('site_wallpaper', paper);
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

// 只分享当前栏目的公开地址。预览路径和登录回调等查询参数保留在当前浏览器。
async function sharePage(button) {
  const section = SLIDE_KEYS[idx];
  const link = new URL('#' + section, document.querySelector('link[rel="canonical"]').href).href;
  const menu = document.getElementById('settingsMenu');
  const container = button?.closest('.page-share') || (menu.open ? menu : document.body);
  const copied = await copyText(link, container);
  if (section !== SLIDE_KEYS[idx] || document.querySelector('dialog[open]:not(#settingsMenu)') ||
      (button && (!menu.open || !button.offsetWidth))) return;
  if (copied) {
    document.querySelectorAll('.page-manual').forEach(field => { field.hidden = true; });
    if (button) menu.querySelector('.share-result').textContent = t('journal_copied');
    else toast(t('journal_copied'));
    return;
  }

  if (!button) {
    openPane('other');
    button = menu.querySelector('.page-copy');
  }
  menu.querySelector('.share-result').textContent = '';
  const manual = button.closest('.page-share').querySelector('.page-manual');
  const input = manual.querySelector('input');
  manual.hidden = false;
  input.value = link;
  input.focus();
  input.select();
  input.scrollIntoView({ block: 'nearest' });
}

// 只接受固定入口。打开后回到 #home，地址不携带聊天内容，也不触发模型下载。
function entryFromHash() {
  if (location.hash === '#sections' && window.Cabin) return () => Cabin.show();
  const pane = {'#settings':'settings', '#appearance':'appearance', '#more':'other'}[location.hash];
  if (pane) return () => openPane(pane);
  if(location.hash==='#local-ai')return window.GuideAccess?.openAI;
  if(location.hash==='#ask-g'&&document.getElementById('askG'))return ()=>Cabin.show('guide');
}

function initSidebarMotion() {
  const drawer = document.getElementById('navDrawer');
  const side = document.getElementById('sidebar');
  const toggle = document.getElementById('sidebarToggle');
  const deck = document.getElementById('deck');
  let fromWidth;
  // 记录切换前的可见宽度，连续点击时从回弹途中的位置接着走。
  toggle.addEventListener('click', () => {
    fromWidth = !drawer.contains(side) && !motionQuery.matches ? side.getBoundingClientRect().width : 0;
  }, true);
  toggle.addEventListener('click', () => {
    if (!fromWidth || drawer.contains(side) || motionQuery.matches) return;
    Motion.cancel(side);
    Motion.cancel(deck);
    const toWidth = side.getBoundingClientRect().width;
    const distance = fromWidth - toWidth;
    if (Math.abs(distance) < .5) return;
    const frames = [
      {offset:0, delta:distance, easing:'cubic-bezier(.18,.78,.29,1)'},
      {offset:.62, delta:-distance*.037, easing:'ease-in-out'},
      {offset:.82, delta:distance*.009, easing:'ease-out'},
      {offset:1, delta:0}
    ];
    // 侧栏与正文共用一条回弹曲线，正文固定右边缘，卡片只重排一次。
    const width = deck.getBoundingClientRect().width;
    Motion.play(side, frames.map(({delta,...step}) => ({...step, width:toWidth+delta+'px'})), 370);
    if (width) Motion.play(deck, frames.map(({delta,...step}) => ({...step, scale:(1-delta/width)+' 1'})), 370);
    Motion.pop(toggle.querySelector('.rail-mark'), 3);
  });
  window.addEventListener('resize', () => {
    Motion.cancel(side);
    Motion.cancel(deck);
  });
  // 横向往左扫收回抽屉，纵向滚动或划过导航不触发。
  let swipe;
  drawer.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.pointerType === 'mouse' || !side.contains(e.target)) return;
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
    if (e?.type === 'pointerup' && distance > Math.min(90, side.offsetWidth*.25)) Sidebar.hide();
    else if (from && drawer.open) Motion.play(side, [
      {translate:from, easing:'cubic-bezier(.2,.8,.34,1)'},{translate:'3px 0',offset:.7},{translate:'0 0'}
    ], 285);
  }
  drawer.addEventListener('pointerup', endSwipe);
  drawer.addEventListener('pointercancel', endSwipe);
  drawer.addEventListener('close', () => endSwipe());
  window.addEventListener('resize', () => endSwipe());
}

function initNavigation() {
  initSidebarMotion();
  function navigate(target) {
    if (idx === target) {
      const body = slides[target].querySelector('.slide-body');
      const instant = motionQuery.matches || body.scrollTop > body.clientHeight * 3;
      body.scrollTo({top:0, behavior:instant ? 'instant' : 'smooth'});
    }
    go(target);
  }
  for (const logo of document.querySelectorAll('.site-logo')) logo.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); navigate(0);
  });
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
    closePopovers();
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


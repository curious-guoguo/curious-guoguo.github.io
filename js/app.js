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
let prefersReduced = motionQuery.matches;
const springs = new Set();
function cancelSprings() {
  for (const animation of springs) animation.cancel();
  springs.clear();
}
function playSprings(i, filterOnly = false) {
  cancelSprings();
  if (prefersReduced || !Element.prototype.animate) return;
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

// 导航底下是一整块会伸缩的玻璃。定位取实际文本宽度，支持多语言和中途改选。
function makeLens(bar) {
  const lens = element('span', 'nav-lens');
  lens.setAttribute('aria-hidden', 'true');
  bar.append(lens);
  enableDockSlide(bar, lens, align);
  let movement;
  function align(animate = false) {
    if (bar.classList.contains('sliding')) return;
    const active = bar.querySelector('.active');
    // 小屏把一级栏目分给上下两排。未选中的那一排没有常驻高光。
    lens.hidden = !active?.offsetWidth;
    if (lens.hidden) {
      movement?.cancel();
      bar.classList.toggle('has-lens', !!bar.offsetWidth);
      return;
    }
    const nextX = active.offsetLeft;
    const width = active.offsetWidth;
    if (lens.offsetLeft === nextX && lens.offsetWidth === width) return;
    const start = lens.getBoundingClientRect();
    const parent = bar.getBoundingClientRect();
    movement?.cancel();
    lens.style.left = nextX + 'px';
    lens.style.width = width + 'px';
    bar.classList.add('has-lens');
    if (!animate || !start.width || prefersReduced || !lens.animate) return;
    const dx = start.left + start.width / 2 - (parent.left + bar.clientLeft + nextX + width / 2);
    const stretch = Math.min(.44, Math.abs(dx) / 490);
    movement = lens.animate([
      { transform: `translateX(${dx}px) scaleX(${start.width / width})`, easing: 'cubic-bezier(.42,0,.75,.64)' },
      { transform: `translateX(${dx * .55}px) scale(${1 + stretch}, .91)`, offset: .31, easing: 'cubic-bezier(.17,.68,.24,1)' },
      { transform: `translateX(${-Math.sign(dx) * 4}px) scale(.944, 1.045)`, offset: .68, easing: 'ease-in-out' },
      { transform: `translateX(${Math.sign(dx)}px) scale(1.017, .985)`, offset: .86, easing: 'ease-out' },
      { transform: 'none' }
    ], { duration: 440 });
    // 快速连续切换时，按当前帧计时，避免上一页的绘制让滑块排队。
    if (document.timeline.currentTime != null) movement.startTime = document.timeline.currentTime;
  }
  const observer = new ResizeObserver(() => align());
  for (const item of bar.children) if (item !== lens) observer.observe(item);
  observer.observe(bar);
  motionQuery.addEventListener('change', () => movement?.cancel());
  return align;
}
// 在真实按钮的中心之间连续插值。宽度不同的栏目和窄屏不需要按等分格估算。
function enableDockSlide(bar, lens, align) {
  const items = [...bar.querySelectorAll('[data-slide], #mobileMoreBtn')];
  let drag = null;
  let suppressClick = false;
  function start(event) {
    if (!drag) suppressClick = false;
    if (!event.isPrimary || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || drag || !bar.classList.contains('has-lens')) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function measure() {
    const box = bar.getBoundingClientRect();
    const cells = items.filter(item => item.offsetWidth).map(item => {
      const width = item.offsetWidth, left = item.offsetLeft;
      return { item, width, center: left + width / 2, right: left + width };
    });
    return { cells, box, offset: box.left + bar.clientLeft };
  }

  function follow(clientX) {
    const { cells, offset } = drag.geometry;
    const last = cells[cells.length - 1];
    const x = clientX - offset;
    const selected = cells.find(cell => x < cell.right) || last;
    if (drag.item !== selected.item) {
      drag.item?.classList.remove('preview');
      drag.item = selected.item;
      drag.item.classList.add('preview');
    }
    const center = Math.min(last.center, Math.max(cells[0].center, x));
    const i = Math.max(1, cells.findIndex(cell => center <= cell.center));
    const a = cells[i - 1], b = cells[i];
    const t = (center - a.center) / (b.center - a.center || 1);
    const width = a.width + (b.width - a.width) * t;
    const left = center - width / 2;
    // 字形单独放大，保留抗锯齿。镜片只折射下方的光影，避免嵌套滤镜产生重影。
    if (!prefersReduced) {
      for (const cell of cells) {
        const distance = Math.abs(center - cell.center) / ((cell.width + width) * .42);
        const amount = Math.max(0, 1 - distance * distance);
        if (amount) cell.item.style.setProperty('--magnify', (1 + .115 * amount * amount).toFixed(3));
        else cell.item.style.removeProperty('--magnify');
      }
    }
    lens.style.width = width + 'px';
    lens.style.left = left + 'px';
    bar.style.setProperty('--contact-x', x + 'px');
    lens.style.setProperty('--gx', (x - left) + 'px');
  }

  function move(event) {
    if (event.pointerId !== drag?.id) return;
    const dx = Math.abs(event.clientX - drag.x), dy = Math.abs(event.clientY - drag.y);
    if (!drag.geometry) {
      if (dy > dx && dy > 8) { cancel(); return; }
      if (dx < (event.pointerType === 'mouse' ? 5 : 9)) return;
      drag.geometry = measure();
      lens.hidden = false;
      bar.setPointerCapture(event.pointerId);
      bar.classList.add('sliding');
      lens.getAnimations().forEach(a => a.cancel());
    }
    follow(event.clientX);
  }

  function finish(event) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const { geometry, id } = drag;
    if (!geometry) { drag = null; return; }
    const { box } = geometry;
    const commit = event?.type === 'pointerup' && event.clientX >= box.left && event.clientX <= box.right &&
      event.clientY >= box.top && event.clientY <= box.bottom;
    if (commit) follow(event.clientX);
    const item = drag.item;
    drag = null;
    suppressClick = true;
    item.classList.remove('preview');
    bar.classList.remove('sliding');
    lens.style.removeProperty('--gx');
    for (const el of items) el.style.removeProperty('--magnify');
    if (bar.hasPointerCapture(id)) bar.releasePointerCapture(id);
    // 原链接仍负责导航和历史记录。取消和选中当前项也必须让镜片归位。
    if (commit) item.click();
    align(true);
  }

  function cancel() { finish(); }
  bar.addEventListener('pointerdown', start);
  bar.addEventListener('dragstart', event => { if (drag) event.preventDefault(); });
  bar.addEventListener('pointermove', move);
  bar.addEventListener('pointerleave', event => {
    if (event.pointerId === drag?.id && !drag.geometry) cancel();
  });
  bar.addEventListener('pointerup', finish);
  bar.addEventListener('pointercancel', finish);
  bar.addEventListener('lostpointercapture', event => { if (event.target === bar) finish(event); });
  bar.addEventListener('touchmove', event => {
    if (drag?.geometry && event.touches.length === 1 && event.cancelable) event.preventDefault();
  }, { passive: false });
  bar.addEventListener('click', event => {
    if (!event.detail || !suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick = false;
  }, true);
  window.addEventListener('blur', cancel);
  window.addEventListener('resize', cancel);
  document.addEventListener('keydown', event => {
    if (drag && event.key === 'Escape') cancel();
  });
}

const alignNavigation = [document.getElementById('siteNav'), document.querySelector('.nav-shortcuts')].map(makeLens);
motionQuery.addEventListener('change', e => {
  prefersReduced = e.matches;
  if (prefersReduced) cancelSprings();
});


const readingBar = document.getElementById('readingBar');
function updateReadingBar() {
  const body = slides[idx].querySelector('.slide-body');
  const max = body.scrollHeight - body.clientHeight;
  mobileNav.classList.toggle('over-content', idx !== 0 && max - body.scrollTop > 4);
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
    area.scrollTo({ top: toEnd ? measuredEnd : 0, behavior: prefersReduced ? 'instant' : 'smooth' });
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
  document.querySelector('.section-search').hidden = idx === 0;
  alignNavigation.forEach(align => align(true));
  closePopovers();
  updateDocumentTitle();
  Festivals.syncVisibility();
  prepareSection();
  const body = slides[idx].querySelector('.slide-body');
  if (SLIDE_KEYS[idx] === 'guestbook') Guestbook.layout();
  else body.scrollTop = 0;
  // 返回页面后，以新位置作为底栏判断滚动方向的起点。
  compactDock.reset();
  updateReadingBar();
  if (rapid) cancelSprings();
  else playSprings(idx);
  window.checkGlass?.();
}

function go(target, fromHistory = false) {
  if (!slides[target]) return;
  closeMobileDrawer();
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
  drawer.setAttribute('aria-label', t('nav_more'));
  drawerHandle.setAttribute('aria-label', t('modal_close'));
  alignNavigation.forEach(align => align());
  updateDocumentTitle();
  prepareSection();
  Home.refresh();
  window.Cabin?.refresh();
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
const settingsBack = document.getElementById('mobileSettingsBack');
const drawerHandle = document.getElementById('drawerHandle');

// 只根据当前正文的滚动方向收放，不响应弹窗、设置或子列表中的滚动。
const compactDock = (() => {
  const small = matchMedia('(max-width: 768px)');
  const bar = mobileNav.querySelector('.nav-shortcuts');
  let previous = 0, distance = 0;
  function reset() {
    previous = slides[idx].querySelector('.slide-body').scrollTop;
    distance = 0;
    mobileNav.classList.remove('compact');
  }
  function track(event) {
    if (!small.matches || !idx || event.target !== slides[idx].querySelector('.slide-body')) return;
    const body = event.target, end = body.scrollHeight - body.clientHeight;
    const top = Math.min(end, Math.max(0, body.scrollTop));
    const delta = top - previous;
    previous = top;
    if (prefersReduced || document.documentElement.dataset.input === 'keyboard' ||
        mobileNav.classList.contains('expanded') || bar.classList.contains('sliding') ||
        top < 28 || end < 135 || top >= end - 2) return reset();
    if (!delta) return;
    if (Math.sign(delta) !== Math.sign(distance)) distance = 0;
    distance += delta;
    if (distance >= 34 && top > 56) mobileNav.classList.add('compact');
    if (distance <= -12) mobileNav.classList.remove('compact');
  }
  document.addEventListener('scroll', track, { capture: true, passive: true });
  document.addEventListener('keydown', () => { if (mobileNav.classList.contains('compact')) reset(); }, { capture: true });
  // 移动浏览器收起地址栏时也会改变视口高度，不要跟着反复展开底栏。
  let width = innerWidth;
  window.addEventListener('resize', () => {
    if (width === innerWidth) return;
    width = innerWidth;
    reset();
  });
  motionQuery.addEventListener('change', reset);
  return { reset };
})();

// 从当前可见高度过渡到内容的自然高度。外层和两个切换中的子菜单使用同一条曲线。
const resizeDrawer = (() => {
  const boxes = [mobileNav, ...mobilePanel.querySelectorAll('.mobile-settings-sub')];
  let movements = [];
  function stop() {
    for (const animation of movements) animation.cancel();
    movements = [];
    mobileNav.classList.remove('resizing');
  }
  window.addEventListener('resize', stop);
  motionQuery.addEventListener('change', stop);
  return change => {
    // WebKit 与 Firefox 的既有查询会等到下一帧才发出 change。开始动作时再读取一次系统选择。
    if (prefersReduced || matchMedia(motionQuery.media).matches || !mobileNav.animate || !mobileNav.offsetWidth) {
      stop();
      return change();
    }
    const heights = boxes.map(box => box.getBoundingClientRect().height);
    stop();
    mobileNav.classList.add('resizing');
    change();
    const ends = boxes.map(box => box.getBoundingClientRect().height);
    const current = movements;
    const options = { duration: 335, easing: 'cubic-bezier(.24,.81,.22,1)' };
    const frame = value => ({ height: value + 'px', maxHeight: value + 'px' });
    boxes.forEach((box, i) => {
      if (Math.abs(heights[i] - ends[i]) < .5 || !box.offsetWidth) return;
      current.push(box.animate([frame(heights[i]), frame(ends[i])], options));
    });
    Promise.allSettled(current.map(animation => animation.finished)).then(() => {
      if (current === movements) stop();
    });
  };
})();

function selectMobileGroup(selected) {
  for (const button of mobilePanel.querySelectorAll('.mobile-settings-trigger')) {
    const open = button === selected;
    button.setAttribute('aria-expanded', String(open));
    const group = document.getElementById(button.dataset.target);
    group.inert = !open;
    group.classList.toggle('open', open);
  }
}

function showMobileSettings(visible, focus = true) {
  const manual = mobilePanel.querySelector('.page-manual');
  if (!visible && manual) manual.hidden = true;
  mobileGrid.classList.toggle('is-hidden', visible);
  mobilePanel.classList.toggle('is-hidden', !visible);
  settingsButton.setAttribute('aria-expanded', String(visible));
  selectMobileGroup(null);
  mobileNav.scrollTop = 0;
  drawer.querySelector('.drawer-scroll').scrollTop = 0;
  if (focus) (visible ? settingsBack : settingsButton).focus({ preventScroll: true });
}

function setDrawer(open) {
  resizeDrawer(() => applyDrawer(open));
}

function applyDrawer(open) {
  if (open) compactDock.reset();
  const restore = !open && mobileNav.classList.contains('expanded') &&
    (drawer.contains(document.activeElement) || document.activeElement === document.body);
  mobileNav.classList.toggle('expanded', open);
  drawerOverlay.classList.toggle('show', open);
  mobileMoreBtn.setAttribute('aria-expanded', String(open));
  // 先显示入口再归还焦点。隐藏的按钮无法接收 focus()。
  mobileNav.querySelector('.nav-shortcuts').inert = open;
  document.querySelector('.topbar').inert = document.getElementById('deck').inert = open;
  if (restore) {
    const target = mobileMoreBtn.offsetWidth ? mobileMoreBtn : document.querySelector('#siteNav .active');
    target?.focus({ preventScroll: true });
  }
  drawer.inert = !open;
  drawer.setAttribute('aria-hidden', String(!open));
  showMobileSettings(false, false);
  if (open) (mobileGrid.querySelector('.active') || mobileGrid.querySelector('a')).focus({ preventScroll: true });
  updateToastPosition();
}

function closeMobileDrawer() {
  if (mobileNav.classList.contains('expanded')) setDrawer(false);
}

function initDrawer() {
  drawer.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMobileDrawer();
      return;
    }
    if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
    const buttons = [...drawer.querySelectorAll('a, button:enabled, input:enabled')].filter(el =>
      el.offsetWidth && !el.closest('[inert]') && getComputedStyle(el).visibility !== 'hidden');
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey ? event.target !== first : event.target !== last) return;
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  });

  // 只接管把手上的手势，设置和语言列表仍可按原来的方式滚动。
  let drag, suppressClick = false, settle;
  drawerHandle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    settle?.cancel();
    suppressClick = false;
    drag = { id: event.pointerId, y: event.clientY, threshold: Math.min(90, mobileNav.offsetHeight * .24) };
    drawerHandle.setPointerCapture(drag.id);
  });
  drawerHandle.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const distance = event.clientY - drag.y;
    if (Math.abs(distance) > 6) suppressClick = true;
    if (prefersReduced || !suppressClick) return;
    const limit = drag.threshold * 1.55;
    const travel = distance < 0 ? Math.max(-9, distance * .14)
      : Math.min(distance, limit + Math.max(0, distance - limit) * .12);
    mobileNav.style.translate = '0 ' + travel + 'px';
    drawerOverlay.style.opacity = Math.max(.28, 1 - Math.max(0, travel) / (limit * 1.4));
  });
  // 浏览器可能把下拉的惯性带到下一次轻触。只阻止把手上已确认的单指拖动。
  drawerHandle.addEventListener('touchmove', event => {
    if (drag && suppressClick && event.touches.length === 1 && event.cancelable) event.preventDefault();
  }, { passive: false });
  function finish(event) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const dismiss = event?.type === 'pointerup' && event.clientY - drag.y >= drag.threshold;
    const start = mobileNav.style.translate;
    drag = null;
    drawerOverlay.style.removeProperty('opacity');
    mobileNav.style.removeProperty('translate');
    if (dismiss) closeMobileDrawer();
    if (start && !prefersReduced && mobileNav.animate) {
      settle = mobileNav.animate([{ translate: start }, { translate: '0 0' }],
        { duration: dismiss ? 350 : 310, easing: dismiss ? 'ease-out' : 'cubic-bezier(.2,1.25,.3,1)' });
    }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) drawerHandle.addEventListener(type, finish);
  window.addEventListener('blur', () => finish());
  window.addEventListener('resize', () => finish());
  motionQuery.addEventListener('change', () => {
    finish();
    settle?.cancel();
  });
  drawerHandle.addEventListener('click', event => {
    if (!event.detail || !suppressClick) closeMobileDrawer();
  });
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

// 四组设置都可以从搜索直达，并把焦点交给该组当前选项。
function revealAppearance(group) {
  const target = {lang:'Lang',theme:'Theme',glass:'Glass',wallpaper:'Wallpaper'}[group];
  if (!target) return;
  const triggerSelector = '[data-target="mobileSub' + target + '"]';
  requestAnimationFrame(() => {
    if (document.querySelector('dialog[open]')) return;
    const mobile = mobileNav.offsetWidth > 0;
    const menu = document.getElementById('settingsMenu');
    if (mobile) {
      resizeDrawer(() => {
        applyDrawer(true);
        showMobileSettings(true);
        selectMobileGroup(mobilePanel.querySelector(triggerSelector));
      });
    } else menu.open = true;
    const panel = mobile ? mobilePanel : menu;
    const trigger = panel.querySelector(mobile ? triggerSelector : 'summary');
    const focus = () => {
      const container = mobile ? '#mobileSub' + target : '[data-group="' + group + '"]';
      const selected = panel.querySelector(container + ' [aria-pressed="true"]');
      if (!selected?.offsetWidth || document.activeElement !== trigger || selected.closest('[inert]')) return;
      selected.focus({ preventScroll: true });
      selected.scrollIntoView({ block: 'nearest' });
    };
    trigger.focus({ preventScroll: true });
    if (mobile) Promise.allSettled(mobileNav.getAnimations().map(motion => motion.finished)).then(focus);
    else focus();
  });
}

function initSettings() {
  const menu = document.getElementById('settingsMenu');
  const glass = window.glassQuality;
  const papers = ['tide', 'aurora', 'sunset'];
  const chosen = document.documentElement.dataset.wallpaper || 'tide';
  const controls = {
    lang: ['mobileSubLang', buildLangButtonsHTML],
    theme: ['mobileSubTheme', buildThemeButtonsHTML],
    wallpaper: ['mobileSubWallpaper', () => papers.map(paper =>
      '<button type="button" data-paper="' + paper + '" aria-pressed="' + (chosen === paper) +
      '"><span class="paper-swatch" aria-hidden="true"></span><span data-i18n="paper_' + paper +
      '"></span></button>').join('')]
  };
  if (glass) {
    controls.glass = ['mobileSubGlass', () => ['auto', 'full', 'lite'].map(mode =>
      '<button type="button" data-glass-mode="' + mode + '" data-i18n="glass_' + mode +
      '" aria-pressed="' + (mode === glass.preference) + '"></button>').join('')];
  }
  if (glass || (!CSS.supports('backdrop-filter', 'blur(1px)') && !CSS.supports('-webkit-backdrop-filter', 'blur(1px)'))) {
    document.querySelectorAll('[data-group="glass"]').forEach(group => { group.hidden = false; });
  }
  for (const group of menu.querySelectorAll('.settings-group')) {
    if (group.hidden || !controls[group.dataset.group]) continue;
    const [id, build] = controls[group.dataset.group];
    const html = build();
    group.querySelector('.settings-sub').innerHTML = html;
    document.getElementById(id).innerHTML = html;
  }
  document.getElementById('mobileSubGlass').append(menu.querySelector('.glass-effective').cloneNode(true));
  mobilePanel.append(menu.querySelector('.page-share').cloneNode(true));
  for (const button of document.querySelectorAll('.page-copy')) {
    button.addEventListener('click', () => sharePage(button));
  }
  menu.addEventListener('toggle', () => {
    if (!menu.open) menu.querySelector('.page-manual').hidden = true;
  });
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
    if (event.currentTarget === menu) menu.open = false;
  }
  menu.addEventListener('click', changeSetting);
  mobilePanel.addEventListener('click', changeSetting);
  settingsButton.addEventListener('click', () => resizeDrawer(() => showMobileSettings(true)));
  settingsBack.addEventListener('click', () => resizeDrawer(() => showMobileSettings(false)));
  for (const button of mobilePanel.querySelectorAll('.mobile-settings-trigger')) {
    button.addEventListener('click', () => {
      resizeDrawer(() => selectMobileGroup(button.getAttribute('aria-expanded') === 'true' ? null : button));
    });
  }
}

function updateToastPosition() {
  document.querySelector('.toast')?.classList.toggle('raised', mobileNav.classList.contains('expanded'));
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
  updateToastPosition();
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
  if (section !== SLIDE_KEYS[idx] || document.querySelector('dialog[open]')) return;
  if (copied) {
    document.querySelectorAll('.page-manual').forEach(field => { field.hidden = true; });
    toast(t('journal_copied'));
    return;
  }

  // 快捷键也能进入手动复制。等待权限期间用户若已退出设置，尊重这一操作。
  if (button && !button.offsetWidth) return;
  if (!button) {
    if (mobileNav.offsetWidth) {
      if (!mobileNav.classList.contains('expanded')) setDrawer(true);
      resizeDrawer(() => showMobileSettings(true));
      button = mobilePanel.querySelector('.page-copy');
    } else {
      menu.open = true;
      button = menu.querySelector('.page-copy');
    }
  }
  const manual = button.closest('.page-share').querySelector('.page-manual');
  const input = manual.querySelector('input');
  if (mobilePanel.contains(manual)) resizeDrawer(() => { manual.hidden = false; });
  else manual.hidden = false;
  input.value = link;
  input.focus();
  input.select();
  input.scrollIntoView({ block: 'nearest' });
}

// 只接受固定入口。打开后回到 #home，地址不携带聊天内容，也不触发模型下载。
function guideEntry() {
  if(location.hash==='#local-ai')return window.GuideAccess?.openAI;
  if(location.hash==='#ask-g'&&document.getElementById('askG'))return ()=>Cabin.show('guide');
}

function initNavigation() {
  function navigate(target) {
    if (idx === target) {
      const body = slides[target].querySelector('.slide-body');
      const instant = prefersReduced || body.scrollTop > body.clientHeight * 3;
      body.scrollTo({top:0, behavior:instant ? 'instant' : 'smooth'});
    }
    go(target);
  }
  document.getElementById('siteLogo').addEventListener('click', e => { e.preventDefault(); navigate(0); });
  for (const link of navLinks) {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate(Number(link.dataset.slide));
    });
  }
  initDrawer();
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
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    cancelSprings();
    displaySlide(idx);
  });
  function followAddress() {
    // 页面切换后不能让原来的弹窗继续挡住内容。
    const article = Journal.route();
    const guide = guideEntry();
    for (const dialog of document.querySelectorAll('dialog[open]')) {
      if (!article || !dialog.matches('.reader')) dialog.close();
    }
    closePopovers();
    const target = guide ? 0 : article?.slide ?? slideFromHash(location.hash);
    go(target < 0 ? idx : target, true);
    if (article) article.open();
    else updateDocumentTitle();
    guide?.();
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
  const guide = guideEntry();
  const target = guide ? 0 : article?.slide ?? slideFromHash(location.hash);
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
  guide?.();
}


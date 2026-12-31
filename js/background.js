// 壁纸由 CSS 绘制。鼠标高光只更新指针下的那一块玻璃，无操作时不占用逐帧回调。
(() => {
  const backdrop = document.querySelector('.bg-base');
  window.setBgBrightness = level => {
    backdrop.style.filter = level === 1 ? '' : 'brightness(' + level + ')';
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const selector = '.destination, .hero-actions button, .icon-button, .main-nav, .illustration, .recovery, .recovery nav a, .recovery .zero';
  const extras = '.link-card, .vote-card, .note-link, .all-notes, .release, .directory-entry, .ps-item, .boardgames-item, .poki-game, .grid-item, .split-item, .cat-chip, .ps-filter, .settings-sub button, .mobile-settings-sub button, .project-actions button, .history-meta button';
  const detailed = () => document.documentElement.dataset.glass === 'full' && !document.documentElement.hasAttribute('data-still');
  let frame, current;
  function clear() {
    cancelAnimationFrame(frame);
    if (!current) return;
    current.classList.remove('lit');
    current.style.removeProperty('--gx');
    current.style.removeProperty('--gy');
    current.style.removeProperty('--light-angle');
    current = null;
  }
  document.addEventListener('pointermove', event => {
    if (reduce.matches || !detailed() || event.pointerType !== 'mouse' ||
        (typeof InputMode !== 'undefined' && !InputMode.mouse)) return;
    const next = event.target.closest(selector) || event.target.closest(extras);
    if (current !== next) clear();
    if (!next) return;
    current = next;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const r = next.getBoundingClientRect();
      if (!r.width || !r.height) return clear();
      next.style.setProperty('--gx', ((event.clientX - r.x) / r.width * 100).toFixed(1) + '%');
      next.style.setProperty('--gy', ((event.clientY - r.y) / r.height * 100).toFixed(1) + '%');
      const angle = Math.atan2(event.clientY - r.y - r.height / 2, event.clientX - r.x - r.width / 2);
      next.style.setProperty('--light-angle', (angle + Math.PI / 2).toFixed(3) + 'rad');
      next.classList.add('lit');
    });
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    if (current && !current.contains(e.relatedTarget)) clear();
  }, { passive: true });
  // 触点位于滑块内时，光照和底栏选中项一起跟随手指。
  document.addEventListener('pointerdown', e => {
    if (reduce.matches || !e.isPrimary || e.button !== 0) return;
    const surface = e.target.closest('.nav-shortcuts, .main-nav, .icon-button, .hero-actions button, .destination, .cat-chip, .recovery nav a')
      || (detailed() ? e.target.closest(extras) : null);
    if (!surface) return;
    const bounds = surface.getBoundingClientRect();
    surface.style.setProperty('--contact-x', (e.clientX - bounds.left) + 'px');
    surface.style.setProperty('--contact-y', (e.clientY - bounds.top) + 'px');
  }, { passive: true });
  reduce.addEventListener('change', clear);
  new MutationObserver(clear).observe(document.documentElement, { attributes: true, attributeFilter: ['data-glass','data-still'] });
  window.addEventListener('blur', clear);
})();

// 将圆角截面上的入射角按折射率转换为采样偏移，只折弯背后的图像。
// 同形状共用滤镜。静止时无绘制循环，窗口尺寸变化后仅更新受影响的镜片。
const glassProjection = (() => {
  const root = document.documentElement;
  if (!window.SVGFEDisplacementMapElement ||
      !(CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'))) return;
  // WebKit 和 Gecko 能解析 backdrop-filter 的 url()，但不一定绘制位移。
  // 让普通 filter 单独采样对齐的壁纸与触点光，避免影响按钮内的字形。
  const local = !CSS.supports('backdrop-filter', 'url("#rim")') ||
    CSS.supports('-webkit-backdrop-filter', 'blur(1px)') || CSS.supports('-moz-appearance', 'none');
  if (local && !CSS.supports('filter', 'url("#rim")')) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.cssText = 'position:absolute;pointer-events:none;overflow:hidden';
  document.body.append(svg);

  function displacement(width, height, radius) {
    // CSS 像素与位图保持等比。圆角的四个象限对称，圆角以外保持中性。
    const factor = Math.min(1, 600 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    const w = canvas.width = Math.max(1, Math.round(width * factor));
    const h = canvas.height = Math.max(1, Math.round(height * factor));
    const r = Math.min(radius * factor, w / 2, h / 2);
    const rim = Math.max(1, Math.min(r * .86, 34 * factor));
    // 位移图只写入一次、立即读回编码。避免在冷启动时同步等待 GPU。
    const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
    if (!ctx) return null;
    const pixels = ctx.createImageData(w, h);
    const data = pixels.data;
    // 四分之一圆弧，n≈1.5。位移从中心平滑过渡，越靠近轮廓弯曲越明显。
    const curve = new Float32Array(257);
    for (let t = 0; t <= 256; t++) {
      const s = t / 256;
      const incident = Math.asin(s);
      const transmitted = Math.asin(s / 1.5);
      curve[t] = Math.tan(incident - transmitted) * (.88 + .43 * Math.sqrt(1 - s * s));
    }
    for (let y = 0; y < h; y++) {
      const dy = y + .5 - h / 2;
      const ny = Math.max(0, Math.abs(dy) - h / 2 + r) * Math.sign(dy);
      for (let x = 0; x < w; x++) {
        const dx = x + .5 - w / 2;
        const nx = Math.max(0, Math.abs(dx) - w / 2 + r) * Math.sign(dx);
        const d = Math.sqrt(nx * nx + ny * ny);
        const t = Math.max(0, Math.min(1, 1 - (r - d) / rim));
        const k = t && d ? 127 * curve[Math.round(t * 256)] / d : 0;
        const i = (y * w + x) * 4;
        data[i] = 128 - nx * k;
        data[i + 1] = 128 - ny * k;
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas.toDataURL();
  }

  const fields = new Map();
  let factor = 1;
  // 调节位移比例无需重画任何位移图。新出现的卡片和弹层会沿用相同比例。
  window.setLensStrength = value => {
    if (!Number.isFinite(value) || factor === value) return;
    factor = Math.max(0, Math.min(1.5, value));
    for (const field of fields.values()) {
      const bend = field.nextElementSibling;
      bend.setAttribute('scale', Number(bend.getAttribute('data-normal')) * factor);
    }
  };
  function createField(id, strength) {
    const filter = document.createElementNS(ns, 'filter');
    filter.id = id;
    filter.setAttribute('color-interpolation-filters', 'sRGB');
    for (const name of ['x', 'y', 'width', 'height']) filter.setAttribute(name, name.length === 1 ? '0' : '100%');
    const field = document.createElementNS(ns, 'feImage');
    field.setAttribute('preserveAspectRatio', 'none');
    field.setAttribute('result', 'field');
    const bend = document.createElementNS(ns, 'feDisplacementMap');
    bend.setAttribute('in', 'SourceGraphic');
    bend.setAttribute('in2', 'field');
    bend.setAttribute('data-normal', strength);
    bend.setAttribute('scale', strength * factor);
    bend.setAttribute('xChannelSelector', 'R');
    bend.setAttribute('yChannelSelector', 'G');
    filter.append(field, bend);
    svg.append(filter);
    fields.set(id, field);
    return field;
  }

  function lens(id, w, h, r, strength, blur) {
    const field = fields.get(id) || createField(id, strength);
    const key = w + '/' + h + '/' + r;
    if (field.dataset.size !== key) {
      const map = displacement(w, h, r);
      if (!map) return '';
      field.setAttribute('href', map);
      field.dataset.size = key;
    }
    return 'blur(calc(' + blur + 'px * var(--glass-blur, 1))) saturate(145%) url("#' + id + '")';
  }

  const backdrop = document.querySelector('.bg-base');
  const narrow = matchMedia('(max-width: 768px)');
  const samples = new Map();
  const positions = new WeakMap();
  let queued;
  function sample(node, value, radius) {
    let layer = samples.get(node);
    if (!layer) {
      layer = document.createElement('span');
      layer.className = 'glass-sample';
      layer.setAttribute('aria-hidden', 'true');
      samples.set(node, layer);
    }
    if (layer.parentElement !== node) node.append(layer);
    layer.style.filter = value;
    layer.style.clipPath = 'inset(0 round ' + radius + 'px)';
    return layer;
  }

  function place() {
    queued = 0;
    if (root.dataset.glass !== 'full' || root.classList.contains('first-surface')) return;
    const wave = getComputedStyle(backdrop, '::after');
    const width = parseFloat(wave.width), height = parseFloat(wave.height);
    if (!width || !height || wave.backgroundImage === 'none') return;
    const numbers = new Map();
    for (const [host, layer] of samples) {
      if (!layer.isConnected || host.closest('.slide:not(.active)') || host.classList.contains('resizing')) continue;
      const rect = layer.getBoundingClientRect();
      if (rect.width && rect.height) numbers.set(layer, rect);
    }
    const left = parseFloat(wave.left), top = parseFloat(wave.top);
    const size = width + 'px ' + height + 'px';
    const picture = wave.backgroundImage;
    for (const [layer, rect] of numbers) {
      const point = [size, left, top, rect.left, rect.top, picture].join('/');
      if (positions.get(layer) === point) continue;
      positions.set(layer, point);
      const style = layer.style;
      style.setProperty('--wave-image', picture);
      style.setProperty('--wave-size', size);
      style.setProperty('--wave-x', (left - rect.left).toFixed(1) + 'px');
      style.setProperty('--wave-y', (top - rect.top).toFixed(1) + 'px');
      style.setProperty('--origin-x', width / 2 + 'px');
      style.setProperty('--origin-y', height / 2 + 'px');
    }

    // 与真实壁纸共用动画起点，浏览器负责后续合成。静置时没有逐帧脚本。
    const tide = backdrop.getAnimations?.({ subtree: true }).find(a => a.animationName === 'tide');
    if (tide?.currentTime == null) return;
    for (const layer of numbers.keys()) {
      const copy = layer.getAnimations?.({ subtree: true }).find(a => a.animationName === 'tide');
      if (!copy) continue;
      // 暂停后新打开的栏目和刚创建的临时镜片也要停在同一帧。
      if (tide.playState === 'paused' && copy.playState === 'paused') {
        if (copy.currentTime !== tide.currentTime) copy.currentTime = tide.currentTime;
      } else if (tide.startTime != null && copy.playState === 'running' && copy.startTime !== tide.startTime) {
        copy.startTime = tide.startTime;
      }
    }
  }
  function align() {
    if (local && !queued && root.dataset.glass === 'full') queued = requestAnimationFrame(place);
  }
  const watched = new WeakSet();
  function settle() {
    if (root.dataset.glass !== 'full') return;
    align();
    // 入场动画有不同的错开时间。对齐以实际动画结束为准，避免依赖固定延迟。
    for (const host of document.querySelectorAll('.slide.active :is(.rise, .illustration), .mobile-bottom-nav, dialog[open] > *, details[open] > :is(.settings-options,.credit-notes)')) {
      for (const motion of host.getAnimations?.() || []) {
        if (watched.has(motion) || !Number.isFinite(motion.effect?.getComputedTiming().endTime)) continue;
        watched.add(motion);
        motion.finished.then(align, align);
      }
    }
  }

  const targets = new Map();
  function refresh(node) {
    if (root.dataset.glass !== 'full') return;
    const w = node.offsetWidth, h = node.offsetHeight;
    if (!w || !h || !targets.has(node) || node.classList.contains('resizing')) return;
    if (node.id === 'noteList' && narrow.matches) return;
    const expanded = node.matches('.mobile-bottom-nav.expanded');
    const corner = getComputedStyle(node).borderTopLeftRadius;
    const radius = Math.min(corner.endsWith('%') ? h / 2 : parseFloat(corner), w / 2, h / 2);
    const [id, strength, blur] = expanded ? ['sheet-rim', 82, 6] : targets.get(node);
    const value = lens(id, w, h, radius, strength, blur);
    if (!value) return;
    if (local) {
      sample(node, value, radius).classList.toggle('sheet-sample', expanded);
      align();
    } else {
      const panel = expanded || node.matches('.settings-options, .credit-notes');
      node.style.setProperty(panel ? '--sheet-refract' : '--refract', value);
    }
  }
  const pending = new Set();
  let timer;
  const observer = new ResizeObserver(entries => {
    if (root.dataset.glass !== 'full') return;
    entries.forEach(({target}) => pending.add(target));
    clearTimeout(timer);
    timer = setTimeout(() => { pending.forEach(refresh); pending.clear(); }, 95);
  });
  function observe(selector, id, strength, blur) {
    document.querySelectorAll(selector).forEach((node, i) => {
      targets.set(node, [id + '-' + i, strength, blur]);
      observer.observe(node);
    });
  }
  // 对话框会随搜索词、字号和方向改变长宽。仅展开后为当前尺寸生成位移图。
  observe('.ps-box, .release-panel, .reader-page, .xk-panel, .boardgames-panel', 'dialog-rim', 88, 6);
  observe('.cabin-panel', 'cabin-rim', 88, 6);
  observe('.settings-options, .credit-notes', 'popover-rim', 69, 8);
  observe('.main-nav', 'top-rim', 52, 2);
  observe('.guest-actions', 'guest-rim', 40, 3);
  observe('.halo', 'orb-rim', 96, .75);
  observe('.mobile-bottom-nav', 'bottom-rim', 56, 4);
  observe('.destination', 'card-rim', 60, 1.8);
  observe('.hero-actions button', 'action-rim', 39, 1.5);
  observe('#noteList', 'journal-rim', 38, 2);
  const noteList = document.getElementById('noteList');
  if (noteList) {
    // 桌面文章共用一片长玻璃。手机版有间隔，按每张卡片的实际宽高单独折射。
    // 切换语言会重新创建按钮，先断开旧节点，避免保留旧的文章和监听器。
    let previews = [];
    function syncPreviews() {
      const next = narrow.matches ? [...noteList.querySelectorAll('.note-link')] : [];
      if (previews.length !== next.length || next.some((el, i) => el !== previews[i])) {
        for (const node of previews) {
          observer.unobserve(node);
          pending.delete(node);
          targets.delete(node);
          samples.get(node)?.remove();
          samples.delete(node);
          node.style.removeProperty('--refract');
        }
        previews = next;
        if (next.length) observe('#noteList .note-link', 'preview-rim', 37, 1.7);
      }
      if (!narrow.matches && local && !noteList.querySelector(':scope > .glass-sample')) refresh(noteList);
    }
    new MutationObserver(syncPreviews).observe(noteList, { childList: true });
    narrow.addEventListener('change', syncPreviews);
    syncPreviews();
  }
  const dock = document.querySelector('.mobile-bottom-nav');
  if (dock) {
    new MutationObserver(() => {
      if (!dock.classList.contains('resizing')) refresh(dock);
    }).observe(dock, { attributes: true, attributeFilter: ['class'] });
  }
  observe('.recovery', 'return-rim', 68, 5);
  observe('.recovery nav a', 'route-rim', 33, 1.65);
  observe('.recovery .zero', 'zero-rim', 48, 1.25);
  const reusable = [
    ['--list-refract', 'list-rim', 335, 98, 23, 48, 2.5],
    ['--round-refract', 'round-rim', 48, 48, 24, 34, 1.6],
    ['--panel-refract', 'panel-rim', 420, 440, 32, 68, 9],
    ['--pill-refract', 'pill-rim', 116, 42, 21, 34, 2.1]
  ];
  if (local) {
    observe('.icon-button', 'icon-rim', 32, 1.3);
    observe('.page-copy, .page-share .bug-report', 'share-rim', 35, 1.8);
    window.addEventListener('resize', settle, { passive: true });
    document.addEventListener('scroll', align, { capture: true, passive: true });
    document.addEventListener('transitionend', event => {
      if (samples.has(event.target) && ['scale', 'translate', 'transform', 'width', 'height'].includes(event.propertyName)) align();
    });
    const watchSlide = new MutationObserver(settle);
    document.querySelectorAll('dialog, details.popover').forEach(node => watchSlide.observe(node, { attributes: true, attributeFilter: ['open'] }));
    document.querySelectorAll('.slide, .mobile-bottom-nav').forEach(node =>
      watchSlide.observe(node, { attributes: true, attributeFilter: ['class'] }));
    new MutationObserver(settle).observe(root, { attributes: true, attributeFilter: ['class', 'lang', 'data-theme', 'data-ambient', 'data-wallpaper'] });
  }
  function apply() {
    if (root.dataset.glass !== 'full') return;
    if (!local) {
      for (const [token, ...options] of reusable) {
        const value = lens(...options);
        if (value) root.style.setProperty(token, value);
      }
    }
    targets.forEach((_, node) => refresh(node));
    if (local && samples.size) {
      root.dataset.refraction = 'wallpaper';
      settle();
    }
  }
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-glass','data-still'] });
  requestAnimationFrame(apply);
  if (!local) return;

  // 长列表共用一块临时镜片。只有指针或触点下的项目会分配合成层。
  let transient;
  return surface => {
    if (transient && transient !== surface) {
      samples.get(transient)?.remove();
      samples.delete(transient);
      transient = null;
    }
    if (!surface) return null;
    if (surface.matches('.nav-shortcuts')) surface = surface.closest('.mobile-bottom-nav');
    if (surface.matches('.probe')) surface = surface.closest('.illustration').querySelector('.halo');
    if (surface.matches('.note-link') && !narrow.matches) surface = surface.closest('#noteList');
    if (samples.has(surface)) return samples.get(surface);
    if (!surface.matches('.link-card, .vote-card, .cat-chip')) return null;
    const radius = parseFloat(getComputedStyle(surface).borderTopLeftRadius);
    const value = lens('focus-rim', surface.offsetWidth, surface.offsetHeight, radius, 42, 2);
    if (!value) return null;
    transient = surface;
    const layer = sample(surface, value, radius);
    align();
    return layer;
  };
})();
// 只在触点下方投一条光带。它与壁纸同层，先被玻璃折射，再绘制文字和图标。
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const selector = '.destination, .hero-actions button, .icon-button, .main-nav, .nav-shortcuts, ' +
    '.link-card, .vote-card, .note-link, .cat-chip, .guest-actions, .page-copy, .page-share .bug-report, .illustration .probe, .recovery, .recovery nav a, .recovery .zero';
  const light = document.createElement('div');
  light.className = 'contact-light';
  const reflection = document.createElement('span');
  reflection.className = 'sample-light';
  reflection.setAttribute('aria-hidden', 'true');
  let offset;
  light.setAttribute('aria-hidden', 'true');
  document.querySelector('.bg-base').after(light);
  let target, frame, fade;
  function hide() {
    clearTimeout(fade);
    cancelAnimationFrame(frame);
    if (!target) return;
    target = null;
    light.classList.remove('on');
    reflection.classList.remove('on');
    offset = null;
    glassProjection?.(null);
  }
  function point(event) {
    if (!event.isPrimary || reduced.matches || root.hasAttribute('data-still') || root.dataset.glass !== 'full' || !(event.target instanceof Element)) return;
    const surface = event.target.closest(selector);
    if (!surface) return hide();
    clearTimeout(fade);
    cancelAnimationFrame(frame);
    if (surface !== target) {
      target = surface;
      const rect = surface.getBoundingClientRect();
      const width = Math.max(152, Math.min(370, rect.height * 2.4 + rect.width * .38));
      light.style.width = Math.round(width) + 'px';
      light.style.height = Math.round(width * .68) + 'px';
      const layer = glassProjection?.(surface);
      offset = null;
      if (layer) {
        layer.append(reflection);
        offset = layer.getBoundingClientRect();
        reflection.style.width = light.style.width;
        reflection.style.height = light.style.height;
      } else reflection.remove();
    }
    frame = requestAnimationFrame(() => {
      light.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0) translate(-50%, -50%)';
      light.classList.add('on');
      if (offset) {
        reflection.style.transform = 'translate3d(' + (event.clientX - offset.left) + 'px,' +
          (event.clientY - offset.top) + 'px,0) translate(-50%, -50%)';
        reflection.classList.add('on');
      }
    });
  }
  document.addEventListener('pointermove', point, { passive: true });
  document.addEventListener('visibilitychange', hide);
  document.addEventListener('pointerdown', point, { passive: true });
  document.addEventListener('pointerout', event => {
    if (event.pointerType === 'mouse' && target && !target.contains(event.relatedTarget)) hide();
  }, { passive: true });
  document.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse' && target) fade = setTimeout(hide, 140);
  }, { passive: true });
  for (const type of ['pointercancel', 'keydown', 'scroll']) {
    document.addEventListener(type, hide, { passive: true, capture: true });
  }
  window.addEventListener('blur', hide);
  window.addEventListener('resize', hide);
  reduced.addEventListener('change', hide);
  new MutationObserver(hide).observe(root, { attributes: true, attributeFilter: ['data-glass','data-still'] });
})();

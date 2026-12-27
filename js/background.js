// 壁纸由 CSS 绘制。鼠标高光只更新指针下的那一块玻璃，无操作时不占用逐帧回调。
(() => {
  const backdrop = document.querySelector('.bg-base');
  window.setBgBrightness = level => {
    backdrop.style.filter = level === 1 ? '' : 'brightness(' + level + ')';
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const selector = '.destination, .hero-actions button, .icon-button, .main-nav, .illustration';
  const extras = '.link-card, .vote-card, .note-link, .all-notes, .release, .directory-entry, .ps-item, .boardgames-item, .poki-game, .grid-item, .split-item, .cat-chip, .ps-filter, .settings-sub button, .mobile-settings-sub button, .project-actions button, .history-meta button';
  const detailed = () => document.documentElement.dataset.glass === 'full';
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
    if (reduce.matches || !InputMode.mouse || event.pointerType !== 'mouse') return;
    const next = event.target.closest(selector) || (detailed() ? event.target.closest(extras) : null);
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
    const surface = e.target.closest('.nav-shortcuts, .main-nav, .icon-button, .hero-actions button, .destination, .cat-chip')
      || (detailed() ? e.target.closest(extras) : null);
    if (!surface) return;
    const bounds = surface.getBoundingClientRect();
    surface.style.setProperty('--contact-x', (e.clientX - bounds.left) + 'px');
    surface.style.setProperty('--contact-y', (e.clientY - bounds.top) + 'px');
  }, { passive: true });
  reduce.addEventListener('change', clear);
  window.addEventListener('blur', clear);
})();

// 将圆角截面上的入射角按折射率转换为采样偏移，只折弯背后的图像。
// 同形状共用滤镜。静止时无绘制循环，窗口尺寸变化后仅更新受影响的镜片。
(() => {
  const root = document.documentElement;
  if (!window.SVGFEDisplacementMapElement || !CSS.supports('backdrop-filter', 'url("#rim")')) return;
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
    bend.setAttribute('scale', strength);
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
    return 'blur(' + blur + 'px) saturate(145%) url("#' + id + '")';
  }

  const targets = new Map();
  function refresh(node) {
    if (root.dataset.glass !== 'full') return;
    const w = node.offsetWidth, h = node.offsetHeight;
    if (!w || !h || node.classList.contains('expanded')) return;
    const corner = getComputedStyle(node).borderTopLeftRadius;
    const radius = Math.min(corner.endsWith('%') ? h / 2 : parseFloat(corner), w / 2, h / 2);
    const [id, strength, blur] = targets.get(node);
    const value = lens(id, w, h, radius, strength, blur);
    if (value) node.style.setProperty('--refract', value);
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
  observe('.main-nav', 'top-rim', 52, 2);
  observe('.guest-actions', 'guest-rim', 40, 3);
  observe('.halo', 'orb-rim', 96, .75);
  observe('.mobile-bottom-nav', 'bottom-rim', 56, 4);
  observe('.destination', 'card-rim', 60, 1.8);
  observe('.hero-actions button', 'action-rim', 39, 1.5);
  observe('#noteList', 'journal-rim', 38, 2);
  const reusable = [
    ['--list-refract', 'list-rim', 335, 98, 23, 48, 2.5],
    ['--round-refract', 'round-rim', 48, 48, 24, 34, 1.6],
    ['--panel-refract', 'panel-rim', 420, 440, 32, 68, 9],
    ['--pill-refract', 'pill-rim', 116, 42, 21, 34, 2.1]
  ];
  function apply() {
    if (root.dataset.glass !== 'full') return;
    for (const [token, ...options] of reusable) {
      const value = lens(...options);
      if (value) root.style.setProperty(token, value);
    }
    targets.forEach((_, node) => refresh(node));
  }
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-glass'] });
  requestAnimationFrame(apply);
})();
// 只在触点下方投一条光带。它与壁纸同层，先被玻璃折射，再绘制文字和图标。
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const selector = '.destination, .hero-actions button, .icon-button, .main-nav, .nav-shortcuts, ' +
    '.link-card, .vote-card, .note-link, .cat-chip, .guest-actions, .illustration .probe';
  const light = element('div', 'contact-light');
  light.setAttribute('aria-hidden', 'true');
  document.querySelector('.bg-base').after(light);
  let target, frame, fade;
  function hide() {
    clearTimeout(fade);
    cancelAnimationFrame(frame);
    if (!target) return;
    target = null;
    light.classList.remove('on');
  }
  function point(event) {
    if (!event.isPrimary || reduced.matches || root.dataset.glass !== 'full' || !(event.target instanceof Element)) return;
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
    }
    frame = requestAnimationFrame(() => {
      light.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0) translate(-50%, -50%)';
      light.classList.add('on');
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
  new MutationObserver(hide).observe(root, { attributes: true, attributeFilter: ['data-glass'] });
})();

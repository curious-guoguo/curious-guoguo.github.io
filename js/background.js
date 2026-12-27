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

// 支持 SVG 背景滤镜的浏览器额外折射边缘。长列表复用一张随元素尺寸缩放的位移图。
(() => {
  if (!window.SVGFEDisplacementMapElement || !CSS.supports('backdrop-filter', 'url("#rim")')) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'width:0;height:0;position:absolute;pointer-events:none';
  document.body.append(svg);

  // 到圆角矩形边缘的距离决定弯曲强度。R、G 分别编码向内的横向和纵向采样偏移。
  function map(width, height, radius) {
    const canvas = document.createElement('canvas');
    const factor = Math.min(1, 320 / Math.max(width, height));
    const w = canvas.width = Math.max(1, Math.round(width * factor));
    const h = canvas.height = Math.max(1, Math.round(height * factor));
    const r = Math.min(radius * factor, w / 2, h / 2);
    const rim = Math.max(1, Math.min(r * .73, 32 * factor));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const pixels = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = x + .5 - w / 2, dy = y + .5 - h / 2;
        const nx = Math.max(0, Math.abs(dx) - w / 2 + r) * Math.sign(dx);
        const ny = Math.max(0, Math.abs(dy) - h / 2 + r) * Math.sign(dy);
        const d = Math.sqrt(nx * nx + ny * ny);
        const curve = Math.max(0, 1 - Math.max(0, r - d) / rim);
        const k = d ? 127 * curve * curve / d : 0;
        const i = (y * w + x) * 4;
        pixels.data[i] = 128 - nx * k;
        pixels.data[i + 1] = 128 - ny * k;
        pixels.data[i + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas.toDataURL();
  }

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
    return field;
  }

  function addLens(node, id, strength, blur) {
    if (!node) return;
    const field = createField(id, strength);
    let timer, lastSize;
    function refresh() {
      const w = node.offsetWidth, h = node.offsetHeight;
      if (!w || !h || node.classList.contains('expanded')) return;
      const size = w + '/' + h;
      if (size === lastSize) return;
      lastSize = size;
      const corner = getComputedStyle(node).borderTopLeftRadius;
      const radius = corner.endsWith('%') ? h / 2 : Math.min(parseFloat(corner), h / 2);
      const data = map(w, h, radius);
      if (!data) return;
      field.setAttribute('href', data);
      node.style.setProperty('--refract', 'blur(' + blur + 'px) saturate(135%) url("#' + id + '")');
    }
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(refresh, 120);
    });
    observer.observe(node);
    requestAnimationFrame(refresh);
  }

  addLens(document.querySelector('.main-nav'), 'top-rim', 28, 9);
  addLens(document.querySelector('.halo'), 'orb-rim', 64, 1.6);
  addLens(document.querySelector('.mobile-bottom-nav'), 'bottom-rim', 32, 14);
  document.querySelectorAll('.destination').forEach((card, i) => {
    addLens(card, 'card-rim-' + i, 38, 11);
  });

  // 首次确定能流畅绘制时再生成通用镜片。卡片的数量、筛选和滚动都不会增加画布或观察器。
  const root = document.documentElement;
  const quality = new MutationObserver(() => {
    if (root.dataset.glass !== 'full') return;
    quality.disconnect();
    const data = map(284, 96, 23);
    if (!data) return;
    createField('list-rim', 29).setAttribute('href', data);
    root.style.setProperty('--list-refract', 'blur(10px) saturate(138%) url("#list-rim")');
  });
  quality.observe(root, { attributes: true, attributeFilter: ['data-glass'] });
})();

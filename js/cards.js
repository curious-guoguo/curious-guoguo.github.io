// 数组顺序是唯一的展示顺序。搜索和随机跳转保留卡片引用，不依赖翻译或 DOM 文本。
const SITE_SECTIONS = Object.keys(SITES);
const SITE_ENTRIES = SITE_SECTIONS.flatMap(section =>
  SITES[section].map(card => ({ section, card, id: section + '/' + (card.title.zh || card.title) }))
);

const Cards = (() => {
  function cardIcon(card) {
    if (card.iconType === 'email') {
      return document.getElementById('emailIcon').content.cloneNode(true);
    }
    if (!card.icon) return null;
    const iconClass = card.type === 'split' ? 'split-header-icon' : card.iconClass || 'card-favicon';
    const img = element('img', iconClass);
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    if (card.invert) img.classList.add('invert-' + card.invert);
    img.addEventListener('error', () => {
      const tile = element('span', card.iconFallback ? 'card-fallback' : 'card-fb', card.iconFallback);
      tile.setAttribute('aria-hidden', 'true');
      if (!card.iconFallback) {
        const host = new URL(img.src).hostname.replace(/^www\./, '');
        let hue = 0;
        for (const ch of host) hue = (hue * 31 + ch.charCodeAt(0)) % 360;
        tile.style.setProperty('--fb-h', hue);
        tile.textContent = (host[0] || '·').toUpperCase();
      }
      img.replaceWith(tile);
    }, { once: true });
    img.src = card.icon;
    return img;
  }

  function shortDescription(text) {
    const first = text.split(/[，,。;；:：]|\.(?=\s|$)/, 1)[0].trim();
    return first.length >= 4 ? first : text;
  }

  function description(card) {
    const split = card.type === 'split';
    const full = tx(card.desc);
    const intro = card.category ? shortDescription(full) : full;
    const desc = element(split ? 'span' : 'div', split ? 'split-sub' : 'desc', intro);
    if (intro.length < full.length) desc.append(element('span', 'desc-rest', full.slice(intro.length)));
    desc.dataset.full = full;
    return desc;
  }

  function splitCard(card, icon) {
    const root = element('div', 'link-card split-card');
    root.tabIndex = 0;
    root.setAttribute('aria-expanded', 'false');
    const header = element('div', 'split-header');
    const text = element('div', 'split-header-text');
    text.append(element('span', 'split-title', tx(card.title)), description(card));
    if (icon) header.append(icon);
    header.append(text);

    const box = element('div', 'split-items');
    const list = element('div', 'split-list');
    for (const item of card.items) {
      let child;
      if (item.action) {
        child = element('button', 'split-item split-item-action');
        child.type = 'button';
        child.dataset.action = item.action;
      } else {
        child = externalLink('split-item', Collections.siteURL(item));
      }
      child.append(element('span', '', tx(item.label)));
      list.append(child);
    }
    box.append(list);
    root.append(header, box);
    return root;
  }

  function createCard(card) {
    const icon = cardIcon(card);
    if (card.type === 'split') return splitCard(card, icon);
    const root = card.url ? externalLink('link-card', card.url) : element('div', 'link-card');
    if (card.copy || card.action) {
      root.tabIndex = 0;
      root.setAttribute('role', 'button');
      if (card.copy) root.dataset.copy = card.copy;
      if (card.action) root.dataset.action = card.action;
      if (card.action === 'boardgames') root.id = 'boardGamesCard';
    }
    const title = element('div', 'link-title');
    if (icon) title.append(icon);
    title.append(element('span', '', tx(card.title)));
    root.append(title);
    if (card.desc) root.append(description(card));
    return root;
  }

  // 合集里的所有地址一直可见。悬停、轻触标题和键盘只展开补充说明。
  const preview = (() => {
    let active = null;
    let tapped = false;

    function setOpen(card, open) {
      if (card.classList.contains('split-card')) {
        card.classList.toggle('is-split', open);
        card.setAttribute('aria-expanded', String(open));
      }
      if (card.dataset.cat) {
        const desc = card.querySelector('[data-full]');
        if (!desc) return;
        const previewText = open && (!InputMode.touch || card.classList.contains('split-card'));
        if (card.classList.contains('is-desc-open') === previewText) return;
        Motion.resize(desc, () => card.classList.toggle('is-desc-open', previewText));
      }
    }

    function show(card) {
      if (active === card) return;
      if (active) setOpen(active, false);
      active = card;
      tapped = !!active && InputMode.touch;
      if (active) setOpen(active, true);
    }

    function enter(event) {
      const card = event.target.closest('.card-container[data-cards] .link-card');
      if (card && !card.contains(event.relatedTarget)) show(card);
    }

    function leave(event) {
      if (!active) return;
      const slot = active.closest('.saved-slot') || active;
      if (slot.contains(event.target) && !slot.contains(event.relatedTarget)) show(null);
    }

    document.addEventListener('pointerover', e => {
      if (InputMode.mouse) {
        enter(e);
      } else if (active && !tapped) {
        // 混合设备上从鼠标改用触摸，清掉旧预览。手动展开的说明由点击切换。
        show(null);
      }
    });
    document.addEventListener('pointerout', e => {
      if (!InputMode.touch && e.pointerType === 'mouse') leave(e);
    });
    // 轻触和搜索定位也会移动焦点。触屏只在一次完整点击后切换合集。
    document.addEventListener('focusin', e => { if (!InputMode.touch) enter(e); });
    document.addEventListener('focusout', e => { if (!InputMode.touch) leave(e); });
    document.addEventListener('click', e => {
      if (!InputMode.touch || e.target.closest('.split-item, dialog')) return;
      const card = e.target.closest('.split-card');
      show(active === card ? null : card);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && active) {
        if (active.contains(e.target) && active !== e.target) active.focus({ preventScroll: true });
        show(null);
      } else if (e.target.matches?.('.split-card') && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        show(active === e.target ? null : e.target);
      }
    });
    return { close: () => show(null) };
  })();

  // CSS 的自动网格决定最多能放几列。最后一行只有一张时，尽量避免孤卡。
  function columnCount(container, count) {
    container.classList.remove('card-cols');
    const tracks = getComputedStyle(container).gridTemplateColumns.split(/\s+/);
    container.classList.add('card-cols');
    const max = tracks.length;
    for (let n = max; n >= 2; n--) {
      if (count % n !== 1 && container.clientWidth / n <= 340) return n;
    }
    return max;
  }

  class CardGrid {
    constructor(container) {
      this.container = container;
      this.section = container.dataset.cards;
      this.cards = SITE_DATA.cards[this.section];
      this.bar = document.querySelector(`[data-cat-bar="${this.section}"]`);
      this.filter = 'all';
      this.nodes = new Map();
      this.bar?.addEventListener('click', e => {
        const button = e.target.closest('.cat-chip');
        if (button) this.select(button.dataset.cat);
      });
    }

    render() {
      this.lang = currentLang;
      this.nodes.clear();
      this.cards.forEach((card, i) => {
        const node = createCard(card);
        node.dataset.cgI = i;
        if (card.category) node.dataset.cat = card.category;
        this.nodes.set(card, window.Personal?.wrap(card, node) || node);
      });
      if (this.bar) this.renderFilters();
      this.layout();
    }

    renderFilters() {
      const labels = t('category');
      const counts = { all: this.cards.length };
      for (const { category } of this.cards) counts[category] = (counts[category] || 0) + 1;
      this.bar.setAttribute('aria-label', labels.label);
      this.bar.replaceChildren(element('span', 'cat-bar-label', labels.label));
      for (const key of ['all', ...SITE_DATA.categories[this.section]]) {
        const button = element('button', 'cat-chip');
        button.type = 'button';
        button.dataset.cat = key;
        button.append(element('span', '', labels[key]), element('span', 'cat-count', counts[key] || 0));
        button.setAttribute('aria-label', labels[key] + ' ' + (counts[key] || 0));
        this.bar.append(button);
      }
      if (this.section === 'arcade') this.filterGames = Collections.buildDirectory(this.bar);
      this.updateButtons();
    }

    updateButtons() {
      for (const button of this.bar.querySelectorAll('.cat-chip')) {
        const on = button.dataset.cat === this.filter;
        button.classList.toggle('on', on);
        button.setAttribute('aria-pressed', String(on));
      }
      this.filterGames?.(this.filter);
    }

    select(category) {
      if (category === this.filter) return;
      preview.close();
      this.filter = category;
      this.updateButtons();
      this.layout();
      updateReadingBar();
      playSprings(idx, true);
    }

    layout() {
      const container = this.container;
      // 个人资料和友情链接没有分类，直接交给 CSS 网格排列。
      if (!this.bar) {
        container.replaceChildren(...this.nodes.values());
        return;
      }
      const cards = this.cards.filter(c => this.filter === 'all' || c.category === this.filter);
      const nodes = cards.map(card => this.nodes.get(card));
      const focused = container.contains(document.activeElement) ? document.activeElement : null;
      const n = columnCount(container, nodes.length);
      const cols = Array.from({ length: n }, () => element('div', 'cg-col'));
      // 先统一列宽、一次读取所有高度，再批量写入。展开只影响同一列里的后续卡片。
      container.replaceChildren(...cols);
      cols[0].append(...nodes);
      const heights = nodes.map(node => node.offsetHeight);
      const gap = parseFloat(getComputedStyle(container).rowGap);
      const totals = cols.map(() => 0);
      nodes.forEach((node, i) => {
        const shortest = totals.indexOf(Math.min(...totals));
        if (shortest) cols[shortest].append(node);
        totals[shortest] += heights[i] + gap;
      });
      this.width = container.clientWidth;
      if (focused?.isConnected) focused.focus({ preventScroll: true });
    }
  }

  const grids = new Map();
  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) {
      const grid = grids.get(target.dataset.cards);
      if (grid.lang === currentLang && grid.width !== target.clientWidth && target.closest('.active')) grid.layout();
    }
  });
  for (const container of document.querySelectorAll('.card-container[data-cards]')) {
    const grid = new CardGrid(container);
    grids.set(grid.section, grid);
    if (grid.bar) observer.observe(container);
  }

  // 搜索与随机跳转直接使用数据。只为当前板块创建卡片，已访问的板块复用现有节点。
  function prepare(section) {
    const grid = grids.get(section);
    if (!grid) return;
    if (grid.lang !== currentLang) {
      preview.close();
      grid.render();
    } else if (grid.bar && grid.width !== grid.container.clientWidth) {
      grid.layout();
    }
  }

  let highlighted;
  let timer;
  function reveal({ section, card, game, child }) {
    const grid = grids.get(section);
    go(SLIDE_KEYS.indexOf(section));
    if (grid.filter !== 'all' && grid.filter !== card.category) grid.select('all');
    const slot = grid.nodes.get(card);
    const link = child && slot.querySelectorAll('.split-item')[card.items.indexOf(child)];
    const node = link || (game && Collections.linkFor(game)) || slot.querySelector('.link-card') || slot;
    // 弹窗关闭后把焦点交给命中卡片，连续按快捷键时不会再落到隐藏的输入框。
    node.focus({ preventScroll: true });
    node.scrollIntoView({ block: 'center', behavior: prefersReduced || game || link ? 'instant' : 'smooth' });
    highlighted?.classList.remove('card-highlight');
    highlighted = node;
    node.classList.add('card-highlight');
    clearTimeout(timer);
    timer = setTimeout(() => node.classList.remove('card-highlight'), 1700);
  }

  function pick(section, previous) {
    const pool = section ? SITE_ENTRIES.filter(it => it.section === section) : SITE_ENTRIES;
    const choices = previous && pool.length > 1 ? pool.filter(it => it !== previous) : pool;
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function random(section) {
    const entry = pick(section);
    if (entry) reveal(entry);
  }

  return { prepare, reveal, random, pick, closePreview: preview.close };
})();

// 三张投票图共享最宽图片的比例，图片加载失败时也不会阻塞其它卡片。
const Votes = (() => {
  const grid = document.querySelector('.vote-grid');
  let renderedLang;
  function updateRatio() {
    const ratios = [...grid.querySelectorAll('img')]
      .filter(img => img.naturalHeight)
      .map(img => img.naturalWidth / img.naturalHeight);
    grid.style.setProperty('--vote-ratio', ratios.length ? Math.max(...ratios) : 1);
  }

  function render() {
    if (renderedLang === currentLang) return;
    renderedLang = currentLang;
    grid.replaceChildren(...SITE_DATA.cards.vote.map(v => {
      const card = element('a', 'vote-card');
      card.href = v.url;
      const thumb = element('div', 'vote-thumb');
      const image = element('img');
      image.alt = tx(v.name);
      image.loading = 'lazy';
      image.addEventListener('load', updateRatio, { once: true });
      image.addEventListener('error', () => thumb.remove(), { once: true });
      image.src = v.img;
      thumb.append(image);
      const info = element('div', 'vote-info');
      info.append(element('span', 'vote-name', tx(v.name)), element('span', 'vote-btn', t('vote_btn')));
      card.append(thumb, info);
      return card;
    }));
    updateRatio();
  }
  return { render };
})();

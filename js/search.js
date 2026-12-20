// 每次输入只匹配一次。分页和方向键共用整组结果，列表只渲染当前页。
const Search = (() => {
  const PAGE_SIZE = 8;
  const RECENT_KEY = 'site_recent';
  const dialog = document.getElementById('polishSearchDialog');
  const input = dialog.querySelector('.ps-input');
  const filters = dialog.querySelector('.ps-filters');
  const list = dialog.querySelector('.ps-list');
  const tip = dialog.querySelector('.ps-tip');
  const clear = dialog.querySelector('.ps-clear');
  const pages = dialog.querySelector('.ps-pages');
  const pageNumber = pages.querySelector('.ps-page');
  const prev = pages.querySelector('.ps-prev');
  const next = pages.querySelector('.ps-next');
  const close = dialog.querySelector('.ps-close');
  const buttons = document.querySelectorAll('.ps-open, .section-search');
  const icons = new Map([...document.querySelectorAll('.destination')].map(link =>
    [link.dataset.count, link.querySelector('.destination-icon')]));
  let catalog = [];
  let scope = 'all';
  let items = [];
  let query = '';
  let recentItems = new Set();
  let cursor = 0;
  let page = -1;

  function refresh() {
    const words = t('search');
    document.querySelector('.ps-open-t').textContent = words.input;
    for (const button of buttons) {
      button.setAttribute('aria-label', words.input);
      button.setAttribute('aria-keyshortcuts', 'Control+k Meta+k');
      button.setAttribute('aria-expanded', String(dialog.open));
      button.title = words.input;
    }
    dialog.setAttribute('aria-label', words.dialog);
    input.placeholder = words.ph;
    input.setAttribute('aria-label', words.input);
    list.setAttribute('aria-label', words.input);
    filters.setAttribute('aria-label', words.dialog);
    close.setAttribute('aria-label', words.close);
    close.title = words.close;
    clear.textContent = words.clear;
    prev.setAttribute('aria-label', words.prev);
    next.setAttribute('aria-label', words.next);
    prev.title = words.prev;
    next.title = words.next;
    prev.setAttribute('aria-keyshortcuts', 'PageUp');
    next.setAttribute('aria-keyshortcuts', 'PageDown');
    catalog = SITE_ENTRIES.map(({ section, card }) => {
      const title = tx(card.title);
      const url = card.url || '';
      const summary = tx(card.desc);
      return {
        section, card, title, url, summary,
        name: title.toLowerCase(),
        address: url.toLowerCase(),
        desc: summary.toLowerCase()
      };
    });
    filters.replaceChildren(...['all', ...SITE_SECTIONS].map(key => {
      const btn = element('button', 'ps-filter');
      btn.type = 'button';
      btn.dataset.sec = key;
      const label = key === 'all' ? words.all : t('nav_' + key);
      btn.append(label + ' ', element('span', 'ps-count'));
      return btn;
    }));
    if (dialog.open) render();
  }

  // 保留旧的 u / t / s 存储格式。没有主链接的合集按原始标题识别，兼容旧的翻译标题。
  function recent() {
    let saved;
    try { saved = JSON.parse(safeGet(RECENT_KEY)); } catch { return []; }
    if (!Array.isArray(saved)) return [];
    return saved.slice(0, 5).map(record => catalog.find(item => {
      if (!record || (record.s && record.s !== item.section)) return false;
      if (record.u) return record.u === item.url;
      const title = item.card.title;
      return typeof title === 'string' ? title === record.t : Object.values(title).includes(record.t);
    })).filter(Boolean);
  }

  function remember(item) {
    const entries = [item, ...recent().filter(x => x !== item)].slice(0, 5);
    safeSet(RECENT_KEY, JSON.stringify(entries.map(x => ({
      u: x.url, t: x.card.title.zh || x.title, s: x.section
    }))));
  }

  function score(item, key) {
    if (!key || item.name === key) return 0;
    if (item.name.startsWith(key)) return 1;
    if (item.name.includes(key)) return 2;
    if (item.address.includes(key)) return 3;
    if (item.desc.includes(key)) return 4;
    return -1;
  }

  function match(key) {
    const counts = { all: 0 };
    const hits = [];
    for (const item of catalog) {
      const rank = score(item, key);
      if (rank < 0) continue;
      counts.all++;
      counts[item.section] = (counts[item.section] || 0) + 1;
      if (scope === 'all' || scope === item.section) hits.push({ item, rank });
    }
    const history = new Set(key ? [] : recent().filter(it => scope === 'all' || scope === it.section));
    if (key) hits.sort((a, b) => a.rank - b.rank || a.item.title.length - b.item.title.length);
    const ordered = [...history, ...hits.map(h => h.item).filter(it => !history.has(it))];
    return { counts, history, results: ordered };
  }

  function highlight(label, value, at) {
    if (at < 0) {
      label.textContent = value;
      return;
    }
    label.append(
      value.slice(0, at),
      element('span', 'ps-hl', value.slice(at, at + query.length)),
      value.slice(at + query.length)
    );
  }

  function resultRow(item, i) {
    const row = element('div', 'ps-item');
    row.id = 'searchResult-' + i;
    row.dataset.i = i;
    row.dataset.count = item.section;
    row.setAttribute('role', 'option');
    row.setAttribute('aria-setsize', items.length);
    row.setAttribute('aria-posinset', i + 1);
    const copy = element('span', 'ps-copy');
    const label = element('span', 'ps-title');
    const at = query ? item.name.indexOf(query) : -1;
    highlight(label, item.title, at);
    // 让完整说明或网址中的命中词出现在预览开头附近，长文本也能看出匹配原因。
    const snippet = element('span', 'ps-snippet');
    const useUrl = query && at < 0 && item.address.includes(query);
    const value = useUrl ? item.url : item.summary;
    const matchAt = query && at < 0 ? (useUrl ? item.address : item.desc).indexOf(query) : -1;
    let start = Math.max(0, matchAt - (innerWidth < 560 ? 8 : 20));
    if (start > 0) {
      const boundary = value.slice(start, matchAt).search(/[\s，。、；,;./]/);
      if (boundary >= 0) start += boundary + 1;
      if (/[\uDC00-\uDFFF]/.test(value[start])) start--;
    }
    if (start) snippet.append('…');
    highlight(snippet, value.slice(start), matchAt - start);
    copy.append(label, snippet);
    const isRecent = recentItems.has(item);
    const section = element('span', 'ps-sec', isRecent ? t('search').recent : t('nav_' + item.section));
    section.classList.toggle('is-recent', isRecent);
    row.append(icons.get(item.section).cloneNode(true), copy, section);
    return row;
  }

  function render() {
    const words = t('search');
    query = input.value.trim().replace(/[Ａ-Ｚａ-ｚ０-９]/g, c => c.normalize('NFKC')).toLowerCase();
    const found = match(query);
    const counts = found.counts;
    items = found.results;
    recentItems = found.history;
    page = -1;
    clear.hidden = !input.value;
    pages.hidden = items.length <= PAGE_SIZE;
    for (const btn of filters.children) {
      const section = btn.dataset.sec;
      btn.querySelector('.ps-count').textContent = counts[section] || 0;
      btn.classList.toggle('on', section === scope);
      btn.setAttribute('aria-pressed', String(section === scope));
    }
    const total = counts[scope] || 0;
    const template = !query ? words.emptyTip : total === 1 && words.single ? words.single : words.tip;
    tip.textContent = template.replace('{n}', total);
    if (total) tip.append(' ', element('span', 'ps-hint', words.keys));
    if (!items.length) {
      list.replaceChildren(element('div', 'ps-none', words.none));
      input.removeAttribute('aria-activedescendant');
      return;
    }
    select(0);
  }

  function select(index) {
    if (!items.length) return;
    cursor = (index + items.length) % items.length;
    const target = Math.floor(cursor / PAGE_SIZE);
    if (page !== target) {
      page = target;
      const start = page * PAGE_SIZE;
      const count = Math.ceil(items.length / PAGE_SIZE);
      list.replaceChildren(...items.slice(start, start + PAGE_SIZE).map((item, i) => resultRow(item, start + i)));
      list.scrollTop = 0;
      pageNumber.textContent = (page + 1) + ' / ' + count;
      prev.disabled = page === 0;
      next.disabled = page === count - 1;
    }
    const selected = list.children[cursor % PAGE_SIZE];
    for (const row of list.children) {
      row.classList.toggle('on', row === selected);
      row.setAttribute('aria-selected', String(row === selected));
    }
    input.setAttribute('aria-activedescendant', selected.id);
  }

  function turn(delta) {
    const start = (page + delta) * PAGE_SIZE;
    if (start < 0 || start >= items.length) return;
    select(start);
    input.focus({ preventScroll: true });
  }

  function fitViewport() {
    dialog.style.setProperty('--search-height', (window.visualViewport?.height || innerHeight) + 'px');
  }

  function choose(item) {
    if (!item) return;
    remember(item);
    dialog.close();
    Cards.reveal(item);
  }

  function open(query = '') {
    const current = SLIDE_KEYS[idx];
    scope = SITE_SECTIONS.includes(current) ? current : 'all';
    input.value = query;
    render();
    fitViewport();
    window.visualViewport?.addEventListener('resize', fitViewport);
    buttons.forEach(button => button.setAttribute('aria-expanded', 'true'));
    dialog.showModal();
  }

  function toggle() {
    if (dialog.open) dialog.close();
    else open();
  }

  filters.addEventListener('click', e => {
    const btn = e.target.closest('.ps-filter');
    if (!btn) return;
    scope = btn.dataset.sec;
    render();
    input.focus({ preventScroll: true });
  });
  input.addEventListener('input', render);
  clear.addEventListener('click', () => {
    input.value = '';
    render();
    input.focus({ preventScroll: true });
  });
  prev.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  input.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      select(cursor + (e.key === 'ArrowDown' ? 1 : -1));
      list.children[cursor % PAGE_SIZE].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault();
      turn(e.key === 'PageDown' ? 1 : -1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(items[cursor]);
    }
  });
  list.addEventListener('pointermove', e => {
    if (!InputMode.mouse) return;
    const row = e.target.closest('.ps-item');
    if (row && Number(row.dataset.i) !== cursor) select(Number(row.dataset.i));
  });
  list.addEventListener('click', e => {
    const row = e.target.closest('.ps-item');
    if (row) choose(items[Number(row.dataset.i)]);
  });
  buttons.forEach(button => button.addEventListener('click', toggle));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (!dialog.open) window.visualViewport?.removeEventListener('resize', fitViewport);
    buttons.forEach(button => button.setAttribute('aria-expanded', String(dialog.open)));
  });

  return { refresh, toggle, open };
})();

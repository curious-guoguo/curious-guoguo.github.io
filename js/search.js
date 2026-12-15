// 同一次匹配生成列表、各板块命中数和总数，最后才截取前八条。
const Search = (() => {
  const LIMIT = 8;
  const RECENT_KEY = 'site_recent';
  const dialog = document.getElementById('polishSearchDialog');
  const input = dialog.querySelector('.ps-input');
  const filters = dialog.querySelector('.ps-filters');
  const list = dialog.querySelector('.ps-list');
  const tip = dialog.querySelector('.ps-tip');
  const close = dialog.querySelector('.ps-close');
  const buttons = document.querySelectorAll('.ps-open, .section-search');
  let catalog = [];
  let scope = 'all';
  let items = [];
  let cursor = 0;

  function refresh() {
    const words = t('search');
    document.querySelector('.ps-open-t').textContent = words.input;
    for (const button of buttons) {
      button.setAttribute('aria-label', words.input + ' (Ctrl+K)');
      button.setAttribute('aria-expanded', String(dialog.open));
      button.title = words.input + ' · Ctrl / ⌘ + K';
    }
    dialog.setAttribute('aria-label', words.dialog);
    input.placeholder = words.ph;
    input.setAttribute('aria-label', words.input);
    list.setAttribute('aria-label', words.input);
    filters.setAttribute('aria-label', words.dialog);
    close.setAttribute('aria-label', words.close);
    close.title = words.close;
    catalog = SITE_ENTRIES.map(({ section, card }) => {
      const title = tx(card.title);
      const url = card.url || '';
      return {
        section, card, title, url,
        name: title.toLowerCase(),
        address: url.toLowerCase(),
        desc: tx(card.desc).toLowerCase()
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
    return { counts, history, results: ordered.slice(0, LIMIT) };
  }

  function resultRow(item, i, key, isRecent) {
    const row = element('div', 'ps-item');
    row.id = 'searchResult-' + i;
    row.dataset.i = i;
    row.setAttribute('role', 'option');
    const label = element('span', 'ps-title');
    const at = key ? item.name.indexOf(key) : -1;
    if (at < 0) label.textContent = item.title;
    else label.append(
      item.title.slice(0, at),
      element('span', 'ps-hl', item.title.slice(at, at + key.length)),
      item.title.slice(at + key.length)
    );
    const section = element('span', 'ps-sec', isRecent ? t('search').recent : t('nav_' + item.section));
    section.classList.toggle('is-recent', isRecent);
    row.append(label, section);
    row.addEventListener('mouseenter', () => select(i));
    return row;
  }

  function render() {
    const words = t('search');
    const key = input.value.trim().toLowerCase();
    const { counts, history, results } = match(key);
    items = results;
    for (const btn of filters.children) {
      const section = btn.dataset.sec;
      btn.querySelector('.ps-count').textContent = counts[section] || 0;
      btn.classList.toggle('on', section === scope);
      btn.setAttribute('aria-pressed', String(section === scope));
    }
    const total = counts[scope] || 0;
    const template = !key ? words.emptyTip : total === 1 && words.single ? words.single : words.tip;
    const more = key && total > LIMIT ? ' · ' + words.shown.replace('{m}', LIMIT) : '';
    tip.textContent = template.replace('{n}', total) + more;
    list.scrollTop = 0;
    if (!items.length) {
      list.replaceChildren(element('div', 'ps-none', words.none));
      input.removeAttribute('aria-activedescendant');
      return;
    }
    list.replaceChildren(...items.map((item, i) => resultRow(item, i, key, history.has(item))));
    select(0);
  }

  function select(index) {
    if (!items.length) return;
    cursor = (index + items.length) % items.length;
    [...list.children].forEach((row, i) => {
      row.classList.toggle('on', i === cursor);
      row.setAttribute('aria-selected', String(i === cursor));
    });
    input.setAttribute('aria-activedescendant', list.children[cursor].id);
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
  input.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      select(cursor + (e.key === 'ArrowDown' ? 1 : -1));
      list.children[cursor].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(items[cursor]);
    }
  });
  list.addEventListener('click', e => {
    const row = e.target.closest('.ps-item');
    if (row) choose(items[Number(row.dataset.i)]);
  });
  buttons.forEach(button => button.addEventListener('click', toggle));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    buttons.forEach(button => button.setAttribute('aria-expanded', String(dialog.open)));
  });

  return { refresh, toggle, open };
})();

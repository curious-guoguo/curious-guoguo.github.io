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

  function sectionLabel(section) {
    return t('search')[section] || t('nav_' + section);
  }

  // 本站入口保留稳定的标识，最近记录可以跨语言恢复，不把输入过的关键词保存下来。
  function localEntries() {
    const result = [];
    function page(id, title, summary, icon, visit, aliases = []) {
      result.push({ section: 'pages', local: id, title, summary, icon, visit, aliases });
    }
    const section = (key, summary) => page(key, t('nav_' + key), summary,
      '#siteNav [href="#' + key + '"] svg', () => go(SLIDE_KEYS.indexOf(key)),
      [key, ...HASH_ALIASES[key]]);
    section('guestbook', t('guest_read') + ' · ' + t('guest_write'));
    if (!document.querySelector('#settingsMenu [data-group="glass"]').hidden) {
      page('glass', t('settings_glass'), ['settings_theme', 'glass_auto', 'glass_full', 'glass_lite'].map(t).join(' · '),
        '#settingsMenu [data-group="glass"] h3 svg', () => revealAppearance('glass'),
        ['glass', 'liquid glass', '液态玻璃', '液態玻璃']);
    }
    if (SITE_DATA.releases?.length) {
      const release = SITE_DATA.releases[0];
      page('releases', tx(SITE_DATA.releaseLabels), release.version + ' · ' + tx(release.text).title,
        '.history-meta .show-releases svg', ReleaseNotes.open, ['changelog', 'updates']);
    }
    page('notes', t('journal_title'), t('journal_all').replace('{n}', SITE_DATA.notes.length) + ' · ' + t('journal_index'),
      '#journalTitle svg', Journal.openDirectory, ['notes', 'articles']);
    page('letters', t('letters').title, t('letters').subline, '#readLetters svg',
      () => Journal.openMail('letters'), ['来稿', '讀者來稿', 'letters', 'reader posts']);
    page('write', t('letters').write, t('letters').private, '#homeWrite svg',
      () => Journal.openMail('write'), ['新建文章', '写作', '投稿', '草稿', '寫文章', 'write', 'submit']);
    section('about', t('about_bio'));
    section('home', t('hero_sub'));
    section('links', SITE_DATA.cards.links.map(card => tx(card.title)).join(' · '));
    section('vote', t('title_vote'));
    section('arcade', t('nav_arcade') + ' · ' + SITES.arcade.length);
    section('tools', t('nav_tools') + ' · ' + SITES.tools.length);
    section('secret', t('nav_secret'));
    page('lang', t('settings_lang'), LANGS.map(lang=>lang.label).join(' · '),
      '#settingsMenu [data-group="lang"] h3 svg', () => revealAppearance('lang'),
      ['language', ...Object.values(i18n).map(dict=>dict.settings_lang)]);
    page('theme', t('settings_theme'), ['theme_label', 'theme_auto', 'theme_light', 'theme_dark'].map(t).join(' · '),
      '#settingsMenu [data-group="theme"] h3 svg', () => revealAppearance('theme'),
      ['theme', ...Object.values(i18n).map(dict=>dict.settings_theme)]);
    page('wallpaper', t('settings_wallpaper'), ['paper_tide', 'paper_aurora', 'paper_sunset'].map(t).join(' · '),
      '#settingsMenu [data-group="wallpaper"] h3 svg', () => revealAppearance('wallpaper'),
      ['background', '背景', ...Object.values(i18n).flatMap(dict =>
        [dict.settings_wallpaper, dict.paper_tide, dict.paper_aurora, dict.paper_sunset])]);
    page('settings', t('settings_label'), window.Cabin?.sectionText('settings') || t('settings_lang'),
      '#settingsButton svg', () => openPane('settings'), ['设置','設定','settings', 'preferences']);
    page('other-actions', t('nav_other'), window.Cabin?.sectionText('other') || t('bug_report'),
      '#featureMenu svg', () => openPane('other'), ['其他','反馈','feedback',t('bug_report')]);
    page('share', t('share_page'), t('share_help'), '.page-copy svg', () => sharePage(),
      ['分享','复制链接','複製連結','share','copy link']);
    window.Cabin?.search(page);
    if(window.GuideAccess?.openAI){
      page('guide-ai',GuideAccess.aiTitle(),'Qwen2.5 · 0.5B','#askG svg',GuideAccess.openAI,
        [t('model_settings'),'管理模型','模型管理','下载模型','导入模型','管理本地模型','本地ai','本地模型','离线ai','本機模型','本機ai','local ai','qwen','小g对话','qwen2.5']);
    }
    SITE_DATA.notes.forEach((note, index) => {
      const { title, caption, paragraphs } = tx(note.text);
      result.push({
        section: 'articles', local: 'note/' + note.id, title, caption: caption.toLowerCase(),
        summary: [caption, ...paragraphs].join(' · '),
        visit: () => Journal.openNote(index), aliases: [note.id]
      });
    });
    return result.map(item => ({
      ...item, name: item.title.toLowerCase(), desc: item.summary.toLowerCase(),
      address: '', aliases: item.aliases.map(value => value.toLowerCase())
    }));
  }

  function resultIcon(item) {
    if (item.section === 'articles') {
      return element('span', 'thumb thumb-' + item.local.slice(5));
    }
    if (!item.local || item.game || item.child) return icons.get(item.section).cloneNode(true);
    const holder = element('span', 'destination-icon');
    const svg = typeof item.icon === 'function' ? item.icon() : document.querySelector(item.icon).cloneNode(true);
    svg.classList.add('icon');
    holder.append(svg);
    return holder;
  }

  function refresh() {
    const words = t('search');
    document.querySelector('.ps-open-t').textContent = words.ph;
    document.querySelector('.ps-short').textContent = words.input;
    for (const button of buttons) {
      button.setAttribute('aria-label', words.input);
      button.setAttribute('aria-keyshortcuts', 'Control+k Meta+k');
      button.setAttribute('aria-expanded', String(dialog.open));
      button.dataset.hint = words.input;
    }
    dialog.setAttribute('aria-label', words.dialog);
    input.placeholder = words.ph + (window.Pinyin && currentLang.startsWith('zh') ? ' · 拼音 lyb' : '');
    input.setAttribute('aria-label', words.input);
    list.setAttribute('aria-label', words.input);
    filters.setAttribute('aria-label', words.dialog);
    close.setAttribute('aria-label', words.close);
    close.dataset.hint = words.close;
    clear.textContent = words.clear;
    prev.setAttribute('aria-label', words.prev);
    next.setAttribute('aria-label', words.next);
    prev.dataset.hint = words.prev;
    next.dataset.hint = words.next;
    prev.setAttribute('aria-keyshortcuts', 'PageUp');
    next.setAttribute('aria-keyshortcuts', 'PageDown');
    catalog = SITE_ENTRIES.map(({ section, card }) => {
      const title = tx(card.title);
      const url = card.url || '';
      const labels = (card.items || []).filter(item=>item.action).map(item=>tx(item.label));
      const summary = [tx(card.desc), ...labels].filter(Boolean).join(' · ');
      return {
        section, card, title, url, summary, aliases:labels.map(name=>name.toLowerCase()),
        name: title.toLowerCase(),
        address: url.toLowerCase(),
        desc: summary.toLowerCase()
      };
    });
    // 同名入口由所属合集区分。用数据中的原始地址作标识，以免语言改变或调整顺序后指错链接。
    for (const {section,card,id} of SITE_ENTRIES) {
      for (const child of card.items || []) {
        if (!child.url) continue;
        const title = tx(child.label), parent = tx(card.title), url = Collections.siteURL(child);
        const summary = parent + ' · ' + url.replace(/^https?:\/\//,'');
        const aliases = [child.label.zh, parent+' '+title, title+' '+parent].filter(Boolean);
        catalog.push({
          section, child, owner:card, local:'link/'+id+'/'+child.url, title, url, summary, parent,
          aliases:aliases.map(s=>s.toLowerCase()), name:title.toLowerCase(),
          address:url.toLowerCase(), desc:summary.toLowerCase(),
          visit:() => Cards.reveal({section,card,child})
        });
      }
    }
    // 使用稳定的游戏编号恢复最近记录，不随语言或 poki 域名路径改变。
    for (const {card,entries} of Collections.groups()) {
      for (const {game,id,url} of entries) {
        const summary = [tx(card.title), game.desc && tx(game.desc)].filter(Boolean).join(' · ');
        catalog.push({
          section:'arcade', game:id, owner:card, local:'game/' + id, title:game.name, url, summary,
          visit:() => Cards.reveal({section:'arcade', card, game:id}),
          name:game.name.toLowerCase(), address:url.toLowerCase(), desc:summary.toLowerCase()
        });
      }
    }
    const local = localEntries();
    catalog = [...local.slice(0, 4), ...catalog, ...local.slice(4)];
    filters.replaceChildren(...['all', 'pages', 'articles', ...SITE_SECTIONS].map(key => {
      const btn = element('button', 'ps-filter');
      btn.type = 'button';
      btn.dataset.sec = key;
      const label = sectionLabel(key);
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
      if (record.local) return record.local === item.local;
      if (!item.card) return false;
      if (record.u) return record.u === item.url;
      const title = item.card.title;
      return typeof title === 'string' ? title === record.t : Object.values(title).includes(record.t);
    })).filter(Boolean);
  }

  function remember(item) {
    const entries = [item, ...recent().filter(x => x !== item)].slice(0, 5);
    safeSet(RECENT_KEY, JSON.stringify(entries.map(x => x.local ? { local: x.local, s: x.section } : ({
      u: x.url, t: x.card.title.zh || x.title, s: x.section
    }))));
  }

  function score(item, key, pinyin) {
    if (!key || item.name === key) return 0;
    if (item.aliases?.includes(key)) return 1;
    if (item.name.startsWith(key)) return 1;
    if (item.name.includes(key)) return 2;
    if (item.caption?.includes(key)) return 2;
    const rank = pinyin && window.Pinyin?.score(item, pinyin);
    if (rank && rank < 3) return rank;
    if (item.address.includes(key)) return 3;
    if (item.desc.includes(key)) return item.section === 'articles' ? 5 : 4;
    if (rank) return rank;
    return -1;
  }

  function match(key, section = scope) {
    const counts = { all: 0 };
    const hits = [];
    const pinyin = window.Pinyin?.query(key);
    for (const item of catalog) {
      const rank = score(item, key, pinyin);
      if (rank < 0) continue;
      counts.all++;
      counts[item.section] = (counts[item.section] || 0) + 1;
      if (section === 'all' || section === item.section) hits.push({ item, rank });
    }
    const history = new Set(key ? [] : recent().filter(it => section === 'all' || section === it.section));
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
    if (item.expand) {
      const words = t('search');
      const marker = resultIcon({ local: 'expand', icon: '.ps-row > .ps-ico' });
      marker.setAttribute('aria-hidden', 'true');
      copy.append(element('span', 'ps-title', words.showAll), element('span', 'ps-snippet', words.noHere));
      row.dataset.expand = 'all';
      row.append(marker, copy, element('span', 'ps-sec', String(item.expand)));
      return row;
    }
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
    const section = element('span', 'ps-sec', isRecent ? t('search').recent : sectionLabel(item.section));
    section.classList.toggle('is-recent', isRecent);
    const marker = resultIcon(item);
    marker.setAttribute('aria-hidden', 'true');
    if (item.local) row.dataset.local = item.local;
    row.append(marker, copy, section);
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
    const template = !query && SITE_SECTIONS.includes(scope) ? words.emptyTip
      : total === 1 && words.single ? words.single : words.tip;
    tip.textContent = template.replace('{n}', total);
    if (total) tip.append(' ', element('span', 'ps-hint', words.keys));
    // 当前分类无结果时提供显式入口。第一次回车只展开范围，不会打开站外链接。
    if (query && !items.length && counts.all) {
      items = [{ expand: counts.all, section: 'pages' }];
      const matches = counts.all === 1 && words.single ? words.single : words.tip;
      tip.textContent = words.all + ' · ' + matches.replace('{n}', counts.all);
    }
    if (!items.length) {
      list.replaceChildren(element('div', 'ps-none', words.none));
      list.classList.remove('has-highlight');
      input.removeAttribute('aria-activedescendant');
      return;
    }
    select(0);
  }

  // 高亮只移动一片玻璃。列表用自身的滚动坐标，换页、重新输入或旋转时直接重新对齐。
  function alignHighlight() {
    const row = list.querySelector('.ps-item.on');
    if (!dialog.open || !row || !row.offsetWidth) {
      list.classList.remove('has-highlight');
      return;
    }
    const s = list.style;
    s.setProperty('--highlight-y', (row.offsetTop + 2) + 'px');
    s.setProperty('--highlight-height', (row.offsetHeight - 4) + 'px');
    s.setProperty('--highlight-tone', getComputedStyle(row).getPropertyValue('--tone').trim());
    list.classList.add('has-highlight');
  }
  if (window.ResizeObserver) new ResizeObserver(alignHighlight).observe(list);

  function select(index) {
    if (!items.length) return;
    cursor = (index + items.length) % items.length;
    const target = Math.floor(cursor / PAGE_SIZE);
    if (page !== target) {
      page = target;
      list.classList.remove('has-highlight');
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
    alignHighlight();
  }

  function turn(delta) {
    const start = (page + delta) * PAGE_SIZE;
    if (start < 0 || start >= items.length) return;
    select(start);
    Motion.reveal(list, Math.sign(delta));
    input.focus({ preventScroll: true });
  }

  function fitViewport() {
    const height = window.visualViewport?.height || innerHeight;
    const short = height < 470;
    if (dialog.classList.contains('short-search') !== short) {
      dialog.classList.toggle('short-search', short);
      if (dialog.open) filters.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  function choose(item) {
    if (!item) return;
    if (item.expand) {
      filterBy(filters.querySelector('[data-sec="all"]'));
      return;
    }
    remember(item);
    dialog.close();
    if (item.visit) item.visit();
    else Cards.reveal(item);
  }

  function open(query = '', from) {
    if (!from && Sidebar.docked) from = document.querySelector('#sidebar .side-search');
    const current = SLIDE_KEYS[idx];
    scope = SITE_SECTIONS.includes(current) ? current : 'all';
    input.value = query;
    render();
    fitViewport();
    window.visualViewport?.addEventListener('resize', fitViewport);
    buttons.forEach(button => button.setAttribute('aria-expanded', 'true'));
    Sidebar.present(dialog,from);
    alignHighlight();
    filters.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function toggle(event) {
    if (dialog.open) dialog.close();
    else {
      const source = event?.currentTarget || document.querySelector('#sidebar:focus-within .side-search');
      open('',source);
    }
  }

  function filterBy(btn) {
    scope = btn.dataset.sec;
    render();
    Motion.reveal(list);
    btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    input.focus({ preventScroll: true });
  }
  filters.addEventListener('click', e => {
    const btn = e.target.closest('.ps-filter');
    if (btn) filterBy(btn);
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
      if (!e.repeat) choose(items[cursor]);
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
  Motion.bindDialog(dialog,close);
  dialog.addEventListener('close', () => {
    if (!dialog.open) window.visualViewport?.removeEventListener('resize', fitViewport);
    buttons.forEach(button => button.setAttribute('aria-expanded', String(dialog.open)));
  });

  const guideID=item=>item.local||item.section+'/'+(item.card.title.zh||item.title);

  // 给本地模型一个只含公开内容的目录。太空舱的副标题可能含收藏数、城市或阅读进度。
  // 只保留静态标题和别名。不使用最近搜索，也不把打开页面的能力交给模型。
  function guideIndex(){
    return catalog.filter(item=>item.local!=='guide-ai'&&item.local!=='cabin/guide').map(item=>({
      id:guideID(item),title:item.title,section:item.section,category:item.card?.category,
      label:item.parent||sectionLabel(item.section),aliases:[...(item.aliases||[])],
      summary:item.section==='pages'&&item.local.startsWith('cabin')?'':item.summary,
      url:item.url||'',parent:item.parent||'',card:!!item.card,
      children:(item.card?.items||[]).filter(x=>x.url).map(x=>tx(x.label)),
      visit:item.visit||(()=>Cards.reveal(item))
    }));
  }

  // 小 G 和全站搜索复用同一组标题、别名和正文。预览命中项不会保存问题或修改筛选。
  function suggest(term,{limit=3,section,category}={}) {
    const key = term.trim().toLowerCase();
    if (!key&&!section) return [];
    const all=key?match(key,'all').results:catalog;
    return all.filter(item=>item.local!=='cabin/guide'&&item.local!=='guide-ai'&&
      (!section||item.section===section)&&(!category||item.card?.category===category)&&
      (key||item.card||item.section==='articles'))
      .slice(0,limit).map(item => ({
          id:guideID(item),title: item.title, section: item.parent || sectionLabel(item.section), key:item.section,
        summary: item.section==='articles'?item.summary.split(' · ').slice(1,2).join(''):item.summary,
        visit: item.visit || (() => Cards.reveal(item))
      }));
  }
  // 收藏夹只展示可收藏的站点。多条子链接命中同一合集时保留排名最靠前的一条。
  function sites(term) {
    const key=term.trim().toLowerCase();
    if (!key) return [];
    const seen=new Set(), rows=[];
    for (const item of match(key,'all').results) {
      const card=item.card || item.owner;
      if (!card || seen.has(card)) continue;
      seen.add(card);
      rows.push({card,title:item.title});
    }
    return rows;
  }
  return { refresh, toggle, open, suggest, guideIndex, sites };
})();

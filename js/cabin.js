// 首页的时钟胶囊、顶部通知和小 G 的面板共用这一份状态。
window.Cabin = (() => {
  const langs = ['zh', 'zh-TW', 'en', 'ja', 'ko', 'fr'];
  const words = {
    all: ['全部功能','全部功能','All features','機能一覧','전체 기능','Fonctions'],
    find: ['搜文章、站点或拼音','搜尋文章、站點或拼音','Articles, sites or Pinyin','記事・サイト・ピンイン','글, 사이트, 병음 검색','Articles, sites ou pinyin'],
    settings: ['小站与设置','小站與設定','Site & settings','サイトと設定','사이트와 설정','Site et réglages'],
    personal: ['我的空间','我的空間','My space','マイスペース','내 공간','Mon espace'],
    reading: ['阅读与写作','閱讀與寫作','Read & write','読む・書く','읽기와 쓰기','Lire et écrire'],
    appearance: ['外观与设备','外觀與裝置','Appearance & device','外観とデバイス','화면 및 기기','Apparence et appareil'],
    history: ['小站动态','小站動態','Site updates','サイトの歩み','사이트 소식','Vie du site'],
    other: ['其他功能','其他功能','More features','その他の機能','기타 기능','Autres fonctions'],
    inbox: ['看看大家写了什么','看看大家寫了什麼','From readers','みんなの投稿','독자들이 쓴 글','Articles des lecteurs'],
    drafts: ['新文章与草稿','新文章與草稿','New posts & drafts','新規作成と下書き','새 글과 초안','Articles et brouillons'],
    title: ['小 G 的太空舱','小 G 的太空艙','G’s space capsule','小さな G の宇宙船','꼬마 G의 우주선','La capsule de G'],
    welcome: ['你回来啦！我攒了 {n} 条新消息。','你回來啦！我攢了 {n} 則新消息。','Welcome back! I saved {n} updates for you.','おかえり！お知らせが {n} 件あるよ。','돌아왔구나! 새 소식이 {n}개 있어.','Te revoilà ! J’ai {n} nouveautés pour toi.'],
    one: ['你回来啦！我攒了 1 条新消息。','你回來啦！我攢了 1 則新消息。','Welcome back! One new update for you.','おかえり！新しいお知らせがあるよ。','돌아왔구나! 새 소식이 하나 있어.','Te revoilà ! J’ai une nouveauté pour toi.'],
    hello: ['嗨，搭子！我是小 G。','嗨，夥伴！我是小 G。','Hey, space pal! I’m G.','やあ！ぼくは G だよ。','안녕, 우주 친구! 난 꼬마 G야.','Salut, copilote ! Moi, c’est G.'],
    current: ['你已经跟上小站的最新进度啦。','你已經跟上小站的最新進度啦。','You’re all caught up.','最新情報はすべてチェック済み！','새 소식을 모두 확인했어요.','Tu es à jour.'],
    since: ['自 {v} 以来','自 {v} 以來','Since {v}','{v} 以降','{v} 이후','Depuis la version {v}'],
    latest: ['最近更新','最近更新','Latest update','最新の更新','최근 업데이트','Dernière mise à jour'],
    reminders: ['回来时提醒我有更新','回來時提醒我有更新','Show updates when I return','再訪時に更新をお知らせ','다시 방문할 때 업데이트 알림','M’avertir des nouveautés à mon retour'],
    local: ['只在这个浏览器里记住我的选择。','只在這個瀏覽器裡記住我的選擇。','Preferences stay in this browser.','設定はこのブラウザだけに保存します。','설정은 이 브라우저에만 저장돼요.','Ces réglages restent dans ce navigateur.'],
    back: ['返回','返回','Back','戻る','뒤로','Retour'],
    open: ['查看','查看','View','見る','보기','Voir'],
    island: ['灵动岛','動態島','Dynamic Island','ダイナミックアイランド','다이내믹 아일랜드','Îlot dynamique']
  };
  const tr = row => row[langs.indexOf(currentLang)] || row[0];
  const say = key => tr(words[key]);
  const panel = document.getElementById('cabin');
  const body = document.getElementById('cabinBody');
  const title = document.getElementById('cabinTitle');
  const back = document.getElementById('cabinBack');
  const close = document.getElementById('cabinClose');
  const key = document.getElementById('islandKey');
  const count = key.querySelector('.island-count');
  const pages = new Map();
  const releases = SITE_DATA.releases || [];
  const version = SITE_DATA.version;
  const seenKey = 'site_seen_version';
  let previous = safeGet(seenKey);
  let unread = Math.max(0, releases.findIndex(row => row.version === previous));
  let remind = safeGet('site_return_notice') !== 'off';
  let active = '', started = false, cleanup, homeScroll = 0;
  const greeting = () => unread ? say(unread === 1 ? 'one' : 'welcome').replace('{n}', unread) : say('hello');

  function button(label, fn, style = 'cabin-action') {
    const node = element('button', style, label);
    node.type = 'button';
    node.addEventListener('click', fn);
    return node;
  }
  function icon(path) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','cabin-icon');
    const shape = document.createElementNS(ns,'path');
    shape.setAttribute('d',path);
    svg.append(shape);
    return svg;
  }
  function toggle(label, value, change) {
    const row = button(label, () => {
      const next = row.getAttribute('aria-checked') !== 'true';
      row.setAttribute('aria-checked', String(next));
      change(next, row);
    }, 'cabin-switch');
    row.setAttribute('role','switch');
    row.setAttribute('aria-checked', String(value));
    row.append(element('i'));
    return row;
  }

  // 新消息来自版本日志。刷新、切换语言和跨标签页打开不会虚增条数。
  function badge() {
    count.hidden = !unread;
    count.textContent = unread || '';
    key.title = say('title');
    key.setAttribute('aria-label', [say('title'),unread ? greeting() : say('island')].join(' · '));
  }
  function seen() {
    if (!releases.length || releases[0].version !== version) return;
    previous = version;
    unread = 0;
    safeSet(seenKey, version);
    badge();
    dismiss();
  }
  function showChanges() {
    if (!releases.length) return;
    panel.close();
    dismiss();
    ReleaseNotes.open();
  }

  // 通知与复制提示用同一个节点，交互通知可主动关闭，普通提示不拦截点击。
  const island = element('div', 'toast cabin-island');
  const message = element('span', 'island-message');
  message.setAttribute('role','status');
  message.setAttribute('aria-atomic','true');
  const action = button('', () => {
    const fn = onOpen;
    dismiss();
    fn?.();
  }, 'island-view');
  const hide = button('×', dismiss, 'island-hide');
  const mini = element('span','island-avatar');
  mini.setAttribute('aria-hidden','true');
  island.append(mini, message, action, hide);
  island.hidden = true;
  document.body.append(island);
  let onOpen, timer, vanish;
  function dismiss() {
    clearTimeout(timer);
    onOpen = null;
    island.classList.remove('show');
    clearTimeout(vanish);
    vanish = setTimeout(() => { island.hidden = true; message.textContent = ''; }, 260);
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(dismiss, onOpen ? 6800 : 2350);
  }
  function notice(text, open, label) {
    if (document.querySelector('dialog[open]')) return;
    clearTimeout(vanish);
    // 回访提醒跟随首页时钟。其他提示仍可在任意栏目出现。
    const inline = open === showChanges && key.getClientRects().length;
    const host = inline ? key.parentNode : document.body;
    if (island.parentNode !== host) host.append(island);
    onOpen = open;
    island.hidden = false;
    message.textContent = text;
    action.textContent = inline ? tx(SITE_DATA.releaseLabels) : label || say('open');
    action.hidden = hide.hidden = !open;
    hide.setAttribute('aria-label', t('modal_close'));
    island.classList.toggle('can-open', !!open);
    island.classList.add('show');
    if (island.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // 时钟旁只做原地回弹，窄屏起始帧也不会碰到顶部导航。
      island.animate([{scale:'.74 .8',translate:inline ? '0 0' : '0 -8px',borderRadius:'44px'},
        {scale:'1.028 1.06',offset:.66},{scale:'1',translate:'0 0'}],
        {duration:410,easing:'cubic-bezier(.2,.75,.3,1)'});
    }
    schedule();
  }
  for (const name of ['focusin','mouseenter']) island.addEventListener(name, () => clearTimeout(timer));
  for (const name of ['focusout','mouseleave']) island.addEventListener(name, () => {
    if (island.classList.contains('show')) schedule();
  });
  document.addEventListener('pointerdown', e => {
    if (onOpen && !island.contains(e.target)) dismiss();
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && onOpen) dismiss();
  });

  // 目录和侧边栏共享这份清单。未加载的可选功能不生成空入口。
  const settings = document.getElementById('settingsMenu');
  const sidebarTools = { settings:['layout','space'], appearance:['controls','sky'] };
  const separate = new Set(['search', ...Object.values(sidebarTools).flat()]);
  let mounted = false;
  const directory = element('nav', 'section-directory');
  const groups = [
    ['personal', ['guide', 'search', 'favorites', 'badges']],
    ['reading', ['library', 'notes', 'letters', 'write']],
    ['appearance', ['controls', 'layout', 'sky', 'space']],
    ['history', ['machine', 'roadmap', 'releases']]
  ];
  const shortcuts = {
    search: { title: () => t('search').input, detail: () => say('find'),
      icon: 'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0', color: '#087bc0', run: () => Search.open() },
    notes: { title: () => t('journal_title'), detail: () => t('journal_all').replace('{n}', SITE_DATA.notes.length),
      icon: 'M9 5h11M9 12h11M9 19h11M4 5h.1M4 12h.1M4 19h.1', color: '#147b95', run: () => Journal.openDirectory() },
    letters: { title: () => t('letters').title, detail: () => say('inbox'),
      icon: 'M6 4h12q4 0 4 4v8q0 4-4 4H6q-4 0-4-4V8q0-4 4-4Zm-3 3 8 6q1 .8 2 0l8-6', color: '#bd4883', run: () => Journal.openMail('letters') },
    write: { title: () => t('letters').write, detail: () => say('drafts'),
      icon: 'M12 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6M17.4 3a2.55 2.55 0 0 1 3.6 3.6L11.4 16 7 17l1-4.4zM16 4.5l3.5 3.5', color: '#2e8099', run: () => Journal.openMail('write') },
    releases: { title: () => tx(SITE_DATA.releaseLabels), detail: () => version, visible: () => releases.length,
      icon: 'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6m-6 5h4', color: '#155dc0', run: showChanges }
  };
  function entry(id) {
    const item = pages.get(id) || shortcuts[id];
    return item && (!item.visible || item.visible()) ? item : null;
  }
  function catalog() {
    const assigned = new Set(groups.flatMap(([, ids]) => ids));
    const other = [...pages.keys()].filter(id => !assigned.has(id));
    return [...groups, ['other', other]].map(([name, ids]) => [name, ids.filter(entry)]).filter(([,ids]) => ids.length);
  }
  function visit(id) {
    if (pages.has(id)) return show(id);
    closePopovers();
    Sidebar.hide();
    settings.close();
    if (panel.open) panel.close();
    entry(id)?.run();
  }
  function shortcut(id, style) {
    const item = entry(id);
    const node = button('', () => visit(id), style);
    node.setAttribute('aria-haspopup','dialog');
    if (pages.has(id)) node.setAttribute('aria-controls', panel.id);
    node.dataset.feature = id;
    node.style.setProperty('--tile',item.color);
    node.append(icon(item.icon), element('span','feature-label'));
    return node;
  }
  function mountShortcuts() {
    mounted = true;
    const other = settings.querySelector('.other-features');
    for (const [pane, ids] of Object.entries(sidebarTools)) {
      const row = settings.querySelector('[data-tools="' + pane + '"]');
      for (const id of ids.filter(entry)) row.append(shortcut(id, 'feature-link' + (id === 'controls' ? ' control-launch' : '')));
    }
    for (const [group, ids] of catalog()) {
      const column = element('section', 'directory-group');
      const label = element('h3');
      label.dataset.featureGroup = group;
      column.append(label);
      for (const id of ids) {
        // 沿用原有的更新日志按钮，避免在同一页脚重复两次。
        const log = id === 'releases' && document.querySelector('.home-footer .show-releases');
        if (log) {
          log.classList.add('directory-link');
          log.dataset.feature = id;
          log.querySelector('span').classList.add('feature-label');
          log.style.setProperty('--tile',entry(id).color);
          column.append(log);
        } else column.append(shortcut(id, 'directory-link'));
      }
      directory.append(column);
      const rest = ids.filter(id => !separate.has(id));
      if (!rest.length) continue;
      const section = element('section', 'other-group');
      const heading = element('h3','feature-heading');
      heading.dataset.featureGroup = group;
      section.append(heading);
      for (const id of rest) section.append(shortcut(id,'feature-link'));
      other.append(section);
    }
    const log = document.querySelector('.history-meta .show-releases');
    for (const id of ['machine','roadmap']) if (entry(id)) log.before(shortcut(id, 'open-' + id));
    if (entry('library')) {
      const link = shortcut('library','all-notes journal-library');
      link.id = 'homeLibrary';
      document.querySelector('.journal-tools').prepend(link);
    }
    if (entry('favorites')) {
      for (const section of SITE_SECTIONS) {
        const title = document.querySelector('[data-cards="' + section + '"]').closest('.slide').querySelector('.slide-title');
        const bar = element('div','sites-heading');
        title.before(bar);
        bar.append(title,shortcut('favorites','feature-link section-favorites'));
        const jump = bar.closest('.slide').querySelector('.game-jump');
        if (jump) title.after(jump);
      }
    }
    placeDirectory(document.querySelector('.slide.active') || document.querySelector('.slide.home'));
  }
  function placeDirectory(slide) {
    const slot = slide.querySelector('.home-footer') || slide.querySelector('.slide-body');
    if (slot.matches('.home-footer')) slot.prepend(directory);
    else slot.append(directory);
  }
  function labelShortcuts() {
    directory.setAttribute('aria-label',say('all'));
    if (releases.length) {
      const control = reminder('settingsReminder');
      const old = document.getElementById(control.id);
      if (old) old.replaceWith(control);
      else settings.querySelector('[data-pane=settings]').append(control);
    }
    for (const heading of document.querySelectorAll('[data-feature-group]')) {
      heading.textContent = say(heading.dataset.featureGroup);
    }
    for (const node of document.querySelectorAll('[data-feature]')) {
      const item = entry(node.dataset.feature);
      if (!item) { node.hidden = true; continue; }
      node.hidden = false;
      node.title = item.title();
      node.setAttribute('aria-label',node.title);
      node.querySelector('.feature-label').textContent = node.title;
    }
  }
  function tile(id) {
    const item = entry(id);
    const node = button('', () => visit(id), 'cabin-tile');
    if (pages.has(id)) node.dataset.cabin = id;
    else {
      node.dataset.actionId = id;
      node.setAttribute('aria-haspopup','dialog');
    }
    node.style.setProperty('--tile',item.color);
    const art = element('span','cabin-graphic');
    art.append(icon(item.icon));
    const label = element('span','tile-text');
    label.append(element('strong','',item.title()), element('small','',item.detail()));
    node.append(art,label);
    return node;
  }
  function news() {
    const notes = button('', showChanges, 'cabin-news');
    notes.dataset.actionId = 'releases';
    notes.setAttribute('aria-haspopup','dialog');
    const head = element('span','cabin-caption', tx(SITE_DATA.releaseLabels) + ' · ' + version);
    head.append(icon('M9 5l7 7-7 7'));
    notes.append(head);
    for (const row of releases.slice(0, Math.max(1,Math.min(3,unread)))) {
      notes.append(element('strong','',tx(row.text).title));
    }
    return notes;
  }
  function home() {
    const hello = element('div','cabin-intro');
    const line = element('div');
    line.append(element('strong','',greeting()),
      element('p','',unread ? say('since').replace('{v}',previous) : say('current')));
    hello.append(mini.cloneNode(),line);
    body.append(hello);
    for (const [group, ids] of catalog()) {
      const block = element('section','cabin-group');
      const grid = element('div','cabin-grid');
      for (const id of ids) grid.append(id === 'releases' ? news() : tile(id));
      block.append(element('h3','feature-heading',say(group)),grid);
      body.append(block);
    }
    if (!releases.length) return;
    body.append(reminder('cabinReminder'),element('p','cabin-hint',say('local')));
  }
  function reminder(id) {
    const control = toggle(say('reminders'), remind, value => {
      setReminder(value);
      safeSet('site_return_notice', value ? 'on':'off');
    });
    control.id = id;
    return control;
  }
  function setReminder(value) {
    remind = value;
    for (const control of document.querySelectorAll('#settingsReminder, #cabinReminder')) {
      control.setAttribute('aria-checked', String(value));
    }
  }
  function render() {
    cleanup?.();
    cleanup = null;
    body.replaceChildren();
    panel.dataset.page = active;
    const page = pages.get(active);
    title.textContent = page ? page.title() : say('title');
    back.hidden = !page;
    close.setAttribute('aria-label',t('modal_close'));
    back.setAttribute('aria-label',say('back'));
    if (page) cleanup = page.build(body);
    else home();
    body.scrollTop = 0;
  }
  function show(id = '') {
    dismiss();
    const last = panel.open ? active : '';
    if (!panel.open) homeScroll = 0;
    else if (!last) homeScroll = body.scrollTop;
    closePopovers();
    Sidebar.hide();
    settings.close();
    active = pages.has(id) ? id : '';
    if (panel.open && last !== active) {
      Motion.changePanel(panel.firstElementChild, body, render, active ? 1 : -1);
    } else {
      render();
      if (!panel.open) panel.showModal();
    }
    if (last && !active) {
      body.scrollTop = homeScroll;
      const source = body.querySelector('[data-cabin="' + last + '"]') || close;
      source.focus({preventScroll:true});
      source.scrollIntoView({block:'nearest'});
    } else (active ? back : close).focus({preventScroll:true});
    window.checkGlass?.();
  }
  function refresh() {
    badge();
    for (const page of pages.values()) page.refresh?.();
    if (!mounted) mountShortcuts();
    labelShortcuts();
    if (panel.open) render();
    if (onOpen) dismiss();
  }
  function start() {
    if (started) return;
    started = true;
    key.disabled = false;
    if (!previous && releases.length && releases[0].version === version) seen();
    if (!unread || !remind || safeGet('site_prompted_version') === version) return;
    setTimeout(() => {
      if (!unread || !remind || idx !== 0 || document.hidden || island.classList.contains('show') ||
          document.querySelector('dialog[open],details[open]')) return;
      if (safeGet('site_prompted_version') === version) return;
      safeSet('site_prompted_version', version);
      notice(greeting(), showChanges);
    }, 950);
  }
  key.addEventListener('click', () => show());
  Motion.bindDialog(panel,close);
  back.addEventListener('click', () => show());
  panel.addEventListener('close', () => {
    if (panel.open) return;
    cleanup?.(); cleanup = null;
    body.replaceChildren(); active = '';
  });
  window.addEventListener('storage', e => {
    if (e.key === 'site_return_notice') setReminder(e.newValue !== 'off');
    else if (e.key === seenKey && e.newValue === version) { unread = 0; badge(); dismiss(); }
    else return;
    if (panel.open && !active) render();
  });
  function search(add) {
    add('cabin',say('title'),say('all'), '#featureMenu svg', () => show(),
      [say('island'),'小 G','灵动岛','太空舱','dynamic island','通知','全部功能','all features']);
    for (const [id,page] of pages) {
      if (page.visible && !page.visible()) continue;
      add('cabin/'+id,page.title(),page.detail(),() => icon(page.icon),() => show(id),page.aliases || []);
    }
  }
  return { tr, button, toggle, icon, panel, show, notice, seen, start, refresh, search, placeDirectory,
    titleOf(id) { return pages.get(id)?.title(); },
    detailOf(id) { return pages.get(id)?.detail(); },
    add(id,page) { pages.set(id,page); } };
})();

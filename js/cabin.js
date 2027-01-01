// 首页的时钟胶囊、顶部通知和小 G 的面板共用这一份状态。
window.Cabin = (() => {
  const langs = ['zh', 'zh-TW', 'en', 'ja', 'ko', 'fr'];
  const words = {
    all: ['全部功能','全部功能','All features','機能一覧','전체 기능','Fonctions'],
    find: ['搜文章、站点或拼音','搜尋文章、站點或拼音','Articles, sites or Pinyin','記事・サイト・ピンイン','글, 사이트, 병음 검색','Articles, sites ou pinyin'],
    personal: ['我的空间','我的空間','My space','マイスペース','내 공간','Mon espace'],
    reading: ['阅读与写作','閱讀與寫作','Read & write','読む・書く','읽기와 쓰기','Lire et écrire'],
    appearance: ['外观与设备','外觀與裝置','Appearance & device','外観とデバイス','화면 및 기기','Apparence et appareil'],
    history: ['动态与成就','動態與成就','Updates & badges','お知らせとバッジ','소식과 배지','Actualités et badges'],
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
  const jump = element('nav','map-jump');
  title.after(jump);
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
    key.title = say('title') + ' · ' + t('all_sections');
    key.setAttribute('aria-label', [key.title,unread ? greeting() : say('island')].join(' · '));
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

  // 主入口只分配一次。完整清单和小 G 都读取实际可用的功能。
  const settings = document.getElementById('settingsMenu');
  const quick = document.querySelector('.side-quick');
  const direct = ['favorites','library','guide'];
  const sidebarTools = { settings:['layout','space','model'], appearance:['controls','sky'] };
  const writing = ['notes','letters','write'];
  const updates = ['badges','machine','roadmap','releases'];
  const otherGroups = () => {
    const assigned = new Set([...direct, ...Object.values(sidebarTools).flat(), ...updates, 'credits']);
    const extra = [...pages.keys()].filter(id => !assigned.has(id));
    return [['reading',writing],['history',updates],['other',extra]]
      .map(([name,ids])=>[name,ids.filter(entry)]).filter(([,ids])=>ids.length);
  };
  let mounted = false;
  const directory = element('nav', 'section-directory');
  const shortcuts = {
    model: { title: () => t('model_settings'), detail: () => 'Qwen2.5 · 0.5B',
      icon: 'M10 3l1.5 5.5L17 10l-5.5 1.5L10 17l-1.5-5.5L3 10l5.5-1.5L10 3ZM18 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z',
      color:'#6e55d3', visible: () => !!window.GuideAccess?.openAI, run: from => GuideAccess.openAI(from) },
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
  // 页尾按主题横向对齐，保留常用的重复入口。
  function catalog() {
    const groups = [
      ['personal',['search','favorites','guide','model']],
      ['reading',['library',...writing]],
      ['appearance',['layout','space','controls','sky']],
      ['history',updates],
      ...otherGroups().filter(([name]) => name === 'other')
    ];
    return groups.map(([name,ids])=>[name,ids.filter(entry)]).filter(([,ids])=>ids.length);
  }
  pages.set('credits', {
    title: () => t('credits_label'), detail: () => 'saobby · GitHub · giscus', color: '#c94162',
    aliases: ['致谢','致謝','credits','thanks'],
    icon: 'M12 21C9 18 2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-7 10-10 13Z',
    build(box) {
      for (const line of document.querySelectorAll('.footer-links .thanks')) box.append(line.cloneNode(true));
    }
  });
  function visit(id, from) {
    if (panel.open && id === active && from?.matches('.quick-link[aria-expanded=true]')) return Sidebar.closePanel();
    if (pages.has(id)) return show(id,from);
    if (id === 'model') return entry(id)?.run(from);
    if (id === 'search' && panel.hasAttribute('data-docked')) return Search.open();
    closePopovers();
    Sidebar.hide();
    if (panel.open) panel.close();
    entry(id)?.run();
  }
  function shortcut(id, style) {
    const item = entry(id);
    const node = button('', () => visit(id,node), style);
    node.setAttribute('aria-haspopup','dialog');
    if (pages.has(id)) node.setAttribute('aria-controls', panel.id);
    if (style === 'quick-link') node.setAttribute('aria-expanded','false');
    node.dataset.feature = id;
    node.style.setProperty('--tile',item.color);
    node.append(icon(item.icon), element('span','feature-label',item.title()));
    return node;
  }
  function readingLinks() {
    const row = element('div','shelf-links');
    for (const id of writing.filter(entry)) row.append(shortcut(id,'feature-link'));
    return row;
  }
  function mountShortcuts() {
    mounted = true;
    const other = settings.querySelector('.other-features');
    for (const [pane, ids] of Object.entries(sidebarTools)) {
      const row = settings.querySelector('[data-tools="' + pane + '"]');
      for (const id of ids.filter(entry)) row.append(shortcut(id, 'feature-link' + (id === 'controls' ? ' control-launch' : '')));
    }
    for (const id of direct.filter(entry)) quick.append(shortcut(id,'quick-link'));
    const credits = shortcut('credits', 'feature-link');
    credits.id = 'paneCredits';
    settings.querySelector('.bug-report').before(credits);
    for (const [group,ids] of otherGroups()) {
      const section = element('section','other-group');
      const heading = element('h3','feature-heading');
      heading.dataset.featureGroup = group;
      section.append(heading);
      for (const id of ids) section.append(shortcut(id,'feature-link'));
      other.append(section);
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
    quick.setAttribute('aria-label',t('side_quick'));
    const switches = settings.querySelector('.settings-switches');
    switches.replaceChildren();
    if (window.Library) switches.append(Library.rememberSwitch());
    if (releases.length) switches.append(reminder('settingsReminder'));
    for (const heading of document.querySelectorAll('[data-feature-group]')) {
      heading.textContent = say(heading.dataset.featureGroup);
    }
    for (const node of document.querySelectorAll('[data-feature]')) {
      const item = entry(node.dataset.feature);
      if (!item) { node.hidden = true; continue; }
      node.hidden = false;
      node.title = item.title();
      node.setAttribute('aria-label',node.title);
      node.querySelector('.feature-label').textContent = node.classList.contains('quick-link')
        ? t('short_' + node.dataset.feature) : node.title;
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
  // 原生页面、选项和开关从各自的真实入口取名。这里不复制表单或已选的值。
  function sections() {
    const features = ids => ids.filter(entry).map(id => ({id, label:entry(id).title(), feature:true}));
    const links = [...document.querySelectorAll('#siteNav a')].map(node => ({
      id:node.hash.slice(1), label:node.querySelector('span').textContent, node, page:true
    }));
    const choices = pane => [...settings.querySelectorAll('[data-pane="'+pane+'"] .settings-group:not([hidden])')]
      .map(node => ({id:node.dataset.group, label:node.querySelector('h3 span').textContent, node, pane}));
    const switches = [...settings.querySelectorAll('.settings-switches button')].map(node => ({
      id:node.id ? 'reminder' : 'remember', label:node.textContent, toggle:true
    }));
    const help = settings.querySelector('#paneHelp');
    return [
      ['sidebar',t('side_label'),[...links,...features(['search',...direct])]],
      ['settings',t('settings_label'),[...choices('settings'),...features(sidebarTools.settings),...switches]],
      ['appearance',t('settings_theme'),[...choices('appearance'),...features(sidebarTools.appearance)]],
      ['other',t('nav_other'),[
        ...features(otherGroups().flatMap(([,ids])=>ids)),
        ...(help ? [{id:'help',label:t(InputMode.touch?'touch_label':'shortcuts_label'),node:help}] : []),
        ...features(['credits']),
        {id:'bug',label:t('bug_report'),node:settings.querySelector('.bug-report')},
        {id:'share',label:t('share_page'),node:settings.querySelector('.page-copy')}
      ]]
    ];
  }
  function sectionText(area) {
    return sections().filter(([key])=>!area || key===area)
      .map(([,name,rows])=>name+' · '+rows.map(row=>row.label).join(' / ')).join('\n');
  }
  // 只回答菜单和位置问题。仅传递公开名称，不读取开关值、个人收藏或阅读记录。
  function sectionAnswer(text) {
    const q = text.normalize('NFKC').toLowerCase().replace(/[「」“”《》？?！!。]/gu,'').trim();
    if (/(?:全部|所有|完整|全站)(?:的)?(?:版块|板[块塊]|功能|入口|栏目|欄目)|(?:板块|版块|板塊|栏目)(?:清单|清單|列表|目录|怎么分)|站点地图|網站地圖|all (?:sections|features)|site ?map|全セクション|전체 메뉴|toutes les rubriques/u.test(q)) {
      return {area:'all',text:sectionText()};
    }
    const ask = /有哪些|有什么|有啥|有哪|有什麼|里面|裡面|列出|包含|有幾項|what.*(?:in|under)|一覧|목록|contient/u.test(q);
    const where = /在哪|哪里|哪裡|怎么找|怎麼找|如何找到|放在|在什么位置|在哪个菜单|怎么打开|where|どこ|어디|où/u.test(q);
    if (!ask && !where) return;
    const programs = sections();
    if (where) {
      const key = q.replace(/\s+/g,'');
      const aliases = {model:['模型管理','管理模型','本地ai','本機ai','localai'], favorites:['收藏夹','收藏夾'],
        notes:['文章目录','文章目錄'], library:['稍后读','稍後讀'], help:['快捷键','快捷鍵','玩法'],
        reminder:['回访提醒','回訪提醒'], remember:['阅读位置','閱讀位置'],share:['分享页面','分享頁面']};
      const matches = [];
      for (const [area,name,rows] of programs) for (const row of rows) {
        for (const label of [row.label,...(aliases[row.id]||[])]) {
          const term = label.toLowerCase().replace(/\s+/g,'');
          if (key.includes(term)) matches.push({area,name,row,size:term.length});
        }
      }
      const match = matches.sort((a,b)=>b.size-a.size)[0];
      if (match && !/哪篇|文章里|文章中|游戏直达|遊戲直達/u.test(q)) {
        return {area:match.area,text:match.name+' → '+match.row.label};
      }
    }
    if (ask) {
      const match = programs.find(([,name])=>q.includes(name.toLowerCase()));
      if (match) return {area:match[0],text:sectionText(match[0])};
    }
  }
  function mapButton(row) {
    const {id,node,pane,label} = row;
    if (row.feature) return id === 'releases' ? news() : tile(id);
    if (row.toggle) return id === 'reminder' ? reminder('cabinReminder') : Library.rememberSwitch();
    const control = id === 'bug' ? node.cloneNode(true) : button('', () => {
      panel.close();
      if (pane) openPane(pane,id);
      else if (row.page) node.click();
      else if (id === 'share') sharePage();
      else if (id === 'help') showShortcutHelp();
    },'map-link');
    control.className = 'map-link';
    const svg = node.querySelector(id === 'help' && InputMode.touch ? 'svg.for-touch' : 'svg');
    control.replaceChildren(svg.cloneNode(true),element('span','',label));
    if (row.page && node.hasAttribute('aria-current')) control.setAttribute('aria-current','page');
    if (pane || id === 'help') control.setAttribute('aria-haspopup','dialog');
    return control;
  }
  function home() {
    const groups = sections();
    const total = groups.reduce((sum,[,,rows])=>sum+rows.length,0);
    title.prepend(mini.cloneNode());
    title.append(element('span','map-total',String(total)));
    if (unread) {
      const hello = element('div','cabin-intro');
      hello.append(element('strong','',greeting()),element('p','',say('since').replace('{v}',previous)));
      body.append(hello);
    }
    jump.setAttribute('aria-label',t('side_quick'));
    for (const [key, name, rows] of groups) {
      const block = element('section','cabin-group');
      block.dataset.area = key;
      const grid = element('div','cabin-grid');
      const heading = element('h3','feature-heading',name);
      heading.tabIndex = -1;
      heading.id = 'area-' + key;
      heading.append(element('span','map-count',String(rows.length)));
      const skip = button(name, () => {
        heading.focus({preventScroll:true});
        heading.scrollIntoView({block:'start',behavior:'instant'});
        Motion.pop(heading.querySelector('.map-count'),4);
      }, 'map-skip');
      skip.setAttribute('aria-controls',heading.id);
      jump.append(skip);
      for (const row of rows) {
        const control = mapButton(row);
        control.dataset.entry = row.id;
        if (row.toggle) control.title = say('local');
        grid.append(control);
      }
      block.append(heading,grid);
      body.append(block);
    }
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
    jump.replaceChildren();
    panel.dataset.page = active;
    const page = pages.get(active);
    title.textContent = page ? page.title() : t('all_sections');
    back.hidden = !page;
    close.setAttribute('aria-label',t('modal_close'));
    back.setAttribute('aria-label',say('back'));
    if (page) cleanup = page.build(body);
    else home();
    body.scrollTop = 0;
  }
  let homeSource;
  function show(id = '', from) {
    dismiss();
    const last = panel.open ? active : '';
    if (!panel.open) {
      homeScroll = 0;
      homeSource = null;
    } else if (!last) {
      homeScroll = body.scrollTop;
      homeSource = document.activeElement?.closest('[data-entry]')?.dataset.entry;
    }
    closePopovers();
    active = pages.has(id) ? id : '';
    // 从侧栏清单或搜索结果进入另一项功能时，保留侧栏并同步高亮和返回焦点。
    if (!from && Sidebar.docked) {
      const group = Object.keys(sidebarTools).find(key => sidebarTools[key].includes(active)) || 'other';
      if (!active) from = document.getElementById('sideDirectory');
      else if (direct.includes(active)) from = quick.querySelector('[data-feature="'+active+'"]');
      else from = document.querySelector('[data-open-pane="'+group+'"]');
    }
    if (panel.open && from?.closest('#sidebar')) Sidebar.present(panel,from);
    if (panel.open && last !== active) {
      Motion.changePanel(panel.firstElementChild, body, render, active ? 1 : -1);
    } else {
      render();
      if (!panel.open) Sidebar.present(panel,from);
    }
    if (last && !active) {
      body.scrollTop = homeScroll;
      const source = body.querySelector('[data-entry="' + (homeSource || last) + '"]') || close;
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
    body.replaceChildren(); jump.replaceChildren(); active = '';
  });
  window.addEventListener('storage', e => {
    if (e.key === 'site_return_notice') setReminder(e.newValue !== 'off');
    else if (e.key === seenKey && e.newValue === version) { unread = 0; badge(); dismiss(); }
    else return;
    if (panel.open && !active) render();
  });
  function search(add) {
    add('cabin',t('all_sections'),[say('title'),t('side_label'),t('settings_label'),t('settings_theme'),t('nav_other')].join(' · '), '#allSections svg', () => show(),
      [say('island'),say('title'),'所有板块','全部板塊','所有功能','板块清单','站点地图','全部栏目','site map','sections','小 G','灵动岛','太空舱','dynamic island','通知','全部功能','all features']);
    for (const [id,page] of pages) {
      if (page.visible && !page.visible()) continue;
      add('cabin/'+id,page.title(),page.detail(),() => icon(page.icon),() => show(id),page.aliases || []);
    }
  }
  return { tr, button, toggle, icon, panel, show, notice, seen, start, refresh, search, placeDirectory, sectionText, sectionAnswer, readingLinks,
    titleOf(id) { return pages.get(id)?.title(); },
    detailOf(id) { return pages.get(id)?.detail(); },
    add(id,page) { pages.set(id,page); } };
})();

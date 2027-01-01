// 功能页、菜单入口、版本提醒和操作反馈。
window.Cabin = (() => {
  const langs = ['zh', 'zh-TW', 'en', 'ja', 'ko', 'fr'];
  const words = {
    find: ['搜文章、站点或拼音','搜尋文章、站點或拼音','Articles, sites or Pinyin','記事・サイト・ピンイン','글, 사이트, 병음 검색','Articles, sites ou pinyin'],
    reading: ['阅读与写作','閱讀與寫作','Read & write','読む・書く','읽기와 쓰기','Lire et écrire'],
    history: ['动态与成就','動態與成就','Updates & badges','お知らせとバッジ','소식과 배지','Actualités et badges'],
    other: ['其他功能','其他功能','More features','その他の機能','기타 기능','Autres fonctions'],
    inbox: ['看看大家写了什么','看看大家寫了什麼','From readers','みんなの投稿','독자들이 쓴 글','Articles des lecteurs'],
    drafts: ['新文章与草稿','新文章與草稿','New posts & drafts','新規作成と下書き','새 글과 초안','Articles et brouillons'],
    reminders: ['版本提醒','版本提醒','Version alerts','バージョン通知','버전 알림','Alertes de version'],
    local: ['只在这个浏览器里记住我的选择。','只在這個瀏覽器裡記住我的選擇。','Preferences stay in this browser.','設定はこのブラウザだけに保存します。','설정은 이 브라우저에만 저장돼요.','Ces réglages restent dans ce navigateur.'],
    back: ['返回','返回','Back','戻る','뒤로','Retour'],
    open: ['查看','查看','View','見る','보기','Voir'],
  };
  const tr = row => row[langs.indexOf(currentLang)] || row[0];
  const say = key => tr(words[key]);
  const panel = document.getElementById('cabin');
  const body = document.getElementById('cabinBody');
  const title = document.getElementById('cabinTitle');
  const back = document.getElementById('cabinBack');
  const close = document.getElementById('cabinClose');
  const alerts = document.querySelector('#settingsMenu .version-notice');
  const pages = new Map();
  const releases = SITE_DATA.releases || [];
  const version = SITE_DATA.version;
  const seenKey = 'site_seen_version';
  let previous = safeGet(seenKey);
  let unread = Math.max(0, releases.findIndex(row => row.version === previous));
  let remind = safeGet('site_return_notice') !== 'off';
  let active = '', started = false, cleanup;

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
    const log = document.querySelector('.other-features [data-feature="releases"]');
    if (!log) return;
    const count = log.querySelector('.version-count') || element('span','version-count');
    count.hidden = !remind || !unread;
    count.textContent = count.hidden ? '' : unread;
    if (!count.parentNode) log.append(count);
    const name = tx(SITE_DATA.releaseLabels);
    log.setAttribute('aria-label',count.hidden ? name : name + ' · ' + unread + ' · ' + version);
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
    onOpen = open;
    island.hidden = false;
    message.textContent = text;
    action.textContent = label || say('open');
    action.hidden = hide.hidden = !open;
    hide.setAttribute('aria-label', t('modal_close'));
    island.classList.toggle('can-open', !!open);
    island.classList.add('show');
    if (island.animate && !motionQuery.matches) {
      island.animate([{scale:'.74 .8',translate:'0 -8px',borderRadius:'44px'},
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

  // 主入口只分配一次。小 G 通过各分组查询真实入口。
  const settings = document.getElementById('settingsMenu');
  const quick = document.getElementById('sidebar');
  const direct = ['guide','favorites'];
  const sidebarTools = {settings:['space','model'], appearance:['sky','controls','motion','layout']};
  const writing = ['notes','letters','library','write'];
  const updates = ['badges','machine','roadmap','releases'];
  const otherGroups = () => {
    const assigned = new Set([...direct,...writing,...Object.values(sidebarTools).flat(),...updates,'credits']);
    const extra = [...pages.keys()].filter(id => !assigned.has(id));
    return [['history',updates],['other',extra]]
      .map(([name,ids])=>[name,ids.filter(entry)]).filter(([,ids])=>ids.length);
  };
  let mounted = false;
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
  pages.set('credits', {
    title: () => t('credits_label'), detail: () => 'saobby · GitHub · giscus', color: '#c94162',
    aliases: ['致谢','致謝','credits','thanks'],
    icon: 'M12 21C9 18 2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-7 10-10 13Z',
    build(box) {
      const marks = [
        'M5 18v-5m7 5V6m7 12V9M2 21h20',
        'M6 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 0v8m0 6a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm12-11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 0c0 6-10 0-12 5',
        'M9 19H8l-5 3 1-6a9 9 0 1 1 5 3ZM8 10h8m-8 4h4'
      ];
      const list = element('div','credit-list');
      for (const [i,line] of document.querySelectorAll('.credit-source .thanks').entries()) {
        const card = line.cloneNode(true);
        if (marks[i]) card.prepend(icon(marks[i]));
        list.append(card);
      }
      box.append(list);
    }
  });
  function visit(id, from) {
    if (panel.open && id === active && from?.matches('.quick-link[aria-expanded=true]')) return Sidebar.closePanel();
    if (pages.has(id)) return show(id,from);
    if (id === 'model') return entry(id)?.run(from);
    if (id === 'search' && panel.hasAttribute('data-docked')) return Search.open();
    Sidebar.hide();
    if (panel.open) panel.close();
    entry(id)?.run();
  }
  function shortcut(id, style) {
    const item = entry(id);
    const node = button('', () => visit(id,node), style);
    node.setAttribute('aria-haspopup','dialog');
    if (pages.has(id)) node.setAttribute('aria-controls', panel.id);
    node.dataset.feature = id;
    node.style.setProperty('--tile',item.color);
    node.append(icon(item.icon), element('span','feature-label',item.title()));
    return node;
  }
  function readingLinks() {
    const row = element('div','shelf-links');
    for (const id of writing.filter(id=>id!=='library' && entry(id))) row.append(shortcut(id,'feature-link'));
    return row;
  }
  function mountShortcuts() {
    mounted = true;
    const other = settings.querySelector('.other-features');
    for (const [pane, ids] of Object.entries(sidebarTools)) {
      const row = settings.querySelector('[data-tools="' + pane + '"]');
      for (const id of ids.filter(entry)) {
        const target = {sky:'wallpaper',controls:'glass'}[id];
        const group = target && settings.querySelector('[data-group="'+target+'"]:not([hidden])');
        const item = shortcut(id,'feature-link' + (id === 'controls' ? ' control-launch' : ''));
        if (group) {
          const heading=group.querySelector('h3');
          const bar=element('div','option-heading');
          heading.before(bar);
          bar.append(heading,item);
        } else row.append(item);
      }
    }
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
    const log = document.querySelector('.history-meta .show-releases');
    for (const id of ['machine','roadmap']) if (entry(id)) log.before(shortcut(id, 'open-' + id));
    if (entry('library')) {
      const link = shortcut('library','all-notes journal-library');
      link.id = 'homeLibrary';
      link.dataset.article = 'library';
      document.getElementById('homeWrite').before(link);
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
  }
  function labelShortcuts() {
    const switches = settings.querySelector('.settings-switches');
    switches.replaceChildren();
    if (window.Library) switches.append(Library.rememberSwitch());
    if (releases.length) {
      alerts.replaceChildren(reminder('settingsReminder'));
      alerts.hidden = false;
    }
    for (const heading of document.querySelectorAll('[data-feature-group]')) {
      heading.textContent = say(heading.dataset.featureGroup);
    }
    for (const node of document.querySelectorAll('[data-feature]:not(.quick-link)')) {
      const item = entry(node.dataset.feature);
      if (!item) { node.hidden = true; continue; }
      node.hidden = false;
      node.dataset.hint = item.title();
      node.setAttribute('aria-label',node.dataset.hint);
      node.querySelector('.feature-label').textContent = node.dataset.hint;
    }
    badge();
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
      id:'remember', label:node.textContent, toggle:true
    }));
    if(matchMedia('(min-width:961px) and (hover:hover) and (pointer:fine)').matches) {
      switches.push({id:'pinSidebar',label:t('sidebar_expand'),toggle:true});
    }
    const help = settings.querySelector('#paneHelp:not([hidden])');
    return [
      ['sidebar',t('side_label'),[...features(['search','guide']),...links.slice(0,4),...features(['favorites']),...links.slice(4)]],
      ['articles',t('nav_articles'),features(writing)],
      ['settings',t('settings_label'),[...choices('settings'),...switches,...features(sidebarTools.settings)]],
      ['appearance',t('settings_theme'),[...choices('appearance'),...features(sidebarTools.appearance)]],
      ['other',t('nav_other'),[
        ...features(otherGroups().flatMap(([,ids])=>ids)),
        ...(releases.length ? [{id:'reminder',label:say('reminders'),toggle:true}] : []),
        ...(help ? [{id:'help',label:t(InputMode.touch?'touch_label':'shortcuts_label'),node:help}] : []),
        ...features(['credits']),
        {id:'bug',label:t('bug_report'),node:settings.querySelector('.bug-report')}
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
        layout:['首页布局','首頁佈局'],controls:['控制中心','玻璃色调','模糊','折射'],motion:['视差','視差','动画','動畫','动效','動效'],space:['安装','安裝','离线','離線','install','offline'],
        notes:['文章目录','文章目錄'], library:['稍后读','稍後讀'], help:['快捷键','快捷鍵','玩法'],
        reminder:['版本提醒','更新提醒','回访提醒','回訪提醒','版本更新提醒','版本通知'], remember:['阅读位置','閱讀位置']};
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
  function reminder(id) {
    const control = toggle(say('reminders'), remind, value => {
      setReminder(value);
      safeSet('site_return_notice', value ? 'on':'off');
    });
    control.id = id;
    control.dataset.hint = say('local');
    return control;
  }
  function setReminder(value) {
    remind = value;
    document.getElementById('settingsReminder')?.setAttribute('aria-checked', String(value));
    badge();
  }
  function render() {
    cleanup?.();
    cleanup = null;
    body.replaceChildren();
    panel.dataset.page = active;
    const page = pages.get(active);
    title.textContent = page.title();
    back.hidden = !parentLink;
    close.setAttribute('aria-label',t('modal_close'));
    back.setAttribute('aria-label',say('back'));
    cleanup = page.build(body);
    body.scrollTop = 0;
  }
  // 只有从某一组里进入功能时才显示返回键，回到使用过的入口。
  let parentLink = null;
  function show(id, from) {
    if (!pages.has(id)) return;
    dismiss();
    const last = panel.open ? active : '';
    active = id;
    parentLink = from?.closest('[data-pane]') ? from : null;
    if (!from && Sidebar.docked) {
      const group = Object.keys(sidebarTools).find(key => sidebarTools[key].includes(active)) || 'other';
      if (active === 'library') from = document.getElementById('sideArticles');
      else if (direct.includes(active)) from = quick.querySelector('[data-feature="'+active+'"]');
      else from = document.querySelector('[data-open-pane="'+group+'"]');
    }
    panel.dataset.page = active;
    if (panel.open && from?.closest('#sidebar')) Sidebar.present(panel,from);
    if (panel.open && last !== active) {
      Motion.changePanel(panel.firstElementChild, body, render, 1);
    } else {
      render();
      if (!panel.open) Sidebar.present(panel,from);
    }
    (parentLink ? back : close).focus({preventScroll:true});
    window.checkGlass?.();
  }
  function refresh() {

    for (const page of pages.values()) page.refresh?.();
    if (!mounted) mountShortcuts();
    labelShortcuts();
    if (panel.open) render();
    if (onOpen) dismiss();
  }
  function start() {
    if (started) return;
    started = true;
    if (!previous && releases.length && releases[0].version === version) seen();
  }
  Motion.bindDialog(panel,close);
  back.addEventListener('click', () => {
    const source = parentLink;
    if (!source) return;
    openPane(source.closest('[data-pane]').dataset.pane);
    source.focus({preventScroll:true});
    source.scrollIntoView({block:'nearest'});
  });
  panel.addEventListener('close', () => {
    if (panel.open) return;
    cleanup?.(); cleanup = null;
    body.replaceChildren(); active = ''; parentLink = null;
  });
  window.addEventListener('storage', e => {
    if (e.key === 'site_return_notice') setReminder(e.newValue !== 'off');
    else if (e.key === seenKey && e.newValue === version) { unread = 0; badge(); dismiss(); }
  });
  function search(add) {
    if (releases.length) add('reminder',say('reminders'),t('nav_other')+' · '+tx(SITE_DATA.releaseLabels),
      '#featureMenu svg', () => {
        openPane('other');
        const control = document.getElementById('settingsReminder');
        control.focus({preventScroll:true});
        control.scrollIntoView({block:'nearest'});
      },['版本提醒','更新提醒','更新通知','回访提醒','version alerts','update reminders']);
    for (const [id,page] of pages) {
      if (page.visible && !page.visible()) continue;
      add('cabin/'+id,page.title(),page.detail(),() => icon(page.icon),() => show(id),page.aliases || []);
    }
  }
  return { tr, button, toggle, icon, panel, show, notice, seen, start, refresh, search, sections, sectionText, sectionAnswer, readingLinks,
    titleOf(id) { return pages.get(id)?.title(); },
    detailOf(id) { return pages.get(id)?.detail(); },
    add(id,page) { pages.set(id,page); } };
})();

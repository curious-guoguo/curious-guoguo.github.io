// 首页的时钟胶囊、顶部通知和小 G 的面板共用这一份状态。
window.Cabin = (() => {
  const langs = ['zh', 'zh-TW', 'en', 'ja', 'ko', 'fr'];
  const words = {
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
  let active = '', started = false, cleanup;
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
    onOpen = open;
    island.hidden = false;
    message.textContent = text;
    action.textContent = label || say('open');
    action.hidden = hide.hidden = !open;
    hide.setAttribute('aria-label', t('modal_close'));
    updateToastPosition();
    island.classList.toggle('can-open', !!open);
    island.classList.add('show');
    if (island.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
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

  function home() {
    const hello = element('div', 'cabin-intro');
    const image = mini.cloneNode();
    const line = element('div');
    line.append(element('strong','', greeting()),
      element('p','',unread ? say('since').replace('{v}',previous) : say('current')));
    hello.append(image, line);
    body.append(hello);
    if (pages.size) {
      const list = element('div','cabin-grid');
      for (const [id,page] of pages) {
        if (page.visible && !page.visible()) continue;
        const tile = button('', () => show(id), 'cabin-tile');
        tile.dataset.cabin = id;
        tile.style.setProperty('--tile',page.color);
        const art = element('span','cabin-graphic');
        art.append(icon(page.icon));
        tile.append(art,element('strong','',page.title()),element('small','',page.detail()));
        list.append(tile);
      }
      body.append(list);
    }
    if (!releases.length) return;
    const notes = button('', showChanges, 'cabin-news');
    const head = element('span','cabin-caption', say('latest') + ' · ' + version);
    head.append(icon('M9 5l7 7-7 7'));
    notes.append(head);
    for (const row of releases.slice(0, Math.max(1,Math.min(3,unread)))) {
      notes.append(element('strong','',tx(row.text).title));
    }
    notes.append(element('small','', tx(SITE_DATA.releaseLabels) + ' ↗'));
    body.append(notes);
    const control = toggle(say('reminders'), remind, value => {
      remind = value;
      safeSet('site_return_notice', value ? 'on':'off');
    });
    control.id = 'cabinReminder';
    body.append(control,element('p','cabin-hint',say('local')));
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
    closePopovers();
    closeMobileDrawer();
    const last = active;
    active = pages.has(id) ? id : '';
    render();
    if (!panel.open) panel.showModal();
    if (last && !active) body.querySelector('[data-cabin="' + last + '"]')?.focus();
    else (active ? back : close).focus({preventScroll:true});
    window.checkGlass?.();
  }
  function refresh() {
    badge();
    for (const page of pages.values()) page.refresh?.();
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
          document.querySelector('dialog[open],details[open],.mobile-bottom-nav.expanded')) return;
      if (safeGet('site_prompted_version') === version) return;
      safeSet('site_prompted_version', version);
      notice(greeting(), showChanges);
    }, 950);
  }
  key.addEventListener('click', () => show());
  close.addEventListener('click', () => panel.close());
  back.addEventListener('click', () => show());
  panel.addEventListener('click', e => { if (e.target === panel) panel.close(); });
  panel.addEventListener('close', () => {
    if (panel.open) return;
    cleanup?.(); cleanup = null;
    body.replaceChildren(); active = '';
  });
  window.addEventListener('storage', e => {
    if (e.key === 'site_return_notice') remind = e.newValue !== 'off';
    else if (e.key === seenKey && e.newValue === version) { unread = 0; badge(); dismiss(); }
    else return;
    if (panel.open && !active) render();
  });
  function search(add) {
    add('cabin',say('title'),say('island'), '.show-releases svg', () => show(),
      ['小 G','灵动岛','太空舱','dynamic island','通知']);
    for (const [id,page] of pages) {
      if (page.visible && !page.visible()) continue;
      add('cabin/'+id,page.title(),page.detail(),'#settingsMenu summary svg',() => show(id),page.aliases || []);
    }
  }
  return { tr, button, toggle, icon, panel, show, notice, seen, start, refresh, search,
    titleOf(id) { return pages.get(id)?.title(); },
    detailOf(id) { return pages.get(id)?.detail(); },
    add(id,page) { pages.set(id,page); } };
})();

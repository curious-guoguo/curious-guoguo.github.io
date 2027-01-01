// 首页、目录和翻篇共用同一份文章数据。互动示例复用卡片、时钟和主题设置。
const Journal = (() => {
  const notes = SITE_DATA.notes;
  const reader = document.querySelector('.reader');
  const body = reader.querySelector('.reader-body');
  const close = reader.querySelector('.reader-close');
  const list = document.getElementById('noteList');
  const allNotes = document.getElementById('allNotes');
  const homeWrite = document.getElementById('homeWrite');
  const sections = document.getElementById('readerSections');
  const directory = document.getElementById('noteDirectory');
  const indexButton = document.getElementById('readerIndex');
  const footer = reader.querySelector('footer');
  const angle = document.getElementById('orbitAngle');
  const flight = SITE_ENTRIES.find(item => item.card.url?.endsWith('/flightsim2/'));
  const flightButton = reader.querySelector('button[data-note="flight"]');
  const scope = document.getElementById('pickScope');
  const time = document.getElementById('guideTime');
  const sky = reader.querySelector('.greeting-scene');
  const themes = document.getElementById('noteThemes');
  let current = 0;
  let picked;

  // 同一次阅读共用一条浏览记录。直接打开的链接没有站内来源，关闭时回到首页。
  const copy = document.getElementById('readerCopy');
  const status = document.getElementById('readerStatus');
  const url = document.getElementById('readerUrl');
  const base = document.querySelector('link[rel="canonical"]').href;
  let copyRevision = 0, statusTimer;

  function route() {
    const path = location.hash.replace(/^#\/?/, '').toLowerCase();
    const index = notes.findIndex(note => path === 'note/' + note.id);
    const mail = ReaderMail.matches(path);
    if (index < 0 && path !== 'notes' && !mail) return null;
    const from = SLIDE_KEYS.indexOf(history.state?.readerFrom);
    return { slide: Math.max(0, from), open: () => {
      if (mail) openMail(path);
      else if (index < 0) openDirectory();
      else show(index);
    } };
  }

  function address(hash, title) {
    document.title = title + ' | curious-guoguo';
    if (location.hash === hash) return;
    try {
      if (route()) history.replaceState(history.state, '', hash);
      else history.pushState({ readerFrom: SLIDE_KEYS[idx] }, '', hash);
    } catch { /* 本地预览禁用历史记录时，仍能阅读、复制文章。 */ }
  }

  function exit(closeNow = false) {
    if (route() && history.state?.readerFrom === SLIDE_KEYS[idx]) {
      // 手动关闭时先退出顶层。等到 hashchange 才关会在淡出后闪回一帧。
      if (closeNow) reader.close();
      history.back();
      return;
    }
    reader.close();
    syncHash(false);
    updateDocumentTitle();
  }

  function clearStatus() {
    ++copyRevision;
    clearTimeout(statusTimer);
    status.textContent = '';
    url.hidden = true;
  }

  copy.addEventListener('click', async () => {
    clearStatus();
    const request = copyRevision;
    const link = new URL('#' + (ReaderMail.active || 'note/' + notes[current].id), base).href;
    const copied = await copyText(link, reader);
    if (request !== copyRevision || !reader.open) return;
    status.textContent = t(copied ? 'journal_copied' : 'journal_manual');
    if (copied) statusTimer = setTimeout(clearStatus, 2200);
    else {
      url.value = link;
      url.hidden = false;
      url.focus({ preventScroll: true });
      url.select();
    }
  });
  url.addEventListener('blur', clearStatus);
  url.addEventListener('click', () => url.select());
  reader.addEventListener('close', () => { if (!reader.open) clearStatus(); });

  // 先在文章里看卡片内容，只有明确选择定位时才离开阅读器。
  function updatePick() {
    const { section, card } = picked;
    const tag = card.category ? ' · ' + t('category')[card.category] : '';
    document.getElementById('pickSection').textContent = t('nav_' + section) + tag;
    document.getElementById('pickTitle').textContent = tx(card.title);
    document.getElementById('pickDescription').textContent = tx(card.desc);
  }

  function drawCard() {
    picked = Cards.pick(scope.value, picked);
    updatePick();
    Motion.reveal(reader.querySelector('.draw-card'), 1);
  }

  function refreshScope() {
    const saved = scope.value;
    scope.setAttribute('aria-label', t('journal_scope'));
    scope.replaceChildren(...['', ...SITE_SECTIONS].map(section => {
      const label = section ? t('nav_' + section) : t('category').all;
      const count = section ? SITES[section].length : SITE_ENTRIES.length;
      return new Option(label + ' · ' + count, section, false, section === saved);
    }));
  }

  function previewTime() {
    if (!time.value || !time.validity.valid) return;
    const minutes = time.valueAsNumber;
    const hour = Math.floor(minutes / 60);
    const period = Home.periodAt(hour);
    const greeting = t('home')[period];
    const clock = Home.formatTime(hour, minutes % 60);
    sky.dataset.period = period;
    sky.style.setProperty('--travel', (minutes / 1439 * 100) + '%');
    document.getElementById('demoGreeting').textContent = greeting;
    document.getElementById('demoTime').textContent = clock;
    time.setAttribute('aria-valuetext', clock + ' · ' + greeting);
  }

  function previewNow() {
    const now = new Date();
    time.value = now.getHours() * 60 + now.getMinutes();
    previewTime();
  }

  // 文章目录和首页共用四个入口的文案、图标和顺序。
  function labelSections() {
    const compose = document.getElementById('writeLetter');
    const actions = [];
    for (const source of document.querySelectorAll('.journal [data-article]')) {
      const id = source.dataset.article;
      if (id === 'write') { actions.push(compose); continue; }
      const button = source.cloneNode(true);
      button.removeAttribute('id');
      button.removeAttribute('data-feature');
      button.removeAttribute('aria-haspopup');
      button.removeAttribute('aria-controls');
      button.className = '';
      if (id === 'notes') button.setAttribute('aria-current','page');
      button.addEventListener('click', () => {
        if (id === 'library') window.Cabin?.show('library');
        else if (id === 'letters') openMail('letters');
        else openDirectory();
      });
      actions.push(button);
    }
    sections.replaceChildren(...actions);
  }
  function openMail(path='letters', options) {
    window.Library?.end();
    if (!ReaderMail.matches(path)) return;
    clearStatus();
    directory.hidden = body.hidden = footer.hidden = indexButton.hidden = copy.hidden = sections.hidden = true;
    reader.setAttribute('aria-labelledby','readerHeading');
    address('#'+path,t('letters')[path==='write'?'write':'title']);
    const inReader = reader.open;
    if (!inReader || document.getElementById('navDrawer').open) Sidebar.present(reader);
    ReaderMail.show(path,options);
    if (inReader) Motion.reveal(document.getElementById('mailDesk'),path === 'letters' ? -1 : 1);
  }

  function setDirectory(open) {
    ReaderMail.hide();
    document.getElementById('readerHeading').textContent = t(open ? 'nav_articles' : 'journal_title');
    sections.hidden = !open;
    clearStatus();
    directory.hidden = !open;
    body.hidden = footer.hidden = indexButton.hidden = copy.hidden = open;
    reader.setAttribute('aria-labelledby', open ? 'readerHeading' : 'noteTitle');
  }

  function openDirectory() {
    window.Library?.end();
    const inReader = reader.open;
    setDirectory(true);
    address('#notes', t('journal_title'));
    if (!inReader || document.getElementById('navDrawer').open) Sidebar.present(reader);
    directory.scrollTop = 0;
    directory.querySelectorAll('button')[inReader ? current : 0]?.focus();
    if (inReader) Motion.reveal(directory,-1);
  }

  function updateAngle() {
    if (!angle.value || !angle.validity.valid) return;
    reader.querySelector('.orbit').style.transform = 'rotate(' + angle.value + 'deg)';
    const tilt = Number(angle.value);
    reader.querySelector('.orbit-scene .probe').dataset.face =
      tilt < -32 ? 'dizzy' : tilt > 32 ? 'surprise' : Math.abs(tilt) <= 5 ? 'wink' : 'smile';
    angle.nextElementSibling.value = angle.value + '°';
    angle.setAttribute('aria-valuetext', angle.value + '°');
  }

  function show(index, from) {
    window.Library?.end();
    const turn = reader.open && (!directory.hidden || index !== current);
    const side = !directory.hidden || index > current ? 1 : -1;
    current = (index + notes.length) % notes.length;
    const note = notes[current];
    const { title, paragraphs } = tx(note.text);
    setDirectory(false);
    address('#note/' + note.id, title);
    if (note.id === 'draw') {
      if (!picked) drawCard();
      else updatePick();
    }
    if (note.id === 'greeting') previewNow();
    if (note.id === 'orbit') updateAngle();
    for (const part of reader.querySelectorAll('[data-note]')) {
      part.toggleAttribute('hidden', part.dataset.note !== note.id || (part === flightButton && !flight));
    }
    document.getElementById('noteTitle').textContent = title;
    document.getElementById('noteParagraphs').replaceChildren(...paragraphs.map(p => element('p', '', p)));
    document.getElementById('noteIndex').textContent = (current + 1) + ' / ' + notes.length;
    if (!reader.open) Sidebar.present(reader, from);
    else if (!reader.contains(document.activeElement) || document.activeElement.closest('[hidden]')) {
      close.focus({ preventScroll: true });
    }
    body.scrollTop = 0;
    window.Library?.start(note.id);
    if (turn) Motion.reveal(body,side);
  }

  const shuffleNotes = document.getElementById('shuffleNotes');
  let featured = [];
  let resume = -1;

  // 只打乱索引。目录、翻页、搜索和直达链接始终沿用原始顺序。
  function pickArticles() {
    const count = Math.min(3, notes.length);
    // 续读文章固定在首位。洗牌只改变推荐顺序，后面的文章仍在同一张表里。
    if (!featured.length) resume = notes.findIndex(n => n.id === window.Library?.recent());
    const candidates = notes.map((_,i) => i).filter(i => i !== resume);
    const pool = candidates.filter(i => !featured.includes(i));
    function draw(options, n) {
      const picked = [];
      while (picked.length < n && options.length) {
        const i = Math.floor(Math.random() * options.length);
        picked.push(options.splice(i, 1)[0]);
      }
      return picked;
    }
    const next = resume < 0 ? [] : [resume];
    function fill(options) {
      const unread = options.filter(i => !window.Library?.started(notes[i].id));
      next.push(...draw(unread, count - next.length));
      next.push(...draw(options.filter(i => !next.includes(i)), count - next.length));
    }
    fill(pool);
    fill(featured.filter(i => i !== resume));
    // 刷新时尽量避免重复，但不替换续读位，也不用已读挤掉未读。
    try {
      const before = JSON.parse(sessionStorage.getItem('site_note_picks') || '[]');
      if (!featured.length && pool.length && Array.isArray(before) &&
          before.length === count && next.every(i => before.includes(notes[i].id))) {
        const slot = next.length - 1;
        const other = pool.find(i => !next.includes(i) && (!window.Library?.started(notes[i].id) || window.Library?.started(notes[next[slot]]?.id)));
        if (next[slot] !== resume && other != null) next[slot] = other;
      }
      sessionStorage.setItem('site_note_picks', JSON.stringify(next.map(i => notes[i].id)));
    } catch { /* 禁用存储时仍可换一组 */ }
    featured = next;
  }

  function renderPicks(animate = false) {
    if (!featured.length) pickArticles();
    shuffleNotes.hidden = notes.length <= 3;
    shuffleNotes.dataset.hint = t('journal_more');
    shuffleNotes.setAttribute('aria-label', shuffleNotes.dataset.hint);
    const order = [...featured, ...notes.map((_, i) => i).filter(i => !featured.includes(i))];
    list.replaceChildren(...order.map(index => {
      const note = notes[index];
      const button = element('button', 'note-link');
      button.type = 'button';
      button.dataset.id = note.id;
      if (featured.includes(index)) button.dataset.recommended = '';
      button.setAttribute('aria-haspopup', 'dialog');
      const art = element('span', 'thumb thumb-' + note.id);
      const arrow = element('span', 'note-chevron', '›');
      arrow.setAttribute('aria-hidden', 'true');
      const { title } = tx(note.text);
      button.setAttribute('aria-label', title);
      const label = element('span', 'note-label');
      label.append(element('span', 'note-group', t(note.group || 'journal_notes')), element('span', 'note-long', title));
      button.append(art, label, arrow);
      button.addEventListener('click', () => show(index, button));
      return button;
    }));
    window.Library?.decorate();
    // 只更新字和插图，不移动按钮和玻璃采样层。
    if (animate && !motionQuery.matches && list.animate) {
      list.querySelectorAll('.note-link').forEach((button, i) => {
        for (const el of button.querySelectorAll('.thumb, .note-label')) {
          if (button.dataset.id !== notes[resume]?.id) Motion.reveal(el,0,i*36);
        }
      });
    }
  }
  shuffleNotes.addEventListener('click', () => {
    Motion.pop(shuffleNotes.querySelector('svg'), 18);
    pickArticles();
    renderPicks(true);
  });

  function refresh() {
    homeWrite.querySelector('span').textContent = homeWrite.dataset.hint = t('letters').write;
    homeWrite.setAttribute('aria-label', homeWrite.dataset.hint);
    close.setAttribute('aria-label', t('modal_close'));
    indexButton.dataset.hint = t('journal_index');
    indexButton.setAttribute('aria-label', indexButton.dataset.hint);
    copy.dataset.hint = t('journal_copy');
    copy.setAttribute('aria-label', copy.dataset.hint);
    url.setAttribute('aria-label', t('journal_manual'));
    allNotes.dataset.hint = t('journal_all').replace('{n}', notes.length);
    refreshScope();
    renderPicks();
    const entries = [];
    notes.forEach((note, index) => {
      if (index === 0 || note.group !== notes[index - 1].group) {
        entries.push(element('h3', '', t(note.group || 'journal_notes')));
      }
      const button = element('button', 'directory-entry');
      button.type = 'button';
      button.dataset.id = note.id;
      const arrow = element('span', 'directory-arrow', '›');
      arrow.setAttribute('aria-hidden', 'true');
      button.append(element('span', 'thumb thumb-' + note.id), element('span', '', tx(note.text).title), arrow);
      button.addEventListener('click', () => show(index));
      entries.push(button);
    });
    directory.replaceChildren(...entries);
    window.Library?.decorate();
    document.querySelector('.project').hidden = !flight;
    if (flight) {
      document.getElementById('projectName').textContent = tx(flight.card.title);
      document.getElementById('projectSummary').textContent = tx(flight.card.desc);
    }
    ReaderMail.refresh();
    labelSections();
    if (reader.open && directory.hidden && !ReaderMail.active) show(current);
  }

  function locateFlight() {
    if (reader.open) reader.close();
    if (flight) Cards.reveal(flight);
  }

  angle.addEventListener('input', updateAngle);
  scope.addEventListener('change', drawCard);
  document.getElementById('drawAgain').addEventListener('click', drawCard);
  document.getElementById('findPick').addEventListener('click', () => {
    reader.close();
    Cards.reveal(picked);
  });
  time.addEventListener('input', previewTime);
  document.getElementById('timeNow').addEventListener('click', previewNow);
  themes.innerHTML = buildThemeButtonsHTML();
  themes.addEventListener('click', event => {
    const button = event.target.closest('button[data-theme]');
    if (button) applyTheme(button.dataset.theme);
  });
  allNotes.addEventListener('click', openDirectory);
  homeWrite.addEventListener('click', () => openMail('write'));
  indexButton.addEventListener('click', openDirectory);
  updateAngle();
  Motion.bindDialog(reader,close,() => exit(true));
  reader.addEventListener('keydown', event => {
    if (ReaderMail.active || !directory.hidden || event.target.matches('input, textarea, select') || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    if (!event.repeat) show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  // 只响应正文和插画上的单指横划。选字、选择器和滑块使用原生手势。
  let swipe = null;
  body.addEventListener('pointerdown', event => {
    swipe = null;
    if (!event.isPrimary || event.pointerType !== 'touch' || event.target.closest('button, label, input, select')) return;
    if (!window.getSelection()?.isCollapsed) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
  });
  body.addEventListener('pointercancel', () => { swipe = null; });
  body.addEventListener('pointerup', event => {
    const start = swipe;
    swipe = null;
    if (!start || event.pointerId !== start.id || event.timeStamp - start.time > 650) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < Math.max(50, 1.8 * Math.abs(dy)) || !window.getSelection()?.isCollapsed) return;
    show(current + (dx < 0 ? 1 : -1));
  });
  document.getElementById('previousNote').addEventListener('click', () => show(current - 1));
  document.getElementById('nextNote').addEventListener('click', () => show(current + 1));
  document.getElementById('readFlight').addEventListener('click', () => show(notes.findIndex(n => n.id === 'flight')));
  document.getElementById('openFlight').addEventListener('click', locateFlight);
  flightButton.addEventListener('click', locateFlight);
  reader.querySelector('button[data-note="search"]').addEventListener('click', () => {
    reader.addEventListener('close', () => {
      if (!reader.open) Search.open('PSD');
    }, { once: true });
    exit();
  });

  return { refresh, route, openDirectory, openMail, openNote: show, resetPicks() { featured = []; renderPicks(); } };
})();

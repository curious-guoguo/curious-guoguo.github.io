const Home = (() => {
  const dice = document.querySelector('.random-button');
  const visit = document.querySelector('.visit');
  const clock = document.querySelector('.pc-time');

  const probe = document.getElementById('littleG');
  const faces = ['surprise', 'dizzy', 'wink', 'smile'];
  let step = 0;
  let taps = 0;
  let resetTimer;
  function resetTaps() {
    clearTimeout(resetTimer);
    taps = 0;
    probe.style.removeProperty('--charge');
    probe.removeAttribute('data-charging');
  }
  // 用原生 click 计数。手指滑动、取消触摸不会计数，也不用补发鼠标事件。
  probe.addEventListener('click', () => {
    Motion.play(probe, [
      { scale:'1.04 .87', rotate:'-4deg', easing:'cubic-bezier(.18,.72,.3,1)' },
      { scale:'.96 1.12', rotate:'5deg', offset:.36, easing:'ease-in-out' },
      { scale:'1.035 .95', rotate:'-2deg', offset:.62, easing:'ease-in-out' },
      { scale:'.99 1.02', rotate:'1deg', offset:.83, easing:'ease-out' },
      { scale:'1', rotate:'0deg' }
    ], 550);
    probe.dataset.face = faces[step];
    step = (step + 1) % faces.length;
    clearTimeout(resetTimer);
    taps++;
    probe.setAttribute('data-charging', '');
    probe.style.setProperty('--charge', taps * 20 + '%');
    if (taps === 5) {
      taps = 0;
      resetTimer = setTimeout(resetTaps, 750);
      Festivals.celebrate(t('probe_reward'));
      document.dispatchEvent(new Event('probecelebration'));
    } else {
      resetTimer = setTimeout(resetTaps, 2000);
    }
  });
  probe.addEventListener('keydown', event => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  });
  document.addEventListener('click', event => {
    if (!probe.contains(event.target)) resetTaps();
  }, true);
  document.addEventListener('visibilitychange', resetTaps);
  window.addEventListener('popstate', resetTaps);
  window.addEventListener('hashchange', resetTaps);

  // 统计服务不可用时省略整句，避免破损图标和误导性的零值。
  for (const image of visit.querySelectorAll('img')) {
    const unavailable = () => { visit.hidden = true; };
    if (image.complete && !image.naturalWidth) unavailable();
    else image.addEventListener('error', unavailable, { once: true });
  }

  // 首页和文章里的时间预览共用这四个时段与 24 小时制。
  function periodAt(hour) {
    return hour < 5 ? 'n' : hour < 11 ? 'm' : hour < 18 ? 'a' : 'e';
  }

  function formatTime(hour, minute) {
    return [hour, minute].map(n => String(n).padStart(2, '0')).join(':');
  }

  function tick() {
    const now = new Date();
    const hour = now.getHours();
    const words = t('home');
    clock.textContent = formatTime(hour, now.getMinutes());
    clock.setAttribute('aria-label', words.now + ' ' + clock.textContent);
    document.querySelector('.pc-greet').textContent = words[periodAt(hour)];
  }

  function refresh() {
    const words = t('home');
    ReleaseNotes.refresh();
    document.querySelector('[data-collection-label]').textContent = words.label;
    for (const link of document.querySelectorAll('.destination[data-count]')) {
      const number = SITES[link.dataset.count].length;
      link.querySelector('.quantity').textContent = number + ' ' + words.all;
    }
    document.querySelector('.collection-total').textContent = [words.sum, SITE_ENTRIES.length, words.all].join(' ');
    dice.querySelector('span').textContent = words.rnd;
    dice.dataset.hint = words.hint;
    probe.setAttribute('aria-label', t('probe_label'));
    probe.dataset.hint = t('probe_label');
    tick();
  }

  dice.addEventListener('click', () => Cards.random());
  setInterval(tick, 30000);
  document.querySelector('.version-stamp').textContent = SITE_DATA.version + ' · ' + SITE_DATA.updated;

  return { refresh, periodAt, formatTime };
})();

// 首页与关于页共用一份日志，按当前语言显示最近几次更新。
const ReleaseNotes = (() => {
  const panel = document.getElementById('releaseDialog');
  const triggers = document.querySelectorAll('.show-releases');
  const close = panel.querySelector('.release-close');
  const list = document.getElementById('releaseList');
  const heading = document.getElementById('releaseHeading');

  function render() {
    const dateFormat = new Intl.DateTimeFormat(document.documentElement.lang, {
      year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC'
    });
    list.replaceChildren(...SITE_DATA.releases.map(entry => {
      const release = element('li', 'release');
      const { title, items } = tx(entry.text);
      const meta = element('div', 'release-meta');
      const time = element('time', '', dateFormat.format(new Date(entry.date)));
      time.dateTime = entry.date;
      meta.append(element('strong', '', entry.version), time);
      const changes = element('ul');
      changes.append(...items.map(item => element('li', '', item)));
      release.append(meta, element('h3', '', title), changes);
      return release;
    }));
  }

  function refresh() {
    if (!SITE_DATA.releases?.length) return;
    heading.textContent = tx(SITE_DATA.releaseLabels);
    close.setAttribute('aria-label', t('modal_close'));
    for (const button of triggers) {
      button.querySelector('span').textContent = button.classList.contains('footer-version') ? 'v'+SITE_DATA.version : heading.textContent;
      if (button.classList.contains('footer-version')) button.setAttribute('aria-label',heading.textContent+' · '+SITE_DATA.version);
      button.hidden = false;
    }
    if (panel.open) render();
  }
  function open() {
    render();
    Sidebar.present(panel);
    window.Cabin?.seen();
    list.scrollTop = 0;
  }
  for (const button of triggers) button.addEventListener('click', open);
  Motion.bindDialog(panel,close);
  return { refresh, open };
})();

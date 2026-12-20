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
    document.querySelector('[data-collection-label]').textContent = words.label;
    for (const link of document.querySelectorAll('.destination[data-count]')) {
      const number = SITES[link.dataset.count].length;
      link.querySelector('.quantity').textContent = number + ' ' + words.all;
    }
    document.querySelector('.collection-total').textContent = [words.sum, SITE_ENTRIES.length, words.all].join(' ');
    dice.querySelector('span').textContent = words.rnd;
    dice.title = words.hint;
    probe.setAttribute('aria-label', t('probe_label'));
    probe.title = t('probe_label');
    tick();
  }

  dice.addEventListener('click', () => Cards.random());
  setInterval(tick, 30000);
  document.querySelector('.version-stamp').textContent = SITE_DATA.version + ' · ' + SITE_DATA.updated;

  return { refresh, periodAt, formatTime };
})();

const Home = (() => {
  const dice = document.querySelector('.random-button');
  const visit = document.querySelector('.visit');
  const clock = document.querySelector('.pc-time');

  // 统计服务不可用时省略整句，避免破损图标和误导性的零值。
  for (const image of visit.querySelectorAll('img')) {
    const unavailable = () => { visit.hidden = true; };
    if (image.complete && !image.naturalWidth) unavailable();
    else image.addEventListener('error', unavailable, { once: true });
  }

  function tick() {
    const now = new Date();
    const hour = now.getHours();
    const words = t('home');
    const greeting = hour < 5 ? words.n : hour < 11 ? words.m : hour < 18 ? words.a : words.e;
    clock.textContent = [hour, now.getMinutes()].map(n => String(n).padStart(2, '0')).join(':');
    clock.setAttribute('aria-label', words.now + ' ' + clock.textContent);
    document.querySelector('.pc-greet').textContent = greeting;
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
    tick();
  }

  dice.addEventListener('click', () => Cards.random());
  setInterval(tick, 30000);
  document.querySelector('.version-stamp').textContent = SITE_DATA.version + ' · ' + SITE_DATA.updated;

  return { refresh };
})();

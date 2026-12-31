// 在本地模拟网络中断。所有网页、脚本和留言板响应均由测试提供。
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

const origin = 'https://homepage.test';
const root = path.resolve(__dirname, '..');
const frame = 'iframe.giscus-frame';
const active = '#siteNav [aria-current=page]';

async function fixture(browser, intercept, narrow = false) {
  const page = await browser.newPage({
    viewport: narrow ? { width: 390, height: 844 } : { width: 1920, height: 945 },
    reducedMotion: 'reduce', colorScheme: 'light', serviceWorkers: 'block'
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  const requests = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { localStorage.setItem('site_theme', 'light'); });
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    const source = url.origin === origin ? url.pathname.slice(1) || 'index.html' : url.href;
    requests.push(url);
    if (await intercept(source, route, url)) return;
    if (source === 'https://giscus.app/client.js') {
      return route.fulfill({
        contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' },
        body: 'const frame = document.createElement("iframe"); frame.className = "giscus-frame"; document.currentScript.replaceWith(frame);'
      });
    }
    if (url.origin !== origin) return route.abort();
    const file = path.resolve(root, source);
    assert.ok(file.startsWith(root + path.sep));
    return route.fulfill({ path: file });
  });
  const ready = async () => {
    await page.waitForSelector('html:not(.starting)');
    assert.equal(await page.locator('#noteList button').count(), 6);
    assert.ok(await page.locator('#startupStatus').isHidden());
    assert.deepEqual(errors, []);
  };
  return { page, requests, ready };
}

async function delayedData(browser) {
  let release;
  const waiting = new Promise(resolve => { release = resolve; });
  const { page, requests, ready } = await fixture(browser, async source => {
    if (source === 'data/sites.js') await waiting;
  });
  await page.goto(origin + '/#guestbook', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.active ' + frame);
  assert.equal(await page.title(), 'curious-guoguo | 留言板');
  assert.equal(await page.getAttribute(active, 'href'), '#guestbook');
  assert.equal(await page.locator('.home.active').count(), 0);
  await page.click('#siteLogo');
  await page.waitForSelector('.home.active');
  assert.deepEqual(await page.locator('.destination strong').allTextContents(), ['游乐场', '百宝箱', '友情链接']);
  await page.goBack({ waitUntil: 'commit' });
  await page.waitForSelector('.active ' + frame);
  release();
  await ready();
  assert.equal(await page.getAttribute(active, 'href'), '#guestbook');
  assert.equal(requests.filter(u => u.hostname === 'giscus.app').length, 1);
  await page.close();
}

async function withoutJavaScript(browser) {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = path.resolve(root, url.pathname.slice(1) || 'index.html');
    assert.ok(file.startsWith(root + path.sep));
    return route.fulfill({ path: file });
  });
  await page.goto(origin + '/');
  const link = page.locator('noscript .bug-report');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 680 });
    assert.ok(await link.evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.left >= 0 && r.right <= innerWidth &&
        el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    }), '禁用脚本时也能点击反馈入口 ' + width);
  }
  await page.close();
}

async function delayedTranslation(browser) {
  let unblock;
  const hold = new Promise(resolve => { unblock = resolve; });
  const { page, ready } = await fixture(browser, async source => {
    if (source === 'data/content.js') await hold;
  }, true);
  await page.addInitScript(() => { localStorage.site_lang = 'en'; });
  try {
    await page.goto(origin + '/#home', { waitUntil: 'domcontentloaded' });
    assert.ok(await page.locator('.footer-links .bug-report span').isVisible());
    await page.waitForSelector('html.starting .hero-sub', { state: 'visible', timeout: 3000 });
    assert.ok(await page.locator('.footer-links .bug-report span').isVisible());
    await page.click('#sidebarOpen');
    await page.click('#siteNav [href="#guestbook"]');
    await page.waitForSelector('.slide.active:not(.home)');
    await page.click('#sidebarOpen');
    await page.click('#siteNav [href="#home"]');
    await page.waitForSelector('.home.active .hero-title');
    assert.equal(await page.locator('.home.active').evaluate(el => getComputedStyle(el).opacity), '1');
  } finally { unblock(); }
  await ready();
  assert.equal(await page.textContent('.footer-links .bug-report span'), 'Report a bug');
  assert.ok(await page.locator('.home.active').isVisible());
  await page.close();
}

async function interrupted(browser) {
  const { page, requests, ready } = await fixture(browser, (source, route, url) => {
    if (['data/content.js', 'js/app.js'].includes(source) && !url.searchParams.has('retry')) {
      return route.abort().then(() => true);
    }
  });
  await page.goto(origin + '/#guestbook');
  await ready();
  assert.equal(await page.getAttribute(active, 'href'), '#guestbook');
  assert.equal(requests.filter(u => u.searchParams.has('retry')).length, 2);
  await page.click('#siteLogo');
  assert.match(await page.innerText('.pc-time'), /^\d\d:\d\d$/);
  assert.match(await page.innerText('.collection-total'), /164/);
  await page.close();
}

async function offlineThenRetry(browser) {
  let offline = true;
  const { page, ready } = await fixture(browser, (source, route) => {
    if (offline && source === 'js/app.js') return route.abort().then(() => true);
  }, true);
  await page.goto(origin + '/#home');
  await page.waitForSelector('#startupStatus button');
  const report = page.locator('#startupStatus .bug-report');
  assert.ok(await report.isVisible());
  assert.equal(new URL(await report.getAttribute('href')).searchParams.get('template'), 'bug_report.yml');
  await page.click('#sidebarOpen');
  await page.click('#siteNav [href="#guestbook"]');
  await page.waitForSelector('.active ' + frame);
  offline = false;
  await page.click('#startupStatus button');
  await ready();
  assert.equal(await page.getAttribute(active, 'href'), '#guestbook');
  assert.equal(await page.locator(frame).count(), 1);
  await page.close();
}

async function guestbookRetry(browser) {
  let blocked = true;
  const { page, ready } = await fixture(browser, (source, route) => {
    if (blocked && source === 'https://giscus.app/client.js') return route.abort().then(() => true);
  });
  await page.goto(origin + '/#guestbook');
  await ready();
  await page.waitForSelector('#guestbookStatus button');
  blocked = false;
  await page.click('#guestbookStatus button');
  await page.waitForSelector('.active ' + frame);
  await page.waitForSelector('#guestbookStatus', { state: 'hidden' });
  await page.close();
}

// 模拟留言板异步增高、回复展开和窄屏切换。测试不读取真实留言。
async function guestbookReading(browser) {
  const { page, ready } = await fixture(browser, () => false);
  await page.goto(origin + '/#guestbook');
  await ready();
  await page.waitForSelector(frame);
  const height = async h => {
    await page.locator(frame).evaluate((el, px) => { el.style.height = px + 'px'; }, h);
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  };
  const scroll = async () => page.locator('#guestScroll').evaluate(el => el.scrollTop);
  const end = () => page.waitForFunction(() => {
    const el = document.getElementById('guestScroll');
    const formEnd = el.scrollHeight - el.clientHeight - el.querySelector('.section-directory').offsetHeight;
    return Math.abs(formEnd - el.scrollTop) <= 2;
  });
  await height(3900);
  await end();
  assert.equal(await page.locator('#guestWrite').getAttribute('aria-disabled'), 'true');
  await page.click('#guestRead');
  assert.equal(await scroll(), 0);
  await height(4200);
  assert.equal(await scroll(), 0);
  await page.locator('#guestScroll').evaluate(el => { el.scrollTop = 886; });
  await page.waitForFunction(() => document.getElementById('guestRead').getAttribute('aria-disabled') === 'false');
  await height(4710);
  assert.equal(await scroll(), 886);
  await page.click('#siteLogo');
  await height(5010);
  await page.click('#siteNav [href="#guestbook"]');
  assert.equal(await scroll(), 886);
  for (const width of [1440, 768, 430, 390, 320]) {
    await page.setViewportSize({ width, height: 780 });
    for (const lang of ['zh', 'zh-TW', 'en', 'ja', 'ko', 'fr']) {
      const bounds = await page.evaluate(value => {
        applyLanguage(value);
        const rect = name => document.querySelector(name).getBoundingClientRect();
        return [
          rect('#guestTitle').right <= rect('#guestActions').left,
          rect('#guestActions').right <= rect('.guest-heading').right + 1,
          rect('#guestTitle').height < 59,
          rect('#guestRead').width >= 40,
          rect('#guestWrite').width >= 40,
          document.querySelector('#guestRead span').textContent.length > 1,
          document.querySelector('#guestWrite span').textContent.length > 1
        ];
      }, lang);
      assert.ok(bounds.every(Boolean), width + ' ' + lang + ' ' + bounds);
    }
  }
  assert.equal(await scroll(), 886);
  await page.click('#guestWrite');
  await end();
  await height(6400);
  await end();
  await height(100);
  assert.equal(await page.locator('#guestActions').isHidden(), true);
  await page.close();
}

async function guestbookTheme(browser) {
  let firstTheme;
  const { page, ready } = await fixture(browser, async (source, route) => {
    if (source === 'https://giscus.app/client.js') {
      await route.fulfill({
        contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' },
        body: `const frame = document.createElement('iframe');
          frame.className = 'giscus-frame';
          frame.dataset.initialTheme = document.currentScript.dataset.theme;
          frame.src = 'https://giscus.app/zh-CN/widget';
          document.currentScript.replaceWith(frame);`
      });
      return true;
    }
    if (source === 'https://giscus.app/zh-CN/widget') {
      await route.fulfill({ contentType: 'text/html', body: `<body><script>
        window.addEventListener('message', e => {
          const name = e.data?.giscus?.setConfig?.theme;
          if (name) document.body.dataset.theme = name;
        });
      </script></body>` });
      return true;
    }
  });
  await page.goto(origin + '/#guestbook');
  await ready();
  firstTheme = await page.locator(frame).getAttribute('data-initial-theme');
  const version = await page.evaluate(() => window.SITE_DATA.version);
  assert.equal(firstTheme, origin + '/css/giscus-light.css?v=' + version);
  const child = await (await page.waitForSelector(frame)).contentFrame();
  for (const mode of ['dark', 'light']) {
    await page.click('#appearanceButton');
    await page.click('#themeSwitch');
    await page.click('#settingsClose');
    const url = origin + '/css/giscus-' + mode + '.css?v=' + version;
    await child.waitForFunction(u => document.body.dataset.theme === u, url);
    for (const selector of ['.giscus', frame]) {
      const styles = await page.locator(selector).evaluate(el => {
        const css = getComputedStyle(el);
        return [css.borderWidth, css.padding, css.backgroundColor, css.backgroundImage, css.boxShadow, css.backdropFilter];
      });
      assert.deepEqual(styles, ['0px', '0px', 'rgba(0, 0, 0, 0)', 'none', 'none', 'none'], selector);
    }
    const css = await page.evaluate(u => fetch(u).then(r => r.text()), url);
    for (const name of ['.gsc-comment', '.gsc-reply', '.gsc-comment-box', '.gsc-reactions', 'prefers-reduced-motion']) {
      assert.ok(css.includes(name), name);
    }
    assert.ok(css.includes('--gg-scheme: ' + mode + ';'));
    assert.doesNotMatch(css, /@import|url\(/i);
    await page.waitForSelector('html:not(.changing-theme)');
  }
  assert.equal(await page.locator(frame).count(), 1);
  await page.close();
}

// 控制首次绘制通知，核对过渡前后内容、位置及兜底状态。
async function firstSurface(browser) {
  const { page, ready } = await fixture(browser, () => false);
  await page.addInitScript(() => {
    window.PerformanceObserver = class {
      static supportedEntryTypes = ['paint'];
      constructor(callback) { window.firstPaint = () => callback({getEntriesByName: () => [{}]}); }
      observe() {}
      disconnect() {}
    };
  });
  await page.goto(origin + '/#home');
  await ready();
  const layout = () => page.evaluate(() => ['#littleG', '.destination', '#noteList', '.hero-title'].map(sel => {
    const { top, left, width, height } = document.querySelector(sel).getBoundingClientRect();
    return [top, left, width, height];
  }));
  const initial = await layout();
  assert.ok(initial.every(row => row[2] && row[3]));
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('first-surface')));
  assert.equal(await page.locator('#littleG').evaluate(el => getComputedStyle(el,'::after').visibility), 'visible');
  await page.evaluate(() => window.firstPaint());
  await page.waitForSelector('html:not(.first-surface)');
  assert.deepEqual(await layout(), initial);
  assert.equal(await page.locator('.bg-base').evaluate(el => getComputedStyle(el,'::after').visibility), 'visible');
  await page.goto(origin + '/?slow#note/theme');
  await ready();
  await page.waitForSelector('.reader[open]');
  await page.waitForSelector('html:not(.first-surface)');
  assert.equal(await page.textContent('#noteIndex'), '3 / 6');
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const run of [delayedData, withoutJavaScript, delayedTranslation, interrupted, offlineThenRetry, guestbookRetry, guestbookTheme, guestbookReading, firstSurface]) {
      await run(browser);
      console.log('通过', run.name);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

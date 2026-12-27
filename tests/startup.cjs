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
    reducedMotion: 'reduce', colorScheme: 'light'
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
    assert.equal(await page.locator('#noteList button').count(), 3);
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
  await page.click('#mobileBottomNav .nav-shortcuts [href="#guestbook"]');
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
    await page.click('#themeSwitch');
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

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const run of [delayedData, interrupted, offlineThenRetry, guestbookRetry, guestbookTheme]) {
      await run(browser);
      console.log('通过', run.name);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

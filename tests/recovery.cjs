// 模拟 GitHub Pages 在丢失地址上返回 404.html，验证六语、路由和无脚本导航。
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const engines = require('playwright');
const root = path.resolve(__dirname, '..');
const origin = 'https://homepage.test';
const cases = [
  ['zh', 'zh-CN', '/friends.html', '#links', '友情链接'],
  ['zh-TW', 'zh-TW', '/board/', '#guestbook', '留言板'],
  ['en', 'en', '/profile/index.html', '#about', 'About'],
  ['ja', 'ja', '/old/archive', '#home', 'ホーム'],
  ['ko', 'ko', '/notes/old-article/', '#notes', '신비한 글'],
  ['fr', 'fr', '/note/orbit', '#note/orbit', 'Ouvrir l’article']
];

async function run(browser, name) {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  async function respond(route) {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = path.resolve(root, url.pathname.slice(1) || 'index.html');
    assert.ok(file.startsWith(root + path.sep));
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return route.fulfill({ path: file });
    assert.ok(route.request().isNavigationRequest(), file);
    return route.fulfill({ path: path.join(root, '404.html'), status: 404 });
  }
  await page.route(/^https?:/, respond);
  await page.addInitScript(() => {
    const params = new URLSearchParams(location.search);
    if (!params.has('lang')) return;
    localStorage.site_lang = params.get('lang');
    localStorage.site_glass = params.get('mode');
    localStorage.site_theme = params.get('theme');
  });
  for (const [i, [locale, language, missing, target, label]] of cases.entries()) {
    const theme = i % 2 ? 'dark' : 'light', mode = i === 2 ? 'lite' : 'full';
    const response = await page.goto(origin + missing + '?lang=' + locale + '&mode=' + mode + '&theme=' + theme + '&from=sample');
    assert.equal(response.status(), 404);
    await page.waitForSelector('html[lang="' + language + '"][data-glass="' + mode + '"]');
    assert.equal((await page.locator('html').getAttribute('data-theme')) === 'light', theme === 'light');
    assert.equal(await page.locator('main').evaluate(el=>getComputedStyle(el).boxShadow),'none');
    if (mode === 'full') {
      if (name === 'chromium') await page.waitForFunction(() => getComputedStyle(document.querySelector('#suggestion')).backdropFilter.includes('url('));
      else await page.waitForSelector('#suggestion > .glass-sample');
    } else assert.equal(await page.locator('.glass-sample:visible').count(), 0);
    const primary = page.locator('#suggestion');
    assert.equal((await primary.textContent()).trim(), label);
    assert.equal(await primary.evaluate(a => a.href), origin + '/' + target);
    const options = await page.locator('nav a').evaluateAll(links => links.map(link => {
      const r = link.getBoundingClientRect();
      return [link.href, r.left, r.right, r.height];
    }));
    assert.equal(new Set(options.map(([href]) => href)).size, 7);
    assert.ok(options.every(([href, l, r, h]) => href.startsWith(origin + '/#') && l >= 0 && r <= 320 && h >= 44));
    if (i === 0 || i === cases.length - 1) {
      await primary.click();
      await page.waitForURL(origin + '/' + target);
      await page.waitForSelector('html:not(.starting)');
      await page.waitForSelector(i ? '.reader[open]' : '#siteNav [aria-current=page][href="#links"]', { state: 'attached' });
    }
  }
  await page.goto(origin + '/unknown/path?next=https://example.org/#links');
  assert.equal(await page.getAttribute('#suggestion', 'href'), '#home');
  assert.deepEqual(errors, []);
  await page.close();

  const offline = await browser.newPage({ javaScriptEnabled: false });
  await offline.route(/^https?:/, respond);
  await offline.goto(origin + '/an/unavailable/page');
  assert.equal(await offline.getAttribute('a.brand', 'href'), '#home');
  assert.equal(await offline.locator('nav a').count(), 7);
  await offline.close();
  const local = await browser.newPage();
  await local.route(/^https?:/, route => route.abort());
  await local.goto(pathToFileURL(path.join(root, '404.html')).href);
  assert.equal(await local.locator('#suggestion').evaluate(el => el.href), pathToFileURL(path.join(root, 'index.html')).href + '#home');
  await local.close();
  console.log(name, '404 找回栏目和文章、六种语言、窄屏、无脚本和本地预览通过');
}

(async () => {
  const list = process.argv.slice(2);
  for (const engine of list.length ? list : ['chromium']) {
    const browser = await engines[engine].launch({ headless: true, ...(engine === 'chromium' ? { channel: 'chrome' } : {}) });
    try { await run(browser, engine); } finally { await browser.close(); }
  }
})().catch(e => { console.error(e); process.exitCode = 1; });

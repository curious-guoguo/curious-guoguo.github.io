// “更多”底边固定，尺寸变换从当前高度出发。连续点击不应叠加两组设置的高度。
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const engines = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const requested = process.argv.slice(2);

async function run(browser, engine) {
  const page = await browser.newPage({
    hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference'
  });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.site_glass = 'full';
    localStorage.site_lang = 'zh';
  });
  await page.route(/^https?:/, route => route.abort());
  await page.goto(url + '#home');
  await page.waitForSelector('html:not(.starting):not(.first-surface)');
  const nav = '#mobileBottomNav';
  const more = '#mobileMoreBtn', settings = '#mobileSettingsBtn';
  const group = type => '[data-target="mobileSub' + type + '"]';
  const wait = () => page.waitForSelector(nav + ':not(.resizing)');
  const take = async selector => {
    const frames = await page.evaluate(async selector => {
      const menu = document.querySelector('#mobileBottomNav');
      function rect() {
        const { bottom, height } = menu.getBoundingClientRect();
        return [bottom, height];
      }
      const frames = [rect()];
      document.querySelector(selector).click();
      frames.push(rect());
      const start = performance.now();
      while (menu.classList.contains('resizing') && performance.now() - start < 3000) {
        await new Promise(resolve => requestAnimationFrame(resolve));
        frames.push(rect());
      }
      return frames;
    }, selector);
    const heights = frames.map(f => f[1]), from = heights[0], to = heights.at(-1);
    const direction = Math.sign(to - from);
    assert.ok(direction, selector + ' 应改变高度');
    assert.ok(Math.abs(heights[1] - from) < 1, selector + ' 开始时跳动');
    for (let i = 1; i < frames.length; i++) {
      assert.ok((heights[i] - heights[i - 1]) * direction >= -1, selector + ' 中途反向');
      assert.ok(Math.abs(frames[i][0] - frames[0][0]) <= 1, selector + ' 底边应保持稳定');
    }
    await wait();
    return Math.round(to);
  };
  const open = await take(more);
  const size = await take(settings);
  const lang = await take(group('Lang'));
  const theme = await take(group('Theme'));
  const glass = await take(group('Glass'));
  assert.ok(lang > theme && glass > size);
  assert.equal(await take('#mobileSettingsBack'), open);
  assert.equal(await take('#drawerHandle'), 66);

  const interruption = await page.evaluate(async () => {
    const nav = document.querySelector('#mobileBottomNav');
    const click = selector => document.querySelector(selector).click();
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    click('#mobileMoreBtn');
    await frame();
    await frame();
    const h = nav.getBoundingClientRect().height;
    click('#drawerHandle');
    const next = nav.getBoundingClientRect().height;
    click('#mobileMoreBtn');
    click('#mobileSettingsBtn');
    click('[data-target="mobileSubLang"]');
    click('[data-target="mobileSubGlass"]');
    return Math.abs(h - next);
  });
  assert.ok(interruption < 1);
  await wait();
  assert.ok(Math.abs((await page.locator(nav).boundingBox()).height - glass) <= 1);
  assert.equal(await page.locator('.mobile-settings-sub.open').count(), 1);
  await page.setViewportSize({ width: 568, height: 320 });
  await page.tap(group('Lang'));
  await wait();
  await page.tap('#mobileSubLang button[data-lang="fr"]');
  await page.waitForSelector('html[lang="fr"]');
  await page.keyboard.press('Escape');
  await wait();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => document.querySelector('#mobileMoreBtn').click());
  assert.equal(await page.locator(nav + '.resizing').count(), 0);
  assert.deepEqual(errors, []);
  console.log(engine, '手机面板伸缩、连续切换、短屏和减少动态效果通过', [open, size, lang, theme, glass]);
  await page.close();
}
(async () => {
  for (const engine of requested.length ? requested : ['chromium']) {
    const browser = await engines[engine].launch({ headless: true, ...(engine === 'chromium' ? { channel: 'chrome' } : {}) });
    try { await run(browser, engine); } finally { await browser.close(); }
  }
})().catch(e => { console.error(e); process.exitCode = 1; });

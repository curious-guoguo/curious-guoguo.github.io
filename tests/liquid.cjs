// 以真实指针序列检查玻璃底栏、动效中断与动态偏好。所有网络请求都被拦截。
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function check(browser) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'no-preference'
  });
  const errors = [];
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/^https?:/, route => route.abort());
  await page.goto(url + '#home');
  await page.waitForSelector('.nav-shortcuts.has-lens');
  const session = await page.context().newCDPSession(page);
  const point = async index => {
    const box = await page.locator('.nav-shortcuts .nav-item').nth(index).boundingBox();
    return { x: (box.x + box.width / 2), y: (box.y + box.height / 2) };
  };
  function send(type, ...touchPoints) {
    return session.send('Input.dispatchTouchEvent', { type, touchPoints });
  }
  async function drag(from, to, cancel = false) {
    const a = await point(from), b = await point(to);
    await send('touchStart', a);
    for (const t of [.25, .5, .75, 1]) {
      await send('touchMove', { x: a.x + t * (b.x - a.x), y: a.y });
    }
    await page.waitForSelector('.sliding .preview');
    await send(cancel ? 'touchCancel' : 'touchEnd');
    await page.waitForSelector('.sliding', { state: 'detached' });
  }
  async function aligned(selector) {
    await page.waitForFunction(selector => {
      const bar = document.querySelector(selector);
      const lens = bar.querySelector('.nav-lens').getBoundingClientRect();
      const item = bar.querySelector('.active').getBoundingClientRect();
      return lens.width && Math.abs(lens.left - item.left) < 1 && Math.abs(lens.width - item.width) < 1;
    }, selector);
  }
  await drag(0, 2, true);
  assert.equal(page.url(), url + '#home');
  await aligned('.nav-shortcuts');
  await drag(0, 2);
  await page.waitForURL(url + '#arcade');
  await aligned('.nav-shortcuts');
  await drag(2, 3);
  await page.waitForSelector('#mobileBottomNav.expanded');
  await page.waitForFunction(() => !document.getElementById('mobileBottomNav').getAnimations({ subtree: true })
    .some(animation => animation.playState === 'running'));
  await page.tap('#mobileGridMenu [href="#tools"]');
  await page.waitForURL(url + '#tools');
  await aligned('.nav-shortcuts');
  await page.tap('#themeSwitch');
  await page.waitForSelector('html[data-theme="light"]:not(.changing-theme)');
  await page.setViewportSize({ width: 1280, height: 800 });
  await aligned('#siteNav');
  await page.evaluate(() => {
    for (const i of [0, 4, 6, 1, 5]) go(i);
    applyLanguage('fr');
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await aligned('#siteNav');
  await page.click('#siteLogo');
  await page.waitForURL(url + '#home');
  await page.waitForFunction(() => !document.getAnimations().some(
    a => a.playState === 'running' && a.effect.getTiming().duration > 1));
  assert.deepEqual(errors, []);
  console.log('玻璃底栏拖动与取消、外观切换、快速换页、大小调整和减少动态效果检查通过');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try { await check(browser); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

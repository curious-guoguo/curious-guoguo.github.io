// 从带临时参数的旧地址进入，验证快捷键和设置仅分享公开栏目，并测试浏览器拒绝复制。
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const origin = 'https://homepage.test';
const root = path.resolve(__dirname, '..');
const link = 'https://curious-guoguo.github.io/#links';

async function check(browser, mobile) {
  const page = await browser.newPage({
    hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce',
    viewport: mobile ? { width: 320, height: 568 } : { width: 1280, height: 720 }
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(9000);
  await page.addInitScript(() => {
    localStorage.setItem('site_lang', 'zh');
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => {
      if (window.refuseCopy) throw Error('copy not allowed');
      window.exampleCopy = text;
    } } });
    document.execCommand = () => false;
  });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = path.resolve(root, url.pathname.slice(1) || 'index.html');
    assert.ok(file.startsWith(root + path.sep));
    return route.fulfill({ path: file });
  });
  await page.goto(origin + '/?from=preview&temporary=1#friends');
  await page.waitForSelector('html:not(.starting)');
  const panel = mobile ? '#mobileSettingsPanel' : '#settingsMenu';
  const click = sel => mobile ? page.tap(sel) : page.click(sel);
  const copy = panel + ' .page-copy';
  const field = panel + ' .page-manual input';
  const key = k => page.keyboard.press(k);
  const show = async () => {
    if (mobile) {
      await click('#mobileMoreBtn');
      await click('#mobileSettingsBtn');
    } else await click('#settingsMenu summary');
    await page.waitForSelector(copy);
  };
  const selected = async () => {
    await page.waitForSelector(field + ':focus');
    const value = await page.$eval(field, input => input.value.slice(input.selectionStart, input.selectionEnd));
    assert.equal(value, link);
    assert.ok(await page.$eval(field, input => input.readOnly && input.getBoundingClientRect().right <= innerWidth));
    assert.equal(new URL(page.url()).search, '?from=preview&temporary=1');
  };
  const copied = async () => {
    await page.waitForFunction(() => !!window.exampleCopy);
    assert.equal(await page.evaluate(() => window.exampleCopy), link);
    await page.evaluate(() => { window.exampleCopy = ''; });
    await page.waitForSelector('.toast.show');
  };
  await key('c');
  await copied();
  await show();
  assert.equal((await page.textContent(copy)).trim(), '复制本页链接');
  await click(copy);
  await copied();
  if (mobile) {
    const toast = await page.locator('.toast.raised').boundingBox();
    const panelBox = await page.locator(panel).boundingBox();
    assert.ok(toast.y + toast.height <= panelBox.y, '复制提示不应覆盖设置项');
  }
  await page.evaluate(() => { window.refuseCopy = true; });
  await click(copy);
  await selected();
  if (mobile) {
    await key('Tab');
    await page.waitForSelector('#drawerHandle:focus');
    await key('Shift+Tab');
    await page.waitForSelector(field + ':focus');
  }
  await key('Escape');
  await page.waitForSelector((mobile ? '#mobileMoreBtn' : '#settingsMenu summary') + ':focus');
  await key('c');
  await selected();
  await key('Escape');
  await show();
  assert.ok(await page.isHidden(field));
  assert.deepEqual(errors, []);
  console.log(mobile ? '手机' : '电脑', '栏目链接、临时参数、手动复制与焦点通过');
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const mobile of [false, true]) await check(browser, mobile);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

// 手机「更多」的键盘、触摸和缩放回归检查。
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function check(browser, motion) {
  const page = await browser.newPage({ hasTouch: true, isMobile: true,
    viewport: { width: 390, height: 844 }, reducedMotion: motion });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(6000);
  await page.route(/^https?:/, r => r.abort());
  await page.goto(url + '#about');
  await page.waitForSelector('html:not(.starting)');
  const key = k => page.keyboard.press(k);
  const on = selector => page.waitForSelector(selector + ':focus');
  const closed = async () => {
    await page.waitForSelector('#mobileBottomNav:not(.expanded)');
    assert.equal(await page.locator('#deck').evaluate(el => el.inert), false);
    assert.equal(await page.locator('#mobileNavExpanded').evaluate(el => el.inert), true);
  };
  const settle = () => page.waitForFunction(() => !document.getElementById('mobileBottomNav')
    .getAnimations({ subtree: true }).some(a => a.playState === 'running'));
  await page.focus('#mobileMoreBtn');
  await key('Enter');
  await on('#mobileGridMenu .active');
  await page.focus('#mobileSettingsBtn');
  await key('Tab');
  await on('#drawerHandle');
  await key('Shift+Tab');
  await on('#mobileSettingsBtn');
  await key('Space');
  await on('#mobileSettingsBack');
  await key('Enter');
  await on('#mobileSettingsBtn');
  await key('Enter');
  await on('#mobileSettingsBack');
  await key('Escape');
  await closed();
  await on('#mobileMoreBtn');
  await settle();

  const cdp = await page.context().newCDPSession(page);
  const send = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const open = async () => {
    await settle();
    await page.tap('#mobileMoreBtn');
    await page.waitForSelector('#mobileBottomNav.expanded');
    await settle();
  };
  async function drag(distance, cancel = false) {
    const box = await page.locator('#drawerHandle').boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await send('touchStart', { x, y });
    for (const t of [.25, .5, .75, 1]) await send('touchMove', { x, y: y + distance * t });
    const follows = await page.locator('#mobileBottomNav').evaluate(el => !!el.style.translate);
    assert.equal(follows, motion !== 'reduce');
    await send(cancel ? 'touchCancel' : 'touchEnd');
    await settle();
    assert.equal(await page.locator('#mobileBottomNav').evaluate(el => el.style.translate), '');
  }
  await open();
  await drag(25);
  assert.equal(await page.isVisible('#mobileSettingsBtn'), true);
  await drag(125, true);
  assert.equal(await page.isVisible('#mobileSettingsBtn'), true);
  await drag(125);
  await closed();
  assert.equal(page.url(), url + '#about');
  await open();
  await page.tap('#mobileSettingsBtn');
  await page.tap('[data-target="mobileSubGlass"]');
  await page.waitForSelector('#mobileSubGlass.open');
  await settle();
  await drag(133);
  await closed();
  await open();
  await page.tap('#drawerHandle');
  await closed();
  await open();
  await page.setViewportSize({ width: 620, height: 330 });
  await page.tap('#mobileSettingsBtn');
  await page.tap('[data-target="mobileSubLang"]');
  await settle();
  await page.tap('#mobileSubLang button[data-lang="fr"]');
  const handle = await page.locator('#drawerHandle').boundingBox();
  assert.ok(handle.y >= 0 && handle.height >= 44);
  assert.ok(await page.locator('.drawer-scroll').evaluate(el => el.scrollTop > 0));
  await page.tap('#drawerHandle');
  await closed();
  await open();
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.waitForFunction(() => !document.querySelector('#deck').inert);
  await page.click('#siteNav a[href="#links"]');
  await page.waitForURL(url + '#links');
  assert.deepEqual(errors, []);
  console.log('手机面板键盘焦点、触摸取消、下拉关闭及旋转通过', motion);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const motion of ['no-preference', 'reduce']) await check(browser, motion);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

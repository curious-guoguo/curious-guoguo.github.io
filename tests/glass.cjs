// 电脑和手机共用液态玻璃设置。只读本地资源，不请求站外内容。
const { strict: assert } = require('node:assert');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function verify(browser, mobile) {
  const page = await browser.newPage({
    viewport: {width: mobile ? 390 : 1360, height: 844},
    hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce'
  });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.route(/^https?:/, route => route.abort());
  page.setDefaultTimeout(8000);
  await page.goto(url+'#links');
  const bar = mobile ? '.mobile-bottom-nav' : '.main-nav';
  const prefix = mobile ? '#mobileSubGlass ' : '#settingsMenu ';
  const setting = mode => page.locator(prefix+'[data-glass-mode="'+mode+'"]');
  const fx = selector => page.locator(selector).first().evaluate(e => getComputedStyle(e).backdropFilter);
  const ready = () => page.waitForSelector('html:not(.starting)', {state: 'attached'});
  const tier = () => page.evaluate(() => document.documentElement.dataset.glass);
  const open = async () => {
    if (mobile) {
      await page.tap('#mobileMoreBtn');
      await page.tap('#mobileSettingsBtn');
      await page.tap('[data-target="mobileSubGlass"]');
    } else await page.click('#settingsMenu summary');
    await setting('auto').waitFor({state:'visible'});
  };
  await ready();
  await open();
  assert.equal(await setting('auto').getAttribute('aria-pressed'),'true');
  await setting('lite').click();
  assert.equal(await tier(),'lite');
  await page.reload();
  await ready();
  assert.equal(await tier(),'lite');
  assert.doesNotMatch(await fx(bar), /url\(/);
  await open();
  assert.equal(await setting('lite').getAttribute('aria-pressed'),'true');
  await setting('full').click();
  assert.equal(await page.locator('[data-glass-mode="full"][aria-pressed="true"]').count(),2);
  await page.reload();
  await ready();
  assert.equal(await tier(),'full');
  await page.waitForFunction(sel => getComputedStyle(document.querySelector(sel)).backdropFilter.includes('url('),bar);
  assert.match(await fx('[data-cards="links"] .link-card'), /list-rim/);
  const saved = () => page.evaluate(() => localStorage.getItem('site_glass'));
  assert.equal(await saved(),'full');
  await page.emulateMedia({contrast:'more'});
  await page.waitForFunction(() => !document.documentElement.dataset.glass);
  assert.equal(await fx(bar),'none');
  assert.equal(await saved(),'full');
  await page.emulateMedia({contrast:'no-preference'});
  await page.waitForFunction(() => document.documentElement.dataset.glass === 'full');
  await page.evaluate(()=>applyLanguage('fr'));
  await open();
  assert.equal(await setting('full').textContent(),'Complet');
  await setting('auto').click();
  assert.equal(await saved(),'auto');
  await page.evaluate(()=>applyLanguage('zh'));
  assert.deepEqual(errors, []);
  await page.close();
  console.log(mobile ? '通过手机玻璃设置与透明度偏好' : '通过桌面玻璃设置与透明度偏好');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    await verify(browser,false);
    await verify(browser,true);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

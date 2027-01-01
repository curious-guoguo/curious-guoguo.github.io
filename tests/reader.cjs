// 文章链接、剪贴板降级和浏览器历史。完全离线，不写入系统剪贴板。
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function verify(browser) {
  const file = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
  const page = await browser.newPage({ viewport: { width: 1360, height: 840 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.route(/^https?:/, r => r.abort());
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { async writeText(value) {
      if (window.refuse) throw Error('Clipboard unavailable');
      window.copied = value;
    } } });
    document.execCommand = () => false;
  });
  page.setDefaultTimeout(5500);
  const at = hash => page.waitForFunction(h => location.hash === h, hash);
  const closed = () => page.waitForFunction(() => !document.querySelector('dialog[open]'));
  const click = s => page.locator(s).click();
  const reader = page.locator('.reader[open]');
  await page.goto(file + '?preview=local#home');
  await click('#siteNav [href="#about"]');
  await click('#readFlight');
  await at('#note/flight');
  await click('#nextNote');
  await at('#note/orbit');
  await click('#readerCopy');
  assert.equal(await page.evaluate(() => window.copied), 'https://curious-guoguo.github.io/#note/orbit');
  assert.equal(await page.textContent('#readerStatus'), '链接已复制');
  await page.goBack();
  await closed();
  await at('#about');
  await page.goForward();
  await reader.waitFor();
  await at('#note/orbit');
  assert.equal(await page.textContent('#noteIndex'), '5 / 6');
  await page.reload();
  await reader.waitFor();
  await page.keyboard.press('Escape');
  await closed();
  await at('#about');
  await click('.profile .history-meta .show-releases');
  await page.goBack();
  await closed();
  await at('#home');
  await click('#allNotes');
  await at('#notes');
  assert.equal(await page.isVisible('#readerCopy'), false);
  await click('.directory-entry[data-id="search"]');
  await at('#note/search');
  const length = await page.evaluate(() => history.length);
  await click('.note-action[data-note="search"]');
  await page.waitForSelector('#polishSearchDialog[open]');
  await at('#home');
  await page.keyboard.press('Escape');
  await closed();
  await click('#allNotes');
  assert.equal(await page.evaluate(() => history.length), length);
  await click('.reader-close');
  await closed();
  await at('#home');

  await page.setViewportSize({ width: 320, height: 620 });
  const ids = await page.evaluate(() => SITE_DATA.notes.map(note => note.id));
  for (const [i, lang] of ['zh', 'zh-TW', 'en', 'ja', 'ko', 'fr'].entries()) {
    await page.evaluate(l => { localStorage.site_lang = l; localStorage.site_slide = '3'; }, lang);
    const id = ids[i % ids.length];
    await page.goto(file + '?example=' + i + '#note/' + id);
    await reader.waitFor();
    assert.equal(await page.textContent('#noteIndex'), (i + 1) + ' / ' + ids.length);
    assert.equal(await page.evaluate(() => document.title.startsWith(document.querySelector('#noteTitle').textContent)), true);
    assert.ok(await page.locator('header.reader-bar').evaluate(el =>
      el.scrollWidth <= el.clientWidth + 1 && el.querySelectorAll(':scope > button:not([hidden])').length === 3 &&
      [...el.querySelectorAll(':scope > button:not([hidden])')].every(btn =>
        btn.offsetWidth >= 40 && btn.offsetHeight >= 40 && btn.getAttribute('aria-label'))), lang);
    await page.evaluate(() => { window.refuse = true; });
    await click('#readerCopy');
    await page.waitForSelector('#readerUrl:visible');
    assert.equal(await page.inputValue('#readerUrl'), 'https://curious-guoguo.github.io/#note/' + id);
    assert.ok(await page.locator('#readerUrl').evaluate(el => el.selectionStart === 0 && el.selectionEnd === el.value.length));
    await click('#nextNote');
    assert.equal(await page.isVisible('#readerUrl'), false);
    await click('.reader-close');
    await closed();
    await at('#home');
  }
  await page.goto(file + '?invalid#note/missing');
  await at('#home');
  await closed();
  assert.deepEqual(errors, []);
  console.log('文章直达、分享、前进后退、六语窄屏与手动复制通过');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try { await verify(browser); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

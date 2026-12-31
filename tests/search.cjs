// 验证站内入口、文章正文、各分类计数和不同语言下的搜索历史。
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const engines = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const dialog = '#polishSearchDialog';
const field = '.ps-input';

async function run(browser, engine) {
  const page = await browser.newPage({
    viewport: {width: 1280, height: 800}, hasTouch: true, reducedMotion: 'reduce'
  });
  page.setDefaultTimeout(11000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/^https?:/, route => route.abort());
  await page.addInitScript(() => {
    localStorage.site_lang = 'zh';
    localStorage.site_glass = 'full';
    localStorage.site_recent = JSON.stringify([null, { s: 'articles', t: 'deleted' }, { local: 'unknown' }]);
  });
  await page.goto(url + '#home');
  await page.waitForSelector('html:not(.starting):not(.first-surface)');
  const key = name => page.keyboard.press(name);
  const open = async query => {
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));
    await key('Control+k');
    await page.waitForSelector(dialog + '[open] .ps-input:focus');
    if (query) await page.fill(field,query);
  };
  const result = async target => {
    assert.equal(await page.getAttribute('.ps-item.on', 'data-local'), target);
    await key('Enter');
    await page.waitForSelector(dialog, { state: 'hidden' });
  };
  // 在返回事件和延后的 hashchange 之间打开搜索。旧导航不能关闭新的对话框。
  await page.evaluate(() => {
    Journal.openDirectory();
    window.addEventListener('popstate', () => Search.open('Desmos'), {once:true});
    window.addEventListener('hashchange', () => { window.returnedFromNotes = true; }, {once:true});
    document.querySelector('.reader-close').click();
  });
  await page.waitForFunction(() => window.returnedFromNotes);
  assert.ok(await page.locator('.ps-input:focus').isVisible());
  assert.equal(await page.inputValue(field),'Desmos');
  await key('Escape');
  await open('液态玻璃');
  await result('glass');
  await page.waitForSelector('#settingsMenu[open] [data-glass-mode="full"]:focus');
  await key('Escape');
  for (const [term,setting] of [['语言','lang'],['外观','theme']]) {
    await open(term);
    await result(setting);
    await page.waitForSelector('#settingsMenu[open] [data-group="'+setting+'"] [aria-pressed="true"]:focus');
    await key('Escape');
  }
  await open('隐藏关');
  await result('secret');
  await page.waitForURL(url+'#secret');
  await page.click('#siteLogo');
  await page.waitForURL(url+'#home');
  await open('更新日志');
  await result('releases');
  await page.waitForSelector('#releaseDialog[open] .release:first-child');
  await key('Escape');

  await open('主题');
  await result('note/theme');
  await page.waitForURL(url + '#note/theme');
  await page.waitForSelector('.reader[open] #noteTitle');
  await key('Escape');
  await page.waitForURL(url + '#home');
  await open('关于我');
  await result('about');
  await page.waitForURL(url + '#about');
  await open('Flight Simulator 2');
  assert.equal(await page.getAttribute('.ps-item.on','data-count'), 'arcade');
  await page.click('.ps-filter[data-sec="articles"]');
  assert.equal(await page.textContent('.ps-item.on .ps-snippet .ps-hl'), 'Flight Simulator 2');
  await result('note/flight');
  await page.waitForURL(url + '#note/flight');
  await page.goBack();
  await page.waitForSelector('.slide.active.profile');
  await page.waitForSelector('.reader', {state: 'hidden'});
  assert.equal(new URL(page.url()).hash,'#about');

  await page.click('#siteNav a[href="#links"]');
  await page.waitForURL(url+'#links');
  const previous = await page.evaluate(()=>localStorage.site_recent);
  await open('液态玻璃');
  assert.equal(await page.getAttribute('.ps-filter.on','data-sec'), 'links');
  assert.equal(await page.textContent('.ps-item[data-expand] .ps-title'), '查看全站结果');
  assert.equal(await page.getAttribute(field,'aria-activedescendant'), await page.getAttribute('.ps-item[data-expand]','id'));
  await key('Enter');
  assert.equal(await page.getAttribute('.ps-filter.on','data-sec'),'all');
  assert.equal(await page.getAttribute('.ps-item.on','data-local'),'glass');
  assert.equal(await page.inputValue(field),'液态玻璃');
  assert.equal(await page.evaluate(()=>localStorage.site_recent), previous);
  await page.click('.ps-filter[data-sec="links"]');
  await page.fill(field, 'not-a-real-result-824572');
  assert.equal(await page.locator('.ps-item[data-expand]').count(), 0);
  assert.equal(await page.getAttribute(field,'aria-activedescendant'), null);
  await key('Enter');
  assert.ok(await page.isVisible(dialog));
  await key('Escape');
  await page.click('#siteNav a[href="#about"]');
  await page.waitForURL(url+'#about');
  await page.setViewportSize({ width: 320, height: 568 });
  for (const locale of ['en','fr','zh-TW','ja','ko','zh']) {
    await page.evaluate(language => applyLanguage(language),locale);
    await open('');
    const titles = await page.evaluate(() => [tx(SITE_DATA.notes.find(n => n.id === 'flight').text).title, t('nav_guestbook')]);
    assert.equal(await page.textContent('.ps-item:first-child .ps-title'), titles[0]);
    const filters = await page.locator('.ps-filter').evaluateAll(els => els.map(el => {
      const r = el.getBoundingClientRect();
      return [r.left,r.right,r.height,el.scrollWidth-el.clientWidth];
    }));
    assert.equal(filters.length,6);
    assert.ok(filters.every(([x,end,h,overflow])=>x>=0 && end<=320 && h>=34 && overflow<=1),locale);
    await page.fill(field,titles[1]);
    assert.equal(await page.getAttribute('.ps-item.on','data-local'),'guestbook');
    await page.fill(field,'Liquid Glass');
    await page.click('.ps-filter[data-sec="links"]');
    const elsewhere = page.locator('.ps-item[data-expand]');
    assert.equal(await elsewhere.locator('.ps-title').innerText(),await page.evaluate(()=>t('search').showAll));
    assert.ok(await elsewhere.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await elsewhere.tap();
    assert.equal(await page.inputValue(field),'Liquid Glass');
    assert.equal(await page.getAttribute('.ps-item.on','data-local'),'glass');
    assert.equal(await page.getAttribute('.ps-filter.on','data-sec'),'all');
    assert.equal(await page.locator('.ps-input:focus').count(),1);
    assert.equal(await page.evaluate(()=>localStorage.site_recent), previous);
    assert.equal(await page.getAttribute('.ps-item.on','data-local'),'glass');
    await key('Escape');
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await open('');
  await page.waitForSelector('.ps-list.has-highlight');
  for (const name of ['ArrowDown','ArrowDown','ArrowDown','ArrowUp','ArrowDown','PageDown','ArrowUp']) {
    await key(name);
  }
  await page.waitForFunction(() => {
    const list = document.querySelector('.ps-list');
    const el = list.querySelector('.ps-item.on');
    const rect = getComputedStyle(list,'::before');
    const y = new DOMMatrixReadOnly(rect.transform).m42;
    return Math.abs(y - el.offsetTop - 2)<1 && parseFloat(rect.height) === el.offsetHeight - 4;
  });
  assert.equal(await page.getAttribute('.ps-item.on','aria-posinset'),'8');
  await key('Escape');
  await open('液态玻璃');
  await page.tap('.ps-item.on');
  await page.waitForSelector('#settingsMenu[open][data-pane-name=appearance] [data-glass-mode="full"]:focus');
  const active = await page.locator('#settingsMenu [data-glass-mode="full"]').boundingBox();
  assert.ok(active.y >= 0 && active.y + active.height < 568);
  await key('Escape');
  await page.setViewportSize({width:568,height:320});
  await open('神秘文章');
  await result('notes');
  await page.waitForSelector('.reader[open] #noteDirectory');
  await key('Escape');
  await page.waitForURL(url+'#about');
  await open('留言板');
  await result('guestbook');
  await page.waitForURL(url+'#guestbook');
  assert.ok(!(await page.evaluate(() => localStorage.site_recent)).includes('Liquid Glass'));
  assert.deepEqual(errors, []);
  console.log(engine, '搜索入口、文章正文、返回位置、最近记录和六语手机筛选通过');
  await page.close();
}
(async () => {
  const list = process.argv.slice(2);
  for (const engine of list.length ? list : ['chromium']) {
    const browser = await engines[engine].launch({headless:true, ...(engine === 'chromium' ? { channel:'chrome' } : {})});
    try { await run(browser, engine); } finally { await browser.close(); }
  }
})().catch(e => { console.error(e); process.exitCode = 1; });

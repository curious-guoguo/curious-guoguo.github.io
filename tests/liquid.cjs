// 用真实指针检查侧栏的垂直跟手、取消、语言切换与减少动态效果。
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
  page.setDefaultTimeout(16000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/^https?:/, route => route.abort());
  await page.goto(url + '#home');
  await page.waitForSelector('html:not(.starting)');
  const open = async () => {
    await page.tap('#sidebarOpen');
    await page.waitForSelector('#navDrawer[open] #siteNav');
    // 手机菜单的展开动画裁切的是外层 dialog。内部网格可能已经排好但仍在裁切区之外。
    await page.waitForFunction(() => !document.getElementById('navDrawer').getAnimations().some(a=>a.playState==='running'));
  };
  await open();
  const session = await page.context().newCDPSession(page);
  async function send(type,...touchPoints) {
    await session.send('Input.dispatchTouchEvent',{ type, touchPoints });
  }
  async function aligned(selector) {
    await page.waitForFunction(selector => {
      const bar = document.querySelector(selector);
      const lens = bar.querySelector('.nav-lens').getBoundingClientRect();
      const item = bar.querySelector('.active').getBoundingClientRect();
      return lens.width && Math.abs(lens.top-item.top)<1 && Math.abs(lens.height-item.height)<1 && Math.abs(lens.width-item.width)<1;
    }, selector);
  }

  // 手机竖向拖动只滚动菜单，松手和取消都不切换到手指经过的页面。
  const rail=page.locator('.side-scroll');
  await page.setViewportSize({width:320,height:510});
  assert.equal(await page.locator('#siteNav .nav-lens:visible').count(),0);
  for(const end of ['touchCancel','touchEnd']){
    await rail.evaluate(n=>{n.scrollTop=0});
    await page.waitForFunction(()=>document.querySelector('.side-scroll').contains(document.elementFromPoint(155,370)));
    await send('touchStart',{x:155,y:370});
    for(const y of [344,295,255,201,164]) await send('touchMove',{x:155,y});
    await send(end);
    await page.waitForFunction(()=>document.querySelector('.side-scroll').scrollTop>0);
    assert.equal(page.url(),url+'#home');
    assert.equal(await page.locator('#siteNav .preview').count(),0);
    assert.equal(await page.getAttribute('#navDrawer','open'),'');
  }
  await page.setViewportSize({width:390,height:844});
  await page.tap('#siteNav a[href="#arcade"]');
  await page.waitForURL(url+'#arcade');
  await page.waitForSelector('#navDrawer',{state:'hidden'});
  await open();
  await page.tap('#siteNav [href="#tools"]');
  await page.waitForURL(url+'#tools');
  await page.waitForSelector('#navDrawer',{state:'hidden'});
  await open();
  await page.tap('#appearanceButton');
  await page.tap('#themeSwitch');
  await page.waitForSelector('html[data-theme="light"]:not(.changing-theme)');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#settingsMenu',{state:'hidden'});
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

  // 用鼠标纵向滑过多个栏目。只在松开时提交一次，并保留普通链接行为。
  const link = i => page.locator('#siteNav a').nth(i);
  async function pointAt(i) {
    const box = await link(i).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 });
  }
  async function begin(to) {
    await pointAt(0);
    await page.mouse.down();
    await pointAt(to);
    await page.waitForSelector('#siteNav.sliding a.preview');
    assert.equal(page.url(), url + '#home');
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await begin(3);
  await page.mouse.move(480, 300);
  await page.mouse.up();
  assert.equal(page.url(), url + '#home');
  await aligned('#siteNav');
  await begin(2);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await aligned('#siteNav');
  assert.equal(page.url(), url + '#home');
  for (const lang of ['fr', 'zh-TW', 'ja', 'ko', 'en', 'zh']) {
    await page.evaluate(l => applyLanguage(l), lang);
    await aligned('#siteNav');
    await begin(3);
    const target = await page.locator('#siteNav a.preview').getAttribute('href');
    assert.equal(target, '#links');
    const distance = await page.evaluate(() => {
      const lens = document.querySelector('#siteNav .nav-lens').getBoundingClientRect();
      const item = document.querySelector('#siteNav a.preview').getBoundingClientRect();
      return Math.abs(lens.top + lens.height / 2 - (item.top + item.height / 2));
    });
    assert.ok(distance < 1.5, lang + ' 镜片对齐');
    await page.mouse.up();
    await page.waitForURL(url + '#links');
    await aligned('#siteNav');
    assert.equal(await page.locator('#siteNav .preview').count(), 0);
    await page.goBack();
    await page.waitForURL(url + '#home');
    await aligned('#siteNav');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await begin(5);
  assert.equal(await page.locator('#siteNav a.preview').evaluate(a => a.style.getPropertyValue('--magnify')), '');
  await page.mouse.up();
  await page.waitForURL(url + '#vote');
  await aligned('#siteNav');
  assert.deepEqual(errors, []);
  console.log('手机全屏导航与竖向滚动、桌面六语导航、取消、快速切页与减少动态效果检查通过');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try { await check(browser); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

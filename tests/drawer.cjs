// 侧栏的键盘、触摸和缩放回归检查。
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
  page.setDefaultTimeout(18000);
  await page.route(/^https?:/, r => r.abort());
  await page.goto(url + '#about');
  await page.waitForSelector('html:not(.starting)');
  const key = k => page.keyboard.press(k);
  const on = selector => page.waitForSelector(selector + ':focus');

  const closed = async () => {
    await page.waitForSelector('#navDrawer',{state:'hidden'});
    assert.equal(await page.getAttribute('#sidebarOpen','aria-expanded'),'false');
    assert.equal(await page.locator('#deck').evaluate(el=>el.inert),false);
    assert.equal(await page.locator('#navDrawer[open]').count(),0);
  };
  const settle = () => page.waitForFunction(() => !document.getElementById('navDrawer')
    .getAnimations({subtree:true}).some(a => a.playState === 'running' && a.effect.getTiming().iterations !== Infinity));
  await page.focus('#sidebarOpen');
  await key('Enter');
  await on('#siteNav .active');
  assert.equal(await page.locator('#navDrawer').evaluate(d=>d.matches(':modal')),true);
  assert.equal(await page.getAttribute('#sidebarOpen','aria-expanded'),'true');
  await key('ArrowDown');
  await on('#siteNav a[href="#arcade"]');
  await key('Home');await on('#siteNav a[href="#home"]');
  await key('End');await on('#siteNav a[href="#secret"]');
  await page.focus('#featureMenu');
  await key('Tab');await on('#sidebarToggle');
  await key('Shift+Tab');await on('#featureMenu');
  await key('Space');await on('#settingsClose');
  await key('Escape');
  await closed();
  await on('#sidebarOpen');

  const cdp = await page.context().newCDPSession(page);
  const send = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const open = async () => {
    await settle();
    await page.tap('#sidebarOpen');
    await page.waitForSelector('#navDrawer[open] #sidebar');
    await settle();
  };
  async function drag(distance, cancel = false) {
    const box = await page.locator('.side-head').boundingBox();
    const x = box.x + box.width * .72, y = box.y + box.height/2;
    await send('touchStart',{x,y});
    for (const t of [.25,.5,.75,1]) await send('touchMove',{x:x-distance*t,y});
    const follows = await page.locator('#sidebar').evaluate(el=>!!el.style.translate);
    assert.equal(follows,motion!=='reduce');
    await send(cancel?'touchCancel':'touchEnd');
    await settle();
    assert.equal(await page.locator('#sidebar').evaluate(el=>el.style.translate),'');
  }
  await open();
  await drag(25);
  assert.equal(await page.isVisible('#settingsButton'),true);
  await drag(125,true);
  assert.equal(await page.isVisible('#settingsButton'),true);
  await drag(125);
  await closed();
  assert.equal(page.url(),url+'#about');
  await open();
  const drawer=await page.locator('#navDrawer').boundingBox();
  assert.deepEqual(drawer,{x:0,y:0,...page.viewportSize()});
  await page.touchscreen.tap(2,185);
  assert.equal(await page.isVisible('#navDrawer'),true);
  await key('Escape');
  await closed();
  await open();
  await page.tap('#sidebarToggle');
  await closed();
  await open();
  await page.setViewportSize({width:620,height:330});
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('siteNav')).display==='grid');
  assert.equal(await page.isVisible('#siteNav .nav-lens'),false);
  assert.notEqual(await page.locator('#siteNav a.active').evaluate(el=>getComputedStyle(el).backgroundImage),'none');
  await page.tap('#settingsButton');
  await page.tap('#settingsMenu [data-lang=fr]');
  const handle = await page.locator('#settingsClose').boundingBox();
  assert.ok(handle.y>=0 && handle.height>=40);
  assert.equal(await page.getAttribute('html','lang'),'fr');
  await page.tap('#settingsClose');
  await page.waitForSelector('#settingsMenu',{state:'hidden'});
  await closed();
  // 弹窗打开后调整窗口宽度，返回时应聚焦到当前可用的入口。
  await open();
  await page.tap('#settingsButton');
  await page.setViewportSize({width:1240,height:840});
  await page.waitForSelector('body > #sidebar');
  await key('Escape');
  await on('#settingsButton');
  await page.click('#appearanceButton');
  await page.setViewportSize({width:390,height:844});
  await page.waitForSelector('#navDrawer:modal #settingsMenu[open] [data-pane=appearance]');
  assert.ok(await page.isHidden('#sidebarOpen'));
  await key('Escape');
  await on('#sidebarOpen');
  await closed();
  await open();
  await key('8');
  await page.waitForURL(url+'#secret');
  await closed();
  await open();
  await page.setViewportSize({width:1280,height:850});
  await page.waitForSelector('body > #sidebar');
  await closed();
  await page.click('#siteNav a[href="#links"]');
  await page.waitForURL(url+'#links');
  assert.deepEqual(errors,[]);
  console.log('侧栏键盘焦点、触摸取消、左滑收起、横屏及断点切换通过',motion);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const motion of ['no-preference', 'reduce']) await check(browser, motion);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

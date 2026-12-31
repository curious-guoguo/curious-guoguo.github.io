// 在导航处理完的同一帧取样。等待动画播完才检查，发现不了整页透明的问题。
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const engines = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function verify(browser, mobile) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1360, height: 840 };
  const p = await browser.newPage({ viewport, hasTouch: mobile, reducedMotion: 'no-preference' });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.route(/^https?:/, route => route.abort());
  await p.addInitScript(() => { localStorage.site_lang = 'zh'; localStorage.site_glass = 'full'; });
  await p.goto(url + '#home');
  await p.waitForSelector('html:not(.starting):not(.first-surface) .note-link');
  await p.evaluate(() => {
    const home = document.querySelector('.slide.home');
    const title = home.querySelector('.hero-title');
    window.checkHome = () => {
      const r = title.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const hidden = [home, title, home.querySelector('.collection'), home.querySelector('.journal')]
        .filter(el => getComputedStyle(el).visibility !== 'visible' || +getComputedStyle(el).opacity !== 1);
      return {
        active: document.querySelectorAll('.slide.active').length === 1 && home.matches('.active'),
        interactive: !home.inert && !home.closest('[inert]') && home.contains(hit),
        hidden: hidden.map(el => [el.className, getComputedStyle(el).visibility, getComputedStyle(el).opacity]),
        nav: document.querySelector('#siteNav [aria-current="page"]')?.hash,
        hash: location.hash
      };
    };
  });
  const want = { active: true, interactive: true, hidden: [], nav: '#home', hash: '#home' };
  const check = async label => {
    const got = await p.evaluate(() => checkHome());
    assert.deepEqual(got, want, label + ' ' + JSON.stringify(got));
  };
  await check('首次打开');
  assert.equal(await p.evaluate(() => [...document.querySelectorAll('.home .rise')].some(el =>
    el.getAnimations().some(m => m.effect?.getKeyframes().some(frame => 'opacity' in frame)))), false);
  const firstFrame = await p.evaluate(async mobile => {
    const jump = n => document.querySelector('#siteNav a[data-slide="' + n + '"]').click();
    const results = [];
    for (let i = 1; i <= 7; i++) {
      jump(i);
      const body = document.querySelector('.slide.active .slide-body');
      body.scrollTop = body.scrollHeight;
      // 等上一页完成切换，覆盖正常回弹和快速切换两条路径。
      await new Promise(resolve => setTimeout(resolve, 255));
      const home = '#siteNav [href="#home"]';
      document.querySelector(i % 2 ? home : mobile ? '#mobileLogo' : '#siteLogo').click();
      results.push(checkHome());
      for (const el of document.querySelectorAll('.home, .home .rise')) {
        for (const a of el.getAnimations()) a.pause();
      }
      await new Promise(resolve => requestAnimationFrame(resolve));
      results.push(checkHome());
      jump(i); jump(0); jump(i); jump(0);
      results.push(checkHome());
    }
    return results;
  }, mobile);
  firstFrame.forEach((got, i) => assert.deepEqual(got, want, '返回样本 ' + i + ' ' + JSON.stringify(got)));
  const target = mobile ? '#siteNav [href="#guestbook"]' : '#siteNav [href="#about"]';
  if(mobile)await p.click('#sidebarOpen');
  await p.locator(target).click();
  await p.waitForSelector('.slide.active:not(.home)');
  await p.goBack();
  await p.waitForSelector('.home.active');
  await check('后退');
  await p.goForward();
  await p.waitForSelector('.slide.active:not(.home)');
  await p.locator(mobile ? '#mobileLogo' : '#siteLogo').click();
  await check('前进后点站标');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  if(mobile)await p.click('#sidebarOpen');
  await p.locator(target).click();
  if(mobile)await p.click('#sidebarOpen');
  await p.locator('#siteNav [href="#home"]').click();
  await check('减少动画');
  // 模拟从页面缓存恢复时，旧的 DOM 与当前导航不一致。
  await p.evaluate(() => {
    document.querySelector('.home').classList.remove('active');
    const event = new Event('pageshow');
    Object.defineProperty(event, 'persisted', { value: true });
    dispatchEvent(event);
  });
  await check('恢复页面');
  await p.evaluate(() => {
    document.querySelector('.home').inert = true;
    document.querySelector('#siteLogo').click();
  });
  await check('重新点按当前栏目');
  const reports = await p.locator('a.bug-report').evaluateAll(nodes => nodes.map(n => n.href));
  assert.equal(reports.length, 3);
  const version = await p.evaluate(() => SITE_DATA.version);
  for (const href of reports) {
    assert.equal(href, 'https://github.com/curious-guoguo/curious-guoguo.github.io/issues/new?template=bug_report.yml&version=' + version);
  }
  assert.deepEqual(errors, []);
  await p.close();
}

(async () => {
  const args = process.argv.slice(2);
  for (const name of args.length ? args : ['chromium']) {
    const browser = await engines[name].launch({ headless: true, ...(name === 'chromium' ? {channel: 'chrome'} : {}) });
    try {
      for (const mobile of [false, true]) {
        await verify(browser, mobile);
        console.log(name, mobile ? '手机' : '桌面', '七个栏目返回、首帧、动画暂停、前进后退、页面恢复、反馈链接通过');
      }
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

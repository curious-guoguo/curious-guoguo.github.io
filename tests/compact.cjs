// 长页的底栏在阅读时收拢，手指、键盘和减少动态效果都能使用。
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function verify(browser) {
  const page = await browser.newPage({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});
  page.setDefaultTimeout(6500);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https?:/, route => route.abort());
  await page.goto(url+'#about');
  const dock = page.locator('#mobileBottomNav');
  const area = page.locator('.slide.active .slide-body');
  const scroll = top => area.evaluate((el,t) => { el.scrollTop = t; }, top);
  const waitFor = async compact => {
    await page.waitForFunction(value => {
      const nav = document.getElementById('mobileBottomNav');
      return nav.classList.contains('compact') === value &&
        !nav.getAnimations({subtree:true}).some(a => a.playState === 'running');
    }, compact);
  };
  await page.waitForSelector('html:not(.starting)');
  await waitFor(false);
  const initial = await dock.boundingBox();
  await scroll(173);
  await waitFor(true);
  let box = await dock.boundingBox();
  assert.ok(box.width < initial.width - 30 && box.height < initial.height && box.height >= 46);
  const cells = await page.locator('.nav-shortcuts .nav-item').evaluateAll(nodes => nodes.map(el => {
    const r = el.getBoundingClientRect();
    return [r.width, r.height, el.textContent.trim()];
  }));
  assert.equal(cells.length,4);
  assert.ok(cells.every(([w,h,s]) => w >= 44 && h >= 44 && !!s));
  assert.equal(await page.getByRole('link',{name:'留言板',exact:true}).count(),1);
  await page.setViewportSize({width:390,height:780});
  await waitFor(true);
  await page.setViewportSize({width:390,height:844});
  await waitFor(true);
  // 轻微反向移动不闪烁，回看上文时展开。
  await scroll(168);
  await waitFor(true);
  await scroll(105);
  await waitFor(false);
  await scroll(265);
  await waitFor(true);
  await page.tap('#mobileMoreBtn');
  await page.waitForSelector('#mobileBottomNav.expanded');
  await page.tap('#drawerHandle');
  await waitFor(false);
  assert.equal(await area.evaluate(el => Math.round(el.scrollTop)),265);
  await scroll(441);
  await waitFor(true);
  await page.tap('.nav-shortcuts a[href="#home"]');
  await page.waitForURL(url+'#home');
  await waitFor(false);
  await page.goBack();
  await page.waitForURL(url+'#about');
  // 返回历史时地址会先变化，等 about 接管真正的滚动容器。
  await page.waitForSelector('.slide.active.profile');
  await scroll(335);
  await waitFor(true);
  await page.keyboard.press('Tab');
  await waitFor(false);

  await page.emulateMedia({reducedMotion:'reduce'});
  for (const [width,height] of [[320,540],[360,640],[375,667],[390,844],[414,915],[600,360]]) {
    await page.setViewportSize({width,height});
    await scroll(0);
    await page.focus('#themeSwitch');
    let visible = 0;
    for (let i=0; i<21; i++) {
      await page.keyboard.press('Tab');
      const position = await page.evaluate(() => {
        const node = document.activeElement;
        if (!node.closest('.slide.active .slide-body')) return null;
        const bar = document.getElementById('mobileBottomNav').getBoundingClientRect();
        return Math.round(bar.top - node.getBoundingClientRect().bottom);
      });
      if (position === null) continue;
      visible++;
      assert.ok(position >= 0, width + 'px 已选按钮被遮挡 ' + (-position));
    }
    assert.ok(visible > 0);
    assert.equal(await dock.evaluate(el => el.classList.contains('compact')),false);
  }
  assert.deepEqual(errors,[]);
  console.log('长页面阅读、短距离回滚、精简底栏点按和六种尺寸的焦点安全区通过');
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try { await verify(browser); }
  finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });

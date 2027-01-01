// 鼠标悬停或键盘移入临时展开。图钉记住选择，手机和大触屏可直接点按。
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function verify(browser) {
  let page = await browser.newPage({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});
  page.setDefaultTimeout(16000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https?:/, route => route.abort());
  await page.goto(url+'#about');

  const area = page.locator('.slide.active .slide-body');
  const scroll = top => area.evaluate((el,t) => { el.scrollTop = t; },top);
  const ready = () => page.waitForSelector('html:not(.starting):not(.first-surface)');
  await ready();
  await scroll(265);
  const position = await area.evaluate(el => el.scrollTop);
  assert.ok(position > 0);
  await page.tap('#sidebarOpen');
  await page.tap('#sidebarToggle');
  await page.waitForSelector('#navDrawer',{state:'hidden'});
  assert.equal(await area.evaluate(el => el.scrollTop),position);
  await scroll(441);
  await page.tap('#sidebarOpen');
  await page.tap('#siteNav a[href="#home"]');
  await page.waitForURL(url+'#home');
  await page.goBack();
  await page.waitForURL(url+'#about');
  await page.waitForSelector('.slide.active.profile');
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const [width,height] of [[320,540],[360,640],[375,667],[390,844],[414,915],[568,320],[600,360],[844,390]]) {
    await page.setViewportSize({width,height});
    await page.waitForSelector('.topbar #sidebarOpen:visible');
    await scroll(0);
    await page.focus('.topbar .section-search');
    let visible = 0;
    for (let i=0; i<21; i++) {
      await page.keyboard.press('Tab');
      const position = await page.evaluate(() => {
        const node = document.activeElement;
        if (!node.closest('.slide.active .slide-body')) return null;
        return Math.round(innerHeight - node.getBoundingClientRect().bottom);
      });
      if (position === null) continue;
      visible++;
      assert.ok(position >= 0, width + 'px 已选按钮被遮挡 ' + (-position));
    }
    assert.ok(visible > 0);
    await page.tap('#sidebarOpen');
    await page.waitForSelector('#navDrawer[open] .main-nav');
    const cells=await page.locator('#siteNav a,.side-quick button,.side-actions button').evaluateAll(ns=>ns.map(el=>{
      el.scrollIntoView({block:'nearest',behavior:'instant'});
      const r=el.getBoundingClientRect();
      return {label:el.innerText.trim(),width:r.width,height:r.height,
        hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
    }));
    assert.equal(cells.length,15);
    for (const cell of cells) {
      assert.ok(cell.label && cell.hit && cell.width>=44 && cell.height>=44, JSON.stringify([width,height,cell]));
    }
    await page.keyboard.press('Escape');
    await page.waitForSelector('#sidebarOpen:focus');
  }
  await page.setViewportSize({width:1366,height:768});
  await page.waitForSelector('body > .sidebar');
  assert.equal(await page.locator('.side-quick button:visible').count(),4,'大触屏也不需要悬停');
  await page.close();

  // 首次使用直接展示完整导航，用户可以切换到悬停展开。
  page=await browser.newPage({viewport:{width:1366,height:768},locale:'zh-CN',reducedMotion:'reduce'});
  page.setDefaultTimeout(18000);
  page.on('pageerror', e=>errors.push(e.message));
  await page.route(/^https?:/, route=>route.abort());
  await page.goto(url+'#home');await ready();
  const rect=selector=>page.locator(selector).boundingBox();
  const leave=()=>page.mouse.move(1060,15);
  const enter=()=>page.hover('#siteNav a[href="#about"]');
  assert.equal(await page.locator('#siteNav a span:visible').count(),8);
  assert.equal(await page.getAttribute('#sidebarToggle','aria-pressed'),'true');
  await page.click('#sidebarToggle');
  await leave();
  await page.waitForSelector('html[data-rail] #sidebar:not([data-peek])');
  const original=await rect('#sidebar');
  const deck=await rect('#deck');
  const row=await rect('#siteNav a[href="#tools"]');
  assert.ok(original.width>=44 && original.x>=0 && original.y>=0 && original.y+original.height<=768);
  assert.equal(await page.locator('#siteNav a:visible').count(),8);
  assert.equal(await page.locator('#siteNav a span:visible').count(),0);
  await enter();
  const expanded=await rect('#sidebar');
  assert.ok(expanded.width>original.width);
  assert.equal(await page.locator('.side-quick button:visible').count(),4);
  assert.equal(await page.locator('#siteNav a span:visible').count(),8);
  const shifted = await rect('#deck');
  assert.deepEqual(shifted,deck,'临时查看标签时保持原来的正文宽度和位置');
  assert.ok(expanded.width>deck.x && expanded.width<deck.width/3);
  assert.equal((await rect('#siteNav a[href="#tools"]')).y,row.y);
  await leave();
  assert.deepEqual(await rect('#sidebar'),original,'移出后收起');
  await page.reload(); await ready();
  await page.keyboard.press('Tab');
  await page.waitForSelector('#sideDirectory:focus');
  assert.equal((await rect('#sidebar')).width,expanded.width);
  await page.click('#sidebarToggle');
  await leave();
  assert.equal(await page.getAttribute('#sidebarToggle','aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>localStorage.site_sidebar),'full');
  assert.equal((await rect('#sidebar')).width,expanded.width);
  assert.ok((await rect('#deck')).x >= expanded.x+expanded.width-1);
  await page.reload(); await ready();
  assert.equal(await page.locator('html[data-rail]').count(),0);
  assert.equal(await page.locator('#siteNav a span:visible').count(),8);
  await page.click('#siteNav a[href="#tools"]');await page.waitForURL(url+'#tools');
  await page.click('#appearanceButton');await page.waitForSelector('[data-pane=appearance]:visible');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#appearanceButton:focus');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForFunction(()=>!motionQuery.matches);
  await enter();
  await page.click('#sidebarToggle');
  await leave(); await enter();
  assert.ok(await page.locator('#siteNav a.active span').evaluate(n=>
    n.getAnimations().some(a=>a.animationName==='side-label')), '展开时播放标签动效');
  assert.equal(await page.locator('#deck').evaluate(n=>n.getAnimations().length),0,'切换侧栏不应缩放正文');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>motionQuery.matches && !document.getElementById('deck').getAnimations().length);
  await leave();
  assert.equal(await page.evaluate(()=>document.getElementById('deck').getAnimations().length),0);
  assert.equal(await page.evaluate(()=>localStorage.site_sidebar),'compact');
  await page.reload();await ready();
  assert.equal((await rect('#sidebar')).width,original.width);
  assert.deepEqual(await rect('#deck'),deck);
  assert.equal(await page.getByRole('link',{name:'留言板',exact:true}).count(),1);
  assert.equal(await page.getByRole('button',{name:'其他',exact:true}).count(),1);
  await page.close();
  assert.deepEqual(errors,[]);
  console.log('长页阅读、桌面展开和收起、跨屏保持和八种尺寸的焦点安全区通过');
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try { await verify(browser); }
  finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });

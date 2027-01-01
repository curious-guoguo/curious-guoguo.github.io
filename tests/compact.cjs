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
      const r=el.getBoundingClientRect();
      return {label:el.innerText.trim(),width:r.width,height:r.height,top:r.top,bottom:r.bottom};
    }));
    assert.equal(cells.length,15);
    assert.ok(await page.locator('.side-scroll').evaluate(el=>el.scrollHeight<=el.clientHeight+1),
      width+'×'+height+' 侧栏需要额外滚动');
    for (const cell of cells) {
      assert.ok(cell.label && cell.width>=44 && cell.height>=44, JSON.stringify(cell));
      if (height >= 560 || width>=530) assert.ok(cell.top>=0 && cell.bottom<=height,JSON.stringify([width,cell]));
    }
    await page.keyboard.press('Escape');
    await page.waitForSelector('#sidebarOpen:focus');
  }
  await page.setViewportSize({width:1366,height:768});
  await page.waitForSelector('body > .sidebar');
  assert.equal(await page.locator('.side-quick button:visible').count(),4,'大触屏也不需要悬停');
  await page.close();

  // 从手机切换到有鼠标的浏览器。展开后要完整露出正文且不改变图标的纵坐标。
  page=await browser.newPage({viewport:{width:1366,height:768},locale:'zh-CN',reducedMotion:'reduce'});
  page.setDefaultTimeout(18000);
  page.on('pageerror', e=>errors.push(e.message));
  await page.route(/^https?:/, route=>route.abort());
  await page.goto(url+'#home');await ready();
  const rect=selector=>page.locator(selector).boundingBox();
  const leave=()=>page.mouse.move(1060,15);
  const enter=()=>page.hover('#siteNav a[href="#about"]');
  const original=await rect('#sidebar');
  const deck=await rect('#deck');
  const row=await rect('#siteNav a[href="#tools"]');
  assert.equal(original.width,66);
  assert.ok(original.x>=12 && original.y>=10 && Math.abs(original.y*2+original.height-768)<1);
  assert.equal(await page.locator('#siteNav a:visible').count(),8);
  assert.equal(await page.locator('#siteNav a span:visible').count(),0);
  await enter();
  const expanded=await rect('#sidebar');
  assert.ok(expanded.width>200);
  assert.equal(await page.locator('.side-quick button:visible').count(),4);
  assert.equal(await page.locator('#siteNav a span:visible').count(),8);
  const shifted = await rect('#deck');
  assert.ok(shifted.x >= expanded.x+expanded.width-1, '临时展开不挡住站名或卡片');
  assert.ok(Math.abs(shifted.width+shifted.x - deck.x-deck.width)<1);
  assert.ok((await rect('.grad')).x>expanded.x+expanded.width);
  assert.equal((await rect('#siteNav a[href="#tools"]')).y,row.y);
  await leave();
  assert.deepEqual(await rect('#sidebar'),original,'移出后收起');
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
  const spring=await page.evaluate(async()=>{
    const side=document.getElementById('sidebar');
    const deck=document.getElementById('deck');
    const measure=()=>{
      const r=deck.getBoundingClientRect();
      return [r.left,r.right-innerWidth];
    };
    async function sample(ms) {
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      const run=deck.getAnimations().find(a=>a.effect.getTiming().duration===380);
      if(!run)throw new Error('侧栏变化时正文没有随动');
      run.pause();run.currentTime=ms;
      return measure();
    }
    const start=measure();
    side.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'}));
    const middle=await sample(70);
    side.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
    const restart=await sample(0);
    const end=await sample(380);
    return {start,middle,restart,end};
  });
  assert.ok(spring.middle[0]<spring.start[0]);
  assert.ok(Math.abs(spring.restart[0]-spring.middle[0])<1);
  assert.ok(Math.abs(spring.end[0]-spring.start[0])<1);
  for (const [,gap] of Object.values(spring)) assert.ok(Math.abs(gap)<1, JSON.stringify(spring));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>motionQuery.matches && !document.getElementById('deck').getAnimations().length);
  await leave();
  assert.equal(await page.evaluate(()=>document.getElementById('deck').getAnimations().length),0);
  assert.equal(await page.evaluate(()=>localStorage.site_sidebar),'compact');
  await page.reload();await ready();
  assert.equal((await rect('#sidebar')).width,66);
  assert.deepEqual(await rect('#deck'),deck);
  assert.equal(await page.getByRole('link',{name:'留言板',exact:true}).count(),1);
  assert.equal(await page.getByRole('button',{name:'其他',exact:true}).count(),1);
  await page.close();
  assert.deepEqual(errors,[]);
  console.log('长页阅读、桌面连续收放与正文对齐、跨屏保持和八种尺寸的焦点安全区通过');
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try { await verify(browser); }
  finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });

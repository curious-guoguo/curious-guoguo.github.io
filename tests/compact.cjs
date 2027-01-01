// 常驻侧栏可收起并记住选择，手机从同一份页面列表切换。
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function verify(browser) {
  const page = await browser.newPage({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});
  page.setDefaultTimeout(16000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https?:/, route => route.abort());
  await page.goto(url+'#about');

  const side = page.locator('#sidebar');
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
    assert.equal(cells.length,14);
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
  const initial = await side.boundingBox();
  const before = await page.locator('#deck').boundingBox();
  assert.ok(before.x>=initial.x+initial.width);
  await page.click('#sidebarToggle');
  await page.waitForSelector('html[data-rail]');
  const compact = await side.boundingBox();
  assert.ok(compact.width < initial.width/2 && compact.width>=56);
  assert.ok((await page.locator('#deck').boundingBox()).width > before.width+100);
  assert.equal(await page.getAttribute('#sidebarToggle','aria-expanded'),'false');
  assert.equal(await page.locator('#siteNav a:visible,.side-quick button:visible,.side-actions button:visible').count(),14);
  assert.equal(await page.getByRole('link',{name:'留言板',exact:true}).count(),1);
  assert.equal(await page.getByRole('button',{name:'其他',exact:true}).count(),1);
  await page.reload(); await ready();
  assert.ok(await page.locator('html[data-rail]').count());
  await page.click('#siteNav a[href="#tools"]');
  await page.waitForURL(url+'#tools');
  await page.click('#appearanceButton');
  await page.waitForSelector('[data-pane=appearance]:visible');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#appearanceButton:focus');
  await page.setViewportSize({width:390,height:844});
  await page.tap('#sidebarOpen');
  assert.equal(await page.locator('#siteNav a span:visible').count(),8);
  await page.setViewportSize({width:1280,height:720});
  await page.waitForSelector('body > .sidebar');
  assert.equal(await page.locator('#siteNav a span:visible').count(),0);
  await page.click('#sidebarToggle');
  assert.equal(await page.getAttribute('#sidebarToggle','aria-expanded'),'true');
  assert.equal(await page.locator('#siteNav a span:visible').count(),8);
  await page.reload(); await ready();
  assert.equal(await page.locator('html[data-rail]').count(),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForFunction(()=>!motionQuery.matches);
  const spring = await page.evaluate(() => {
    const toggle = document.getElementById('sidebarToggle');
    const side = document.getElementById('sidebar');
    const deck = document.getElementById('deck');
    const measure = () => {
      const a = side.getBoundingClientRect(), b = deck.getBoundingClientRect();
      return [a.width,b.left-a.right,b.right-innerWidth];
    };
    const sample = ms => {
      for (const el of [side,deck]) {
        const run = el.getAnimations().find(a=>a.effect.getTiming().duration>1);
        if (!run) throw new Error(el.id+' 未随侧栏移动');
        run.pause();
        run.currentTime = ms;
      }
      return measure();
    };
    const start = measure();
    toggle.click();
    const middle = sample(70);
    toggle.click();
    const restart = sample(0);
    const end = sample(370);
    return {start,middle,restart,end};
  });
  assert.ok(spring.middle[0] > 78 && spring.middle[0] < spring.start[0]);
  assert.ok(Math.abs(spring.restart[0]-spring.middle[0])<1);
  assert.ok(Math.abs(spring.end[0]-spring.start[0])<1);
  for (const [,gap,end] of Object.values(spring)) {
    assert.ok(Math.abs(gap)<1 && Math.abs(end)<1, JSON.stringify(spring));
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>motionQuery.matches && !document.getElementById('deck').getAnimations().length);
  assert.equal(await page.evaluate(()=>{
    document.getElementById('sidebarToggle').click();
    return document.getElementById('deck').getAnimations().length;
  }),0,'切回减少动态效果后直接切换侧栏');
  assert.deepEqual(errors,[]);
  console.log('长页阅读、桌面连续收放与正文对齐、跨屏保持和八种尺寸的焦点安全区通过');
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try { await verify(browser); }
  finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });

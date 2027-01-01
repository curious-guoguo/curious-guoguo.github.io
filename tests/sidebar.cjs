// 从折叠侧栏直接操作，包含鼠标刚移入便点击的情况。手机只用轻触。
const assert = require('node:assert/strict');
const engines = require('playwright');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const site = pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const panes = ['settings','appearance','other'];
const pane = name => '#settingsMenu[open][data-pane-name="'+name+'"]';
const quick = name => name==='library'?'#sideArticles':'#sidebar .quick-link[data-feature="'+name+'"]';
const trigger = name => '#sidebar [data-open-pane="'+name+'"]';
async function verify(browser,touch) {
  const p = await browser.newPage({
    viewport:touch?{width:390,height:844}:{width:1280,height:720},
    isMobile:touch,hasTouch:touch,locale:'zh-CN',serviceWorkers:'block',
    reducedMotion:touch?'reduce':'no-preference'
  });
  p.setDefaultTimeout(18000);
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/i,r=>r.abort());
  await p.addInitScript(()=>{ localStorage.site_lang='zh'; localStorage.site_return_notice='off'; localStorage.site_sidebar='compact'; });
  const wait = selector=>p.waitForSelector(selector);
  const idle = ()=>p.waitForSelector('dialog[open]',{state:'detached'});
  const use = s=>touch?p.tap(s):p.click(s);
  const press = k=>p.keyboard.press(k);
  const selected = async s=>{
    await wait(s+'[aria-expanded=true]');
    assert.equal(await p.locator('#sidebar :is(.side-head,.side-scroll) [aria-expanded=true]').count(),1,s);
  };
  const switchPane = async name=>{
    await use(trigger(name)); await wait(pane(name));
    await selected(trigger(name));
    assert.equal(await p.locator('dialog[data-docked][open]').count(),1);
    assert.equal(await p.locator('dialog:modal').count(),Number(touch));
    assert.equal(await p.locator('#siteNav a:visible').count(),touch?0:8);
  };
  await p.goto(site+'#home');
  await wait('html:not(.starting):not(.first-surface) #islandKey');
  if (!touch) {
    // 直接点折叠态图标的中心，不能依赖 Playwright 等待悬停动画结束。
    await p.mouse.move(1100,20);
    const rect = await p.locator('#sideGuide').boundingBox();
    assert.ok(await p.locator('#siteNav a span').evaluateAll(ns=>ns.every(n=>getComputedStyle(n).opacity==='0')));
    assert.ok(rect.width>=44 && rect.height>=34);
    await p.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2);
    await wait('#cabin[data-docked][open][data-page=guide] #guideInput');
    await selected('#sideGuide');
    assert.equal(await p.locator('#cabinBack:visible').count(),0);
    for (const name of panes) await switchPane(name);
    assert.equal(await p.locator('#allSections,#sideDirectory,.cabin-grid').count(),0);
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(()=>motionQuery.matches);
    await use('.side-search');
    await wait('#polishSearchDialog[open][data-docked]');
    await selected('.side-search');
    await p.fill('.ps-input','致谢');
    await use('.ps-item[data-local="cabin/credits"]');
    await wait('#cabin[open][data-docked][data-page=credits]');
    await selected(trigger('other'));
    assert.ok(await p.isHidden('#cabinBack'));
    await switchPane('other'); await use('#settingsMenu [data-feature=roadmap]');
    await use('#cabinBack'); await selected(trigger('other'));
    await wait('#settingsMenu [data-feature=roadmap]:focus');
    for(const name of ['favorites','library','guide','search']) {
      const action = name==='search'?'.side-search':quick(name);
      const panel = name==='search'?'#polishSearchDialog':'#cabin[data-page="'+name+'"]';
      await use(action);
      if(name==='library') await use('#readerSections [data-article=library]');
      await wait(panel+'[open][data-docked]');
      await selected(action);
      assert.equal(await p.locator('dialog[open]').count(),1,name);
      assert.equal(await p.locator('dialog:modal').count(),0);
      assert.ok(await p.locator(panel).evaluate(n=>{
        const box=n.getBoundingClientRect(),rail=document.getElementById('sidebar').getBoundingClientRect();
        return box.left>=rail.right && box.right<=innerWidth+1 && box.top>=-1 && box.bottom<=innerHeight+1;
      }),name);
    }
    await use(quick('favorites'));
    await use(quick('favorites')); await idle();
    await use(quick('guide')); await wait('#guideInput:focus');
    await p.mouse.move(500,300); await press('Escape'); await idle();
    await wait(quick('guide')+':focus');
    await press('/'); await wait('#polishSearchDialog[open][data-docked]');
    await press('Control+k'); await idle();
    await switchPane('settings'); await press('Control+k');
    await wait('#polishSearchDialog[open][data-docked]');
    await use('#siteNav [href="#tools"]'); await p.waitForURL(site+'#tools'); await idle();
    await switchPane('appearance'); await press('4');
    await p.waitForURL(site+'#about'); await idle();
    await switchPane('other'); await p.mouse.click(710,8);
    assert.equal(await p.isVisible(pane('other')),true,'页面不能因为误触空白处而消失');
    await use('#settingsClose'); await idle();
    assert.equal(await p.getAttribute('#siteNav [aria-current]','href'),'#about');
    await use('#siteNav [href="#home"]'); await p.waitForURL(site+'#home');
    await p.mouse.move(800,100); await p.waitForSelector('#sidebar:not([data-peek])');
    await p.emulateMedia({reducedMotion:'reduce'});
    // 问候和时间始终是普通文本。
    const clock = p.locator('#islandKey');
    await clock.hover();
    const box = await clock.boundingBox();
    await p.mouse.down();
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    assert.equal((await clock.boundingBox()).x,box.x);
    await p.mouse.up();
    await idle();
    assert.ok(await clock.evaluate(n=>n.tagName==='DIV'&&n.tabIndex<0&&!n.hasAttribute('aria-haspopup')));
  } else {
    for (const [width,height] of [[390,844],[320,568],[568,320]]) {
      await p.setViewportSize({width,height});
      await use('#sidebarOpen'); await wait('#navDrawer:modal');
      for(const name of panes) await switchPane(name);
      await use('#settingsBack');
      await wait('#navDrawer:modal #siteNav');
      assert.equal(await p.locator('dialog[open]').count(),1);
      assert.equal(await p.locator('.side-scroll :is(a,button):visible').count(),15);
      const key = width===320?'about':'tools';
      await use('#siteNav [href="#'+key+'"]'); await p.waitForURL(site+'#'+key); await idle();
      await use('#sidebarOpen'); await switchPane('appearance');
      await use('#settingsClose'); await idle();
      assert.equal(await p.getAttribute('#sidebarOpen','aria-expanded'),'false');
    }
  }
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  for (const name of process.argv.length>2?process.argv.slice(2):['chromium']) {
    const b=await engines[name].launch(name==='chromium'?{channel:'chrome'}:{});
    try { for(const touch of [false,true]) await verify(b,touch); }
    finally { await b.close(); }
    console.log(name,'浮动图标、连续切换、快捷键、焦点返回和手机侧栏通过');
  }
})().catch(e=>{console.error(e);process.exitCode=1});

// 用实际命中位置检测遮挡。面板在屏幕内并不能保证底部按钮能点到。
const { strict: assert } = require('node:assert');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const engines = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function check(browser, engine) {
  const p = await browser.newPage({hasTouch:true,viewport:{width:568,height:320},reducedMotion:'reduce'});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{
    localStorage.site_glass='full';
    localStorage.site_lang='zh';
    Object.defineProperty(navigator,'clipboard',{value:{async writeText(text){
      if (window.blockCopy) throw Error('no clipboard');
      window.testCopy = text;
    }}});
    document.execCommand=()=>false;
  });
  const hit = selector => p.locator(selector).evaluate(el=>{
    const r=el.getBoundingClientRect();
    return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth &&
      [.18,.5,.82].every(x=>el.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*.5)));
  });
  await p.goto(url+'#home');
  await p.waitForSelector('html:not(.starting):not(.first-surface)');
  for(const [w,h] of [[568,320],[640,360],[740,344],[320,568]]){
    await p.setViewportSize({width:w,height:h});
    await p.tap('#sidebarOpen');
    await p.tap('#featureMenu');
    await p.locator('.settings-scroll').evaluate(el=>el.scrollTop=el.scrollHeight);
    const copy = '#settingsMenu .page-copy';
    assert.ok(await hit(copy),'复制入口被遮挡 '+w+' × '+h);
    await p.tap(copy);
    await p.waitForFunction(()=>window.testCopy==='https://curious-guoguo.github.io/#home');
    assert.equal(await p.locator('#sidebarOpen').getAttribute('aria-expanded'),'true');
    await p.evaluate(()=>{window.testCopy='';window.blockCopy=true;});
    await p.tap(copy);
    const manual = '#settingsMenu .page-manual input';
    await p.waitForSelector(manual+':focus');
    assert.ok(await hit(manual),'手动复制框被遮挡 '+w+' × '+h);
    await p.evaluate(()=>{window.blockCopy=false;});
    await p.keyboard.press('Escape');
  }
  for(const lang of ['zh','fr','ko','en','ja','zh-TW']){
    await p.evaluate(language=>applyLanguage(language),lang);
    for (const [width,height] of [[320,568],[568,320]]) {
      await p.setViewportSize({width,height});
      const trigger = p.locator('.credits summary');
      await trigger.scrollIntoViewIfNeeded();
      await trigger.tap();
      const notes = p.locator('.credit-notes');
      await notes.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      const r=await notes.boundingBox();
      assert.ok(r && r.x>=0 && r.x+r.width<=width+1 && r.y>=0 && r.y+r.height<=height+1,lang+' '+JSON.stringify(r));
      const links=notes.locator('a');
      assert.equal(await links.count(),3);
      for (const link of await links.all()) {
        await link.scrollIntoViewIfNeeded();
        assert.ok(await link.evaluate(el=>{
          const b=el.getClientRects()[0];
          return el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
        }),lang+' 致谢链接被挡住');
      }
      await p.keyboard.press('Escape');
    }
  }
  // 有些浏览器在横竖屏切换后才发送媒体查询事件，等待页面完成布局再操作。
  await p.tap('#sidebarOpen');
  await p.tap('#appearanceButton');
  await p.waitForSelector('#settingsMenu[open] [data-paper]');
  assert.ok(await p.locator('#settingsMenu').evaluate(d=>!d.matches(':modal') && d.closest('#navDrawer').matches(':modal')));
  await p.setViewportSize({width:844,height:390});
  await p.tap('#settingsClose');
  await p.tap('#sidebarOpen');
  assert.equal(await p.locator('#siteNav a:visible').count(),8);
  await p.setViewportSize({width:1024,height:570});
  await p.waitForFunction(()=>!document.querySelector('#navDrawer').open && document.querySelector('body > #sidebar'));
  await p.tap('#siteNav [href="#links"]');
  await p.waitForFunction(()=>location.hash==='#links');
  assert.deepEqual(errors,[]);
  console.log(engine,'其他面板的复制和手动选择、窄屏换行和六种语言的致谢链接均能操作');
  await p.close();
}

(async()=>{
  const requested=process.argv.slice(2);
  for(const engine of requested.length?requested:['chromium']){
    const browser=await engines[engine].launch({headless:true,...(engine==='chromium'?{channel:'chrome'}:{})});
    try { await check(browser,engine); } finally { await browser.close(); }
  }
})().catch(e=>{ console.error(e);process.exitCode=1; });

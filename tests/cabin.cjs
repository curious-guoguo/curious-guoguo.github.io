// 测试回访、消息计数与阅读状态，不访问外部服务。
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const engines = require('playwright');
const home = pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function check(b, engine) {
  const p = await b.newPage({ viewport: {width:1360,height:840}, reducedMotion:'no-preference' });
  p.setDefaultTimeout(16000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  const ready = () => p.waitForSelector('html:not(.starting) #islandKey:enabled');
  await p.goto(home+'#home'); await ready();
  const versions = await p.evaluate(()=>SITE_DATA.releases.map(r=>r.version));
  assert.equal(await p.evaluate(()=>localStorage.site_seen_version), versions[0]);
  assert.ok(await p.isHidden('.island-count'));
  await p.evaluate(v=>localStorage.site_seen_version=v,versions[3]);
  await p.reload(); await ready();
  await p.waitForSelector('.cabin-island.show .island-view');
  assert.equal(await p.innerText('.island-message'),'你回来啦！我攒了 3 条新消息。');
  for (const width of [1360,390,320]) {
    await p.setViewportSize({width,height:width>768?840:720});
    const clear=await p.evaluate(()=>{
      const r=s=>document.querySelector(s).getBoundingClientRect();
      const note=r('.cabin-island');
      return note.left>=0 && note.right<=innerWidth &&
        ['.mobile-bottom-nav','#sidebar','#askG','#islandKey','.hero-title'].every(s=>{
          const b=r(s);
          return b.right<=note.left+1||b.bottom<=note.top+1||b.left>=note.right-1||b.top>=note.bottom-1;
        });
    });
    assert.ok(clear,'更新提醒不能遮住导航、问小 G 或时钟 '+width);
    if(width<=390) {
      await p.setViewportSize({width,height:844});
      assert.ok(await p.evaluate(()=>{
        const clock=document.getElementById('islandKey').getBoundingClientRect();
        const update=document.querySelector('.cabin-island').getBoundingClientRect();
        return update.left>clock.right && update.top<clock.bottom;
      }),'回访提醒与时钟同行 '+width);
    }
  }
  await p.setViewportSize({width:1360,height:840});
  await p.click('.island-hide');
  assert.equal(await p.innerText('.island-count'),'3');
  await p.reload(); await ready(); await p.waitForTimeout(1200);
  assert.equal(await p.locator('.cabin-island.show').count(),0);
  await p.click('#islandKey'); await p.waitForSelector('#cabin[open]');
  assert.equal(await p.locator('.cabin-news strong').count(),3);
  await p.click('.cabin-news'); await p.waitForSelector('#releaseDialog[open]');
  assert.equal(await p.evaluate(()=>localStorage.site_seen_version),versions[0]);
  await p.keyboard.press('Escape'); await p.waitForSelector('.island-count',{state:'hidden'});
  await p.click('#islandKey'); await p.click('#cabinReminder');
  assert.equal(await p.getAttribute('#cabinReminder','aria-checked'),'false');
  await p.evaluate(v=>{localStorage.site_seen_version=v;localStorage.removeItem('site_prompted_version')},versions[1]);
  await p.reload(); await ready(); await p.waitForTimeout(1200);
  assert.equal(await p.locator('.cabin-island.show').count(),0);
  assert.equal(await p.innerText('.island-count'),'1');
  await p.emulateMedia({reducedMotion:'reduce'});
  for (const lang of ['zh','fr','ko','en','ja','zh-TW']) {
    await p.evaluate(l=>applyLanguage(l),lang);
    for (const [width,height] of [[320,568],[568,320],[390,844]]) {
      await p.setViewportSize({width,height});
      await p.click('#islandKey');await p.waitForSelector('#cabin[open]');
      const fit = await p.evaluate(()=>{
        const el=document.querySelector('#cabinBody'),r=document.getElementById('cabin').getBoundingClientRect();
        const pill=document.querySelector('.mobile-bottom-nav').getBoundingClientRect();
        return [el.scrollWidth-el.clientWidth, r.x===0, Math.abs(r.y)<1, r.bottom<=pill.top && r.bottom>=pill.top-24, Math.abs(r.right-innerWidth)<1];
      });
      assert.deepEqual(fit,[0,true,true,true,true],lang+' '+width+' '+JSON.stringify(fit));
      await p.keyboard.press('Escape');
    }
  }
  await p.evaluate(()=>{applyLanguage('zh'); Search.open('灵动岛')});
  await p.click('[data-local="cabin"]');
  await p.waitForSelector('#cabin[open]');
  await p.keyboard.press('Escape');
  await p.evaluate(()=>toast('ok'));
  await p.waitForSelector('.toast.show');
  assert.equal(await p.innerText('.island-message'),'ok');
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(engine,'回访、关闭提醒、3 条消息、读后清零、六语横竖屏和搜索通过');
}
(async()=>{
  for(const engine of process.argv.length>2?process.argv.slice(2):['chromium']){
    const b=await engines[engine].launch(engine==='chromium'?{channel:'chrome'}:{});
    try{await check(b,engine)}finally{await b.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});

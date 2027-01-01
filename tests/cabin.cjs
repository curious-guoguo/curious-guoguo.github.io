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
  const ready = () => p.waitForSelector('html:not(.starting):not(.first-surface) #islandKey');
  await p.goto(home+'#home'); await ready();
  const versions = await p.evaluate(()=>SITE_DATA.releases.map(r=>r.version));
  assert.equal(await p.evaluate(()=>localStorage.site_seen_version), versions[0]);
  const open = async () => {
    if (p.viewportSize().width<=960) await p.click('#sidebarOpen');
    await p.click('#featureMenu');
    await p.waitForSelector('#settingsMenu[open] [data-pane=other] #settingsReminder');
  };
  const close = async () => {
    await p.keyboard.press('Escape');
    await p.waitForSelector('dialog[open]',{state:'detached'});
  };
  const log='.other-features [data-feature=releases]';
  assert.ok(await p.isHidden('.version-count'));
  await p.evaluate(v=>localStorage.site_seen_version=v,versions[3]);
  await p.reload(); await ready(); await p.waitForTimeout(1350);
  assert.equal(await p.locator('.cabin-island.show,#islandKey [class^=island],.greeting-line button').count(),0);
  assert.ok(await p.locator('#islandKey').evaluate(el=>!el.getAttribute('data-hint')&&!el.getAttribute('role')&&el.tabIndex<0));
  await p.click('#islandKey');
  assert.equal(await p.locator('dialog[open]').count(),0);
  await open();
  assert.equal(await p.innerText(log+' .version-count'),'3');
  assert.equal(await p.locator('#settingsReminder').count(),1);
  await p.click('#settingsReminder'); assert.equal(await p.evaluate(()=>localStorage.site_return_notice),'off');
  assert.ok(await p.isHidden(log+' .version-count'));
  await close();await p.reload();await ready();await open();
  assert.ok(await p.isHidden(log+' .version-count'));
  assert.equal(await p.getAttribute('#settingsReminder','aria-checked'),'false');
  await p.click('#settingsReminder');
  assert.equal(await p.innerText(log+' .version-count'),'3');
  await p.click(log); await p.waitForSelector('#releaseDialog[open]');
  assert.equal(await p.evaluate(()=>localStorage.site_seen_version),versions[0]);
  await close();await open();assert.ok(await p.isHidden('.version-count'));await close();
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.evaluate(v=>localStorage.site_seen_version=v,versions[1]);
  await p.reload();await ready();
  for (const lang of ['zh','zh-TW','en','ko','fr','ja']) {
    await p.evaluate(l=>applyLanguage(l),lang);
    for(const [width,height] of [[320,568],[568,320],[390,844]]) {
      await p.setViewportSize({width,height});
      await open();
      assert.equal(await p.innerText(log+' .version-count'),'1');
      const fit=await p.locator('#settingsMenu').evaluate(el=>
        [...el.querySelectorAll('[data-pane=other] button, .settings-scroll')].every(n=>n.scrollWidth<=n.clientWidth+1));
      assert.ok(fit,lang+' '+width);
      await close();
    }
  }
  await p.evaluate(()=>{applyLanguage('zh'); Search.open('版本提醒')});
  await p.click('[data-local="reminder"]');
  await p.waitForSelector('#settingsMenu[open] [data-pane=other] #settingsReminder:focus');
  await close();
  await p.evaluate(()=>toast('ok'));
  await p.waitForSelector('.toast.show');
  assert.equal(await p.innerText('.island-message'),'ok');
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(engine,'问候与时间、其他里的版本提醒、读后清零、六语横竖屏、搜索通过');
}
(async()=>{
  for(const engine of process.argv.length>2?process.argv.slice(2):['chromium']){
    const b=await engines[engine].launch(engine==='chromium'?{channel:'chrome'}:{});
    try{await check(b,engine)}finally{await b.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});

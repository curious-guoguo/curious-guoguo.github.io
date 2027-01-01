const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path'),engines=require('playwright');
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function run(browser,engine) {
  const c=await browser.newContext({viewport:{width:390,height:640},hasTouch:true,reducedMotion:'reduce'});
  const p=await c.newPage(),err=[];
  p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(14000);
  await c.route(/^https?:/,r=>r.abort());
  const ready=()=>p.waitForSelector('html:not(.starting) #islandKey');
  const close=()=>p.keyboard.press('Escape');
  const open=async id=>{
    if (id==='library') return p.tap('#homeLibrary');
    await p.tap('#sidebarOpen'); await p.tap('#featureMenu');
    await p.tap('#settingsMenu [data-feature="'+id+'"]');
  };
  const ids=()=>p.locator('.note-link[data-recommended]').evaluateAll(els=>els.map(el=>el.dataset.id));
  await p.goto(url+'#home');await ready();
  await p.evaluate(()=>localStorage.site_reading_v1=JSON.stringify({
    draw:{percent:36,at:20},greeting:{percent:30,at:10},theme:{percent:100},
    search:{percent:100},fake:{percent:123,saved:true}}));
  await p.reload();await ready();
  const picks=await ids();assert.equal(picks[0],'draw');
  assert.deepEqual(picks.slice(1).sort(),['flight','orbit']);
  await p.tap('#shuffleNotes');const next=await ids();
  assert.equal(next[0],'draw');assert.equal(new Set([...picks,...next]).size,5);
  await p.tap('.note-link[data-id=draw]');
  const pos=await p.locator('.reader-body').evaluate(el=>el.scrollTop/(el.scrollHeight-el.clientHeight));
  assert.ok(pos>.34&&pos<.38,'resume '+pos);
  await p.click('.reading-actions button:first-child');
  const scroll=async v=>p.locator('.reader-body').evaluate((el,n)=>el.scrollTop=n*(el.scrollHeight-el.clientHeight),v);
  await scroll(.62);
  await p.waitForFunction(()=>JSON.parse(localStorage.site_reading_v1).draw.percent===62);
  await close();await p.waitForSelector('.reader',{state:'hidden'});
  await open('library');
  await p.tap('[data-filter=later]');
  assert.equal(await p.locator('.shelf-row').count(),1);
  await p.tap('.shelf-open');await p.waitForSelector('.reader[open]');
  await scroll(1);
  await p.waitForFunction(()=>JSON.parse(localStorage.site_reading_v1).draw.percent===100);
  await close();await p.waitForSelector('.reader',{state:'hidden'});
  await open('library');
  await p.tap('[data-filter=done]');
  assert.equal(await p.locator('.shelf-row').count(),3);
  await p.tap('.shelf-erase button');
  await p.tap('.shelf-erase button:last-child');
  assert.equal(await p.locator('.shelf-row').count(),0);
  await p.tap('[data-filter=later]');
  assert.equal(await p.locator('.shelf-row').count(),1);
  await p.tap('#cabinBody .cabin-switch');
  assert.equal(await p.evaluate(()=>localStorage.site_reading_auto),'off');
  await close(); await open('roadmap');
  assert.equal(await p.locator('.plan-step').count(),12);
  const live=await p.locator('.plan-step[data-state="0"] small').allTextContents();
  const planned=await p.locator('.plan-step[data-state="2"] small').allTextContents();
  assert.ok(live.includes('6.4.0')&&live.includes('6.2.0')&&!live.includes('6.3.0'));
  assert.deepEqual(planned.map(s=>s.split(' ').at(-1)),['6.2.0','6.3.0']);
  const hrefs=await p.locator('.plan-ideas a').evaluateAll(a=>a.map(x=>decodeURIComponent(x.href)));
  assert.ok(hrefs[0].endsWith('?template=feature.yml')&&hrefs[1].includes('label:enhancement'));
  await close();
  for(const lang of ['zh','fr','ko','en','ja','zh-TW']) {
    await p.evaluate(l=>applyLanguage(l),lang);
    for(const size of [{width:320,height:568},{width:568,height:320}]){
      await p.setViewportSize(size);
      for (const id of ['library','roadmap']) {
        await open(id);
        const overflow=await p.locator('#cabinBody').evaluate(el=>el.scrollWidth-el.clientWidth);
        assert.equal(overflow,0,id+' '+lang);await close();
      }
    }
  }
  await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}}));
  await p.goto(url+'?disabled#home');await ready();await open('library');
  await p.click('.shelf-row:first-child .shelf-star');await p.click('[data-filter=later]');
  assert.equal(await p.locator('.shelf-row').count(),1);
  assert.deepEqual(err,[]);
  await c.close();
  console.log(engine,'续读 + 未读推荐、收藏与本地进度、清除、禁用存储、路线图、六语小屏通过');
}
(async()=>{for(const engine of process.argv.length>2?process.argv.slice(2):['chromium']){
  const b=await engines[engine].launch(engine==='chromium'?{channel:'chrome'}:{});
  try{await run(b,engine)}finally{await b.close()}
}})().catch(e=>{console.error(e);process.exitCode=1});

// 在 file: 预览中检查连续追问、跨话题、六语触屏和快捷入口。
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url'),engines=require('playwright');
const home=pathToFileURL(path.resolve(__dirname,'../index.html')).href+'#home';
async function check(b,engine){
  const p=await b.newPage({viewport:{width:1300,height:800},hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(11000);
  const errors=[],calls=[];
  p.on('pageerror',err=>errors.push(err.message));
  await p.route(/^https?:/,r=>{calls.push(r.request().url());return r.abort()});
  await p.addInitScript(()=>{localStorage.site_lang='zh';localStorage.site_theme='light'});
  const button=key=>p.locator('.guide-toolbar [data-chat='+key+']');
  const last=()=>p.locator('.guide-turn').last();
  const options=key=>last().locator('[data-guide-action='+key+']');
  const titles=()=>options('hit').allTextContents();
  const reply=()=>last().locator('.guide-reply > p').first().innerText();
  const open=async()=>{await p.tap('#askG');await p.waitForSelector('#guideInput')};
  const close=async()=>{await p.keyboard.press('Escape');await p.waitForSelector('#cabin[open]',{state:'detached'})};
  const ask=async q=>{await p.fill('#guideInput',q);await p.press('#guideInput','Enter');assert.equal(await last().locator('.guide-question').textContent(),q)};
  await p.goto(home);await p.waitForSelector('html:not(.starting):not(.first-surface) #askG');
  await p.click('.hero-actions .ps-open');await p.fill('.ps-input','本地 AI');
  await p.click('.ps-item[data-local="guide-ai"]');
  await p.waitForSelector('#guideSetup button');
  assert.equal(await button('ai').getAttribute('aria-pressed'),'true');
  await button('guide').tap();
  await p.tap('.guide-starters [data-guide-action=prompt-images]');
  const images=await titles();
  assert.equal(images.length,3);assert.match(images[1],/Squoosh/);
  await ask('第二个呢？');assert.deepEqual(await titles(),[images[1]]);
  await ask('它能做什么？');assert.match(await reply(),/压缩/);
  await options('follow-next').tap();assert.deepEqual(await titles(),[images[2]]);
  await options('follow-previous').tap();assert.deepEqual(await titles(),[images[1]]);
  await ask('第十个');assert.match(await reply(),/只有 3 项/);
  await ask('推荐小游戏');assert.notDeepEqual(await titles(),images);
  await p.locator('[data-guide-action=follow-compare]').first().tap();
  assert.deepEqual(await titles(),images,'早先的比较按钮要记住原有的那组结果');
  const details=await reply();
  for(const item of images)assert.ok(details.includes(item.split(' · ')[0]));
  await ask('换一批');const more=await titles();
  assert.equal(more.length,3);assert.ok(more.every(x=>!images.includes(x)));
  await ask('第2个');assert.deepEqual(await titles(),[more[1]]);
  await ask('从头看');assert.deepEqual(await titles(),images);
  assert.equal(await p.locator('.guide-turn').count(),8);
  await ask('换主题');await ask('第三个呢');
  assert.equal(await p.evaluate(()=>localStorage.site_theme),'light');
  await options('dark').tap();assert.equal(await p.evaluate(()=>localStorage.site_theme),'dark');
  await ask('换壁纸');await ask('第二个');
  assert.notEqual(await p.evaluate(()=>localStorage.site_wallpaper),'aurora');
  await options('aurora').tap();assert.equal(await p.evaluate(()=>localStorage.site_wallpaper),'aurora');
  await ask('推荐一篇文章');
  const prior=await options('article').textContent();
  await ask('这篇讲什么？');assert.ok((await reply()).includes(prior));
  await ask('下一篇');assert.notEqual(await options('article').textContent(),prior);
  await ask('上一篇');assert.equal(await options('article').textContent(),prior);
  await button('reset').tap();assert.equal(await p.locator('.guide-turn').count(),0);
  await ask('第二个呢');assert.equal((await titles()).length,0);
  await ask('<img src=x onerror="window.bad=1">');
  assert.equal(await p.locator('.guide-turn img').count(),0);
  assert.ok(!await p.evaluate(()=>window.bad||JSON.stringify([localStorage,sessionStorage]).includes('window.bad')));
  await ask('本地 AI');await options('local-ai').tap();await p.waitForSelector('#guideSetup button');
  await close();
  const before=calls.length;
  for(const [lang,q] of [['zh','第二个呢？'],['zh-TW','第二個呢？'],['en','What about the second?'],['ja','2番目は？'],['ko','두 번째는?'],['fr','Et le deuxième ?']]){
    await p.evaluate(l=>applyLanguage(l),lang);
    await p.setViewportSize({width:320,height:568});await open();
    assert.equal(await p.locator('.guide-turn').count(),0);
    await p.tap('[data-guide-action=prompt-images]');
    const rows=await titles();assert.equal(rows.length,3,lang);
    await ask(q);assert.deepEqual(await titles(),[rows[1]],lang);
    await button('reset').tap();await p.tap('[data-guide-action=prompt-game]');
    assert.equal((await titles()).length,3,lang+' games');
    await button('ai').tap();await p.waitForSelector('#guideSetup button');
    for(const [width,height] of [[320,568],[568,320]]){
      await p.setViewportSize({width,height});
      const fit=await p.evaluate(async()=>{
        await new Promise(requestAnimationFrame);
        const ok=Array.from(document.querySelectorAll('#cabinBody,.guide-toolbar,.guide-setup,.model-actions'))
          .every(el=>el.scrollWidth<=el.clientWidth+1);
        const b=document.querySelector('#cabin').getBoundingClientRect();
        return ok&&b.top>=-1&&b.bottom<=innerHeight+1;
      });
      assert.ok(fit,lang+' '+width);
    }
    await close();
  }
  assert.equal(await p.evaluate(()=>typeof window.createGuideEngine),'undefined');
  assert.equal(calls.length,before);
  await p.goto(home.replace('#home','#local-ai'));
  await p.waitForSelector('#guideSetup button');
  assert.equal(new URL(p.url()).hash,'#home');
  assert.equal(await p.evaluate(()=>typeof window.createGuideEngine),'undefined');
  await close();
  await p.goto(home.replace('#home','#ask-g'));
  await p.waitForSelector('#guideInput');
  assert.equal(await button('guide').getAttribute('aria-pressed'),'true');
  assert.equal(new URL(p.url()).hash,'#home');
  assert.deepEqual(errors,[]);
  console.log(engine,'本地 AI 入口、站点追问、文章、设置确认、历史按钮与六语小屏通过');
  await p.close();
}
(async()=>{
  const names=process.argv.slice(2);
  for(const engine of names.length?names:['chromium']){
    const b=await engines[engine].launch(engine==='chromium'?{channel:'chrome'}:{});
    try{await check(b,engine)}finally{await b.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});

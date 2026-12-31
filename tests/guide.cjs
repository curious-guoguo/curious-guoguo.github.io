// 仅使用本机文件。问答、推荐、样式与搜索不应产生任何与问题有关的外部请求。
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url'),engines=require('playwright');
const home=pathToFileURL(path.resolve(__dirname,'../index.html')).href;

async function check(browser,engine) {
  const p=await browser.newPage({viewport:{width:1366,height:805},reducedMotion:'reduce'});
  const errors=[],remote=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(14000);
  await p.route(/^https?:/,r=>{remote.push(r.request().url());return r.abort()});
  await p.addInitScript(()=>{
    localStorage.site_theme='light';localStorage.site_glass='full';localStorage.site_lang='zh';
    localStorage.site_reading_v1=JSON.stringify({draw:{percent:43,at:50},theme:{percent:100,at:30}});
    window.cheers=0;
    document.addEventListener('probecelebration',()=>window.cheers++);
  });
  const ready=()=>p.waitForSelector('html:not(.starting):not(.first-surface) #askG');
  const open=async()=>{await p.click('#askG');await p.waitForSelector('#cabin[open][data-page=guide] #guideInput')};
  const close=async()=>{await p.keyboard.press('Escape');await p.waitForSelector('#cabin[open]',{state:'detached'})};
  const send=async s=>{
    await p.fill('#guideInput',s);await p.press('#guideInput','Enter');
    assert.equal(await p.locator('.guide-question').last().textContent(),s.slice(0,160).trim());
  };
  const action=id=>p.locator('.guide-turn').last().locator('[data-guide-action="'+id+'"]').first();
  await p.goto(home+'#home');await ready();
  await p.click('#islandKey');await p.click('[data-cabin=guide]');
  assert.equal(await p.innerText('#cabinTitle'),'问小 G');
  await p.click('[data-guide-action=prompt-resume]');
  assert.equal(await action('article').textContent(),await p.evaluate(()=>tx(SITE_DATA.notes.find(n=>n.id==='draw').text).title));
  await action('article').click();
  await p.waitForSelector('.reader[open]');assert.equal(new URL(p.url()).hash,'#note/draw');
  await p.keyboard.press('Escape');await p.waitForSelector('.reader[open]',{state:'detached'});
  await p.waitForURL(home+'#home');
  await open();
  const fresh=await p.evaluate(()=>SITE_DATA.notes.filter(n=>!Library.started(n.id)).map(n=>tx(n.text).title));
  const seen=new Set();
  for (let i=0;i<fresh.length;i++){
    if(i===0) await send('给我推荐一篇文章');
    else await action('prompt-next').click();
    const article=await action('article').textContent();
    assert.ok(fresh.includes(article),article);
    assert.ok(!seen.has(article),'unread recommendation repeated');
    seen.add(article);
  }
  assert.equal(seen.size,fresh.length);
  await send('不要切换深色主题');
  assert.equal(await p.evaluate(()=>localStorage.site_theme),'light');
  await action('dark').click();
  assert.equal(await p.evaluate(()=>localStorage.site_theme),'dark');
  await send('切换浅色');await action('light').click();
  assert.equal(await p.evaluate(()=>localStorage.site_theme),'light');
  assert.equal(await p.locator('.guide-options button[data-guide-action=light][aria-pressed=true]').count(),2);
  await send('换壁纸');await action('aurora').click();
  assert.equal(await p.evaluate(()=>localStorage.site_wallpaper),'aurora');
  await send('怎么调液态玻璃？');
  assert.match(await p.locator('.guide-reply').last().innerText(),/完整/);
  await action('controls').click();await p.waitForSelector('#cabin[data-page=controls]');
  await p.click('#cabinBack');await p.click('[data-cabin=guide]');
  assert.equal(await p.locator('.guide-turn').count(),0);
  await send('网站有多少个站点？');
  const totals=await p.evaluate(()=>SITE_ENTRIES.length);
  assert.ok((await p.locator('.guide-reply').last().innerText()).includes(String(totals)));
  assert.equal(await action('links').count(),1);
  await send('读者来稿怎么投稿？');assert.ok(await action('write').count());
  await send('我想报告一个 BUG');const url=new URL(await p.locator('.guide-turn a').getAttribute('href'));
  assert.equal(url.hostname,'github.com');assert.equal(url.searchParams.get('template'),'bug_report.yml');
  assert.equal(url.searchParams.get('version'),await p.evaluate(()=>SITE_DATA.version));
  const secret='zzPrivateTest <b>这段不出页面</b>';
  const before=remote.length;
  await send(secret);assert.equal(await p.locator('.guide-question b').count(),0);
  assert.equal(remote.length,before);assert.ok(await action('search').count());
  assert.ok(!await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]).includes('zzPrivateTest')));
  await close();await open();
  assert.ok(!(await p.innerText('#cabinBody')).includes('zzPrivateTest'));
  for(const [text,id] of [['时光机','machine'],['天气','sky'],['成就','badges'],['离线','space'],['阅读中心','library'],['路线图','roadmap'],['留言板','guestbook'],['更新日志','news'],['神秘文章','notes']]){
    await send(text);
    assert.equal(await action(id).count(),1,text);
  }
  assert.equal(await p.locator('.guide-turn').count(),8);
  await send('我有点无聊');await action('try').click();
  await p.waitForSelector('#cabin[open]',{state:'detached'});
  await p.click('#littleG',{clickCount:5});
  assert.equal(await p.evaluate(()=>cheers),1);
  await open();await send('帮我找一下 suziyue1227');
  assert.match(await action('hit').innerText(),/suziyue1227/);
  await action('hit').click();await p.waitForSelector('.card-highlight');
  assert.equal(new URL(p.url()).hash,'#links');
  assert.equal(await p.locator('.card-highlight').getAttribute('href'),'https://home.szysuziyue.com/');
  await p.click('#siteLogo');
  await p.click('.hero-actions .ps-open');await p.fill('.ps-input','问小 G');
  await p.click('.ps-item[data-local="cabin/guide"]');
  await p.waitForSelector('#cabin[open][data-page=guide]');
  await send('晚安');assert.match(await p.locator('.guide-reply').last().innerText(),/星星/);
  await close();
  for(const [lang,query] of [['zh','推荐一篇'],['zh-TW','推薦一篇文章'],['en','Recommend an article'],['ja','おすすめの記事'],['ko','글 추천해 줘'],['fr','Un article au hasard']]){
    await p.evaluate(l=>applyLanguage(l),lang);
    for(const [width,height] of [[320,568],[390,844],[568,320],[650,760],[1024,720],[1920,945]]){
      await p.setViewportSize({width,height});
      const overlap=await p.evaluate(async()=>{
        await new Promise(requestAnimationFrame);
        const launch=document.getElementById('askG'),robot=document.getElementById('littleG');
        const b=launch.getBoundingClientRect(),r=robot.getBoundingClientRect();
        return [b.x>=0&&b.right<=innerWidth+1,b.height<54,launch.scrollWidth<=launch.clientWidth+1,
          b.top >= r.bottom - 1 || b.left >= r.right - 1,
          robot.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height*.45)),
          launch.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))];
      });
      assert.ok(overlap.every(Boolean),[lang,width,...overlap].join(' '));
    }
    await p.setViewportSize({width:320,height:568});await open();await send(query);
    assert.ok(await action('article').count(),lang);
    await send('1'.repeat(160));
    for(const [width,height] of [[320,568],[568,320]]){
      await p.setViewportSize({width,height});
      const fits=await p.evaluate(async()=>{
        await new Promise(requestAnimationFrame);
        const q=s=>document.querySelector(s);
        const input=q('#guideInput').getBoundingClientRect(),dialog=q('#cabin').getBoundingClientRect();
        return [dialog.y>=0&&dialog.bottom<=innerHeight+1,input.y>0&&input.bottom<innerHeight,
          ...['#cabinBody','.guide-log','.guide-form'].map(s=>q(s).scrollWidth<=q(s).clientWidth+1)];
      });
      assert.ok(fits.every(Boolean),[lang,width,...fits].join(' '));
    }
    await close();
  }
  assert.deepEqual(errors,[]);
  console.log(engine,'小 G 的本地问答、历史清除、续读、未读推荐、彩蛋、主题、导航与六语布局通过');
  await p.close();
}
(async()=>{
  const names=process.argv.slice(2);
  for(const engine of names.length?names:['chromium']){
    const b=await engines[engine].launch(engine==='chromium'?{channel:'chrome'}:{});
    try{await check(b,engine)}finally{await b.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});

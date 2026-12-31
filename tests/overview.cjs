// 直接检查当前页面上的可见入口，不借助“更多”或“全部功能”查找。
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const file=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const pages=['home','guestbook','vote','about','arcade','tools','links','secret'];
const groups=[['guide','search','favorites','badges'],['library','notes','letters','write'],
  ['controls','layout','sky','space'],['machine','roadmap','releases']];
const nav='#siteNav a:visible, .nav-shortcuts a:visible';
const scope='.slide.active .section-directory';
const slugs=nodes=>nodes.map(n=>n.hash.slice(1)).sort();

async function verify(browser,mobile) {
  const page=await browser.newPage({
    viewport:mobile?{width:390,height:844}:{width:1280,height:720},
    locale:'zh-CN',isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'
  });
  const errors=[];
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  await page.addInitScript(()=>{localStorage.site_lang='zh';localStorage.site_glass='full'});
  const ready=()=>page.waitForSelector('html:not(.starting):not(.first-surface) .slide.active .directory-link');
  const use=async locator=> mobile?locator.tap():locator.click();
  const jump=async name=>{
    await use(page.locator('#siteNav a[href="#'+name+'"]:visible, .nav-shortcuts a[href="#'+name+'"]:visible'));
    await page.waitForURL(file+'#'+name);
  };
  await page.goto(file+'#home');
  await ready();
  if(mobile) {
    for(const [width,height] of [[320,568],[360,640],[375,667],[390,844]]) {
      await page.setViewportSize({width,height});
      const covered=await page.evaluate(()=>{
        const bottom=document.getElementById('mobileBottomNav').getBoundingClientRect().top;
        const selectors='.hero-actions button, .destination, #askG, #islandKey'+(innerHeight>=640?', .journal-tools button':'');
        return [...document.querySelectorAll(selectors)].filter(el=>{
          const r=el.getBoundingClientRect();
          return !r.width || r.bottom>bottom || !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }).map(b=>b.innerText);
      });
      assert.deepEqual(covered,[],width+'px 首屏入口被挡住 '+covered.join(' '));
    }
  }
  const expected=await page.evaluate(()=>SITE_DATA.notes.map(x=>x.id).sort());
  const visibleIds=()=>page.locator('.home.active #noteList .note-link:visible').evaluateAll(ns=>ns.map(n=>n.dataset.id).sort());
  for(const name of [...pages,'home']) {
    await jump(name);
    assert.deepEqual(await page.locator(nav).evaluateAll(slugs),pages.slice().sort(),name);
    assert.equal(await page.locator('#siteNav a[aria-current]:visible, .nav-shortcuts a[aria-current]:visible').count(),1);
    assert.deepEqual(await page.locator(scope+' .directory-group:visible').evaluateAll(ns=>ns.map(n=>
      [...n.querySelectorAll('button')].filter(b=>b.offsetHeight&&b.innerText.trim()).map(b=>b.dataset.feature))),groups,name);
    assert.equal(await page.locator('dialog[open], .mobile-bottom-nav.expanded').count(),0,name);
    if(name==='home')assert.deepEqual(await visibleIds(),expected);
    if(['arcade','tools','links'].includes(name)){
      const items=await page.evaluate(k=>SITES[k].flatMap(c=>c.items||[]).map(x=>tx(x.label)).sort(),name);
      const siblings=page.locator('.slide.active .split-item:visible');
      assert.deepEqual((await siblings.allTextContents()).sort(),items);
      assert.ok(await siblings.evaluateAll(ns=>ns.every(n=>!n.closest('[inert]')&&
        getComputedStyle(n.closest('.split-items')).opacity==='1'&&n.tabIndex===0)));
    }
  }
  // 直接从首页打开六篇文章，关闭时应回到点击的文章。
  for(const id of expected) {
    const item=page.locator('#noteList [data-id="'+id+'"]');
    await use(item);await page.waitForSelector('.reader[open] #noteTitle');
    assert.equal(await page.textContent('#noteTitle'),await item.getAttribute('aria-label'));
    await page.keyboard.press('Escape');
    await page.waitForURL(file+'#home');
    await page.waitForSelector('dialog[open]',{state:'detached'});
    assert.deepEqual(await visibleIds(),expected);
    assert.ok(await item.evaluate(b=>b===document.activeElement));
  }
  await use(page.locator('#shuffleNotes'));assert.deepEqual(await visibleIds(),expected);
  for(const name of ['tools','links','about','home']){
    await jump(name);
    await use(page.locator(scope+' [data-feature=layout]'));
    await page.waitForSelector('#cabin[open][data-page=layout]');
    await page.keyboard.press('Escape');await page.waitForSelector('dialog[open]',{state:'detached'});
    assert.equal(await page.locator(scope+' [data-feature=layout]:focus').count(),1);
  }
  for(const lang of ['zh-TW','en','ja','ko','fr','zh']){
    await page.evaluate(s=>applyLanguage(s),lang);
    assert.deepEqual(await visibleIds(),expected);
    for(const [width,height] of (mobile?[[320,568],[390,844],[667,375]]:[[769,652],[1080,830],[1366,768]])){
      await page.setViewportSize({width,height});
      const issues=await page.evaluate(()=>{
        const issue=[];
        const nodes=document.querySelectorAll('.directory-link,.journal-tools button,.note-link,.main-nav a,.nav-shortcuts a,.hero-body,.site-logo,.topbar,.home-footer,.hero-actions button');
        for(const n of nodes){
          if(!n.offsetWidth)continue;
          const r=n.getBoundingClientRect();
          if(r.left < -1||r.right>innerWidth+1||n.scrollWidth>n.clientWidth+2)issue.push([n.className,n.innerText.slice(0,22),r.x,r.width,n.scrollWidth]);
        }
        return issue;
      });
      assert.deepEqual(issues,[],lang+' '+width+' '+JSON.stringify(issues));
    }
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(mobile?'触屏':'桌面','八个栏目、四组功能、六篇文章、合集直达及六种语言通过');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{await verify(browser,false);await verify(browser,true)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

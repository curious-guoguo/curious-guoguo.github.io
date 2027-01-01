// 检查同级页面的统一导航，文章操作集中在标题旁。
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const file=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const pages=['home','guestbook','vote','about','arcade','tools','links','secret'];
const labels=['搜索','问小 G','全部','首页','游乐场','百宝箱','友情链接','收藏夹','文章','留言板','打榜','关于我','隐藏关','设置','外观','其他'];
const nav='#siteNav a:visible';
const scope='#settingsMenu [data-pane=appearance]';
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
  const ready=()=>page.waitForSelector('html:not(.starting):not(.first-surface) .slide.active .journal-tools');
  const use=async locator=> mobile?locator.tap():locator.click();
  const jump=async name=>{
    if(mobile)await use(page.locator('#sidebarOpen'));
    assert.deepEqual(await page.locator(nav).evaluateAll(slugs),pages.slice().sort(),name);
    assert.deepEqual(await page.locator('.side-scroll :is(button,a)').evaluateAll(ns=>ns.map(n=>n.querySelector('span').textContent.trim())),labels,name);
    await use(page.locator('#siteNav a[href="#'+name+'"]:visible'));
    await page.waitForURL(file+'#'+name);
  };
  const checkOrder=async (key,filter='all')=>{
    const issue=await page.evaluate(({key,filter})=>{
      const grid=document.querySelector('.slide.active .card-container');
      const slots=[...grid.children];
      const expected=SITES[key].map((card,i)=>({card,i})).filter(({card})=>filter==='all'||card.category===filter);
      if(slots.length!==expected.length) return ['缺少站点',slots.length,expected.length];
      let before;
      for(const [index,slot] of slots.entries()){
        const card=slot.querySelector('.link-card');
        if(+card.dataset.cgI!==expected[index].i)return ['目录顺序',index];
        const box=slot.getBoundingClientRect();
        if(!box.width||!box.height||box.left<-1||box.right>innerWidth+1) return ['卡片越界',index];
        if(before){
          const sameRow=Math.abs(before.top-box.top)<.5;
          if(sameRow && (box.left<=before.right||Math.abs(before.bottom-box.bottom)>.5))return ['行未对齐',index];
          if(!sameRow && box.top<before.bottom-1)return ['视觉顺序',index];
        }
        before=box;
      }
      return [];
    },{key,filter});
    assert.deepEqual(issue,[],key+' '+filter+' '+issue.join(' '));
  };
  await page.goto(file+'#home');
  await ready();
  if(mobile) {
    for(const [width,height] of [[320,568],[360,640],[375,667],[390,844]]) {
      await page.setViewportSize({width,height});
      const covered=await page.evaluate(()=>{
        const bottom=document.querySelector('#mobileBottomNav').getBoundingClientRect().top;
        const selectors='.hero-actions button, .destination, #askG, #islandKey, .journal .journal-tools button';
        return [...document.querySelectorAll(selectors)].filter(el=>{
          el.scrollIntoView({block:'nearest',behavior:'instant'});
          const r=el.getBoundingClientRect();
          return !r.width || r.top<0 || r.bottom>bottom || !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }).map(b=>b.innerText);
      });
      assert.deepEqual(covered,[],width+'px 滚动到入口后仍被挡住 '+covered.join(' '));
    }
  }
  const expected=await page.evaluate(()=>SITE_DATA.notes.map(x=>x.id).sort());
  const visibleIds=()=>page.locator('.home.active #noteList .note-link:visible').evaluateAll(ns=>ns.map(n=>n.dataset.id).sort());
  for(const name of [...pages,'home']) {
    await jump(name);
    assert.equal(await page.locator('#siteNav a[aria-current=page]').count(),1);
    assert.equal(await page.getAttribute('#siteNav a[aria-current=page]','href'),'#'+name);
    assert.equal(await page.locator('.section-directory,.directory-link,.side-quick,#articleBranch').count(),0);
    assert.deepEqual(await page.locator('.journal-tools [data-article]').first().evaluate(n=>
      [...n.parentElement.querySelectorAll('[data-article]')].map(btn=>btn.dataset.article)),['notes','letters','library','write']);
    assert.equal(await page.locator('dialog[open]').count(),0,name);
    if(name==='home')assert.deepEqual(await visibleIds(),expected);
    if(['arcade','tools','links'].includes(name)){
      const items=await page.evaluate(k=>SITES[k].flatMap(c=>c.items||[]).map(x=>tx(x.label)).sort(),name);
      const siblings=page.locator('.slide.active .split-item:visible');
      assert.deepEqual((await siblings.allTextContents()).sort(),items);
      assert.ok(await siblings.evaluateAll(ns=>ns.every(n=>!n.closest('[inert]')&&
        getComputedStyle(n.closest('.split-items')).opacity==='1'&&n.tabIndex===0)));
      await checkOrder(name);
      const filters=page.locator('.slide.active .cat-chip');
      if(await filters.count()){
        const selected=filters.nth(1);
        await use(selected);
        await checkOrder(name,await selected.getAttribute('data-cat'));
        await use(filters.first());
        await checkOrder(name);
      }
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
    if(mobile)await use(page.locator('#sidebarOpen'));
    await use(page.locator('#appearanceButton'));
    await use(page.locator(scope+' [data-feature=layout]'));
    await page.waitForSelector('#cabin[open][data-page=layout]');
    await page.keyboard.press('Escape');await page.waitForSelector('dialog[open]',{state:'detached'});
    assert.equal(await page.locator(mobile?'#sidebarOpen:focus':'#appearanceButton:focus').count(),1);
  }
  for(const lang of ['zh-TW','en','ja','ko','fr','zh']){
    await page.evaluate(s=>applyLanguage(s),lang);
    assert.deepEqual(await visibleIds(),expected);
    for(const [width,height] of (mobile?[[320,568],[390,844],[667,375]]:[[769,652],[1080,830],[1366,768]])){
      await page.setViewportSize({width,height});
      const issues=await page.evaluate(()=>{
        const issue=[];
        const nodes=document.querySelectorAll('.journal-tools button,.note-link,.side-scroll button,.main-nav a,.hero-body,.mobile-bottom-nav,.home-footer,.hero-actions button');
        for(const n of nodes){
          if(!n.offsetWidth)continue;
          if(n.closest('#sidebar')&&document.documentElement.hasAttribute('data-rail')) continue;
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
  console.log(mobile?'触屏':'桌面','八个栏目、16 个入口和四个文章操作、六篇文章、合集直达及六种语言通过');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{await verify(browser,false);await verify(browser,true)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

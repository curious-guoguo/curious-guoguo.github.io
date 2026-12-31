// node tests/personal.cjs [chromium|webkit|firefox]。只读取本地文件，外部请求统一中止。
const {pathToFileURL}=require('node:url'), path=require('node:path'),assert=require('node:assert/strict');
const {chromium,webkit,firefox}=require('playwright');
const target=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function run(engine) {
  const browser=await ({chromium,webkit,firefox})[engine].launch(engine==='chromium'?{channel:'chrome'}:{});
  try {
    const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1260,height:800}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message)); page.setDefaultTimeout(8000);
    await page.route(/^https?:/,r=>r.abort());
    await page.addInitScript(()=>{localStorage.site_lang='zh';localStorage.site_glass='full';});
    const $=s=>page.locator(s),click=s=>page.click(s);
    const show=id=>page.evaluate(id=>Cabin.show(id),id);
    const close=()=>click('#cabinClose');
    const data=()=>page.evaluate(()=>JSON.parse(localStorage.site_personal_v1));
    await page.goto(target+'#home');
    await page.waitForSelector('html:not(.starting):not(.first-surface) .home-star');
    assert.equal(await page.evaluate(()=>Personal.catalog.size),164);
    for(const [q,id] of [['lyb','guestbook'],['liu yan ban','guestbook'],['liúyánbǎn','guestbook'],['ytbl','glass'],['sgj','cabin/machine'],['scj','cabin/favorites'],['zdy sy','cabin/layout'],['bbx','tools'],['ylc','arcade'],['shenmewenzhang',null],['smwz','notes'],['dzlg','letters'],['zxxt', 'tools']]) {
      await page.evaluate(q=>Search.open(q),q);
      const row=$('.ps-item.on');
      if(!id) assert.equal(await row.count(),0,q);
      else assert.equal(await row.getAttribute(id==='tools'&&q==='zxxt'?'data-count':'data-local'),id,q);
      await page.keyboard.press('Escape');
    }
    const labels=await page.evaluate(()=>['gongjuxiang','tanchishe','shenduqiusuo','xiaokonglong','tupianyasuo','f x m n q','lyb','xinaogongju'].map(s=>Search.suggest(s)[0]?.title));
    assert.deepEqual(labels,['综合工具箱','slither.io','DeepSeek AI','chrome小恐龙','TinyPNG','Flight Simulator 2','留言板','信奥工具']);
    await page.evaluate(()=>go(SLIDE_KEYS.indexOf('tools')));
    for(const id of ['Photopea','IT-Tools','Desmos']){
      await $('.link-card[data-site-id="tools/'+id+'"]').hover();
      await click('[data-save-site="tools/'+id+'"]');
      assert.equal(await $('[data-save-site="tools/'+id+'"]').getAttribute('aria-pressed'),'true');
    }
    assert.equal(page.context().pages().length,1);
    assert.equal(await page.locator('a .save-site,button .save-site').count(),0);
    assert.equal((await data()).items.length,3);
    await page.evaluate(()=>go(0));
    await click('.home-star');
    await click('.folder-tools button:first-child');
    await $('.folder-name').fill('<img src=x> 画画');
    await click('.folder-edit .cabin-primary');
    assert.equal(await $('#cabinBody img').count(),0);
    await click('.folder-tab:first-child');
    await $('.move-favorite').first().selectOption({label:'<img src=x> 画画'});
    assert.equal((await data()).items[0].folder,'<img src=x> 画画');
    await click('.favorite-row:first-child [data-act=pin]');
    assert.equal(await $('.personal-pin').count(),1);
    await click('.favorite-row:first-child [data-step=down]');
    assert.equal((await data()).items[1].id,'tools/Photopea');
    const first=await $('.sort-handle').first().boundingBox(), last=await $('.sort-handle').last().boundingBox();
    await page.mouse.move(first.x+9,first.y+20);
    await page.mouse.down();
    await page.mouse.move(last.x+9,last.y+20,{steps:12});
    await page.mouse.up();
    assert.equal((await data()).items[2].id,'tools/IT-Tools');
    await click('.favorite-row:first-child [data-act=remove]');
    assert.equal(await $('.personal-pin').count(),0);
    await click('.personal-flash button');
    await click('.folder-tab:last-child');
    assert.equal(await $('.favorite-row').count(),1);
    await click('.folder-tools button:nth-child(2)');
    await $('.folder-name').fill('画图');
    await click('.folder-edit .cabin-primary');
    assert.equal((await data()).items[0].folder,'画图');
    await close();
    await show('layout');
    await click('[data-module=journal] [data-step=up]');
    assert.equal((await data()).order[2],'journal');
    const blocks=()=>page.evaluate(()=>{
      const box=name=>document.querySelector('.home-content .'+name).getBoundingClientRect();
      const {left,top,right,bottom}=box('journal'), c=box('collection'), p=box('personal-pins');
      return {
        reversed: top===c.top&&right<c.left&&Math.abs(c.bottom-bottom)<1,
        separate: bottom<p.top&&p.bottom<c.top&&left===c.left,
        single: !c.width&&Math.abs(right-box('home-footer').right)<1
      };
    });
    assert.ok((await blocks()).reversed,'文章在收藏左侧，两栏上下对齐');
    await click('[data-module=journal] [data-step=up]');
    assert.ok((await blocks()).separate,'两栏之间有置顶时，按设定顺序分行排列');
    await click('[data-module=journal] [data-step=down]');
    await click('[data-module=collection] .cabin-switch');
    assert.ok((await blocks()).single,'隐藏收藏后，文章占满一行');
    await click('[data-module=collection] .cabin-switch');
    for(const id of ['hero','journal','collection'])await click('[data-module='+id+'] .cabin-switch');
    await close();
    await page.reload();await page.waitForSelector('html:not(.starting):not(.first-surface) .personal-quick');
    assert.equal(await $('.hero:visible,.journal:visible,.collection:visible').count(),0);
    assert.match(await $('.personal-pin').textContent(),/Photopea/);
    assert.match(await $('.personal-pin').getAttribute('href'),/^https:/);
    await click('.personal-quick button:first-child');
    await click('.layout-tools button:last-child');
    assert.equal((await data()).hide.length,0);
    await close();
    assert.equal(await $('.hero:visible,.journal:visible,.collection:visible').count(),3);
    await show('favorites');await click('[data-site-id="tools/Desmos"].favorite-open');
    assert.ok(await $('.link-card.card-highlight.split-card').isVisible());
    await page.evaluate(()=>go(0));
    for(const width of [320,390,680,1366]){
      await page.setViewportSize({width,height:740});
      for (const lang of ['zh','zh-TW','en','ja','fr','ko']){
        await page.evaluate(l=>applyLanguage(l),lang);
        assert.equal(await page.evaluate(()=>Search.suggest('lyb')[0].title===t('nav_guestbook')),true);
        for(const id of ['layout','favorites']){
          await show(id);
          const overflow=await $('#cabinBody').evaluate(el=>el.scrollWidth-el.clientWidth);
          assert.ok(overflow<=1,engine+' '+lang+' '+width+' '+id+' '+overflow);
        }
        await close();
      }
    }
    await page.evaluate(()=>{localStorage.site_personal_v1='{"folders":[],"items":[{"id":"javascript:alert(1)"}]}';});
    await page.reload();await page.waitForSelector('.home-star');
    assert.equal(await $('.personal-pin').count(),0);
    await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('Full')};});
    await show('layout');await click('[data-module=collection] .cabin-switch');
    assert.match(await $('#cabinBody .cabin-hint').textContent(),/存储不可用/);
    assert.deepEqual(errors,[]);
    console.log(engine,'164 个站点、全拼首字母、收藏夹、鼠标拖动、键盘替代、布局恢复与六语窄屏通过');
  } finally {await browser.close();}
}
(async()=>{for (const engine of process.argv.length>2?process.argv.slice(2):['chromium'])await run(engine)})().catch(e=>{console.error(e.stack);process.exitCode=1});

// 验证菜单、可点击的全部板块与站内向导使用同一份公开清单。拦截所有外部请求。
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const engines = require('playwright');
const site = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const pages = ['home','guestbook','vote','about','arcade','tools','links','secret'];
const expectedFor = touch => ({
  sidebar: ['search','guide','home','arcade','tools','links','favorites','guestbook','vote','about','secret'],
  articles: ['notes','letters','library','write'],
  settings: ['lang','remember','reminder',...(touch?[]:['pinSidebar']),'space','model'],
  appearance: ['theme','wallpaper','glass','sky','controls','motion','layout'],
  other: ['badges','machine','roadmap','releases','help','credits','bug']
});
const all = '#cabin[open][data-page=""]';
const target = id => all + ' [data-entry="'+id+'"]';

async function verify(browser,touch) {
  const expected = expectedFor(touch);
  const p = await browser.newPage({
    viewport:touch?{width:390,height:844}:{width:1280,height:720},
    hasTouch:touch,isMobile:touch,locale:'zh-CN',reducedMotion:'reduce',serviceWorkers:'block'
  });
  p.setDefaultTimeout(12000);
  const errors = [], requests = [];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/i, r=>{
    if(/\.gguf|modelscope\.cn/.test(r.request().url())) requests.push(r.request().url());
    return r.abort();
  });
  await p.addInitScript(()=>{
    localStorage.site_lang = 'zh';
    Object.defineProperty(navigator,'clipboard',{value:{async writeText(text){window.testCopy=text}}});
  });
  const use = s => touch?p.tap(s):p.click(s);
  const one = async s => {
    await p.waitForSelector(s);
    const touchPanel = await p.locator('#navDrawer:modal #settingsMenu[open]').count();
    assert.equal(await p.locator('dialog[open]').count(),1+touchPanel,s);
    if (touchPanel) assert.equal(await p.locator('#settingsMenu:modal').count(),0,s);
  };
  const close = async () => {
    await p.keyboard.press('Escape');
    await p.waitForSelector('dialog[open]',{state:'detached'});
  };
  const menu = async () => {
    if(touch) await use('#sidebarOpen');
    else await p.hover('#siteNav a[href="#home"]');
  };
  const open = async () => {
    await menu(); await use('#sideDirectory'); await one(all);
    assert.equal(await p.locator('#cabin:modal').count(),0);
    assert.equal(await p.locator('#cabin[data-docked]').count(),1);
  };
  await p.goto(site+'#sections');
  await one(all);
  assert.equal(await p.locator('#cabin[data-docked]').count(),1);
  await p.waitForSelector('html:not(.starting):not(.first-surface)');
  for (const lang of ['en','fr','ja','ko','zh-TW','zh']) {
    const result=await p.evaluate(lang=>{
      applyLanguage(lang);
      const blocks=[...document.querySelectorAll('#cabin .cabin-group')];
      const groups=Object.fromEntries(blocks.map(b=>[b.dataset.area,[...b.querySelectorAll('[data-entry]')].map(n=>n.dataset.entry)]));
      const text=Cabin.sectionText(), db=SiteKnowledge.create();
      return {
        groups,headings:blocks.map(b=>b.querySelector('.feature-heading').textContent),
        names:Cabin.sections().map(([,label])=>label),
        numbers:document.querySelectorAll('.map-total,.map-count').length,
        named:[...document.querySelectorAll('[data-entry]')].every(n=>n.textContent.trim()&&n.offsetWidth>0&&n.scrollWidth<=n.clientWidth+1),
        answer:db.lookup(t('all_sections')).direct,text
      };
    },lang);
    assert.deepEqual(result.groups,expected,lang);
    assert.deepEqual(result.headings,result.names,lang);
    assert.equal(result.numbers,0);
    assert.ok(result.named,lang);
    assert.equal(result.answer,result.text,lang);
    assert.ok(!result.text.includes('0 / 6'));
  }
  assert.equal(new Set(Object.values(expected).flat()).size,touch?34:35);
  if (touch) {
    for(const viewport of [{width:320,height:568},{width:568,height:320},{width:390,height:844}]) {
      await p.setViewportSize(viewport);
      for (const area of ['other','settings','appearance','articles','sidebar']) {
        await use('[aria-controls="area-'+area+'"]');
        assert.ok(await p.locator('#area-'+area).evaluate(el=>{
          const box=el.getBoundingClientRect();
          return el===document.activeElement&&el.contains(document.elementFromPoint(box.left+6,box.top+box.height/2));
        }),area+' heading '+viewport.width);
      }
    }
  } else {
    await use('[aria-controls="area-other"]');
    assert.ok(await p.locator('#area-other').evaluate(el=>el===document.activeElement&&el.getBoundingClientRect().bottom<=innerHeight));
    await use('[aria-controls="area-sidebar"]');
  }
  for(const key of pages){
    await use(target(key));
    await p.waitForURL(site+'#'+key);
    assert.equal(await p.getAttribute('#siteNav [aria-current]','href'),'#'+key);
    assert.equal(await p.locator('dialog[open]').count(),0);
    await open();
    assert.equal(await p.getAttribute(target(key),'aria-current'),'page');
  }
  assert.equal(await p.locator(target('share')).count(),0);
  const bug=p.locator(target('bug'));
  assert.equal(await bug.getAttribute('href'),await p.getAttribute('#settingsMenu .bug-report','href'));
  assert.equal(await bug.getAttribute('target'),'_blank');
  await use(target('home'));
  await p.waitForURL(site+'#home');

  for (const [group,pane] of [['lang','settings'],['theme','appearance'],['wallpaper','appearance'],['glass','appearance']]) {
    await use('#islandKey'); await use(target(group));
    await one('#settingsMenu[data-pane-name="'+pane+'"] [data-group="'+group+'"] [aria-pressed=true]:focus');
    await close();
  }
  await use('#islandKey');
  for(const id of ['remember','reminder']) await use(target(id));
  assert.deepEqual(await p.evaluate(()=>[localStorage.site_reading_auto,localStorage.site_return_notice]),['off','off']);
  await close();
  await menu(); await use('#settingsButton');
  assert.deepEqual(await p.locator('.settings-switches button').evaluateAll(a=>a.map(n=>n.getAttribute('aria-checked'))),['false','false']);
  await use('#settingsMenu [data-reading-auto]');
  await close();
  await menu(); await use('#sideArticles');
  await use('#readerSections [data-article=library]');
  assert.equal(await p.getAttribute('#cabin [data-reading-auto]','aria-checked'),'true');
  assert.deepEqual(await p.locator('.shelf-links button').evaluateAll(a=>a.map(n=>n.dataset.feature)),['notes','letters','write']);
  await use('#cabin [data-reading-auto]'); await use('#cabinBack');
  assert.equal(await p.getAttribute(target('remember'),'aria-checked'),'false');
  await close();
  await p.reload();
  await p.waitForSelector('html:not(.starting) #islandKey:enabled');
  await use('#islandKey');assert.equal(await p.getAttribute(target('remember'),'aria-checked'),'false');
  await close();

  const destinations = {
    search:'#polishSearchDialog[open] .ps-input',notes:'.reader[open] #noteDirectory',
    letters:'.reader[open] #mailDesk[data-view=letters]',write:'.reader[open] #letterBody',
    releases:'#releaseDialog[open] .release',help:'.xk-help[open]',credits:'#cabin[data-page=credits] .thanks a',
    model:'#cabin[open] #guideSetup [data-chat=choose]'
  };
  for(const id of ['search','favorites','library','guide','layout','space','model','controls','sky','motion',
      'notes','letters','write','badges','machine','roadmap','releases','help','credits']){
    await use('#islandKey'); await use(target(id));
    await one(destinations[id]||'#cabin[open][data-page="'+id+'"] #cabinBody > *');
    await close();
    await p.waitForURL(site+'#home');
  }
  await menu(); await use('.quick-link[data-feature=guide]');
  await p.fill('#guideInput','把所有板块列出来'); await p.press('#guideInput','Enter');
  await p.waitForSelector('[data-guide-action=all-sections]');
  assert.equal(await p.locator('.guide-reply > p').last().textContent(),await p.evaluate(()=>Cabin.sectionText()));
  await use('[data-guide-action=all-sections]'); await one(all); await close();
  await menu();await use('.side-search');
  await one('#polishSearchDialog[open]');
  await p.fill('.ps-input','主题');
  await p.waitForSelector('.ps-item[data-local="note/theme"]');
  await p.waitForSelector('.ps-item[data-local="theme"]');
  await p.fill('.ps-input','致谢');
  await use('.ps-item[data-local="cabin/credits"]');await one('#cabin[data-page=credits] .thanks a'); await close();
  await menu();await use('.side-search');
  await p.fill('.ps-input','全部板块');await use('.ps-item[data-local=cabin]'); await one(all);await close();
  for(const [route,pane] of [['settings','settings'],['appearance','appearance'],['more','other']]) {
    await p.goto(site+'#'+route);
    await one('#settingsMenu[open][data-pane-name='+pane+']');await close();
  }
  assert.deepEqual(requests,[]);
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  for(const name of process.argv.length>2?process.argv.slice(2):['chromium']){
    const b=await engines[name].launch(name==='chromium'?{channel:'chrome'}:{});
    try {for (const touch of [false,true]) await verify(b,touch)}
    finally {await b.close()}
    console.log(name,'电脑 35 个、手机 34 个入口、8 页互相切换、设置同步、快捷访问、六语清单和站内向导通过');
  }
})().catch(e=>{console.error(e);process.exitCode=1});

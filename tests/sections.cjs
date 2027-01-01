// 验证各入口、小 G 的位置说明、旧链接处理和跨页面访问。拦截所有外部请求。
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const engines = require('playwright');
const site = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const pages = ['home','guestbook','vote','about','arcade','tools','links','secret'];
const expectedFor = touch => ({
  sidebar: ['search','guide','home','arcade','tools','links','favorites','guestbook','vote','about','secret'],
  articles: ['notes','letters','library','write'],
  settings: ['lang','remember',...(touch?[]:['pinSidebar']),'space','model'],
  appearance: ['theme','wallpaper','glass','sky','controls','motion','layout'],
  other: ['badges','machine','roadmap','releases','reminder','help','credits','bug']
});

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
  await p.goto(site+'#sections');
  await p.waitForSelector('html:not(.starting):not(.first-surface) .slide.active');
  await p.evaluate(()=>Cabin.show());
  assert.equal(await p.locator('dialog[open],#sideDirectory,#allSections,.map-jump,.cabin-grid').count(),0);
  await p.goto(site+'#home');
  for(const lang of ['zh','zh-TW','en','ja','ko','fr','zh']){
    const info=await p.evaluate(lang=>{
      applyLanguage(lang);
      const groups=Cabin.sections();
      const rows=Object.fromEntries(groups.map(([key,,items])=>[key,items.map(e=>e.id)]));
      return {rows, known:groups.every(([,label,items])=>label&&items.every(e=>e.label&&e.label.trim())),
        text:Cabin.sectionText(), rail:[...document.querySelectorAll('#sidebar .side-scroll :is(a,button)')].map(el=>el.querySelector('span')?.textContent)};
    },lang);
    assert.deepEqual(info.rows,expected,lang);
    assert.ok(info.known && info.text.split('\n').length===5);
    assert.ok(info.rail.length===15&&info.rail.every(Boolean));
  }
  assert.equal(new Set(Object.values(expected).flat()).size,touch?34:35);
  for(const key of [...pages,'home']){
    await menu(); await use('#siteNav [href="#'+key+'"]');
    await p.waitForURL(site+'#'+key);
    assert.equal(await p.getAttribute('#siteNav [aria-current]','href'),'#'+key);
    assert.equal(await p.locator('dialog[open]').count(),0);
  }
  await menu();await use('#featureMenu'); await one('#settingsMenu [data-pane=other]');
  assert.equal(await p.getAttribute('#settingsMenu .bug-report','target'),'_blank');
  assert.equal(await p.locator('[data-pane=other] #settingsReminder').count(),1);
  await close();
  for(const [target,group] of [['lang','settings'],['theme','appearance'],['wallpaper','appearance'],['glass','appearance']]){
    await menu();await use('[data-open-pane="'+group+'"]');
    await one('#settingsMenu [data-group="'+target+'"] [aria-pressed=true]');
    await close();
  }
  await menu(); await use('#sideArticles');await one('#noteDirectory');
  await use('#readerSections [data-article=library]');await one('#cabin[data-page=library]');
  await use('#cabin [data-reading-auto]');await close();
  await p.reload();await p.waitForSelector('html:not(.starting) #islandKey');
  await menu(); await use('#settingsButton');
  assert.equal(await p.getAttribute('#settingsMenu [data-reading-auto]','aria-checked'),'false');
  await use('#settingsMenu [data-reading-auto]');await close();
  await use('#homeLibrary');
  assert.equal(await p.getAttribute('#cabin [data-reading-auto]','aria-checked'),'true');
  await close();
  await menu(); await use('.quick-link[data-feature=guide]');
  await p.fill('#guideInput','把所有板块列出来'); await p.press('#guideInput','Enter');
  await p.waitForSelector('.guide-reply > p');
  assert.equal(await p.locator('.guide-reply > p').last().textContent(),await p.evaluate(()=>Cabin.sectionText()));
  assert.equal(await p.locator('[data-guide-action=all-sections],[data-guide-action=prompt-sections]').count(),0);
  await close();
  await menu();await use('.side-search');
  await one('#polishSearchDialog[open]');
  await p.fill('.ps-input','主题');
  await p.waitForSelector('.ps-item[data-local="note/theme"]');
  await p.waitForSelector('.ps-item[data-local="theme"]');
  await p.fill('.ps-input','致谢');
  await use('.ps-item[data-local="cabin/credits"]');await one('#cabin[data-page=credits] .thanks a'); await close();
  await menu();await use('.side-search');
  await p.fill('.ps-input','全部板块');await p.waitForTimeout(200);
  assert.equal(await p.locator('.ps-item[data-local=cabin]').count(),0);await close();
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
    console.log(name,'电脑与手机 15 个入口、8 页切换、设置同步、快捷访问、六语位置说明和站内向导通过');
  }
})().catch(e=>{console.error(e);process.exitCode=1});

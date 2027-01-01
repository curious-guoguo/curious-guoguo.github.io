// 同一份功能列表要能从任意栏目到达。只读本站文件，来稿和统计等外部请求全部拦截。
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const url = pathToFileURL(path.resolve(__dirname,'../index.html')).href + '#home';
const locations = {
  sidebar:['search','guide','favorites'],
  articles:['notes','letters','library','write'],
  settings:['space','model'],
  appearance:['sky','controls','motion','layout'],
  other:['badges','machine','roadmap','releases','credits']
};
const externalPanels = {
  search: '.search-dialog[open] .ps-input',
  model: '#cabin[open][data-page=guide] #guideSetup [data-chat=choose]',
  notes: '.reader[open] #noteDirectory',
  letters: '.reader[open] #mailDesk[data-view=letters]',
  write: '.reader[open] #letterBody',
  releases: '#releaseDialog[open] .release'
};
const entry = id => '#cabinBody [data-cabin="'+id+'"], #cabinBody [data-action-id="'+id+'"]';
async function check(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? {width:375,height:667} : {width:1366,height:850},
    isMobile:mobile, hasTouch:mobile,locale:'zh-CN',reducedMotion:'reduce'
  });
  const errors = [];
  page.setDefaultTimeout(15000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  await page.addInitScript(()=>{ localStorage.site_lang='zh'; localStorage.site_glass='full'; });
  const press = s => mobile ? page.tap(s) : page.click(s);
  const close = async () => {
    await page.keyboard.press('Escape');
    await page.waitForSelector('dialog[open]',{state:'detached'});
  };
  await page.goto(url);
  await page.waitForSelector('html:not(.starting):not(.first-surface) .slide.active');
  const openPane = async pane => {
    if (mobile) await press('#sidebarOpen');
    await press('[data-open-pane="'+pane+'"]');
    await page.waitForSelector('#settingsMenu[open][data-pane-name="'+pane+'"]');
  };

  // 首页和文章目录共用同样的四个写作与阅读操作，导航始终保留十六个主入口。
  await press('#islandKey');
  assert.equal(await page.locator('.cabin-group').count(),5);
  for (const lang of ['zh','zh-TW','en','ja','ko','fr','zh']) {
    const [hub,drawer,labels,fit] = await page.evaluate(lang=>{
      applyLanguage(lang);
      const names=s=>[...document.querySelectorAll(s)].map(el=>el.dataset.feature||el.dataset.cabin||el.dataset.actionId);
      const rail=[...document.querySelectorAll('.side-scroll :is(a,button)')];
      const labels=rail.length===16 && rail.every(n=>n.querySelector('svg')&&n.querySelector('span').textContent.trim()) &&
        !document.querySelector('.section-directory,.side-quick,.footer-links') &&
        [...document.querySelectorAll('.journal [data-article]')].every(n=>{
          const same=document.querySelector('#readerSections [data-article="'+n.dataset.article+'"]');
          return same && same.querySelector('span').textContent===n.querySelector('span').textContent;
        });
      const fit=[...document.querySelectorAll('#cabinBody,.cabin-grid,.cabin-tile')].every(el=>el.clientWidth+1>=el.scrollWidth);
      return [names('#cabinBody .cabin-grid :is([data-action-id],[data-cabin])'),
        [...document.querySelectorAll('.journal [data-article]')].map(n=>n.dataset.article),labels,fit];
    },lang);
    assert.deepEqual(hub,Object.values(locations).flat(),lang);
    assert.deepEqual(drawer,locations.articles,lang);
    assert.ok(labels && fit,lang);
  }
  await close();
  for (const [pane,ids] of Object.entries(locations)) for(const id of ids) {
    if (pane==='sidebar') {
      if(mobile) await press('#sidebarOpen');
      else await page.hover('#sideDirectory');
      await press(id==='search' ? '.side-search' : '#sidebar [data-feature="'+id+'"]');
    } else if (pane==='articles') {
      if (mobile) await press('#sidebarOpen');
      await press('#sideArticles');
      assert.equal(await page.locator('#sidebar [data-article]').count(),0);
      assert.deepEqual(await page.locator('#readerSections button').evaluateAll(ns=>ns.map(n=>n.dataset.article)),ids);
      await press('#readerSections [data-article="'+id+'"]');
    } else {
      await openPane(pane);
      await press('#settingsMenu [data-feature="'+id+'"]:visible');
    }
    await page.waitForSelector(externalPanels[id] || '#cabin[open][data-page="'+id+'"] #cabinBody > *');
    assert.equal(await page.locator('dialog[open]').count(),1,id);
    assert.equal(await page.getAttribute('#sidebarOpen','aria-expanded'),'false',id);
    assert.equal(await page.locator('dialog[open][data-closing]').count(),0);
    if (id==='library' || id==='machine') {
      const round = await page.locator('#cabinBody .cabin-round:visible').first().boundingBox();
      assert.ok(round.width>=40 && round.width===round.height,id);
    }
    await close();
  }
  for(const [selector,id] of [['#islandKey',''],['.home-star','favorites'],['#homeLibrary','library'],['#homeWrite','write']]){
    await press(selector);
    await page.waitForSelector(externalPanels[id]||'#cabin[open][data-page="'+id+'"]');
    await close();
  }
  for (const [pane,expected] of [['settings',locations.settings],['appearance',locations.appearance]]) {
    await openPane(pane);
    assert.deepEqual(await page.locator('#settingsMenu [data-feature]:visible').evaluateAll(a=>a.map(n=>n.dataset.feature)),expected);
    if (pane==='settings') await close();
  }
  const settings = '#settingsMenu';
  await press(settings+' [data-feature=controls]');
  await page.waitForSelector('#cabin[open][data-page=controls]');
  await close();
  assert.equal(await page.locator('#settingsMenu[open],#navDrawer[open]').count(),0);
  await page.waitForSelector((mobile ? '#sidebarOpen' : '#appearanceButton')+':focus');

  // 关闭首页所有可选模块后仍能找回功能。返回时焦点和滚动位置都应保持。
  await openPane('appearance');await press('#settingsMenu [data-feature=layout]');
  for (const key of ['hero','pins','journal','collection']) await press('[data-module="'+key+'"] [role=switch]');
  await close();
  assert.equal(await page.locator('#islandKey:visible,#homeLibrary:visible,.home-star:visible').count(),0);
  await openPane('other');await press('#settingsMenu [data-feature=roadmap]');
  await press('#cabinBack');
  const scroll=await page.locator('#cabinBody').evaluate(el=>el.scrollTop=el.scrollHeight);
  const top=await page.locator('#cabinBody').evaluate(el=>el.scrollTop);
  if (mobile) assert.ok(top>0 && top<scroll);
  await press(entry('roadmap'));
  await press('#cabinBack');
  assert.ok(await page.locator('[data-cabin=roadmap]:focus').count());
  assert.ok(Math.abs(await page.locator('#cabinBody').evaluate(el=>el.scrollTop)-top)<=1);
  await close();
  for(const index of [1,2,3,4,5,6,7,0]) {
    await page.evaluate(i=>go(i),index);
    if (mobile) await press('#sidebarOpen');
    assert.equal(await page.locator('.side-actions button:visible').count(),3);
    if (mobile) await close();
    if([4,5,6].includes(index)) {
      await press('.slide.active .section-favorites');
      await page.waitForSelector('#cabin[open][data-page=favorites]');
      await close();
    }
  }
  assert.deepEqual(errors,[]);
  await page.close();
}
async function motion(browser){
  const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.goto(url);
  await p.waitForSelector('html:not(.starting):not(.first-surface) #featureMenu:visible');
  for(const mode of ['lite','full']){
    const duration=await p.evaluate(mode=>{
      glassQuality.select(mode);
      const style=getComputedStyle(document.getElementById('featureMenu'));
      const i=style.transitionProperty.split(', ').indexOf('scale');
      return parseFloat(style.transitionDuration.split(', ')[i]);
    },mode);
    assert.ok(duration>=.3,mode+' 模式下按键应保留回弹');
  }
  const result=await p.evaluate(()=>{
    const $=s=>document.querySelector(s);
    $('#islandKey').click();
    const opening=$('.cabin-panel').getAnimations().find(a=>a.animationName==='enter-view');
    const overshoot=opening?.effect.getKeyframes().some(f=>f.translate?.includes('-2px'));
    const oldWidth=$('.cabin-panel').getBoundingClientRect().width;
    $('[data-cabin=layout]').click();
    const aligned=Math.abs($('.cabin-panel').getBoundingClientRect().width-oldWidth)<2;
    const slide=$('#cabinBody').getAnimations().some(a=>a.effect.getKeyframes().some(f=>f.translate));
    $('[data-module=hero] [data-step=down]').click();
    const moved=$('[data-module=hero]').getAnimations().some(a=>a.effect.getKeyframes().some(f=>f.translate));
    return {overshoot,slide,moved,aligned};
  });
  assert.deepEqual(result,{overshoot:true,slide:true,moved:true,aligned:true});
  await p.evaluate(()=>{
    for(let i=0;i<6;i++){
      document.getElementById('cabinBack').click();
      document.querySelector('[data-cabin=layout]').click();
    }
    document.getElementById('cabinClose').click();
  });
  await p.waitForSelector('#cabin[open]',{state:'detached'});
  // 关闭阅读器时先撤下画面，再等待异步的历史记录导航，避免淡出后闪回。
  await p.evaluate(()=>Journal.openDirectory());
  await p.waitForSelector('.reader[open] #noteDirectory');
  const flash=await p.evaluate(async()=>{
    const reader=document.querySelector('.reader');
    await Promise.allSettled(reader.getAnimations({subtree:true}).filter(a=>
      Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished));
    reader.querySelector('.reader-close').click();
    const fade=reader.getAnimations().find(a=>a.effect.getKeyframes().some(f=>f.opacity==='0'));
    if (fade) await fade.finished;
    return reader.open;
  });
  assert.equal(flash,false);
  await p.waitForFunction(()=>location.hash==='#home');
  await p.evaluate(()=>Cabin.show());
  await p.emulateMedia({reducedMotion:'reduce'});
  const quiet=await p.evaluate(()=>{
    document.querySelector('[data-cabin=layout]').click();
    document.querySelector('[data-module=hero] [data-step=up]').click();
    const moving=document.querySelector('.cabin-panel').getAnimations({subtree:true}).filter(a=>a.effect.getTiming().duration>2);
    document.getElementById('cabinClose').click();
    return [moving.length,document.getElementById('cabin').open];
  });
  assert.deepEqual(quiet,[0,false]);
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    await check(browser,false);
    await check(browser,true);
    await motion(browser);
    console.log('电脑和手机 16 个导航入口与独立设置、外观、其他、六语标签、隐藏模块、返回焦点、回弹和减少动态效果通过');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

// 手机底栏在滑动中只预览。通过浏览器触摸事件验证中断、抬手、横屏与减少动态。
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const base = pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function inspect(browser, motion) {
  const p = await browser.newPage({ viewport:{width:393,height:852},hasTouch:true,isMobile:true,
    locale:'zh-CN',colorScheme:'light',reducedMotion:motion,serviceWorkers:'block' });
  p.setDefaultTimeout(8000);
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{ localStorage.site_lang='zh'; });
  await p.goto(base+'#tools');
  await p.waitForSelector('.slide.active [data-cards=tools] .saved-slot');
  const bar = p.locator('#mobileBottomNav');
  const cdp = await p.context().newCDPSession(p);
  const touch = (type,...touchPoints) => cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const position = async () => bar.evaluate(b => {
    const center = el => {
      const {x,y,width,height} = el.getBoundingClientRect();
      return {x:x+width/2,y:y+height/2};
    };
    const cells = [...b.querySelectorAll('a,button')];
    return { lens:center(b.querySelector('.tab-glass')), cells:cells.map(center),
      names:cells.map(c=>getComputedStyle(c.querySelector('span')).opacity),
      heights:cells.map(c=>c.offsetHeight), active:cells.indexOf(b.querySelector('.active')),
      compact:b.hasAttribute('data-compact'), width:b.offsetWidth, height:b.offsetHeight, actions:cells.length };
  });
  const settle = async () => p.waitForFunction(()=>!document.querySelector('#mobileBottomNav')
    .getAnimations({subtree:true}).some(a=>a.playState==='running' && a.effect.getTiming().iterations!==Infinity));
  const scroll = async (y,compact) => {
    await p.locator('.slide.active .slide-body').evaluate((b,y)=>b.scrollTo({top:y,behavior:'instant'}),y);
    await p.waitForFunction(v => document.querySelector('#mobileBottomNav').hasAttribute('data-compact')===v,compact);
    await settle();
    const state = await position();
    assert.equal(state.actions,4);
    assert.equal(state.height,compact?50:p.viewportSize().height<=540?52:56);
    assert.ok(state.heights.every(h=>h>=44));
    assert.ok(state.names.every(x=>x===(compact?'0':'1')));
    assert.ok(Math.abs(state.lens.x-state.cells[state.active].x)<1.1);
    assert.ok(await p.evaluate(cells=>cells.every(({x,y})=>
      !document.elementsFromPoint(x,y).some(el=>el.closest('#deck'))),state.cells),'不应点到底栏后面的卡片');
    return state;
  };
  const hash = () => new URL(p.url()).hash;
  const expanded = await scroll(0,false);
  if (motion !== 'reduce') {
    // 固定在收窄初期开始拖动，手指停在第三、四项之间，等待图标继续靠拢。
    await bar.evaluate(b=>{
      b.setAttribute('data-compact','');
      const a = b.getAnimations().find(m=>m.transitionProperty==='width');
      a.pause();
      a.currentTime=12;
    });
    const start = (await position()).cells[2], finger = {x:260,y:start.y};
    await touch('touchStart',start);
    await touch('touchMove',finger);
    await p.waitForSelector('#mobileBottomNav[data-sliding]');
    await bar.evaluate(b=>b.getAnimations().find(m=>m.transitionProperty==='width').play());
    await settle();
    const shrunk = await position();
    assert.ok(Math.abs(shrunk.lens.x-finger.x)<1.5,JSON.stringify(shrunk));
    assert.equal(await bar.locator('[data-preview]').getAttribute('id'),'sidebarOpen');
    assert.equal(hash(),'#tools');
    await touch('touchEnd');
    await p.waitForSelector('#navDrawer[open]');
    await p.tap('#sidebarToggle');
    await p.waitForSelector('#navDrawer',{state:'hidden'});
    assert.equal(hash(),'#tools');
    await bar.evaluate(b=>b.removeAttribute('data-compact'));
    await settle();
  }
  const compact = await scroll(195,true);
  assert.ok(compact.width < expanded.width-60);
  await p.setViewportSize({width:393,height:818});
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal((await position()).compact,true,'地址栏改变高度时底栏应保持收窄');
  await p.setViewportSize({width:393,height:852});
  await scroll(191,true);
  await scroll(153,false);
  const {cells} = await scroll(275,true);
  const from = cells[3], to = cells[2], between = {x:(from.x+to.x)/2,y:from.y};
  await touch('touchStart',from);
  await touch('touchMove',between);
  await p.waitForSelector('#mobileBottomNav[data-sliding]');
  const middle = await position();
  assert.ok(Math.abs(middle.lens.x-between.x)<1.5,JSON.stringify(middle));
  assert.equal(hash(),'#tools');
  await touch('touchCancel');
  await settle();
  assert.equal(hash(),'#tools');
  assert.ok(Math.abs((await position()).lens.x-from.x)<1.5);
  await touch('touchStart',from);
  await touch('touchMove',between);
  await touch('touchMove',{x:to.x,y:to.y-105});
  await touch('touchEnd');
  await settle();
  assert.equal(hash(),'#tools');
  await touch('touchStart',from);
  await touch('touchMove',between);
  await touch('touchMove',to);
  assert.equal(hash(),'#tools');
  await touch('touchEnd');
  await p.waitForURL(url=>url.hash==='#arcade');
  await settle();
  const next = await position();
  assert.equal(next.active,2);
  assert.ok(!next.compact);
  assert.ok(Math.abs(next.lens.x-next.cells[2].x)<1.5);
  assert.equal(await p.locator('#navDrawer[open]').count(),0);
  await p.tap('#mobileLogo');
  await p.waitForURL(url=>url.hash==='#home');
  await p.tap('#sidebarOpen');
  await p.waitForSelector('#navDrawer[open]');
  const menu = p.locator('#navDrawer');
  assert.deepEqual(await menu.boundingBox(),{x:0,y:0,...p.viewportSize()});
  await p.tap('#appearanceButton');
  const edge=async()=>p.evaluate(()=>{
    const root=document.documentElement,color=getComputedStyle(root).getPropertyValue('--browser-edge').trim();
    const actual=getComputedStyle(root).backgroundColor;
    return {color,match:color===document.querySelector('meta[name=theme-color]').content &&
      getComputedStyle(document.body).backgroundColor===actual &&
      getComputedStyle(document.body,'::after').backgroundImage.includes(actual)};
  });
  await p.tap('#settingsMenu button[data-theme=light]');
  const tide=await edge();
  assert.ok(tide.match);
  await p.tap('#settingsMenu button[data-paper=aurora]');
  const aurora=await edge();
  assert.ok(aurora.match && aurora.color!==tide.color);
  await p.tap('#settingsMenu button[data-theme=dark]');
  await p.waitForSelector('#settingsMenu button[data-theme=dark][aria-pressed=true]');
  const dark=await edge();
  assert.ok(dark.match && dark.color!==aurora.color);
  await p.waitForFunction(()=>{
    const g = document.querySelector('#settingsMenu [data-group=theme]');
    const a = g.querySelector('[aria-pressed=true]').getBoundingClientRect();
    const b = g.querySelector('.choice-glass').getBoundingClientRect();
    return a.width>0 && Math.abs(a.width-b.width)<1.1 && Math.abs(a.x-b.x)<1.1 && Math.abs(a.y-b.y)<1.1;
  });
  await p.tap('#featureMenu');
  const toggle = p.locator('#settingsReminder');
  const initial = await toggle.getAttribute('aria-checked');
  await toggle.tap();
  assert.notEqual(await toggle.getAttribute('aria-checked'),initial);
  await p.tap('#settingsBack');
  const hasClip = await p.evaluate(() => {
    const menu = document.getElementById('navDrawer');
    document.getElementById('sidebarToggle').click();
    return menu.getAnimations().some(a=>a.transitionProperty==='clip-path');
  });
  if(await p.evaluate(()=>CSS.supports('transition-behavior','allow-discrete'))) {
    assert.equal(hasClip,motion!=='reduce');
  }
  await p.waitForSelector('#navDrawer',{state:'hidden'});
  await p.setViewportSize({width:844,height:390});
  await p.tap('#mobileBottomNav a[href="#arcade"]');
  await p.waitForURL(url=>url.hash==='#arcade');
  const landscape = await scroll(245,true);
  assert.ok(landscape.width<=230);
  await scroll(0,false);
  if(motion==='reduce')assert.equal(await bar.evaluate(b=>b.getAnimations({subtree:true})
    .filter(a=>a.effect.getTiming().duration>2).length),0);
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const browser = await chromium.launch({channel:'chrome'});
  try { for(const motion of ['no-preference','reduce']) await inspect(browser,motion); }
  finally { await browser.close(); }
  console.log('底栏收窄与恢复、跟手滑动、拖出和取消、单次切换、横屏、分段选项与减少动态通过');
})().catch(e=>{console.error(e);process.exitCode=1});

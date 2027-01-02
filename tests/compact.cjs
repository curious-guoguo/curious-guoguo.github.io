// 鼠标悬停或键盘移入临时展开。设置记住选择，手机和大触屏可直接点按。
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function verify(browser) {
  let page = await browser.newPage({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});
  page.setDefaultTimeout(16000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https?:/, route => route.abort());
  await page.goto(url+'#about');

  const area = page.locator('.slide.active .slide-body');
  const scroll = top => area.evaluate((el,t) => { el.scrollTop = t; },top);
  const ready = () => page.waitForSelector('html:not(.starting):not(.first-surface)');
  await ready();
  await scroll(265);
  const position = await area.evaluate(el => el.scrollTop);
  assert.ok(position > 0);
  await page.tap('#sidebarOpen');
  await page.tap('#sidebarToggle');
  await page.waitForSelector('#navDrawer',{state:'hidden'});
  assert.equal(await area.evaluate(el => el.scrollTop),position);
  await scroll(441);
  await page.tap('#sidebarOpen');
  await page.tap('#siteNav a[href="#home"]');
  await page.waitForURL(url+'#home');
  await page.goBack();
  await page.waitForURL(url+'#about');
  await page.waitForSelector('.slide.active.profile');
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const [width,height] of [[320,540],[360,640],[375,667],[390,844],[414,915],[568,320],[600,360],[844,390]]) {
    await page.setViewportSize({width,height});
    await page.waitForSelector('#mobileBottomNav #sidebarOpen:visible');
    await scroll(0);
    await page.focus('#sidebarOpen');
    let visible = 0;
    for (let i=0; i<21; i++) {
      await page.keyboard.press('Tab');
      const position = await page.evaluate(() => {
        const node = document.activeElement;
        if (!node.closest('.slide.active .slide-body')) return null;
        return Math.round(document.getElementById('mobileBottomNav').getBoundingClientRect().top - node.getBoundingClientRect().bottom);
      });
      if (position === null) continue;
      visible++;
      assert.ok(position >= 0, width + 'px 已选按钮被遮挡 ' + (-position));
    }
    assert.ok(visible > 0);
    // 弹出全屏菜单后，原触点下方可能正好是「外观」或「其他」，避免一次点按操作两次。
    await page.evaluate(() => {
      window.menuTaps = [];
      window.recordMenuTap = e => window.menuTaps.push(e.target.closest('a,button')?.id || e.target.tagName);
      document.addEventListener('click', window.recordMenuTap);
    });
    await page.tap('#sidebarOpen');
    await page.waitForSelector('#navDrawer[open] .main-nav');
    assert.deepEqual(await page.evaluate(() => {
      document.removeEventListener('click', window.recordMenuTap);
      return window.menuTaps;
    }), ['sidebarOpen'], width + 'px 更多只触发一次');
    const cells=await page.locator('.side-scroll :is(button,a)').evaluateAll(ns=>ns.map(el=>{
      el.scrollIntoView({block:'nearest',behavior:'instant'});
      const r=el.getBoundingClientRect();
      return {label:el.innerText.trim(),width:r.width,height:r.height,
        hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
    }));
    assert.equal(cells.length,15);
    for (const cell of cells) {
      assert.ok(cell.label && cell.hit && cell.width>=44 && cell.height>=44, JSON.stringify([width,height,cell]));
    }
    await page.keyboard.press('Escape');
    await page.waitForSelector('#sidebarOpen:focus');
  }
  await page.setViewportSize({width:1366,height:768});
  await page.waitForSelector('body > .sidebar');
  assert.equal(await page.locator('.side-scroll :is(button,a):visible').count(),15,'大触屏也不需要悬停');
  await page.close();

  // 默认每个图标独占一行，只有悬停与键盘焦点才显示名称。
  page=await browser.newPage({viewport:{width:1366,height:768},locale:'zh-CN',reducedMotion:'reduce'});
  page.setDefaultTimeout(18000);
  page.on('pageerror', e=>errors.push(e.message));
  await page.route(/^https?:/, route=>route.abort());
  await page.goto(url+'#home');await ready();
  const rect=selector=>page.locator(selector).boundingBox();
  const leave=()=>page.mouse.move(1060,15);
  const enter=()=>page.hover('#siteNav a[href="#about"]');
  const entries='.side-scroll :is(button,a)';
  const state=()=>page.locator(entries).evaluateAll(nodes=>nodes.map(n=>{
    const icon=n.querySelector('svg').getBoundingClientRect(),r=n.getBoundingClientRect();
    const label=n.querySelector('span');
    const style=getComputedStyle(n);
    return {x:Math.round(icon.x),y:r.y,b:r.bottom,h:r.height,opacity:getComputedStyle(label).opacity,
      fg:style.color,bg:style.backgroundColor,shadow:style.boxShadow,label:label.textContent.trim()};
  }));
  await leave();
  await page.waitForSelector('html[data-rail] #sidebar:not([data-peek])');
  const original=await rect('#sidebar'),deck=await rect('#deck'),closed=await state();
  assert.equal(closed.length,15);
  assert.equal(original.x,18);assert.equal(original.width,66);
  assert.equal(await page.locator('#sidebar').evaluate(n=>getComputedStyle(n).borderRadius),'26px');
  assert.ok(Math.abs(original.y+original.height/2-384)<1);
  assert.ok(closed.every((c,i)=>c.opacity==='0' && c.x===closed[0].x && c.h>=32 && c.y>=0 && c.b<=768 && (!i||c.y>=closed[i-1].b)));
  assert.equal(closed.filter(item=>item.fg!==closed[0].fg).length,1,'收起只高亮一个入口');
  assert.notEqual(closed.find(item=>item.label==='首页').fg,closed[0].fg);
  assert.equal(await page.locator('.nav-lens').evaluate(n=>getComputedStyle(n).opacity),'1');
  const marker=await rect('.nav-lens'),selected=await rect('#siteNav [aria-current=page]');
  assert.ok(Math.abs(marker.y-selected.y)<1 && Math.abs(marker.height-selected.height)<1);
  for(const y of [1,384,767]){
    await page.mouse.move(1,y);
    await page.waitForSelector('#sidebar[data-peek]');
    assert.equal((await rect('#sidebar')).width,208);
    await page.mouse.move(17,384);
    await enter();
    await page.mouse.move(0,384);
    assert.equal((await rect('#sidebar')).width,208,'从侧栏移至窗口边缘不应收起');
    await leave();
    await page.waitForSelector('#sidebar:not([data-peek])');
  }
  assert.equal(await page.locator('#sidebarToggle:visible').count(),0);
  await enter();
  const expanded=await rect('#sidebar'),shifted=await rect('#deck'),opened=await state();
  assert.equal(expanded.width,208);assert.equal(expanded.x,18);
  assert.ok(Math.abs(shifted.x-deck.x-142)<1 && Math.abs(deck.width-shifted.width-142)<1);
  assert.ok(opened.every((n,i)=>n.opacity==='1'&&n.label&&n.y===closed[i].y&&n.x===closed[i].x),'图标展开时保持原位');
  assert.equal(opened.filter((r,i)=>i&&r.y-opened[i-1].b>12).length,2);
  await leave();assert.deepEqual(await rect('#sidebar'),original);assert.deepEqual(await rect('#deck'),deck);
  // 矮窗口需要滚动图标列。来回切页后，普通页面和功能页都只标出一个可见入口。
  await page.setViewportSize({width:1160,height:400});
  const inside=async selector=>{
    const view=await rect('.side-scroll'),target=await rect(selector);
    assert.ok(target.y>=view.y-1 && target.y+target.height<=view.y+view.height+1,selector);
    const rows=await state();
    assert.equal(rows.filter(r=>r.fg!==rows[0].fg).length,1,'只有当前入口高亮');
  };
  await page.evaluate(()=>document.querySelector('#featureMenu').click());
  await page.waitForSelector('#settingsMenu[open]');
  await inside('#featureMenu');
  await page.click('#settingsClose');await leave();await inside('#siteLogo');
  await page.setViewportSize({width:1366,height:768});
  await page.keyboard.press('Tab');
  await page.focus('#sideGuide');
  assert.equal((await rect('#sidebar')).width,expanded.width);
  await page.evaluate(() => {
    // 模拟窗口缩放后静止指针下方的内容换了位置。
    document.querySelector('#deck').dispatchEvent(new PointerEvent('pointerover',{
      pointerType:'mouse',bubbles:true,clientX:1060,clientY:15
    }));
  });
  assert.equal(await page.getAttribute('html','data-input'),'keyboard');
  assert.equal((await rect('#sidebar')).width,expanded.width);
  await page.click('#settingsButton');
  await page.click('#pinSidebar');
  await leave();
  assert.equal(await page.getAttribute('#pinSidebar','aria-checked'),'true');
  assert.equal(await page.evaluate(()=>localStorage.site_sidebar),'full');
  assert.equal((await rect('#sidebar')).width,expanded.width);
  await page.reload();await ready();
  assert.equal(await page.locator('html[data-rail]').count(),0);
  assert.equal((await rect('#sidebar')).width,expanded.width);
  await page.click('#siteNav a[href="#tools"]');await page.waitForURL(url+'#tools');
  await page.click('#appearanceButton');await page.waitForSelector('[data-pane=appearance]:visible');
  await page.setViewportSize({width:390,height:844});
  await page.waitForSelector('#navDrawer:modal #settingsMenu[open] [data-pane=appearance]');
  await page.setViewportSize({width:1366,height:768});
  await page.waitForSelector('body > #sidebar');
  await page.click('#settingsButton');await page.click('#pinSidebar');
  await page.click('#settingsClose');await leave();
  assert.equal(await page.evaluate(()=>localStorage.site_sidebar),'compact');
  await page.reload();await ready();await leave();
  assert.deepEqual(await rect('#sidebar'),original);assert.deepEqual(await rect('#deck'),deck);
  assert.equal(await page.getByRole('link',{name:'留言板',exact:true}).count(),1);
  assert.equal(await page.getByRole('button',{name:'其他',exact:true}).count(),1);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.mouse.move(original.x+30,original.y+30);
  await page.waitForFunction(()=>document.querySelector('.page-host').getAnimations().some(a=>a.transitionProperty==='margin-left'||a.transitionProperty==='margin-inline-start'));
  assert.equal(await page.locator('#deck').evaluate(n=>n.getAnimations().filter(a=>a.effect.getKeyframes().some(k=>k.scale)).length),0);
  await page.waitForFunction(()=>document.getElementById('sidebar').offsetWidth===208);
  assert.deepEqual(errors,[]);
  console.log('长页阅读、桌面展开和收起、跨屏保持和八种尺寸的焦点安全区通过');
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try { await verify(browser); }
  finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });

// 实际调整浏览器宽度并操作侧栏、分类栏和外观。在本机打开，不使用网络服务。
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const {chromium,webkit} = require('playwright');
const wk = process.argv.includes('webkit');
const base = pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const frames = p => p.evaluate(() => new Promise(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
const bar = '.slide.active .cat-bar';
const buttons = bar+' .cat-chip';
const pick = (p,n) => p.locator(buttons).nth(n);
const center = item => item.evaluate(el => {
  const b = el.getBoundingClientRect();
  return {x:b.x+b.width/2,y:b.y+b.height/2};
});

async function check(browser,phone) {
  const p = await browser.newPage({
    viewport:{width:phone?393:1366,height:852},isMobile:phone,hasTouch:phone,
    locale:'zh-CN',colorScheme:'light',reducedMotion:'reduce',serviceWorkers:'block'
  });
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(20000);
  await p.route(/^https?:/,route=>route.abort());
  await p.addInitScript(()=>{
    localStorage.site_lang='zh';
    localStorage.site_theme='light';
    localStorage.site_glass='full';
    localStorage.site_sidebar='compact';
    localStorage.site_return_notice='off';
  });
  await p.goto(base+'#tools',{waitUntil:'domcontentloaded',timeout:70000});
  await p.waitForSelector('html:not(.starting):not(.first-surface) '+buttons);
  const use = async sel=>{
    if (phone) {await p.tap('#sidebarOpen');await p.tap(sel);}
    else {await p.click(sel);await p.mouse.move(p.viewportSize().width-8,8);}
    await frames(p);
  };
  const resize = async width=>{
    await p.setViewportSize({width,height:852});await frames(p);
  };
  const move = (x,y) => p.mouse.move(x,y,{steps:4});
  const hover = async open=>{
    if (open) await p.hover('#sideGuide');
    else await p.mouse.move(p.viewportSize().width-8,8);
    await p.waitForSelector(open?'#sidebar[data-peek]':'#sidebar:not([data-peek])');
    await frames(p);
  };
  async function verify(expected,rows) {
    await frames(p);
    const result = await p.locator(bar).evaluate(el=>{
      const controls = [...el.querySelectorAll('.cat-chip')];
      const lens = el.querySelector('.choice-glass');
      const selected = el.querySelector('[aria-pressed=true]');
      const grid = el.parentElement.querySelector('.card-container');
      const rect = el.getBoundingClientRect();
      return {
        i:controls.indexOf(selected),
        rows:[...new Set(controls.map(c=>c.offsetTop))].map(y=>controls.filter(c=>c.offsetTop===y).length),
        count:controls.every(c=>+c.querySelector('.cat-count').textContent>0),
        active:el.querySelectorAll('[aria-pressed=true]').length,
        pending:el.matches('[data-dragging],:has([data-preview])'),
        lens:el.querySelectorAll('.choice-glass').length===1&&!lens.hidden&&
          ['offsetLeft','offsetTop','offsetWidth','offsetHeight'].every(k=>lens[k]===selected[k]),
        fits:el.scrollWidth<=el.clientWidth+1&&rect.left>=0&&rect.right<=innerWidth+1&&
          controls.every(c=>c.scrollWidth<=c.clientWidth+1&&c.scrollHeight<=c.clientHeight+1),
        gridOK:grid.scrollWidth<=grid.clientWidth+1,
        matches:grid.children.length===+selected.querySelector('.cat-count').textContent
      };
    });
    assert.deepEqual(result,{i:expected,rows,count:true,active:1,pending:false,lens:true,
      fits:true,gridOK:true,matches:true},JSON.stringify([p.viewportSize(),result]));
  }
  const columns = () => p.evaluate(()=>{
    const grid=document.querySelector('.slide.active .card-container');
    return [getComputedStyle(grid).gridTemplateColumns.split(' ').length,grid.clientWidth];
  });
  for (const section of ['tools','arcade']) {
    if (section==='arcade') await use('#siteNav a[href="#arcade"]');
    const n = section==='tools'?7:8;
    const rows = phone?[4,n-4]:[n];
    if (phone) {
      for(const width of [320,360,375,393,430,393]) {await resize(width);await verify(0,rows);}
      await pick(p,1).tap();await verify(1,rows);
      if (!wk) {
        const cdp=await p.context().newCDPSession(p);
        const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
        const a=await center(pick(p,1)), b=await center(pick(p,3));
        for (const cancel of [true,false]) {
          await touch('touchStart',a);
          await touch('touchMove',{x:a.x+23,y:a.y});
          await touch('touchMove',b);await frames(p);
          assert.equal(await p.locator(buttons+'[data-preview]').count(),1);
          assert.equal(await pick(p,1).getAttribute('aria-pressed'),'true');
          await touch(cancel?'touchCancel':'touchEnd');await verify(cancel?1:3,rows);
        }
        await cdp.detach();
      }
      await pick(p,n-1).tap();await verify(n-1,rows);
    } else {
      for (const width of [961,980,1024,1180,1280,1366,1440,1536,1600,1920,2560,1366]) {
        await resize(width);await verify(0,rows);
        const [count,rest] = await columns();
        await hover(true);await verify(0,rows);
        const [expanded,w] = await columns();
        assert.ok(w<rest-100);
        assert.equal(expanded,count,section+' '+width);
        await hover(false);
        assert.deepEqual(await columns(),[count,rest]);
      }
      const positions = ()=>p.locator(buttons).evaluateAll(items=>items.map(b=>[b.offsetLeft,b.offsetTop,b.offsetWidth]));
      const start = await positions();
      await pick(p,1).click();await verify(1,rows);
      // 鼠标点击按钮后不一定会获得键盘焦点。用聚焦后的真实按键检查切换。
      await pick(p,1).focus();
      for (const [key,index] of [['ArrowRight',2],['End',n-1],['Home',0],['ArrowLeft',n-1]]) {
        await p.keyboard.press(key);await verify(index,rows);
      }
      assert.deepEqual(await positions(),start);
      const a=await center(pick(p,0)),b=await center(pick(p,3));
      for (const cancel of [true,false]) {
        await move(a.x,a.y);await p.mouse.down();await move(b.x,b.y);
        assert.equal(await pick(p,3).getAttribute('data-preview'),'');
        assert.equal(await pick(p,n-1).getAttribute('aria-pressed'),'true');
        if (cancel) await move(b.x,b.y+80);
        await p.mouse.up();await verify(cancel?n-1:3,rows);
      }
      if (!wk && section==='tools') {
        await p.emulateMedia({reducedMotion:'no-preference'});
        await frames(p);
        const before = await columns();
        await p.evaluate(()=>{
          const el=document.querySelector('.slide.active .card-container');
          window.samples=[];
          function frame() {
            samples.push([getComputedStyle(el).gridTemplateColumns.split(' ').length,el.clientWidth]);
            window.ticker=requestAnimationFrame(frame);
          }
          frame();
        });
        await hover(true);
        await p.waitForFunction(w=>document.querySelector('.slide.active .card-container').clientWidth===w-142,before[1]);
        await hover(false);
        await p.waitForFunction(w=>document.querySelector('.slide.active .card-container').clientWidth===w,before[1]);
        const sequence=await p.evaluate(()=>{cancelAnimationFrame(ticker);return samples;});
        assert.deepEqual([...new Set(sequence.map(r=>r[0]))],[before[0]],JSON.stringify(sequence));
        assert.ok(new Set(sequence.map(r=>r[1])).size>2);
        await p.emulateMedia({reducedMotion:'reduce'});await frames(p);
      }
    }
    console.log(section,phone?'手机':'电脑','分类、计数、切换与宽度通过');
  }
  await use('#appearanceButton');
  await p.waitForSelector('#settingsMenu[open] [data-group=theme]');
  for(const width of phone?[320,393]:[961,1366,1920]){
    await resize(width);
    for(const open of phone?[false]:[false,true]){
      if(!phone)await hover(open);
      const [theme,glass,paper] = await p.evaluate(()=>['theme','glass','wallpaper'].map(group=>{
        const el=document.querySelector('[data-group='+group+'] '+(group==='glass'?'.glass-options':'.settings-sub'));
        const {x,y,width,bottom}=el.getBoundingClientRect();
        return {x,y,width,bottom,fit:el.scrollWidth<=el.clientWidth+1};
      }));
      assert.ok(theme.fit&&glass.fit&&paper.fit);
      assert.equal(theme.x,glass.x);assert.equal(theme.width,glass.width);
      assert.ok(theme.bottom<glass.y);
      assert.ok(await p.locator('.glass-options').evaluate(el=>{
        const modes=el.querySelector('.settings-sub').getBoundingClientRect();
        const details=el.querySelector('.control-launch').getBoundingClientRect();
        return modes.right<details.left && Math.abs(modes.y+modes.height/2-details.y-details.height/2)<1;
      }));
      assert.ok(await p.locator('[data-group=wallpaper]').evaluate(el=>{
        const previews=el.querySelector('.settings-sub').getBoundingClientRect();
        const weather=el.querySelector('[data-feature=sky]').getBoundingClientRect();
        return weather.top>=previews.bottom && Math.abs(weather.width-previews.width)<1;
      }));
      if(phone) assert.ok(glass.bottom<paper.y);
      else {
        assert.ok(paper.x>glass.x+glass.width);
        assert.ok(Math.abs(theme.y-paper.y)<1,JSON.stringify([theme,glass,paper]));
      }
    }
  }
  assert.deepEqual(errors,[]);
  await p.close();
}

(async()=>{
  const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{await check(b,false);await check(b,true);console.log('外观分组与对齐通过');}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

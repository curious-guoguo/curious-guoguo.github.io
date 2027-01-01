// 功能页填满正文而不盖住导航。只有手机侧栏使用浏览器的模态层。
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const engines=require('playwright');
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function verify(browser,viewport) {
  const touch=viewport.width<=960;
  const p=await browser.newPage({viewport,hasTouch:touch,isMobile:touch&&browser.browserType().name()!=='firefox',reducedMotion:'reduce',locale:'zh-CN'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('dialog',d=>{errors.push('出现原生确认框 '+d.type());d.dismiss()});
  p.setDefaultTimeout(12000);
  await p.route(/^https?:/i,r=>r.abort());
  await p.addInitScript(()=>{
    localStorage.site_return_notice='off';localStorage.site_lang='zh';
    localStorage.site_theme='dark';localStorage.site_glass='full';
  });
  const use=s=>touch?p.tap(s):p.click(s);
  const key=k=>p.keyboard.press(k);
  const idle=async()=>{
    await p.waitForSelector('dialog[open]',{state:'detached'});
    assert.ok(await p.locator('#deck').evaluate(el=>!el.inert&&getComputedStyle(el).visibility==='visible'));
  };
  const close=async()=>{await key('Escape');await idle()};
  const menu=async s=>{if(touch)await use('#sidebarOpen');await use(s)};
  const check=async selector=>{
    await p.waitForSelector(selector+'[open][data-docked]');
    const state=await p.locator(selector).evaluate(el=>{
      const host=document.querySelector('.page-host').getBoundingClientRect();
      const deck=document.querySelector('#deck');
      const first=el.firstElementChild;
      const fills=node=>{
        const box=node.getBoundingClientRect();
        return ['top','bottom','left','right'].every(key=>Math.abs(box[key]-host[key])<1.5);
      };
      const nav=document.querySelector(innerWidth<=960?'#sidebarOpen':'#sideDirectory');
      const r=nav.getBoundingClientRect();
      const hit=nav.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      deck.querySelector('.ps-open').focus({preventScroll:true});
      return {count:document.querySelectorAll('dialog[open]').length,
        integrated:el.parentElement.classList.contains('page-host')&&!el.matches(':modal'),
        panel:fills(el),content:fills(first),navigation:hit,
        hidden:deck.inert&&!deck.contains(document.activeElement)&&getComputedStyle(deck).visibility==='hidden',
        readable:getComputedStyle(first).boxShadow==='none'&&parseFloat(getComputedStyle(first).borderRadius)===0,
        samples:el.querySelectorAll(':scope > * > .glass-sample').length,
        fits:el.scrollWidth<=el.clientWidth+1&&first.scrollWidth<=first.clientWidth+1};
    });
    assert.deepEqual(state,{count:1,integrated:true,panel:true,content:true,navigation:true,hidden:true,
      readable:true,samples:0,fits:true},selector+' '+JSON.stringify(state));
  };
  const mockKeyboard=async selector=>{
    const remaining=viewport.height<450?176:344;
    await p.focus(selector);
    const result=await p.evaluate(({remaining,selector})=>{
      const v=visualViewport,offset=15;
      Object.defineProperty(v,'height',{value:remaining,configurable:true});
      Object.defineProperty(v,'offsetTop',{value:offset,configurable:true});
      v.dispatchEvent(new Event('resize'));
      const input=document.querySelector(selector);
      const r=input.getBoundingClientRect();
      const log=document.querySelector(selector==='#guideInput'?'.guide-log':'.ps-list');
      const result={visible:r.top>=offset-1&&r.bottom<=remaining+offset+1,space:log.clientHeight>35,
        usable:input.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
      delete v.height;delete v.offsetTop;v.dispatchEvent(new Event('resize'));
      return result;
    },{remaining,selector});
    assert.deepEqual(result,{visible:true,space:true,usable:true},selector+' 键盘弹起 '+JSON.stringify(result));
  };
  await p.goto(url+'#home');
  await p.waitForSelector('html:not(.first-surface):not(.starting) #askG');
  for(const button of ['#settingsButton','#appearanceButton','#featureMenu']){
    await menu(button);
    if(touch){
      await p.waitForSelector('#navDrawer:modal #settingsMenu[open]');
      const box=await p.locator('#settingsMenu').boundingBox();
      assert.ok(box.width>=viewport.width*.88&&box.height>=viewport.height*.76,JSON.stringify(box));
      assert.equal(await p.locator('#settingsMenu:modal').count(),0);
    }else await check('#settingsMenu');
    await close();
  }
  await use('#askG');await check('#cabin');
  await p.fill('#guideInput','准备提问');
  if(touch){
    await mockKeyboard('#guideInput');
    await use('#sidebarOpen');await use('#sidebarToggle');
    await check('#cabin');
    assert.equal(await p.inputValue('#guideInput'),'准备提问');
  }
  await menu('.side-search');
  await check('#polishSearchDialog');
  if(touch)await mockKeyboard('.ps-input');
  await p.fill('.ps-input','液态玻璃');
  await check('#polishSearchDialog');
  await close();
  await menu('#sideFavorites');await check('#cabin');
  await menu('#sideArticles');await check('#articleReader');
  await use('#readerSections [data-article=library]');await check('#cabin');
  await close();
  await use('#allNotes');await check('.reader');
  await close();await p.waitForURL(url+'#home');
  await use('.slide.active .show-releases');await check('#releaseDialog');await close();
  await key('?');await check('.xk-help');await close();
  await menu('#siteNav a[href="#arcade"]');await p.waitForURL(url+'#arcade');
  await use('[data-cards=arcade] [data-action=poki]');await check('.boardgames-overlay');
  await menu('#siteNav a[href="#about"]');await p.waitForURL(url+'#about');await idle();
  assert.deepEqual(errors,[]);
  console.log(viewport,'主页面、侧栏、阅读、搜索、游戏、帮助和问答页面均未被遮挡');
  await p.close();
}
(async()=>{
  const requested=process.argv.slice(2);
  for(const engine of requested.length?requested:['chromium']){
    const browser=await engines[engine].launch(engine==='chromium'?{channel:'chrome'}:{});
    try {for(const [width,height] of [[1280,720],[390,844],[568,320]])await verify(browser,{width,height})}
    finally {await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});

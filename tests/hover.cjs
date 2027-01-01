// 鼠标、键盘与触屏分别验证。使用临时浏览器，剪贴板只写入内存。
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const base = pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function inspect(browser,mobile) {
  const p = await browser.newPage({viewport:mobile?{width:393,height:852}:{width:1440,height:900},
    locale:'zh-CN',hasTouch:mobile,isMobile:mobile,reducedMotion:'no-preference',serviceWorkers:'block'});
  p.setDefaultTimeout(9000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{
    localStorage.site_lang='zh';
    localStorage.site_glass='full';
    localStorage.site_sidebar='compact';
    Object.defineProperty(navigator,'clipboard',{value:{async writeText(s){window.written=s}}});
  });
  await p.goto(base+'#home');
  await p.waitForSelector('html:not(.starting):not(.first-surface) .home.active .page-copy');
  const hint=p.locator('#hoverHint');
  const copy=p.locator('.home .page-copy');
  const rail=p.locator('#sidebar');
  const leave=()=>p.mouse.move(1414,26);
  const settle=()=>p.waitForTimeout(540);
  const open=()=>p.waitForSelector('#sidebar[data-peek]');
  const closed=async()=>{
    await p.waitForSelector('#sidebar:not([data-peek])');
    await p.waitForFunction(()=>document.getElementById('sidebar').getBoundingClientRect().width<=66.2);
    assert.equal(await hint.isVisible(),false);
  };
  const shown=async()=>{
    await hint.waitFor({state:'visible'});
    assert.equal(await hint.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
    assert.ok((await hint.innerText()).trim().length>0);
  };
  const opacity=n=>n.evaluate(el=>getComputedStyle(el).opacity);
  await settle();
  if (mobile) {
    assert.equal(await opacity(copy),'1');
    await copy.tap();await settle();assert.ok(await p.evaluate(()=>!!window.written));
    assert.ok(await hint.isHidden());
    await p.tap('#sidebarOpen');
    await p.tap('#sideGuide');
    await p.waitForSelector('#guideInput');await settle();
    assert.ok(await hint.isHidden());
    await p.tap('#cabinClose');
    await p.tap('#sidebarOpen');
    await p.tap('#siteNav [href="#tools"]');
    await p.waitForURL(base+'#tools');
    const star=p.locator('[data-save-site="tools/Photopea"]');
    assert.equal(await opacity(star),'1');await star.tap();await settle();
    assert.equal(await star.getAttribute('aria-pressed'),'true');
    assert.ok(await hint.isHidden());
  } else {
    const icon='#sideGuide';
    await leave();await closed();
    const deck=()=>p.locator('#deck').boundingBox();
    const original=await deck();
    for (const type of ['leave','blur','pointercancel','visibilitychange','pointerout']) {
      await p.hover(icon);await open();await settle();
      assert.equal((await rail.boundingBox()).width,208);
      assert.equal(Math.round((await deck()).x-original.x),142);
      if (type==='leave') await leave();
      else await p.evaluate(name=>{
        if (name==='blur') dispatchEvent(new Event('blur'));
        else document.dispatchEvent(new PointerEvent(name,{bubbles:true,relatedTarget:null}));
      },type);
      await closed();await leave();await settle();
      assert.equal((await rail.boundingBox()).width,66,type);
      assert.equal((await deck()).x,original.x,type);
    }
    await p.keyboard.press('Tab');await p.focus(icon);await open();
    await leave();await p.mouse.move(1300,36);await closed();
    await p.click('#appearanceButton');await leave();await closed();
    await p.waitForSelector('#settingsMenu[open] #settingsClose');
    await p.hover('#settingsClose');await shown();await leave();assert.ok(await hint.isHidden());
    await p.click('#settingsClose');await leave();await closed();await settle();
    assert.equal(await opacity(copy),'0');
    const title=p.locator('.home .wordmark');
    await title.hover();await copy.hover();await shown();
    await copy.click();await leave();await settle();
    assert.ok(await p.evaluate(()=>!!window.written));
    assert.equal(await opacity(copy),'0');
    assert.ok(await hint.isHidden());
    await title.hover();await copy.hover();await leave();await settle();assert.ok(await hint.isHidden());
    for(const name of ['blur','scroll','pointercancel','visibilitychange']) {
      await title.hover();await copy.hover();await shown();
      await p.evaluate(type=>{
        const el=type==='blur'?window:document.querySelector('.hero-body');
        el.dispatchEvent(new Event(type,{bubbles:true}));
      },name);
      assert.ok(await hint.isHidden(),name);await leave();
    }
    await p.keyboard.press('Tab');await copy.focus();await shown();await p.keyboard.press('Tab');
    assert.ok(await hint.isHidden());
    await p.click('#siteNav [href="#tools"]');await leave();await closed();await settle();
    const star=p.locator('[data-save-site="tools/Photopea"]');
    const link=p.locator('.link-card[data-site-id="tools/Photopea"]');
    assert.equal(await opacity(star),'0');
    await link.hover();await star.hover();await shown();
    await leave();await settle();
    assert.equal(await opacity(star),'0');assert.ok(await hint.isHidden());
    await link.hover();await star.hover();await shown();await p.mouse.wheel(0,720);await settle();
    assert.ok(await hint.isHidden(),'滚动后仍显示提示');
    await p.click('#sideGuide');await leave();await closed();await settle();
    assert.ok(await p.locator('#guideInput').isVisible());
    assert.equal(await p.locator('button[title]:visible,a[title]:visible').count(),0);
  }
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try {for (const mobile of [false,true]) await inspect(b,mobile);}
  finally {await b.close()}
  console.log('悬停退出、窗口切换、滚动、点击后焦点、快速划过、Tab 和手机直接触摸通过');
})().catch(e=>{console.error(e);process.exitCode=1});

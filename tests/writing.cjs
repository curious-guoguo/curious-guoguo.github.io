// 六种语言、窄屏、失去存储权限、长文与同一草稿的多标签编辑。使用隔离的本地测试站。
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const engines = require('playwright');
const site = 'https://letters.test/';
const src = path.resolve(__dirname,'..');
async function verify(b,engine) {
  const ctx = await b.newContext({hasTouch:true,reducedMotion:'reduce',viewport:{width:320,height:568},serviceWorkers:'block'});
  ctx.setDefaultTimeout(14000);
  const errors=[],external=[];
  ctx.on('page',tab=>tab.on('pageerror',err=>errors.push(err.message)));
  await ctx.route(/^https?:/,r=>{
    const u = new URL(r.request().url());
    if (u.origin+'/'===site) {
      const file = path.resolve(src,u.pathname==='/'?'index.html':u.pathname.slice(1));
      if(file.startsWith(src+path.sep) && fs.existsSync(file)) return r.fulfill({path:file});
    }
    if (u.origin==='https://api.github.com') {
      external.push([u.searchParams.has('body'),r.request().method()]);
      const json=[{number:24,state:'open',title:'[读者来稿] '+ 'long'.repeat(35),body:'test'.repeat(750),
        user:{login:'reader-1'},created_at:'2026-10-22T10:00:00Z'}];
      return r.fulfill({status:200,json,headers:{'access-control-allow-origin':'*'}});
    }
    return r.abort();
  });
  const p=await ctx.newPage();
  const tap=sel=>p.locator(sel).tap();
  const wait=sel=>p.waitForSelector(sel);
  const close=async()=>{await p.keyboard.press('Escape');await p.waitForSelector('.reader[open]',{state:'detached'})};
  const within=async label=>{
    const info=await p.evaluate(()=>{
      const panel=document.querySelector('.reader-page').getBoundingClientRect();
      const bad=[];
      if(panel.top<-.5 || panel.bottom>innerHeight+1 || panel.left<-.5 || panel.right>innerWidth+1) bad.push(['panel',panel.toJSON()]);
      for (const el of document.querySelectorAll('header.reader-bar,#mailDesk,.mail-tools,.letter-text,.mail-list,.mail-row,.mail-caption,.mail-intro,.mail-confirm,.mail-drafts,.draft-line,.mail-bottom,.letter-paper')) {
        if(el.scrollWidth>el.clientWidth+2) bad.push([el.className||el.id,el.scrollWidth,el.clientWidth]);
      }
      for(const el of document.querySelectorAll('.reader-page header button, #mailDesk button, #mailDesk a, #mailDesk input, #mailDesk textarea')){
        if(!el.offsetWidth)continue;
        const r=el.getBoundingClientRect();
        if (r.left<panel.left || r.right>panel.right+1 || r.height<34) bad.push([el.id||el.className,r.width,r.height,r.left,r.right]);
        if(el.closest('header') && !el.getAttribute('aria-label')) bad.push([el.id,'label']);
      }
      return bad;
    });
    assert.deepEqual(info,[],label+' '+JSON.stringify(info));
  };
  await p.goto(site+'#write');
  await wait('#letterBody');
  assert.equal(external.length,0);
  const long='一段文字 + 100% #\n'.repeat(108);
  await p.fill('#letterTitle','A'.repeat(80));await p.fill('#letterBody',long);
  for(const [i,lang] of ['zh','fr','ko','en','ja','zh-TW'].entries()){
    await p.setViewportSize({width:320,height:568});
    await p.evaluate(l=>applyLanguage(l),lang);
    await within('edit '+lang);
    assert.equal(await p.inputValue('#letterBody'),long);
    await tap('#previewLetter');
    await within('preview '+lang);
    const accessible=await p.locator('#submitLetter').evaluate(el=>{
      const r=el.getBoundingClientRect();
      return r.top>0&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    });
    assert.ok(accessible,'预览长文应能直接点投稿 '+lang);
    await tap('#submitLetter');await within('confirm '+lang);
    await p.setViewportSize({width:568,height:320});await within('landscape '+lang);
    await tap('#mailBack');await wait('.mail-list .mail-row');await within('short list '+lang);
    await tap('.mail-list .mail-row');await within('short detail '+lang);
    await p.setViewportSize({width:320,height:568});await within('detail '+lang);
    await tap('#mailBack');await within('list '+lang);
    await tap('.mail-drafts summary');
    await tap('.mail-drafts .mail-row');
    assert.equal(await p.inputValue('#letterBody'),long);
  }
  // 两个标签页先后更新同一篇。第二次改动需要留为独立草稿。
  const q=await ctx.newPage();
  await q.goto(site+'#write');await q.waitForSelector('#letterTitle');
  assert.equal(await q.inputValue('#letterBody'),long);
  await p.fill('#letterTitle','页面甲');
  await q.fill('#letterTitle','页面乙');
  await tap('#mailBack');await tap('.mail-drafts summary');
  const names=await p.locator('.mail-drafts .mail-caption strong').allTextContents();
  assert.deepEqual(names.sort(),['页面甲','页面乙'].sort());
  await q.close();await close();
  // 直接进入编辑器且浏览器拒绝存储，本次访问仍可继续编辑。
  await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}}));
  await p.goto(site+'?fresh#write');await wait('#letterBody');
  await p.fill('#letterTitle','临时');await p.fill('#letterBody','仅在当前页面');
  assert.match(await p.textContent('.draft-line'),/无法保存/);
  await close();await tap('#readLetters');await tap('.mail-drafts summary');await tap('.mail-drafts .mail-row');
  assert.equal(await p.inputValue('#letterBody'),'仅在当前页面');
  assert.ok(external.every(([has,method])=>!has && method==='GET'));
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log(engine,'六语窄屏与手机横屏、长文预览、同一草稿多标签分开保存和禁用存储通过');
}
(async()=>{
  const args=process.argv.slice(2);
  for (const engine of args.length?args:['chromium']) {
    const b=await engines[engine].launch({headless:true,...(engine==='chromium'?{channel:'chrome'}:{})});
    try { await verify(b,engine); } finally { await b.close(); }
  }
})().catch(error=>{console.error(error);process.exitCode=1});
